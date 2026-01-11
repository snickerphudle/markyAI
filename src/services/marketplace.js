/**
 * Mock Marketplace Service (x402-style)
 * Simulates a media buying marketplace with discovery, quoting, and negotiation
 */

/**
 * Discover available media services
 * Returns mock services with base prices
 */
export function discoverMediaServices() {
  return [
    {
      id: 'service_1',
      name: 'Premium Instagram Ads',
      description: 'Targeted Instagram feed and stories ads',
      basePricePer1000: 15,
      minSpend: 500,
      targetingQuality: 'high'
    },
    {
      id: 'service_2',
      name: 'TikTok Creator Partnerships',
      description: 'Sponsored posts from mid-tier creators',
      basePricePer1000: 12,
      minSpend: 300,
      targetingQuality: 'medium'
    },
    {
      id: 'service_3',
      name: 'Facebook Retargeting',
      description: 'Retargeting campaigns for warm audiences',
      basePricePer1000: 8,
      minSpend: 200,
      targetingQuality: 'medium'
    }
  ];
}

/**
 * Get initial quote from a service
 * Simulates marketplace providing a quote
 */
export function getQuote(serviceId, budget, targetingRequirements) {
  const services = discoverMediaServices();
  const service = services.find(s => s.id === serviceId);
  
  if (!service) {
    throw new Error(`Service ${serviceId} not found`);
  }

  if (budget < service.minSpend) {
    return {
      serviceId,
      quotedPrice: null,
      error: `Budget ${budget} is below minimum spend of ${service.minSpend}`,
      negotiable: false
    };
  }

  // Calculate base quote (impressions based on CPM)
  const impressions = Math.floor((budget / service.basePricePer1000) * 1000);
  
  // Add markup based on targeting requirements (simulated complexity)
  let markup = 1.0;
  if (targetingRequirements === 'high') {
    markup = 1.25;
  } else if (targetingRequirements === 'premium') {
    markup = 1.5;
  }

  const quotedPrice = budget * markup;
  const adjustedImpressions = Math.floor((budget / quotedPrice) * impressions);

  return {
    serviceId,
    serviceName: service.name,
    quotedPrice: Math.round(quotedPrice),
    originalBudget: budget,
    estimatedImpressions: adjustedImpressions,
    cpm: service.basePricePer1000 * markup,
    negotiable: true,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  };
}

/**
 * Negotiate price (x402-style counter-offer logic)
 * Marketplace may accept, reject, or counter
 */
export function negotiatePrice(serviceId, currentQuote, counterOffer) {
  const services = discoverMediaServices();
  const service = services.find(s => s.id === serviceId);
  
  if (!service) {
    throw new Error(`Service ${serviceId} not found`);
  }

  // Simple negotiation logic: marketplace accepts if within 15% of quote
  const discountPercent = ((currentQuote.quotedPrice - counterOffer) / currentQuote.quotedPrice) * 100;
  
  if (discountPercent <= 15) {
    // Accept counter-offer
    const finalImpressions = Math.floor(
      (counterOffer / currentQuote.cpm) * 1000
    );
    
    return {
      accepted: true,
      finalPrice: counterOffer,
      finalImpressions,
      message: `Counter-offer accepted. Final price: $${counterOffer}`
    };
  } else {
    // Counter with middle ground
    const middleGround = Math.round((currentQuote.quotedPrice + counterOffer) / 2);
    const finalImpressions = Math.floor((middleGround / currentQuote.cpm) * 1000);
    
    return {
      accepted: false,
      counterOffer: middleGround,
      finalImpressions,
      message: `Counter-offer rejected. New offer: $${middleGround} (original: $${currentQuote.quotedPrice})`
    };
  }
}

/**
 * Simulate payment processing
 * Returns success/failure with realistic probabilities
 */
export function processPayment(campaignId, amount, paymentMethod = 'card') {
  // Simulate 90% success rate (realistic)
  const success = Math.random() > 0.1;
  
  if (success) {
    return {
      success: true,
      transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      amount,
      paymentMethod,
      timestamp: new Date(),
      message: 'Payment processed successfully'
    };
  } else {
    return {
      success: false,
      error: 'Payment failed: Insufficient funds or card declined',
      amount,
      paymentMethod,
      timestamp: new Date(),
      retryPossible: true
    };
  }
}
