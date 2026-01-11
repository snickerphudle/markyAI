import OpenAI from 'openai';
import { getCampaign } from '../models/Campaign.js';
import { getCreative, updateSelectedCreative } from '../models/Creative.js';
import { createPendingAsset, createAsset, markAssetAsFailed, updateAsset } from '../models/Asset.js';
import { addAgentMessage } from '../models/Campaign.js';
import { getDatabase } from '../db/mongo.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Asset Generator Agent
 * Generates carousel ad images using DALL-E based on selected creative concept
 * Hackathon: Carousel only
 */
export async function runAssetGeneratorAgent(campaignId) {
  console.log(`\n[Asset Generator Agent] Starting for campaign: ${campaignId}`);

  const db = await getDatabase();
  
  try {
    // Read campaign brief and selected creative from MongoDB
    const campaign = await getCampaign(db, campaignId);
    const creative = await getCreative(db, campaignId);
    
    if (!campaign || !campaign.campaignBrief) {
      const error = `Campaign brief not found for ${campaignId}`;
      await markAssetAsFailed(db, campaignId, error);
      throw new Error(error);
    }
    if (!creative) {
      const error = `Creative document not found for ${campaignId}. Creative agent may not have completed.`;
      console.error(`[Asset Generator] ${error}`);
      console.error(`[Asset Generator] Creative document:`, creative);
      await markAssetAsFailed(db, campaignId, error, [{ type: 'missing_creative', error: error }]);
      throw new Error(error);
    }

    if (!creative.selectedConcept) {
      // Fallback: If no selection was made, use the first concept
      if (creative.concepts && creative.concepts.length > 0) {
        console.warn(`[Asset Generator] Warning: No selected concept found for ${campaignId}, using first concept as fallback`);
        const fallbackId = creative.concepts[0].id;
        
        try {
          // Try to update the creative with a fallback selection
          await updateSelectedCreative(db, campaignId, fallbackId, 'Fallback: First concept selected due to missing selection');
          
          // Re-fetch to get updated creative
          const updatedCreative = await getCreative(db, campaignId);
          if (updatedCreative && updatedCreative.selectedConcept === fallbackId) {
            creative.selectedConcept = fallbackId;
            console.log(`[Asset Generator] ✓ Fallback: Selected concept ${fallbackId} for campaign ${campaignId}`);
          } else {
            throw new Error(`Fallback update verification failed. Expected ${fallbackId}, got ${updatedCreative?.selectedConcept}`);
          }
        } catch (fallbackError) {
          console.error(`[Asset Generator] Fallback update failed:`, fallbackError.message);
          const error = `Selected creative concept not set for ${campaignId} and fallback failed: ${fallbackError.message}`;
          console.error(`[Asset Generator] ${error}`);
          console.error(`[Asset Generator] Creative document:`, JSON.stringify(creative, null, 2));
          await markAssetAsFailed(db, campaignId, error, [{ type: 'missing_selection', error: error, fallbackError: fallbackError.message }]);
          throw new Error(error);
        }
      } else {
        const error = `Selected creative concept not set for ${campaignId} and no concepts available. Creative agent may have failed.`;
        console.error(`[Asset Generator] ${error}`);
        console.error(`[Asset Generator] Creative document:`, JSON.stringify(creative, null, 2));
        await markAssetAsFailed(db, campaignId, error, [{ type: 'missing_selection', error: error }]);
        throw new Error(error);
      }
    }

    if (!creative.concepts || !Array.isArray(creative.concepts) || creative.concepts.length === 0) {
      const error = `No creative concepts found for ${campaignId}. Creative agent may have failed.`;
      console.error(`[Asset Generator] ${error}`);
      await markAssetAsFailed(db, campaignId, error, [{ type: 'missing_concepts', error: error }]);
      throw new Error(error);
    }

    const selectedConcept = creative.concepts.find(c => c.id === creative.selectedConcept);
    if (!selectedConcept) {
      const error = `Selected concept ID ${creative.selectedConcept} not found in concepts array. Available IDs: ${creative.concepts.map(c => c.id).join(', ')}`;
      console.error(`[Asset Generator] ${error}`);
      console.error(`[Asset Generator] Concepts:`, creative.concepts.map(c => ({ id: c.id, format: c.format })));
      await markAssetAsFailed(db, campaignId, error, [{ 
        type: 'invalid_selection', 
        error: error,
        selectedId: creative.selectedConcept,
        availableIds: creative.concepts.map(c => c.id)
      }]);
      throw new Error(error);
    }

    const { brandInput, campaignBrief } = campaign;
    const format = selectedConcept.format || 'carousel'; // Hackathon: carousel only

    // For hackathon, only support carousels
    if (format !== 'carousel') {
      console.warn(`[Asset Generator] Warning: Format is "${format}", forcing to carousel for hackathon`);
    }

    console.log(`[Asset Generator] Generating carousel assets for concept: "${selectedConcept.concept}"`);
    await addAgentMessage(db, campaignId, 'Asset Generator', 'I\'m firing up the image generators now. Creating high-res assets for the selected carousel concept...');

    // Create pending asset document to track generation
    await createPendingAsset(db, campaignId, 'carousel', selectedConcept.id);

    // Hackathon: Only generate carousel assets
    const result = await generateCarouselAssets(db, campaignId, {
      campaignBrief,
      brandInput,
      selectedConcept
    });

    return result;

  } catch (error) {
    console.error(`[Asset Generator] Fatal error for campaign ${campaignId}:`, error.message);
    // Try to mark as failed if possible
    try {
      await markAssetAsFailed(db, campaignId, error.message, [error.message]);
    } catch (markError) {
      console.error(`[Asset Generator] Could not mark asset as failed:`, markError.message);
    }
    throw error;
  }
}

/**
 * Generate carousel images using DALL-E
 */
async function generateCarouselAssets(db, campaignId, context) {
  const { campaignBrief, brandInput, selectedConcept } = context;
  
  // Generate prompts for each carousel slide (typically 3-5 images)
  const prompt = `You are an Asset Generator Agent. Generate detailed image prompts for a carousel ad campaign.

Campaign Context:
- Target Audience: ${campaignBrief.targetAudience}
- Positioning: ${campaignBrief.positioning}
- Campaign Angle: ${campaignBrief.campaignAngle}
- Key Messaging: ${campaignBrief.keyMessaging}

Creative Concept: ${selectedConcept.concept}
Product: ${brandInput.productDescription}
Goal: ${brandInput.goal}

Create 4 detailed image generation prompts for a carousel (Instagram/Facebook style). Each image should:
- Be cohesive with the others (same visual style)
- Tell a story across the carousel
- Be optimized for social media (1080x1080px, square format)
- Be visually engaging and on-brand

Respond with JSON ONLY:
{
  "prompts": [
    {
      "slideNumber": 1,
      "prompt": "Detailed DALL-E prompt for slide 1...",
      "description": "What this slide shows..."
    },
    {
      "slideNumber": 2,
      "prompt": "Detailed DALL-E prompt for slide 2...",
      "description": "What this slide shows..."
    },
    {
      "slideNumber": 3,
      "prompt": "Detailed DALL-E prompt for slide 3...",
      "description": "What this slide shows..."
    },
    {
      "slideNumber": 4,
      "prompt": "Detailed DALL-E prompt for slide 4...",
      "description": "What this slide shows..."
    }
  ],
  "style": "photorealistic, modern, clean, professional",
  "colorPalette": "Warm tones, vibrant"
}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an expert visual designer and prompt engineer for image generation. Always respond with valid JSON only.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.8
  });

  const responseText = completion.choices[0].message.content.trim();
  let promptData;
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    promptData = JSON.parse(jsonMatch ? jsonMatch[0] : responseText);
  } catch (e) {
    const error = `Failed to parse asset generator response as JSON: ${responseText.substring(0, 200)}`;
    await markAssetAsFailed(db, campaignId, error, [{ type: 'parse_error', error: error }]);
    throw new Error(error);
  }
  
  if (!promptData.prompts || !Array.isArray(promptData.prompts) || promptData.prompts.length === 0) {
    const error = 'Invalid prompt data: no prompts generated';
    await markAssetAsFailed(db, campaignId, error, [{ type: 'validation_error', error: error }]);
    throw new Error(error);
  }

  console.log(`[Asset Generator] Generated ${promptData.prompts.length} image prompts. Generating images with DALL-E...`);

  // Generate images using DALL-E for each slide
  const generatedImages = [];
  const errors = [];
  
  for (const slidePrompt of promptData.prompts) {
    try {
      console.log(`[Asset Generator] Generating slide ${slidePrompt.slideNumber}...`);
      
      const imageResponse = await openai.images.generate({
        model: 'dall-e-3',
        prompt: slidePrompt.prompt,
        size: '1024x1024',
        quality: 'standard',
        n: 1,
      });

      const imageUrl = imageResponse.data[0].url;
      
      generatedImages.push({
        slideNumber: slidePrompt.slideNumber,
        url: imageUrl,
        prompt: slidePrompt.prompt,
        description: slidePrompt.description,
        generatedAt: new Date(),
        error: null
      });

      console.log(`[Asset Generator] ✓ Slide ${slidePrompt.slideNumber} generated`);
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      const errorMessage = error.message || 'Unknown error generating image';
      console.error(`[Asset Generator] Error generating slide ${slidePrompt.slideNumber}:`, errorMessage);
      
      errors.push({
        slideNumber: slidePrompt.slideNumber,
        error: errorMessage,
        type: error.type || 'generation_error',
        timestamp: new Date()
      });

      // Continue with other slides even if one fails
      generatedImages.push({
        slideNumber: slidePrompt.slideNumber,
        url: null,
        prompt: slidePrompt.prompt,
        description: slidePrompt.description,
        error: errorMessage,
        generatedAt: new Date()
      });
    }
  }

  const successfulCount = generatedImages.filter(img => img.url).length;
  const failedCount = generatedImages.length - successfulCount;
  const status = failedCount === generatedImages.length ? 'failed' : (successfulCount > 0 ? 'completed' : 'failed');

  // Save assets to MongoDB
  const assetData = {
    format: 'carousel',
    conceptId: selectedConcept.id,
    assets: generatedImages,
    metadata: {
      style: promptData.style,
      colorPalette: promptData.colorPalette,
      totalSlides: generatedImages.length,
      successfulGenerations: successfulCount,
      failedGenerations: failedCount
    },
    status: status,
    error: failedCount > 0 ? `${failedCount} of ${generatedImages.length} slides failed to generate` : null,
    errors: errors
  };

  // Update the pending asset we created earlier
  await updateAsset(db, campaignId, assetData);

  await addAgentMessage(db, campaignId, 'Asset Generator', `Assets generated and looking sharp! I've created ${successfulCount} images for the carousel.`);

  console.log(`[Asset Generator] ✓ Carousel assets generated: ${successfulCount}/${generatedImages.length} successful`);
  
  if (failedCount > 0) {
    console.warn(`[Asset Generator] ⚠️ ${failedCount} slides failed to generate`);
  }
  
  return {
    format: 'carousel',
    assets: generatedImages,
    metadata: assetData.metadata,
    status: status,
    error: assetData.error,
    errors: errors
  };
}

// Video storyboard generation removed for hackathon - carousel only
