import { useState, useEffect } from 'react';
import { CampaignForm } from './components/CampaignForm';
import { CampaignResults } from './components/CampaignResults';
import { Dashboard } from './components/Dashboard';
import { apiClient } from './api/client';
import './App.css';

function App() {
  const [view, setView] = useState('dashboard'); // 'dashboard', 'create', 'results'
  const [campaignData, setCampaignData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [healthStatus, setHealthStatus] = useState(null);

  // Check health on mount
  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      const status = await apiClient.checkHealth();
      setHealthStatus(status);
    } catch (err) {
      console.error('Health check failed:', err);
      setHealthStatus({ status: 'unhealthy', error: err.message });
    }
  };

  const handleCreateCampaign = async (formData) => {
    setIsLoading(true);
    setError(null);
    setCampaignData(null);

    try {
      const result = await apiClient.createCampaign(formData);
      setCampaignData(result);
      setView('results');
    } catch (err) {
      setError(err.message || 'Failed to create campaign. Please try again.');
      console.error('Campaign creation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewCampaign = async (campaignId) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiClient.getCampaign(campaignId);
      // Map the API response to the expected format if needed
      // The API returns { campaign: {...}, creative: {...}, ... }
      // But we also need the campaignId at the top level for the component
      setCampaignData({ ...data, campaignId });
      setView('results');
    } catch (err) {
      setError('Failed to load campaign details.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToDashboard = () => {
    setView('dashboard');
    setCampaignData(null);
    setError(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content" style={{ cursor: 'pointer' }} onClick={handleBackToDashboard}>
          <h1>🎯 Marky AI</h1>
          <p className="tagline">Autonomous Marketing Campaign Creation</p>
        </div>
        {healthStatus && (
          <div className={`health-status ${healthStatus.status === 'healthy' ? 'healthy' : 'unhealthy'}`}>
            {healthStatus.status === 'healthy' ? '✓' : '✗'} {healthStatus.mongodb || healthStatus.status}
          </div>
        )}
      </header>

      <main className="app-main">
        {error && (
          <div className="error-banner">
            <strong>Error:</strong> {error}
            <button onClick={() => setError(null)} className="dismiss-button">✕</button>
          </div>
        )}

        {view === 'dashboard' && (
          <Dashboard 
            onCreateNew={() => setView('create')} 
            onViewCampaign={handleViewCampaign}
          />
        )}

        {view === 'create' && (
          <div className="form-container">
            <button onClick={handleBackToDashboard} className="new-campaign-button" style={{ marginBottom: '1rem' }}>
              ← Back to Dashboard
            </button>
            <CampaignForm onSubmit={handleCreateCampaign} isLoading={isLoading} />
            
            {isLoading && (
              <div className="loading-overlay">
                <div className="loading-content">
                  <div className="loading-spinner"></div>
                  <h3>Creating Your Campaign...</h3>
                  <p>This may take 30-60 seconds as our AI agents work together:</p>
                  <ul className="loading-steps">
                    <li>📋 Campaign Strategist - Creating brief...</li>
                    <li>🎨 Creative Agent - Generating concepts...</li>
                    <li>🖼️ Asset Generator - Creating visual assets...</li>
                    <li>✍️ Copywriter - Writing captions...</li>
                    <li>💰 Media Buyer - Negotiating deals...</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'results' && campaignData && (
          <div className="results-container">
            <button onClick={handleBackToDashboard} className="new-campaign-button">
              ← Back to Dashboard
            </button>
            <CampaignResults campaignData={campaignData} onClose={handleBackToDashboard} />
          </div>
        )}
        
        {/* Loading overlay for fetching existing campaigns */}
        {view === 'results' && isLoading && (
           <div className="loading-overlay">
             <div className="loading-content">
               <div className="loading-spinner"></div>
               <h3>Loading Campaign...</h3>
             </div>
           </div>
        )}

        <footer className="app-footer">
          <p>
            Powered by <strong>4 AI Agents</strong> working together through MongoDB Atlas
          </p>
          <p className="footer-links">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer">Documentation</a>
            {' • '}
            <a href="https://github.com" target="_blank" rel="noopener noreferrer">API Guide</a>
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
