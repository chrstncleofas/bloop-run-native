import { CartoonPortrait } from '@/components/CartoonPortrait';
import type { CharacterFeature } from '@/content/characters';

interface HeroAvatarBadgeProps {
  id?: string;
  feat?: CharacterFeature;
  body: string;
  dark?: string;
  accent: string;
  locked?: boolean;
}

export function HeroAvatarBadge({ id = 'spongebob', locked = false }: HeroAvatarBadgeProps) {
  return <CartoonPortrait id={id} size={74} locked={locked} />;
}
