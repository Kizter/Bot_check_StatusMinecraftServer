/**
 * config.js
 * Centralized configuration loader.
 * Reads environment variables and provides typed, validated config values.
 */

require('dotenv').config();

const config = {
  /** Discord bot token */
  botToken: process.env.DISCORD_BOT_TOKEN,

  /** Minecraft server host */
  serverHost: process.env.MC_SERVER_HOST || 'Bruot.aternos.me',

  /** Minecraft server port */
  serverPort: parseInt(process.env.MC_SERVER_PORT, 10) || 26551,

  /** How often to check server status (in milliseconds) */
  checkIntervalMs: (parseInt(process.env.CHECK_INTERVAL_SECONDS, 10) || 60) * 1000,
};

/**
 * Validates that all required config values are present.
 * @throws {Error} if a required value is missing.
 */
function validateConfig() {
  if (!config.botToken || config.botToken === 'YOUR_BOT_TOKEN_HERE') {
    throw new Error(
      'DISCORD_BOT_TOKEN belum di-set! Edit file .env dan masukkan bot token kamu.'
    );
  }
}

module.exports = { config, validateConfig };
