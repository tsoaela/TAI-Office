/**
 * Authentication utilities for Tai Office
 * Supports local auth and cloud sync
 */

const AUTH_KEY = 'tai_office_auth'
const USER_KEY = 'tai_office_user'

/**
 * Hash password using SHA-256 (client-side only)
 */
export const hashPassword = async (password) => {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  return hashHex
}

/**
 * Register a new user
 */
export const registerUser = async (email, password, displayName) => {
  try {
    // Validate inputs
    if (!email || !password || !displayName) {
      throw new Error('All fields are required')
    }

    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters')
    }

    // Check if user already exists
    const existingUser = localStorage.getItem(USER_KEY)
    if (existingUser) {
      throw new Error('User already registered. Please log in.')
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user object
    const user = {
      id: generateUID(),
      email,
      hashedPassword,
      displayName,
      createdAt: new Date().toISOString(),
      avatar: generateAvatar(displayName),
    }

    // Save to localStorage
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    localStorage.setItem(AUTH_KEY, JSON.stringify({
      token: generateToken(),
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    }))

    return { success: true, user: sanitizeUser(user) }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Login user
 */
export const loginUser = async (email, password) => {
  try {
    const userStr = localStorage.getItem(USER_KEY)
    if (!userStr) {
      throw new Error('User not found. Please register first.')
    }

    const user = JSON.parse(userStr)
    if (user.email !== email) {
      throw new Error('Invalid email or password')
    }

    const hashedPassword = await hashPassword(password)
    if (user.hashedPassword !== hashedPassword) {
      throw new Error('Invalid email or password')
    }

    // Create auth token
    const auth = {
      token: generateToken(),
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    }

    localStorage.setItem(AUTH_KEY, JSON.stringify(auth))

    return { success: true, user: sanitizeUser(user) }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Logout user
 */
export const logoutUser = () => {
  localStorage.removeItem(AUTH_KEY)
  return { success: true }
}

/**
 * Get current authenticated user
 */
export const getCurrentUser = () => {
  try {
    const authStr = localStorage.getItem(AUTH_KEY)
    const userStr = localStorage.getItem(USER_KEY)

    if (!authStr || !userStr) {
      return null
    }

    const auth = JSON.parse(authStr)
    const user = JSON.parse(userStr)

    // Check if token is expired
    if (new Date(auth.expiresAt) < new Date()) {
      localStorage.removeItem(AUTH_KEY)
      return null
    }

    return sanitizeUser(user)
  } catch (error) {
    return null
  }
}

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return getCurrentUser() !== null
}

/**
 * Update user profile
 */
export const updateUserProfile = async (updates) => {
  try {
    const userStr = localStorage.getItem(USER_KEY)
    if (!userStr) {
      throw new Error('User not found')
    }

    const user = JSON.parse(userStr)
    const updatedUser = {
      ...user,
      ...updates,
      id: user.id, // Prevent ID change
      hashedPassword: user.hashedPassword, // Prevent password change here
      createdAt: user.createdAt, // Prevent creation date change
    }

    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser))

    return { success: true, user: sanitizeUser(updatedUser) }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Change password
 */
export const changePassword = async (oldPassword, newPassword) => {
  try {
    if (newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters')
    }

    const userStr = localStorage.getItem(USER_KEY)
    if (!userStr) {
      throw new Error('User not found')
    }

    const user = JSON.parse(userStr)
    const hashedOldPassword = await hashPassword(oldPassword)

    if (user.hashedPassword !== hashedOldPassword) {
      throw new Error('Current password is incorrect')
    }

    const hashedNewPassword = await hashPassword(newPassword)
    user.hashedPassword = hashedNewPassword

    localStorage.setItem(USER_KEY, JSON.stringify(user))

    return { success: true, message: 'Password changed successfully' }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Generate a unique ID
 */
const generateUID = () => {
  return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
}

/**
 * Generate a random token
 */
const generateToken = () => {
  return 'token_' + Date.now() + '_' + Math.random().toString(36).substr(2, 32)
}

/**
 * Generate an avatar color based on user name
 */
const generateAvatar = (name) => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B88B', '#A8E6CF'
  ]
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return {
    color: colors[hash % colors.length],
    initials: name.split(' ').map(n => n[0]).join('').toUpperCase()
  }
}

/**
 * Sanitize user object (remove sensitive data)
 */
const sanitizeUser = (user) => {
  const { hashedPassword, ...safeUser } = user
  return safeUser
}
