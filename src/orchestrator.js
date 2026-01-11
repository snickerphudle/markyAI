import { runStrategistAgent } from './agents/strategist.js';
import { runCreativeAgent } from './agents/creative.js';
import { runAssetGeneratorAgent } from './agents/assetGenerator.js';
import { runCopywriterAgent } from './agents/copywriter.js';
import { runMediaBuyerAgent } from './agents/mediaBuyer.js';
import { addAgentMessage, updateCampaignBrief, submitUserAnswer } from './models/Campaign.js';
import { getDatabase } from './db/mongo.js';

/**
 * Orchestrator - Phase 1: Strategy & User Interaction
 */
export async function startCampaignOrchestration(campaignId) {
  console.log(`\n🚀 Starting campaign orchestration (Phase 1) for: ${campaignId}\n`);
  const db = await getDatabase();
  
  await addAgentMessage(db, campaignId, 'Orchestrator', 'Assembling the Marky AI marketing team to work on your brief...');

  try {
    // STEP 1: Campaign Strategist
    console.log('\n📋 Step 1/5: Campaign Strategist Agent');
    const strategistResult = await runStrategistAgent(campaignId);
    
    // The strategist now returns a clarifying question.
    // The process pauses here.
    return {
        campaignId,
        status: 'waiting_for_input',
        question: strategistResult.clarifyingQuestion
    };

  } catch (error) {
    console.error('\n❌ Orchestration error (Phase 1):', error);
    await addAgentMessage(db, campaignId, 'System', `Error: ${error.message}`);
    throw error;
  }
}

/**
 * Orchestrator - Phase 2: Execution (Creative, Assets, Copy, Media)
 */
export async function resumeCampaignOrchestration(campaignId, userAnswer) {
  console.log(`\n🚀 Resuming campaign orchestration (Phase 2) for: ${campaignId}\n`);
  const db = await getDatabase();

  await addAgentMessage(db, campaignId, 'User', userAnswer);
  await addAgentMessage(db, campaignId, 'Orchestrator', 'Got it! Thanks for the clarification. Team, let\'s get back to work!');
  
  // Update campaign with user answer
  await submitUserAnswer(db, campaignId, userAnswer);

  const results = {
    campaignId,
    startTime: new Date(),
    steps: {}
  };

  try {
    // STEP 2: Creative Agent
    console.log('\n🎨 Step 2/5: Creative Agent');
    results.steps.creative = await runCreativeAgent(campaignId);

    // STEP 3: Asset Generator Agent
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

    await addAgentMessage(db, campaignId, 'Orchestrator', 'All done! The campaign is fully packaged and ready for your review.');

    console.log('\n' + '='.repeat(60));
    console.log(`✅ Campaign orchestration completed in ${results.duration}ms`);
    console.log('='.repeat(60) + '\n');

    return results;

  } catch (error) {
    console.error('\n❌ Orchestration error (Phase 2):', error);
    await addAgentMessage(db, campaignId, 'System', `Error during execution: ${error.message}`);
    throw error;
  }
}
