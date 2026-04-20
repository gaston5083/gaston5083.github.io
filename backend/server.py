from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import bcrypt
import jwt as pyjwt
import mercadopago
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Config
MONGO_URL = os.environ['MONGO_URL']
DB_NAME = os.environ['DB_NAME']
JWT_SECRET = os.environ['JWT_SECRET']
ADMIN_EMAIL = os.environ['ADMIN_EMAIL']
ADMIN_PASSWORD = os.environ['ADMIN_PASSWORD']
MP_ACCESS_TOKEN = os.environ['MERCADO_PAGO_ACCESS_TOKEN']
APP_BASE_URL = os.environ.get('APP_BASE_URL', 'http://localhost:3000')

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# Mercado Pago SDK
mp_sdk = mercadopago.SDK(MP_ACCESS_TOKEN)

app = FastAPI(title="Chungy Impresiones API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ============ MODELS ============
class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    category: str
    image_url: str
    stock: int = 999
    active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str
    image_url: str
    stock: int = 999
    active: bool = True


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    stock: Optional[int] = None
    active: Optional[bool] = None


class CartItem(BaseModel):
    product_id: str
    name: str
    price: float
    quantity: int
    image_url: Optional[str] = None


class OrderCreate(BaseModel):
    customer_name: str
    customer_email: EmailStr
    customer_phone: Optional[str] = None
    items: List[CartItem]
    payment_method: str  # "mercado_pago" or "whatsapp"
    notes: Optional[str] = None


class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    customer_email: str
    customer_phone: Optional[str] = None
    items: List[CartItem]
    total: float
    payment_method: str
    status: str = "pending"  # pending, approved, rejected, whatsapp_sent
    mp_preference_id: Optional[str] = None
    mp_payment_id: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    email: str


# ============ AUTH ============
def create_token(email: str) -> str:
    payload = {
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "iat": datetime.now(timezone.utc),
    }
    return pyjwt.encode(payload, JWT_SECRET, algorithm="HS256")


async def verify_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = pyjwt.decode(credentials.credentials, JWT_SECRET, algorithms=["HS256"])
        email = payload.get("email")
        if email != ADMIN_EMAIL:
            raise HTTPException(status_code=401, detail="Not an admin")
        return email
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except pyjwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ============ SEED ============
DEFAULT_PRODUCTS = [
    {"name": "Impresión 3D por hora", "description": "Impresión 3D en PLA, ABS o PETG. Precio por hora de impresión.", "price": 1500, "category": "Impresión 3D", "image_url": "https://images.pexels.com/photos/20552673/pexels-photo-20552673.jpeg", "stock": 999},
    {"name": "Tarjetas Personales x100", "description": "Tarjetas personales en papel ilustración 300g, full color doble faz.", "price": 8500, "category": "Tarjetas Personales", "image_url": "https://images.unsplash.com/photo-1624567881801-a5a85867d990", "stock": 999},
    {"name": "Folletos A5 x500", "description": "Folletos A5 full color doble faz en papel ilustración 150g.", "price": 22000, "category": "Folletos", "image_url": "https://images.unsplash.com/photo-1635873810723-faf3d8505491", "stock": 999},
    {"name": "Volantes A6 x1000", "description": "Volantes A6 full color una faz en papel obra 90g.", "price": 18000, "category": "Volantes", "image_url": "https://images.unsplash.com/photo-1635873810723-faf3d8505491", "stock": 999},
    {"name": "Impresión Gran Formato m²", "description": "Impresión en gran formato sobre lona, vinilo o papel fotográfico. Precio por m².", "price": 12000, "category": "Gran Formato", "image_url": "https://images.pexels.com/photos/20042067/pexels-photo-20042067.jpeg", "stock": 999},
    {"name": "Stickers Troquelados x50", "description": "Stickers en vinilo adhesivo con troquelado personalizado, full color.", "price": 9500, "category": "Stickers", "image_url": "https://images.unsplash.com/photo-1773904215704-139e9ff8c894", "stock": 999},
    {"name": "Corte de Vinilo m²", "description": "Corte de vinilo de colores para rotulación de vidrieras, vehículos y más.", "price": 15000, "category": "Vinilo", "image_url": "https://images.unsplash.com/photo-1773904215704-139e9ff8c894", "stock": 999},
    {"name": "Impresión de Fotos 10x15 x20", "description": "Impresión de fotos en papel fotográfico brillante o mate. Tamaño 10x15 cm.", "price": 6500, "category": "Fotos", "image_url": "https://images.pexels.com/photos/9219062/pexels-photo-9219062.jpeg", "stock": 999},
]


@app.on_event("startup")
async def startup_seed():
    # Seed admin (idempotent)
    existing = await db.admins.find_one({"email": ADMIN_EMAIL})
    if not existing:
        hashed = bcrypt.hashpw(ADMIN_PASSWORD.encode(), bcrypt.gensalt()).decode()
        await db.admins.insert_one({"email": ADMIN_EMAIL, "password_hash": hashed, "created_at": datetime.now(timezone.utc).isoformat()})
        logger.info(f"Seeded admin user: {ADMIN_EMAIL}")

    # Seed products (only if empty)
    count = await db.products.count_documents({})
    if count == 0:
        for p in DEFAULT_PRODUCTS:
            prod = Product(**p)
            doc = prod.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.products.insert_one(doc)
        logger.info(f"Seeded {len(DEFAULT_PRODUCTS)} default products")


# ============ ROUTES ============
@api_router.get("/")
async def root():
    return {"message": "Chungy Impresiones API", "status": "ok"}


# --- Auth ---
@api_router.post("/auth/login", response_model=TokenResponse)
async def login(req: LoginRequest):
    admin = await db.admins.find_one({"email": req.email}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Credenciales inválidas")
    if not bcrypt.checkpw(req.password.encode(), admin["password_hash"].encode()):
        raise HTTPException(status_code=401, detail="Credenciales inválidas")
    token = create_token(req.email)
    return TokenResponse(access_token=token, email=req.email)


@api_router.get("/auth/me")
async def get_me(email: str = Depends(verify_admin)):
    return {"email": email}


# --- Products (public read, admin write) ---
@api_router.get("/products", response_model=List[Product])
async def list_products(category: Optional[str] = None, only_active: bool = True):
    query = {}
    if only_active:
        query["active"] = True
    if category:
        query["category"] = category
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    for p in products:
        if isinstance(p.get('created_at'), str):
            p['created_at'] = datetime.fromisoformat(p['created_at'])
    return products


@api_router.get("/products/categories", response_model=List[str])
async def list_categories():
    cats = await db.products.distinct("category", {"active": True})
    return sorted(cats)


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    p = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    if isinstance(p.get('created_at'), str):
        p['created_at'] = datetime.fromisoformat(p['created_at'])
    return p


@api_router.post("/products", response_model=Product)
async def create_product(data: ProductCreate, admin_email: str = Depends(verify_admin)):
    prod = Product(**data.model_dump())
    doc = prod.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.products.insert_one(doc)
    return prod


@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, data: ProductUpdate, admin_email: str = Depends(verify_admin)):
    update_fields = {k: v for k, v in data.model_dump().items() if v is not None}
    if not update_fields:
        raise HTTPException(status_code=400, detail="Sin datos para actualizar")
    result = await db.products.find_one_and_update(
        {"id": product_id},
        {"$set": update_fields},
        projection={"_id": 0},
        return_document=True,
    )
    if not result:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    if isinstance(result.get('created_at'), str):
        result['created_at'] = datetime.fromisoformat(result['created_at'])
    return result


@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, admin_email: str = Depends(verify_admin)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return {"success": True}


# --- Orders ---
@api_router.post("/orders", response_model=Order)
async def create_order(data: OrderCreate):
    total = sum(item.price * item.quantity for item in data.items)
    order = Order(
        customer_name=data.customer_name,
        customer_email=data.customer_email,
        customer_phone=data.customer_phone,
        items=data.items,
        total=total,
        payment_method=data.payment_method,
        notes=data.notes,
        status="whatsapp_sent" if data.payment_method == "whatsapp" else "pending",
    )
    doc = order.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['items'] = [i.model_dump() for i in order.items]
    await db.orders.insert_one(doc)
    return order


@api_router.get("/orders", response_model=List[Order])
async def list_orders(admin_email: str = Depends(verify_admin)):
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    for o in orders:
        if isinstance(o.get('created_at'), str):
            o['created_at'] = datetime.fromisoformat(o['created_at'])
    return orders


# --- Mercado Pago ---
class PreferenceRequest(BaseModel):
    order_id: str


@api_router.post("/payment/create-preference")
async def create_preference(req: PreferenceRequest):
    order = await db.orders.find_one({"id": req.order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Orden no encontrada")

    items_mp = [
        {
            "title": item["name"][:250],
            "quantity": item["quantity"],
            "unit_price": float(item["price"]),
            "currency_id": "ARS",
        }
        for item in order["items"]
    ]

    preference_data = {
        "items": items_mp,
        "payer": {"email": order["customer_email"], "name": order["customer_name"]},
        "external_reference": order["id"],
        "notification_url": f"{APP_BASE_URL}/api/payment/webhook",
        "back_urls": {
            "success": f"{APP_BASE_URL}/checkout/success",
            "failure": f"{APP_BASE_URL}/checkout/failure",
            "pending": f"{APP_BASE_URL}/checkout/pending",
        },
        "auto_return": "approved",
        "statement_descriptor": "CHUNGY IMPRESIONES",
    }

    try:
        result = mp_sdk.preference().create(preference_data)
    except Exception as e:
        logger.error(f"MP SDK error: {e}")
        raise HTTPException(status_code=502, detail="Error al conectar con Mercado Pago")

    if result.get("status") not in (200, 201):
        logger.error(f"MP preference failed: {result}")
        raise HTTPException(status_code=502, detail=result.get("response", {}).get("message", "Error Mercado Pago"))

    resp = result["response"]
    await db.orders.update_one(
        {"id": req.order_id},
        {"$set": {"mp_preference_id": resp["id"]}},
    )
    return {
        "preference_id": resp["id"],
        "init_point": resp["init_point"],
        "sandbox_init_point": resp.get("sandbox_init_point"),
    }


@api_router.post("/payment/webhook")
async def payment_webhook(request: Request):
    try:
        body = await request.json()
    except Exception:
        body = {}
    logger.info(f"MP webhook: {body}")

    payment_id = None
    topic = body.get("type") or body.get("topic")
    if topic == "payment":
        payment_id = body.get("data", {}).get("id") or body.get("id")

    if not payment_id:
        return {"status": "ignored"}

    try:
        pay_result = mp_sdk.payment().get(payment_id)
        if pay_result.get("status") not in (200, 201):
            return {"status": "error"}
        payment = pay_result["response"]
        external_ref = payment.get("external_reference")
        mp_status = payment.get("status")
        if not external_ref:
            return {"status": "no_ref"}

        status_map = {
            "approved": "approved",
            "rejected": "rejected",
            "cancelled": "rejected",
            "refunded": "refunded",
            "pending": "pending",
            "in_process": "pending",
        }
        new_status = status_map.get(mp_status, "pending")
        await db.orders.update_one(
            {"id": external_ref},
            {"$set": {"status": new_status, "mp_payment_id": str(payment_id)}},
        )
    except Exception as e:
        logger.error(f"Webhook processing error: {e}")
    return {"status": "ok"}


# ============ Register & middleware ============
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
