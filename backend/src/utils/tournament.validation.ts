import { AppError } from '../middleware/errorHandler'

/**
 * Validate tournament creation data
 */
export const validateCreateTournament = (body: any): {
  valid: boolean
  data?: any
  message?: string
} => {
  const { name, description, startDate, endDate, location, maxTeams, format } = body

  // Validate name
  if (!name || typeof name !== 'string' || name.trim().length < 3) {
    return { valid: false, message: 'Tournament name must be at least 3 characters long' }
  }

  if (name.trim().length > 200) {
    return { valid: false, message: 'Tournament name must be less than 200 characters' }
  }

  // Validate dates
  if (startDate) {
    const start = new Date(startDate)
    if (isNaN(start.getTime())) {
      return { valid: false, message: 'Invalid start date format' }
    }
  }

  if (endDate) {
    const end = new Date(endDate)
    if (isNaN(end.getTime())) {
      return { valid: false, message: 'Invalid end date format' }
    }

    // Check if end date is after start date
    if (startDate) {
      const start = new Date(startDate)
      if (end <= start) {
        return { valid: false, message: 'End date must be after start date' }
      }
    }
  }

  // Validate maxTeams
  if (maxTeams !== undefined) {
    if (typeof maxTeams !== 'number' || maxTeams < 2) {
      return { valid: false, message: 'Maximum teams must be at least 2' }
    }
    if (maxTeams > 100) {
      return { valid: false, message: 'Maximum teams cannot exceed 100' }
    }
  }

  // Validate format
  if (format && typeof format !== 'string') {
    return { valid: false, message: 'Format must be a string' }
  }

  return {
    valid: true,
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      location: location?.trim() || null,
      maxTeams: maxTeams || null,
      format: format?.trim() || null,
    },
  }
}

/**
 * Validate team creation data
 */
export const validateCreateTeam = (body: any): {
  valid: boolean
  data?: any
  message?: string
} => {
  const { name, shortName, logo } = body

  // Validate name
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return { valid: false, message: 'Team name must be at least 2 characters long' }
  }

  if (name.trim().length > 100) {
    return { valid: false, message: 'Team name must be less than 100 characters' }
  }

  // Validate shortName
  if (shortName && typeof shortName === 'string' && shortName.length > 10) {
    return { valid: false, message: 'Short name must be less than 10 characters' }
  }

  return {
    valid: true,
    data: {
      name: name.trim(),
      shortName: shortName?.trim() || null,
      logo: logo?.trim() || null,
    },
  }
}

/**
 * Validate player creation data
 */
export const validateCreatePlayer = (body: any): {
  valid: boolean
  data?: any
  message?: string
} => {
  const { name, dateOfBirth, nationality, role, jerseyNumber, photo } = body

  // Validate name
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return { valid: false, message: 'Player name must be at least 2 characters long' }
  }

  if (name.trim().length > 100) {
    return { valid: false, message: 'Player name must be less than 100 characters' }
  }

  // Validate dateOfBirth
  if (dateOfBirth) {
    const dob = new Date(dateOfBirth)
    if (isNaN(dob.getTime())) {
      return { valid: false, message: 'Invalid date of birth format' }
    }
    // Check if date is not in the future
    if (dob > new Date()) {
      return { valid: false, message: 'Date of birth cannot be in the future' }
    }
  }

  // Validate jerseyNumber
  if (jerseyNumber !== undefined) {
    if (typeof jerseyNumber !== 'number' || jerseyNumber < 1 || jerseyNumber > 999) {
      return { valid: false, message: 'Jersey number must be between 1 and 999' }
    }
  }

  return {
    valid: true,
    data: {
      name: name.trim(),
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      nationality: nationality?.trim() || null,
      role: role?.trim() || null,
      jerseyNumber: jerseyNumber || null,
      photo: photo?.trim() || null,
    },
  }
}

/**
 * Validate match creation data
 */
export const validateCreateMatch = (body: any): {
  valid: boolean
  data?: any
  message?: string
} => {
  const { team1Id, team2Id, matchType, venue, scheduledDate } = body

  // Validate team IDs
  if (!team1Id || typeof team1Id !== 'string') {
    return { valid: false, message: 'Team 1 ID is required' }
  }

  if (!team2Id || typeof team2Id !== 'string') {
    return { valid: false, message: 'Team 2 ID is required' }
  }

  if (team1Id === team2Id) {
    return { valid: false, message: 'Team 1 and Team 2 must be different' }
  }

  // Validate scheduledDate
  if (scheduledDate) {
    const scheduled = new Date(scheduledDate)
    if (isNaN(scheduled.getTime())) {
      return { valid: false, message: 'Invalid scheduled date format' }
    }
  }

  return {
    valid: true,
    data: {
      team1Id,
      team2Id,
      matchType: matchType?.trim() || null,
      venue: venue?.trim() || null,
      scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
    },
  }
}

/**
 * Generate slug from name
 */
export const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
}

