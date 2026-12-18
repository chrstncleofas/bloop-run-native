import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { playCharacterVoice, preloadAudio, stopAllVoices } from '@/audio/soundManager';
import { ArcadeButton } from '@/components/ArcadeButton';
import { HeroAvatarBadge } from '@/components/HeroAvatarBadge';
import { OceanBackdrop } from '@/components/OceanBackdrop';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PLAYABLE_CHARACTERS } from '@/content/characters';
import { Entrance } from '@/components/Entrance';
import { useGameStore } from '@/store/useGameStore';

export default function ShopScreen() {
  const pearls = useGameStore((s) => s.pearls);
  const ownedIds = useGameStore((s) => s.ownedIds);
  const selectedId = useGameStore((s) => s.selectedId);
  const bestLevelCleared = useGameStore((s) => s.bestLevelCleared);
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);
  const buyOrSelectCharacter = useGameStore((s) => s.buyOrSelectCharacter);

  useEffect(() => {
    for (const ch of PLAYABLE_CHARACTERS) {
      preloadAudio(ch.id);
    }
    return () => {
      stopAllVoices();
    };
  }, []);

  const [message, setMessage] = useState('Mr. Krabs: Welcome! Spend your Krabby Patties wisely.');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const viewWRef = useRef(0);
  const contentWRef = useRef(0);
  const [scrollX, setScrollX] = useState(0);
  const [maxScroll, setMaxScroll] = useState(200);

  const updateMax = () => {
    if (contentWRef.current > 0 && viewWRef.current > 0) {
      setMaxScroll(Math.max(0, contentWRef.current - viewWRef.current));
    }
  };

  const scrollBy = (delta: number) => {
    const next = Math.max(0, Math.min(maxScroll, scrollX + delta));
    setScrollX(next);
    scrollRef.current?.scrollTo({ x: next, animated: true });
  };

  const handlePress = (
    charId: string,
    name: string,
    reqLevel: number,
    cost: number,
    quote: string
  ) => {
    const res = buyOrSelectCharacter(charId);
    if (res.reason === 'selected') {
      playCharacterVoice(charId, 'cheer', soundEnabled);
      setMessage(`${name}: "${quote}"`);
    } else if (res.reason === 'purchased') {
      playCharacterVoice(charId, 'cheer', soundEnabled);
      setMessage(`Unlocked ${name}! "${quote}"`);
    } else if (res.reason === 'locked') setMessage(`Clear Stage ${reqLevel} to unlock ${name}.`);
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
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onLayout={(e) => {
            viewWRef.current = e.nativeEvent.layout.width;
            updateMax();
          }}
          onContentSizeChange={(w) => {
            contentWRef.current = w;
            updateMax();
          }}
          onScroll={(e) => setScrollX(e.nativeEvent.contentOffset.x)}
          contentContainerStyle={styles.list}
        >
          {PLAYABLE_CHARACTERS.map((ch, i) => {
            const owned = ownedIds.includes(ch.id);
            const selected = selectedId === ch.id;
            const locked = !owned && bestLevelCleared < ch.reqLevel;

            let actionLabel = `${ch.cost} PATTIES`;
            if (selected) actionLabel = 'SELECTED';
            else if (owned) actionLabel = 'TAP TO USE';
            else if (locked) actionLabel = `CLEAR STAGE ${ch.reqLevel}`;

            return (
              <Entrance key={ch.id} order={i}>
                <Pressable
                    style={({ pressed }) => [
                    styles.card,
                    selected && styles.cardSelected,
                    locked && styles.cardLocked,
                    pressed && { transform: [{ scale: 0.97 }] },
                  ]}
                  onPress={() => handlePress(ch.id, ch.name, ch.reqLevel, ch.cost, ch.says.win[0] ?? ch.says.jump[0])}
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
              </Entrance>
            );
          })}
        </ScrollView>
        {scrollX > 8 && (
          <View style={styles.arrowLeft}>
            <ArcadeButton
              label="<"
              variant="gold"
              onPress={() => scrollBy(-280)}
              style={styles.arrowBtn}
              accessibilityLabel="Scroll shop left"
            />
          </View>
        )}
        {scrollX < maxScroll - 8 && (
          <View style={styles.arrowRight}>
            <ArcadeButton
              label=">"
              variant="gold"
              pulse
              onPress={() => scrollBy(280)}
              style={styles.arrowBtn}
              accessibilityLabel="Scroll shop right"
            />
          </View>
        )}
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
  arrowLeft: { position: 'absolute', left: 0, zIndex: 5 },
  arrowRight: { position: 'absolute', right: 0, zIndex: 5 },
  arrowBtn: { minWidth: 48, minHeight: 54, paddingHorizontal: 14, borderRadius: 16 },
  cardSelected: { borderColor: '#ffe93b', backgroundColor: 'rgba(255,233,59,0.16)' },
  cardLocked: { opacity: 0.6 },
  name: { color: '#ffffff', fontSize: 18, fontWeight: '900' },
  perk: { color: '#cfefff', fontSize: 12, textAlign: 'center', fontWeight: '600' },
  statusPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#111827',
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(0,0,0,0.45)',
  },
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
