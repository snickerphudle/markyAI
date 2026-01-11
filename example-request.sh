#!/bin/bash

# Example campaign creation request for Marky AI
# Usage: ./example-request.sh

curl -X POST http://localhost:3000/api/campaign/create \
  -H "Content-Type: application/json" \
  -d '{
    "productDescription": "Premium organic handmade soap with lavender and shea butter. Perfect for sensitive skin, cruelty-free, and sustainably sourced.",
    "brandWebsite": "https://pureluxesoap.com",
    "budget": 2500,
    "goal": "awareness"
  }' | jq '.'

echo "\n\nTo retrieve the campaign later, use:"
echo "curl http://localhost:3000/api/campaign/CAMPAIGN_ID | jq '.'"
