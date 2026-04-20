"""Chungy Impresiones Backend Tests"""
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://mercado-carrito.preview.emergentagent.com').rstrip('/')
ADMIN_EMAIL = "chungyimpresiones@gmail.com"
ADMIN_PASSWORD = "Tonomac5083"


@pytest.fixture(scope="session")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def token(api):
    r = api.post(f"{BASE_URL}/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Login failed: {r.status_code} {r.text}"
    data = r.json()
    assert "access_token" in data
    return data["access_token"]


@pytest.fixture(scope="session")
def auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


# ========== Health / Products ==========
class TestProducts:
    def test_root(self, api):
        r = api.get(f"{BASE_URL}/api/")
        assert r.status_code == 200

    def test_list_products_has_8_seeded(self, api):
        r = api.get(f"{BASE_URL}/api/products")
        assert r.status_code == 200
        products = r.json()
        assert isinstance(products, list)
        assert len(products) >= 8, f"Expected >=8 products, got {len(products)}"
        # validate fields
        p = products[0]
        for key in ["id", "name", "price", "category", "image_url"]:
            assert key in p

    def test_list_categories(self, api):
        r = api.get(f"{BASE_URL}/api/products/categories")
        assert r.status_code == 200
        cats = r.json()
        assert isinstance(cats, list)
        assert len(cats) >= 1
        assert "Impresión 3D" in cats or "Tarjetas Personales" in cats


# ========== Auth ==========
class TestAuth:
    def test_login_invalid(self, api):
        r = api.post(f"{BASE_URL}/api/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_login_success(self, api):
        r = api.post(f"{BASE_URL}/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert data["token_type"] == "bearer"
        assert len(data["access_token"]) > 10

    def test_products_post_requires_auth(self, api):
        r = api.post(f"{BASE_URL}/api/products", json={
            "name": "x", "description": "x", "price": 1, "category": "c", "image_url": "http://x"
        })
        assert r.status_code in (401, 403)

    def test_orders_list_requires_auth(self, api):
        r = api.get(f"{BASE_URL}/api/orders")
        assert r.status_code in (401, 403)

    def test_auth_me(self, api, auth_headers):
        r = api.get(f"{BASE_URL}/api/auth/me", headers=auth_headers)
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN_EMAIL


# ========== Product CRUD ==========
class TestProductCRUD:
    created_id = None

    def test_create_product(self, api, auth_headers):
        payload = {
            "name": "TEST_Product_AutoTest",
            "description": "Test desc",
            "price": 123.45,
            "category": "TEST_Category",
            "image_url": "https://example.com/x.jpg",
            "stock": 10,
        }
        r = api.post(f"{BASE_URL}/api/products", json=payload, headers=auth_headers)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["name"] == payload["name"]
        assert data["price"] == 123.45
        assert "id" in data
        TestProductCRUD.created_id = data["id"]

        # verify persistence
        g = api.get(f"{BASE_URL}/api/products/{data['id']}")
        assert g.status_code == 200
        assert g.json()["name"] == payload["name"]

    def test_update_product(self, api, auth_headers):
        pid = TestProductCRUD.created_id
        assert pid, "create failed"
        r = api.put(f"{BASE_URL}/api/products/{pid}", json={"price": 999.99}, headers=auth_headers)
        assert r.status_code == 200, r.text
        assert r.json()["price"] == 999.99

        # Verify persistence
        g = api.get(f"{BASE_URL}/api/products/{pid}")
        assert g.json()["price"] == 999.99

    def test_delete_product(self, api, auth_headers):
        pid = TestProductCRUD.created_id
        assert pid
        r = api.delete(f"{BASE_URL}/api/products/{pid}", headers=auth_headers)
        assert r.status_code == 200
        # Verify gone
        g = api.get(f"{BASE_URL}/api/products/{pid}")
        assert g.status_code == 404


# ========== Orders & MP ==========
class TestOrders:
    order_id_wa = None
    order_id_mp = None

    def _sample_items(self, api):
        r = api.get(f"{BASE_URL}/api/products")
        p = r.json()[0]
        return [{"product_id": p["id"], "name": p["name"], "price": p["price"], "quantity": 2, "image_url": p["image_url"]}]

    def test_create_order_whatsapp(self, api):
        items = self._sample_items(api)
        payload = {
            "customer_name": "TEST_WA_User",
            "customer_email": "wa_test@example.com",
            "customer_phone": "5491125352185",
            "items": items,
            "payment_method": "whatsapp",
            "notes": "test order WA",
        }
        r = api.post(f"{BASE_URL}/api/orders", json=payload)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["status"] == "whatsapp_sent"
        assert d["payment_method"] == "whatsapp"
        assert d["total"] == items[0]["price"] * 2
        TestOrders.order_id_wa = d["id"]

    def test_create_order_mp_and_preference(self, api):
        items = self._sample_items(api)
        r = api.post(f"{BASE_URL}/api/orders", json={
            "customer_name": "TEST_MP_User",
            "customer_email": "mp_test@example.com",
            "customer_phone": "123456",
            "items": items,
            "payment_method": "mercado_pago",
        })
        assert r.status_code == 200, r.text
        order = r.json()
        assert order["status"] == "pending"
        TestOrders.order_id_mp = order["id"]

        # Create preference
        pr = api.post(f"{BASE_URL}/api/payment/create-preference", json={"order_id": order["id"]})
        assert pr.status_code == 200, f"MP preference failed: {pr.status_code} {pr.text}"
        pdata = pr.json()
        assert "init_point" in pdata
        assert "preference_id" in pdata
        assert pdata["init_point"].startswith("http")
        assert "mercadopago" in pdata["init_point"].lower()

    def test_webhook_empty_payload(self, api):
        r = api.post(f"{BASE_URL}/api/payment/webhook", json={})
        assert r.status_code == 200

    def test_webhook_v1_topic(self, api):
        r = api.post(f"{BASE_URL}/api/payment/webhook", json={"topic": "merchant_order", "id": "999"})
        assert r.status_code == 200

    def test_webhook_v2_data(self, api):
        r = api.post(f"{BASE_URL}/api/payment/webhook", json={"type": "payment", "data": {"id": "123456"}})
        assert r.status_code == 200

    def test_list_orders_admin(self, api, auth_headers):
        r = api.get(f"{BASE_URL}/api/orders", headers=auth_headers)
        assert r.status_code == 200
        orders = r.json()
        assert isinstance(orders, list)
        ids = [o["id"] for o in orders]
        assert TestOrders.order_id_wa in ids
        assert TestOrders.order_id_mp in ids
