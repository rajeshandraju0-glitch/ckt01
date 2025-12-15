import { Router } from 'express'
import healthRoutes from './health.routes'
import authRoutes from './auth.routes'
import tournamentRoutes from './tournament.routes'
import matchesRoutes from './matches.routes'
import subscriptionRoutes from './subscription.routes'

const router = Router()

// Health check route
router.use('/health', healthRoutes)

// Authentication routes
router.use('/auth', authRoutes)

// Subscription routes
router.use('/subscriptions', subscriptionRoutes)

// Tournament management routes
router.use('/tournaments', tournamentRoutes)

// Match routes (for users to view all matches)
router.use('/matches', matchesRoutes)

export default router
