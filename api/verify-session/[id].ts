import {
  handleVerifySession,
  type ApiRequest,
  type ApiResponse,
} from '../../server/checkoutHandlers.js';

export default async function handler(
  req: ApiRequest,
  res: ApiResponse
): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  await handleVerifySession(req, res);
}
