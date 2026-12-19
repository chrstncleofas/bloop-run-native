export const VIEW_WIDTH = 800;
export const VIEW_HEIGHT = 448;
export const TILE_SIZE = 32;
export const ROWS = 14;
export const GROUND_ROW = 12;
export const GROUND_Y = GROUND_ROW * TILE_SIZE;

export const FIXED_FPS = 60;
export const FIXED_DT_MS = 1000 / FIXED_FPS;
export const MAX_FRAME_DT_MS = 100;

export const PLAYER_WIDTH = 22;
export const PLAYER_HEIGHT = 30;

export const GRAVITY = 0.55;
export const MAX_FALL = 11;
export const JUMP_VELOCITY = -11;
export const JUMP_CUT_VELOCITY = -8;

export const RUN_MAX = 3.2; // the hero walks on its own, so a little slower to leave time to react
export const ACCEL_GROUND = 0.5;
export const ACCEL_AIR = 0.34;
export const FRICTION_GROUND = 0.78;
export const FRICTION_AIR = 0.94;

export const COYOTE_STEPS = 10;
export const JUMP_BUFFER_STEPS = 10;

export const SWIM_GRAVITY = 0.28;
export const SWIM_MAX_FALL = 3.4;
export const SWIM_MAX_SPEED = 2.2;
export const SWIM_ACCEL = 0.22;
export const SWIM_FRICTION = 0.95;
export const SWIM_STROKE_VELOCITY = -5;
export const SWIM_HOLD_ACCEL = 0.5;
/** Highest the hero can swim, so mashing JUMP never pins them to the top of the screen. */
export const SWIM_CEILING_Y = 112;
export const SWIM_HOLD_MAX_UP = -3.0;

export const GLIDE_MAX_FALL = 1.5;
export const GLIDE_MAX_STEPS = 60;

export const SPEED_BOLT_DURATION = 600;
export const SPEED_BOLT_MULT = 1.45;
export const SPEED_BOLT_ACCEL_MULT = 1.5;

export const PERK_SPEED_MULT = 1.2;
export const PERK_JUMP_MULT = 1.15;

export const INVULN_SHIELD_POP = 70;
export const INVULN_HURT = 150;
export const COMBO_WINDOW_STEPS = 90; // pickups closer together than this chain
export const STUN_HURT = 14;
export const PIT_CHASER_GAP = 320; // head start over the chaser after a pit rescue
/** Standing still after a respawn, to see what comes next. */
export const RESPAWN_PAUSE_STEPS = 60;
export const TIME_TARGET_SECONDS = [65, 95, 135]; // per stage, for the speed star
