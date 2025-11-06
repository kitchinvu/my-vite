import api from './api'

/**
 * Response Service - API calls for survey responses
 */

export const responseService = {
  /**
   * Submit survey response
   */
  submit: async (responseData) => {
    return await api.post('/api/responses', responseData)
  },

  /**
   * Get all responses for a survey
   */
  getByLinkId: async (linkId) => {
    return await api.get(`/api/responses/${linkId}`)
  },
}
