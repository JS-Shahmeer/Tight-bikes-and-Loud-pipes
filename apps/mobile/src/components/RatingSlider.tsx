import { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import { MotoText } from './MotoText';
import { colors, glow, radius } from '@/theme';

type Props = { value: number; onChange: (value: number) => void; min?: number; max?: number };

const THUMB = 34;

/** Drag or tap to pick a rating with one decimal place (1.0 to 5.0). */
export function RatingSlider({ value, onChange, min = 1, max = 5 }: Props) {
  const [width, setWidth] = useState(0);
  const usable = Math.max(1, width - THUMB);
  const frac = (value - min) / (max - min);
  const start = useRef(0);
  const latest = useRef({ usable, frac, value, onChange, min, max });
  latest.current = { usable, frac, value, onChange, min, max };

  const responder = useMemo(() => {
    const commit = (x: number) => {
      const { usable: u, value: v, onChange: cb, min: lo, max: hi } = latest.current;
      const f = Math.max(0, Math.min(1, x / u));
      const next = Math.round((lo + f * (hi - lo)) * 10) / 10;
      if (next !== v) cb(next);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        start.current = e.nativeEvent.locationX - THUMB / 2;
        commit(start.current);
      },
      onPanResponderMove: (_, g) => commit(start.current + g.dx),
    });
  }, []);

  return (
    <View style={styles.wrap}>
      <View style={styles.track} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} {...responder.panHandlers}>
        <View style={[styles.fill, { width: frac * usable + THUMB / 2 }]} pointerEvents="none" />
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[styles.tick, { left: `${(i / 4) * 100}%` }]} pointerEvents="none" />
        ))}
        <View style={[styles.thumb, glow(colors.brandPrimary, 12), { left: frac * usable }]} pointerEvents="none">
          <View style={styles.thumbCore} />
        </View>
      </View>
      <View style={styles.scale}>
        <MotoText variant="label" color={colors.info}>
          {min.toFixed(1)}
        </MotoText>
        <MotoText variant="label" color={colors.info}>
          {max.toFixed(1)}
        </MotoText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'stretch' },
  track: {
    height: THUMB,
    justifyContent: 'center',
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
  },
  fill: {
    position: 'absolute',
    left: 0,
    height: '100%',
    backgroundColor: colors.brandPrimary,
    borderRadius: radius.pill,
    opacity: 0.35,
  },
  tick: { position: 'absolute', width: 2, height: 8, backgroundColor: colors.borderStrong },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.chromeMid,
    borderWidth: 2,
    borderColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbCore: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.brandPrimary },
  scale: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, paddingHorizontal: 2 },
});
