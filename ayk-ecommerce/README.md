# AYK E-Commerce Platform

A full-stack jewelry e-commerce platform built with React + Vite (frontend) and Cloudflare Workers + Hono (backend), using Google Sheets as the database and Cloudinary for image storage.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, TailwindCSS, Framer Motion |
| Backend | Cloudflare Workers, Hono, TypeScript |
| Database | Google Sheets (via google-spreadsheet) |
| Images | Cloudinary |
| Auth | JWT + CSRF tokens |
| Cache | Cloudflare KV |

## Project Structure

```
ayk-ecommerce/
├── apps/
│   ├── web/          # React frontend
│   └── api/          # Cloudflare Workers API
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 18+
- Wrangler CLI (`npm install -g wrangler`)
- Cloudflare account
- Google Cloud service account with Sheets API enabled
- Cloudinary account

### 1. Setup Google Sheets
Create a Google Sheet with two tabs:
- `products` columns: `id, name, price, stock, image1, image2, image3, description, status, variants, category`
- `orders` columns: `id, reference, name, phone, location, product_name, quantity, amount, status, timestamp, variant`

### 2. Deploy API
```bash
cd apps/api
npm install
wrangler login
wrangler kv:namespace create "KV"
# Add KV namespace ID to wrangler.toml

wrangler secret put GOOGLE_SERVICE_ACCOUNT   # Paste full service account JSON
wrangler secret put CLOUDINARY_API_SECRET
wrangler secret put JWT_SECRET               # openssl rand -base64 32
wrangler secret put ADMIN_PASSWORD_HASH      # Your admin password
wrangler deploy --env=production
```

### 3. Deploy Frontend
```bash
cd apps/web
npm install
# Edit .env.production with your API URL
npm run build
wrangler pages deploy dist --project-name=ayk-storefront
```

## Security Checklist
- [ ] Rotate Google service account key after first deploy
- [ ] Rotate Cloudinary API secret
- [ ] Set strong admin password
- [ ] Enable Cloudflare SSL Full (Strict)
- [ ] Configure CORS with your actual domain in `apps/api/src/index.ts`

## Admin Access
Visit `/?admin=true` to access the admin panel.

Default credentials (CHANGE IMMEDIATELY):
- Username: `admin`
- Password: `Yvon2026Secure!`
