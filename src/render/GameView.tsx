import { Canvas, Group, Picture, Skia } from '@shopify/react-native-skia';
import { LinearGradient } from 'expo-linear-gradient';
import { useKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  BackHandler,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown, useSharedValue, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { playCharacterVoice, playEngineEvents, preloadAudio, stopAllVoices } from '@/audio/soundManager';
import { getCharacterById } from '@/content/characters';
import { TIME_TARGET_SECONDS, VIEW_HEIGHT, VIEW_WIDTH } from '@/content/tuning';
import { rateRun, tutorialHint } from '@/engine/goals';
import { buildLevel } from '@/engine/levelGen';
import { createGameState, respawnAtCheckpoint, stepGame } from '@/engine/step';
import type { DeathReason, GameInput, PlayMode } from '@/engine/types';
import { TouchControls } from '@/input/TouchControls';
import { renderGamePicture } from '@/render/gameRenderer';
import { LEVEL_THEMES } from '@/render/levelTheme';
import { useGameStore } from '@/store/useGameStore';
import { safeBack } from '@/utils/navigation';

interface HudSnapshot {
  hearts: number;
  pearls: number;
  shells: number;
  mode: PlayMode;
  progress: number;
  bossActive: boolean;
  bossHp: number;
  banner: string | null;
  deathReason: DeathReason;
  hasCheckpoint: boolean;
  clearSeconds: number;
  tookDamage: boolean;
  toast: { key: string; text: string; color: string } | null;
}

function formatDeathReason(reason: DeathReason): string {
  switch (reason) {
    case 'chaser':
      return 'Caught by the Alaskan Bull Worm! Keep moving ahead.';
    case 'pit':
      return 'Fell into an abyssal trench! Time your jump at the edge.';
    case 'crab':
      return 'Pinched by a Chum-Bot Crab! Jump on top to stomp it.';
    case 'urchin':
      return 'Poked by a Bikini Urchin! Leap over purple spines.';
    case 'jelly':
      return 'Stung by a King Jellyfish! Wait for its bobbing pattern.';
    case 'eel':
      return 'Zapped by a Rock Bottom Eel! Watch for its yellow flash.';
    case 'boss':
      return 'Smacked by Robo-Plankton! Use the side ledges to stomp his crown.';
    default:
      return 'Try again!';
  }
}

function StarRow({ levelIndex, hud }: { levelIndex: number; hud: HudSnapshot }) {
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const run = rateRun(levelIndex, hud.shells, hud.clearSeconds, hud.tookDamage);
  const stars = [
    { earned: run.allShells, label: `SHELLS ${hud.shells}/3` },
    { earned: run.fast, label: `${hud.clearSeconds}s / ${TIME_TARGET_SECONDS[levelIndex]}s` },
    { earned: run.noDamage, label: 'NO HITS' },
  ];
  return (
    <View style={styles.starRow}>
      {stars.map((star, i) => (
        <Animated.View
          entering={reduceMotion ? undefined : ZoomIn.delay(250 + i * 250).springify()}
          key={star.label}
          style={styles.star}
          accessible
          accessibilityLabel={`${star.label}: ${star.earned ? 'earned' : 'not earned'}`}
        >
          <Text style={[styles.starIcon, !star.earned && styles.starMissed]}>
            {star.earned ? '★' : '☆'}
          </Text>
          <Text style={styles.starLabel}>{star.label}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

export interface GameViewProps {
  levelIndex: number;
}

export default function GameView({ levelIndex }: GameViewProps) {
  // Web rejects the release if the wake lock never activated (hidden tab, fast stage change).
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  useEffect(() => {
    pausedRef.current = paused;
    if (paused) stopAllVoices();
  }, [paused]);

  const selectedId = useGameStore((s) => s.selectedId);
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);
  const hapticsEnabled = useGameStore((s) => s.settings.hapticsEnabled);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const addPearls = useGameStore((s) => s.addPearls);
  const recordLevelResult = useGameStore((s) => s.recordLevelResult);
  const markMet = useGameStore((s) => s.markMet);
  const selectedChar = getCharacterById(selectedId);

  useEffect(() => {
    preloadAudio(selectedChar.id);
    playCharacterVoice(selectedChar.id, 'cheer', soundEnabled);
    return () => {
      stopAllVoices();
    };
  }, [selectedChar.id, soundEnabled]);

  const gameStateRef = useRef(createGameState(buildLevel(levelIndex), levelIndex, selectedChar.perk));
  const savedClearRef = useRef(false);
  const inputRef = useRef<GameInput>({
    left: false,
    right: false,
    jump: false,
    jumpJustPressed: false,
    down: false,
  });

  const handleLeftChange = useCallback((pressed: boolean) => {
    inputRef.current.left = pressed;
  }, []);

  const handleRightChange = useCallback((pressed: boolean) => {
    inputRef.current.right = pressed;
  }, []);

  const handleDownChange = useCallback((pressed: boolean) => {
    inputRef.current.down = pressed;
  }, []);

  const handleJumpChange = useCallback((pressed: boolean) => {
    if (pressed && !inputRef.current.jump) {
      inputRef.current.jumpJustPressed = true;
    }
    inputRef.current.jump = pressed;
  }, []);

  const [hud, setHud] = useState<HudSnapshot>({
    hearts: 3,
    pearls: 0,
    shells: 0,
    mode: 'play',
    progress: 0,
    bossActive: false,
    bossHp: 3,
    banner: `STAGE ${levelIndex + 1}: ${buildLevel(levelIndex).cfg.name.toUpperCase()}`,
    deathReason: null,
    hasCheckpoint: false,
    clearSeconds: 0,
    tookDamage: false,
    toast: null,
  });

  const showKeyboardHint =
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    !('ontouchstart' in window || navigator.maxTouchPoints > 0);

  const emptyPicture = useMemo(() => {
    const rec = Skia.PictureRecorder();
    rec.beginRecording(Skia.XYWHRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT));
    return rec.finishRecordingAsPicture();
  }, []);

  const pictureSV = useSharedValue(emptyPicture);

  const scale = Math.min(width / VIEW_WIDTH, height / VIEW_HEIGHT);
  const offsetX = (width - VIEW_WIDTH * scale) / 2;
  const offsetY = (height - VIEW_HEIGHT * scale) / 2;
  const transform = useMemo(
    () => [{ translateX: offsetX }, { translateY: offsetY }, { scale }],
    [offsetX, offsetY, scale]
  );

  const clearInputs = useCallback(() => {
    inputRef.current.left = false;
    inputRef.current.right = false;
    inputRef.current.jump = false;
    inputRef.current.jumpJustPressed = false;
    inputRef.current.down = false;
  }, []);

  // Optional keyboard controls on Web for browser testing
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') handleLeftChange(true);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') handleRightChange(true);
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') handleJumpChange(true);
      if (e.code === 'ArrowDown' || e.code === 'KeyS') handleDownChange(true);
      if (e.code === 'KeyP' && gameStateRef.current.mode === 'play') setPaused((p) => !p);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') handleLeftChange(false);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') handleRightChange(false);
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') handleJumpChange(false);
      if (e.code === 'ArrowDown' || e.code === 'KeyS') handleDownChange(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleLeftChange, handleRightChange, handleJumpChange, handleDownChange]);

  // Pause on app background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') {
        clearInputs();
        setPaused(true);
      }
    });
    return () => sub.remove();
  }, [clearInputs]);

  // Android hardware back button pauses during gameplay
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!pausedRef.current && gameStateRef.current.mode === 'play') {
        clearInputs();
        setPaused(true);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [clearInputs]);

  // Fixed-timestep 60Hz loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = 0;

    const frame = (ts: number) => {
      rafId = requestAnimationFrame(frame);
      if (lastTs === 0) lastTs = ts;
      const dt = ts - lastTs;
      lastTs = ts;

      const state = gameStateRef.current;
      if (!pausedRef.current) {
        const events = stepGame(state, inputRef.current, dt, reduceMotion);
        playEngineEvents(events, soundEnabled, hapticsEnabled, selectedChar.id);

        for (let i = 0; i < events.length; i++) {
          if (events[i].type === 'coin') {
            addPearls(1);
          } else if (events[i].type === 'checkpoint') {
            markMet(['gary']);
          } else if (events[i].type === 'roar') {
            markMet(state.level.boss?.active ? ['king_claw'] : ['gloom_maw']);
          } else if (events[i].type === 'win' && !savedClearRef.current) {
            savedClearRef.current = true;
            const sec = Math.max(1, Math.round(state.runTime / 60));
            recordLevelResult(levelIndex, state.shellsCollected, sec, state.tookDamage);
          }
        }

        const pct = Math.min(100, Math.max(0, Math.round((state.player.x / state.level.goalX) * 100)));
        const bActive = Boolean(state.level.boss?.active && !state.level.boss?.dead);
        const bHp = state.level.boss?.hp ?? 0;

        let banner: string | null = null;
        if (state.lvTime < 110) {
          banner = `STAGE ${levelIndex + 1}: ${state.level.cfg.name.toUpperCase()}`;
        } else if (
          state.lvTime >= state.level.cfg.chaseDelay &&
          state.lvTime < state.level.cfg.chaseDelay + 90
        ) {
          banner = 'RUN!! ALASKAN BULL WORM!';
        } else if (state.level.boss && state.level.boss.intro > 0) {
          banner = 'ROBO-PLANKTON! STOMP HIS CROWN 3 TIMES!';
        } else {
          banner = tutorialHint(levelIndex, state.player.x - state.level.spawn.x);
        }

        const pop = state.pops[state.pops.length - 1];
        const toast = pop
          ? { key: `${pop.txt}-${state.tick - pop.t}`, text: pop.txt, color: pop.col }
          : null;

        const clearSec = Math.max(1, Math.round(state.runTime / 60));

        setHud((prev) => {
          if (
            prev.hearts === state.hearts &&
            prev.pearls === state.pearlsLevel &&
            prev.shells === state.shellsCollected &&
            prev.mode === state.mode &&
            prev.progress === pct &&
            prev.bossActive === bActive &&
            prev.bossHp === bHp &&
            prev.banner === banner &&
            prev.toast?.key === toast?.key &&
            prev.deathReason === state.deathReason &&
            prev.hasCheckpoint === state.hasCheckpoint
          ) {
            return prev;
          }
          return {
            hearts: state.hearts,
            pearls: state.pearlsLevel,
            shells: state.shellsCollected,
            mode: state.mode,
            progress: pct,
            bossActive: bActive,
            bossHp: bHp,
            banner,
            deathReason: state.deathReason,
            hasCheckpoint: state.hasCheckpoint,
            clearSeconds: clearSec,
            tookDamage: state.tookDamage,
            toast,
          };
        });
      }

      pictureSV.value = renderGamePicture(state, selectedChar.id, reduceMotion);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [
    pictureSV,
    selectedChar.id,
    reduceMotion,
    soundEnabled,
    hapticsEnabled,
    addPearls,
    recordLevelResult,
    markMet,
    levelIndex,
  ]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={LEVEL_THEMES[levelIndex].sky}
        locations={LEVEL_THEMES[levelIndex].stops}
        style={StyleSheet.absoluteFill}
      />
      <Canvas style={styles.canvas}>
        <Group transform={transform}>
          <Picture picture={pictureSV} />
        </Group>
      </Canvas>

      {hud.mode === 'play' && !paused && hud.toast && (
        <Animated.View
          key={hud.toast.key}
          entering={reduceMotion ? undefined : ZoomIn.duration(180)}
          style={styles.toastWrap}
          pointerEvents="none"
        >
          <Text style={[styles.toastText, { color: hud.toast.color }]}>{hud.toast.text}</Text>
        </Animated.View>
      )}

      {hud.mode === 'play' && !paused && (
        <TouchControls
          onLeftChange={handleLeftChange}
          onRightChange={handleRightChange}
          onJumpChange={handleJumpChange}
          onDownChange={handleDownChange}
        />
      )}

      {/* Modern Pill HUD */}
      <View
        style={[
          styles.hud,
          { top: Math.max(8, insets.top), left: Math.max(12, insets.left), right: Math.max(12, insets.right) },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.hudLeft}>
          <View style={styles.hudPill}>
            <Text style={styles.heartText}>
              {'♥'.repeat(Math.max(0, hud.hearts))}
              {'♡'.repeat(Math.max(0, 3 - hud.hearts))}
            </Text>
          </View>
          <View style={styles.hudPill}>
            <Text style={styles.hudLabel}>PATTIES</Text>
            <Text style={styles.hudGold}>{hud.pearls}</Text>
          </View>
          <View style={styles.hudPill}>
            <Text style={styles.hudLabel}>SHELLS</Text>
            <Text style={styles.hudVal}>{hud.shells}/3</Text>
          </View>
        </View>

        <View style={styles.progressWrap}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${hud.progress}%` }]} />
          </View>
          <Text style={styles.progressPct}>{hud.progress}%</Text>
        </View>

        {hud.bossActive && (
          <View style={styles.bossBar}>
            <Text style={styles.bossLabel}>ROBO-PLANKTON: {'●'.repeat(Math.max(0, hud.bossHp))}</Text>
          </View>
        )}

        <Pressable
          style={({ pressed }) => [styles.pauseBtn, pressed && { opacity: 0.75 }]}
          onPress={() => {
            clearInputs();
            setPaused((p) => !p);
          }}
        >
          <Text style={styles.pauseText}>{paused ? 'RESUME' : 'PAUSE'}</Text>
        </Pressable>
      </View>

      {hud.mode === 'play' && !paused && hud.banner && (
        <Animated.View entering={reduceMotion ? undefined : FadeInDown.duration(220)} style={styles.bannerWrap} pointerEvents="none">
          <View style={styles.bannerPill}>
            <Text style={styles.bannerText}>{hud.banner}</Text>
          </View>
        </Animated.View>
      )}

      {paused && (
        <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(220)} style={styles.modal}>
          <Text style={styles.modalTitle}>PAUSED</Text>
          {showKeyboardHint && (
            <Text style={styles.controlsHint}>
              Move: Arrow Keys / A, D   •   Jump / Swim: Space / W (twice = bubble jump)   •   Pause: P
            </Text>
          )}
          <View style={styles.modalRow}>
            <Pressable style={styles.modalBtn} onPress={() => setPaused(false)}>
              <Text style={styles.modalBtnText}>RESUME</Text>
            </Pressable>
            <Pressable
              style={styles.modalBtnAlt}
              onPress={() => {
                savedClearRef.current = false;
                gameStateRef.current = createGameState(
                  buildLevel(levelIndex),
                  levelIndex,
                  selectedChar.perk
                );
                setHud({
                  hearts: 3,
                  pearls: 0,
                  shells: 0,
                  mode: 'play',
                  progress: 0,
                  bossActive: false,
                  bossHp: 3,
                  banner: `STAGE ${levelIndex + 1}: ${gameStateRef.current.level.cfg.name.toUpperCase()}`,
                  deathReason: null,
                  hasCheckpoint: false,
                  clearSeconds: 0,
                  tookDamage: false,
                  toast: null,
                });
                setPaused(false);
              }}
            >
              <Text style={styles.modalBtnText}>RESTART</Text>
            </Pressable>
            <Pressable style={styles.modalBtnSecondary} onPress={() => safeBack(router)}>
              <Text style={styles.modalBtnText}>QUIT</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}

      {hud.mode === 'clear' && (
        <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(220)} style={styles.modal}>
          <Text style={styles.modalTitle}>
            {levelIndex >= 2 ? 'YOU SAVED BIKINI BOTTOM!' : 'STAGE CLEAR!'}
          </Text>
          {levelIndex >= 2 && (
            <Text style={styles.victorySub}>The Krusty Krab formula is safe once again!</Text>
          )}
          <StarRow levelIndex={levelIndex} hud={hud} />
          <Text style={styles.modalSub}>Patties: {hud.pearls}</Text>
          <View style={styles.modalRow}>
            {levelIndex < 2 ? (
              <Pressable
                style={styles.modalBtn}
                onPress={() =>
                  router.replace({ pathname: '/game', params: { level: String(levelIndex + 1) } })
                }
              >
                <Text style={styles.modalBtnText}>NEXT STAGE</Text>
              </Pressable>
            ) : (
              <Pressable
                style={styles.modalBtn}
                onPress={() => router.replace({ pathname: '/game', params: { level: '0' } })}
              >
                <Text style={styles.modalBtnText}>REPLAY FROM STAGE 1</Text>
              </Pressable>
            )}
            <Pressable style={styles.modalBtnAlt} onPress={() => safeBack(router)}>
              <Text style={styles.modalBtnText}>STAGE SELECT</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}

      {hud.mode === 'gameover' && (
        <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(220)} style={styles.modal}>
          <Text style={styles.modalTitle}>WIPEOUT!</Text>
          <Text style={styles.modalReason}>{formatDeathReason(hud.deathReason)}</Text>
          <Text style={styles.modalSub}>
            Progress: {hud.progress}%   •   Patties: {hud.pearls}
          </Text>
          <View style={styles.modalRow}>
            {hud.hasCheckpoint && (
              <Pressable
                style={styles.modalBtn}
                onPress={() => {
                  respawnAtCheckpoint(gameStateRef.current);
                  setHud((prev) => ({
                    ...prev,
                    hearts: 3,
                    mode: 'play',
                    deathReason: null,
                  }));
                }}
              >
                <Text style={styles.modalBtnText}>RETRY CHECKPOINT</Text>
              </Pressable>
            )}
            <Pressable
              style={hud.hasCheckpoint ? styles.modalBtnAlt : styles.modalBtn}
              onPress={() => {
                savedClearRef.current = false;
                gameStateRef.current = createGameState(
                  buildLevel(levelIndex),
                  levelIndex,
                  selectedChar.perk
                );
                setHud({
                  hearts: 3,
                  pearls: 0,
                  shells: 0,
                  mode: 'play',
                  progress: 0,
                  bossActive: false,
                  bossHp: 3,
                  banner: `STAGE ${levelIndex + 1}: ${gameStateRef.current.level.cfg.name.toUpperCase()}`,
                  deathReason: null,
                  hasCheckpoint: false,
                  clearSeconds: 0,
                  tookDamage: false,
                  toast: null,
                });
              }}
            >
              <Text style={styles.modalBtnText}>RESTART STAGE</Text>
            </Pressable>
            <Pressable style={styles.modalBtnSecondary} onPress={() => safeBack(router)}>
              <Text style={styles.modalBtnText}>QUIT</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#083d6b' },
  canvas: { flex: 1 },
  hud: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  hudLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hudPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(4,22,44,0.72)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  heartText: { color: '#ff4d6d', fontSize: 15, fontWeight: '900', letterSpacing: 2 },
  hudLabel: { color: '#9fc6e0', fontSize: 10, fontWeight: '800' },
  hudVal: { color: '#ffffff', fontSize: 14, fontWeight: '900' },
  hudGold: { color: '#ffe033', fontSize: 14, fontWeight: '900' },
  progressWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(4,22,44,0.72)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  progressTrack: {
    width: 90,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#ffe033', borderRadius: 4 },
  progressPct: { color: '#ffffff', fontSize: 12, fontWeight: '900' },
  bannerWrap: {
    position: 'absolute',
    top: 54,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  bannerPill: {
    backgroundColor: 'rgba(4,22,44,0.82)',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#ffe93b',
  },
  toastWrap: { position: 'absolute', top: 100, left: 0, right: 0, alignItems: 'center' },
  toastText: {
    fontSize: 24,
    fontWeight: '900',
    textShadowColor: '#041e36',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  bannerText: { color: '#ffe93b', fontSize: 14, fontWeight: '900', letterSpacing: 1 },
  bossBar: {
    backgroundColor: 'rgba(179,38,30,0.85)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffd24a',
  },
  bossLabel: { color: '#ffe033', fontWeight: '900', fontSize: 13 },
  pauseBtn: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  pauseText: { color: '#ffffff', fontWeight: '800', fontSize: 13 },
  modal: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(2,18,36,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  starRow: { flexDirection: 'row', gap: 28 },
  star: { alignItems: 'center', minWidth: 84 },
  starIcon: { color: '#ffe033', fontSize: 52, lineHeight: 58 },
  starMissed: { color: 'rgba(255,255,255,0.35)' },
  starLabel: { color: '#cfefff', fontSize: 12, fontWeight: '900' },
  modalTitle: { color: '#ffe033', fontSize: 36, fontWeight: '900' },
  modalSub: { color: '#cfefff', fontSize: 16, fontWeight: '800', textAlign: 'center' },
  modalReason: { color: '#ffd1d9', fontSize: 15, fontWeight: '700', textAlign: 'center', maxWidth: 460 },
  victorySub: { color: '#7dffe8', fontSize: 17, fontWeight: '900', textAlign: 'center' },
  modalRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', justifyContent: 'center' },
  modalBtn: { minHeight: 48, backgroundColor: '#16a34a', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 12, justifyContent: 'center' },
  modalBtnAlt: { minHeight: 48, backgroundColor: '#2563eb', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 12, justifyContent: 'center' },
  modalBtnSecondary: { minHeight: 48, backgroundColor: '#ff6a4d', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 12, justifyContent: 'center' },
  modalBtnText: { color: '#ffffff', fontWeight: '900', fontSize: 16 },
  controlsHint: { color: '#9fc6e0', fontSize: 13, fontWeight: '700', textAlign: 'center' },
});
