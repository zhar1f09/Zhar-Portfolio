const redis = require('../lib/redis'); // adjust if your redis file exports differently

module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const loopMusic = await redis.get('settings:loopMusic');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      loopMusic: loopMusic === 'true'
    });
  } catch {
    return res.status(200).json({ loopMusic: true });
  }
};