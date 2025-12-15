# Quick Start: Dokploy Deployment

Quick reference guide for deploying to Dokploy.

## Prerequisites

- Dokploy instance running
- Git repository connected
- Stripe account configured
- Domain names ready

## Quick Setup (5 Steps)

### 1. Backend Application

**Settings:**
- Name: `cricket-score-backend`
- Dockerfile: `Dockerfile.backend`
- Port: `5000`
- Build Context: `.` (root)

**Required Environment Variables:**
```env
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@postgres:5432/ckt02_db
JWT_SECRET=your-secret-32-chars-min
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_BASIC=price_...
STRIPE_PRICE_ID_PRO=price_...
STRIPE_PRICE_ID_ENTERPRISE=price_...
FRONTEND_URL=https://yourdomain.com
APP_URL=https://api.yourdomain.com
```

**After Deployment:**
```bash
# SSH into container and run migrations
npx prisma generate
npx prisma migrate deploy
```

### 2. Frontend Application

**Settings:**
- Name: `cricket-score-frontend`
- Dockerfile: `Dockerfile.frontend`
- Port: `3000`
- Build Context: `.` (root)

**Build Arguments:**
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_APP_NAME=Cricket Score SaaS
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

**Environment Variables:**
```env
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_APP_NAME=Cricket Score SaaS
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

### 3. Database

Use Dokploy PostgreSQL service or external database.

### 4. Stripe Webhook

**Webhook URL:** `https://api.yourdomain.com/api/webhooks/stripe`

**Events to Subscribe:**
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`
- `customer.subscription.trial_will_end`

### 5. Deploy

1. Deploy backend first
2. Run database migrations
3. Deploy frontend
4. Configure webhooks
5. Test endpoints

## Verification

```bash
# Backend health
curl https://api.yourdomain.com/api/health

# Frontend
curl https://yourdomain.com
```

## Common Issues

**Build fails:** Check Dockerfile paths and build context
**Database connection:** Verify DATABASE_URL format
**Webhook not working:** Check webhook secret matches Stripe dashboard

## Full Documentation

See [DOKPLOY.md](./DOKPLOY.md) for detailed instructions.

