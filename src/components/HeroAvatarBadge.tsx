import { StyleSheet, View } from 'react-native';
import type { CharacterFeature } from '@/content/characters';

interface HeroAvatarBadgeProps {
  feat?: CharacterFeature;
  body: string;
  dark?: string;
  accent: string;
  locked?: boolean;
}

export function HeroAvatarBadge({
  feat,
  body,
  dark = '#14304a',
  accent,
  locked = false,
}: HeroAvatarBadgeProps) {
  if (locked) {
    return (
      <View style={[styles.badge, styles.locked]}>
        <View style={styles.qMark} />
      </View>
    );
  }

  const isSquare = feat === 'sponge';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: body,
          borderColor: dark,
          borderRadius: isSquare ? 12 : 28,
        },
      ]}
    >
      {feat === 'helmet' && <View style={styles.helmetRing} />}
      <View style={styles.eyeRow}>
        <View style={styles.eye}>
          <View style={[styles.pupil, isSquare && { backgroundColor: '#2196f3' }]} />
        </View>
        <View style={styles.eye}>
          <View style={[styles.pupil, isSquare && { backgroundColor: '#2196f3' }]} />
        </View>
      </View>
      {isSquare && (
        <View style={styles.spongeBottom}>
          <View style={[styles.tie, { backgroundColor: accent }]} />
        </View>
      )}
      {feat === 'star' && (
        <View style={[styles.shorts, { backgroundColor: '#a5d64a' }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 56,
    height: 56,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  locked: {
    backgroundColor: '#0e2238',
    borderColor: '#2a4563',
    borderRadius: 28,
  },
  qMark: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  helmetRing: {
    ...StyleSheet.absoluteFill,
    borderWidth: 3,
    borderColor: 'rgba(191,239,255,0.75)',
    borderRadius: 28,
  },
  eyeRow: { flexDirection: 'row', gap: 6, marginTop: -4 },
  eye: {
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#14304a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pupil: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#14304a' },
  spongeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 7,
    borderBottomColor: '#7c4a1d',
    alignItems: 'center',
  },
  tie: { width: 5, height: 8, borderRadius: 1.5, marginTop: 1 },
  shorts: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 13,
  },
});
