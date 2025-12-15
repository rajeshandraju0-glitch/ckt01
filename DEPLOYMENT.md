# Deployment Guide

This document provides step-by-step instructions for deploying the Cricket Score SaaS application.

## Pre-Deployment Checklist

- [ ] All code committed to Git repository
- [ ] Environment variables documented
- [ ] Database schema finalized
- [ ] Stripe account configured
- [ ] Domain names configured
- [ ] SSL certificates ready

## Build Steps

### 1. Frontend Build

```bash
cd frontend
npm ci
npm run build
```

**Output**: `.next` directory with production build

### 2. Backend Build

```bash
cd backend
npm ci
npx prisma generate
npm run build
```

**Output**: `dist` directory with compiled JavaScript

### 3. Database Setup

```bash
cd backend
npx prisma migrate deploy
```

## Docker Build Commands

### Build Frontend Image

```bash
docker build -f Dockerfile.frontend -t cricket-score-frontend:latest .
```

### Build Backend Image

```bash
docker build -f Dockerfile.backend -t cricket-score-backend:latest .
```

### Build All Services

```bash
docker-compose build
```

## Docker Run Commands

### Development (with docker-compose)

```bash
docker-compose up -d
```

### Production (with docker-compose)

```bash
docker-compose -f docker-compose.yml up -d
```

## Environment Variables Setup

### Frontend Environment Variables

Create `frontend/.env.production`:

```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_APP_NAME=Cricket Score SaaS
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

### Backend Environment Variables

Create `backend/.env.production`:

```env
NODE_ENV=production
PORT=5000

DATABASE_URL=postgresql://user:password@host:5432/dbname

JWT_SECRET=your-secret-key-minimum-32-characters
JWT_EXPIRES_IN=7d

STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_BASIC=price_...
STRIPE_PRICE_ID_PRO=price_...
STRIPE_PRICE_ID_ENTERPRISE=price_...

FRONTEND_URL=https://yourdomain.com

APP_NAME=Cricket Score SaaS
APP_URL=https://api.yourdomain.com
```

## Dokploy Deployment

See [DOKPLOY.md](./DOKPLOY.md) for detailed Dokploy deployment instructions.

## Manual Deployment Steps

### 1. Prepare Server

```bash
# Install Docker and Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 2. Clone Repository

```bash
git clone <repository-url>
cd ckt02
```

### 3. Configure Environment

```bash
# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Edit environment files with production values
nano backend/.env
nano frontend/.env.local
```

### 4. Start Services

```bash
# Start database first
docker-compose up -d postgres

# Wait for database to be ready
sleep 10

# Run migrations
cd backend
npx prisma migrate deploy

# Start all services
cd ..
docker-compose up -d
```

### 5. Verify Deployment

```bash
# Check backend health
curl http://localhost:5000/api/health

# Check frontend
curl http://localhost:3000

# Check logs
docker-compose logs -f
```

## Post-Deployment Tasks

1. **Verify Health Checks**:
   - Backend: `GET /api/health`
   - Frontend: `GET /`

2. **Test Authentication**:
   - Register a test user
   - Login and verify JWT token

3. **Test Stripe Integration**:
   - Create a test subscription
   - Verify webhook receives events

4. **Monitor Logs**:
   - Check application logs
   - Monitor error rates
   - Verify database connections

5. **Set Up Monitoring**:
   - Configure application monitoring
   - Set up alerts
   - Monitor performance metrics

## Rollback Procedure

If deployment fails:

1. **Stop Services**:
   ```bash
   docker-compose down
   ```

2. **Revert Code**:
   ```bash
   git checkout <previous-version>
   ```

3. **Rebuild and Deploy**:
   ```bash
   docker-compose build
   docker-compose up -d
   ```

## Maintenance

### Update Application

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose build
docker-compose up -d
```

### Database Migrations

```bash
cd backend
npx prisma migrate deploy
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Backup Database

```bash
docker exec ckt02-postgres pg_dump -U postgres ckt02_db > backup.sql
```

### Restore Database

```bash
docker exec -i ckt02-postgres psql -U postgres ckt02_db < backup.sql
```

## Troubleshooting

### Common Issues

1. **Port Already in Use**:
   - Change ports in `docker-compose.yml`
   - Or stop conflicting services

2. **Database Connection Failed**:
   - Verify `DATABASE_URL` is correct
   - Check database is running
   - Verify network connectivity

3. **Build Failures**:
   - Check Dockerfile paths
   - Verify all dependencies are listed
   - Check build logs for errors

4. **Environment Variables Not Loading**:
   - Verify `.env` files exist
   - Check variable names match exactly
   - Restart containers after changes

## Security Considerations

1. **Secrets Management**:
   - Never commit `.env` files
   - Use environment variables in production
   - Rotate secrets regularly

2. **Network Security**:
   - Use HTTPS in production
   - Configure firewall rules
   - Limit database access

3. **Application Security**:
   - Keep dependencies updated
   - Use security headers
   - Regular security audits

## Performance Optimization

1. **Caching**:
   - Enable Next.js caching
   - Use CDN for static assets
   - Implement API response caching

2. **Database Optimization**:
   - Use connection pooling
   - Add database indexes
   - Optimize queries

3. **Container Optimization**:
   - Use multi-stage builds
   - Minimize image size
   - Use Alpine Linux base images

