# Task 1: Simple E-commerce Store

## Advanced Features

- JWT authentication with hashed passwords
- Searchable product catalog
- Product details page with quantity selection
- Persistent cart in browser storage
- Secure backend order creation and order history
- Token-protected profile and orders endpoints

## Run

```bash
cd task1-ecommerce
npm install
npm start
```

Open `http://localhost:3000`.

## Endpoints

- GET `/api/products?q=`
- GET `/api/products/:id`
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/profile`
- POST `/api/orders`
- GET `/api/orders`

## Notes

- Authentication tokens are stored in browser local storage.
- The backend uses `data/db.json` as a lightweight database.
- Use `orders.html` to review past orders.
