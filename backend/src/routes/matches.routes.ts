import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { getMatches } from '../controllers/match.controller'
import { updateMatchStatus } from '../controllers/score.controller'
import scoreRoutes from './score.routes'

const router = Router()

/**
 * GET /api/matches
 * Get all matches (authenticated users)
 */
router.get('/', authenticate, getMatches)

// Nested routes (must be before /:matchId routes)
router.use('/:matchId/scores', scoreRoutes)

/**
 * PUT /api/matches/:matchId/status
 * Update match status (admin only)
 */
router.put('/:matchId/status', authenticate, requireAdmin, updateMatchStatus)

export default router

