import { useLocalSearchParams } from 'expo-router';
import { GameLoader } from '@/components/GameLoader';

export default function GameScreen() {
  const { level } = useLocalSearchParams<{ level?: string }>();
  const levelIndex = Math.max(0, Math.min(2, Number(level ?? 0) || 0));
  return <GameLoader levelIndex={levelIndex} />;
}
