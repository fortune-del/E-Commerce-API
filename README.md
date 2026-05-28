# 🛒 E-Commerce API

A RESTful API built with Node.js, Express, and MongoDB for products, users, auth, and orders.

## Features

- MongoDB + Mongoose data models
- User registration, login, profile update
- JWT authentication and protected routes
- Product CRUD with reviews and stats
- Order creation, payment status, and admin order management
- Seed script for sample data
- Security: Helmet, CORS, rate limiting

## Setup

```bash
npm install
cp .env.example .env
# Edit .env to use your MongoDB connection string
npm run seed
npm run dev
```

## Scripts

- `npm start` — Run the app in production mode
- `npm run dev` — Run the app with nodemon
- `npm run seed` — Seed sample users and products
- `npm run seed:destroy` — Delete all seeded users and products

## Environment Variables

Use `.env` to set:

- `MONGO_URI` or `MONGODB_URI`
- `PORT`
- `JWT_SECRET`
- `JWT_EXPIRE`
- `NODE_ENV`
- `CLIENT_URL`

## API Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/auth/me`
- `PUT /api/auth/password`
- `POST /api/auth/logout`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products` (admin)
- `PUT /api/products/:id` (admin)
- `PATCH /api/products/:id` (admin)
- `DELETE /api/products/:id` (admin)
- `POST /api/orders` (protected)
- `GET /api/orders` (protected)

## GitHub Ready

1. Initialize git:
   ```bash
git init
   ```
2. Add a remote repository:
   ```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
   ```
3. Push to GitHub:
   ```bash
git add .
git commit -m "Initial e-commerce API setup"
git push -u origin main
   ```
