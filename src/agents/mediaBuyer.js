import OpenAI from 'openai';
import { getCampaign } from '../models/Campaign.js';
import { 
  logTransactionEvent, 
  createTransactionSummary,
  getTransactionHistory 
} from '../models/Transaction.js';
import { getDatabase } from '../db/mongo.js';
import { 
  discoverMediaServices, 
  getQuote, 
  negotiatePrice, 
  processPayment 
} from '../services/marketplace.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Media Buyer / Budget Agent
 * Implements x402-style flow: discover → quote → negotiate → purchase → log
 * All decisions logged to MongoDB audit trail
 */
export async function runMediaBuyerAgent(campaignId) {
  console.log(`\n[Media Buyer Agent] Starting for campaign: ${campaignId}`);

  const db = await getDatabase();
  
  // Read campaign context from MongoDB
  const campaign = await getCampaign(db, campaignId);
  if (!campaign || !campaign.campaignBrief) {
    throw new Error(`Campaign not ready for media buying: ${campaignId}`);
  }

  const budget = campaign.brandInput.budget;
  const goal = campaign.brandInput.goal;

  // STEP 1: DISCOVER available services
  console.log('[Media Buyer] Discovering available media services...');
  const services = discoverMediaServices();
  await logTransactionEvent(db, campaignId, {
    type: 'discover',
    data: { services: services.map(s => ({ id: s.id, name: s.name, basePricePer1000: s.basePricePer1000 })) }
  });

  // STEP 2: AI Agent decides which service to use based on campaign goal
  const prompt = `You are a Media Buyer Agent. Choose the best media service for this campaign.

Available Services:
${services.map(s => `- ${s.name} (ID: ${s.id}): $${s.basePricePer1000}/CPM, Min: $${s.minSpend}, Quality: ${s.targetingQuality}`).join('\n')}

Campaign Context:
- Goal: ${goal}
- Budget: $${budget}
- Target Audience: ${campaign.campaignBrief.targetAudience}
- Campaign Angle: ${campaign.campaignBrief.campaignAngle}

Which service ID should we use? Also determine targeting requirements: 'standard', 'high', or 'premium'.

Respond with JSON ONLY:
{
  "selectedServiceId": "service_1",
  "targetingRequirements": "high",
  "rationale": "Why this service is best for the goal..."
}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an expert media buyer. Always respond with valid JSON only.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.3
  });

  const responseText = completion.choices[0].message.content.trim();
  let decision;
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    decision = JSON.parse(jsonMatch ? jsonMatch[0] : responseText);
  } catch (e) {
    throw new Error(`Failed to parse media buyer decision: ${responseText}`);
  }

  console.log(`[Media Buyer] Selected service: ${decision.selectedServiceId} (${decision.rationale})`);

  // STEP 3: GET QUOTE
  console.log('[Media Buyer] Requesting quote from marketplace...');
  const quote = getQuote(decision.selectedServiceId, budget, decision.targetingRequirements);
  
  await logTransactionEvent(db, campaignId, {
    type: 'quote_received',
    data: { quote, decision }
  });

  if (!quote.negotiable || quote.error) {
    const summary = {
      success: false,
      error: quote.error || 'Quote not negotiable',
      selectedService: decision.selectedServiceId,
      rationale: decision.rationale
    };
    await createTransactionSummary(db, campaignId, summary);
    return summary;
  }

  console.log(`[Media Buyer] Quote received: $${quote.quotedPrice} (original budget: $${budget})`);

  // STEP 4: NEGOTIATE (x402-style)
  // Agent decides whether to negotiate based on quote vs budget
  if (quote.quotedPrice > budget) {
    console.log('[Media Buyer] Quote exceeds budget. Attempting negotiation...');
    
    // Simple negotiation: try 10% discount from quote
    const counterOffer = Math.round(quote.quotedPrice * 0.9);
    
    const negotiationResult = negotiatePrice(
      decision.selectedServiceId,
      quote,
      counterOffer
    );

    await logTransactionEvent(db, campaignId, {
      type: 'negotiate',
      data: {
        originalQuote: quote.quotedPrice,
        counterOffer,
        result: negotiationResult
      }
    });

    if (negotiationResult.accepted) {
      console.log(`[Media Buyer] ✓ Negotiation successful: $${negotiationResult.finalPrice}`);
      quote.quotedPrice = negotiationResult.finalPrice;
      quote.finalImpressions = negotiationResult.finalImpressions;
    } else {
      console.log(`[Media Buyer] Negotiation resulted in counter-offer: $${negotiationResult.counterOffer}`);
      // Agent decision: accept counter or reject?
      // For MVP: accept if within budget, otherwise reject
      if (negotiationResult.counterOffer <= budget * 1.1) {
        quote.quotedPrice = negotiationResult.counterOffer;
        quote.finalImpressions = negotiationResult.finalImpressions;
      } else {
        const summary = {
          success: false,
          error: 'Negotiation failed: final price exceeds acceptable threshold',
          quote: negotiationResult.counterOffer,
          budget
        };
        await createTransactionSummary(db, campaignId, summary);
        return summary;
      }
    }
  }

  // STEP 5: PURCHASE ATTEMPT
  console.log(`[Media Buyer] Attempting purchase: $${quote.quotedPrice}...`);
  await logTransactionEvent(db, campaignId, {
    type: 'purchase_attempt',
    data: { amount: quote.quotedPrice, serviceId: decision.selectedServiceId }
  });

  // STEP 6: PROCESS PAYMENT (with retry logic on failure)
  const paymentResult = processPayment(campaignId, quote.quotedPrice);
  
  await logTransactionEvent(db, campaignId, {
    type: 'payment_result',
    data: paymentResult
  });

  if (!paymentResult.success && paymentResult.retryPossible) {
    console.log('[Media Buyer] Payment failed. Retrying once...');
    // Retry once
    const retryResult = processPayment(campaignId, quote.quotedPrice);
    
    await logTransactionEvent(db, campaignId, {
      type: 'payment_retry',
      data: retryResult
    });

    if (retryResult.success) {
      paymentResult.success = true;
      paymentResult.transactionId = retryResult.transactionId;
    }
  }

  // STEP 7: CREATE FINAL SUMMARY
  const summary = {
    success: paymentResult.success,
    serviceId: decision.selectedServiceId,
    serviceName: quote.serviceName,
    selectedRationale: decision.rationale,
    originalBudget: budget,
    finalPrice: quote.quotedPrice,
    estimatedImpressions: quote.finalImpressions || quote.estimatedImpressions,
    transactionId: paymentResult.success ? paymentResult.transactionId : null,
    paymentError: paymentResult.success ? null : paymentResult.error,
    timestamp: new Date()
  };

  await createTransactionSummary(db, campaignId, summary);

  // Get full audit trail
  const auditTrail = await getTransactionHistory(db, campaignId);

  console.log(`[Media Buyer Agent] ✓ Transaction ${paymentResult.success ? 'completed' : 'failed'}. Audit trail: ${auditTrail.length} events logged`);

  return {
    summary,
    auditTrail
  };
}
