const redis = require('../../lib/redis');

module.exports = async (req, res) => {
  const token = req.headers['x-admin-token'];
  if (!token || token !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    try {
      const loopMusic = await redis.get('settings:loopMusic');
      return res.status(200).json({ loopMusic: loopMusic === 'true' });
    } catch {
      return res.status(500).json({ error: 'Failed to load' });
    }
  }

  if (req.method === 'PUT') {
    try {
      const { loopMusic } = req.body;
      await redis.set('settings:loopMusic', String(!!loopMusic));
      return res.status(200).json({ success: true });
    } catch {
      return res.status(500).json({ error: 'Failed to save' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};