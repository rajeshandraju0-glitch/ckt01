import { Router } from 'express'
import { register, login, getMe } from '../controllers/auth.controller'
import { authenticate } from '../middleware/auth'

const router = Router()

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', register)

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', login)

/**
 * GET /api/auth/me
 * Get current user profile
 * Requires authentication
 */
router.get('/me', authenticate, getMe)

export default router

