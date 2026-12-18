import { type ComponentRef, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArcadeButton } from '@/components/ArcadeButton';
import { HeroAvatarBadge } from '@/components/HeroAvatarBadge';
import { OceanBackdrop } from '@/components/OceanBackdrop';
import { ScreenHeader } from '@/components/ScreenHeader';
import {
  ENEMY_GALLERY,
  FRIEND_CHARACTERS,
  PLAYABLE_CHARACTERS,
  type CharacterFeature,
} from '@/content/characters';
import { Entrance } from '@/components/Entrance';
import { useGameStore } from '@/store/useGameStore';

const LOCKED_HINTS: Record<string, string> = {
  patrick: 'Unlock Patrick in the Krusty Krab Shop after clearing Stage 1.',
  sandy: 'Unlock Sandy in the Krusty Krab Shop after clearing Stage 2.',
  squidward: 'Unlock Squidward in the Krusty Krab Shop after clearing Stage 2.',
  krabs: 'Unlock Mr. Krabs in the Krusty Krab Shop after clearing Stage 3.',
  gary: 'Reach any checkpoint flag in a stage to meet Gary.',
  crab: 'Explore Jellyfish Fields to spot a Chum-Bot Crab.',
  urchin: 'Watch the seafloor in Jellyfish Fields for Bikini Urchins.',
  jelly: 'Dive into Kelp Forest Rush to meet King Jellyfish.',
  eel: 'Swim through Kelp Forest trenches to spot Rock Bottom Eels.',
  king_claw: 'Reach the end of Rock Bottom Run to face Robo-Plankton.',
  gloom_maw: 'Wait for the Alaskan Bull Worm chase to begin in any stage.',
};

interface GalleryItem {
  id: string;
  name: string;
  role: string;
  description: string;
  body: string;
  dark?: string;
  accent: string;
  feat?: CharacterFeature;
}

export default function GalleryScreen() {
  const metIds = useGameStore((s) => s.metIds);
  const ownedIds = useGameStore((s) => s.ownedIds);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const viewWRef = useRef(0);
  const contentWRef = useRef(0);
  const [scrollX, setScrollX] = useState(0);
  const [maxScroll, setMaxScroll] = useState(400);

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

  const items: GalleryItem[] = [
    ...PLAYABLE_CHARACTERS.map((c) => ({
      id: c.id,
      name: c.name,
      role: 'Hero',
      description: c.description,
      body: c.body,
      dark: c.dark,
      accent: c.accent,
      feat: c.feat,
    })),
    ...FRIEND_CHARACTERS.map((f) => ({ ...f, role: 'Friend' })),
    ...ENEMY_GALLERY.map((e) => ({
      ...e,
      role: e.role === 'boss' ? 'Boss' : 'Creature',
    })),
  ];

  return (
    <SafeAreaView style={styles.container}>
      <OceanBackdrop />
      <ScreenHeader
        title="OCEAN CAST GALLERY"
        right={
          <Text style={styles.count}>
            {items.filter((i) => metIds.includes(i.id) || ownedIds.includes(i.id)).length}/
            {items.length} MET
          </Text>
        }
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
          {items.map((item, i) => {
            const met = metIds.includes(item.id) || ownedIds.includes(item.id);
            return (
              <Entrance key={item.id} order={Math.min(i, 6)}>
                <View style={[styles.card, !met && styles.cardUnmet]}>
                  <HeroAvatarBadge
                    id={item.id}
                    feat={item.feat}
                    body={item.body}
                    dark={item.dark}
                    accent={item.accent}
                    locked={!met}
                  />
                  <Text style={styles.role}>{item.role.toUpperCase()}</Text>
                  <Text style={styles.name}>{met ? item.name : '???'}</Text>
                  <Text style={styles.desc}>
                    {met
                      ? item.description
                      : (LOCKED_HINTS[item.id] ?? 'Encounter this character in Bikini Bottom to unlock.')}
                  </Text>
                </View>
              </Entrance>
            );
          })}
        </ScrollView>

        {scrollX > 8 && (
          <View style={styles.arrowLeft}>
            <ArcadeButton
              label="<"
              variant="gold"
              onPress={() => scrollBy(-360)}
              style={styles.arrowBtn}
              accessibilityLabel="Scroll gallery left"
            />
          </View>
        )}

        {scrollX < maxScroll - 8 && (
          <View style={styles.arrowRight}>
            <ArcadeButton
              label=">"
              variant="gold"
              pulse
              onPress={() => scrollBy(360)}
              style={styles.arrowBtn}
              accessibilityLabel="Scroll gallery right"
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#073560', padding: 16, justifyContent: 'space-between' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '900', color: '#ffe93b', letterSpacing: 1 },
  count: {
    fontSize: 14,
    fontWeight: '900',
    color: '#cfefff',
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
  list: { gap: 14, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 18 },
  arrowLeft: { position: 'absolute', left: 0, zIndex: 5 },
  arrowRight: { position: 'absolute', right: 0, zIndex: 5 },
  arrowBtn: { minWidth: 48, minHeight: 54, paddingHorizontal: 14, borderRadius: 16 },
  card: {
    width: 174,
    height: 232,
    backgroundColor: 'rgba(4,22,44,0.68)',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
    borderBottomWidth: 5,
    borderBottomColor: 'rgba(0,0,0,0.4)',
    padding: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardUnmet: { opacity: 0.6 },
  role: { color: '#ffe033', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  name: { color: '#ffffff', fontSize: 17, fontWeight: '900' },
  desc: { color: '#cfefff', fontSize: 12, textAlign: 'center', fontWeight: '600' },
});
