import {
  handleCreateCheckoutSession,
  type ApiRequest,
  type ApiResponse,
} from '../server/checkoutHandlers.js';

export default async function handler(
  req: ApiRequest,
  res: ApiResponse
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  await handleCreateCheckoutSession(req, res);
}
