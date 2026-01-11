import { useState } from 'react';
import './CampaignResults.css';

export function CampaignResults({ campaignData, onClose }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [showInfo, setShowInfo] = useState(false);

  if (!campaignData) return null;

  const { campaign, creative, assets, copy, mediaBuying, auditTrail, orchestration, campaignId } = campaignData;

  const tabs = [
    { id: 'overview', label: '📋 Overview' },
    { id: 'brief', label: '📝 Campaign Brief' },
    { id: 'creative', label: '🎨 Creative' },
    { id: 'assets', label: '🖼️ Assets' },
    { id: 'copy', label: '✍️ Copy' },
    { id: 'media', label: '💰 Media Buying' },
    { id: 'audit', label: '📊 Audit Trail' },
  ];

  return (
    <div className="campaign-results animate-fade-in">
      <div className="results-header">
        <div className="header-left">
          <h2>Campaign Results</h2>
          <button 
            className="info-toggle-button"
            onClick={() => setShowInfo(!showInfo)}
          >
            {showInfo ? 'Hide Info' : 'More Info'}
          </button>
          
          {showInfo && (
             <div className="campaign-details-popover animate-fade-in">
               <p className="campaign-id">ID: {campaignId}</p>
               <p className="status-text-small">Status: {campaign?.status || 'Completed'}</p>
             </div>
          )}
        </div>
        {onClose && (
          <button onClick={onClose} className="close-button">✕</button>
        )}
      </div>

      {orchestration && (
        <div className="orchestration-info">
          <div className="info-item">
            <span className="info-label">Duration:</span>
            <span className="info-value">{(orchestration.duration / 1000).toFixed(1)}s</span>
          </div>
          <div className="info-item">
            <span className="info-label">Steps Completed:</span>
            <span className="info-value">{orchestration.stepsCompleted}/{orchestration.totalSteps || 5}</span>
          </div>
        </div>
      )}

      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview">
            <div className="overview-section">
              <h3>Campaign Input</h3>
              <div className="info-grid">
                <div>
                  <strong>Product:</strong>
                  <p>{campaign?.input?.productDescription || 'N/A'}</p>
                </div>
                <div>
                  <strong>Budget:</strong>
                  <p>${campaign?.input?.budget?.toLocaleString() || 'N/A'}</p>
                </div>
                <div>
                  <strong>Goal:</strong>
                  <p>{campaign?.input?.goal || 'N/A'}</p>
                </div>
                {campaign?.input?.brandWebsite && (
                  <div>
                    <strong>Website:</strong>
                    <p><a href={campaign.input.brandWebsite} target="_blank" rel="noopener noreferrer">{campaign.input.brandWebsite}</a></p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'brief' && campaign?.brief && (
          <div className="brief">
            <div className="brief-section">
              <h3>Target Audience</h3>
              <p>{campaign.brief.targetAudience}</p>
            </div>
            <div className="brief-section">
              <h3>Positioning</h3>
              <p>{campaign.brief.positioning}</p>
            </div>
            <div className="brief-section">
              <h3>Campaign Angle</h3>
              <p>{campaign.brief.campaignAngle}</p>
            </div>
            <div className="brief-section">
              <h3>Key Messaging</h3>
              <p>{campaign.brief.keyMessaging}</p>
            </div>
            <div className="brief-section">
              <h3>Success Metrics</h3>
              <p>{campaign.brief.successMetrics}</p>
            </div>
             {campaign.question && (
               <div className="brief-section highlight">
                 <h3>Clarifying Question</h3>
                 <p className="question-text">{campaign.question}</p>
                 {campaign.messages && campaign.messages.find(m => m.sender === 'User') && (
                   <p className="answer-text"><strong>User Answer:</strong> {campaign.messages.find(m => m.sender === 'User').content}</p>
                 )}
               </div>
             )}
          </div>
        )}

        {activeTab === 'creative' && creative && (
          <div className="creative">
            <div className="selected-creative">
              <h3>Selected Creative Concept</h3>
              <div className="concept-card featured">
                <div className="concept-header">
                  <span className="format-badge">{creative.selected?.format || 'N/A'}</span>
                  <span className="selected-badge">Selected</span>
                </div>
                <p className="concept-description">{creative.selected?.concept}</p>
                <p className="concept-rationale">{creative.selected?.rationale}</p>
              </div>
            </div>

            <div className="all-concepts">
              <h3>All Concepts Generated</h3>
              {creative.concepts?.map((concept, idx) => (
                <div key={concept.id || idx} className={`concept-card ${concept.id === creative.selected?.id ? 'selected' : ''}`}>
                  <div className="concept-header">
                    <span className="format-badge">{concept.format}</span>
                    {concept.id === creative.selected?.id && (
                      <span className="selected-badge">Selected</span>
                    )}
                  </div>
                  <p className="concept-description">{concept.concept}</p>
                  <p className="concept-rationale">{concept.rationale}</p>
                </div>
              ))}
            </div>

            {creative.selectionRationale && (
              <div className="selection-rationale">
                <h3>Selection Rationale</h3>
                <p>{creative.selectionRationale}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'assets' && (
          <div className="assets">
            {!assets ? (
              <div className="assets-loading">
                <div className="loading-spinner-assets"></div>
                <h3>Generating Assets...</h3>
                <p>This may take 30-60 seconds as images are generated using DALL-E.</p>
                <p className="status-text secondary">
                  Assets are being generated. Please wait or refresh the page in a moment.
                </p>
              </div>
            ) : (!assets.status || assets.status === 'generating') ? (
              <div className="assets-loading">
                <div className="loading-spinner-assets"></div>
                <h3>Generating Assets...</h3>
                <p>This may take 30-60 seconds as images are generated using DALL-E.</p>
                <p className="status-text secondary">
                  Format: {assets.format || 'Unknown'} • Status: {assets.status || 'In Progress'}
                </p>
                {assets.status === 'generating' && (
                  <p className="status-text accent">
                    Assets are currently being generated. This may take a minute.
                  </p>
                )}
              </div>
            ) : assets.status === 'failed' ? (
              <div className="assets-error">
                <h3>❌ Asset Generation Failed</h3>
                {assets.error && (
                  <div className="error-details">
                    <p><strong>Error:</strong> {assets.error}</p>
                  </div>
                )}
                {assets.errors && Array.isArray(assets.errors) && assets.errors.length > 0 && (
                  <div className="error-list">
                    <h4>Detailed Errors:</h4>
                    <ul>
                      {assets.errors.map((err, idx) => (
                        <li key={idx}>
                          {err.slideNumber && `Slide ${err.slideNumber}: `}
                          {err.error || err}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="error-help">
                  <p><strong>Possible causes:</strong></p>
                  <ul>
                    <li>DALL-E API error or rate limiting</li>
                    <li>Invalid image generation prompt</li>
                    <li>OpenAI API key issues</li>
                    <li>Network connectivity problems</li>
                  </ul>
                  <p className="help-text">
                    Try creating a new campaign or check the server logs for more details.
                  </p>
                </div>
              </div>
            ) : assets.format === 'carousel' ? (
              <div className="carousel-assets">
                <h3>Generated Carousel Images</h3>
                
                {assets.error && (
                  <div className="asset-warning">
                    <p>⚠️ <strong>Warning:</strong> {assets.error}</p>
                  </div>
                )}
                
                {/* Filter out failed assets and use local state for carousel navigation */}
                {(() => {
                  const validAssets = assets.assets?.filter(asset => asset.url && !asset.error) || [];
                  // We need state for the carousel index, but we can't call useState inside a conditional block or a loop in a way that React dislikes if the tree changes.
                  // However, since this is an IIFE inside the render, we actually can't use hooks here properly if we were relying on React's rule of hooks. 
                  // But wait, I can't put `useState` here.
                  
                  // I must move the useState up to the component level, but `activeTab` switches, so I should probably make a sub-component or just lift the state.
                  // Since I'm editing the whole file, I will create a sub-component for the Carousel or lift the state.
                  // Let's create a sub-component `InstagramCarousel` inside this file for simplicity.
                  
                  return (
                    <>
                      {assets.metadata && (
                        <div className="asset-metadata">
                          {assets.status && (
                            <p><strong>Status:</strong> <span className={`status-indicator status-${assets.status}`}>{assets.status}</span></p>
                          )}
                          {assets.metadata.style && (
                            <p><strong>Style:</strong> {assets.metadata.style}</p>
                          )}
                          {assets.metadata.colorPalette && (
                            <p><strong>Color Palette:</strong> {assets.metadata.colorPalette}</p>
                          )}
                          <p><strong>Total Slides:</strong> {assets.metadata.totalSlides || assets.assets?.length || 0}</p>
                          <p><strong>Valid Assets:</strong> {validAssets.length}</p>
                          {assets.metadata.failedGenerations > 0 && (
                            <p className="text-error"><strong>Failed:</strong> {assets.metadata.failedGenerations} (hidden)</p>
                          )}
                        </div>
                      )}

                      {validAssets.length > 0 ? (
                        <InstagramCarousel assets={validAssets} />
                      ) : (
                        <p className="empty-text">No valid assets generated to display.</p>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : (
              <div className="assets-error">
                <h3>❌ Unknown Asset Format</h3>
                <p>Asset format "{assets.format}" is not supported. This hackathon only supports carousel ads.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'copy' && (
          <div className="copy">
            {!copy ? (
              <p className="empty-text padded">
                Copy data is not available for this campaign.
              </p>
            ) : (
              <>
                <div className="copy-section">
                  <h3>Caption Variants</h3>
                  <div className="copy-list">
                    {copy.captions && Array.isArray(copy.captions) && copy.captions.length > 0 ? (
                      copy.captions.map((captionItem, idx) => {
                        // Handle both object format {caption: "...", tone: "..."} and string format
                        const captionText = typeof captionItem === 'string' 
                          ? captionItem 
                          : (captionItem.caption || captionItem || 'N/A');
                        const captionId = typeof captionItem === 'object' && captionItem.id ? captionItem.id : idx + 1;
                        return (
                          <div key={captionId || idx} className="copy-item">
                            <span className="copy-number">#{captionId}</span>
                            <div style={{ flex: 1 }}>
                              <p>{captionText}</p>
                              {typeof captionItem === 'object' && captionItem.tone && (
                                <span className="caption-meta">Tone: {captionItem.tone} • Length: {captionItem.length || 'medium'}</span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="empty-text">No captions available</p>
                    )}
                  </div>
                </div>

                <div className="copy-section">
                  <h3>Call-to-Action (CTA) Options</h3>
                  <div className="cta-list">
                    {copy.ctas && Array.isArray(copy.ctas) && copy.ctas.length > 0 ? (
                      copy.ctas.map((ctaItem, idx) => {
                        // Handle both object format {cta: "...", urgency: "..."} and string format
                        const ctaText = typeof ctaItem === 'string' 
                          ? ctaItem 
                          : (ctaItem.cta || ctaItem || 'N/A');
                        const ctaId = typeof ctaItem === 'object' && ctaItem.id ? ctaItem.id : idx + 1;
                        return (
                          <div key={ctaId || idx} className="cta-item">
                            {ctaText}
                            {typeof ctaItem === 'object' && ctaItem.urgency && (
                              <span className="cta-meta"> ({ctaItem.urgency})</span>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <p className="empty-text">No CTAs available</p>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'media' && mediaBuying && (
          <div className="media-buying">
            <div className="media-section">
              <h3>Media Buying Results</h3>
              <div className="media-info">
                <div className="media-item">
                  <span className="media-label">Selected Service:</span>
                  <span className="media-value">{mediaBuying.selectedService || mediaBuying.serviceName || 'N/A'}</span>
                </div>
                <div className="media-item">
                  <span className="media-label">Final Price:</span>
                  <span className="media-value">${mediaBuying.finalPrice?.toLocaleString() || mediaBuying.quotedPrice?.toLocaleString() || 'N/A'}</span>
                </div>
                {mediaBuying.estimatedImpressions && (
                  <div className="media-item">
                    <span className="media-label">Estimated Impressions:</span>
                    <span className="media-value">{mediaBuying.estimatedImpressions?.toLocaleString() || 'N/A'}</span>
                  </div>
                )}
                <div className="media-item">
                  <span className="media-label">Status:</span>
                  <span className={`status-badge status-${mediaBuying.status || 'unknown'}`}>
                    {mediaBuying.status || 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'audit' && auditTrail && (
          <div className="audit-trail">
            <h3>Transaction Audit Trail</h3>
            {auditTrail.length > 0 ? (
              <div className="audit-list">
                {auditTrail.map((event, idx) => (
                  <div key={idx} className="audit-item">
                    <div className="audit-header">
                      <span className="audit-type">{event.type}</span>
                      <span className="audit-time">
                        {event.timestamp ? new Date(event.timestamp).toLocaleString() : 'N/A'}
                      </span>
                    </div>
                    {event.data && (
                      <div className="audit-data">
                        <pre>{JSON.stringify(event.data, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p>No audit trail available</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function InstagramCarousel({ assets }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!assets || assets.length === 0) return null;

  const currentAsset = assets[currentIndex];

  return (
    <div className="instagram-carousel-wrapper">
      <div className="carousel-main">
        <button 
          className="carousel-nav prev"
          onClick={() => setCurrentIndex(prev => prev > 0 ? prev - 1 : assets.length - 1)}
          disabled={assets.length <= 1}
        >
          ‹
        </button>

        <div className="instagram-card">
          <div className="instagram-header">
            <div className="user-info">
              <div className="avatar-circle">M</div>
              <span className="username">marky.ai</span>
            </div>
            <span className="slide-counter">{currentIndex + 1}/{assets.length}</span>
          </div>

          <div className="instagram-image-container">
            <img 
              src={currentAsset.url} 
              alt={`Slide ${currentAsset.slideNumber || currentIndex + 1}`} 
            />
          </div>

          <div className="instagram-footer">
            <div className="action-icons">
              <span className="icon">♡</span>
              <span className="icon">💬</span>
              <span className="icon">➤</span>
            </div>
            <div className="likes-count">8,492 likes</div>
            <div className="caption-section">
              <p>
                <span className="username">marky.ai</span> {currentAsset.description}
              </p>
            </div>
            <a href={currentAsset.url} target="_blank" rel="noopener noreferrer" className="view-full-link-ig">
              View full size image
            </a>
          </div>
        </div>

        <button 
          className="carousel-nav next"
          onClick={() => setCurrentIndex(prev => prev < assets.length - 1 ? prev + 1 : 0)}
          disabled={assets.length <= 1}
        >
          ›
        </button>
      </div>
      
      <div className="carousel-dots">
        {assets.map((_, idx) => (
          <button
            key={idx}
            className={`dot ${idx === currentIndex ? 'active' : ''}`}
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
