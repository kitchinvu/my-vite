import api from './api'

/**
 * Token Service - API calls for one-time tokens
 */

export const tokenService = {
  /**
   * Generate a one-time token for a survey
   *
   * Args:
   *   linkId (string): Survey linkId
   *
   * Returns:
   *   object: { success: true, data: { token, url, expiresAt } }
   */
  generate: async (linkId) => {
    return await api.post('/api/tokens/generate', { linkId })
  },

  /**
   * Validate a one-time token
   *
   * Args:
   *   token (string): The token to validate
   *
   * Returns:
   *   object: { success: true, data: { token, linkId, isUsed, expiresAt } }
   */
  validate: async (token) => {
    return await api.get(`/api/tokens/validate/${token}`)
  },

  /**
   * Mark a token as used
   *
   * Args:
   *   token (string): The token to mark as used
   *
   * Returns:
   *   object: { success: true, data: { token, isUsed, usedAt } }
   */
  markUsed: async (token) => {
    return await api.post(`/api/tokens/mark-used/${token}`)
  },
}
