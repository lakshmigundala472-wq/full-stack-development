# CodeAlpha Full Stack Development

Advanced full-stack development project with three integrated applications: E-Commerce, Social Media, and Unified Full-Stack platform.

## 🎯 Features

### Core Features
- ✅ **JWT Authentication** - Secure token-based authentication
- ✅ **RESTful APIs** - Complete REST API documentation
- ✅ **Form Validation** - Frontend and backend validation
- ✅ **Rate Limiting** - DDoS protection (100 req/15 min)
- ✅ **Structured Logging** - Request/error logging system
- ✅ **Error Handling** - Comprehensive error management
- ✅ **Responsive Design** - Mobile-friendly UI

### E-Commerce Features (Port 3000)
- 🛍️ Product catalog with search
- 🛒 Shopping cart management
- 📦 Order processing & history
- 👤 User registration/login
- 💳 Checkout with shipping

### Social Media Features (Port 3001)
- 📝 Create and share posts
- 💬 Comment on posts
- ❤️ Like/unlike functionality
- 👥 Follow/unfollow users
- 👤 User profiles

### Full-Stack App Features (Port 3002)
- Combines all E-Commerce + Social Media features
- Unified dashboard
- Single-page application

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- (Optional) Docker & Docker Compose

### Installation

**Option 1: Local Installation**

```bash
# E-Commerce
cd task1-ecommerce
npm install
npm start  # runs on http://localhost:3000

# Social Media (new terminal)
cd task2-social-media
npm install
npm start  # runs on http://localhost:3001

# Full-Stack (new terminal)
cd fullstack-app
npm install
npm start  # runs on http://localhost:3002
```

**Option 2: Docker Deployment**

```bash
# Build and run all three apps
docker-compose up

# Or build first
docker-compose build
docker-compose up
```

Services will be available at:
- E-Commerce: http://localhost:3000
- Social Media: http://localhost:3001
- Full-Stack: http://localhost:3002

### Environment Setup

Copy environment example and configure:

```bash
cp .env.example .env
# Edit .env with your configuration
```

**Environment Variables:**
```
NODE_ENV=development          # development, production, test
JWT_SECRET=your_secret_key    # Change in production!
PORT=3000                     # Server port
LOG_LEVEL=info               # debug, info, warn, error
RATE_LIMIT_WINDOW=15         # Minutes
RATE_LIMIT_MAX_REQUESTS=100  # Max requests per window
```

## 📚 Documentation

### Quick Links
- [API Documentation](./API_DOCUMENTATION.md) - Complete API reference
- [Code Improvements](./IMPROVEMENTS.md) - Refactoring details
- [Deployment Guide](./.env.example) - Environment configuration

## 🔐 Security Features

- **Password Security**
  - Bcrypt hashing (10 salt rounds)
  - Minimum 6 characters
  - No plain-text storage

- **Authentication**
  - JWT tokens with 7-day expiration
  - Bearer token validation
  - Protected endpoints

- **Input Validation**
  - Email format verification
  - Password strength requirements
  - Content length limits
  - Type checking

- **Rate Limiting**
  - 100 requests per 15 minutes per IP
  - Returns 429 status when exceeded
  - Automatic cleanup

## 📊 Architecture

### Project Structure
```
full-stack-development/
├── shared/                    # Shared utilities
│   └── utils/
│       ├── auth.js           # Authentication
│       ├── db.js             # Database operations
│       ├── validation.js      # Input validation
│       ├── errors.js          # Custom errors
│       ├── response.js        # Response wrapper
│       ├── logger.js          # Logging system
│       ├── rateLimit.js       # Rate limiting
│       ├── formValidator.js   # Frontend validation
│       ├── toast.js           # Toast notifications
│       └── idGenerator.js     # ID generation
├── fullstack-app/            # Combined app
├── task1-ecommerce/          # E-commerce app
├── task2-social-media/       # Social media app
├── docker-compose.yml        # Docker setup
├── API_DOCUMENTATION.md      # API reference
└── IMPROVEMENTS.md           # Code improvements
```

### Technology Stack
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **Database**: JSON file storage
- **Authentication**: JWT
- **Security**: bcryptjs, CORS
- **Logging**: Custom logger with file/console output
- **Deployment**: Docker, Docker Compose

## 🧪 Testing APIs

### Using cURL

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'

# Protected request (use token from login)
curl http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Using Postman
1. Import the collection (if provided)
2. Set `BASE_URL` environment variable
3. Use login to get token
4. Bearer token automatically applied to protected routes

## 📝 API Endpoints

### E-Commerce (Port 3000)
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/products` - List products
- `GET /api/products/:id` - Get product
- `POST /api/orders` - Create order
- `GET /api/orders` - User orders

### Social Media (Port 3001)
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/posts` - Create post
- `GET /api/posts` - List posts
- `POST /api/comments` - Add comment
- `POST /api/like` - Like post
- `POST /api/follow` - Follow user

[Full API Documentation →](./API_DOCUMENTATION.md)

## 🔍 Logging

Logs are automatically created in `logs/` directory:
- `info-YYYY-MM-DD.log` - Info level logs
- `error-YYYY-MM-DD.log` - Error logs
- `warn-YYYY-MM-DD.log` - Warnings

**Console Output:**
```
[2026-07-09T12:30:45.123Z] INFO: GET /api/products {status: 200, duration: 45ms, ip: 127.0.0.1}
```

## 🎨 Frontend Improvements

- **Modern UI/UX**
  - Gradient headers
  - Smooth animations
  - Better spacing & typography
  - Color-coded status messages

- **Form Validation**
  - Real-time error messages
  - Input field highlighting
  - Clear error descriptions

- **Toast Notifications**
  - Success/error feedback
  - Auto-dismiss after 3s
  - Positioned top-right

- **Responsive Design**
  - Mobile-first approach
  - Tablet optimization
  - Desktop layout

## 🚨 Rate Limiting

Returns 429 (Too Many Requests) when limit exceeded:

```json
{
  "success": false,
  "statusCode": 429,
  "error": "Too many requests, please try again later.",
  "retryAfter": 450
}
```

Headers included:
- `X-RateLimit-Limit: 100`
- `X-RateLimit-Remaining: 45`
- `X-RateLimit-Reset: 2026-07-09T12:45:00Z`

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3003 npm start
```

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Database Errors
```bash
# Create data directory
mkdir -p data
npm start
```

### Docker Issues
```bash
# Rebuild containers
docker-compose down
docker-compose up --build

# View logs
docker-compose logs -f [service-name]
```

## 📈 Performance Tips

1. **Enable Production Mode**
   ```bash
   NODE_ENV=production npm start
   ```

2. **Reduce Log Level**
   ```bash
   LOG_LEVEL=warn npm start
   ```

3. **Increase Rate Limits** (if needed)
   ```bash
   RATE_LIMIT_MAX_REQUESTS=200 npm start
   ```

## 🤝 Contributing

Improvements to code quality, features, or documentation are welcome!

## 📄 License

This project is part of the CodeAlpha internship program.

## 📞 Support

- Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API details
- Review [IMPROVEMENTS.md](./IMPROVEMENTS.md) for code changes
- Check logs in `logs/` directory for debugging

---

**Version**: 2.0.0  
**Last Updated**: 2026-07-09  
**Status**: ✅ Production Ready

## Notes

- Each backend stores data in `data/db.json` as a lightweight JSON database.
- The frontend is served as static files from the Express backend.
- Use the provided `README.md` inside each project for details.
