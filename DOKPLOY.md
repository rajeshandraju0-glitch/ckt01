# Dokploy Deployment Guide

This guide covers deploying the Cricket Score SaaS application using Dokploy.

## Prerequisites

- Dokploy instance installed and running
- Docker and Docker Compose installed on server
- Domain name configured (optional but recommended)
- SSL certificate (Let's Encrypt via Dokploy)
- Stripe account with API keys
- PostgreSQL database (can use Dokploy's PostgreSQL service)

## Project Structure

```
ckt02/
├── frontend/          # Next.js frontend
├── backend/           # Express backend
├── prisma/            # Prisma schema and migrations
├── Dockerfile.frontend
├── Dockerfile.backend
├── docker-compose.yml
└── .dockerignore
```

## Dokploy Setup Steps

### 1. Connect Repository

1. **Add Git Repository**:
   - Go to Dokploy Dashboard → Applications → New Application
   - Connect your GitHub/GitLab repository
   - Select branch: `main` or `master`
   - Set build context: `.` (root directory)

### 2. Configure Frontend Application

**Application Settings:**
- **Name**: `cricket-score-frontend`
- **Dockerfile**: `Dockerfile.frontend`
- **Dockerfile Context**: `.` (root)
- **Port**: `3000`
- **Build Arguments**:
  ```
  NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
  NEXT_PUBLIC_APP_NAME=Cricket Score SaaS
  NEXT_PUBLIC_APP_URL=https://yourdomain.com
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
  ```

**Environment Variables:**
```
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_APP_NAME=Cricket Score SaaS
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

**Domain Configuration:**
- Domain: `yourdomain.com` or `app.yourdomain.com`
- SSL: Enable Let's Encrypt
- Redirect HTTP to HTTPS: Yes

### 3. Configure Backend Application

**Application Settings:**
- **Name**: `cricket-score-backend`
- **Dockerfile**: `Dockerfile.backend`
- **Dockerfile Context**: `.` (root)
- **Port**: `5000`

**Environment Variables:**
```env
# Server Configuration
NODE_ENV=production
PORT=5000

# Database (use Dokploy PostgreSQL or external)
DATABASE_URL=postgresql://user:password@postgres:5432/ckt02_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long
JWT_EXPIRES_IN=7d

# Stripe Configuration
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_BASIC=price_...
STRIPE_PRICE_ID_PRO=price_...
STRIPE_PRICE_ID_ENTERPRISE=price_...

# CORS Configuration
FRONTEND_URL=https://yourdomain.com

# Application Configuration
APP_NAME=Cricket Score SaaS
APP_URL=https://api.yourdomain.com
```

**Domain Configuration:**
- Domain: `api.yourdomain.com`
- SSL: Enable Let's Encrypt
- Redirect HTTP to HTTPS: Yes

**Health Check:**
- Path: `/api/health`
- Interval: 30s
- Timeout: 10s
- Retries: 3

### 4. Configure Database

**Option A: Use Dokploy PostgreSQL Service**
1. Create PostgreSQL service in Dokploy
2. Note the connection details
3. Update `DATABASE_URL` in backend environment variables

**Option B: External PostgreSQL**
1. Use managed PostgreSQL (AWS RDS, DigitalOcean, etc.)
2. Update `DATABASE_URL` with external connection string
3. Ensure database is accessible from Dokploy server

### 5. Database Migrations

After backend deployment:

1. **SSH into backend container** or use Dokploy terminal:
   ```bash
   # Generate Prisma Client
   npx prisma generate
   
   # Run migrations
   npx prisma migrate deploy
   ```

2. **Or add to startup script** (recommended):
   Create `backend/scripts/start.sh`:
   ```bash
   #!/bin/sh
   npx prisma generate
   npx prisma migrate deploy
   node dist/index.js
   ```

### 6. Stripe Webhook Configuration

1. **Get Webhook URL**:
   - Backend URL: `https://api.yourdomain.com/api/webhooks/stripe`

2. **Configure in Stripe Dashboard**:
   - Go to Stripe Dashboard → Developers → Webhooks
   - Add endpoint: `https://api.yourdomain.com/api/webhooks/stripe`
   - Select events:
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
     - `customer.subscription.trial_will_end`

3. **Copy Webhook Secret**:
   - Copy the webhook signing secret
   - Add to backend environment variables as `STRIPE_WEBHOOK_SECRET`

### 7. Build and Deploy

1. **Initial Deployment**:
   - Click "Deploy" for backend application
   - Wait for build to complete
   - Click "Deploy" for frontend application
   - Monitor build logs for errors

2. **Automatic Deployments**:
   - Configure webhooks in Git repository
   - Dokploy will auto-deploy on push to main branch
   - Set up branch protection rules

## Environment Variables Reference

### Frontend (.env.production)

```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_APP_NAME=Cricket Score SaaS
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

### Backend (.env.production)

```env
# Server
NODE_ENV=production
PORT=5000

# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname

# JWT
JWT_SECRET=your-secret-key-minimum-32-characters
JWT_EXPIRES_IN=7d

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_BASIC=price_...
STRIPE_PRICE_ID_PRO=price_...
STRIPE_PRICE_ID_ENTERPRISE=price_...

# CORS
FRONTEND_URL=https://yourdomain.com

# App
APP_NAME=Cricket Score SaaS
APP_URL=https://api.yourdomain.com
```

## Build Process

### Frontend Build
1. Install dependencies (`npm ci`)
2. Build Next.js app (`npm run build`)
3. Create standalone output
4. Copy static files and server files
5. Run production server

### Backend Build
1. Install dependencies (`npm ci`)
2. Generate Prisma Client (`npx prisma generate`)
3. Build TypeScript (`npm run build`)
4. Copy production files
5. Run migrations on startup
6. Start Express server

## Health Checks

### Backend Health Check
- **Endpoint**: `/api/health`
- **Method**: GET
- **Expected**: 200 OK with JSON response

### Frontend Health Check
- **Endpoint**: `/` or `/api/health`
- **Method**: GET
- **Expected**: 200 OK

## Troubleshooting

### Build Failures

1. **Check Build Logs**:
   - View detailed build logs in Dokploy
   - Look for missing dependencies or build errors

2. **Verify Dockerfile**:
   - Ensure Dockerfile paths are correct
   - Check build context matches project structure

3. **Environment Variables**:
   - Verify all required environment variables are set
   - Check for typos in variable names

### Runtime Errors

1. **Check Container Logs**:
   - View logs in Dokploy dashboard
   - Look for application errors

2. **Database Connection**:
   - Verify `DATABASE_URL` is correct
   - Check database is accessible from container
   - Ensure migrations have run

3. **Port Conflicts**:
   - Verify ports are not already in use
   - Check Dokploy port configuration

### Webhook Issues

1. **Verify Webhook Secret**:
   - Ensure `STRIPE_WEBHOOK_SECRET` matches Stripe dashboard
   - Check webhook URL is correct

2. **Test Webhook**:
   - Use Stripe CLI for local testing
   - Check webhook delivery logs in Stripe dashboard

## Production Checklist

- [ ] All environment variables configured
- [ ] Database migrations completed
- [ ] SSL certificates configured
- [ ] Stripe webhooks configured and tested
- [ ] Health checks passing
- [ ] CORS configured correctly
- [ ] Frontend API URL points to backend
- [ ] Backup strategy in place
- [ ] Monitoring configured
- [ ] Error logging set up

## Scaling

### Horizontal Scaling
- Dokploy supports multiple instances
- Use load balancer for frontend
- Use session storage or JWT (already implemented)

### Database Scaling
- Use connection pooling (Prisma handles this)
- Consider read replicas for heavy read workloads
- Monitor database performance

## Backup and Recovery

1. **Database Backups**:
   - Set up automated PostgreSQL backups
   - Store backups in secure location
   - Test restore procedures

2. **Application Backups**:
   - Version control (Git)
   - Environment variable backups
   - Configuration backups

## Monitoring

- Set up application monitoring (e.g., Sentry)
- Monitor database performance
- Track API response times
- Monitor Stripe webhook deliveries
- Set up alerts for errors

## Security Best Practices

1. **Secrets Management**:
   - Never commit secrets to Git
   - Use Dokploy environment variables
   - Rotate secrets regularly

2. **Network Security**:
   - Use HTTPS only
   - Configure firewall rules
   - Limit database access

3. **Application Security**:
   - Keep dependencies updated
   - Use security headers (configured in Next.js)
   - Regular security audits

## Support

For Dokploy-specific issues, refer to:
- Dokploy Documentation: https://dokploy.com/docs
- GitHub Issues: https://github.com/dokploy/dokploy/issues

For application issues, check:
- Application logs in Dokploy
- Database logs
- Stripe webhook logs

