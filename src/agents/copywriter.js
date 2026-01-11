import OpenAI from 'openai';
import { getCampaign } from '../models/Campaign.js';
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
  
  // Read from MongoDB (both campaign and creative)
  const campaign = await getCampaign(db, campaignId);
  const creative = await getCreative(db, campaignId);
  
  if (!campaign || !campaign.campaignBrief) {
    throw new Error(`Campaign brief not found for ${campaignId}`);
  }
  if (!creative || !creative.selectedConcept) {
    throw new Error(`Selected creative not found for ${campaignId}`);
  }

  const selectedConceptData = creative.concepts.find(c => c.id === creative.selectedConcept);

  // Summarized context from MongoDB
  const prompt = `You are a Copywriting Agent. Write engaging captions and CTAs for a social media campaign.

Campaign Context:
- Target Audience: ${campaign.campaignBrief.targetAudience}
- Key Messaging: ${campaign.campaignBrief.keyMessaging}
- Campaign Angle: ${campaign.campaignBrief.campaignAngle}

Selected Creative Concept:
- Format: ${selectedConceptData.format}
- Concept: ${selectedConceptData.concept}
- Rationale: ${selectedConceptData.rationale}

Product: ${campaign.brandInput.productDescription}
Goal: ${campaign.brandInput.goal}

Generate:
1. Three caption variants (short, medium, long - social media appropriate)
2. Three CTA variants with different urgency levels

Respond with JSON ONLY in this exact format:
{
  "variants": [
    {
      "caption": "First caption variant...",
      "cta": "First CTA variant...",
      "tone": "conversational",
      "length": "short",
      "urgency": "standard"
    },
    {
      "caption": "Second caption variant...",
      "cta": "Second CTA variant...",
      "tone": "engaging",
      "length": "medium",
      "urgency": "high"
    },
    {
      "caption": "Third caption variant...",
      "cta": "Third CTA variant...",
      "tone": "conversational",
      "length": "medium",
      "urgency": "standard"
    }
  ]
}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an expert copywriter specializing in social media. Always respond with valid JSON only.'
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

  console.log(`[Copywriter Agent] ✓ ${result.variants.length} caption/CTA variants written to MongoDB`);
  return result;
}
