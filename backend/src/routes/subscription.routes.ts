import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import {
  createUserSubscription,
  createCheckout,
  getMySubscription,
  createPortalSession,
  cancelUserSubscription,
} from '../controllers/subscription.controller'

const router = Router()

/**
 * GET /api/subscriptions/me
 * Get current user's subscription
 * Authenticated users
 */
router.get('/me', authenticate, getMySubscription)

/**
 * POST /api/subscriptions/create
 * Create subscription
 * Authenticated users
 */
router.post('/create', authenticate, createUserSubscription)

/**
 * POST /api/subscriptions/checkout
 * Create checkout session
 * Authenticated users
 */
router.post('/checkout', authenticate, createCheckout)

/**
 * POST /api/subscriptions/portal
 * Create billing portal session
 * Authenticated users
 */
router.post('/portal', authenticate, createPortalSession)

/**
 * POST /api/subscriptions/cancel
 * Cancel subscription
 * Authenticated users
 */
router.post('/cancel', authenticate, cancelUserSubscription)

export default router

