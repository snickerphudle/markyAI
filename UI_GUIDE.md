# Marky AI - Web UI Quick Start Guide

## 🚀 Getting Started with the UI

### Step 1: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
npm run frontend:install

# Or install both at once
npm run full-install
```

### Step 2: Configure Environment

Make sure you have a `.env` file in the root directory:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/marky-ai
OPENAI_API_KEY=sk-your-openai-api-key-here
PORT=3000
```

### Step 3: Start Both Backend and Frontend

**Terminal 1 - Start Backend:**
```bash
npm start
```

You should see:
```
🚀 Server running on http://localhost:3000
✅ Environment variables validated
```

**Terminal 2 - Start Frontend:**
```bash
npm run frontend
```

You should see:
```
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 4: Open the UI

Open your browser and navigate to:
```
http://localhost:5173
```

## 🎨 Using the UI

### Creating a Campaign

1. **Fill in the Campaign Form:**
   - **Product Description** (required): Describe your product or service in detail
   - **Brand Website** (optional): Your website URL
   - **Budget** (required): Your campaign budget in dollars
   - **Campaign Goal** (required): Choose from:
     - **Awareness**: Reach as many people as possible
     - **CTR**: Maximize clicks and engagement
     - **Conversions**: Drive purchases and sign-ups

2. **Click "🚀 Create Campaign"**

3. **Wait for Results** (15-30 seconds):
   - You'll see a loading overlay showing the progress
   - The UI will display which agent is currently working:
     - 📋 Campaign Strategist - Creating brief...
     - 🎨 Creative Agent - Generating concepts...
     - ✍️ Copywriter - Writing captions...
     - 💰 Media Buyer - Negotiating deals...

### Viewing Campaign Results

After your campaign is created, you'll see the results organized in tabs:

#### 📋 Overview Tab
- Campaign summary
- Your input (product, budget, goal)
- Campaign status
- Orchestration duration and steps completed

#### 📝 Campaign Brief Tab
- **Target Audience**: Who the campaign targets
- **Positioning**: How the product is positioned
- **Campaign Angle**: The unique angle for this campaign
- **Key Messaging**: Core messages to communicate
- **Success Metrics**: How success will be measured

#### 🎨 Creative Tab
- **Selected Creative**: The best concept chosen by AI
- **All Concepts**: All 3 creative concepts generated
- **Selection Rationale**: Why the selected concept was chosen
- Each concept includes:
  - Format (carousel or video)
  - Detailed description
  - Rationale for why it works

#### ✍️ Copy Tab
- **Caption Variants**: 3 different caption options
- **CTA Options**: 3 call-to-action buttons

#### 💰 Media Buying Tab
- **Selected Service**: Which ad service was chosen
- **Final Price**: Negotiated price
- **Estimated Impressions**: Expected reach
- **Status**: Purchase status

#### 📊 Audit Trail Tab
- Complete history of all decisions
- Timeline of events:
  - Service discovery
  - Quote received
  - Negotiations
  - Payment attempts
  - Final results

### Creating a New Campaign

Click the **"← Create New Campaign"** button at the top of the results page to start a new campaign.

## 🎯 Tips for Best Results

1. **Detailed Product Descriptions**: The more detail you provide, the better the campaign brief
   - Include key features
   - Mention target audience if known
   - Add unique selling points

2. **Appropriate Budgets**: 
   - Minimum recommended: $500
   - Media buyer needs sufficient budget for services

3. **Choose the Right Goal**:
   - Use **Awareness** for new products or brand building
   - Use **CTR** for engagement and traffic
   - Use **Conversions** for sales and sign-ups

4. **Monitor Health Status**: 
   - Check the health indicator in the header
   - Should show "✓ connected" if everything is working

## 🐛 Troubleshooting

### UI Won't Load
- Make sure both backend (`npm start`) and frontend (`npm run frontend`) are running
- Check that backend is on port 3000 and frontend is on port 5173
- Check browser console for errors

### "Connection Failed" or CORS Errors
- Ensure backend is running and accessible at `http://localhost:3000`
- Check backend console for any errors
- Verify CORS is enabled in backend (it should be by default)

### Campaign Creation Fails
- Check backend terminal for error messages
- Verify `.env` file has correct `MONGODB_URI` and `OPENAI_API_KEY`
- Ensure MongoDB Atlas allows connections from your IP
- Verify OpenAI API key has credits

### Health Status Shows "unhealthy"
- Check MongoDB connection in backend logs
- Verify `MONGODB_URI` is correct
- Ensure your IP is whitelisted in MongoDB Atlas

## 📱 Mobile Support

The UI is responsive and works on mobile devices! Try it on your phone by:
1. Find your computer's local IP address
2. Update the `VITE_API_URL` in frontend `.env` if needed
3. Access `http://YOUR_IP:5173` from your phone

## 🔧 Advanced Configuration

### Custom API URL

Create `frontend/.env`:
```env
VITE_API_URL=http://your-api-url:3000
```

### Different Ports

**Backend:** Set in root `.env`:
```env
PORT=3001
```

**Frontend:** Update `frontend/vite.config.js`:
```js
server: {
  port: 5174,
  // ...
}
```

## 🎨 Features

- ✅ Beautiful, modern UI design
- ✅ Real-time loading states
- ✅ Health status monitoring
- ✅ Responsive design (mobile-friendly)
- ✅ Complete campaign results display
- ✅ Tabbed interface for easy navigation
- ✅ Error handling and validation
- ✅ Loading animations and feedback

Enjoy creating marketing campaigns with Marky AI! 🚀
