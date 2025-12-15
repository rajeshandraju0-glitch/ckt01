import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { createPlayer, getTeamPlayers } from '../controllers/player.controller'

const router = Router({ mergeParams: true })

/**
 * GET /api/teams/:teamId/players
 * Get players for a team (authenticated users)
 */
router.get('/', authenticate, getTeamPlayers)

/**
 * POST /api/teams/:teamId/players
 * Create player (admin only)
 */
router.post('/', authenticate, requireAdmin, createPlayer)

export default router

