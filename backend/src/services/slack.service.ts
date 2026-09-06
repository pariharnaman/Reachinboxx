export async function notifyRateLimitReached(senderEmail: string): Promise<void> {
  const payload = {
    text: `🚨 *Rate Limit Alert*: Hourly email limit reached for sender: ${senderEmail}. Jobs are being delayed.`,
  };
  console.log('[Slack Service] Sending webhook payload:', JSON.stringify(payload, null, 2));
}
