import { INVULN_HURT, INVULN_SHIELD_POP, STUN_HURT } from '@/content/tuning';
import { rectsOverlap } from '@/engine/physics';
import type { DeathReason, EngineEvent, GameInput, GameState } from '@/engine/types';

export function addPopup(state: GameState, x: number, y: number, txt: string, col = '#ffffff'): void {
  if (state.pops.length >= 24) state.pops.shift();
  state.pops.push({ x, y, txt, t: 0, col });
}

export function loseLife(state: GameState, events: EngineEvent[], reason: DeathReason = 'pit'): void {
  if (state.mode !== 'play') return;
  state.hearts = 0;
  state.lives = 0;
  state.deathReason = reason;
  state.tookDamage = true;
  state.mode = 'dying';
  state.modeSteps = 0;
  state.player.vy = -9;
  state.player.vx = 0;
  state.shake = 10;
  events.push({ type: 'die', x: state.player.x, y: state.player.y });
}

export function hurtPlayer(
  state: GameState,
  fromX: number,
  events: EngineEvent[],
  spawnParticle: (x: number, y: number, kind: 'bubble' | 'spark' | 'puff', col: string, count: number) => void,
  reason: DeathReason = 'crab'
): void {
  const p = state.player;
  if (p.inv > 0 || state.mode !== 'play') return;

  if (p.shield) {
    p.shield = false;
    p.inv = INVULN_SHIELD_POP;
    state.shake = 5;
    events.push({ type: 'stomp', x: p.x + p.w / 2, y: p.y + p.h / 2 });
    spawnParticle(p.x + p.w / 2, p.y + p.h / 2, 'bubble', '#bfefff', 12);
    addPopup(state, p.x - 8, p.y - 18, 'POP!', '#bfefff');
    return;
  }

  state.hearts--;
  state.tookDamage = true;
  events.push({ type: 'hurt', x: p.x + p.w / 2, y: p.y + p.h / 2 });
  state.shake = 8;
  p.inv = INVULN_HURT;
  p.stun = STUN_HURT;
  p.hurtFlashT = 22;
  p.vy = -6;
  p.vx = p.x + p.w / 2 < fromX ? -4 : 4;

  if (state.hearts <= 0) {
    loseLife(state, events, reason);
  }
}

export function stepEnemies(
  state: GameState,
  input: GameInput,
  events: EngineEvent[],
  spawnParticle: (x: number, y: number, kind: 'bubble' | 'spark' | 'puff', col: string, count: number) => void
): void {
  const p = state.player;
  const lv = state.level;

  // Crabs
  for (let i = 0; i < lv.crabs.length; i++) {
    const c = lv.crabs[i];
    if (c.deadSteps > 0) {
      c.deadSteps++;
      continue;
    }
    c.x += c.vx;
    if (c.x < c.minX) {
      c.x = c.minX;
      c.vx = Math.abs(c.vx);
    }
    if (c.x + c.w > c.maxX) {
      c.x = c.maxX - c.w;
      c.vx = -Math.abs(c.vx);
    }
    if (state.mode === 'play' && rectsOverlap(p, c, 3)) {
      if (p.vy > 0 && p.y + p.h - c.y < 16) {
        c.deadSteps = 1;
        p.vy = input.jump ? -11 : -8;
        p.jumping = input.jump;
        p.stompBounceT = 10;
        state.hitStopSteps = 4;
        events.push({ type: 'stomp', x: c.x + c.w / 2, y: c.y + 10 });
        spawnParticle(c.x + 14, c.y + 10, 'spark', '#ff6a4d', 8);
        addPopup(state, c.x, c.y - 6, 'STOMP!', '#ffe033');
      } else {
        hurtPlayer(state, c.x + c.w / 2, events, spawnParticle, 'crab');
      }
    }
  }

  // Urchins
  for (let i = 0; i < lv.urchins.length; i++) {
    const u = lv.urchins[i];
    if (state.mode === 'play' && rectsOverlap(p, u, 5)) {
      hurtPlayer(state, u.x + u.w / 2, events, spawnParticle, 'urchin');
    }
  }

  // Jellyfish
  for (let i = 0; i < lv.jellies.length; i++) {
    const j = lv.jellies[i];
    j.y = j.y0 + Math.sin(state.tick * j.spd + j.ph) * j.amp;
    if (state.mode === 'play' && rectsOverlap(p, j, 5)) {
      hurtPlayer(state, j.x + j.w / 2, events, spawnParticle, 'jelly');
    }
  }

  // Darting Eels (warn before lunging)
  for (let i = 0; i < lv.eels.length; i++) {
    const e = lv.eels[i];
    if (e.state === 'idle') {
      const dx = p.x - e.x;
      if (Math.abs(dx) < 180 && Math.abs(p.y - e.y) < 90) {
        e.state = 'warn';
        e.timer = 36;
        e.dir = dx >= 0 ? 1 : -1;
      }
    } else if (e.state === 'warn') {
      e.timer--;
      if (e.timer <= 0) {
        e.state = 'lunge';
        e.timer = 24;
        e.vx = e.dir * 4.5;
      }
    } else if (e.state === 'lunge') {
      e.x += e.vx;
      e.timer--;
      if (e.timer <= 0) {
        e.state = 'recover';
        e.timer = 45;
        e.vx = 0;
      }
    } else {
      e.x += (e.homeX - e.x) * 0.08;
      e.timer--;
      if (e.timer <= 0) {
        e.x = e.homeX;
        e.state = 'idle';
      }
    }

    if (state.mode === 'play' && rectsOverlap(p, e, 4)) {
      hurtPlayer(state, e.x + e.w / 2, events, spawnParticle, 'eel');
    }
  }
}
