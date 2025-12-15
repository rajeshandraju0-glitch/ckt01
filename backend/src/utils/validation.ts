import { RegisterBody, LoginBody } from '../types'

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Password requirements
const MIN_PASSWORD_LENGTH = 8
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/

/**
 * Validate email format
 */
export const validateEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') {
    return false
  }
  return EMAIL_REGEX.test(email.trim())
}

/**
 * Validate password strength
 */
export const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Password is required' }
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
    }
  }

  if (!PASSWORD_REGEX.test(password)) {
    return {
      valid: false,
      message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
    }
  }

  return { valid: true }
}

/**
 * Validate name
 */
export const validateName = (name: string): { valid: boolean; message?: string } => {
  if (!name || typeof name !== 'string') {
    return { valid: false, message: 'Name is required' }
  }

  const trimmedName = name.trim()
  if (trimmedName.length < 2) {
    return { valid: false, message: 'Name must be at least 2 characters long' }
  }

  if (trimmedName.length > 100) {
    return { valid: false, message: 'Name must be less than 100 characters' }
  }

  return { valid: true }
}

/**
 * Validate register request body
 */
export const validateRegisterBody = (body: any): { valid: boolean; data?: RegisterBody; message?: string } => {
  const { name, email, password, role, organizationId } = body

  // Validate name
  const nameValidation = validateName(name)
  if (!nameValidation.valid) {
    return { valid: false, message: nameValidation.message }
  }

  // Validate email
  if (!validateEmail(email)) {
    return { valid: false, message: 'Invalid email format' }
  }

  // Validate password
  const passwordValidation = validatePassword(password)
  if (!passwordValidation.valid) {
    return { valid: false, message: passwordValidation.message }
  }

  // Validate role if provided
  if (role && !['SUPER_ADMIN', 'ADMIN', 'USER'].includes(role)) {
    return { valid: false, message: 'Invalid role. Must be SUPER_ADMIN, ADMIN, or USER' }
  }

  return {
    valid: true,
    data: {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: role || 'USER',
      organizationId: organizationId || undefined,
    },
  }
}

/**
 * Validate login request body
 */
export const validateLoginBody = (body: any): { valid: boolean; data?: LoginBody; message?: string } => {
  const { email, password, role } = body

  // Validate email
  if (!email || typeof email !== 'string') {
    return { valid: false, message: 'Email is required' }
  }

  if (!validateEmail(email)) {
    return { valid: false, message: 'Invalid email format' }
  }

  // Validate password
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Password is required' }
  }

  if (password.length === 0) {
    return { valid: false, message: 'Password cannot be empty' }
  }

  // Validate role if provided
  if (role && !['SUPER_ADMIN', 'ADMIN', 'USER'].includes(role)) {
    return { valid: false, message: 'Invalid role. Must be SUPER_ADMIN, ADMIN, or USER' }
  }

  return {
    valid: true,
    data: {
      email: email.trim().toLowerCase(),
      password,
      role: role || undefined,
    },
  }
}
