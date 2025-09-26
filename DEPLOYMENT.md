# Monastery 360 - Deployment Guide

Complete deployment guide for the Monastery 360 platform with custom backend.

## 🚀 Quick Deployment

### Option 1: Docker Compose (Recommended)

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: monastery360
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: your_secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    restart: unless-stopped

  # Backend API
  backend:
    build: ./backend
    environment:
      NODE_ENV: production
      PORT: 5000
      DB_HOST: postgres
      DB_PORT: 5432
      DB_NAME: monastery360
      DB_USER: postgres
      DB_PASSWORD: your_secure_password
      JWT_SECRET: your_super_secret_jwt_key_here
      SMTP_USER: your_email@gmail.com
      SMTP_PASS: your_app_password
      FRONTEND_URL: http://localhost:5173
    ports:
      - "5000:5000"
    depends_on:
      - postgres
    restart: unless-stopped
    volumes:
      - ./backend/logs:/app/logs
      - ./backend/uploads:/app/uploads

  # Frontend
  frontend:
    build: .
    environment:
      VITE_API_URL: http://localhost:5000/api
    ports:
      - "5173:5173"
    depends_on:
      - backend
    restart: unless-stopped

volumes:
  postgres_data:
```

### Option 2: Manual Deployment

#### 1. Backend Setup

```bash
# Install dependencies
cd backend
npm install

# Set up environment
cp env.example .env
# Edit .env with your configuration

# Set up database
createdb monastery360
npm run migrate

# Start backend
npm start
```

#### 2. Frontend Setup

```bash
# Install dependencies
npm install

# Set up environment
cp env.example .env
# Edit .env with your API URL

# Build for production
npm run build

# Serve with nginx or serve
npx serve -s dist -l 5173
```

## 🌐 Production Deployment

### Using VPS/Cloud Server

#### 1. Server Requirements
- Ubuntu 20.04+ or CentOS 8+
- 2GB RAM minimum
- 20GB storage
- Node.js 18+
- PostgreSQL 12+
- Nginx (optional)

#### 2. Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Install Nginx
sudo apt install nginx -y

# Install PM2 for process management
sudo npm install -g pm2
```

#### 3. Database Setup

```bash
# Create database and user
sudo -u postgres psql
CREATE DATABASE monastery360;
CREATE USER monastery_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE monastery360 TO monastery_user;
\q
```

#### 4. Deploy Application

```bash
# Clone repository
git clone <your-repo-url>
cd monastery-360

# Backend setup
cd backend
npm install --production
cp env.example .env
# Edit .env with production values
npm run migrate

# Frontend setup
cd ..
npm install
npm run build

# Start with PM2
pm2 start backend/server.js --name "monastery-backend"
pm2 start "npx serve -s dist -l 5173" --name "monastery-frontend"
pm2 save
pm2 startup
```

#### 5. Nginx Configuration

Create `/etc/nginx/sites-available/monastery360`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:5173;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/monastery360 /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Using Cloud Platforms

#### Heroku Deployment

1. **Backend to Heroku:**

```bash
# Install Heroku CLI
# Create Heroku app
heroku create monastery-backend

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_secret_key
heroku config:set SMTP_USER=your_email
heroku config:set SMTP_PASS=your_password

# Deploy
git subtree push --prefix backend heroku main
```

2. **Frontend to Netlify/Vercel:**

```bash
# Build frontend
npm run build

# Deploy to Netlify
npx netlify deploy --prod --dir=dist

# Or deploy to Vercel
npx vercel --prod
```

#### AWS Deployment

1. **Using EC2:**
   - Launch Ubuntu 20.04 instance
   - Follow VPS deployment steps
   - Configure security groups for ports 80, 443, 22

2. **Using ECS with Fargate:**
   - Create ECS cluster
   - Build Docker images
   - Create task definitions
   - Set up Application Load Balancer

#### DigitalOcean App Platform

1. Create `app.yaml`:

```yaml
name: monastery360
services:
- name: backend
  source_dir: backend
  github:
    repo: your-username/monastery-360
    branch: main
  run_command: npm start
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: NODE_ENV
    value: production
  - key: DB_HOST
    value: ${db.HOSTNAME}
  - key: DB_PASSWORD
    value: ${db.PASSWORD}
  - key: JWT_SECRET
    value: your_secret_key

- name: frontend
  source_dir: .
  github:
    repo: your-username/monastery-360
    branch: main
  run_command: npm run build && npx serve -s dist -l 8080
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: VITE_API_URL
    value: ${backend.PUBLIC_URL}/api

databases:
- name: db
  engine: PG
  version: "13"
```

## 🔧 Environment Configuration

### Backend Environment Variables

```env
# Production Settings
NODE_ENV=production
PORT=5000

# Database
DB_HOST=your_db_host
DB_PORT=5432
DB_NAME=monastery360
DB_USER=your_db_user
DB_PASSWORD=your_secure_password

# Security
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
FROM_EMAIL=noreply@monastery360.org

# CORS
FRONTEND_URL=https://yourdomain.com
```

### Frontend Environment Variables

```env
# API Configuration
VITE_API_URL=https://your-backend-domain.com/api

# App Configuration
VITE_APP_NAME=Monastery 360
VITE_APP_VERSION=1.0.0
```

## 📊 Monitoring & Maintenance

### Health Checks

```bash
# Check backend health
curl http://localhost:5000/health

# Check database connection
psql -h localhost -U postgres -d monastery360 -c "SELECT 1;"

# Check PM2 processes
pm2 status
pm2 logs
```

### Backup Strategy

```bash
# Database backup
pg_dump monastery360 > backup_$(date +%Y%m%d).sql

# Automated backup script
#!/bin/bash
pg_dump monastery360 | gzip > /backups/monastery360_$(date +%Y%m%d_%H%M%S).sql.gz
find /backups -name "*.sql.gz" -mtime +7 -delete
```

### SSL Certificate

```bash
# Using Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Failed:**
   ```bash
   # Check PostgreSQL status
   sudo systemctl status postgresql
   
   # Check connection
   psql -h localhost -U postgres -d monastery360
   ```

2. **Backend Not Starting:**
   ```bash
   # Check logs
   pm2 logs monastery-backend
   
   # Check environment
   pm2 show monastery-backend
   ```

3. **Frontend Build Fails:**
   ```bash
   # Clear cache
   npm cache clean --force
   
   # Reinstall dependencies
   rm -rf node_modules package-lock.json
   npm install
   ```

### Performance Optimization

1. **Database Indexing:**
   ```sql
   -- Add indexes for better performance
   CREATE INDEX CONCURRENTLY idx_events_date ON events(date);
   CREATE INDEX CONCURRENTLY idx_monasteries_region ON monasteries(region);
   ```

2. **Caching:**
   ```bash
   # Install Redis for caching
   sudo apt install redis-server
   
   # Configure Redis in backend
   ```

3. **CDN Setup:**
   - Use CloudFlare or AWS CloudFront
   - Configure static asset caching
   - Enable gzip compression

## 📈 Scaling

### Horizontal Scaling

1. **Load Balancer:**
   ```nginx
   upstream backend {
       server backend1:5000;
       server backend2:5000;
   }
   ```

2. **Database Replication:**
   - Set up read replicas
   - Configure connection pooling

3. **Microservices:**
   - Split into separate services
   - Use API Gateway
   - Implement service discovery

## 🔒 Security Checklist

- [ ] Change default passwords
- [ ] Enable firewall (ufw)
- [ ] Configure SSL/TLS
- [ ] Set up rate limiting
- [ ] Enable CORS properly
- [ ] Use environment variables
- [ ] Regular security updates
- [ ] Database encryption
- [ ] Backup encryption
- [ ] Monitor logs

## 📞 Support

For deployment issues:
1. Check application logs
2. Verify environment variables
3. Test database connectivity
4. Check network configuration
5. Review security settings

## 🎯 Next Steps

1. **Set up monitoring:** Use tools like New Relic, DataDog, or Prometheus
2. **Implement CI/CD:** GitHub Actions, GitLab CI, or Jenkins
3. **Add caching:** Redis for session and data caching
4. **Set up backups:** Automated database and file backups
5. **Configure monitoring:** Uptime monitoring and alerting
