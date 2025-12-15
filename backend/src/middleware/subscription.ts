import { Request, Response, NextFunction } from 'express'
import { AppError } from './errorHandler'
import { AuthRequest } from '../types'
import prisma from '../config/database'

/**
 * Check if user has active subscription or is in trial period
 */
export const requireActiveSubscription = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user

    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    // Super admins bypass subscription check
    if (user.role === 'SUPER_ADMIN') {
      return next()
    }

    // Get user's subscription
    const subscription = await prisma.subscription.findUnique({
      where: { userId: user.userId },
    })

    if (!subscription) {
      throw new AppError('No subscription found. Please subscribe to continue.', 403)
    }

    // Check subscription status
    const now = new Date()
    const isTrialActive =
      subscription.status === 'TRIAL' &&
      subscription.currentPeriodEnd &&
      subscription.currentPeriodEnd > now

    const isActive =
      subscription.status === 'ACTIVE' &&
      subscription.currentPeriodEnd &&
      subscription.currentPeriodEnd > now &&
      !subscription.cancelAtPeriodEnd

    const isPastDueButActive =
      subscription.status === 'PAST_DUE' &&
      subscription.currentPeriodEnd &&
      subscription.currentPeriodEnd > now

    if (!isTrialActive && !isActive && !isPastDueButActive) {
      throw new AppError(
        'Your subscription has expired. Please renew to continue.',
        403
      )
    }

    // Attach subscription to request for use in controllers
    ;(req as any).subscription = subscription

    next()
  } catch (error) {
    next(error)
  }
}

/**
 * Check if user has specific plan or higher
 */
export const requirePlan = (...requiredPlans: string[]) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = (req as AuthRequest).user

      if (!user) {
        throw new AppError('User not authenticated', 401)
      }

      // Super admins bypass plan check
      if (user.role === 'SUPER_ADMIN') {
        return next()
      }

      // Get user's subscription
      const subscription = await prisma.subscription.findUnique({
        where: { userId: user.userId },
      })

      if (!subscription) {
        throw new AppError('No subscription found', 403)
      }

      // Check if user has required plan
      const planHierarchy = ['FREE', 'BASIC', 'PRO', 'ENTERPRISE']
      const userPlanIndex = planHierarchy.indexOf(subscription.plan)
      const requiredPlanIndex = Math.min(
        ...requiredPlans.map((p) => planHierarchy.indexOf(p))
      )

      if (userPlanIndex < requiredPlanIndex) {
        throw new AppError(
          `This feature requires ${requiredPlans.join(' or ')} plan`,
          403
        )
      }

      next()
    } catch (error) {
      next(error)
    }
  }
}

/**
 * Check if subscription is in trial period
 */
export const isTrialActive = (subscription: any): boolean => {
  if (!subscription) return false
  if (subscription.status !== 'TRIAL') return false
  if (!subscription.currentPeriodEnd) return false
  return new Date(subscription.currentPeriodEnd) > new Date()
}

/**
 * Check if subscription is active
 */
export const isSubscriptionActive = (subscription: any): boolean => {
  if (!subscription) return false
  const now = new Date()
  
  if (subscription.status === 'ACTIVE' && 
      subscription.currentPeriodEnd && 
      subscription.currentPeriodEnd > now &&
      !subscription.cancelAtPeriodEnd) {
    return true
  }
  
  if (subscription.status === 'TRIAL' && 
      subscription.currentPeriodEnd && 
      subscription.currentPeriodEnd > now) {
    return true
  }
  
  return false
}

