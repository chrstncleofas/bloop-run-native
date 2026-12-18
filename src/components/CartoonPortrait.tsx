import { Image } from 'expo-image';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

const PORTRAIT_SVGS: Record<string, string> = {
  bloop: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <path d="M50 26 Q54 14 62 12" fill="none" stroke="#3fb98a" stroke-width="4" stroke-linecap="round"/>
    <circle cx="63" cy="12" r="9" fill="#fff27a" opacity="0.4"/>
    <circle cx="63" cy="12" r="5" fill="#fff27a" stroke="#d9b818" stroke-width="1.5"/>
    <path d="M26 56 L10 58 L14 68 L26 64 Z" fill="#e8434f"/>
    <rect x="26" y="26" width="48" height="52" rx="22" fill="#6fe3b0" stroke="#3fb98a" stroke-width="2.5"/>
    <ellipse cx="52" cy="64" rx="14" ry="9" fill="#c9f7e3"/>
    <rect x="27" y="54" width="46" height="7" fill="#e8434f"/>
    <circle cx="42" cy="40" r="8" fill="#fff" stroke="#1f3d33" stroke-width="1.5"/><circle cx="60" cy="40" r="8" fill="#fff" stroke="#1f3d33" stroke-width="1.5"/>
    <circle cx="44" cy="41" r="3.6" fill="#14304a"/><circle cx="62" cy="41" r="3.6" fill="#14304a"/>
    <circle cx="45.5" cy="39.5" r="1.4" fill="#fff"/><circle cx="63.5" cy="39.5" r="1.4" fill="#fff"/>
    <path d="M44 48 Q51 54 58 48" fill="none" stroke="#1f5a46" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="38" cy="82" rx="9" ry="5" fill="#ff9a3c"/><ellipse cx="62" cy="82" rx="9" ry="5" fill="#ff9a3c"/>
  </svg>`,

  puffy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <polygon points="36,24 41,10 46,24" fill="#d9701a"/><polygon points="46,22 51,8 56,22" fill="#d9701a"/><polygon points="56,24 61,10 66,24" fill="#d9701a"/>
    <ellipse cx="20" cy="54" rx="6" ry="10" fill="#d9701a"/><ellipse cx="80" cy="54" rx="6" ry="10" fill="#d9701a"/>
    <rect x="24" y="24" width="52" height="54" rx="26" fill="#ffa24a" stroke="#d9701a" stroke-width="2.5"/>
    <ellipse cx="50" cy="64" rx="16" ry="10" fill="#ffe2b8"/>
    <rect x="25" y="54" width="50" height="6" fill="#4aa3ff"/>
    <circle cx="41" cy="41" r="7.5" fill="#fff" stroke="#1f3d33" stroke-width="1.5"/><circle cx="59" cy="41" r="7.5" fill="#fff" stroke="#1f3d33" stroke-width="1.5"/>
    <circle cx="42" cy="42" r="3.4" fill="#14304a"/><circle cx="60" cy="42" r="3.4" fill="#14304a"/>
    <circle cx="50" cy="49" r="3" fill="#5a1f1f"/>
    <ellipse cx="38" cy="82" rx="8" ry="5" fill="#ff9a3c"/><ellipse cx="62" cy="82" rx="8" ry="5" fill="#ff9a3c"/>
  </svg>`,

  shelby: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <ellipse cx="32" cy="54" rx="18" ry="22" fill="#8a5a2b" stroke="#5c3a18" stroke-width="2.5"/>
    <line x1="32" y1="34" x2="32" y2="74" stroke="#5c3a18" stroke-width="2"/><line x1="16" y1="54" x2="48" y2="54" stroke="#5c3a18" stroke-width="2"/>
    <rect x="30" y="28" width="46" height="50" rx="22" fill="#7bd36a" stroke="#4fa844" stroke-width="2.5"/>
    <ellipse cx="54" cy="64" rx="14" ry="9" fill="#dff7c8"/>
    <rect x="31" y="54" width="44" height="6" fill="#ffd24a"/>
    <circle cx="46" cy="42" r="7.5" fill="#fff" stroke="#1f3d33" stroke-width="1.5"/><circle cx="63" cy="42" r="7.5" fill="#fff" stroke="#1f3d33" stroke-width="1.5"/>
    <circle cx="47" cy="43" r="3.3" fill="#14304a"/><circle cx="64" cy="43" r="3.3" fill="#14304a"/>
    <path d="M48 49 Q54 54 60 49" fill="none" stroke="#1f5a46" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="42" cy="82" rx="8" ry="5" fill="#ff9a3c"/><ellipse cx="64" cy="82" rx="8" ry="5" fill="#ff9a3c"/>
  </svg>`,

  zippy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <polyline points="42,28 36,18 42,15 36,8" fill="none" stroke="#7f56d9" stroke-width="3" stroke-linecap="round"/>
    <polyline points="58,28 64,18 58,15 64,8" fill="none" stroke="#7f56d9" stroke-width="3" stroke-linecap="round"/>
    <circle cx="36" cy="8" r="3.5" fill="#ffe033"/><circle cx="64" cy="8" r="3.5" fill="#ffe033"/>
    <rect x="26" y="26" width="48" height="52" rx="22" fill="#b48cff" stroke="#7f56d9" stroke-width="2.5"/>
    <polygon points="54,58 44,68 50,68 46,76 58,64 52,64" fill="#ffe033"/>
    <rect x="27" y="52" width="46" height="6" fill="#ffe033"/>
    <circle cx="41" cy="40" r="7.5" fill="#fff" stroke="#1f3d33" stroke-width="1.5"/><circle cx="59" cy="40" r="7.5" fill="#fff" stroke="#1f3d33" stroke-width="1.5"/>
    <circle cx="43" cy="41" r="3.4" fill="#14304a"/><circle cx="61" cy="41" r="3.4" fill="#14304a"/>
    <ellipse cx="38" cy="82" rx="8" ry="5" fill="#ff9a3c"/><ellipse cx="62" cy="82" rx="8" ry="5" fill="#ff9a3c"/>
  </svg>`,

  gilda: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <circle cx="38" cy="24" r="8" fill="#7de3ff"/><circle cx="50" cy="20" r="10" fill="#7de3ff"/><circle cx="62" cy="24" r="8" fill="#7de3ff"/>
    <rect x="26" y="26" width="48" height="52" rx="22" fill="#ff8fc0" stroke="#d9619c" stroke-width="2.5"/>
    <ellipse cx="50" cy="64" rx="14" ry="9" fill="#ffd9ea"/>
    <rect x="27" y="54" width="46" height="6" fill="#7de3ff"/>
    <circle cx="41" cy="40" r="7.5" fill="#fff" stroke="#1f3d33" stroke-width="1.5"/><circle cx="59" cy="40" r="7.5" fill="#fff" stroke="#1f3d33" stroke-width="1.5"/>
    <circle cx="43" cy="41" r="3.4" fill="#14304a"/><circle cx="61" cy="41" r="3.4" fill="#14304a"/>
    <path d="M44 48 Q50 54 56 48" fill="none" stroke="#5a1f1f" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="38" cy="82" rx="8" ry="5" fill="#ff9a3c"/><ellipse cx="62" cy="82" rx="8" ry="5" fill="#ff9a3c"/>
  </svg>`,

  marlo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <circle cx="50" cy="46" r="24" fill="#d4745a" stroke="#9a4530" stroke-width="2.2"/>
    <rect x="30" y="20" width="40" height="10" rx="4" fill="#ffd24a" stroke="#b45309" stroke-width="1.8"/>
    <circle cx="41" cy="44" r="6" fill="#fff" stroke="#14304a" stroke-width="1.4"/><circle cx="59" cy="44" r="6" fill="#fff" stroke="#14304a" stroke-width="1.4"/>
    <circle cx="42" cy="44" r="2.6" fill="#14304a"/><circle cx="60" cy="44" r="2.6" fill="#14304a"/>
    <path d="M32 70 Q40 84 44 70 Q50 86 56 70 Q62 84 68 70" fill="none" stroke="#d4745a" stroke-width="7" stroke-linecap="round"/>
  </svg>`,

  pip: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <line x1="60" y1="36" x2="78" y2="18" stroke="#7dffe8" stroke-width="3" stroke-linecap="round"/>
    <line x1="56" y1="36" x2="70" y2="16" stroke="#7dffe8" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="48" cy="54" rx="24" ry="16" fill="#ff9b7a" stroke="#d46042" stroke-width="2.2"/>
    <circle cx="58" cy="48" r="6" fill="#fff" stroke="#111827" stroke-width="1.5"/>
    <circle cx="60" cy="48" r="2.6" fill="#111827"/>
  </svg>`,

  coralina: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <circle cx="32" cy="46" r="10" fill="#ff7ab8"/>
    <rect x="34" y="24" width="32" height="52" rx="16" fill="#ffd06b" stroke="#c9932c" stroke-width="2.2"/>
    <ellipse cx="68" cy="38" rx="10" ry="5" fill="#ffd06b"/>
    <circle cx="54" cy="36" r="6" fill="#fff" stroke="#14304a" stroke-width="1.5"/>
    <circle cx="56" cy="36" r="2.5" fill="#14304a"/>
  </svg>`,

  king_claw: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <ellipse cx="50" cy="62" rx="28" ry="18" fill="#b3261e" stroke="#6e140f" stroke-width="2.5"/>
    <circle cx="18" cy="44" r="11" fill="#b3261e" stroke="#6e140f" stroke-width="2"/><circle cx="82" cy="44" r="11" fill="#b3261e" stroke="#6e140f" stroke-width="2"/>
    <circle cx="40" cy="40" r="7" fill="#fff" stroke="#111827" stroke-width="1.5"/><circle cx="60" cy="40" r="7" fill="#fff" stroke="#111827" stroke-width="1.5"/>
    <circle cx="41" cy="40" r="3" fill="#111827"/><circle cx="61" cy="40" r="3" fill="#111827"/>
    <polygon points="34,28 38,14 45,22 50,10 55,22 62,14 66,28" fill="#ffd24a" stroke="#b45309" stroke-width="1.5"/>
  </svg>`,

  gloom_maw: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <ellipse cx="50" cy="54" rx="34" ry="30" fill="#3d1470" stroke="#12081f" stroke-width="2.5"/>
    <polygon points="34,54 40,66 46,54" fill="#f4f0e0"/><polygon points="46,54 50,66 54,54" fill="#f4f0e0"/><polygon points="54,54 60,66 66,54" fill="#f4f0e0"/>
    <circle cx="36" cy="36" r="7" fill="#ffe94a"/><circle cx="64" cy="36" r="7" fill="#ffe94a"/>
    <circle cx="38" cy="36" r="3" fill="#c00018"/><circle cx="66" cy="36" r="3" fill="#c00018"/>
  </svg>`,

  crab: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <ellipse cx="50" cy="62" rx="28" ry="18" fill="#e5392b" stroke="#991b1b" stroke-width="2.2"/>
    <circle cx="18" cy="44" r="10" fill="#e5392b" stroke="#991b1b" stroke-width="2"/><circle cx="82" cy="44" r="10" fill="#e5392b" stroke="#991b1b" stroke-width="2"/>
    <circle cx="40" cy="38" r="7" fill="#fff" stroke="#111827" stroke-width="1.5"/><circle cx="60" cy="38" r="7" fill="#fff" stroke="#111827" stroke-width="1.5"/>
    <circle cx="41" cy="38" r="3" fill="#111827"/><circle cx="61" cy="38" r="3" fill="#111827"/>
  </svg>`,

  urchin: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <polygon points="50,8 58,28 78,18 68,38 90,48 70,58 80,78 58,68 50,90 42,68 20,78 30,58 10,48 32,38 22,18 42,28" fill="#4a1d7a"/>
    <circle cx="50" cy="50" r="22" fill="#8f3fd1"/>
    <circle cx="42" cy="46" r="5" fill="#fff"/><circle cx="58" cy="46" r="5" fill="#fff"/>
    <circle cx="42" cy="46" r="2.2" fill="#111827"/><circle cx="58" cy="46" r="2.2" fill="#111827"/>
  </svg>`,

  jelly: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <path d="M22 48 C22 20 78 20 78 48 Z" fill="#ff7ab8" stroke="#c0307a" stroke-width="2.2"/>
    <rect x="22" y="45" width="56" height="6" fill="#c0307a"/>
    <path d="M32 51 Q28 68 34 86 M44 51 Q48 68 42 88 M56 51 Q52 68 58 88 M68 51 Q72 68 66 86" fill="none" stroke="#ff9ad0" stroke-width="4" stroke-linecap="round"/>
  </svg>`,

  eel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <path d="M16 62 Q35 34 56 54 T86 42" fill="none" stroke="#48b89f" stroke-width="18" stroke-linecap="round"/>
    <circle cx="80" cy="42" r="5" fill="#fff"/><circle cx="81" cy="42" r="2.2" fill="#111827"/>
  </svg>`,
};

interface CartoonPortraitProps {
  id: string;
  size?: number;
  locked?: boolean;
}

export function CartoonPortrait({ id, size = 68, locked = false }: CartoonPortraitProps) {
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
    <Image
      source={{ uri: svgUri }}
      style={{ width: size, height: size }}
      contentFit="contain"
    />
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
