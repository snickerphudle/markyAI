/**
 * Copy model - stores captions and CTAs from Copywriting Agent
 */
export async function createCopy(db, campaignId, copyVariants) {
  const copy = {
    campaignId,
    captions: copyVariants.map((variant, idx) => ({
      id: idx + 1,
      caption: variant.caption,
      tone: variant.tone || 'conversational',
      length: variant.length || 'medium'
    })),
    ctas: copyVariants.map((variant, idx) => ({
      id: idx + 1,
      cta: variant.cta,
      urgency: variant.urgency || 'standard'
    })),
    createdAt: new Date()
  };

  const result = await db.collection('copies').insertOne(copy);

  // Update campaign status
  await db.collection('campaigns').updateOne(
    { campaignId },
    { $set: { status: 'copy_ready' } }
  );

  return { ...copy, _id: result.insertedId };
}

/**
 * Get copy by campaign ID
 */
export async function getCopy(db, campaignId) {
  return await db.collection('copies').findOne({ campaignId });
}
