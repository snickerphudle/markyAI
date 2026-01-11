import { runStrategistAgent } from './agents/strategist.js';
import { runCreativeAgent } from './agents/creative.js';
import { runAssetGeneratorAgent } from './agents/assetGenerator.js';
import { runCopywriterAgent } from './agents/copywriter.js';
import { runMediaBuyerAgent } from './agents/mediaBuyer.js';

/**
 * Orchestrator - runs agents sequentially
 * Agents communicate ONLY through MongoDB (no direct message passing)
 */
export async function runCampaignOrchestration(campaignId) {
  console.log(`\n🚀 Starting campaign orchestration for: ${campaignId}\n`);
  console.log('=' .repeat(60));

  const results = {
    campaignId,
    startTime: new Date(),
    steps: {}
  };

  try {
    // STEP 1: Campaign Strategist
    console.log('\n📋 Step 1/5: Campaign Strategist Agent');
    results.steps.strategist = await runStrategistAgent(campaignId);

    // STEP 2: Creative Agent
    console.log('\n🎨 Step 2/5: Creative Agent');
    results.steps.creative = await runCreativeAgent(campaignId);

    // STEP 3: Asset Generator Agent (NEW - generates actual visual assets)
    console.log('\n🖼️  Step 3/5: Asset Generator Agent');
    results.steps.assetGenerator = await runAssetGeneratorAgent(campaignId);

    // STEP 4: Copywriting Agent
    console.log('\n✍️  Step 4/5: Copywriting Agent');
    results.steps.copywriter = await runCopywriterAgent(campaignId);

    // STEP 5: Media Buyer Agent
    console.log('\n💰 Step 5/5: Media Buyer Agent');
    results.steps.mediaBuyer = await runMediaBuyerAgent(campaignId);

    results.endTime = new Date();
    results.duration = results.endTime - results.startTime;
    results.success = true;

    console.log('\n' + '='.repeat(60));
    console.log(`✅ Campaign orchestration completed in ${results.duration}ms`);
    console.log('='.repeat(60) + '\n');

    return results;

  } catch (error) {
    console.error('\n❌ Orchestration error:', error);
    results.error = error.message;
    results.success = false;
    results.endTime = new Date();
    throw error;
  }
}
