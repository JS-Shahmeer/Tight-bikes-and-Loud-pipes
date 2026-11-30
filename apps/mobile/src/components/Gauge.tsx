import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { MotoText } from './MotoText';
import { colors } from '@/theme';

type Props = {
  size?: number;
  min?: number;
  max?: number;
  value: number;
  sweep?: number;
  startAngle?: number;
  progressColor?: string;
  trackColor?: string;
  ticks?: number;
  strokeWidth?: number;
  centerTop?: string;
  centerBottom?: string;
  centerValue?: string;
  showNeedle?: boolean;
};

const polar = (cx: number, cy: number, r: number, deg: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
};

const arc = (cx: number, cy: number, r: number, from: number, to: number) => {
  const s = polar(cx, cy, r, from);
  const e = polar(cx, cy, r, to);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
};

/** Speedometer-style dial with an animated needle, used for trip progress. */
export function Gauge({
  size = 220,
  min = 0,
  max = 100,
  value,
  sweep = 270,
  startAngle = -135,
  progressColor = colors.brandPrimary,
  trackColor = colors.surfaceTertiary,
  ticks = 9,
  strokeWidth = 12,
  centerTop,
  centerBottom,
  centerValue,
  showNeedle = true,
}: Props) {
  const c = size / 2;
  const r = size / 2 - strokeWidth;
  const frac = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const endAngle = startAngle + sweep;
  const valueAngle = startAngle + frac * sweep;
  const needleLen = r - strokeWidth * 0.6;

  const rot = useSharedValue(startAngle);
  useEffect(() => {
    rot.value = withTiming(valueAngle, { duration: 900, easing: Easing.out(Easing.exp) });
  }, [valueAngle, rot]);
  const needle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value}deg` }] }));

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Path d={arc(c, c, r, startAngle, endAngle)} stroke={trackColor} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
        <Path d={arc(c, c, r, startAngle, valueAngle)} stroke={progressColor} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
        {Array.from({ length: ticks }).map((_, i) => {
          const a = startAngle + (i / (ticks - 1)) * sweep;
          const o = polar(c, c, r + strokeWidth * 0.35, a);
          const n = polar(c, c, r - strokeWidth * 0.65, a);
          return (
            <Line
              key={i}
              x1={o.x}
              y1={o.y}
              x2={n.x}
              y2={n.y}
              stroke={a <= valueAngle + 0.01 ? progressColor : colors.borderStrong}
              strokeWidth={2}
              strokeLinecap="round"
            />
          );
        })}
        <Circle cx={c} cy={c} r={strokeWidth * 0.6} fill={colors.surfaceTertiary} stroke={colors.borderStrong} strokeWidth={1.5} />
      </Svg>
      {showNeedle ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.needleWrap, { left: c, top: c - needleLen, height: needleLen }, needle]}
        >
          <View style={[styles.needle, { backgroundColor: progressColor }]} />
        </Animated.View>
      ) : null}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center]}>
        {centerTop ? (
          <MotoText variant="label" color={colors.info}>
            {centerTop}
          </MotoText>
        ) : null}
        {centerValue ? (
          <MotoText variant="metric" style={styles.value}>
            {centerValue}
          </MotoText>
        ) : null}
        {centerBottom ? (
          <MotoText variant="label" color={progressColor}>
            {centerBottom}
          </MotoText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  needleWrap: {
    position: 'absolute',
    width: 6,
    marginLeft: -3,
    transformOrigin: '50% 100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  needle: { width: 4, flex: 1, borderTopLeftRadius: 2, borderTopRightRadius: 2 },
  center: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  value: { fontSize: 44, lineHeight: 46 },
});
