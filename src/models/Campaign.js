/**
 * Campaign model - stores brand input and strategist output
 * This is the main campaign document that flows through the system
 */
export const CampaignSchema = {
  // Input from brand
  brandInput: {
    productDescription: String,
    brandWebsite: String,
    budget: Number,
    goal: String, // 'awareness', 'CTR', 'conversions', etc.
    createdAt: Date
  },

  // Output from Campaign Strategist Agent
  campaignBrief: {
    targetAudience: String,
    positioning: String,
    campaignAngle: String,
    keyMessaging: String,
    successMetrics: String,
    completedAt: Date
  },

  // Metadata
  status: String, // 'pending', 'brief_ready', 'creative_ready', 'copy_ready', 'media_ready', 'completed'
  campaignId: String // Unique identifier
};

/**
 * Create a new campaign document
 */
export async function createCampaign(db, brandInput) {
  const campaignId = `campaign_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const campaign = {
    campaignId,
    brandInput: {
      ...brandInput,
      createdAt: new Date()
    },
    status: 'pending',
    createdAt: new Date()
  };

  const result = await db.collection('campaigns').insertOne(campaign);
  return { ...campaign, _id: result.insertedId };
}

/**
 * Update campaign brief (from Strategist Agent)
 */
export async function updateCampaignBrief(db, campaignId, brief) {
  await db.collection('campaigns').updateOne(
    { campaignId },
    {
      $set: {
        campaignBrief: {
          ...brief,
          completedAt: new Date()
        },
        status: 'brief_ready'
      }
    }
  );
}

/**
 * Get campaign by ID
 */
export async function getCampaign(db, campaignId) {
  return await db.collection('campaigns').findOne({ campaignId });
}

/**
 * Get all campaigns
 */
export async function getAllCampaigns(db) {
  return await db.collection('campaigns')
    .find({})
    .sort({ 'brandInput.createdAt': -1 })
    .toArray();
}

/**
 * Delete a campaign and all associated data
 */
export async function deleteCampaign(db, campaignId) {
  const deletions = [
    db.collection('campaigns').deleteOne({ campaignId }),
    db.collection('creatives').deleteOne({ campaignId }),
    db.collection('assets').deleteOne({ campaignId }),
    db.collection('copies').deleteOne({ campaignId }),
    db.collection('transactions').deleteMany({ campaignId }),
    db.collection('transaction_summaries').deleteOne({ campaignId })
  ];

  await Promise.all(deletions);
  return { success: true, campaignId };
}
