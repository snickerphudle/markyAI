import OpenAI from 'openai';
import { getCampaign } from '../models/Campaign.js';
import { createCreative, updateSelectedCreative, getCreative } from '../models/Creative.js';
import { getDatabase } from '../db/mongo.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Creative Agent
 * Reads campaign brief from MongoDB, generates creative concepts, selects best, writes to MongoDB
 */
export async function runCreativeAgent(campaignId) {
  console.log(`\n[Creative Agent] Starting for campaign: ${campaignId}`);

  const db = await getDatabase();
  
  // Read campaign brief from MongoDB (not direct context passing)
  const campaign = await getCampaign(db, campaignId);
  if (!campaign || !campaign.campaignBrief) {
    throw new Error(`Campaign brief not found for ${campaignId}`);
  }

  const { brandInput, campaignBrief } = campaign;

  // Prepare summarized context
  const prompt = `You are a Creative Agent. Generate 3 carousel ad concepts for a marketing campaign.

Campaign Context (from Strategist):
- Target Audience: ${campaignBrief.targetAudience}
- Positioning: ${campaignBrief.positioning}
- Campaign Angle: ${campaignBrief.campaignAngle}
- Key Messaging: ${campaignBrief.keyMessaging}

Product: ${brandInput.productDescription}
Goal: ${brandInput.goal}

Generate 3 carousel creative concepts. Each should be:
- A clear, visual concept description for an Instagram/Facebook carousel ad (e.g., "Carousel showing before/after transformation", "Carousel highlighting key product features", "Carousel telling the brand story")
- A brief rationale (1 sentence) for why this carousel concept works for the target audience and goal

Then select the BEST carousel concept and explain why it's most likely to achieve the goal.

Respond with JSON ONLY in this exact format:
{
  "concepts": [
    {
      "concept": "Detailed description of carousel concept 1...",
      "rationale": "Why this works..."
    },
    {
      "concept": "Detailed description of carousel concept 2...",
      "rationale": "Why this works..."
    },
    {
      "concept": "Detailed description of carousel concept 3...",
      "rationale": "Why this works..."
    }
  ],
  "selectedConceptId": 1,
  "selectionRationale": "Why concept 1 is best for achieving the goal..."
}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are a creative director. Always respond with valid JSON only.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.8
  });

  const responseText = completion.choices[0].message.content.trim();
  
  let result;
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    result = JSON.parse(jsonMatch ? jsonMatch[0] : responseText);
  } catch (e) {
    throw new Error(`Failed to parse creative response as JSON: ${responseText}`);
  }

  // Validate result structure
  if (!result.concepts || !Array.isArray(result.concepts) || result.concepts.length === 0) {
    throw new Error(`Invalid creative response: no concepts generated`);
  }

  if (result.concepts.length < 3) {
    console.warn(`[Creative Agent] Warning: Only ${result.concepts.length} concepts generated (expected 3)`);
  }

  // Ensure all concepts are set to carousel format (for hackathon - carousel only)
  result.concepts = result.concepts.map(concept => ({
    ...concept,
    format: 'carousel'
  }));

  // Validate selectedConceptId
  if (!result.selectedConceptId || (typeof result.selectedConceptId !== 'number' && typeof result.selectedConceptId !== 'string')) {
    console.warn(`[Creative Agent] Warning: Invalid selectedConceptId: ${result.selectedConceptId}, defaulting to concept 1`);
    result.selectedConceptId = 1;
  }

  // Ensure selectedConceptId is within valid range (1 to number of concepts)
  const selectedId = Number(result.selectedConceptId);
  if (selectedId < 1 || selectedId > result.concepts.length) {
    console.warn(`[Creative Agent] Warning: selectedConceptId ${selectedId} out of range (1-${result.concepts.length}), defaulting to concept 1`);
    result.selectedConceptId = 1;
  }

  // Write concepts to MongoDB
  const createdCreative = await createCreative(db, campaignId, result.concepts);
  console.log(`[Creative Agent] Created ${result.concepts.length} concepts with IDs:`, createdCreative.concepts.map(c => c.id));

  // Update with selected concept (using the validated ID)
  const validSelectedId = Number(result.selectedConceptId);
  try {
    await updateSelectedCreative(db, campaignId, validSelectedId, result.selectionRationale || 'Selected by Creative Agent');
    
    // Verify the update was successful
    const updatedCreative = await getCreative(db, campaignId);
    if (!updatedCreative) {
      throw new Error(`Failed to retrieve updated creative document for ${campaignId}`);
    }
    
    if (updatedCreative.selectedConcept !== validSelectedId) {
      console.error(`[Creative Agent] Error: Failed to set selectedConcept. Expected: ${validSelectedId}, Got: ${updatedCreative.selectedConcept}`);
      console.error(`[Creative Agent] Full creative document:`, JSON.stringify(updatedCreative, null, 2));
      throw new Error(`Selected concept verification failed. Expected ID ${validSelectedId} but got ${updatedCreative.selectedConcept}`);
    }
    
    console.log(`[Creative Agent] ✓ ${result.concepts.length} concepts generated, concept ${validSelectedId} selected and verified in MongoDB`);
  } catch (updateError) {
    console.error(`[Creative Agent] Error updating selected concept:`, updateError.message);
    console.error(`[Creative Agent] Stack trace:`, updateError.stack);
    throw new Error(`Failed to update selected creative concept: ${updateError.message}`);
  }

  return {
    ...result,
    selectedConceptId: validSelectedId
  };
}
