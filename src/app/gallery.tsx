import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ENEMY_GALLERY,
  FRIEND_CHARACTERS,
  PLAYABLE_CHARACTERS,
} from '@/content/characters';
import { useGameStore } from '@/store/useGameStore';

interface GalleryItem {
  id: string;
  name: string;
  role: string;
  description: string;
  body: string;
  accent: string;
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
      accent: c.accent,
    })),
    ...FRIEND_CHARACTERS.map((f) => ({ ...f, role: 'Friend' })),
    ...ENEMY_GALLERY.map((e) => ({
      ...e,
      role: e.role === 'boss' ? 'Boss' : 'Creature',
    })),
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={() => router.back()}>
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
              <View
                style={[
                  styles.avatar,
                  {
                    backgroundColor: met ? item.body : '#102438',
                    borderColor: met ? item.accent : '#2a4563',
                  },
                ]}
              />
              <Text style={styles.role}>{item.role.toUpperCase()}</Text>
              <Text style={styles.name}>{met ? item.name : '???'}</Text>
              <Text style={styles.desc}>
                {met ? item.description : 'Encounter this character in the reef to unlock.'}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#06284a', padding: 16, justifyContent: 'space-between' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '900', color: '#6fe3b0' },
  count: { fontSize: 15, fontWeight: '800', color: '#cfefff' },
  back: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10 },
  backText: { color: '#ffffff', fontWeight: '800' },
  list: { gap: 12, alignItems: 'center', paddingVertical: 8 },
  card: {
    width: 170,
    height: 230,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.28)',
    padding: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardUnmet: { opacity: 0.6 },
  avatar: { width: 52, height: 52, borderRadius: 26, borderWidth: 3 },
  role: { color: '#ffe033', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  name: { color: '#ffffff', fontSize: 17, fontWeight: '900' },
  desc: { color: '#cfefff', fontSize: 12, textAlign: 'center' },
});
