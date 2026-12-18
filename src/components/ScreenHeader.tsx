import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ArcadeButton } from '@/components/ArcadeButton';
import { safeBack } from '@/utils/navigation';
import { Entrance } from '@/components/Entrance';

interface ScreenHeaderProps {
  title: string;
  right?: ReactNode;
}

export function ScreenHeader({ title, right }: ScreenHeaderProps) {
  const router = useRouter();

  return (
    <Entrance>
      <View style={styles.header}>
        <ArcadeButton
          label="< BACK"
          variant="ocean"
          onPress={() => safeBack(router)}
          style={styles.backBtn}
        />
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.rightSlot}>{right}</View>
      </View>
    </Entrance>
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
    minWidth: 94,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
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
