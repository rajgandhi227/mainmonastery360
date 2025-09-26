# Monastery 360 - Custom Backend

A custom Node.js/Express backend for the Monastery 360 platform, replacing third-party services with your own infrastructure.

## Features

- **Custom Database**: PostgreSQL with optimized schema
- **Custom AI Chatbot**: Rule-based responses for monastery queries (no OpenAI dependency)
- **Complete API**: All endpoints for monasteries, events, contact, feedback, and archives
- **Authentication**: JWT-based user authentication
- **Email Integration**: Contact form notifications
- **File Management**: Archive and media handling
- **Security**: Rate limiting, CORS, input validation
- **Logging**: Comprehensive error and access logging

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT
- **Email**: Nodemailer
- **Validation**: Express-validator
- **Security**: Helmet, CORS, Rate limiting
- **Logging**: Winston

## Quick Start

### 1. Prerequisites

- Node.js (v18+)
- PostgreSQL (v12+)
- npm or yarn

### 2. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd monastery-backend

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Edit environment variables
nano .env
```

### 3. Database Setup

```bash
# Create PostgreSQL database
createdb monastery360

# Run migrations
npm run migrate

# Seed sample data (optional)
npm run seed
```

### 4. Environment Configuration

Edit `.env` file with your settings:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=monastery360
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Email Configuration (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
FROM_EMAIL=noreply@monastery360.org

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```

### 5. Start Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PATCH /api/auth/profile` - Update profile
- `PATCH /api/auth/change-password` - Change password
- `GET /api/auth/verify` - Verify token

### Monasteries
- `GET /api/monasteries` - List monasteries (with filtering)
- `GET /api/monasteries/:id` - Get single monastery
- `GET /api/monasteries/search/:query` - Search monasteries
- `GET /api/monasteries/region/:region` - Get by region
- `GET /api/monasteries/featured/list` - Get featured monasteries
- `GET /api/monasteries/stats/overview` - Get statistics

### Events
- `GET /api/events` - List events (with filtering)
- `GET /api/events/:id` - Get single event
- `GET /api/events/upcoming/list` - Get upcoming events
- `GET /api/events/featured/list` - Get featured events
- `GET /api/events/date/:start/:end` - Get by date range
- `GET /api/events/category/:category` - Get by category
- `GET /api/events/search/:query` - Search events
- `GET /api/events/stats/overview` - Get statistics

### Contact
- `POST /api/contact` - Submit contact form
- `GET /api/contact` - Get contact messages (admin)
- `GET /api/contact/:id` - Get single message
- `PATCH /api/contact/:id/status` - Update status
- `GET /api/contact/stats/overview` - Get statistics

### Feedback
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback` - Get feedback (admin)
- `GET /api/feedback/:id` - Get single feedback
- `PATCH /api/feedback/:id/status` - Update status
- `GET /api/feedback/category/:category` - Get by category
- `GET /api/feedback/rating/:rating` - Get by rating
- `GET /api/feedback/stats/overview` - Get statistics

### Chat
- `POST /api/chat` - Chat with AI
- `GET /api/chat/history/:sessionId` - Get chat history
- `POST /api/chat/session` - Create chat session

### Archives
- `GET /api/archives` - List archives (with filtering)
- `GET /api/archives/:id` - Get single archive
- `GET /api/archives/search/:query` - Search archives
- `GET /api/archives/type/:type` - Get by type
- `GET /api/archives/monastery/:monasteryId` - Get by monastery
- `GET /api/archives/types/list` - Get archive types
- `GET /api/archives/tags/list` - Get archive tags
- `GET /api/archives/stats/overview` - Get statistics

## Custom AI Chatbot

The chatbot uses rule-based responses instead of OpenAI:

- **Monastery Information**: Detailed responses about Rumtek, Pemayangtse, Tashiding, Enchey
- **Festival Knowledge**: Losar, Saga Dawa, Sonam Lhosar, Bumchu
- **Cultural Context**: Architecture, history, spiritual significance
- **Visitor Guidance**: Travel tips, etiquette, best times to visit

## Database Schema

### Core Tables
- `users` - User accounts and authentication
- `monasteries` - Monastery information and metadata
- `events` - Festival and event data
- `contact_messages` - Contact form submissions
- `feedback` - User feedback and ratings
- `chat_sessions` - Chat conversation tracking
- `chat_messages` - Individual chat messages
- `archives` - Digital archive items

### Key Features
- **Indexes**: Optimized for common queries
- **Relationships**: Proper foreign key constraints
- **Timestamps**: Automatic created_at/updated_at
- **Soft Deletes**: Status-based filtering
- **Full-text Search**: PostgreSQL search capabilities

## Security Features

- **Rate Limiting**: Configurable request limits
- **CORS**: Cross-origin request handling
- **Input Validation**: Comprehensive request validation
- **SQL Injection Protection**: Parameterized queries
- **Password Hashing**: bcrypt with salt rounds
- **JWT Security**: Secure token-based authentication
- **Helmet**: Security headers

## Deployment

### Docker (Recommended)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Environment Variables

Set these in your production environment:

```bash
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://user:pass@host:port/db
JWT_SECRET=your_production_secret
SMTP_USER=your_email
SMTP_PASS=your_password
FRONTEND_URL=https://yourdomain.com
```

### Database Migration

```bash
# Run migrations
npm run migrate

# The migration script will:
# 1. Create all tables
# 2. Add indexes
# 3. Insert sample data
```

## Monitoring & Logging

- **Winston Logger**: Structured logging
- **Error Tracking**: Comprehensive error handling
- **Performance**: Query timing and optimization
- **Health Checks**: `/health` endpoint

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Run migrations
npm run migrate

# Check logs
tail -f logs/combined.log
```

## API Documentation

All endpoints return JSON responses with consistent structure:

```json
{
  "success": true,
  "data": { ... },
  "pagination": { ... },
  "error": "Error message"
}
```

## Support

For issues and questions:
1. Check the logs in `logs/` directory
2. Verify database connection
3. Check environment variables
4. Review API documentation

## License

MIT License - see LICENSE file for details.
