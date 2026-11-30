import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Line, Polyline, Rect } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotoText } from './MotoText';
import { colors } from '@/theme';

/** A point on the stylised map, in 0..1 coordinates. Replaced by real maps in Step 3. */
export type MapPoint = { x: number; y: number };
export type MapStop = MapPoint & { role: 'pickup' | 'stop' | 'dropoff' };

type Props = {
  me?: MapPoint;
  stops?: MapStop[];
  bikes?: MapPoint[];
  vehicle?: MapPoint;
  style?: StyleProp<ViewStyle>;
  dim?: boolean;
};

const H_ROADS = [18, 36, 54, 72, 88];
const V_ROADS = [16, 34, 52, 70, 86];
const DIAGONALS = [
  [0, 62, 40, 100],
  [60, 0, 100, 46],
];
const BLOCKS = [
  [20, 22, 12, 10],
  [56, 40, 16, 12],
  [38, 60, 10, 14],
  [72, 66, 14, 10],
];

function Marker({ x, y, size = 34, children }: MapPoint & { size?: number; children: ReactNode }) {
  return (
    <View
      pointerEvents="none"
      style={[
        styles.marker,
        { left: `${x * 100}%`, top: `${y * 100}%`, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 },
      ]}
    >
      {children}
    </View>
  );
}

/** Stylised dark city grid with route, stops, nearby bikes and the live vehicle. */
export function MockMap({ me, stops, bikes, vehicle, style, dim = false }: Props) {
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [pulse]);
  const halo = useAnimatedStyle(() => ({
    opacity: 0.5 - pulse.value * 0.4,
    transform: [{ scale: 1 + pulse.value * 1.6 }],
  }));

  const points = stops && stops.length > 1 ? stops.map((s) => `${s.x * 100},${s.y * 100}`).join(' ') : null;
  let stopNo = 0;

  return (
    <View style={[styles.root, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        {H_ROADS.map((y, i) => (
          <Line key={`h${i}`} x1={0} y1={y} x2={100} y2={y} stroke="#141414" strokeWidth={2.2} />
        ))}
        {V_ROADS.map((x, i) => (
          <Line key={`v${i}`} x1={x} y1={0} x2={x} y2={100} stroke="#141414" strokeWidth={2.2} />
        ))}
        {DIAGONALS.map((d, i) => (
          <Line key={`d${i}`} x1={d[0]} y1={d[1]} x2={d[2]} y2={d[3]} stroke="#171717" strokeWidth={3} />
        ))}
        {BLOCKS.map((b, i) => (
          <Rect key={`b${i}`} x={b[0]} y={b[1]} width={b[2]} height={b[3]} fill="#101010" stroke="#1C1C1C" strokeWidth={0.6} />
        ))}
        {points ? (
          <>
            <Polyline
              points={points}
              fill="none"
              stroke={colors.brandPrimary}
              strokeWidth={1.6}
              strokeOpacity={0.35}
              strokeLinejoin="round"
            />
            <Polyline
              points={points}
              fill="none"
              stroke={colors.brandPrimary}
              strokeWidth={0.9}
              strokeDasharray="3,2"
              strokeLinejoin="round"
            />
          </>
        ) : null}
      </Svg>
      {dim ? <View style={styles.scrim} pointerEvents="none" /> : null}
      {bikes?.map((b, i) => (
        <Marker key={`bike${i}`} x={b.x} y={b.y} size={26}>
          <View style={styles.bikeDot}>
            <MaterialCommunityIcons name="motorbike" size={15} color={colors.onBrandPrimary} />
          </View>
        </Marker>
      ))}
      {me ? (
        <Marker x={me.x} y={me.y} size={40}>
          <Animated.View style={[styles.meHalo, halo]} />
          <View style={styles.meDot} />
        </Marker>
      ) : null}
      {stops?.map((s, i) => {
        const drop = s.role === 'dropoff';
        const label = s.role === 'pickup' ? 'A' : drop ? '' : String(++stopNo);
        return (
          <Marker key={`stop${i}`} x={s.x} y={s.y} size={30}>
            <View style={[styles.pin, drop && styles.pinDrop]}>
              {drop ? (
                <MaterialCommunityIcons
                  name="flag-checkered"
                  size={16}
                  color={colors.onBrandPrimary}
                  style={styles.unrotate}
                />
              ) : (
                <MotoText variant="h3" color={colors.onBrandPrimary} style={styles.pinLabel}>
                  {label}
                </MotoText>
              )}
            </View>
          </Marker>
        );
      })}
      {vehicle ? (
        <Marker x={vehicle.x} y={vehicle.y} size={44}>
          <View style={styles.vehicle}>
            <MaterialCommunityIcons name="motorbike" size={22} color={colors.onBrandPrimary} />
          </View>
        </Marker>
      ) : null}
    </View>
  );
}

const neon = {
  shadowColor: colors.brandPrimary,
  shadowOffset: { width: 0, height: 0 },
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface, overflow: 'hidden' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(10,10,10,0.35)' },
  marker: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  bikeDot: {
    ...neon,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 8,
  },
  meHalo: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: colors.brandPrimary },
  meDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.brandPrimary,
    borderWidth: 3,
    borderColor: colors.surface,
  },
  pin: {
    ...neon,
    width: 28,
    height: 28,
    borderRadius: 4,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.brandHighlight,
    transform: [{ rotate: '45deg' }],
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 8,
  },
  pinDrop: { backgroundColor: colors.onSurface, borderColor: colors.onSurface },
  pinLabel: { transform: [{ rotate: '-45deg' }], fontSize: 14, lineHeight: 16 },
  unrotate: { transform: [{ rotate: '-45deg' }] },
  vehicle: {
    ...neon,
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.brandHighlight,
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 12,
  },
});
