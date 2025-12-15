import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { createTeam, getTournamentTeams } from '../controllers/team.controller'
import playerRoutes from './player.routes'

const router = Router({ mergeParams: true })

/**
 * GET /api/tournaments/:tournamentId/teams
 * Get teams for a tournament (authenticated users)
 */
router.get('/', authenticate, getTournamentTeams)

/**
 * POST /api/tournaments/:tournamentId/teams
 * Create team (admin only)
 */
router.post('/', authenticate, requireAdmin, createTeam)

// Nested routes for players
router.use('/:teamId/players', playerRoutes)

export default router

