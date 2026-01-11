/**
 * Transaction model - audit trail for x402-style media buying flow
 * Logs: discover → quote → negotiate → purchase → payment result
 */
export async function logTransactionEvent(db, campaignId, event) {
  const transaction = {
    campaignId,
    eventType: event.type, // 'discover', 'quote_received', 'negotiate', 'purchase_attempt', 'payment_result'
    eventData: event.data,
    timestamp: new Date()
  };

  await db.collection('transactions').insertOne(transaction);
  return transaction;
}

/**
 * Get all transactions for a campaign (audit trail)
 */
export async function getTransactionHistory(db, campaignId) {
  return await db.collection('transactions')
    .find({ campaignId })
    .sort({ timestamp: 1 })
    .toArray();
}

/**
 * Create final transaction summary (from Media Buyer Agent)
 */
export async function createTransactionSummary(db, campaignId, summary) {
  await db.collection('transaction_summaries').insertOne({
    campaignId,
    summary,
    createdAt: new Date()
  });

  // Update campaign status
  await db.collection('campaigns').updateOne(
    { campaignId },
    { $set: { status: 'completed' } }
  );
}

/**
 * Get transaction summary for a campaign
 */
export async function getTransactionSummary(db, campaignId) {
  return await db.collection('transaction_summaries').findOne({ campaignId });
}
