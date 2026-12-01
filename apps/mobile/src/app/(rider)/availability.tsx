import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { IgnitionButton, MotoText, ScreenHeader, useToast } from '@/components';
import { FooterBar } from '@/components/Section';
import { colors, radius, spacing } from '@/theme';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const TIMES = Array.from({ length: 17 }, (_, i) => {
  const h = i + 6;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${h < 12 ? 'AM' : 'PM'}`;
});

/** Month calendar of days on, with time slots per day. Saving is local until the backend lands in Step 2. */
export default function Availability() {
  const insets = useSafeAreaInsets();
  const toast = useToast();

  const month = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const lead = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    return {
      label: now.toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      short: now.toLocaleString('en-US', { month: 'short' }),
      cells: [...Array.from({ length: lead }, () => null), ...Array.from({ length: days }, (_, i) => i + 1)] as (number | null)[],
    };
  }, []);

  const [onDays, setOnDays] = useState<number[]>([14, 15, 16]);
  const [selected, setSelected] = useState(14);
  const [slots, setSlots] = useState<Record<number, string[]>>({
    14: ['9:00 AM – 1:00 PM'],
    15: ['2:00 PM – 6:00 PM'],
    16: [],
  });
  const [start, setStart] = useState(3);
  const [end, setEnd] = useState(11);
  const daySlots = slots[selected] ?? [];

  const toggleDay = (d: number) => {
    setOnDays((list) => (list.includes(d) ? list.filter((x) => x !== d) : [...list, d]));
    setSelected(d);
    setSlots((s) => (s[d] ? s : { ...s, [d]: [] }));
  };

  const addSlot = () => {
    if (end <= start) {
      toast.show('End time must be after start time.');
      return;
    }
    const slot = `${TIMES[start]} – ${TIMES[end]}`;
    setSlots((s) => {
      const list = s[selected] ?? [];
      return list.includes(slot) ? s : { ...s, [selected]: [...list, slot] };
    });
  };

  const removeSlot = (slot: string) =>
    setSlots((s) => ({ ...s, [selected]: (s[selected] ?? []).filter((x) => x !== slot) }));

  return (
    <View style={styles.root}>
      <ScreenHeader eyebrow="Set your hours" title="Availability" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 140 }]}
      >
        <View style={styles.card}>
          <View style={styles.calHead}>
            <MotoText variant="h2" style={{ fontSize: 20 }}>
              {month.label}
            </MotoText>
            <MotoText variant="label" color={colors.info}>{`${onDays.length} days on`}</MotoText>
          </View>
          <View style={{ flexDirection: 'row' }}>
            {WEEKDAYS.map((d, i) => (
              <MotoText key={i} variant="label" color={colors.info} style={styles.weekCell}>
                {d}
              </MotoText>
            ))}
          </View>
          <View style={styles.grid}>
            {month.cells.map((d, i) => {
              if (d === null) return <View key={`e${i}`} style={styles.dayCell} />;
              const on = onDays.includes(d);
              const active = selected === d;
              return (
                <Pressable key={d} testID={`day-${d}`} onPress={() => toggleDay(d)} style={styles.dayCell}>
                  <View style={[styles.dayInner, on && styles.dayOn, active && styles.dayActive]}>
                    <MotoText variant="h3" color={on ? colors.onBrandPrimary : colors.onSurface} style={{ fontSize: 14 }}>
                      {String(d)}
                    </MotoText>
                    {(slots[d]?.length ?? 0) > 0 ? (
                      <View style={[styles.slotDot, { backgroundColor: on ? colors.onBrandPrimary : colors.brandPrimary }]} />
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <MotoText variant="label" color={colors.info} style={{ marginTop: spacing.sm }}>
          {`Time slots · ${month.short} ${selected}`}
        </MotoText>
        <View style={styles.editor}>
          <View style={styles.timeRow}>
            <Pressable testID="start-time" onPress={() => setStart((i) => (i + 1) % TIMES.length)} style={styles.timeBtn}>
              <MotoText variant="label" color={colors.info}>
                Start
              </MotoText>
              <MotoText variant="h3" color={colors.brandPrimary} style={{ fontSize: 16 }}>
                {TIMES[start]}
              </MotoText>
            </Pressable>
            <MaterialCommunityIcons name="arrow-right" size={18} color={colors.info} />
            <Pressable testID="end-time" onPress={() => setEnd((i) => (i + 1) % TIMES.length)} style={styles.timeBtn}>
              <MotoText variant="label" color={colors.info}>
                End
              </MotoText>
              <MotoText variant="h3" color={colors.brandPrimary} style={{ fontSize: 16 }}>
                {TIMES[end]}
              </MotoText>
            </Pressable>
          </View>
          <MotoText variant="caption">Tap a time to advance it.</MotoText>
          <Pressable testID="add-slot" onPress={addSlot} style={styles.addSlot}>
            <MaterialCommunityIcons name="plus" size={18} color={colors.brandPrimary} />
            <MotoText variant="h3" color={colors.brandPrimary} style={{ fontSize: 14 }}>
              Add Slot
            </MotoText>
          </Pressable>
        </View>

        <View style={styles.chips}>
          {daySlots.length === 0 ? (
            <MotoText variant="caption">No slots yet for this day.</MotoText>
          ) : (
            daySlots.map((s) => (
              <View key={s} style={styles.chip}>
                <MotoText variant="bodyStrong" style={{ fontSize: 13 }}>
                  {s}
                </MotoText>
                <Pressable testID={`remove-${s}`} onPress={() => removeSlot(s)} hitSlop={8}>
                  <MaterialCommunityIcons name="close" size={16} color={colors.info} />
                </Pressable>
              </View>
            ))
          )}
        </View>
      </ScrollView>
      <FooterBar bottomInset={insets.bottom}>
        <IgnitionButton
          testID="save-availability"
          label="Save Availability"
          icon="content-save-outline"
          onPress={() => toast.show('Availability saved.')}
        />
      </FooterBar>
      {toast.node}
    </View>
  );
}

const panel = {
  backgroundColor: colors.surfaceSecondary,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.md,
} as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { padding: spacing.lg, gap: spacing.md },
  card: { ...panel, padding: spacing.md },
  calHead: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: spacing.md },
  weekCell: { flex: 1, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm },
  dayCell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', padding: 3 },
  dayInner: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dayOn: { backgroundColor: colors.brandPrimary },
  dayActive: { borderColor: colors.onSurface },
  slotDot: { width: 4, height: 4, borderRadius: 2, marginTop: 2 },
  editor: { ...panel, padding: spacing.md, gap: spacing.sm },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  timeBtn: {
    flex: 1,
    padding: spacing.md,
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    gap: 2,
  },
  addSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    borderWidth: 1.5,
    borderColor: colors.brandPrimary,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    marginTop: 4,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderRadius: radius.pill,
  },
});
