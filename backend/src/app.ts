import express, { Express, Request, Response, NextFunction } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import env from './config/env'
import routes from './routes'
import webhookRoutes from './routes/webhook.routes'
import { errorHandler, notFoundHandler } from './middleware/errorHandler'

// Create Express application
const app: Express = express()

// Security middleware
app.use(helmet())

// CORS configuration
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// Body parsing middleware (skip for webhooks - they need raw body)
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.path.startsWith('/api/webhooks')) {
    return next()
  }
  express.json({ limit: '10mb' })(req, res, next)
})

app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.path.startsWith('/api/webhooks')) {
    return next()
  }
  express.urlencoded({ extended: true, limit: '10mb' })(req, res, next)
})

// Logging middleware
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
} else {
  app.use(morgan('combined'))
}

// Request logging middleware (custom)
app.use((req: Request, res: Response, next: NextFunction) => {
  if (env.NODE_ENV === 'development') {
    console.log(`${req.method} ${req.path}`)
  }
  next()
})

// Webhook routes (before other routes, needs raw body)
app.use('/api/webhooks', webhookRoutes)

// API Routes
app.use('/api', routes)

// Root route
app.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: `${env.APP_NAME} API`,
    version: '1.0.0',
    environment: env.NODE_ENV,
  })
})

// 404 handler (must be after all routes)
app.use(notFoundHandler)

// Global error handler (must be last)
app.use(errorHandler)

export default app
