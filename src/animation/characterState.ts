import type { PlayMode, PlayerState } from '@/engine/types';

export type HeroAnimState =
  | 'idle'
  | 'fidget'
  | 'run'
  | 'skid'
  | 'jump_anticipation'
  | 'rise'
  | 'fall'
  | 'land_squash'
  | 'swim_stroke'
  | 'swim_drift'
  | 'glide'
  | 'stomp_bounce'
  | 'hurt'
  | 'defeat'
  | 'win';

export type MouthKind = 'smile' | 'open' | 'o' | 'happy' | 'grit';

export interface RigPose {
  scaleX: number;
  scaleY: number;
  bodyTilt: number;
  armL: number;
  armR: number;
  legL: number;
  legR: number;
  liftL: number;
  liftR: number;
  accessoryLag: number;
  blink: boolean;
  eyeScale: number;
  pupilX: number;
  pupilY: number;
  browTilt: number;
  mouth: MouthKind;
}

export function resolveHeroAnimState(player: PlayerState, mode: PlayMode): HeroAnimState {
  if (mode === 'dying' || mode === 'gameover') return 'defeat';
  if (mode === 'clear' || mode === 'win') return 'win';
  if (player.hurtFlashT > 0 || player.stun > 0) return 'hurt';
  if (player.stompBounceT > 0) return 'stomp_bounce';
  if (player.gliding) return 'glide';
  if (player.inWater) {
    return player.vy < -1.2 ? 'swim_stroke' : 'swim_drift';
  }
  if (!player.onGround) {
    if (player.jumpAnticipationT > 0) return 'jump_anticipation';
    return player.vy < 0 ? 'rise' : 'fall';
  }
  if (player.landSquashT > 0) return 'land_squash';
  if (player.skidding) return 'skid';
  if (Math.abs(player.vx) > 0.4) return 'run';
  if (player.idleSteps > 240) return 'fidget';
  return 'idle';
}

export function computeHeroPose(
  animState: HeroAnimState,
  player: PlayerState,
  tick: number
): RigPose {
  const breathe = Math.sin(tick * 0.09) * 0.035;
  const blink = (tick % 190) > 183 && animState !== 'hurt' && animState !== 'defeat';
  const lookDanger = player.scared ? -1.1 : 1.2;

  let scaleX = 1 + player.sq + breathe;
  let scaleY = 1 - player.sq - breathe;
  let bodyTilt = 0;
  let armL = 0;
  let armR = 0;
  let legL = 0;
  let legR = 0;
  let liftL = 0;
  let liftR = 0;
  let accessoryLag = -player.vx * 1.4 + Math.sin(tick * 0.2) * 1.5;
  let eyeScale = player.scared ? 1.18 : 1;
  let pupilX = lookDanger;
  let pupilY = 0;
  let browTilt = player.scared ? -0.35 : 0;
  let mouth: MouthKind = player.scared ? 'o' : 'smile';

  switch (animState) {
    case 'fidget': {
      const wave = Math.sin(tick * 0.32);
      armR = -1.2 + wave * 0.4;
      bodyTilt = wave * 0.06;
      mouth = 'happy';
      break;
    }
    case 'run': {
      const sw = Math.sin(player.anim);
      const strideBounce = Math.abs(Math.cos(player.anim));
      legL = sw * 4.5;
      legR = -sw * 4.5;
      liftL = Math.max(0, Math.cos(player.anim));
      liftR = Math.max(0, -Math.cos(player.anim));
      armL = -sw * 0.75;
      armR = sw * 0.75;
      scaleX = 1 - strideBounce * 0.05;
      scaleY = 1 + strideBounce * 0.06;
      bodyTilt = 0.09 + sw * 0.03;
      accessoryLag = -3 - Math.abs(sw) * 2.5;
      break;
    }
    case 'skid': {
      bodyTilt = -0.14;
      scaleX = 1.08;
      scaleY = 0.92;
      browTilt = 0.25;
      mouth = 'grit';
      break;
    }
    case 'jump_anticipation': {
      scaleX = 1.18;
      scaleY = 0.82;
      armL = 0.4;
      armR = 0.4;
      break;
    }
    case 'rise': {
      liftL = 0.7;
      liftR = 0.2;
      legL = -2;
      legR = 2;
      scaleX = 0.88;
      scaleY = 1.14;
      armL = -0.9;
      armR = -0.9;
      pupilY = -0.8;
      mouth = 'open';
      break;
    }
    case 'fall': {
      scaleX = 0.94;
      scaleY = 1.06;
      armL = -0.4;
      armR = -0.4;
      pupilY = 1.0;
      break;
    }
    case 'land_squash': {
      scaleX = 1.2;
      scaleY = 0.82;
      break;
    }
    case 'swim_stroke': {
      const stroke = Math.sin(tick * 0.45);
      bodyTilt = 0.22;
      armL = -0.8 + stroke * 0.6;
      armR = -0.8 - stroke * 0.6;
      legL = stroke * 3;
      legR = -stroke * 3;
      mouth = 'o';
      break;
    }
    case 'swim_drift': {
      bodyTilt = 0.14;
      armL = Math.sin(tick * 0.12) * 0.3;
      armR = -Math.sin(tick * 0.12) * 0.3;
      break;
    }
    case 'glide': {
      scaleX = 1.22;
      scaleY = 0.9;
      armL = -0.7;
      armR = -0.7;
      mouth = 'o';
      break;
    }
    case 'stomp_bounce': {
      scaleX = 0.86;
      scaleY = 1.16;
      mouth = 'happy';
      break;
    }
    case 'hurt': {
      bodyTilt = -0.2;
      eyeScale = 0.7;
      browTilt = -0.45;
      mouth = 'open';
      break;
    }
    case 'defeat': {
      bodyTilt = Math.sin(tick * 0.3) * 0.4;
      mouth = 'open';
      break;
    }
    case 'win': {
      const dance = Math.sin(tick * 0.28);
      scaleY = 1 + Math.abs(dance) * 0.1;
      armL = -1.1 + dance * 0.5;
      armR = -1.1 - dance * 0.5;
      mouth = 'happy';
      pupilY = -0.5;
      break;
    }
    default:
      break;
  }

  return {
    scaleX,
    scaleY,
    bodyTilt,
    armL,
    armR,
    legL,
    legR,
    liftL,
    liftR,
    accessoryLag,
    blink,
    eyeScale,
    pupilX,
    pupilY,
    browTilt,
    mouth,
  };
}
