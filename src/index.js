import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { getDatabase, closeConnection } from './db/mongo.js';
import { createCampaign, getCampaign, getAllCampaigns, deleteCampaign } from './models/Campaign.js';
import { getCreative } from './models/Creative.js';
import { getCopy } from './models/Copy.js';
import { getAsset } from './models/Asset.js';
import { getTransactionHistory, getTransactionSummary } from './models/Transaction.js';
import { startCampaignOrchestration, resumeCampaignOrchestration } from './orchestrator.js';

dotenv.config();

// Validate required environment variables
const requiredEnvVars = {
  MONGODB_URI: process.env.MONGODB_URI,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY
};

const missingEnvVars = Object.entries(requiredEnvVars)
  .filter(([key, value]) => !value || value.trim() === '')
  .map(([key]) => key);

if (missingEnvVars.length > 0) {
  console.error(`
❌ Error: Missing required environment variables:

${missingEnvVars.map(varName => `   - ${varName}`).join('\n')}

💡 Solution:
   1. Create a .env file in the root directory
   2. Add the following variables:
   
${missingEnvVars.map(varName => {
  if (varName === 'MONGODB_URI') {
    return '   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/marky-ai?retryWrites=true&w=majority';
  }
  if (varName === 'OPENAI_API_KEY') {
    return '   OPENAI_API_KEY=sk-your-openai-api-key-here';
  }
  return `   ${varName}=your-value-here`;
}).join('\n')}

📚 For more details, see SETUP.md
`);
  process.exit(1);
}

const app = express();
app.use(express.json());

// CORS configuration for frontend
const allowedOrigins = process.env.FRONTEND_URL 
  ? [process.env.FRONTEND_URL]
  : ['http://localhost:5173', 'http://localhost:3001', 'http://localhost:5174'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

const PORT = process.env.PORT || 3000;

/**
 * POST /api/campaign/create
 * Creates a new campaign and starts Phase 1 (Strategy)
 */
app.post('/api/campaign/create', async (req, res) => {
  try {
    const { productDescription, brandWebsite, budget, goal } = req.body;

    // Validate input
    if (!productDescription || !budget || !goal) {
      return res.status(400).json({
        error: 'Missing required fields: productDescription, budget, goal'
      });
    }

    const db = await getDatabase();

    // Create campaign in MongoDB
    const campaign = await createCampaign(db, {
      productDescription,
      brandWebsite: brandWebsite || '',
      budget: Number(budget),
      goal
    });

    console.log(`\n📝 Campaign created: ${campaign.campaignId}`);

    // Start Phase 1 Orchestration (async, don't await)
    startCampaignOrchestration(campaign.campaignId).catch(err => console.error('Phase 1 Error:', err));

    res.json({
      success: true,
      campaignId: campaign.campaignId,
      status: 'pending',
      message: 'Campaign initialized. Agents are starting strategy phase.'
    });

  } catch (error) {
    console.error('Campaign creation error:', error);
    res.status(500).json({
      error: 'Campaign creation failed',
      message: error.message
    });
  }
});

/**
 * POST /api/campaign/:campaignId/resume
 * Resumes campaign with user answer (Phase 2)
 */
app.post('/api/campaign/:campaignId/resume', async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { answer } = req.body;

    if (!answer) {
      return res.status(400).json({ error: 'Answer is required' });
    }

    console.log(`\n📝 Resuming campaign: ${campaignId} with answer: "${answer}"`);

    // Start Phase 2 Orchestration (async)
    resumeCampaignOrchestration(campaignId, answer).catch(err => console.error('Phase 2 Error:', err));

    res.json({
      success: true,
      campaignId,
      status: 'processing',
      message: 'Campaign resumed. Agents are executing creative and media buying.'
    });

  } catch (error) {
    console.error('Campaign resume error:', error);
    res.status(500).json({
      error: 'Campaign resume failed',
      message: error.message
    });
  }
});

/**
 * GET /api/campaigns
 * List all campaigns
 */
app.get('/api/campaigns', async (req, res) => {
  try {
    const db = await getDatabase();
    const campaigns = await getAllCampaigns(db);
    
    // Transform data for frontend dashboard
    const dashboardData = campaigns.map(c => ({
      id: c.campaignId,
      product: c.brandInput.productDescription.substring(0, 50) + (c.brandInput.productDescription.length > 50 ? '...' : ''),
      goal: c.brandInput.goal,
      budget: c.brandInput.budget,
      status: c.status,
      createdAt: c.brandInput.createdAt
    }));

    res.json(dashboardData);
  } catch (error) {
    console.error('List campaigns error:', error);
    res.status(500).json({
      error: 'Failed to list campaigns',
      message: error.message
    });
  }
});

/**
 * DELETE /api/campaign/:campaignId
 * Delete a campaign and all associated data
 */
app.delete('/api/campaign/:campaignId', async (req, res) => {
  try {
    const { campaignId } = req.params;
    const db = await getDatabase();
    
    await deleteCampaign(db, campaignId);
    console.log(`\n🗑️ Campaign deleted: ${campaignId}`);

    res.json({ success: true, message: 'Campaign deleted successfully' });
  } catch (error) {
    console.error('Campaign deletion error:', error);
    res.status(500).json({
      error: 'Failed to delete campaign',
      message: error.message
    });
  }
});

/**
 * GET /api/campaign/:campaignId
 * Retrieve complete campaign data from MongoDB
 */
app.get('/api/campaign/:campaignId', async (req, res) => {
  try {
    const { campaignId } = req.params;
    const db = await getDatabase();

    const campaign = await getCampaign(db, campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const creative = await getCreative(db, campaignId);
    const asset = await getAsset(db, campaignId);
    const copy = await getCopy(db, campaignId);
    const transactions = await getTransactionHistory(db, campaignId);
    const transactionSummary = await getTransactionSummary(db, campaignId);

    res.json({
      campaign: {
        input: campaign.brandInput,
        brief: campaign.campaignBrief,
        status: campaign.status,
        createdAt: campaign.createdAt,
        question: campaign.strategistQuestion, // Expose question
        messages: campaign.messages // Expose chat log
      },
      creative: creative ? {
        concepts: creative.concepts,
        selected: creative.concepts.find(c => c.id === creative.selectedConcept),
        selectionRationale: creative.selectionRationale
      } : null,
      assets: asset || null,
      copy: copy ? {
        captions: copy.captions,
        ctas: copy.ctas
      } : null,
      mediaBuying: transactionSummary?.summary || null,
      auditTrail: transactions
    });

  } catch (error) {
    console.error('Campaign retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve campaign',
      message: error.message
    });
  }
});

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', async (req, res) => {
  try {
    const db = await getDatabase();
    await db.admin().ping();
    res.json({ status: 'healthy', mongodb: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', mongodb: 'disconnected', error: error.message });
  }
});

/**
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.json({
    name: 'Marky AI - Autonomous Marketing Team',
    version: '1.0.0',
    endpoints: {
      create: 'POST /api/campaign/create',
      resume: 'POST /api/campaign/:campaignId/resume',
      list: 'GET /api/campaigns',
      get: 'GET /api/campaign/:campaignId',
      delete: 'DELETE /api/campaign/:campaignId',
      health: 'GET /api/health'
    },
    description: 'Multi-agent marketing campaign orchestration system powered by MongoDB Atlas'
  });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  await closeConnection();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nShutting down gracefully...');
  await closeConnection();
  process.exit(0);
});

const server = app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║   Marky AI - Autonomous Marketing Team                    ║
║   MongoDB Agentic Orchestration Hackathon MVP             ║
╚═══════════════════════════════════════════════════════════╝

🚀 Server running on http://localhost:${PORT}
📡 API endpoints:
   POST   /api/campaign/create
   POST   /api/campaign/:campaignId/resume
   GET    /api/campaigns
   GET    /api/campaign/:campaignId
   DELETE /api/campaign/:campaignId
   GET    /api/health
   GET    /

✅ Environment variables validated
`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`
❌ Error: Port ${PORT} is already in use.

💡 Solutions:
   1. Kill the process using port ${PORT}:
      lsof -ti:${PORT} | xargs kill -9
   
   2. Or set a different port in your .env file:
      PORT=3001
`);
    process.exit(1);
  } else {
    console.error('❌ Server error:', error);
    process.exit(1);
  }
});