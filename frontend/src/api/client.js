// API client for Marky AI backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const apiClient = {
  // Health check
  async checkHealth() {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    return response.json();
  },

  // Create a new campaign
  async createCampaign(campaignData) {
    const response = await fetch(`${API_BASE_URL}/api/campaign/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(campaignData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || error.error || 'Failed to create campaign');
    }

    return response.json();
  },

  // Resume a campaign with user answer
  async resumeCampaign(campaignId, answer) {
    const response = await fetch(`${API_BASE_URL}/api/campaign/${campaignId}/resume`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ answer }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || error.error || 'Failed to resume campaign');
    }

    return response.json();
  },

  // Get campaign by ID
  async getCampaign(campaignId) {
    const response = await fetch(`${API_BASE_URL}/api/campaign/${campaignId}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || error.error || 'Failed to fetch campaign');
    }

    return response.json();
  },

  // Get all campaigns
  async getCampaigns() {
    const response = await fetch(`${API_BASE_URL}/api/campaigns`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || error.error || 'Failed to fetch campaigns');
    }

    return response.json();
  },

  // Delete a campaign
  async deleteCampaign(campaignId) {
    const response = await fetch(`${API_BASE_URL}/api/campaign/${campaignId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || error.error || 'Failed to delete campaign');
    }

    return response.json();
  }
};
