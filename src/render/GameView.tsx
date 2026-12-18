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
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { playEngineEvents } from '@/audio/soundManager';
import { getCharacterById } from '@/content/characters';
import { VIEW_HEIGHT, VIEW_WIDTH } from '@/content/tuning';
import { buildLevel } from '@/engine/levelGen';
import { createGameState, stepGame } from '@/engine/step';
import type { GameInput, PlayMode } from '@/engine/types';
import { TouchControls } from '@/input/TouchControls';
import { renderGamePicture } from '@/render/gameRenderer';
import { useGameStore } from '@/store/useGameStore';
import { safeBack } from '@/utils/navigation';

interface HudSnapshot {
  hearts: number;
  lives: number;
  pearls: number;
  mode: PlayMode;
  progress: number;
  bossActive: boolean;
  bossHp: number;
  banner: string | null;
}

export interface GameViewProps {
  levelIndex: number;
}

export default function GameView({ levelIndex }: GameViewProps) {
  useKeepAwake();
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const selectedId = useGameStore((s) => s.selectedId);
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);
  const hapticsEnabled = useGameStore((s) => s.settings.hapticsEnabled);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const addPearls = useGameStore((s) => s.addPearls);
  const markLevelCleared = useGameStore((s) => s.markLevelCleared);
  const markMet = useGameStore((s) => s.markMet);
  const selectedChar = getCharacterById(selectedId);

  const gameStateRef = useRef(createGameState(buildLevel(levelIndex), levelIndex, selectedChar.perk));
  const savedClearRef = useRef(false);
  const inputRef = useRef<GameInput>({
    left: false,
    right: false,
    jump: false,
    jumpJustPressed: false,
  });

  const handleLeftChange = useCallback((pressed: boolean) => {
    inputRef.current.left = pressed;
  }, []);

  const handleRightChange = useCallback((pressed: boolean) => {
    inputRef.current.right = pressed;
  }, []);

  const handleJumpChange = useCallback((pressed: boolean) => {
    if (pressed && !inputRef.current.jump) {
      inputRef.current.jumpJustPressed = true;
    }
    inputRef.current.jump = pressed;
  }, []);

  const [hud, setHud] = useState<HudSnapshot>({
    hearts: 3,
    lives: 3,
    pearls: 0,
    mode: 'play',
    progress: 0,
    bossActive: false,
    bossHp: 3,
    banner: `STAGE ${levelIndex + 1}: ${buildLevel(levelIndex).cfg.name.toUpperCase()}`,
  });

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
  }, []);

  // Optional keyboard controls on Web for browser testing
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') handleLeftChange(true);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') handleRightChange(true);
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') handleJumpChange(true);
      if (e.code === 'KeyP') setPaused((p) => !p);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') handleLeftChange(false);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') handleRightChange(false);
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') handleJumpChange(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleLeftChange, handleRightChange, handleJumpChange]);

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
        const events = stepGame(state, inputRef.current, dt);
        inputRef.current.jumpJustPressed = false;
        playEngineEvents(events, soundEnabled, hapticsEnabled);

        for (let i = 0; i < events.length; i++) {
          if (events[i].type === 'coin') {
            addPearls(1);
          } else if (events[i].type === 'checkpoint') {
            markMet(['gary']);
          } else if (events[i].type === 'roar') {
            markMet(state.level.boss?.active ? ['king_claw'] : ['gloom_maw']);
          } else if (events[i].type === 'win' && !savedClearRef.current) {
            savedClearRef.current = true;
            markLevelCleared(levelIndex + 1);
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
        }

        setHud((prev) => {
          if (
            prev.hearts === state.hearts &&
            prev.lives === state.lives &&
            prev.pearls === state.pearlsLevel &&
            prev.mode === state.mode &&
            prev.progress === pct &&
            prev.bossActive === bActive &&
            prev.bossHp === bHp &&
            prev.banner === banner
          ) {
            return prev;
          }
          return {
            hearts: state.hearts,
            lives: state.lives,
            pearls: state.pearlsLevel,
            mode: state.mode,
            progress: pct,
            bossActive: bActive,
            bossHp: bHp,
            banner,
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
    markLevelCleared,
    markMet,
    levelIndex,
  ]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#28b8e6', '#1073b3', '#073d6e']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Canvas style={styles.canvas}>
        <Group transform={transform}>
          <Picture picture={pictureSV} />
        </Group>
      </Canvas>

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
            <Text style={styles.hudLabel}>LIVES</Text>
            <Text style={styles.hudVal}>{hud.lives}</Text>
          </View>
          <View style={styles.hudPill}>
            <Text style={styles.hudLabel}>PATTIES</Text>
            <Text style={styles.hudGold}>{hud.pearls}</Text>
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
        <View style={styles.bannerWrap} pointerEvents="none">
          <View style={styles.bannerPill}>
            <Text style={styles.bannerText}>{hud.banner}</Text>
          </View>
        </View>
      )}

      {hud.mode === 'play' && !paused && (
        <TouchControls
          onLeftChange={handleLeftChange}
          onRightChange={handleRightChange}
          onJumpChange={handleJumpChange}
        />
      )}

      {paused && (
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>PAUSED</Text>
          <Text style={styles.controlsHint}>
            Move: Arrow Keys / A, D   •   Jump / Swim: Space / W   •   Pause: P
          </Text>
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
                  lives: 3,
                  pearls: 0,
                  mode: 'play',
                  progress: 0,
                  bossActive: false,
                  bossHp: 3,
                  banner: `STAGE ${levelIndex + 1}: ${gameStateRef.current.level.cfg.name.toUpperCase()}`,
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
        </View>
      )}

      {hud.mode === 'clear' && (
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>
            {levelIndex >= 2 ? 'YOU SAVED BIKINI BOTTOM!' : 'STAGE CLEAR!'}
          </Text>
          <Text style={styles.modalSub}>Krabby Patties collected: {hud.pearls}</Text>
          <View style={styles.modalRow}>
            {levelIndex < 2 && (
              <Pressable
                style={styles.modalBtn}
                onPress={() =>
                  router.replace({ pathname: '/game', params: { level: String(levelIndex + 1) } })
                }
              >
                <Text style={styles.modalBtnText}>NEXT STAGE</Text>
              </Pressable>
            )}
            <Pressable style={styles.modalBtnAlt} onPress={() => safeBack(router)}>
              <Text style={styles.modalBtnText}>STAGE SELECT</Text>
            </Pressable>
          </View>
        </View>
      )}

      {hud.mode === 'gameover' && (
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>CAUGHT!</Text>
          <Text style={styles.modalSub}>Out of lives</Text>
          <View style={styles.modalRow}>
            <Pressable
              style={styles.modalBtn}
              onPress={() => {
                savedClearRef.current = false;
                gameStateRef.current = createGameState(
                  buildLevel(levelIndex),
                  levelIndex,
                  selectedChar.perk
                );
                setHud({
                  hearts: 3,
                  lives: 3,
                  pearls: 0,
                  mode: 'play',
                  progress: 0,
                  bossActive: false,
                  bossHp: 3,
                  banner: `STAGE ${levelIndex + 1}: ${gameStateRef.current.level.cfg.name.toUpperCase()}`,
                });
              }}
            >
              <Text style={styles.modalBtnText}>TRY AGAIN</Text>
            </Pressable>
            <Pressable style={styles.modalBtnSecondary} onPress={() => safeBack(router)}>
              <Text style={styles.modalBtnText}>QUIT</Text>
            </Pressable>
          </View>
        </View>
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
  modalTitle: { color: '#ffe033', fontSize: 36, fontWeight: '900' },
  modalSub: { color: '#cfefff', fontSize: 18, fontWeight: '700' },
  modalRow: { flexDirection: 'row', gap: 14 },
  modalBtn: { backgroundColor: '#16a34a', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  modalBtnAlt: { backgroundColor: '#2563eb', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  modalBtnSecondary: { backgroundColor: '#ff6a4d', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  modalBtnText: { color: '#ffffff', fontWeight: '900', fontSize: 16 },
  controlsHint: { color: '#9fc6e0', fontSize: 13, fontWeight: '700', textAlign: 'center' },
});
