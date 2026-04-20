# Chungy Impresiones - PRD

## Original Problem Statement
"quiero crear una pagina web con html css js y react. para una tienda donde pueda vender por mercado pago y pueda mandar en el carrito apor whatsapp"

## Brand
- **Name**: CHUNGY IMPRESIONES
- **Colors**: Black (#000) / Cyan (#06B6D4) / Yellow (#FACC15) / White
- **Typography**: Outfit (headings), Work Sans (body), IBM Plex Mono (technical/prices)
- **WhatsApp**: +54 9 11 2535-2185

## Architecture
- **Backend**: FastAPI + MongoDB (Motor) + JWT auth + Mercado Pago SDK
- **Frontend**: React 19 + React Router + Tailwind + shadcn/ui + sonner (toasts)
- **State**: Cart via React Context + localStorage persistence

## User Personas
1. **Cliente final**: Browses catalog, adds items to cart, checks out via MP or WhatsApp
2. **Admin (dueño)**: Logs in, manages products (CRUD), views orders

## Core Requirements (Static)
- Product catalog with categories, filtering, images
- Shopping cart (add/remove/quantity/persistence)
- Two checkout methods: Mercado Pago Checkout Pro + WhatsApp cart send
- Admin login + dashboard for product + order management
- Black branded theme matching the logo

## Implemented (2026-04-20)
- ✅ 8 seeded products across 8 categories (3D, Tarjetas, Folletos, Volantes, Gran Formato, Stickers, Vinilos, Fotos)
- ✅ Home page with Hero, ticker marquee, product grid, category filters, services strip, footer
- ✅ Cart drawer (shadcn Sheet) with qty controls, totals, two checkout CTAs
- ✅ Checkout form collecting name/email/phone/notes
- ✅ Mercado Pago: preference creation + webhook handling + success/failure/pending redirect pages
- ✅ WhatsApp: builds pre-formatted order message and opens wa.me
- ✅ Admin login (JWT, bcrypt) at /admin/login
- ✅ Admin dashboard at /admin with Products tab (CRUD modal) and Orders tab
- ✅ Floating WhatsApp button with pulse animation
- ✅ 17/17 backend tests passing; frontend E2E verified

## Credentials (stored in .env)
- MP Access Token: configured
- Admin: chungyimpresiones@gmail.com / Tonomac5083
- JWT secret: configured

## Backlog (P1/P2)
- P1: Add DialogDescription to cart drawer to silence Radix a11y warning
- P1: Product images upload (Object Storage) instead of URL only
- P1: Email notifications on new orders (Resend integration)
- P2: Order status management (preparing, shipped, delivered) from admin
- P2: Product search bar
- P2: Featured/bestsellers section
- P2: SEO meta tags and Open Graph
- P2: Guest order tracking (order id lookup)
