import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Place } from '@tblp/shared';
import { MockMap, MotoInput, MotoText, ScreenHeader } from '@/components';
import { PLACES, SAVED_PLACES } from '@/data/places';
import { useBooking } from '@/providers/BookingProvider';
import { colors, radius, spacing } from '@/theme';

type Target = 'pickup' | 'stop' | 'dropoff';
type Mode = 'search' | 'map';
type Glyph = keyof typeof MaterialCommunityIcons.glyphMap;

const TITLES: Record<Target, string> = { pickup: 'Set Pickup', dropoff: 'Set Drop-off', stop: 'Add a Stop' };
const HINTS: Record<Target, string> = { pickup: 'pickup', stop: 'a stop', dropoff: 'drop-off' };

/** Place picker (modal): search list or tap a pin on the map. Fills pickup, drop-off or a new stop. */
export default function Pick() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ target?: Target }>();
  const target: Target = params.target ?? 'dropoff';
  const { setPickup, setDropoff, addStop, stops } = useBooking();
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<Mode>('search');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PLACES;
    return PLACES.filter((p) => p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q));
  }, [query]);

  const choose = (place: Place) => {
    if (target === 'pickup') setPickup(place);
    else if (target === 'dropoff') setDropoff(place);
    else addStop(place);
    router.back();
  };

  const modeSwitch = (
    <View style={styles.modeSwitch}>
      {(['search', 'map'] as const).map((m) => (
        <Pressable
          key={m}
          testID={`pick-mode-${m}`}
          onPress={() => setMode(m)}
          style={[styles.modeBtn, mode === m && styles.modeBtnActive]}
        >
          <MaterialCommunityIcons
            name={m === 'search' ? 'format-list-bulleted' : 'map'}
            size={18}
            color={mode === m ? colors.onBrandPrimary : colors.info}
          />
        </Pressable>
      ))}
    </View>
  );

  return (
    <View style={styles.root}>
      <ScreenHeader eyebrow="Search or drop a pin" title={TITLES[target]} closeIcon right={modeSwitch} />
      {mode === 'search' ? (
        <KeyboardAwareScrollView
          bottomOffset={spacing.xl}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
        >
          <MotoInput
            testID="pick-search-input"
            icon="magnify"
            placeholder="Search garages, bars, terminals…"
            value={query}
            onChangeText={setQuery}
            autoFocus
          />
          <View style={styles.savedRow}>
            {SAVED_PLACES.map((p) => (
              <Pressable key={p.id} testID={`pick-saved-${p.id}`} onPress={() => choose(p)} style={styles.savedChip}>
                <MaterialCommunityIcons name={(p.icon as Glyph) ?? 'star'} size={16} color={colors.brandPrimary} />
                <MotoText variant="h3" style={styles.savedLabel}>
                  {p.id === 'p_home' ? 'HOME' : 'WORK'}
                </MotoText>
              </Pressable>
            ))}
          </View>
          <View style={{ gap: 2 }}>
            {results.map((p) => (
              <Pressable key={p.id} testID={`pick-place-${p.id}`} onPress={() => choose(p)} style={styles.placeRow}>
                <View style={styles.placeIcon}>
                  <MaterialCommunityIcons name={(p.icon as Glyph) ?? 'map-marker'} size={20} color={colors.brandPrimary} />
                </View>
                <View style={{ flex: 1 }}>
                  <MotoText variant="bodyStrong" numberOfLines={1}>
                    {p.name}
                  </MotoText>
                  <MotoText variant="caption" numberOfLines={1}>
                    {p.address}
                  </MotoText>
                </View>
                <MaterialCommunityIcons name="plus-circle" size={22} color={colors.brandPrimary} />
              </Pressable>
            ))}
            {results.length === 0 ? (
              <View style={styles.empty}>
                <MaterialCommunityIcons name="map-marker-off" size={34} color={colors.borderStrong} />
                <MotoText variant="body">{`No spots match "${query}".`}</MotoText>
              </View>
            ) : null}
          </View>
        </KeyboardAwareScrollView>
      ) : (
        <View style={{ flex: 1 }}>
          <MockMap me={{ x: stops[0].x, y: stops[0].y }} style={StyleSheet.absoluteFill} dim />
          {PLACES.map((p) => (
            <Pressable
              key={p.id}
              testID={`pin-place-${p.id}`}
              onPress={() => choose(p)}
              style={[styles.pin, { left: `${p.x * 100}%`, top: `${p.y * 100}%` }]}
            >
              <View style={styles.pinDot}>
                <MaterialCommunityIcons name={(p.icon as Glyph) ?? 'map-marker'} size={16} color={colors.onBrandPrimary} />
              </View>
            </Pressable>
          ))}
          <View style={[styles.mapHint, { bottom: insets.bottom + spacing.lg }]}>
            <MaterialCommunityIcons name="gesture-tap" size={18} color={colors.brandPrimary} />
            <MotoText variant="bodyStrong" style={{ fontSize: 14 }}>
              {`Tap a lime pin to drop ${HINTS[target]}`}
            </MotoText>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  modeSwitch: {
    flexDirection: 'row',
    gap: 4,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 3,
  },
  modeBtn: { width: 38, height: 34, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  modeBtnActive: { backgroundColor: colors.brandPrimary },
  body: { padding: spacing.lg, gap: spacing.lg },
  savedRow: { flexDirection: 'row', gap: spacing.sm },
  savedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  savedLabel: { fontSize: 14, letterSpacing: 0.5 },
  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  placeIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing['2xl'] },
  pin: {
    position: 'absolute',
    width: 34,
    height: 34,
    marginLeft: -17,
    marginTop: -17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinDot: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.brandPrimary,
    borderWidth: 1.5,
    borderColor: colors.brandHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.brandPrimary,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  mapHint: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderRadius: radius.md,
    padding: spacing.md,
  },
});
