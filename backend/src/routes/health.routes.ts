import { Router, Request, Response } from 'express'

const router = Router()

/**
 * GET /health
 * Health check endpoint
 */
router.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  })
})

/**
 * GET /health/ready
 * Readiness check endpoint (for Kubernetes/Docker)
 */
router.get('/ready', (req: Request, res: Response) => {
  // Add readiness checks here (database connection, etc.)
  // For now, always return ready
  res.status(200).json({
    success: true,
    status: 'ready',
    timestamp: new Date().toISOString(),
  })
})

/**
 * GET /health/live
 * Liveness check endpoint (for Kubernetes/Docker)
 */
router.get('/live', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    status: 'alive',
    timestamp: new Date().toISOString(),
  })
})

export default router

