/**
 * presenceUpdater.js
 * Responsible for updating the Discord bot's presence (activity/status)
 * based on the current Minecraft server status.
 */

const { ActivityType } = require('discord.js');

/**
 * Maps a ServerStatus to a Discord presence update and applies it.
 *
 * Online  → 🟢 Online | 3/20 Players
 * Offline → 🔴 Offline
 *
 * @param {import('discord.js').Client} client - The Discord client.
 * @param {import('../services/serverStatus').ServerStatus} serverStatus - Current server status.
 */
function updatePresence(client, serverStatus) {
  if (!client.user) return;

  if (serverStatus.online) {
    const label = `🟢 Online | ${serverStatus.playerCount}/${serverStatus.maxPlayers} Players`;

    client.user.setPresence({
      status: 'online',
      activities: [
        {
          name: label,
          type: ActivityType.Custom,
        },
      ],
    });

    console.log(`[Presence] ${label}`);
  } else {
    const label = '🔴 Server Offline';

    client.user.setPresence({
      status: 'dnd',
      activities: [
        {
          name: label,
          type: ActivityType.Custom,
        },
      ],
    });

    console.log(`[Presence] ${label}`);
  }
}

module.exports = { updatePresence };
