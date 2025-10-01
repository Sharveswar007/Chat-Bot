module.exports = {
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12,
  openRouterApiKey: process.env.OPENROUTER_API_KEY,
  openRouterApiUrl: 'https://openrouter.ai/api/v1/chat/completions',
  openRouterModel: 'openai/gpt-3.5-turbo',
};
