/**
 * index.js
 * Application entry point.
 * Boots the Discord client, validates config, and starts the status loop.
 */

const { Client, GatewayIntentBits } = require('discord.js');
const { config, validateConfig } = require('./config');
const { startStatusLoop, stopStatusLoop } = require('./core/statusLoop');

// ── Validate environment ────────────────────────────────────────────────
validateConfig();

// ── Create Discord client ───────────────────────────────────────────────
const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

// ── Event: Ready ────────────────────────────────────────────────────────
client.once('ready', () => {
  console.log('╔══════════════════════════════════════════╗');
  console.log(`║  🤖 Bot online: ${client.user.tag.padEnd(23)} ║`);
  console.log(`║  🎮 Server: ${(config.serverHost + ':' + config.serverPort).padEnd(27)} ║`);
  console.log(`║  ⏱️  Interval: ${String(config.checkIntervalMs / 1000 + 's').padEnd(25)} ║`);
  console.log('╚══════════════════════════════════════════╝');

  startStatusLoop(client, config);
});

// ── Graceful shutdown ───────────────────────────────────────────────────
function shutdown(signal) {
  console.log(`\n[Shutdown] Received ${signal}, cleaning up...`);
  stopStatusLoop();
  client.destroy();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// ── Login ───────────────────────────────────────────────────────────────
client.login(config.botToken).catch((err) => {
  console.error('[Login] Failed to login:', err.message);
  process.exit(1);
});
