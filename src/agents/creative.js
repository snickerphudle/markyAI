import OpenAI from 'openai';
import { getCampaign, addAgentMessage } from '../models/Campaign.js';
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
  
  // Read campaign brief from MongoDB
  const campaign = await getCampaign(db, campaignId);
  if (!campaign || !campaign.campaignBrief) {
    throw new Error(`Campaign brief not found for ${campaignId}`);
  }

  const { brandInput, campaignBrief, userAnswer } = campaign;

  await addAgentMessage(db, campaignId, 'Creative Director', `Thanks Strategist! I'm reviewing the brief and the user's input: "${userAnswer || 'N/A'}". Time to brainstorm some visual hooks...`);

  // Prepare summarized context
  const prompt = `You are an Award-Winning Creative Director.
Your goal is to translate a strategic brief into scroll-stopping visual concepts.

Campaign Context (from Strategist):
- Target Audience: ${campaignBrief.targetAudience}
- Positioning: ${campaignBrief.positioning}
- Campaign Angle: ${campaignBrief.campaignAngle}
- Key Messaging: ${campaignBrief.keyMessaging}
- Client Feedback/Clarification: ${userAnswer || 'None'}

Product: ${brandInput.productDescription}
Goal: ${brandInput.goal}

Task:
1. Generate 3 distinct Instagram Carousel concepts. Each must differ significantly in visual style and narrative approach.
2. Ensure the "hook" (first slide) is visually arresting.
3. Select the single best concept that aligns with the campaign angle and client feedback.

Respond with JSON ONLY in this exact format:
{
  "concepts": [
    {
      "concept": "Detailed visual description of the carousel flow (Slide 1, Slide 2, etc.)...",
      "rationale": "Why this visual approach works for this audience..."
    }
  ],
  "selectedConceptId": 1,
  "selectionRationale": "Detailed reason why this concept wins..."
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

  // Ensure all concepts are set to carousel format
  result.concepts = result.concepts.map(concept => ({
    ...concept,
    format: 'carousel'
  }));

  // Assign IDs if missing
  result.concepts.forEach((c, idx) => {
    if (!c.id) c.id = idx + 1;
  });

  // Validate selectedConceptId
  const selectedId = Number(result.selectedConceptId) || 1;

  // Write concepts to MongoDB
  await createCreative(db, campaignId, result.concepts);

  // Update with selected concept
  await updateSelectedCreative(db, campaignId, selectedId, result.selectionRationale || 'Selected by Creative Agent');
  
  await addAgentMessage(db, campaignId, 'Creative Director', `I've sketched out ${result.concepts.length} concepts. I'm selecting Concept #${selectedId} because it perfectly captures the campaign angle.`);

  console.log(`[Creative Agent] ✓ Concepts generated and selected`);
  return {
    ...result,
    selectedConceptId: selectedId
  };
}
