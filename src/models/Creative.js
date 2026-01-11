/**
 * Creative model - stores creative concepts from Creative Agent
 */
export async function createCreative(db, campaignId, concepts) {
  const creative = {
    campaignId,
    concepts: concepts.map((concept, idx) => ({
      id: idx + 1,
      concept: concept.concept,
      format: 'carousel', // Hackathon: carousel only
      rationale: concept.rationale
    })),
    selectedConcept: null, // Will be set by agent after selection
    selectionRationale: null,
    createdAt: new Date()
  };

  const result = await db.collection('creatives').insertOne(creative);
  return { ...creative, _id: result.insertedId };
}

/**
 * Update creative with selected concept
 */
export async function updateSelectedCreative(db, campaignId, selectedConceptId, rationale) {
  // Verify the creative document exists first
  const existingCreative = await db.collection('creatives').findOne({ campaignId });
  if (!existingCreative) {
    throw new Error(`Creative document not found for campaign ${campaignId}. Cannot update selected concept.`);
  }

  // Verify the selectedConceptId exists in the concepts array
  const conceptExists = existingCreative.concepts && existingCreative.concepts.some(c => c.id === selectedConceptId);
  if (!conceptExists) {
    const availableIds = existingCreative.concepts ? existingCreative.concepts.map(c => c.id).join(', ') : 'none';
    throw new Error(`Selected concept ID ${selectedConceptId} not found in concepts. Available IDs: ${availableIds}`);
  }

  // Update the selected concept
  const updateResult = await db.collection('creatives').updateOne(
    { campaignId },
    {
      $set: {
        selectedConcept: selectedConceptId,
        selectionRationale: rationale || 'Selected by Creative Agent',
        selectedAt: new Date()
      }
    }
  );

  if (updateResult.matchedCount === 0) {
    throw new Error(`No creative document matched for campaign ${campaignId}. Update failed.`);
  }

  if (updateResult.modifiedCount === 0) {
    console.warn(`[Creative Model] Warning: Update matched but didn't modify document for campaign ${campaignId}. Selected concept may already be set.`);
  }

  // Update campaign status
  await db.collection('campaigns').updateOne(
    { campaignId },
    { $set: { status: 'creative_ready' } }
  );

  return updateResult;
}

/**
 * Update creative with asset generation status
 */
export async function updateCreativeWithAssets(db, campaignId, assetsGenerated) {
  await db.collection('creatives').updateOne(
    { campaignId },
    {
      $set: {
        assetsGenerated: assetsGenerated,
        assetsGeneratedAt: new Date()
      }
    }
  );
}

/**
 * Get creative by campaign ID
 */
export async function getCreative(db, campaignId) {
  return await db.collection('creatives').findOne({ campaignId });
}
