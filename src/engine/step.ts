import {
  COMBO_WINDOW_STEPS,
  FIXED_DT_MS,
  GRAVITY,
  GROUND_ROW,
  GROUND_Y,
  INVULN_HURT,
  MAX_FRAME_DT_MS,
  PIT_CHASER_GAP,
  RESPAWN_PAUSE_STEPS,
  SPEED_BOLT_DURATION,
  TILE_SIZE,
  VIEW_WIDTH,
} from '@/content/tuning';
import type { CharacterPerk } from '@/content/characters';
import { stepBoss } from '@/engine/boss';
import { stepChaser } from '@/engine/chaser';
import { addPopup, stepEnemies } from '@/engine/enemies';
import { createPlayer, stepPlayer } from '@/engine/playerStep';
import type { EngineEvent, GameInput, GameState, LevelData } from '@/engine/types';

export function createGameState(
  level: LevelData,
  levelIndex: number,
  perk: CharacterPerk
): GameState {
  return {
    levelIndex,
    perk,
    level,
    player: createPlayer(level.spawn, perk),
    chaser: { x: level.spawn.x - 520, v: level.cfg.chaseSpeed },
    checkpoint: { x: level.spawn.x, y: level.spawn.y },
    safeSpot: { x: level.spawn.x, y: level.spawn.y },
    combo: 0,
    lastPearlTick: 0,
    started: false,
    holdSteps: 0,
    walkDir: 1,
    mode: 'play',
    modeSteps: 0,
    tick: 0,
    lvTime: 0,
    lives: 1,
    hearts: 3,
    deathReason: null,
    hasCheckpoint: false,
    pearlsLevel: 0,
    pearlsTotal: 0,
    shellsCollected: 0,
    tookDamage: false,
    runTime: 0,
    camX: 0,
    camTargetX: 0,
    shake: 0,
    hitStopSteps: 0,
    accumulatorMs: 0,
    parts: [],
    pops: [],
    burstBubbles: [],
    discoveredCharacters: [],
  };
}

export function respawnAtCheckpoint(state: GameState): void {
  const b = state.level.boss;
  if (b && !b.dead) {
    b.active = false;
    b.hp = b.maxHp;
    b.x = (state.level.length - 16) * TILE_SIZE;
    b.y = GROUND_Y - b.h;
    b.vx = 1.3;
    b.vy = 0;
    b.hurtT = 0;
    b.intro = 0;
    b.onGnd = true;
    for (let r = 0; r < GROUND_ROW; r++) {
      state.level.grid[r][b.gateC] = 0;
    }
  }

  state.player = createPlayer(state.checkpoint, state.perk);
  state.safeSpot = { ...state.checkpoint };
  state.holdSteps = RESPAWN_PAUSE_STEPS;
  state.walkDir = 1;
  state.hearts = 3;
  state.lives = 1;
  state.deathReason = null;
  state.chaser.x = state.checkpoint.x - 480;
  state.chaser.v = state.level.cfg.chaseSpeed;
  state.lvTime = Math.max(0, state.level.cfg.chaseDelay - 60);
  state.mode = 'play';
  state.modeSteps = 0;
}

function spawnParticle(
  state: GameState,
  x: number,
  y: number,
  kind: 'bubble' | 'spark' | 'puff',
  col: string,
  count: number
): void {
  for (let i = 0; i < count; i++) {
    if (state.parts.length >= 120) state.parts.shift();
    state.parts.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.8) * 4,
      life: 0,
      max: 24 + Math.random() * 16,
      col,
      kind,
      r: 1.5 + Math.random() * 2.5,
    });
  }
}

// Solid ground this far to both sides, so a rescue never drops the player on a ledge edge.
const SAFE_MARGIN = 64;

function rememberSafeSpot(state: GameState): void {
  const p = state.player;
  if (!p.onGround) return;
  const row = Math.floor((p.y + p.h + 1) / TILE_SIZE);
  const solidAt = (x: number) => Boolean(state.level.grid[row]?.[Math.floor(x / TILE_SIZE)]);
  if (solidAt(p.x - SAFE_MARGIN) && solidAt(p.x + p.w + SAFE_MARGIN)) {
    state.safeSpot = { x: p.x, y: p.y };
  }
}

/** A fall costs one heart, not the whole run. */
function rescueFromPit(state: GameState, events: EngineEvent[]): void {
  state.hearts--;
  state.tookDamage = true;
  state.player = { ...createPlayer(state.safeSpot, state.perk), shield: false, inv: INVULN_HURT };
  state.chaser.x = Math.min(state.chaser.x, state.safeSpot.x - PIT_CHASER_GAP);
  state.holdSteps = RESPAWN_PAUSE_STEPS;
  state.walkDir = 1;
  state.shake = 10;
  events.push({ type: 'hurt', x: state.safeSpot.x, y: state.safeSpot.y });
}

/** Turns around at the boss arena walls, so the hero can keep going after the boss. */
function steerWalk(state: GameState): void {
  const b = state.level.boss;
  const p = state.player;
  if (!b?.active || b.dead) state.walkDir = 1;
  else if (p.x + p.w >= b.barC * TILE_SIZE - 2) state.walkDir = -1;
  else if (p.x <= (b.gateC + 1) * TILE_SIZE + 2) state.walkDir = 1;
}

/** The player only presses jump; the walking is added here. */
function autoWalk(state: GameState, input: GameInput): GameInput {
  if (input.jumpJustPressed) state.started = true;
  const walking = state.started && state.holdSteps === 0;
  if (state.holdSteps > 0) state.holdSteps--;
  steerWalk(state);
  return { ...input, left: walking && state.walkDir < 0, right: walking && state.walkDir > 0 };
}

export function stepFixed(
  state: GameState,
  input: GameInput,
  events: EngineEvent[],
  reduceMotion = false
): void {
  state.tick++;
  state.modeSteps++;

  if (reduceMotion) {
    state.hitStopSteps = 0;
  } else if (state.hitStopSteps > 0) {
    state.hitStopSteps--;
    return;
  }

  for (let i = state.parts.length - 1; i >= 0; i--) {
    const q = state.parts[i];
    q.life++;
    q.x += q.vx;
    q.y += q.vy;
    if (q.kind === 'bubble') {
      q.vy = -0.8;
      q.vx *= 0.95;
    } else {
      q.vy += 0.12;
    }
    if (q.life >= q.max) state.parts.splice(i, 1);
  }

  for (let i = state.pops.length - 1; i >= 0; i--) {
    const q = state.pops[i];
    q.t++;
    q.y -= 0.6;
    if (q.t >= 60) state.pops.splice(i, 1);
  }

  for (let i = state.burstBubbles.length - 1; i >= 0; i--) {
    state.burstBubbles[i].life--;
    if (state.burstBubbles[i].life <= 0) state.burstBubbles.splice(i, 1);
  }

  if (state.shake > 0) {
    state.shake *= 0.85;
    if (state.shake < 0.2) state.shake = 0;
  }

  if (state.mode === 'dying') {
    state.player.vy += GRAVITY;
    state.player.y += state.player.vy;
    state.player.anim += 0.3;
    if (state.modeSteps > 55) {
      state.mode = 'gameover';
      state.modeSteps = 0;
    }
    return;
  }

  if (state.mode !== 'play') return;

  const walkInput = autoWalk(state, input);
  // Nothing chases and no time counts until the player starts.
  if (state.started) {
    state.lvTime++;
    state.runTime++;
  }
  const p = state.player;
  const spawner = (x: number, y: number, kind: 'bubble' | 'spark' | 'puff', col: string, count: number) =>
    spawnParticle(state, x, y, kind, col, count);

  stepPlayer(
    p,
    state.level,
    state.perk,
    walkInput,
    state.tick,
    events,
    () => {
      if (state.mode !== 'play') return;
      if (state.hearts > 1) {
        rescueFromPit(state, events);
        return;
      }
      state.hearts = 0;
      state.lives = 0;
      state.deathReason = 'pit';
      state.tookDamage = true;
      state.mode = 'dying';
      state.modeSteps = 0;
      p.vy = -9;
      p.vx = 0;
      state.shake = 10;
      events.push({ type: 'die', x: p.x, y: p.y });
    },
    spawner,
    (bx, by) => {
      if (state.burstBubbles.length >= 6) state.burstBubbles.shift();
      state.burstBubbles.push({ x: bx, y: by, r: 16, life: 150 });
    }
  );

  if (state.player !== p) return; // rescued from a pit this step
  rememberSafeSpot(state);

  // Bounce on player-created Bubble Burst bubbles
  if (p.vy > 0) {
    for (let i = state.burstBubbles.length - 1; i >= 0; i--) {
      const bb = state.burstBubbles[i];
      const dx = p.x + p.w / 2 - bb.x;
      const dy = p.y + p.h - bb.y;
      if (Math.abs(dx) < bb.r + 10 && Math.abs(dy) < bb.r + 6) {
        p.vy = -10.5;
        p.canBurst = true;
        p.sq = -0.22;
        state.burstBubbles.splice(i, 1);
        events.push({ type: 'jump', x: bb.x, y: bb.y });
        spawner(bb.x, bb.y, 'bubble', '#bfefff', 6);
        break;
      }
    }
  }

  stepEnemies(state, input, events, spawner);
  stepBoss(state, input, events, spawner);
  stepChaser(state, events);

  // Power-ups
  for (let i = 0; i < state.level.items.length; i++) {
    const it = state.level.items[i];
    if (it.got) continue;
    if (Math.abs(p.x + p.w / 2 - it.x) > 22 || Math.abs(p.y + p.h / 2 - it.y) > 26) continue;
    it.got = true;
    events.push({ type: 'powerup', x: it.x, y: it.y });
    if (it.type === 'shield') {
      p.shield = true;
      addPopup(state, p.x - 30, p.y - 26, 'BUBBLE SHIELD!', '#bfefff');
      spawner(it.x, it.y, 'bubble', '#bfefff', 10);
    } else {
      p.speedT = SPEED_BOLT_DURATION;
      addPopup(state, p.x - 24, p.y - 26, 'SPEED BOOST!', '#ffe033');
      spawner(it.x, it.y, 'spark', '#ffe033', 10);
    }
  }

  // Pearls
  for (let i = 0; i < state.level.pearls.length; i++) {
    const pearl = state.level.pearls[i];
    if (pearl.got) continue;
    if (Math.abs(p.x + p.w / 2 - pearl.x) < 20 && Math.abs(p.y + p.h / 2 - pearl.y) < 24) {
      pearl.got = true;
      state.pearlsLevel++;
      state.pearlsTotal++;
      state.combo = state.tick - state.lastPearlTick <= COMBO_WINDOW_STEPS ? state.combo + 1 : 1;
      state.lastPearlTick = state.tick;
      if (state.combo >= 3) addPopup(state, pearl.x, pearl.y - 20, `COMBO x${state.combo}`, '#ffe033');
      events.push({ type: 'coin', x: pearl.x, y: pearl.y });
      spawner(pearl.x, pearl.y, 'spark', '#ffd24a', 5);
      if (state.pearlsTotal % 25 === 0 && state.hearts < 3) {
        state.hearts++;
        events.push({ type: '1up', x: p.x, y: p.y - 20 });
        addPopup(state, p.x - 24, p.y - 24, '+1 HEART!', '#7dff7d');
      }
    }
  }

  // Hidden Glow Shells
  for (let i = 0; i < state.level.shells.length; i++) {
    const sh = state.level.shells[i];
    if (sh.got) continue;
    if (Math.abs(p.x + p.w / 2 - sh.x) < 24 && Math.abs(p.y + p.h / 2 - sh.y) < 26) {
      sh.got = true;
      state.shellsCollected++;
      events.push({ type: 'powerup', x: sh.x, y: sh.y });
      spawner(sh.x, sh.y, 'spark', '#7dffe8', 12);
      addPopup(state, sh.x - 24, sh.y - 20, 'GLOW SHELL!', '#7dffe8');
    }
  }

  // Checkpoints
  for (let i = 0; i < state.level.checkpoints.length; i++) {
    const cp = state.level.checkpoints[i];
    if (!cp.on && p.x > cp.x) {
      cp.on = true;
      state.hasCheckpoint = true;
      state.checkpoint = { x: cp.x, y: cp.y - 30 };
      events.push({ type: 'checkpoint', x: cp.x, y: cp.y - 40 });
      addPopup(state, cp.x - 30, cp.y - 90, 'CHECKPOINT!', '#7dffe8');
    }
  }

  // Goal
  if (p.x + p.w > state.level.goalX + 10 && state.mode === 'play') {
    state.mode = 'clear';
    state.modeSteps = 0;
    events.push({ type: 'win', x: state.level.goalX, y: GROUND_Y - 40 });
    spawner(state.level.goalX + 20, GROUND_Y - 80, 'spark', '#ffd24a', 30);
  }

  // Camera with look-ahead
  const maxCam = Math.max(0, state.level.length * TILE_SIZE - VIEW_WIDTH);
  state.camTargetX = Math.max(0, Math.min(maxCam, p.x - 300 + p.vx * 18));
  state.camX += (state.camTargetX - state.camX) * 0.12;
}

export function stepGame(
  state: GameState,
  input: GameInput,
  dtMs: number,
  reduceMotion = false
): EngineEvent[] {
  const clampedDt = Math.min(Math.max(0, dtMs), MAX_FRAME_DT_MS);
  state.accumulatorMs += clampedDt;
  const events: EngineEvent[] = [];
  let firstStep = true;

  while (state.accumulatorMs >= FIXED_DT_MS) {
    stepFixed(
      state,
      firstStep ? input : { ...input, jumpJustPressed: false },
      events,
      reduceMotion
    );
    firstStep = false;
    state.accumulatorMs -= FIXED_DT_MS;
  }
  // A press is consumed only once a step has seen it. Some frames run no step
  // (timing jitter, 120 Hz screens) and must carry it to the next one.
  if (!firstStep) input.jumpJustPressed = false;

  return events;
}
