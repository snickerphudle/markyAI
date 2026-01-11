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
  
  // Interaction (NEW)
  strategistQuestion: String,
  userAnswer: String,

  // Agent Chat Logs (NEW)
  messages: [{
    sender: String, // 'Strategist', 'Creative', etc.
    content: String,
    timestamp: Date
  }],

  // Metadata
  status: String, // 'pending', 'waiting_for_input', 'brief_ready', 'creative_ready', 'copy_ready', 'media_ready', 'completed'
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
    messages: [], // Initialize empty messages array
    status: 'pending',
    createdAt: new Date()
  };

  const result = await db.collection('campaigns').insertOne(campaign);
  return { ...campaign, _id: result.insertedId };
}

/**
 * Add a message to the campaign chat log
 */
export async function addAgentMessage(db, campaignId, sender, content) {
  await db.collection('campaigns').updateOne(
    { campaignId },
    {
      $push: {
        messages: {
          sender,
          content,
          timestamp: new Date()
        }
      }
    }
  );
}

/**
 * Update campaign brief (from Strategist Agent)
 */
export async function updateCampaignBrief(db, campaignId, brief, question = null) {
  const updates = {
    campaignBrief: {
      ...brief,
      completedAt: new Date()
    },
    status: question ? 'waiting_for_input' : 'brief_ready'
  };
  
  if (question) {
    updates.strategistQuestion = question;
  }

  await db.collection('campaigns').updateOne(
    { campaignId },
    { $set: updates }
  );
}

/**
 * Update campaign with user answer and resume status
 */
export async function submitUserAnswer(db, campaignId, answer) {
  await db.collection('campaigns').updateOne(
    { campaignId },
    {
      $set: {
        userAnswer: answer,
        status: 'brief_ready' // Resume flow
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
