/**
 * Asset model - stores generated visual assets (carousel images) for campaigns
 * Hackathon: Carousel only
 */
export async function createAsset(db, campaignId, assetData) {
  const asset = {
    campaignId,
    format: 'carousel', // Hackathon: carousel only
    conceptId: assetData.conceptId,
    assets: assetData.assets, // Array of image URLs
    metadata: assetData.metadata || {},
    status: assetData.status || 'completed', // 'pending', 'generating', 'completed', 'failed'
    error: assetData.error || null,
    errors: assetData.errors || [], // Array of individual errors
    generatedAt: new Date()
  };

  const result = await db.collection('assets').insertOne(asset);
  return { ...asset, _id: result.insertedId };
}

/**
 * Create asset with pending status (before generation starts)
 */
export async function createPendingAsset(db, campaignId, format, conceptId) {
  const asset = {
    campaignId,
    format: 'carousel', // Hackathon: carousel only
    conceptId,
    assets: [],
    metadata: {},
    status: 'generating',
    error: null,
    errors: [],
    generatedAt: new Date()
  };

  const result = await db.collection('assets').insertOne(asset);
  return { ...asset, _id: result.insertedId };
}

/**
 * Get assets by campaign ID
 */
export async function getAsset(db, campaignId) {
  return await db.collection('assets').findOne({ campaignId });
}

/**
 * Update asset with additional data
 */
export async function updateAsset(db, campaignId, updates) {
  await db.collection('assets').updateOne(
    { campaignId },
    {
      $set: {
        ...updates,
        updatedAt: new Date()
      }
    }
  );
}

/**
 * Mark asset as failed with error
 */
export async function markAssetAsFailed(db, campaignId, error, errors = []) {
  await db.collection('assets').updateOne(
    { campaignId },
    {
      $set: {
        status: 'failed',
        error: error,
        errors: errors,
        updatedAt: new Date()
      }
    }
  );
}
