import { Image } from 'expo-image';
import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useGameStore } from '@/store/useGameStore';

const PORTRAIT_SVGS: Record<string, string> = {
  spongebob: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <path d="M22 46 L10 56 L14 60 L24 52" fill="none" stroke="#111827" stroke-width="5" stroke-linecap="round"/>
    <path d="M22 46 L10 56" fill="none" stroke="#ffe93b" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="10" cy="56" r="3.5" fill="#ffe93b" stroke="#111827" stroke-width="1.5"/>
    <path d="M78 46 L90 56" fill="none" stroke="#111827" stroke-width="5" stroke-linecap="round"/>
    <path d="M78 46 L90 56" fill="none" stroke="#ffe93b" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="90" cy="56" r="3.5" fill="#ffe93b" stroke="#111827" stroke-width="1.5"/>
    <path d="M22 8 Q28 4 34 8 Q40 4 46 8 Q54 4 60 8 Q68 4 74 8 Q80 14 78 22 Q82 30 78 38 Q82 46 78 54 L76 62 L24 62 L22 54 Q18 46 22 38 Q18 30 22 22 Q18 14 22 8 Z" fill="#ffe93b" stroke="#111827" stroke-width="3"/>
    <path d="M68 12 L75 12 L75 58 L68 58 Z" fill="#d6ba15" opacity="0.55"/>
    <circle cx="30" cy="18" r="3.2" fill="#b5b818"/><circle cx="70" cy="22" r="2.8" fill="#b5b818"/><circle cx="28" cy="48" r="2.5" fill="#b5b818"/>
    <line x1="36" y1="22" x2="34" y2="15" stroke="#111827" stroke-width="2.2" stroke-linecap="round"/><line x1="41" y1="21" x2="41" y2="14" stroke="#111827" stroke-width="2.2" stroke-linecap="round"/><line x1="46" y1="22" x2="48" y2="15" stroke="#111827" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="54" y1="22" x2="52" y2="15" stroke="#111827" stroke-width="2.2" stroke-linecap="round"/><line x1="59" y1="21" x2="59" y2="14" stroke="#111827" stroke-width="2.2" stroke-linecap="round"/><line x1="64" y1="22" x2="66" y2="15" stroke="#111827" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="41" cy="31" r="9.5" fill="#fff" stroke="#111827" stroke-width="2.2"/><circle cx="59" cy="31" r="9.5" fill="#fff" stroke="#111827" stroke-width="2.2"/>
    <circle cx="42" cy="31" r="4.5" fill="#2196f3"/><circle cx="60" cy="31" r="4.5" fill="#2196f3"/>
    <circle cx="42" cy="31" r="2" fill="#111827"/><circle cx="60" cy="31" r="2" fill="#111827"/>
    <circle cx="44" cy="29" r="1.5" fill="#fff"/><circle cx="62" cy="29" r="1.5" fill="#fff"/>
    <circle cx="30" cy="40" r="3.5" fill="#ff7aa2" opacity="0.65"/><circle cx="70" cy="40" r="3.5" fill="#ff7aa2" opacity="0.65"/>
    <path d="M36 44 Q50 53 64 44" fill="none" stroke="#111827" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="44" y="47" width="5" height="6" rx="1" fill="#fff" stroke="#111827" stroke-width="1.4"/>
    <rect x="51" y="47" width="5" height="6" rx="1" fill="#fff" stroke="#111827" stroke-width="1.4"/>
    <rect x="24" y="58" width="52" height="10" fill="#fff" stroke="#111827" stroke-width="2.5"/>
    <rect x="24" y="68" width="52" height="12" fill="#7c4a1d" stroke="#111827" stroke-width="2.5"/>
    <polygon points="50,58 45,69 50,75 55,69" fill="#e5392b" stroke="#111827" stroke-width="1.4"/>
    <line x1="38" y1="80" x2="38" y2="90" stroke="#111827" stroke-width="6"/><line x1="38" y1="80" x2="38" y2="90" stroke="#ffe93b" stroke-width="3.5"/>
    <line x1="62" y1="80" x2="62" y2="90" stroke="#111827" stroke-width="6"/><line x1="62" y1="80" x2="62" y2="90" stroke="#ffe93b" stroke-width="3.5"/>
    <ellipse cx="35" cy="92" rx="8.5" ry="4.5" fill="#111827"/><ellipse cx="65" cy="92" rx="8.5" ry="4.5" fill="#111827"/>
  </svg>`,

  patrick: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <path d="M50 6 C57 6 62 24 65 36 C78 38 92 43 90 50 C88 57 74 58 68 62 L72 88 C72 93 62 94 58 88 L50 76 L42 88 C38 94 28 93 28 88 L32 62 C26 58 12 57 10 50 C8 43 22 38 35 36 C38 24 43 6 50 6 Z" fill="#ff8da1" stroke="#111827" stroke-width="3"/>
    <path d="M56 36 C64 40 66 56 62 62 L52 62 Z" fill="#e86b84" opacity="0.5"/>
    <path d="M38 22 L46 25" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/><path d="M62 22 L54 25" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse cx="43" cy="33" rx="5.5" ry="7" fill="#fff" stroke="#111827" stroke-width="2"/><ellipse cx="57" cy="33" rx="5.5" ry="7" fill="#fff" stroke="#111827" stroke-width="2"/>
    <circle cx="44" cy="34" r="2.6" fill="#111827"/><circle cx="56" cy="34" r="2.6" fill="#111827"/>
    <path d="M40 46 Q50 54 60 46" fill="none" stroke="#111827" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M30 62 L70 62 L72 80 L28 80 Z" fill="#a5d64a" stroke="#111827" stroke-width="2.5"/>
    <circle cx="39" cy="70" r="4.5" fill="#8e44ad"/><circle cx="60" cy="73" r="4.5" fill="#8e44ad"/>
    <circle cx="39" cy="70" r="1.8" fill="#f472b6"/><circle cx="60" cy="73" r="1.8" fill="#f472b6"/>
  </svg>`,

  sandy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <ellipse cx="22" cy="64" rx="12" ry="18" fill="#a0683c" stroke="#111827" stroke-width="2.5" transform="rotate(-20 22 64)"/>
    <path d="M30 60 L16 68" stroke="#111827" stroke-width="6" stroke-linecap="round"/><path d="M30 60 L16 68" stroke="#f4f7fb" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M70 60 L84 68" stroke="#111827" stroke-width="6" stroke-linecap="round"/><path d="M70 60 L84 68" stroke="#f4f7fb" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="31" y="54" width="38" height="32" rx="10" fill="#f4f7fb" stroke="#111827" stroke-width="2.8"/>
    <ellipse cx="38" cy="88" rx="7" ry="4" fill="#94a3b8" stroke="#111827" stroke-width="2"/><ellipse cx="62" cy="88" rx="7" ry="4" fill="#94a3b8" stroke="#111827" stroke-width="2"/>
    <circle cx="50" cy="70" r="5" fill="#d97706" stroke="#111827" stroke-width="1.5"/>
    <ellipse cx="38" cy="24" rx="5" ry="9" fill="#c68b59" stroke="#111827" stroke-width="2"/>
    <ellipse cx="62" cy="24" rx="5" ry="9" fill="#c68b59" stroke="#111827" stroke-width="2"/>
    <circle cx="50" cy="36" r="16" fill="#c68b59"/>
    <ellipse cx="50" cy="41" rx="11" ry="8" fill="#f3d5b5"/>
    <circle cx="44" cy="33" r="4.8" fill="#fff" stroke="#111827" stroke-width="1.6"/><circle cx="56" cy="33" r="4.8" fill="#fff" stroke="#111827" stroke-width="1.6"/>
    <circle cx="44" cy="33" r="2.2" fill="#111827"/><circle cx="56" cy="33" r="2.2" fill="#111827"/>
    <path d="M44 43 Q50 48 56 43" fill="none" stroke="#111827" stroke-width="2"/>
    <circle cx="50" cy="34" r="22" fill="rgba(180,235,255,0.28)" stroke="#111827" stroke-width="2.5"/>
    <path d="M36 20 Q42 15 48 16" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
    <rect x="32" y="51" width="36" height="5" rx="2" fill="#94a3b8" stroke="#111827" stroke-width="1.5"/>
    <circle cx="62" cy="14" r="6" fill="#ff7ab8" stroke="#111827" stroke-width="1.8"/><circle cx="62" cy="14" r="2.2" fill="#ffe033"/>
  </svg>`,

  squidward: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <path d="M34 62 L20 72" stroke="#111827" stroke-width="6" stroke-linecap="round"/><path d="M34 62 L20 72" stroke="#7fd1c5" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M66 62 L80 72" stroke="#111827" stroke-width="6" stroke-linecap="round"/><path d="M66 62 L80 72" stroke="#7fd1c5" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="34" y="56" width="32" height="22" rx="6" fill="#9e6b43" stroke="#111827" stroke-width="2.8"/>
    <ellipse cx="50" cy="30" rx="22" ry="18" fill="#7fd1c5" stroke="#111827" stroke-width="2.8"/>
    <line x1="42" y1="18" x2="58" y2="18" stroke="#4fa397" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="42" cy="33" rx="6" ry="7" fill="#fef9c3" stroke="#111827" stroke-width="1.8"/><ellipse cx="58" cy="33" rx="6" ry="7" fill="#fef9c3" stroke="#111827" stroke-width="1.8"/>
    <path d="M36 26 L48 26 L48 33 L36 33 Z" fill="#5eb5a8"/><path d="M52 26 L64 26 L64 33 L52 33 Z" fill="#5eb5a8"/>
    <rect x="40" y="33" width="4" height="4" fill="#991b1b"/><rect x="56" y="33" width="4" height="4" fill="#991b1b"/>
    <ellipse cx="50" cy="44" rx="7" ry="11" fill="#5eb5a8" stroke="#111827" stroke-width="2.2"/>
    <rect x="33" y="76" width="6" height="16" rx="3" fill="#7fd1c5" stroke="#111827" stroke-width="2"/>
    <rect x="42" y="76" width="6" height="16" rx="3" fill="#7fd1c5" stroke="#111827" stroke-width="2"/>
    <rect x="52" y="76" width="6" height="16" rx="3" fill="#7fd1c5" stroke="#111827" stroke-width="2"/>
    <rect x="61" y="76" width="6" height="16" rx="3" fill="#7fd1c5" stroke="#111827" stroke-width="2"/>
  </svg>`,

  krabs: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <rect x="38" y="10" width="7" height="18" rx="3" fill="#e5392b" stroke="#111827" stroke-width="2"/>
    <rect x="55" y="10" width="7" height="18" rx="3" fill="#e5392b" stroke="#111827" stroke-width="2"/>
    <ellipse cx="41.5" cy="14" rx="5" ry="8" fill="#fef9c3" stroke="#111827" stroke-width="2"/>
    <ellipse cx="58.5" cy="14" rx="5" ry="8" fill="#fef9c3" stroke="#111827" stroke-width="2"/>
    <circle cx="41.5" cy="15" r="2.2" fill="#111827"/><circle cx="58.5" cy="15" r="2.2" fill="#111827"/>
    <ellipse cx="50" cy="39" rx="22" ry="15" fill="#e5392b" stroke="#111827" stroke-width="2.8"/>
    <path d="M36 44 Q50 51 64 44" fill="none" stroke="#111827" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="18" cy="54" r="11" fill="#e5392b" stroke="#111827" stroke-width="2.5"/>
    <circle cx="82" cy="54" r="11" fill="#e5392b" stroke="#111827" stroke-width="2.5"/>
    <rect x="31" y="52" width="38" height="18" rx="4" fill="#8ecae6" stroke="#111827" stroke-width="2.5"/>
    <rect x="32" y="70" width="36" height="14" rx="3" fill="#1e3a8a" stroke="#111827" stroke-width="2.5"/>
    <rect x="32" y="70" width="36" height="4" fill="#111827"/>
    <rect x="46" y="69" width="8" height="6" rx="1" fill="#ffd24a"/>
    <line x1="40" y1="84" x2="40" y2="93" stroke="#111827" stroke-width="4"/><line x1="60" y1="84" x2="60" y2="93" stroke="#111827" stroke-width="4"/>
  </svg>`,

  mr_krabs_npc: '',
  gary: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <path d="M18 76 Q50 82 84 74 Q88 64 76 62 L24 64 Q14 66 18 76 Z" fill="#7dd3fc" stroke="#111827" stroke-width="2.5"/>
    <circle cx="44" cy="50" r="22" fill="#f472b6" stroke="#111827" stroke-width="2.8"/>
    <path d="M44 50 m-10 0 a 10 10 0 1 0 20 0 a 6 6 0 1 0 -12 0" fill="none" stroke="#9d174d" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="30" cy="40" r="3" fill="#7e22ce"/><circle cx="54" cy="36" r="3" fill="#7e22ce"/>
    <line x1="68" y1="62" x2="70" y2="34" stroke="#111827" stroke-width="6" stroke-linecap="round"/><line x1="68" y1="62" x2="70" y2="34" stroke="#7dd3fc" stroke-width="3.5" stroke-linecap="round"/>
    <line x1="78" y1="62" x2="82" y2="34" stroke="#111827" stroke-width="6" stroke-linecap="round"/><line x1="78" y1="62" x2="82" y2="34" stroke="#7dd3fc" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="70" cy="32" r="6" fill="#fff" stroke="#111827" stroke-width="2"/><circle cx="82" cy="32" r="6" fill="#fff" stroke="#111827" stroke-width="2"/>
    <circle cx="71" cy="32" r="2.5" fill="#111827"/><circle cx="83" cy="32" r="2.5" fill="#111827"/>
  </svg>`,

  mrs_puff: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <circle cx="50" cy="56" r="28" fill="#f7d060" stroke="#111827" stroke-width="2.8"/>
    <ellipse cx="50" cy="68" rx="18" ry="13" fill="#fff"/>
    <rect x="34" y="20" width="32" height="12" rx="4" fill="#2563eb" stroke="#111827" stroke-width="2.2"/>
    <rect x="34" y="28" width="32" height="4" fill="#fff"/>
    <circle cx="40" cy="48" r="6" fill="#fff" stroke="#111827" stroke-width="1.8"/><circle cx="60" cy="48" r="6" fill="#fff" stroke="#111827" stroke-width="1.8"/>
    <circle cx="41" cy="48" r="2.5" fill="#111827"/><circle cx="61" cy="48" r="2.5" fill="#111827"/>
    <path d="M43 60 Q50 66 57 60" fill="none" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,

  king_claw: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <ellipse cx="50" cy="64" rx="28" ry="20" fill="#475569" stroke="#111827" stroke-width="2.8"/>
    <circle cx="16" cy="52" r="10" fill="#64748b" stroke="#111827" stroke-width="2.5"/><circle cx="84" cy="52" r="10" fill="#64748b" stroke="#111827" stroke-width="2.5"/>
    <circle cx="50" cy="36" r="16" fill="rgba(180,235,255,0.4)" stroke="#111827" stroke-width="2.2"/>
    <rect x="42" y="26" width="16" height="20" rx="8" fill="#22c55e" stroke="#111827" stroke-width="2"/>
    <line x1="46" y1="26" x2="42" y2="14" stroke="#15803d" stroke-width="2.5"/><line x1="54" y1="26" x2="58" y2="14" stroke="#15803d" stroke-width="2.5"/>
    <circle cx="50" cy="33" r="5" fill="#fef08a"/><circle cx="50" cy="33" r="2.5" fill="#dc2626"/>
    <polygon points="34,20 38,6 45,14 50,4 55,14 62,6 66,20" fill="#ffd24a" stroke="#111827" stroke-width="1.8"/>
  </svg>`,

  gloom_maw: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <ellipse cx="50" cy="54" rx="34" ry="30" fill="#be185d" stroke="#111827" stroke-width="3"/>
    <circle cx="50" cy="58" r="20" fill="#4c0519"/>
    <polygon points="34,44 39,54 44,44" fill="#fff"/><polygon points="46,42 50,53 54,42" fill="#fff"/><polygon points="56,44 61,54 66,44" fill="#fff"/>
    <ellipse cx="50" cy="68" rx="10" ry="6" fill="#fb7185"/>
    <circle cx="38" cy="32" r="5" fill="#fef08a"/><circle cx="62" cy="32" r="5" fill="#fef08a"/>
    <circle cx="38" cy="32" r="2.2" fill="#dc2626"/><circle cx="62" cy="32" r="2.2" fill="#dc2626"/>
  </svg>`,

  crab: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <ellipse cx="50" cy="62" rx="28" ry="18" fill="#e5392b" stroke="#111827" stroke-width="2.5"/>
    <circle cx="18" cy="44" r="10" fill="#e5392b" stroke="#111827" stroke-width="2.2"/><circle cx="82" cy="44" r="10" fill="#e5392b" stroke="#111827" stroke-width="2.2"/>
    <circle cx="40" cy="38" r="7" fill="#fff" stroke="#111827" stroke-width="1.8"/><circle cx="60" cy="38" r="7" fill="#fff" stroke="#111827" stroke-width="1.8"/>
    <circle cx="41" cy="38" r="3" fill="#111827"/><circle cx="61" cy="38" r="3" fill="#111827"/>
  </svg>`,

  urchin: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <polygon points="50,8 58,28 78,18 68,38 90,48 70,58 80,78 58,68 50,90 42,68 20,78 30,58 10,48 32,38 22,18 42,28" fill="#4a1d7a" stroke="#111827" stroke-width="2"/>
    <circle cx="50" cy="50" r="22" fill="#8f3fd1"/>
    <circle cx="42" cy="46" r="5" fill="#fff"/><circle cx="58" cy="46" r="5" fill="#fff"/>
    <circle cx="42" cy="46" r="2.2" fill="#111827"/><circle cx="58" cy="46" r="2.2" fill="#111827"/>
  </svg>`,

  jelly: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <path d="M22 48 C22 20 78 20 78 48 Z" fill="#ff7ab8" stroke="#111827" stroke-width="2.5"/>
    <rect x="22" y="45" width="56" height="6" fill="#c0307a"/>
    <path d="M32 51 Q28 68 34 86 M44 51 Q48 68 42 88 M56 51 Q52 68 58 88 M68 51 Q72 68 66 86" fill="none" stroke="#ff9ad0" stroke-width="4" stroke-linecap="round"/>
  </svg>`,

  eel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <path d="M16 62 Q35 34 56 54 T86 42" fill="none" stroke="#111827" stroke-width="22" stroke-linecap="round"/>
    <path d="M16 62 Q35 34 56 54 T86 42" fill="none" stroke="#48b89f" stroke-width="17" stroke-linecap="round"/>
    <circle cx="80" cy="42" r="5" fill="#fff" stroke="#111827" stroke-width="1.5"/><circle cx="81" cy="42" r="2.2" fill="#111827"/>
  </svg>`,
};

PORTRAIT_SVGS.mr_krabs_npc = PORTRAIT_SVGS.krabs;

interface CartoonPortraitProps {
  id: string;
  size?: number;
  locked?: boolean;
  animate?: boolean;
}

export function CartoonPortrait({
  id,
  size = 68,
  locked = false,
  animate = true,
}: CartoonPortraitProps) {
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const pulse = useSharedValue(0);

  const phaseDelay = useMemo(() => {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 700;
    return h;
  }, [id]);

  useEffect(() => {
    if (!animate || locked || reduceMotion) {
      pulse.value = 0;
      return;
    }
    pulse.value = withDelay(
      phaseDelay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 950, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 950, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
    );
  }, [animate, locked, reduceMotion, phaseDelay, pulse]);

  const animStyle = useAnimatedStyle(() => {
    const t = pulse.value;
    return {
      transform: [
        { translateY: -t * 3.5 },
        { scaleX: 1 + (0.5 - Math.abs(t - 0.5)) * 0.05 },
        { scaleY: 1 - (0.5 - Math.abs(t - 0.5)) * 0.04 },
        { rotate: `${(t - 0.5) * 4}deg` },
      ],
    };
  });

  const svgUri = useMemo(() => {
    const svg = PORTRAIT_SVGS[id];
    if (!svg) return null;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, [id]);

  if (locked || !svgUri) {
    return (
      <View style={[styles.locked, { width: size, height: size, borderRadius: size / 2 }]}>
        <View style={styles.qDot} />
      </View>
    );
  }

  return (
    <Animated.View style={[{ width: size, height: size }, animStyle]}>
      <Image
        source={{ uri: svgUri }}
        style={{ width: size, height: size }}
        contentFit="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  locked: {
    backgroundColor: 'rgba(10,30,54,0.85)',
    borderWidth: 2,
    borderColor: '#2a4d73',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
});
