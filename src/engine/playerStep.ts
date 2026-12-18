import {
  ACCEL_AIR,
  ACCEL_GROUND,
  COYOTE_STEPS,
  FRICTION_AIR,
  FRICTION_GROUND,
  GLIDE_MAX_FALL,
  GLIDE_MAX_STEPS,
  GRAVITY,
  JUMP_BUFFER_STEPS,
  JUMP_CUT_VELOCITY,
  JUMP_VELOCITY,
  MAX_FALL,
  PERK_JUMP_MULT,
  PERK_SPEED_MULT,
  PLAYER_HEIGHT,
  PLAYER_WIDTH,
  RUN_MAX,
  SPEED_BOLT_ACCEL_MULT,
  SPEED_BOLT_MULT,
  SWIM_ACCEL,
  SWIM_DIVE_ACCEL,
  SWIM_DIVE_MAX_FALL,
  SWIM_FRICTION,
  SWIM_GRAVITY,
  SWIM_HOLD_ACCEL,
  SWIM_HOLD_MAX_UP,
  SWIM_MAX_FALL,
  SWIM_MAX_SPEED,
  SWIM_STROKE_VELOCITY,
  VIEW_HEIGHT,
} from '@/content/tuning';
import type { CharacterPerk } from '@/content/characters';
import { isInWaterX, moveEntityX, moveEntityY } from '@/engine/physics';
import type { EngineEvent, GameInput, LevelData, PlayerState } from '@/engine/types';

export function createPlayer(spawn: { x: number; y: number }, perk: CharacterPerk): PlayerState {
  return {
    x: spawn.x,
    y: spawn.y,
    w: PLAYER_WIDTH,
    h: PLAYER_HEIGHT,
    vx: 0,
    vy: 0,
    onGround: false,
    face: 1,
    anim: 0,
    inv: 0,
    stun: 0,
    coyote: 0,
    jumpBuf: 0,
    jumping: false,
    canBurst: true,
    inWater: false,
    wasInWater: false,
    shield: perk === 'shield',
    speedT: 0,
    glideT: GLIDE_MAX_STEPS,
    skidding: false,
    gliding: false,
    landSquashT: 0,
    jumpAnticipationT: 0,
    stompBounceT: 0,
    idleSteps: 0,
    blinkSteps: 0,
    hurtFlashT: 0,
    scared: false,
    sq: 0,
  };
}

export function stepPlayer(
  p: PlayerState,
  level: LevelData,
  perk: CharacterPerk,
  input: GameInput,
  tick: number,
  events: EngineEvent[],
  onDie: () => void,
  spawnParticle: (x: number, y: number, kind: 'bubble' | 'spark' | 'puff', col: string, count: number) => void,
  onBurst?: (x: number, y: number) => void
): void {
  const prevInWater = p.inWater;
  const w = isInWaterX(level.water, p.x + p.w / 2);
  p.wasInWater = prevInWater;
  p.inWater = w;

  if (w !== prevInWater) {
    events.push({ type: 'splash', x: p.x + p.w / 2, y: p.y + p.h });
    spawnParticle(p.x + p.w / 2, p.y + p.h, 'bubble', '#ffffff', 6);
  }

  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const boost = p.speedT > 0;
  if (boost) p.speedT--;

  const baseAccel = w ? SWIM_ACCEL : p.onGround ? ACCEL_GROUND : ACCEL_AIR;
  const acc = baseAccel * (boost ? SPEED_BOLT_ACCEL_MULT : 1);
  const maxSpeed =
    (w ? SWIM_MAX_SPEED : RUN_MAX) *
    (boost ? SPEED_BOLT_MULT : 1) *
    (perk === 'speed' ? PERK_SPEED_MULT : 1);

  if (boost && tick % 3 === 0) {
    spawnParticle(p.x + p.w / 2 - p.face * 8, p.y + 20, 'spark', '#ffe033', 1);
  }

  if (p.stun > 0) {
    p.stun--;
    p.skidding = false;
  } else {
    if (dir !== 0) {
      p.skidding = p.onGround && !w && dir !== Math.sign(p.vx) && Math.abs(p.vx) > 1.2;
      p.vx += dir * acc;
      p.face = dir as -1 | 1;
    } else {
      p.skidding = false;
      p.vx *= w ? SWIM_FRICTION : p.onGround ? FRICTION_GROUND : FRICTION_AIR;
    }
    if (p.vx > maxSpeed) p.vx = maxSpeed;
    if (p.vx < -maxSpeed) p.vx = -maxSpeed;
  }

  if (Math.abs(p.vx) < 0.04) p.vx = 0;

  p.coyote = p.onGround ? COYOTE_STEPS : Math.max(0, p.coyote - 1);
  if (input.jumpJustPressed) {
    p.jumpBuf = JUMP_BUFFER_STEPS;
  } else if (p.jumpBuf > 0) {
    p.jumpBuf--;
  }

  p.gliding = false;

  if (w) {
    p.canBurst = true;
    if (p.jumpBuf > 0) {
      p.vy = SWIM_STROKE_VELOCITY;
      p.jumpBuf = 0;
      events.push({ type: 'swim', x: p.x + p.w / 2, y: p.y + 4 });
      spawnParticle(p.x + p.w / 2, p.y + 4, 'bubble', '#ffffff', 4);
    } else if (input.jump) {
      p.vy = Math.max(p.vy - SWIM_HOLD_ACCEL, SWIM_HOLD_MAX_UP);
      if (tick % 9 === 0) {
        spawnParticle(p.x + p.w / 2, p.y + 4, 'bubble', '#ffffff', 1);
      }
    }
    const diving = input.down && !input.jump;
    p.vy += diving ? SWIM_GRAVITY + SWIM_DIVE_ACCEL : SWIM_GRAVITY;
    const sinkLimit = diving ? SWIM_DIVE_MAX_FALL : SWIM_MAX_FALL;
    if (p.vy > sinkLimit) p.vy = sinkLimit;
  } else {
    if (p.jumpBuf > 0 && p.coyote > 0) {
      p.vy = perk === 'jump' ? JUMP_VELOCITY * PERK_JUMP_MULT : JUMP_VELOCITY;
      p.jumpBuf = 0;
      p.coyote = 0;
      p.jumping = true;
      p.sq = -0.22;
      p.jumpAnticipationT = 5;
      events.push({ type: 'jump', x: p.x + p.w / 2, y: p.y + p.h });
      spawnParticle(p.x + p.w / 2, p.y + p.h, 'puff', '#fff6c8', 4);
    } else if (input.jumpJustPressed && !p.onGround && p.coyote === 0 && p.canBurst) {
      // Signature move: Bubble Burst (one mid-air upward dash per jump)
      p.canBurst = false;
      p.jumpBuf = 0;
      p.jumping = false;
      p.vy = -8.5;
      p.sq = -0.25;
      events.push({ type: 'swim', x: p.x + p.w / 2, y: p.y + p.h });
      spawnParticle(p.x + p.w / 2, p.y + p.h, 'bubble', '#bfefff', 8);
      if (onBurst) onBurst(p.x + p.w / 2, p.y + p.h + 6);
    }
    if (!input.jump && p.vy < JUMP_CUT_VELOCITY && p.jumping) {
      p.vy = JUMP_CUT_VELOCITY;
    }
    // Holding down on the way down drops twice as fast.
    p.vy += input.down && !input.jump && p.vy > 0 ? GRAVITY * 2 : GRAVITY;
    if (p.vy > MAX_FALL) p.vy = MAX_FALL;
    if (p.onGround) {
      p.glideT = GLIDE_MAX_STEPS;
    }
    if (perk === 'glide' && input.jump && p.vy > GLIDE_MAX_FALL && p.glideT > 0) {
      p.vy = GLIDE_MAX_FALL;
      p.glideT--;
      p.gliding = true;
      if (tick % 6 === 0) {
        spawnParticle(p.x + p.w / 2, p.y + 4, 'bubble', '#ffffff', 1);
      }
    }
  }

  if (p.vy >= 0) p.jumping = false;

  const wasAir = !p.onGround;
  const fallSpeed = p.vy;

  moveEntityX(p, level.grid, level.length);
  moveEntityY(p, level.grid, level.length);

  if (p.onGround) {
    p.canBurst = true;
  }
  if (p.onGround && wasAir && fallSpeed > 5) {
    events.push({ type: 'land', x: p.x + p.w / 2, y: p.y + p.h });
    spawnParticle(p.x + p.w / 2, p.y + p.h, 'puff', '#fff6c8', 5);
  }
  if (p.onGround && wasAir && fallSpeed > 2.5) {
    p.sq = Math.min(0.32, fallSpeed * 0.03);
    p.landSquashT = 8;
  }

  if (w && p.y < 0) {
    p.y = 0;
    if (p.vy < 0) p.vy = 0;
  }

  p.sq *= 0.8;
  if (p.landSquashT > 0) p.landSquashT--;
  if (p.jumpAnticipationT > 0) p.jumpAnticipationT--;
  if (p.stompBounceT > 0) p.stompBounceT--;
  if (p.hurtFlashT > 0) p.hurtFlashT--;

  const still = p.onGround && Math.abs(p.vx) < 0.1 && !input.left && !input.right && !input.jump;
  p.idleSteps = still ? p.idleSteps + 1 : 0;

  p.anim += Math.abs(p.vx) * 0.35 + 0.08;
  if (p.inv > 0) p.inv--;

  if (p.y > VIEW_HEIGHT + 40) {
    onDie();
  }
}
