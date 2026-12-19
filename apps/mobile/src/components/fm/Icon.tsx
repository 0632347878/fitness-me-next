import { useContext } from "react";
import Svg, { Circle, Line, Path, Polyline, Rect } from "react-native-svg";

import { useTheme } from "../../theme";
import { FmColorContext } from "./colorContext";

// Ported 1:1 from apps/web/src/components/fm/index.tsx:65-155 (16 icons).
// Web uses `currentColor`; here the colour is `c`, else the colour provided by
// the surrounding FmBtn, else `colors.textPrimary`.
export type IconProps = { s?: number; c?: string };

function useIconColor(c: string | undefined): string {
  const inherited = useContext(FmColorContext);
  const { colors } = useTheme();
  return c ?? inherited ?? colors.textPrimary;
}

// Outline icon frame: viewBox 0 0 24 24, fill none, round caps.
function Stroked({
  s,
  c,
  strokeWidth,
  linejoin = false,
  children,
}: {
  s: number;
  c: string;
  strokeWidth: number;
  linejoin?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Svg
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill="none"
      stroke={c}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin={linejoin ? "round" : undefined}
    >
      {children}
    </Svg>
  );
}

// index.tsx:68-73
function Home({ s = 22, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={1.8} linejoin>
      <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <Polyline points="9 22 9 12 15 12 15 22" />
    </Stroked>
  );
}

// index.tsx:74-78
function Dumbbell({ s = 22, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={1.8} linejoin>
      <Path d="M6 4v16M18 4v16M6 9h12M6 15h12M4 6h2M4 18h2M18 6h2M18 18h2" />
    </Stroked>
  );
}

// index.tsx:79-83
function Search({ s = 22, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={1.8} linejoin>
      <Circle cx="11" cy="11" r="8" />
      <Line x1="21" y1="21" x2="16.65" y2="16.65" />
    </Stroked>
  );
}

// index.tsx:84-88
function Chart({ s = 22, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={1.8} linejoin>
      <Line x1="18" y1="20" x2="18" y2="10" />
      <Line x1="12" y1="20" x2="12" y2="4" />
      <Line x1="6" y1="20" x2="6" y2="14" />
    </Stroked>
  );
}

// index.tsx:89-93 (no linejoin on web)
function Plus({ s = 20, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={2.5}>
      <Line x1="12" y1="5" x2="12" y2="19" />
      <Line x1="5" y1="12" x2="19" y2="12" />
    </Stroked>
  );
}

// index.tsx:94-99 (filled, no stroke; first path opacity .8)
function Flame({ s = 16, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
      <Path
        d="M12 2c0 0-5 5-5 11a5 5 0 0010 0c0-3.5-2-6-2-6s-1 3-3 3c0 0 1-5 0-8z"
        opacity={0.8}
      />
      <Path d="M12 14c-1.1 0-2-.9-2-2 0-1.5 2-4 2-4s2 2.5 2 4c0 1.1-.9 2-2 2z" />
    </Svg>
  );
}

// index.tsx:100-104 (no linejoin on web)
function Timer({ s = 14, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={1.8}>
      <Circle cx="12" cy="12" r="9" />
      <Polyline points="12 7 12 12 15 15" />
    </Stroked>
  );
}

// index.tsx:105-109
function ChevDown({ s = 14, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={2} linejoin>
      <Polyline points="6 9 12 15 18 9" />
    </Stroked>
  );
}

// index.tsx:110-114 (filled, no stroke)
function Bolt({ s = 18, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
      <Path d="M13 2L4.09 12.69A1 1 0 005 14h6v8l8.91-10.69A1 1 0 0019 10h-6V2z" />
    </Svg>
  );
}

// index.tsx:115-120
function User({ s = 22, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={1.8} linejoin>
      <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <Circle cx="12" cy="7" r="4" />
    </Stroked>
  );
}

// index.tsx:121-126
function Pencil({ s = 16, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={1.8} linejoin>
      <Path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <Path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </Stroked>
  );
}

// index.tsx:127-131
function Check({ s = 14, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={2.5} linejoin>
      <Polyline points="20 6 9 17 4 12" />
    </Stroked>
  );
}

// index.tsx:132-136 (no linejoin on web)
function ChevLeft({ s = 16, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={2}>
      <Polyline points="15 18 9 12 15 6" />
    </Stroked>
  );
}

// index.tsx:137-141 (no linejoin on web)
function ChevRight({ s = 14, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={2}>
      <Polyline points="9 18 15 12 9 6" />
    </Stroked>
  );
}

// index.tsx:142-148
function PlusCircle({ s = 15, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={2} linejoin>
      <Circle cx="12" cy="12" r="9" />
      <Line x1="12" y1="8" x2="12" y2="16" />
      <Line x1="8" y1="12" x2="16" y2="12" />
    </Stroked>
  );
}

// index.tsx:149-156 (no linejoin on web)
function Calendar({ s = 15, c }: IconProps) {
  const color = useIconColor(c);
  return (
    <Stroked s={s} c={color} strokeWidth={1.8}>
      <Rect x="3" y="4" width="18" height="18" rx="2" />
      <Line x1="16" y1="2" x2="16" y2="6" />
      <Line x1="8" y1="2" x2="8" y2="6" />
      <Line x1="3" y1="10" x2="21" y2="10" />
    </Stroked>
  );
}

export const Icon = {
  Home,
  Dumbbell,
  Search,
  Chart,
  Plus,
  Flame,
  Timer,
  ChevDown,
  Bolt,
  User,
  Pencil,
  Check,
  ChevLeft,
  ChevRight,
  PlusCircle,
  Calendar,
};
