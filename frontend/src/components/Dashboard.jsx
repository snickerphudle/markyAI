import { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import './Dashboard.css';

export function Dashboard({ onCreateNew, onViewCampaign }) {
  const [campaigns, setCampaigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      setIsLoading(true);
      const data = await apiClient.getCampaigns();
      setCampaigns(data);
    } catch (err) {
      setError('Failed to load campaigns. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (e, campaignId) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this campaign? This action cannot be undone.')) {
      return;
    }

    try {
      await apiClient.deleteCampaign(campaignId);
      // Optimistic update
      setCampaigns(prev => prev.filter(c => c.id !== campaignId));
    } catch (err) {
      alert('Failed to delete campaign');
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="dashboard">
        <div className="dashboard-loading">
          <div className="spinner" style={{ borderTopColor: 'var(--primary)', width: '40px', height: '40px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Your Campaigns</h2>
        <button onClick={onCreateNew} className="create-button">
          + New Campaign
        </button>
      </div>

      {error && <div className="dashboard-error">{error}</div>}

      {campaigns.length === 0 ? (
        <div className="empty-dashboard">
          <p>No campaigns yet. Start your first one!</p>
        </div>
      ) : (
        <div className="campaigns-list">
          {campaigns.map(campaign => (
            <div key={campaign.id} className="campaign-card" onClick={() => onViewCampaign(campaign.id)}>
              <div className="campaign-info">
                <h3 className="campaign-product">{campaign.product}</h3>
                <div className="campaign-meta">
                  <span>Goal: {campaign.goal}</span>
                  <span>Budget: ${campaign.budget?.toLocaleString()}</span>
                  <span>Created: {new Date(campaign.createdAt).toLocaleDateString()}</span>
                  <span className={`status-badge status-${campaign.status?.toLowerCase() || 'pending'}`} style={{ fontSize: '0.75rem', padding: '0.15rem 0.5rem', marginBottom: 0 }}>
                    {campaign.status}
                  </span>
                </div>
              </div>
              <div className="campaign-actions">
                <button 
                  className="action-button view-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewCampaign(campaign.id);
                  }}
                >
                  View
                </button>
                <button 
                  className="action-button delete-button"
                  onClick={(e) => handleDelete(e, campaign.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
