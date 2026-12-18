import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PLAYABLE_CHARACTERS } from '@/content/characters';
import { useGameStore } from '@/store/useGameStore';

export default function ShopScreen() {
  const router = useRouter();
  const pearls = useGameStore((s) => s.pearls);
  const ownedIds = useGameStore((s) => s.ownedIds);
  const selectedId = useGameStore((s) => s.selectedId);
  const bestLevelCleared = useGameStore((s) => s.bestLevelCleared);
  const buyOrSelectCharacter = useGameStore((s) => s.buyOrSelectCharacter);

  const [message, setMessage] = useState("Mr. Krabs: Welcome! Spend your Krabby Patties wisely.");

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
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>BACK</Text>
        </Pressable>
        <Text style={styles.title}>KRUSTY KRAB SHOP</Text>
        <Text style={styles.pearls}>Patties: {pearls}</Text>
      </View>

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
              style={[
                styles.card,
                selected && styles.cardSelected,
                locked && styles.cardLocked,
              ]}
              onPress={() => handlePress(ch.id, ch.name, ch.reqLevel, ch.cost)}
            >
              <View style={[styles.swatch, { backgroundColor: ch.body, borderColor: ch.accent }]} />
              <Text style={styles.name}>{ch.name}</Text>
              <Text style={styles.perk}>{ch.perkLabel}</Text>
              <Text
                style={[
                  styles.status,
                  selected ? styles.statusSel : owned ? styles.statusOwned : styles.statusBuy,
                ]}
              >
                {actionLabel}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.msg}>{message}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#06284a', padding: 16, justifyContent: 'space-between' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '900', color: '#ffe033' },
  pearls: { fontSize: 18, fontWeight: '800', color: '#ffd1ff' },
  back: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10 },
  backText: { color: '#ffffff', fontWeight: '800' },
  list: { gap: 12, alignItems: 'center', paddingVertical: 8 },
  card: {
    width: 155,
    height: 220,
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.28)',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSelected: { borderColor: '#ffe033', backgroundColor: 'rgba(255,224,51,0.18)' },
  cardLocked: { opacity: 0.55 },
  swatch: { width: 46, height: 46, borderRadius: 23, borderWidth: 3 },
  name: { color: '#ffffff', fontSize: 18, fontWeight: '900' },
  perk: { color: '#cfefff', fontSize: 12, textAlign: 'center' },
  status: { fontSize: 13, fontWeight: '900' },
  statusSel: { color: '#ffe033' },
  statusOwned: { color: '#7dffb0' },
  statusBuy: { color: '#ffd1ff' },
  msg: { textAlign: 'center', color: '#cfefff', fontSize: 14, fontWeight: '700' },
});
