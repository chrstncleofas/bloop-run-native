import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HeroAvatarBadge } from '@/components/HeroAvatarBadge';
import { OceanBackdrop } from '@/components/OceanBackdrop';
import {
  ENEMY_GALLERY,
  FRIEND_CHARACTERS,
  PLAYABLE_CHARACTERS,
  type CharacterFeature,
} from '@/content/characters';
import { useGameStore } from '@/store/useGameStore';
import { safeBack } from '@/utils/navigation';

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
  const router = useRouter();
  const metIds = useGameStore((s) => s.metIds);
  const ownedIds = useGameStore((s) => s.ownedIds);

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
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={() => safeBack(router)}>
          <Text style={styles.backText}>BACK</Text>
        </Pressable>
        <Text style={styles.title}>OCEAN CAST GALLERY</Text>
        <Text style={styles.count}>
          {items.filter((i) => metIds.includes(i.id) || ownedIds.includes(i.id)).length}/{items.length} MET
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
        {items.map((item) => {
          const met = metIds.includes(item.id) || ownedIds.includes(item.id);
          return (
            <View key={item.id} style={[styles.card, !met && styles.cardUnmet]}>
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
                {met ? item.description : 'Encounter this character in Bikini Bottom to unlock.'}
              </Text>
            </View>
          );
        })}
      </ScrollView>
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
  list: { gap: 14, alignItems: 'center', paddingVertical: 8 },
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
