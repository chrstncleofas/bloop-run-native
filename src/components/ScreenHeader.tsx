import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { safeBack } from '@/utils/navigation';

interface ScreenHeaderProps {
  title: string;
  right?: ReactNode;
}

export function ScreenHeader({ title, right }: ScreenHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.header}>
      <Pressable
        style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.75 }]}
        onPress={() => safeBack(router)}
      >
        <Text style={styles.backText}>{'< BACK'}</Text>
      </Pressable>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.rightSlot}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    zIndex: 2,
  },
  backBtn: {
    minWidth: 88,
    minHeight: 48,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(4,22,44,0.72)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { color: '#ffffff', fontWeight: '900', fontSize: 13 },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '900',
    color: '#ffe033',
    letterSpacing: 1,
  },
  rightSlot: {
    minWidth: 88,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
