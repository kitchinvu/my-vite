import api from './api'

/**
 * Survey Service - API calls for survey management
 */

export const surveyService = {
  /**
   * Get all surveys
   */
  getAll: async () => {
    return await api.get('/api/surveys')
  },

  /**
   * Get survey by linkId
   */
  getByLinkId: async (linkId) => {
    return await api.get(`/api/surveys/${linkId}`)
  },

  /**
   * Create new survey
   */
  create: async (surveyData) => {
    return await api.post('/api/surveys', surveyData)
  },

  /**
   * Update survey
   */
  update: async (linkId, surveyData) => {
    return await api.put(`/api/surveys/${linkId}`, surveyData)
  },

  /**
   * Delete survey
   */
  delete: async (linkId) => {
    return await api.delete(`/api/surveys/${linkId}`)
  },
}
