/**
 * statusLoop.js
 * Orchestrates the periodic server-status check cycle.
 * Queries the Minecraft server, updates the bot's Discord presence,
 * and schedules the next check.
 *
 * Anti-flicker: only reports "offline" after OFFLINE_THRESHOLD consecutive
 * failed checks. A single successful check resets the counter immediately.
 */

const { queryServerStatus } = require('../services/serverStatus');
const { updatePresence } = require('../services/presenceUpdater');

/** @type {NodeJS.Timeout|null} */
let _intervalHandle = null;

/**
 * Number of consecutive offline results before reporting offline.
 * With 30s interval and ~5s query timeout, this means:
 *   2 × 30s = ~60s before confirming offline.
 */
const OFFLINE_THRESHOLD = 2;

/** Tracks how many consecutive checks returned offline */
let _consecutiveOfflineCount = 0;

/** Caches the last known online status to keep displaying while verifying */
let _lastOnlineStatus = null;

/** Prevents overlapping checks if a query takes longer than the interval */
let _isChecking = false;

/**
 * Performs a single check: query server → update presence.
 * Implements anti-flicker logic and overlap protection.
 *
 * @param {import('discord.js').Client} client
 * @param {string} host
 * @param {number} port
 */
async function checkOnce(client, host, port) {
  // Guard: skip if previous check is still running
  if (_isChecking) {
    console.log('[StatusLoop] Previous check still running, skipping');
    return;
  }

  _isChecking = true;

  try {
    const status = await queryServerStatus(host, port);

    if (status.online) {
      // Server is online — reset counter and update immediately
      _consecutiveOfflineCount = 0;
      _lastOnlineStatus = status;
      updatePresence(client, status);
    } else {
      // Server reported offline — don't flicker, count first
      _consecutiveOfflineCount++;
      console.log(
        `[StatusLoop] Offline check ${_consecutiveOfflineCount}/${OFFLINE_THRESHOLD}`
      );

      if (_consecutiveOfflineCount >= OFFLINE_THRESHOLD) {
        // Confirmed offline after consecutive failures
        _lastOnlineStatus = null;
        updatePresence(client, status);
      } else if (_lastOnlineStatus) {
        // Not yet confirmed offline — keep showing last known online status
        console.log('[StatusLoop] Keeping last known online status');
        updatePresence(client, _lastOnlineStatus);
      }
      // If no last known status and under threshold → no presence update (first boot)
    }
  } catch (err) {
    console.error('[StatusLoop] Unexpected error during check:', err.message);
  } finally {
    _isChecking = false;
  }
}

/**
 * Starts the recurring status-check loop.
 *
 * @param {import('discord.js').Client} client
 * @param {{ serverHost: string, serverPort: number, checkIntervalMs: number }} opts
 */
function startStatusLoop(client, { serverHost, serverPort, checkIntervalMs }) {
  // Reset state
  _consecutiveOfflineCount = 0;
  _lastOnlineStatus = null;
  _isChecking = false;

  // Run immediately on start
  checkOnce(client, serverHost, serverPort);

  // Then repeat on the configured interval
  _intervalHandle = setInterval(
    () => checkOnce(client, serverHost, serverPort),
    checkIntervalMs
  );

  console.log(
    `[StatusLoop] Monitoring ${serverHost}:${serverPort} every ${checkIntervalMs / 1000}s`
  );
  console.log(
    `[StatusLoop] Offline threshold: ${OFFLINE_THRESHOLD} consecutive failures`
  );
}

/**
 * Stops the recurring status-check loop (useful for graceful shutdown).
 */
function stopStatusLoop() {
  if (_intervalHandle) {
    clearInterval(_intervalHandle);
    _intervalHandle = null;
    _consecutiveOfflineCount = 0;
    _lastOnlineStatus = null;
    _isChecking = false;
    console.log('[StatusLoop] Stopped.');
  }
}

module.exports = { startStatusLoop, stopStatusLoop };
