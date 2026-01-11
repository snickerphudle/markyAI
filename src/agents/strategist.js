import OpenAI from 'openai';
import { getCampaign, updateCampaignBrief } from '../models/Campaign.js';
import { getDatabase } from '../db/mongo.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Campaign Strategist Agent
 * Reads brand context from MongoDB, generates campaign brief, writes back to MongoDB
 */
export async function runStrategistAgent(campaignId) {
  console.log(`\n[Strategist Agent] Starting for campaign: ${campaignId}`);

  const db = await getDatabase();
  
  // Read brand input from MongoDB (simulating token limits - only reading what we need)
  const campaign = await getCampaign(db, campaignId);
  if (!campaign) {
    throw new Error(`Campaign ${campaignId} not found`);
  }

  const { brandInput } = campaign;
  
  // Prepare context for LLM (summarized input)
  const prompt = `You are a Campaign Strategist Agent. Analyze the brand context and create a concise campaign brief.

Brand Context:
- Product: ${brandInput.productDescription}
- Website/Info: ${brandInput.brandWebsite || 'Not provided'}
- Budget: $${brandInput.budget}
- Goal: ${brandInput.goal}

Generate a campaign brief with these sections (be concise, max 2-3 sentences each):
1. Target Audience: Who are we targeting?
2. Positioning: How should we position this product?
3. Campaign Angle: What's the unique angle for this campaign?
4. Key Messaging: What are the core messages?
5. Success Metrics: How will we measure success given the goal "${brandInput.goal}"?

Respond ONLY with a JSON object in this exact format:
{
  "targetAudience": "...",
  "positioning": "...",
  "campaignAngle": "...",
  "keyMessaging": "...",
  "successMetrics": "..."
}`;

  // Call LLM
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an expert marketing strategist. Always respond with valid JSON only.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.7
  });

  const responseText = completion.choices[0].message.content.trim();
  
  // Parse JSON response (handle markdown code blocks if present)
  let brief;
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    brief = JSON.parse(jsonMatch ? jsonMatch[0] : responseText);
  } catch (e) {
    throw new Error(`Failed to parse strategist response as JSON: ${responseText}`);
  }

  // Write brief back to MongoDB (this is how agents communicate)
  await updateCampaignBrief(db, campaignId, brief);

  console.log(`[Strategist Agent] ✓ Campaign brief written to MongoDB`);
  return brief;
}
