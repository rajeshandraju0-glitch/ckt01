import { Request, Response, NextFunction } from 'express'
import { AppError } from '../middleware/errorHandler'
import { AuthRequest } from '../types'
import prisma from '../config/database'
import {
  stripe,
  createCustomer,
  createSubscription,
  createCheckoutSession,
  createBillingPortalSession,
  updateSubscription,
  cancelSubscription,
  resumeSubscription,
  TRIAL_PERIOD_DAYS,
} from '../services/stripe.service'

/**
 * Create or get subscription
 * POST /api/subscriptions/create
 * Authenticated users
 */
export const createUserSubscription = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    const { plan = 'BASIC' } = req.body

    // Validate plan
    const validPlans = ['FREE', 'BASIC', 'PRO', 'ENTERPRISE']
    if (!validPlans.includes(plan)) {
      throw new AppError(`Invalid plan. Must be one of: ${validPlans.join(', ')}`, 400)
    }

    // Check if user already has a subscription
    let subscription = await prisma.subscription.findUnique({
      where: { userId: user.userId },
    })

    // Get user details
    const userDetails = await prisma.user.findUnique({
      where: { id: user.userId },
    })

    if (!userDetails) {
      throw new AppError('User not found', 404)
    }

    // If FREE plan, create subscription without Stripe
    if (plan === 'FREE') {
      if (subscription) {
        // Update existing subscription to FREE
        subscription = await prisma.subscription.update({
          where: { id: subscription.id },
          data: {
            plan: 'FREE',
            status: 'INACTIVE',
            stripeCustomerId: null,
            stripeSubscriptionId: null,
            stripePriceId: null,
            currentPeriodStart: null,
            currentPeriodEnd: null,
          },
        })
      } else {
        // Create FREE subscription
        subscription = await prisma.subscription.create({
          data: {
            userId: user.userId,
            plan: 'FREE',
            status: 'INACTIVE',
          },
        })
      }

      return res.status(200).json({
        success: true,
        message: 'Free subscription activated',
        data: { subscription },
      })
    }

    // For paid plans, create Stripe customer and subscription
    let stripeCustomerId = subscription?.stripeCustomerId

    // Create Stripe customer if doesn't exist
    if (!stripeCustomerId) {
      const customer = await createCustomer(userDetails.email, userDetails.name, {
        userId: user.userId,
      })
      stripeCustomerId = customer.id
    }

    // Get price ID for the plan
    const priceId = process.env[`STRIPE_PRICE_ID_${plan}`] || ''
    if (!priceId) {
      throw new AppError(`Price ID not configured for ${plan} plan`, 500)
    }

    // Create subscription with trial
    const trialEnd = new Date()
    trialEnd.setDate(trialEnd.getDate() + TRIAL_PERIOD_DAYS)

    const stripeSubscription = await createSubscription(
      stripeCustomerId,
      priceId,
      TRIAL_PERIOD_DAYS
    )

    // Update or create subscription in database
    if (subscription) {
      subscription = await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          plan: plan as any,
          status: 'TRIAL',
          stripeCustomerId,
          stripeSubscriptionId: stripeSubscription.id,
          stripePriceId: priceId,
          currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
          currentPeriodEnd: new Date(stripeSubscription.trial_end! * 1000),
          cancelAtPeriodEnd: false,
        },
      })
    } else {
      subscription = await prisma.subscription.create({
        data: {
          userId: user.userId,
          plan: plan as any,
          status: 'TRIAL',
          stripeCustomerId,
          stripeSubscriptionId: stripeSubscription.id,
          stripePriceId: priceId,
          currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
          currentPeriodEnd: new Date(stripeSubscription.trial_end! * 1000),
        },
      })
    }

    res.status(201).json({
      success: true,
      message: 'Subscription created successfully',
      data: {
        subscription,
        stripeSubscriptionId: stripeSubscription.id,
        clientSecret: (stripeSubscription.latest_invoice as any)?.payment_intent?.client_secret,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Create checkout session
 * POST /api/subscriptions/checkout
 * Authenticated users
 */
export const createCheckout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    const { plan = 'BASIC' } = req.body

    // Validate plan
    const validPlans = ['BASIC', 'PRO', 'ENTERPRISE']
    if (!validPlans.includes(plan)) {
      throw new AppError(`Invalid plan. Must be one of: ${validPlans.join(', ')}`, 400)
    }

    // Get user details
    const userDetails = await prisma.user.findUnique({
      where: { id: user.userId },
    })

    if (!userDetails) {
      throw new AppError('User not found', 404)
    }

    // Get or create Stripe customer
    let subscription = await prisma.subscription.findUnique({
      where: { userId: user.userId },
    })

    let stripeCustomerId = subscription?.stripeCustomerId

    if (!stripeCustomerId) {
      const customer = await createCustomer(userDetails.email, userDetails.name, {
        userId: user.userId,
      })
      stripeCustomerId = customer.id
    }

    // Get price ID
    const priceId = process.env[`STRIPE_PRICE_ID_${plan}`] || ''
    if (!priceId) {
      throw new AppError(`Price ID not configured for ${plan} plan`, 500)
    }

    // Create checkout session
    const session = await createCheckoutSession(
      stripeCustomerId,
      priceId,
      `${process.env.FRONTEND_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      `${process.env.FRONTEND_URL}/subscription/cancel`,
      {
        userId: user.userId,
        plan,
      }
    )

    res.status(200).json({
      success: true,
      data: {
        sessionId: session.id,
        url: session.url,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get user subscription
 * GET /api/subscriptions/me
 * Authenticated users
 */
export const getMySubscription = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    let subscription = await prisma.subscription.findUnique({
      where: { userId: user.userId },
      include: {
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    })

    // If no subscription, create FREE subscription
    if (!subscription) {
      subscription = await prisma.subscription.create({
        data: {
          userId: user.userId,
          plan: 'FREE',
          status: 'INACTIVE',
        },
        include: {
          payments: [],
        },
      })
    }

    // Get Stripe subscription details if exists
    let stripeSubscription = null
    if (subscription.stripeSubscriptionId) {
      try {
        stripeSubscription = await stripe.subscriptions.retrieve(
          subscription.stripeSubscriptionId
        )
      } catch (error) {
        // Stripe subscription might not exist, continue without it
      }
    }

    res.status(200).json({
      success: true,
      data: {
        subscription,
        stripeSubscription,
        isTrialActive:
          subscription.status === 'TRIAL' &&
          subscription.currentPeriodEnd &&
          subscription.currentPeriodEnd > new Date(),
        isActive:
          subscription.status === 'ACTIVE' &&
          subscription.currentPeriodEnd &&
          subscription.currentPeriodEnd > new Date() &&
          !subscription.cancelAtPeriodEnd,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Create billing portal session
 * POST /api/subscriptions/portal
 * Authenticated users
 */
export const createPortalSession = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId: user.userId },
    })

    if (!subscription || !subscription.stripeCustomerId) {
      throw new AppError('No active subscription found', 404)
    }

    const session = await createBillingPortalSession(
      subscription.stripeCustomerId,
      `${process.env.FRONTEND_URL}/subscription`
    )

    res.status(200).json({
      success: true,
      data: {
        url: session.url,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Cancel subscription
 * POST /api/subscriptions/cancel
 * Authenticated users
 */
export const cancelUserSubscription = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId: user.userId },
    })

    if (!subscription || !subscription.stripeSubscriptionId) {
      throw new AppError('No active subscription found', 404)
    }

    // Cancel in Stripe
    await cancelSubscription(subscription.stripeSubscriptionId, true)

    // Update in database
    const updatedSubscription = await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        cancelAtPeriodEnd: true,
      },
    })

    res.status(200).json({
      success: true,
      message: 'Subscription will be cancelled at the end of the billing period',
      data: { subscription: updatedSubscription },
    })
  } catch (error) {
    next(error)
  }
}

