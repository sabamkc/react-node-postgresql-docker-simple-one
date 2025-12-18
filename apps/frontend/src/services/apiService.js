/**
 * API Service
 * Handles all backend API communication
 */

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export const apiService = {
  /**
   * Fetch health status from backend
   */
  async getHealth() {
    try {
      const response = await fetch(`${apiBaseUrl}/health`);
      if (!response.ok) {
        throw new Error(`Health check failed: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Health check error:', error);
      throw error;
    }
  },

  /**
   * Fetch greeting from backend
   */
  async getGreeting() {
    try {
      const response = await fetch(`${apiBaseUrl}/api/hello`);
      if (!response.ok) {
        throw new Error(`Failed to fetch greeting: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Greeting fetch error:', error);
      throw error;
    }
  }
};
