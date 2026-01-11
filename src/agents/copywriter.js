import OpenAI from 'openai';
import { getCampaign, addAgentMessage } from '../models/Campaign.js';
import { getCreative } from '../models/Creative.js';
import { createCopy } from '../models/Copy.js';
import { getDatabase } from '../db/mongo.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Copywriting Agent
 * Reads campaign brief and selected creative from MongoDB, writes captions and CTAs, writes to MongoDB
 */
export async function runCopywriterAgent(campaignId) {
  console.log(`\n[Copywriter Agent] Starting for campaign: ${campaignId}`);

  const db = await getDatabase();
  
  // Read from MongoDB
  const campaign = await getCampaign(db, campaignId);
  const creative = await getCreative(db, campaignId);
  
  if (!campaign || !campaign.campaignBrief) {
    throw new Error(`Campaign brief not found for ${campaignId}`);
  }
  if (!creative || !creative.selectedConcept) {
    throw new Error(`Selected creative not found for ${campaignId}`);
  }

  const selectedConceptData = creative.concepts.find(c => c.id === creative.selectedConcept);

  await addAgentMessage(db, campaignId, 'Senior Copywriter', 'Love that concept! I\'m going to write some high-converting copy to match that visual energy...');

  const prompt = `You are a Senior Direct Response Copywriter.
Your goal is to write copy that converts. You use psychological triggers (scarcity, urgency, social proof) without sounding spammy.

Campaign Context:
- Target Audience: ${campaign.campaignBrief.targetAudience}
- Key Messaging: ${campaign.campaignBrief.keyMessaging}
- Campaign Angle: ${campaign.campaignBrief.campaignAngle}

Selected Creative:
- Concept: ${selectedConceptData.concept}

Generate:
1. Three caption variants (Short/Punchy, Storytelling, Benefit-Driven).
2. Three CTA variants tailored to the goal "${campaign.brandInput.goal}".

Respond with JSON ONLY in this exact format:
{
  "variants": [
    {
      "caption": "Copy text...",
      "cta": "Click Here",
      "tone": "conversational",
      "length": "short",
      "urgency": "standard"
    }
  ]
}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an expert copywriter. Always respond with valid JSON only.'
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
    throw new Error(`Failed to parse copywriter response as JSON: ${responseText}`);
  }

  // Write copy to MongoDB
  await createCopy(db, campaignId, result.variants);

  await addAgentMessage(db, campaignId, 'Senior Copywriter', `Boom! Drafted ${result.variants.length} copy variants. The "punchy" one is my favorite.`);

  console.log(`[Copywriter Agent] ✓ Written to MongoDB`);
  return result;
}
