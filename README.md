# Cricket Score SaaS Application

A comprehensive, production-ready SaaS platform for managing cricket scores, matches, tournaments, and team analytics. Built with modern web technologies and designed for scalability, security, and performance.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [User Roles](#user-roles)
- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Environment Variables](#environment-variables)
- [Local Development](#local-development)
- [Database Setup](#database-setup)
- [Stripe Integration](#stripe-integration)
- [Docker Deployment](#docker-deployment)
- [Dokploy Deployment](#dokploy-deployment)
- [Admin Onboarding](#admin-onboarding)
- [Troubleshooting](#troubleshooting)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Project Overview

The Cricket Score SaaS Application is a full-stack platform that enables cricket organizations, clubs, and enthusiasts to manage matches, track scores in real-time, analyze team performance, and manage subscriptions. The application provides role-based access control, subscription management through Stripe, and a modern, responsive user interface.

### Key Capabilities

- **Real-time Score Management**: Live score updates and match tracking
- **Tournament Management**: Organize and manage multiple tournaments
- **Team Analytics**: Comprehensive statistics and performance metrics
- **Subscription Management**: Flexible pricing tiers with Stripe integration
- **Multi-tenant Architecture**: Support for multiple organizations
- **Role-based Access Control**: Granular permissions for different user types

---

## ✨ Features

### Core Features

- **Match Management**
  - Create and manage cricket matches
  - Real-time score updates
  - Match history and statistics
  - Player performance tracking

- **Tournament Organization**
  - Create and manage tournaments
  - Bracket generation and management
  - Tournament standings and leaderboards
  - Schedule management

- **Team Management**
  - Team creation and management
  - Player roster management
  - Team statistics and analytics
  - Performance dashboards

- **User Management**
  - User registration and authentication
  - Profile management
  - Role-based permissions
  - Activity tracking

- **Subscription Management**
  - Multiple subscription tiers
  - Stripe payment integration
  - Billing management
  - Usage tracking and limits

- **Analytics & Reporting**
  - Match statistics
  - Player performance metrics
  - Team analytics
  - Custom reports

### Technical Features

- **Authentication & Security**
  - JWT-based authentication
  - Password encryption
  - Role-based access control (RBAC)
  - API rate limiting
  - CORS configuration

- **Performance**
  - Server-side rendering (SSR)
  - API optimization
  - Database query optimization
  - Caching strategies

- **Developer Experience**
  - TypeScript for type safety
  - Hot module replacement
  - Comprehensive error handling
  - Logging and monitoring

---

## 👥 User Roles

The application supports three distinct user roles with different permission levels:

### Super Admin

**Highest level of access** - Platform administrators with full system control.

**Permissions:**
- Full system access and configuration
- Manage all organizations and users
- Access to all matches, tournaments, and data
- System settings and configuration
- User role management
- Subscription and billing oversight
- System analytics and reporting
- Database access and maintenance

**Use Cases:**
- Platform maintenance and updates
- User support and troubleshooting
- System configuration
- Security monitoring
- Data management and backups

### Admin

**Organization-level administrators** - Manage their organization's data and users.

**Permissions:**
- Manage organization settings
- Create and manage matches and tournaments
- Manage team rosters and players
- View and manage organization users
- Access organization analytics
- Manage organization subscription
- Configure organization-specific settings
- Export organization data

**Use Cases:**
- Tournament organization
- Team management
- User management within organization
- Performance analysis
- Subscription management

### User

**Standard users** - Access to view and interact with matches and tournaments.

**Permissions:**
- View matches and tournaments
- View team statistics and player data
- Create personal profile
- View organization public data
- Limited analytics access
- Manage personal subscription

**Use Cases:**
- Following matches and tournaments
- Viewing statistics and analytics
- Personal profile management
- Subscription management

---

## 🛠 Tech Stack

### Frontend

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Custom component library
- **State Management**: React Context / Zustand (as needed)
- **Form Handling**: React Hook Form
- **HTTP Client**: Fetch API / Axios
- **Authentication**: JWT tokens stored in HTTP-only cookies

### Backend

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: Zod / Joi
- **Error Handling**: Custom error middleware
- **Logging**: Winston / Pino

### Database

- **Database**: PostgreSQL 16+
- **ORM**: Prisma
- **Migrations**: Prisma Migrate
- **Connection Pooling**: Prisma connection pool

### Authentication & Security

- **Authentication**: Email/Password with JWT
- **Password Hashing**: bcrypt
- **Token Management**: HTTP-only cookies
- **CORS**: Configurable CORS middleware
- **Rate Limiting**: express-rate-limit

### Payments

- **Provider**: Stripe
- **Features**: Subscriptions, Webhooks, Customer Portal
- **Integration**: Stripe Node.js SDK

### DevOps & Deployment

- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **Deployment Platform**: Dokploy
- **CI/CD**: GitHub Actions (optional)
- **Monitoring**: Application logs

### Development Tools

- **Package Manager**: npm
- **Linting**: ESLint
- **Code Formatting**: Prettier (recommended)
- **Type Checking**: TypeScript compiler
- **Database GUI**: Prisma Studio

---

## 🏗 Architecture Overview

### System Architecture

```
┌─────────────────┐
│   Next.js App   │  (Frontend - Port 3000)
│   (App Router)  │
└────────┬────────┘
         │ HTTP/REST API
         │ JWT Authentication
         ▼
┌─────────────────┐
│  Express API    │  (Backend - Port 5000)
│   (TypeScript)  │
└────────┬────────┘
         │ Prisma ORM
         ▼
┌─────────────────┐
│   PostgreSQL    │  (Database - Port 5432)
│   (Docker)      │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│     Stripe      │  (Payment Processing)
│   (Webhooks)    │
└─────────────────┘
```

### Frontend Architecture

- **App Router**: Next.js 14+ App Router for routing and layouts
- **Server Components**: Default rendering strategy
- **Client Components**: Interactive UI elements
- **API Routes**: Next.js API routes for server-side logic (if needed)
- **Middleware**: Authentication and route protection
- **Component Structure**: Modular, reusable components

### Backend Architecture

- **Layered Architecture**:
  - **Routes Layer**: API endpoint definitions
  - **Controllers Layer**: Request handling and validation
  - **Services Layer**: Business logic and external integrations
  - **Middleware Layer**: Authentication, error handling, logging
  - **Utils Layer**: Helper functions and utilities

- **Database Layer**:
  - Prisma Client for type-safe database access
  - Migration system for schema versioning
  - Connection pooling for performance

### Data Flow

1. **User Request** → Frontend (Next.js)
2. **API Call** → Backend (Express) with JWT token
3. **Authentication** → Middleware validates JWT
4. **Authorization** → Role-based access control
5. **Business Logic** → Service layer processes request
6. **Database Query** → Prisma executes query
7. **Response** → JSON response sent to frontend
8. **UI Update** → Frontend renders updated data

### Security Architecture

- **Authentication Flow**:
  1. User submits credentials
  2. Backend validates and hashes password
  3. JWT token generated with user data
  4. Token stored in HTTP-only cookie
  5. Subsequent requests include token automatically

- **Authorization Flow**:
  1. Request includes JWT token
  2. Middleware verifies token validity
  3. User role extracted from token
  4. Route permissions checked against user role
  5. Access granted or denied

---

## 🔐 Environment Variables

### Frontend Environment Variables

Create `frontend/.env.local` (or `.env`) with the following variables:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Application Configuration
NEXT_PUBLIC_APP_NAME=Cricket Score SaaS
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Stripe Configuration (Public Key)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
```

**Production Variables:**
- `NEXT_PUBLIC_API_URL`: Your production API URL
- `NEXT_PUBLIC_APP_URL`: Your production frontend URL
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: Your production Stripe publishable key

### Backend Environment Variables

Create `backend/.env` with the following variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ckt02_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long
JWT_EXPIRES_IN=7d

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# CORS Configuration
FRONTEND_URL=http://localhost:3000

# Email Configuration (for password reset, notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
SMTP_FROM=noreply@yourdomain.com

# Application Configuration
APP_NAME=Cricket Score SaaS
APP_URL=http://localhost:5000
```

**Production Variables:**
- `NODE_ENV=production`
- `DATABASE_URL`: Production PostgreSQL connection string
- `JWT_SECRET`: Strong, randomly generated secret (minimum 32 characters)
- `STRIPE_SECRET_KEY`: Production Stripe secret key
- `STRIPE_WEBHOOK_SECRET`: Production webhook secret
- `FRONTEND_URL`: Production frontend URL
- `SMTP_*`: Production email service credentials

### Environment Variable Security

- **Never commit** `.env` files to version control
- Use `.env.example` files as templates
- Rotate secrets regularly in production
- Use different secrets for development and production
- Store production secrets securely (environment variables, secret managers)

---

## 💻 Local Development

### Prerequisites

Before starting, ensure you have the following installed:

- **Node.js**: Version 18.0 or higher
- **npm**: Version 9.0 or higher (comes with Node.js)
- **Docker**: Version 20.10 or higher
- **Docker Compose**: Version 2.0 or higher
- **Git**: For version control
- **PostgreSQL Client** (optional): For direct database access
- **Stripe Account**: For payment testing (test mode)

### Step-by-Step Setup

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd ckt02
```

#### 2. Set Up Environment Variables

**Frontend:**
```bash
cd frontend
cp .env.example .env.local
# Edit .env.local with your configuration
```

**Backend:**
```bash
cd backend
cp .env.example .env
# Edit .env with your configuration
```

#### 3. Start PostgreSQL Database

Using Docker Compose:
```bash
# From project root
docker-compose up -d postgres
```

Verify database is running:
```bash
docker ps
```

#### 4. Install Dependencies

**Frontend:**
```bash
cd frontend
npm install
```

**Backend:**
```bash
cd backend
npm install
```

#### 5. Set Up Database

```bash
cd backend

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# (Optional) Seed database with initial data
# npx prisma db seed
```

#### 6. Start Development Servers

**Terminal 1 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

#### 7. Verify Installation

- **Frontend**: Open http://localhost:3000
- **Backend API**: Open http://localhost:5000/api/health (if health endpoint exists)
- **Database**: Verify connection with `npx prisma studio` (opens Prisma Studio GUI)

### Development Workflow

1. **Database Changes**:
   - Modify `prisma/schema.prisma`
   - Run `npx prisma migrate dev --name your_migration_name`
   - Prisma Client regenerates automatically

2. **Frontend Development**:
   - Edit files in `frontend/app/` or `frontend/components/`
   - Changes hot-reload automatically
   - Check browser console for errors

3. **Backend Development**:
   - Edit files in `backend/src/`
   - Server restarts automatically (if using nodemon/ts-node-dev)
   - Check terminal for errors and logs

4. **Database Management**:
   - Use Prisma Studio: `npx prisma studio`
   - Access at http://localhost:5555
   - View and edit data through GUI

### Development Scripts

**Frontend:**
- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run lint`: Run ESLint

**Backend:**
- `npm run dev`: Start development server with hot reload
- `npm run build`: Compile TypeScript to JavaScript
- `npm run start`: Start production server
- `npm run lint`: Run ESLint

---

## 🗄 Database Setup

### PostgreSQL Setup

#### Using Docker (Recommended)

The project includes a `docker-compose.yml` file for easy PostgreSQL setup:

```bash
# Start PostgreSQL container
docker-compose up -d postgres

# Stop PostgreSQL container
docker-compose down

# View logs
docker-compose logs postgres

# Access PostgreSQL CLI
docker exec -it ckt02-postgres psql -U postgres -d ckt02_db
```

#### Manual PostgreSQL Installation

1. Install PostgreSQL 16+ on your system
2. Create a database:
   ```sql
   CREATE DATABASE ckt02_db;
   CREATE USER postgres WITH PASSWORD 'postgres';
   GRANT ALL PRIVILEGES ON DATABASE ckt02_db TO postgres;
   ```
3. Update `DATABASE_URL` in `backend/.env`

### Prisma Setup

#### Initial Setup

1. **Generate Prisma Client**:
   ```bash
   cd backend
   npx prisma generate
   ```

2. **Create Initial Migration**:
   ```bash
   npx prisma migrate dev --name init
   ```

3. **Apply Migrations**:
   ```bash
   npx prisma migrate deploy
   ```

#### Database Migrations

**Create a new migration:**
```bash
npx prisma migrate dev --name add_user_table
```

**Apply migrations in production:**
```bash
npx prisma migrate deploy
```

**Reset database (development only):**
```bash
npx prisma migrate reset
```

**View migration history:**
```bash
npx prisma migrate status
```

#### Prisma Studio

Access Prisma Studio for database management:

```bash
npx prisma studio
```

Opens at http://localhost:5555 - Visual database browser and editor.

#### Database Schema Management

- **Schema File**: `prisma/schema.prisma`
- **Migrations**: `prisma/migrations/`
- **Client**: Generated in `node_modules/.prisma/client/`

### Database Backup & Restore

**Backup:**
```bash
docker exec ckt02-postgres pg_dump -U postgres ckt02_db > backup.sql
```

**Restore:**
```bash
docker exec -i ckt02-postgres psql -U postgres ckt02_db < backup.sql
```

---

## 💳 Stripe Integration

### Stripe Account Setup

1. **Create Stripe Account**:
   - Sign up at https://stripe.com
   - Complete account verification

2. **Get API Keys**:
   - Navigate to Developers → API keys
   - Copy **Publishable key** (for frontend)
   - Copy **Secret key** (for backend)
   - Use **Test mode** keys for development

3. **Configure Webhooks**:
   - Go to Developers → Webhooks
   - Add endpoint: `https://your-domain.com/api/webhooks/stripe`
   - Select events: `customer.subscription.*`, `invoice.*`, `payment_intent.*`
   - Copy webhook signing secret

### Environment Configuration

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

**Backend** (`backend/.env`):
```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Stripe Test Cards

Use these test card numbers for testing:

- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **Requires Authentication**: `4000 0025 0000 3155`

Use any future expiry date, any 3-digit CVC, and any postal code.

### Webhook Testing

**Local Development:**
- Use Stripe CLI for local webhook testing:
  ```bash
  stripe listen --forward-to localhost:5000/api/webhooks/stripe
  ```

**Production:**
- Configure webhook endpoint in Stripe Dashboard
- Ensure endpoint is publicly accessible
- Verify webhook signature in backend

### Subscription Management

The application supports:
- **Subscription Plans**: Multiple tiers (Basic, Pro, Enterprise)
- **Billing Cycles**: Monthly and annual
- **Usage Limits**: Feature access based on subscription tier
- **Customer Portal**: Self-service subscription management
- **Webhooks**: Real-time subscription event handling

---

## 🐳 Docker Deployment

### Docker Compose Setup

The project includes `docker-compose.yml` for local development and production deployment.

#### Development

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild containers
docker-compose up -d --build
```

#### Production Configuration

Update `docker-compose.yml` for production:
- Use production environment variables
- Configure proper volumes for data persistence
- Set up networking and security
- Enable health checks

### Dockerfile Configuration

**Frontend Dockerfile** (`Dockerfile.frontend`):
- Multi-stage build for optimization
- Production Next.js build
- Minimal runtime image

**Backend Dockerfile** (`Dockerfile.backend`):
- Multi-stage build for optimization
- TypeScript compilation
- Production Node.js runtime

### Building Docker Images

**Frontend:**
```bash
docker build -f Dockerfile.frontend -t cricket-score-frontend .
```

**Backend:**
```bash
docker build -f Dockerfile.backend -t cricket-score-backend .
```

### Docker Best Practices

- Use `.dockerignore` to exclude unnecessary files
- Leverage multi-stage builds for smaller images
- Use specific version tags for base images
- Run containers as non-root user
- Use health checks for service monitoring
- Configure proper resource limits

---

## 🚀 Dokploy Deployment

### Dokploy Overview

Dokploy is a self-hosted deployment platform that simplifies Docker container management. It provides a web interface for deploying applications, managing environments, and monitoring services.

### Prerequisites

- Server with Docker and Docker Compose installed
- Domain name (optional but recommended)
- SSL certificate (Let's Encrypt via Dokploy)
- SSH access to server

### Deployment Steps

#### 1. Install Dokploy

Follow the official Dokploy installation guide:
- Deploy Dokploy on your server
- Access Dokploy dashboard
- Configure initial settings

#### 2. Connect Repository

1. **Add Git Repository**:
   - Connect your GitHub/GitLab repository
   - Configure branch (main/master for production)
   - Set up webhooks for automatic deployments

2. **Configure Build Settings**:
   - Set build context
   - Specify Dockerfile paths
   - Configure build arguments

#### 3. Configure Applications

**Frontend Application:**
- **Name**: `cricket-score-frontend`
- **Dockerfile**: `Dockerfile.frontend`
- **Port**: `3000`
- **Environment Variables**: Add all `NEXT_PUBLIC_*` variables
- **Domain**: Configure custom domain
- **SSL**: Enable Let's Encrypt

**Backend Application:**
- **Name**: `cricket-score-backend`
- **Dockerfile**: `Dockerfile.backend`
- **Port**: `5000`
- **Environment Variables**: Add all backend variables
- **Domain**: Configure API subdomain (e.g., `api.yourdomain.com`)
- **SSL**: Enable Let's Encrypt

**Database:**
- Use Dokploy's PostgreSQL service or external database
- Configure connection string in backend environment variables

#### 4. Environment Variables

Add all required environment variables in Dokploy:
- Frontend: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, etc.
- Backend: `DATABASE_URL`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, etc.

#### 5. Deploy Applications

1. **Initial Deployment**:
   - Click "Deploy" for each application
   - Monitor build logs
   - Verify deployment status

2. **Automatic Deployments**:
   - Configure webhooks for auto-deploy on push
   - Set up branch protection rules
   - Enable deployment notifications

#### 6. Database Migration

After backend deployment:
```bash
# SSH into backend container or use Dokploy terminal
npx prisma migrate deploy
npx prisma generate
```

#### 7. Verify Deployment

- **Frontend**: Visit your domain
- **Backend**: Test API endpoints
- **Database**: Verify connections
- **Stripe**: Test webhook endpoints

### Dokploy Configuration Tips

- **Resource Limits**: Set appropriate CPU and memory limits
- **Health Checks**: Configure health check endpoints
- **Logging**: Set up log aggregation
- **Backups**: Configure database backups
- **Monitoring**: Set up uptime monitoring
- **Scaling**: Configure auto-scaling if needed

### Continuous Deployment

1. **GitHub Actions** (Optional):
   - Set up CI/CD pipeline
   - Run tests before deployment
   - Automated deployment on merge to main

2. **Dokploy Webhooks**:
   - Configure repository webhooks
   - Automatic deployment on push
   - Deployment status notifications

---

## 👨‍💼 Admin Onboarding

### Creating the First Super Admin

The first super admin user must be created manually or through a seed script.

#### Method 1: Database Seed Script

Create a seed script to initialize the first super admin:

1. **Create Seed File**: `backend/prisma/seed.ts`
2. **Run Seed**: `npx prisma db seed`
3. **Verify**: Check database for super admin user

#### Method 2: Direct Database Insert

```sql
-- Connect to database
-- Insert super admin user (password should be hashed with bcrypt)
-- Set role to 'SUPER_ADMIN'
```

#### Method 3: Admin Registration Endpoint

Create a one-time admin registration endpoint (disable after first admin creation).

### Admin Dashboard Access

1. **Login**: Use super admin credentials
2. **Dashboard**: Access admin dashboard at `/admin`
3. **Permissions**: Verify all admin features are accessible

### Creating Additional Admins

Super admins can create additional admins through:
- Admin dashboard user management
- API endpoints with proper authentication
- Bulk import (if implemented)

### Admin Responsibilities

**Super Admin:**
- System configuration and maintenance
- User management and support
- Security monitoring
- System updates and deployments

**Admin:**
- Organization management
- Tournament and match management
- Team and player management
- User management within organization

### Admin Best Practices

- Use strong, unique passwords
- Enable two-factor authentication (if implemented)
- Regularly review user access and permissions
- Monitor system logs and analytics
- Keep admin credentials secure
- Use separate accounts for admin and personal use

---

## 🔧 Troubleshooting

### Common Issues and Solutions

#### Database Connection Issues

**Problem**: Cannot connect to PostgreSQL database

**Solutions**:
1. Verify PostgreSQL container is running:
   ```bash
   docker ps | grep postgres
   ```

2. Check database connection string in `backend/.env`:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ckt02_db
   ```

3. Test connection:
   ```bash
   docker exec -it ckt02-postgres psql -U postgres -d ckt02_db
   ```

4. Check Prisma connection:
   ```bash
   cd backend
   npx prisma db pull
   ```

#### Frontend Build Errors

**Problem**: Next.js build fails

**Solutions**:
1. Clear Next.js cache:
   ```bash
   rm -rf .next
   npm run build
   ```

2. Check TypeScript errors:
   ```bash
   npx tsc --noEmit
   ```

3. Verify environment variables:
   - Check `.env.local` file exists
   - Verify all `NEXT_PUBLIC_*` variables are set

4. Reinstall dependencies:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

#### Backend Server Errors

**Problem**: Express server fails to start

**Solutions**:
1. Check port availability:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   
   # Linux/Mac
   lsof -i :5000
   ```

2. Verify environment variables:
   - Check `.env` file exists
   - Verify all required variables are set
   - Check for syntax errors

3. Check TypeScript compilation:
   ```bash
   npm run build
   ```

4. Review error logs:
   - Check terminal output
   - Review application logs
   - Check database connection

#### Authentication Issues

**Problem**: JWT authentication fails

**Solutions**:
1. Verify JWT secret is set:
   ```env
   JWT_SECRET=your-secret-key
   ```

2. Check token expiration:
   ```env
   JWT_EXPIRES_IN=7d
   ```

3. Verify cookie settings:
   - Check HTTP-only flag
   - Verify secure flag in production
   - Check same-site settings

4. Clear browser cookies and try again

#### Stripe Integration Issues

**Problem**: Stripe payments not working

**Solutions**:
1. Verify API keys:
   - Check `STRIPE_SECRET_KEY` in backend
   - Check `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` in frontend
   - Ensure using test keys for development

2. Check webhook configuration:
   - Verify webhook endpoint URL
   - Check webhook secret
   - Test webhook with Stripe CLI

3. Review Stripe logs:
   - Check Stripe Dashboard → Logs
   - Review webhook delivery attempts
   - Check for error messages

#### Prisma Migration Issues

**Problem**: Database migrations fail

**Solutions**:
1. Check migration status:
   ```bash
   npx prisma migrate status
   ```

2. Reset database (development only):
   ```bash
   npx prisma migrate reset
   ```

3. Create new migration:
   ```bash
   npx prisma migrate dev --name fix_migration
   ```

4. Manually fix migration files if needed

#### Docker Issues

**Problem**: Docker containers not starting

**Solutions**:
1. Check Docker daemon:
   ```bash
   docker ps
   ```

2. Review container logs:
   ```bash
   docker-compose logs
   ```

3. Rebuild containers:
   ```bash
   docker-compose down
   docker-compose up -d --build
   ```

4. Check disk space:
   ```bash
   docker system df
   ```

### Getting Help

1. **Check Logs**:
   - Application logs
   - Docker logs
   - Browser console
   - Network tab

2. **Verify Configuration**:
   - Environment variables
   - Database connection
   - API endpoints
   - CORS settings

3. **Test Components**:
   - Database connection
   - API endpoints
   - Frontend components
   - Authentication flow

4. **Documentation**:
   - Review this README
   - Check framework documentation
   - Review error messages

---

## 📁 Project Structure

```
ckt02/
├── frontend/                          # Next.js Frontend Application
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx               # Root layout
│   │   ├── page.tsx                 # Home page
│   │   └── globals.css              # Global styles
│   ├── components/                   # React Components
│   │   └── ui/                      # Reusable UI components
│   ├── lib/                         # Utility functions
│   ├── public/                      # Static assets
│   ├── types/                       # TypeScript definitions
│   ├── styles/                      # Additional stylesheets
│   ├── .env.example                 # Environment variables template
│   ├── .eslintrc.json              # ESLint configuration
│   ├── next.config.js              # Next.js configuration
│   ├── package.json                # Frontend dependencies
│   ├── postcss.config.js           # PostCSS configuration
│   ├── tailwind.config.ts          # Tailwind CSS configuration
│   └── tsconfig.json               # TypeScript configuration
│
├── backend/                          # Express Backend API
│   ├── src/
│   │   ├── routes/                 # API route definitions
│   │   ├── controllers/            # Request handlers
│   │   ├── middleware/             # Express middleware
│   │   │   ├── auth.ts            # JWT authentication
│   │   │   └── errorHandler.ts    # Error handling
│   │   ├── services/              # Business logic layer
│   │   ├── utils/                 # Utility functions
│   │   │   ├── logger.ts         # Logging utility
│   │   │   └── validation.ts     # Validation helpers
│   │   ├── types/                # TypeScript definitions
│   │   ├── config/               # Configuration files
│   │   │   ├── database.ts       # Prisma client
│   │   │   └── env.ts           # Environment validation
│   │   ├── app.ts                # Express app setup
│   │   └── index.ts              # Server entry point
│   ├── .env.example               # Environment variables template
│   ├── .eslintrc.json            # ESLint configuration
│   ├── package.json              # Backend dependencies
│   └── tsconfig.json             # TypeScript configuration
│
├── prisma/                          # Prisma ORM
│   ├── schema.prisma              # Database schema
│   └── migrations/                # Database migrations
│
├── docker-compose.yml              # Docker Compose configuration
├── Dockerfile.frontend             # Frontend Docker image
├── Dockerfile.backend              # Backend Docker image
├── .dockerignore                   # Docker ignore patterns
├── .gitignore                     # Git ignore patterns
└── README.md                      # This file
```

---

## 🤝 Contributing

### Development Guidelines

1. **Code Style**: Follow TypeScript and ESLint rules
2. **Commits**: Use conventional commit messages
3. **Branches**: Create feature branches from `main`
4. **Testing**: Test changes locally before committing
5. **Documentation**: Update documentation for new features

### Pull Request Process

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request with description
6. Address review feedback

---

## 📄 License

This project is licensed under the MIT License.

---

## 📞 Support

For support, please contact the development team or open an issue in the repository.

---

**Last Updated**: December 2024
