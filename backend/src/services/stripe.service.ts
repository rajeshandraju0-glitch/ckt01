import Stripe from 'stripe'
import env from '../config/env'

// Initialize Stripe
export const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-11-20.acacia',
  typescript: true,
})

// Subscription plan configuration
export const SUBSCRIPTION_PLANS = {
  FREE: {
    priceId: process.env.STRIPE_PRICE_ID_FREE || '',
    name: 'Free',
    features: ['Basic features'],
  },
  BASIC: {
    priceId: process.env.STRIPE_PRICE_ID_BASIC || '',
    name: 'Basic',
    features: ['Standard features'],
  },
  PRO: {
    priceId: process.env.STRIPE_PRICE_ID_PRO || '',
    name: 'Pro',
    features: ['Advanced features'],
  },
  ENTERPRISE: {
    priceId: process.env.STRIPE_PRICE_ID_ENTERPRISE || '',
    name: 'Enterprise',
    features: ['All features'],
  },
} as const

// Trial period in days
export const TRIAL_PERIOD_DAYS = 30

/**
 * Create a Stripe customer
 */
export const createCustomer = async (
  email: string,
  name: string,
  metadata?: Record<string, string>
): Promise<Stripe.Customer> => {
  return await stripe.customers.create({
    email,
    name,
    metadata: {
      ...metadata,
      createdAt: new Date().toISOString(),
    },
  })
}

/**
 * Create a subscription with trial period
 */
export const createSubscription = async (
  customerId: string,
  priceId: string,
  trialDays: number = TRIAL_PERIOD_DAYS
): Promise<Stripe.Subscription> => {
  const trialEnd = Math.floor(Date.now() / 1000) + trialDays * 24 * 60 * 60

  return await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: priceId }],
    trial_end: trialEnd,
    payment_behavior: 'default_incomplete',
    payment_settings: { save_default_payment_method: 'on_subscription' },
    expand: ['latest_invoice.payment_intent'],
  })
}

/**
 * Update subscription
 */
export const updateSubscription = async (
  subscriptionId: string,
  priceId: string
): Promise<Stripe.Subscription> => {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId)

  return await stripe.subscriptions.update(subscriptionId, {
    items: [
      {
        id: subscription.items.data[0].id,
        price: priceId,
      },
    ],
    proration_behavior: 'create_prorations',
  })
}

/**
 * Cancel subscription
 */
export const cancelSubscription = async (
  subscriptionId: string,
  cancelAtPeriodEnd: boolean = true
): Promise<Stripe.Subscription> => {
  return await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: cancelAtPeriodEnd,
  })
}

/**
 * Resume subscription
 */
export const resumeSubscription = async (
  subscriptionId: string
): Promise<Stripe.Subscription> => {
  return await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: false,
  })
}

/**
 * Get subscription by ID
 */
export const getSubscription = async (
  subscriptionId: string
): Promise<Stripe.Subscription> => {
  return await stripe.subscriptions.retrieve(subscriptionId, {
    expand: ['customer', 'latest_invoice'],
  })
}

/**
 * Create checkout session
 */
export const createCheckoutSession = async (
  customerId: string,
  priceId: string,
  successUrl: string,
  cancelUrl: string,
  metadata?: Record<string, string>
): Promise<Stripe.Checkout.Session> => {
  return await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: successUrl,
    cancel_url: cancelUrl,
    subscription_data: {
      trial_period_days: TRIAL_PERIOD_DAYS,
      metadata,
    },
  })
}

/**
 * Create billing portal session
 */
export const createBillingPortalSession = async (
  customerId: string,
  returnUrl: string
): Promise<Stripe.BillingPortal.Session> => {
  return await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  })
}

/**
 * Verify webhook signature
 */
export const verifyWebhookSignature = (
  payload: string | Buffer,
  signature: string
): Stripe.Event => {
  try {
    return stripe.webhooks.constructEvent(
      payload,
      signature,
      env.STRIPE_WEBHOOK_SECRET
    )
  } catch (error) {
    throw new Error(`Webhook signature verification failed: ${error}`)
  }
}

