/**
 * statusLoop.test.js
 * Unit tests for the anti-flicker logic in statusLoop.
 *
 * Run: node src/__tests__/statusLoop.test.js
 */

const assert = require('assert');

// ─── Helpers ────────────────────────────────────────────────────────────

function makeOnline(playerCount = 5, maxPlayers = 20) {
  return {
    online: true,
    playerCount,
    maxPlayers,
    playerNames: [],
    motd: 'Test',
    version: '1.21',
  };
}

function makeOffline() {
  return {
    online: false,
    playerCount: 0,
    maxPlayers: 0,
    playerNames: [],
    motd: '',
    version: '',
  };
}

// ─── Anti-Flicker Simulator ─────────────────────────────────────────────
// Mirrors the exact algorithm from statusLoop.js checkOnce()

class AntiFlickerSimulator {
  constructor(threshold = 2) {
    this.threshold = threshold;
    this.consecutiveOfflineCount = 0;
    this.lastOnlineStatus = null;
    this.presenceHistory = [];
  }

  processCheck(serverStatus) {
    if (serverStatus.online) {
      this.consecutiveOfflineCount = 0;
      this.lastOnlineStatus = serverStatus;
      this.presenceHistory.push({ ...serverStatus });
    } else {
      this.consecutiveOfflineCount++;

      if (this.consecutiveOfflineCount >= this.threshold) {
        this.lastOnlineStatus = null;
        this.presenceHistory.push({ ...serverStatus });
      } else if (this.lastOnlineStatus) {
        this.presenceHistory.push({ ...this.lastOnlineStatus });
      }
    }
  }

  get lastPresence() {
    return this.presenceHistory[this.presenceHistory.length - 1];
  }
}

// ─── Test Runner ────────────────────────────────────────────────────────

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (err) {
    console.log(`  ❌ ${name}`);
    console.log(`     ${err.message}`);
    failed++;
  }
}

async function runAllTests() {
  console.log('\n🧪 Anti-Flicker Logic Tests (threshold=2)\n');

  await test('Server online → presence shows online immediately', () => {
    const sim = new AntiFlickerSimulator(2);
    sim.processCheck(makeOnline(5));
    assert.strictEqual(sim.lastPresence.online, true);
    assert.strictEqual(sim.lastPresence.playerCount, 5);
  });

  await test('1 offline after online → keeps showing online (no flicker)', () => {
    const sim = new AntiFlickerSimulator(2);
    sim.processCheck(makeOnline(5));
    sim.processCheck(makeOffline());
    assert.strictEqual(sim.lastPresence.online, true,
      'Should still show online after 1 failure');
  });

  await test('2 consecutive offline → confirmed offline', () => {
    const sim = new AntiFlickerSimulator(2);
    sim.processCheck(makeOnline(3));
    sim.processCheck(makeOffline()); // 1/2
    sim.processCheck(makeOffline()); // 2/2 → CONFIRMED
    assert.strictEqual(sim.lastPresence.online, false);
  });

  await test('Online after 1 offline → resets counter, shows online', () => {
    const sim = new AntiFlickerSimulator(2);
    sim.processCheck(makeOnline(3));
    sim.processCheck(makeOffline()); // 1/2
    sim.processCheck(makeOnline(7)); // back!
    assert.strictEqual(sim.lastPresence.online, true);
    assert.strictEqual(sim.lastPresence.playerCount, 7);
    assert.strictEqual(sim.consecutiveOfflineCount, 0);
  });

  await test('Recovery after confirmed offline → immediately online', () => {
    const sim = new AntiFlickerSimulator(2);
    sim.processCheck(makeOnline(3));
    sim.processCheck(makeOffline());
    sim.processCheck(makeOffline()); // confirmed offline
    sim.processCheck(makeOnline(2)); // recovery!
    assert.strictEqual(sim.lastPresence.online, true);
    assert.strictEqual(sim.lastPresence.playerCount, 2);
  });

  await test('Alternating online/offline → never shows offline', () => {
    const sim = new AntiFlickerSimulator(2);
    sim.processCheck(makeOnline(5));
    sim.processCheck(makeOffline());
    sim.processCheck(makeOnline(4));
    sim.processCheck(makeOffline());
    sim.processCheck(makeOnline(6));
    const offlines = sim.presenceHistory.filter((p) => !p.online);
    assert.strictEqual(offlines.length, 0);
  });

  await test('First boot offline → no presence until threshold', () => {
    const sim = new AntiFlickerSimulator(2);
    sim.processCheck(makeOffline()); // 1/2 — no lastOnlineStatus
    assert.strictEqual(sim.presenceHistory.length, 0);
    sim.processCheck(makeOffline()); // 2/2 → confirmed
    assert.strictEqual(sim.presenceHistory.length, 1);
    assert.strictEqual(sim.lastPresence.online, false);
  });

  await test('Player count updates reflected in real-time', () => {
    const sim = new AntiFlickerSimulator(2);
    sim.processCheck(makeOnline(1));
    sim.processCheck(makeOnline(5));
    sim.processCheck(makeOnline(10));
    assert.strictEqual(sim.presenceHistory[0].playerCount, 1);
    assert.strictEqual(sim.presenceHistory[1].playerCount, 5);
    assert.strictEqual(sim.presenceHistory[2].playerCount, 10);
  });

  await test('Cached player count preserved during offline check', () => {
    const sim = new AntiFlickerSimulator(2);
    sim.processCheck(makeOnline(8, 20));
    sim.processCheck(makeOffline()); // 1/2 — still shows 8
    assert.strictEqual(sim.presenceHistory[1].playerCount, 8);
  });

  // ── Timing test: verify fast offline confirmation ──────────────────
  await test('Offline confirmed in exactly 2 checks (not 3)', () => {
    const sim = new AntiFlickerSimulator(2);
    sim.processCheck(makeOffline()); // 1/2
    sim.processCheck(makeOffline()); // 2/2 → offline!
    assert.strictEqual(sim.consecutiveOfflineCount, 2);
    assert.strictEqual(sim.lastPresence.online, false);
  });

  console.log(`\n${'─'.repeat(50)}`);
  console.log(`📊 Results: ${passed} passed, ${failed} failed, ${passed + failed} total`);
  console.log(`${'─'.repeat(50)}\n`);

  if (failed > 0) process.exit(1);
}

runAllTests();
