import OpenAI from 'openai';
import { getCampaign, updateCampaignBrief, addAgentMessage } from '../models/Campaign.js';
import { getDatabase } from '../db/mongo.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Campaign Strategist Agent
 * Reads brand context from MongoDB, generates campaign brief, writes back to MongoDB
 */
export async function runStrategistAgent(campaignId) {
  console.log(`\n[Strategist Agent] Starting for campaign: ${campaignId}`);

  const db = await getDatabase();
  
  // Read brand input from MongoDB
  const campaign = await getCampaign(db, campaignId);
  if (!campaign) {
    throw new Error(`Campaign ${campaignId} not found`);
  }

  const { brandInput } = campaign;

  await addAgentMessage(db, campaignId, 'Strategist', 'I\'m digging into the brand details now. This product has a lot of potential...');

  // Prepare context for LLM (summarized input)
  const prompt = `You are a World-Class Marketing Strategist (Top 1% CMO level). 
Your goal is to analyze the brand context and create a highly strategic, high-converting campaign brief.
You use frameworks like Jobs-To-Be-Done, AIDA, and behavioral psychology triggers.

Brand Context:
- Product: ${brandInput.productDescription}
- Website/Info: ${brandInput.brandWebsite || 'Not provided'}
- Budget: $${brandInput.budget}
- Goal: ${brandInput.goal}

Task:
1. Analyze the target audience deeply (psychographics, not just demographics).
2. Determine the most effective positioning angle.
3. Formulate key messaging that hits pain points.
4. Define success metrics.
5. IMPORTANT: Identify ONE critical missing piece of information or constraint that would significantly improve the campaign strategy if clarified by the client. Formulate this as a specific question.

Respond ONLY with a JSON object in this exact format:
{
  "targetAudience": "Detailed persona including psychographics...",
  "positioning": "Strategic positioning statement...",
  "campaignAngle": "The unique hook/angle...",
  "keyMessaging": "Core value prop and supporting points...",
  "successMetrics": "KPIs aligned with the goal...",
  "clarifyingQuestion": "One specific question to the user to refine the strategy..."
}

IMPORTANT: Ensure all values are strings. Do not use nested JSON objects for the fields. If you have lists, format them as bullet points within the string.`;

  await addAgentMessage(db, campaignId, 'Strategist', 'I\'m analyzing the target audience and identifying the strongest positioning angles...');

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
  
  // Parse JSON response
  let brief;
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    brief = JSON.parse(jsonMatch ? jsonMatch[0] : responseText);
  } catch (e) {
    throw new Error(`Failed to parse strategist response as JSON: ${responseText}`);
  }

  const question = brief.clarifyingQuestion;
  // Remove question from brief object stored in DB to keep schema clean, or keep it. 
  // We handle it separately in updateCampaignBrief.
  delete brief.clarifyingQuestion; 

  // Write brief back to MongoDB
  await updateCampaignBrief(db, campaignId, brief, question);
  
  await addAgentMessage(db, campaignId, 'Strategist', `Strategy drafted! I've found a great approach, but I have one quick question for the client to really nail this: "${question}"`);

  console.log(`[Strategist Agent] ✓ Campaign brief written to MongoDB`);
  return { ...brief, clarifyingQuestion: question };
}
