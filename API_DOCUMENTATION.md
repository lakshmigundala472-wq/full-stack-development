# API Documentation

## Overview

This documentation covers the REST APIs for all three CodeAlpha applications:
- **E-Commerce API** (Port 3000)
- **Social Media API** (Port 3001)
- **Full-Stack API** (Port 3002)

## Authentication

All protected endpoints require JWT Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Rate Limiting

All endpoints are rate-limited:
- **Window**: 15 minutes
- **Max Requests**: 100 per IP
- **Headers**: 
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`

## Response Format

### Success Response
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operation successful",
  "data": { }
}
```

### Error Response
```json
{
  "success": false,
  "statusCode": 400,
  "error": "Error description"
}
```

## E-Commerce API (Port 3000)

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { }
  }
}
```

### Product Endpoints

#### Get All Products
```
GET /api/products?q=laptop&limit=12&offset=0

Response: 200 OK
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "name": "CodeAlpha Laptop",
        "price": 1099,
        "description": "High-performance laptop",
        "stock": 12,
        "image": "https://..."
      }
    ],
    "total": 1,
    "limit": 12,
    "offset": 0
  }
}
```

**Query Parameters:**
- `q` (optional): Search query
- `limit` (optional): Items per page (default: 12, max: 100)
- `offset` (optional): Page offset (default: 0)

#### Get Product by ID
```
GET /api/products/:id

Response: 200 OK
{
  "success": true,
  "data": { product object }
}
```

### Order Endpoints

#### Create Order
```
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "id": 1,
      "name": "CodeAlpha Laptop",
      "price": 1099,
      "quantity": 1
    }
  ],
  "shippingAddress": "123 Main St, New York, NY 10001"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": 1,
    "userId": 1,
    "items": [],
    "shippingAddress": "...",
    "total": 1099,
    "status": "Processing",
    "createdAt": "2026-07-09T..."
  }
}
```

#### Get User Orders
```
GET /api/orders
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [ order objects ]
}
```

#### Get User Profile
```
GET /api/auth/profile
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2026-07-09T..."
  }
}
```

---

## Social Media API (Port 3001)

### Posts Endpoints

#### Get All Posts
```
GET /api/posts
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": 1,
      "authorId": 1,
      "authorName": "John Doe",
      "content": "Hello world!",
      "likes": 5,
      "likedByMe": false,
      "authorFollowed": false,
      "comments": [],
      "createdAt": "2026-07-09T..."
    }
  ]
}
```

#### Create Post
```
POST /api/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "This is my new post"
}

Response: 201 Created
{
  "success": true,
  "data": { post object }
}
```

**Validation:**
- Content must be 1-5000 characters
- Content is required

### Comments Endpoints

#### Add Comment
```
POST /api/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "postId": 1,
  "content": "Great post!"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": 1,
    "postId": 1,
    "authorId": 1,
    "authorName": "John Doe",
    "content": "Great post!",
    "createdAt": "2026-07-09T..."
  }
}
```

**Validation:**
- Content must be 1-1000 characters

### Like Endpoints

#### Like/Unlike Post
```
POST /api/like
Authorization: Bearer <token>
Content-Type: application/json

{
  "postId": 1
}

Response: 200 OK
{
  "success": true,
  "data": {
    "likes": 6,
    "likedByMe": true
  },
  "message": "Like updated."
}
```

### Follow Endpoints

#### Follow/Unfollow User
```
POST /api/follow
Authorization: Bearer <token>
Content-Type: application/json

{
  "targetId": 2
}

Response: 200 OK
{
  "success": true,
  "message": "Now following user."
}
```

### User Endpoints

#### Get Profile
```
GET /api/profile
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "followers": 10,
    "following": 5,
    "posts": []
  }
}
```

---

## Full-Stack API (Port 3002)

Combines all endpoints from both E-Commerce and Social Media APIs.

---

## Error Codes

| Status | Description |
|--------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing/invalid token |
| 403 | Forbidden - Access denied |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server error |

---

## Input Validation

### Email Validation
- Must match standard email format
- Example: `user@example.com`

### Password Validation
- Minimum 6 characters
- No special requirements

### Post Content
- Minimum 1 character
- Maximum 5000 characters

### Comments
- Minimum 1 character
- Maximum 1000 characters

### Name
- Minimum 2 characters
- Cannot be empty

---

## Example cURL Requests

### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Products
```bash
curl http://localhost:3000/api/products?q=laptop
```

### Protected Request
```bash
curl http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create Post
```bash
curl -X POST http://localhost:3001/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Hello world!"
  }'
```

---

## Testing

Use Postman or similar tools with the following setup:

1. **Environment Variables:**
   - `BASE_URL`: http://localhost:3000
   - `TOKEN`: (Set after login)

2. **Collection**: Import provided Postman collection (if available)

3. **Testing Flow:**
   - Register → Get token
   - Use token in subsequent requests
   - Test all endpoints

---

## Support

For issues or questions, please refer to the main README.md or contact support.
