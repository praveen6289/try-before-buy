# Try Before Buy - Virtual Dress for Kidswear

Production-ready full-stack ecommerce starter for virtual kidswear try-on. Customers can browse products, upload a child photo, generate an AI try-on preview, receive a size suggestion, add items to cart, and complete a Razorpay-ready checkout flow.

## Stack

- Frontend: React, React Router, Axios, Tailwind CSS, Vite
- Backend: Node.js, Express.js, MongoDB Atlas ready, Mongoose, JWT, Cloudinary, Replicate adapter, Razorpay-ready
- Backend coding style: ES5 syntax with `var`, `function`, `require`, and `module.exports`

## Project Structure

```text
backend/
frontend/
postman/
package.json
README.md
```

## Features

- JWT authentication with protected user and admin routes
- Product catalog, details page, and admin product management
- External product import path for real-image demo testing
- Cloudinary-backed uploads for child photos and product/garment images
- Adapter-based AI try-on service with:
  - `AI_PROVIDER=replicate`
  - `AI_PROVIDER=mock`
- Size suggestion service with fit results:
  - `Too Tight`
  - `Perfect Fit`
  - `Loose`
- Cart management and Razorpay order creation
- Mock-safe payment and try-on behavior when keys are not configured
- Helmet, CORS, rate limiting, file validation, upload size caps, and central error handling

## Environment Variables

Create `backend/.env` from [backend/.env.example](/C:/Users/NNBE/Documents/Codex/2026-04-26/build-a-production-ready-full-stack/backend/.env.example) and `frontend/.env` from [frontend/.env.example](/C:/Users/NNBE/Documents/Codex/2026-04-26/build-a-production-ready-full-stack/frontend/.env.example).

### Backend

```env
PORT=5000
MONGO_URI=
JWT_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
REPLICATE_API_TOKEN=
REPLICATE_VTON_MODEL=owner/model-name
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
FRONTEND_URL=http://localhost:5173
AI_PROVIDER=mock
EXTERNAL_PRODUCT_PROVIDER=dummyjson
DUMMYJSON_BASE_URL=https://dummyjson.com
EBAY_BROWSE_API_BASE_URL=https://api.ebay.com/buy/browse/v1
EBAY_CLIENT_ID=
```

### Frontend

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Local Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Configure env files.

3. Seed products:

```bash
npm run seed
```

This now attempts to import real demo product images from the configured external provider first. If that external fetch fails, it falls back to the local placeholder seed.

You can explicitly import external products with:

```bash
npm --prefix backend run seed:external
```

4. Start backend:

```bash
npm run dev:backend
```

5. Start frontend:

```bash
npm run dev:frontend
```

6. Or start both together from the project root:

```bash
npm install
npm run dev
```

## Integration Behavior

### Cloudinary

- If Cloudinary env vars are present, uploads are pushed to Cloudinary and `secure_url` is stored.
- If credentials are missing, upload endpoints fall back to deterministic mock image URLs so the flow still works.

### Replicate

- Set `AI_PROVIDER=replicate` and configure:
  - `REPLICATE_API_TOKEN`
  - `REPLICATE_VTON_MODEL=owner/model-name`
- The backend:
  - creates a prediction using the configured model
  - polls until `succeeded` or `failed`
  - uploads the generated output URL to Cloudinary
  - stores the final preview URL in MongoDB

### Razorpay

- If `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are present:
  - backend creates a real Razorpay order
  - frontend opens Razorpay Checkout
  - backend verifies the payment signature before confirming the order
- If keys are missing:
  - checkout uses a mock confirmation path so the rest of the purchase flow remains testable

## Admin Access

Public registration always creates a normal user for safety.

To promote an admin user, update the `role` field in MongoDB from `user` to `admin` for the desired account.

## Main APIs

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/profile`

### Products

- `GET /api/products`
- `GET /api/products/:id`
- `GET /api/products/admin/all`
- `POST /api/products/admin/import-external`
- `POST /api/products/admin`
- `PUT /api/products/admin/:id`
- `DELETE /api/products/admin/:id`

### Uploads

- `POST /api/uploads/person-photo`
- `POST /api/uploads/product-image`

### Try-On

- `POST /api/tryon/create`
- `GET /api/tryon/:id`
- `GET /api/tryon/user/history`

### Size

- `POST /api/size/suggest`

### Cart

- `GET /api/cart`
- `POST /api/cart/add`
- `PUT /api/cart/update`
- `DELETE /api/cart/remove/:productId`

### Orders

- `POST /api/orders/create-razorpay-order`
- `POST /api/orders/verify-payment`
- `GET /api/orders/my-orders`

### Admin

- `GET /api/admin/stats`
- `GET /api/admin/orders`
- `GET /api/admin/tryon-requests`

## Deployment Guide

### Frontend on Vercel

1. Import the `frontend` folder as a Vite project.
2. Set:
   - `VITE_API_BASE_URL=https://your-backend-domain/api`
3. Deploy.

### Backend on Render or Railway

1. Deploy the `backend` folder as a Node.js service.
2. Add all backend env vars from the example file.
3. Set the start command:

```bash
npm start
```

### MongoDB Atlas

1. Create a cluster.
2. Create a database user.
3. Allow network access for your deployment platform.
4. Put the Atlas connection string into `MONGO_URI`.

### Cloudinary

1. Create a Cloudinary account.
2. Copy:
   - cloud name
   - API key
   - API secret
3. Add them to backend env variables.

## Postman

Import [postman/Try-Before-Buy.postman_collection.json](/C:/Users/NNBE/Documents/Codex/2026-04-26/build-a-production-ready-full-stack/postman/Try-Before-Buy.postman_collection.json) into Postman for request examples.

## Seed Data

Seed entry points live in:

- [backend/src/seed/seedProducts.js](/C:/Users/NNBE/Documents/Codex/2026-04-26/build-a-production-ready-full-stack/backend/src/seed/seedProducts.js)
- [backend/src/seed/seedExternalProducts.js](/C:/Users/NNBE/Documents/Codex/2026-04-26/build-a-production-ready-full-stack/backend/src/seed/seedExternalProducts.js)
