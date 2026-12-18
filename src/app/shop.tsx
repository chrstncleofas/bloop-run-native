import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HeroAvatarBadge } from '@/components/HeroAvatarBadge';
import { OceanBackdrop } from '@/components/OceanBackdrop';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PLAYABLE_CHARACTERS } from '@/content/characters';
import { useGameStore } from '@/store/useGameStore';

export default function ShopScreen() {
  const pearls = useGameStore((s) => s.pearls);
  const ownedIds = useGameStore((s) => s.ownedIds);
  const selectedId = useGameStore((s) => s.selectedId);
  const bestLevelCleared = useGameStore((s) => s.bestLevelCleared);
  const buyOrSelectCharacter = useGameStore((s) => s.buyOrSelectCharacter);

  const [message, setMessage] = useState('Mr. Krabs: Welcome! Spend your Krabby Patties wisely.');

  const handlePress = (charId: string, name: string, reqLevel: number, cost: number) => {
    const res = buyOrSelectCharacter(charId);
    if (res.reason === 'selected') setMessage(`${name} is ready!`);
    else if (res.reason === 'purchased') setMessage(`Unlocked and selected ${name}!`);
    else if (res.reason === 'locked') setMessage(`Clear Stage ${reqLevel} to unlock ${name}.`);
    else if (res.reason === 'insufficient_pearls') {
      setMessage(`Need ${cost - pearls} more Patties for ${name}.`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <OceanBackdrop />
      <ScreenHeader
        title="KRUSTY KRAB SHOP"
        right={<Text style={styles.pearls}>Patties: {pearls}</Text>}
      />

      <View style={styles.scrollArea}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
          {PLAYABLE_CHARACTERS.map((ch) => {
            const owned = ownedIds.includes(ch.id);
            const selected = selectedId === ch.id;
            const locked = !owned && bestLevelCleared < ch.reqLevel;

            let actionLabel = `${ch.cost} PATTIES`;
            if (selected) actionLabel = 'SELECTED';
            else if (owned) actionLabel = 'TAP TO USE';
            else if (locked) actionLabel = `CLEAR STAGE ${ch.reqLevel}`;

            return (
              <Pressable
                key={ch.id}
                style={({ pressed }) => [
                  styles.card,
                  selected && styles.cardSelected,
                  locked && styles.cardLocked,
                  pressed && { transform: [{ scale: 0.97 }] },
                ]}
                onPress={() => handlePress(ch.id, ch.name, ch.reqLevel, ch.cost)}
              >
                <HeroAvatarBadge
                  id={ch.id}
                  feat={ch.feat}
                  body={ch.body}
                  dark={ch.dark}
                  accent={ch.accent}
                />
                <Text style={styles.name}>{ch.name}</Text>
                <Text style={styles.perk}>{ch.perkLabel}</Text>
                {locked && <Text style={styles.priceHint}>{ch.cost} PATTIES</Text>}
                <View
                  style={[
                    styles.statusPill,
                    selected ? styles.pillSel : owned ? styles.pillOwned : styles.pillBuy,
                  ]}
                >
                  <Text style={styles.statusText}>{actionLabel}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={styles.scrollCue} pointerEvents="none">
          <Text style={styles.scrollCueText}>{'>'}</Text>
        </View>
      </View>

      <View style={styles.msgBar}>
        <Text style={styles.msg}>{message}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#073560', padding: 16, justifyContent: 'space-between' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '900', color: '#ffe93b', letterSpacing: 1 },
  pearls: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffe033',
    backgroundColor: 'rgba(4,22,44,0.7)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  back: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(4,22,44,0.7)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  backText: { color: '#ffffff', fontWeight: '900' },
  scrollArea: { flex: 1, justifyContent: 'center', position: 'relative' },
  list: { gap: 10, alignItems: 'center', paddingVertical: 8, paddingRight: 36 },
  card: {
    width: 146,
    height: 226,
    backgroundColor: 'rgba(4,22,44,0.68)',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.24)',
    borderBottomWidth: 5,
    borderBottomColor: 'rgba(0,0,0,0.4)',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceHint: { color: '#ffd1ff', fontSize: 11, fontWeight: '800' },
  scrollCue: {
    position: 'absolute',
    right: 0,
    width: 28,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(4,22,44,0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollCueText: { color: '#ffe033', fontSize: 18, fontWeight: '900' },
  cardSelected: { borderColor: '#ffe93b', backgroundColor: 'rgba(255,233,59,0.16)' },
  cardLocked: { opacity: 0.6 },
  name: { color: '#ffffff', fontSize: 18, fontWeight: '900' },
  perk: { color: '#cfefff', fontSize: 12, textAlign: 'center', fontWeight: '600' },
  statusPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  pillSel: { backgroundColor: '#eab308' },
  pillOwned: { backgroundColor: '#16a34a' },
  pillBuy: { backgroundColor: '#2563eb' },
  statusText: { color: '#ffffff', fontSize: 11, fontWeight: '900' },
  msgBar: {
    alignSelf: 'center',
    backgroundColor: 'rgba(4,22,44,0.68)',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
  },
  msg: { textAlign: 'center', color: '#e0f4ff', fontSize: 13, fontWeight: '700' },
});
