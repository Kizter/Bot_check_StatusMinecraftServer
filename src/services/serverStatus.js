/**
 * serverStatus.js
 * Service layer for querying Minecraft server status.
 *
 * Uses direct Java protocol query only (fast, ~1-3s when online, ~5s timeout when offline).
 * The mcstatus.io API fallback has been removed because it consistently times out
 * for this Aternos server and adds 15s of unnecessary delay.
 */

const { status: mcStatus } = require('minecraft-server-util');

/** Direct query timeout in ms — keep short so offline detection is fast */
const QUERY_TIMEOUT_MS = 5000;

/**
 * @typedef {Object} ServerStatus
 * @property {boolean}  online       - Whether the server is reachable.
 * @property {number}   playerCount  - Current online player count (0 if offline).
 * @property {number}   maxPlayers   - Max player slots (0 if offline).
 * @property {string[]} playerNames  - List of online player names (may be empty).
 * @property {string}   motd         - Server MOTD / description.
 * @property {string}   version      - Server version string.
 */

/**
 * Queries a Minecraft Java Edition server via direct protocol.
 *
 * @param {string} host - Server hostname.
 * @param {number} port - Server port.
 * @returns {Promise<ServerStatus>}
 */
async function queryServerStatus(host, port) {
  try {
    const response = await mcStatus(host, port, { timeout: QUERY_TIMEOUT_MS });

    return {
      online: true,
      playerCount: response.players.online,
      maxPlayers: response.players.max,
      playerNames: (response.players.sample || []).map((p) => p.name),
      motd: response.motd.clean || response.motd.raw || '',
      version: response.version.name || 'Unknown',
    };
  } catch (err) {
    console.warn(`[ServerStatus] Query failed (${err.message})`);
    return {
      online: false,
      playerCount: 0,
      maxPlayers: 0,
      playerNames: [],
      motd: '',
      version: '',
    };
  }
}

module.exports = { queryServerStatus };
