import { Request, Response, NextFunction } from 'express'
import { AppError } from '../middleware/errorHandler'
import { verifyWebhookSignature } from '../services/stripe.service'
import prisma from '../config/database'
import Stripe from 'stripe'

/**
 * Handle Stripe webhooks
 * POST /api/webhooks/stripe
 * No authentication (Stripe signature verification)
 */
export const handleStripeWebhook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const signature = req.headers['stripe-signature'] as string

    if (!signature) {
      throw new AppError('Missing Stripe signature', 400)
    }

    // Verify webhook signature
    const event = verifyWebhookSignature(req.body, signature)

    // Handle different event types
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionUpdate(event.data.object as Stripe.Subscription)
        break

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription)
        break

      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object as Stripe.Invoice)
        break

      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.Invoice)
        break

      case 'customer.subscription.trial_will_end':
        await handleTrialWillEnd(event.data.object as Stripe.Subscription)
        break

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    res.status(200).json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    next(error)
  }
}

/**
 * Handle subscription created/updated
 */
const handleSubscriptionUpdate = async (subscription: Stripe.Subscription): Promise<void> => {
  const customerId = subscription.customer as string

  // Find subscription by Stripe subscription ID or customer ID
  const dbSubscription = await prisma.subscription.findFirst({
    where: {
      OR: [
        { stripeSubscriptionId: subscription.id },
        { stripeCustomerId: customerId },
      ],
    },
  })

  if (!dbSubscription) {
    console.log(`Subscription not found for Stripe subscription: ${subscription.id}`)
    return
  }

  // Determine status
  let status: 'ACTIVE' | 'TRIAL' | 'PAST_DUE' | 'CANCELLED' | 'INACTIVE' = 'INACTIVE'

  if (subscription.status === 'active') {
    // Check if still in trial
    if (subscription.trial_end && subscription.trial_end * 1000 > Date.now()) {
      status = 'TRIAL'
    } else {
      status = 'ACTIVE'
    }
  } else if (subscription.status === 'past_due') {
    status = 'PAST_DUE'
  } else if (subscription.status === 'canceled' || subscription.status === 'unpaid') {
    status = 'CANCELLED'
  }

  // Update subscription
  await prisma.subscription.update({
    where: { id: dbSubscription.id },
    data: {
      status,
      stripeSubscriptionId: subscription.id,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end || false,
      cancelledAt: subscription.canceled_at ? new Date(subscription.canceled_at * 1000) : null,
    },
  })
}

/**
 * Handle subscription deleted
 */
const handleSubscriptionDeleted = async (subscription: Stripe.Subscription): Promise<void> => {
  const dbSubscription = await prisma.subscription.findFirst({
    where: {
      stripeSubscriptionId: subscription.id,
    },
  })

  if (dbSubscription) {
    await prisma.subscription.update({
      where: { id: dbSubscription.id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancelAtPeriodEnd: false,
      },
    })
  }
}

/**
 * Handle successful payment
 */
const handlePaymentSucceeded = async (invoice: Stripe.Invoice): Promise<void> => {
  const subscriptionId = invoice.subscription as string

  if (!subscriptionId) {
    return
  }

  const dbSubscription = await prisma.subscription.findFirst({
    where: {
      stripeSubscriptionId: subscriptionId,
    },
  })

  if (!dbSubscription) {
    return
  }

  // Create payment record
  await prisma.payment.create({
    data: {
      subscriptionId: dbSubscription.id,
      amount: invoice.amount_paid / 100, // Convert from cents
      currency: invoice.currency || 'usd',
      status: 'COMPLETED',
      stripePaymentIntentId: invoice.payment_intent as string,
      stripeInvoiceId: invoice.id,
      paidAt: new Date(),
      description: invoice.description || null,
    },
  })

  // Update subscription status if it was past due
  if (dbSubscription.status === 'PAST_DUE') {
    await prisma.subscription.update({
      where: { id: dbSubscription.id },
      data: {
        status: 'ACTIVE',
      },
    })
  }
}

/**
 * Handle failed payment
 */
const handlePaymentFailed = async (invoice: Stripe.Invoice): Promise<void> => {
  const subscriptionId = invoice.subscription as string

  if (!subscriptionId) {
    return
  }

  const dbSubscription = await prisma.subscription.findFirst({
    where: {
      stripeSubscriptionId: subscriptionId,
    },
  })

  if (!dbSubscription) {
    return
  }

  // Create payment record for failed payment
  await prisma.payment.create({
    data: {
      subscriptionId: dbSubscription.id,
      amount: invoice.amount_due / 100,
      currency: invoice.currency || 'usd',
      status: 'FAILED',
      stripePaymentIntentId: invoice.payment_intent as string,
      stripeInvoiceId: invoice.id,
      description: invoice.description || null,
    },
  })

  // Update subscription status to past due
  await prisma.subscription.update({
    where: { id: dbSubscription.id },
    data: {
      status: 'PAST_DUE',
    },
  })
}

/**
 * Handle trial ending soon
 */
const handleTrialWillEnd = async (subscription: Stripe.Subscription): Promise<void> => {
  // You can send notification emails here
  console.log(`Trial ending soon for subscription: ${subscription.id}`)
}

