import { Router } from 'express'
import express from 'express'
import { handleStripeWebhook } from '../controllers/webhook.controller'

const router = Router()

/**
 * POST /api/webhooks/stripe
 * Stripe webhook endpoint
 * No authentication (uses Stripe signature verification)
 * Note: This route must use raw body for signature verification
 */
router.post(
  '/stripe',
  express.raw({ type: 'application/json' }),
  handleStripeWebhook
)

export default router

