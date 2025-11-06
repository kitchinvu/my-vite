import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

/**
 * Upload Service - API calls for file uploads
 */

export const uploadService = {
  /**
   * Upload image file
   *
   * Args:
   *   file (File): The image file to upload
   *
   * Returns:
   *   object: { success: true, data: { url, filename } }
   */
  uploadImage: async (file) => {
    const formData = new FormData()
    formData.append('image', file)

    const response = await axios.post(`${API_BASE_URL}/api/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    return response.data
  },
}
