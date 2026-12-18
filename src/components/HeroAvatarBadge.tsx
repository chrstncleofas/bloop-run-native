import { StyleSheet, View } from 'react-native';
import type { CharacterFeature } from '@/content/characters';

interface HeroAvatarBadgeProps {
  id?: string;
  feat?: CharacterFeature;
  body: string;
  dark?: string;
  accent: string;
  locked?: boolean;
}

export function HeroAvatarBadge({
  id,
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

  const isSponge = feat === 'sponge';
  const isStar = feat === 'star';
  const isOctopus = feat === 'octopus';
  const isKrabs = feat === 'krabs' || id === 'mr_krabs_npc';

  return (
    <View style={styles.wrap}>
      {isStar && <View style={[styles.starTop, { borderBottomColor: body }]} />}
      {feat === 'helmet' && <View style={styles.flower} />}
      {isKrabs && (
        <View style={styles.stalkRow}>
          <View style={[styles.stalk, { backgroundColor: body }]} />
          <View style={[styles.stalk, { backgroundColor: body }]} />
        </View>
      )}
      <View
        style={[
          styles.badge,
          {
            backgroundColor: body,
            borderColor: dark,
            borderRadius: isSponge ? 10 : isStar ? 22 : isOctopus ? 24 : 28,
            width: isOctopus ? 48 : 54,
            height: isStar ? 46 : 54,
          },
        ]}
      >
        {feat === 'helmet' && <View style={styles.helmetRing} />}
        <View style={styles.eyeRow}>
          <View style={[styles.eye, isOctopus && { backgroundColor: '#fef9c3' }]}>
            <View
              style={[
                styles.pupil,
                isSponge && { backgroundColor: '#2196f3' },
                isOctopus && { backgroundColor: '#991b1b' },
              ]}
            />
          </View>
          <View style={[styles.eye, isOctopus && { backgroundColor: '#fef9c3' }]}>
            <View
              style={[
                styles.pupil,
                isSponge && { backgroundColor: '#2196f3' },
                isOctopus && { backgroundColor: '#991b1b' },
              ]}
            />
          </View>
        </View>
        {isOctopus && <View style={styles.squidNose} />}
        {isSponge && (
          <View style={styles.spongeBottom}>
            <View style={[styles.tie, { backgroundColor: accent }]} />
          </View>
        )}
        {isStar && <View style={[styles.shorts, { backgroundColor: '#a5d64a' }]} />}
        {isKrabs && <View style={[styles.shorts, { backgroundColor: '#8ecae6' }]} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: 62, height: 62, alignItems: 'center', justifyContent: 'flex-end' },
  badge: {
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  locked: {
    width: 54,
    height: 54,
    backgroundColor: '#0e2238',
    borderColor: '#2a4563',
    borderRadius: 27,
  },
  qMark: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  starTop: {
    width: 0,
    height: 0,
    borderLeftWidth: 14,
    borderRightWidth: 14,
    borderBottomWidth: 18,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginBottom: -8,
  },
  flower: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ff7ab8',
    borderWidth: 2,
    borderColor: '#ffe033',
    marginBottom: -5,
    zIndex: 2,
  },
  stalkRow: { flexDirection: 'row', gap: 10, marginBottom: -4 },
  stalk: { width: 6, height: 10, borderRadius: 3 },
  helmetRing: {
    ...StyleSheet.absoluteFill,
    borderWidth: 3,
    borderColor: 'rgba(191,239,255,0.8)',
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
  squidNose: {
    width: 10,
    height: 13,
    borderRadius: 5,
    backgroundColor: '#5eb5a8',
    marginTop: -2,
  },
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
