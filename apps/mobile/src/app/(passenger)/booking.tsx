import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usd, type RideType } from '@tblp/shared';
import { Chip, IgnitionButton, MotoText, ScreenHeader } from '@/components';
import { FooterBar, Panel, StepTag } from '@/components/Section';
import { RIDERS } from '@/data/passenger';
import { useBooking } from '@/providers/BookingProvider';
import { colors, radius, spacing } from '@/theme';

const DATES = ['Today', 'Tomorrow', 'Sat, Jun 14'];
const TIMES = ['9:00 AM', '12:30 PM', '4:00 PM', '6:30 PM'];
const letter = (i: number) => String.fromCharCode(65 + i);

/** Five-step booking form: bike, ride type, route, fare estimate, send. */
export default function Booking() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const b = useBooking();
  const [date, time] = b.scheduleAt.split(' · ');
  const bike = b.selectedRider.bikes.find((x) => x.id === b.selectedBikeId) ?? b.selectedRider.bikes[0];
  const others = RIDERS.filter((r) => r.id !== b.selectedRider.id).slice(0, 2);
  const route = `${b.stops[0].name} → ${b.stops[b.stops.length - 1].name}`;
  const lastIdx = b.stops.length - 1;

  return (
    <View style={styles.root}>
      <ScreenHeader eyebrow={`Booking · ${b.selectedRider.name}`} title="Request a Ride" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 120 }]}
      >
        <StepTag n={1} title="Select Your Machine" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
          {b.selectedRider.bikes.map((x) => {
            const active = b.selectedBikeId === x.id;
            return (
              <Pressable
                key={x.id}
                testID={`bike-${x.id}`}
                onPress={() => b.setSelectedBike(x.id)}
                style={[styles.bikeCard, active && styles.activeCard]}
              >
                <Image source={x.photo} style={styles.bikeImg} contentFit="cover" />
                {active ? (
                  <View style={styles.check}>
                    <MaterialCommunityIcons name="check-bold" size={14} color={colors.onBrandPrimary} />
                  </View>
                ) : null}
                <View style={styles.bikeInfo}>
                  <MotoText variant="h3" numberOfLines={1} style={{ fontSize: 14 }}>
                    {`${x.brand} ${x.model}`}
                  </MotoText>
                  <MotoText variant="caption">{`${x.engine} · ${x.year}`}</MotoText>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        <StepTag n={2} title="Ride Type" />
        <View style={styles.typeRow}>
          {(['schedule', 'asap'] as RideType[]).map((t) => {
            const active = b.rideType === t;
            return (
              <Pressable
                key={t}
                testID={`ridetype-${t}`}
                onPress={() => b.setRideType(t)}
                style={[styles.typeCard, active && styles.activeCard]}
              >
                <MaterialCommunityIcons
                  name={t === 'schedule' ? 'calendar-clock' : 'flash'}
                  size={28}
                  color={active ? colors.brandPrimary : colors.info}
                />
                <MotoText variant="h3" style={{ fontSize: 16 }}>
                  {t === 'schedule' ? 'Schedule' : 'ASAP'}
                </MotoText>
                <MotoText variant="caption" style={{ textAlign: 'center' }}>
                  {t === 'schedule' ? 'Pick date & time' : 'Rider has 30 min'}
                </MotoText>
              </Pressable>
            );
          })}
        </View>
        {b.rideType === 'schedule' ? (
          <Panel style={{ marginTop: spacing.md }}>
            <MotoText variant="label" color={colors.info}>
              Date
            </MotoText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {DATES.map((d) => (
                <Chip
                  key={d}
                  testID={`date-${d}`}
                  label={d}
                  active={date === d}
                  style={styles.pickChip}
                  onPress={() => b.setScheduleAt(`${d} · ${time ?? TIMES[0]}`)}
                />
              ))}
            </ScrollView>
            <MotoText variant="label" color={colors.info} style={{ marginTop: spacing.md }}>
              Time
            </MotoText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {TIMES.map((t) => (
                <Chip
                  key={t}
                  testID={`time-${t}`}
                  label={t}
                  active={time === t}
                  style={styles.pickChip}
                  onPress={() => b.setScheduleAt(`${date ?? DATES[0]} · ${t}`)}
                />
              ))}
            </ScrollView>
          </Panel>
        ) : null}

        <StepTag n={3} title="Route" />
        <Panel style={{ gap: spacing.sm }}>
          {b.stops.map((s, i) => {
            const middle = i !== 0 && i !== lastIdx;
            const target = i === 0 ? 'pickup' : i === lastIdx ? 'dropoff' : 'stop';
            return (
              <Pressable
                key={s.key}
                testID={`route-stop-${i}`}
                onPress={() => router.push({ pathname: '/pick', params: { target } })}
                style={styles.stopRow}
              >
                <View style={[styles.stopNode, i === lastIdx && styles.stopNodeDrop]}>
                  <MotoText variant="h3" color={colors.onBrandPrimary} style={styles.stopNodeLabel}>
                    {letter(i)}
                  </MotoText>
                </View>
                <View style={{ flex: 1 }}>
                  <MotoText variant="bodyStrong" numberOfLines={1}>
                    {s.name}
                  </MotoText>
                  <MotoText variant="caption" numberOfLines={1}>
                    {s.address}
                  </MotoText>
                </View>
                {middle ? (
                  <Pressable testID={`route-remove-${i}`} onPress={() => b.removeStop(s.key)} hitSlop={8}>
                    <MaterialCommunityIcons name="close-circle" size={20} color={colors.error} />
                  </Pressable>
                ) : (
                  <MaterialCommunityIcons name="pencil-outline" size={18} color={colors.info} />
                )}
              </Pressable>
            );
          })}
          <Pressable
            testID="add-stop-button"
            onPress={() => router.push({ pathname: '/pick', params: { target: 'stop' } })}
            style={styles.addStop}
          >
            <MaterialCommunityIcons name="plus" size={18} color={colors.brandPrimary} />
            <MotoText variant="h3" color={colors.brandPrimary} style={{ fontSize: 14 }}>
              Add Stop
            </MotoText>
          </Pressable>
        </Panel>

        <StepTag n={4} title="Fare Estimate" />
        <Panel accent style={{ gap: spacing.sm }}>
          <View style={styles.fareRow}>
            <MotoText variant="body">Estimated duration</MotoText>
            <MotoText variant="h3" style={{ fontSize: 16 }}>{`~${b.estimatedHours} hrs`}</MotoText>
          </View>
          <View style={styles.fareRow}>
            <MotoText variant="body">{`${usd(b.hourlyRate)}/hr × ${b.estimatedHours} hrs`}</MotoText>
            <MotoText variant="h1" color={colors.brandPrimary} style={{ fontSize: 28 }}>
              {usd(b.hourlyFare)}
            </MotoText>
          </View>
          <MotoText variant="caption">Final fare based on actual hours ridden.</MotoText>
        </Panel>

        <StepTag n={5} title="Send Request" />
        <Panel style={{ gap: spacing.sm }}>
          <SummaryRow icon="account" text={b.selectedRider.name} />
          <SummaryRow icon="motorbike" text={`${bike.brand} ${bike.model}`} />
          <SummaryRow icon="map-marker-path" text={route} />
          <SummaryRow icon="clock-outline" text={b.rideType === 'asap' ? 'ASAP · within 30 min' : b.scheduleAt} />
        </Panel>
        <View style={styles.infoChip}>
          <MaterialCommunityIcons name="lightbulb-on" size={16} color={colors.brandPrimary} />
          <MotoText variant="caption" style={{ flex: 1 }}>
            Tip: request 2–3 riders in parallel for faster confirmation.
          </MotoText>
        </View>
        <MotoText variant="label" color={colors.info} style={{ marginTop: spacing.sm }}>
          Also request (optional)
        </MotoText>
        <View style={styles.otherRow}>
          {others.map((r) => {
            const on = b.requestedRiderIds.includes(r.id);
            return (
              <Pressable
                key={r.id}
                testID={`also-${r.id}`}
                onPress={() => b.toggleRequestedRider(r.id)}
                style={[styles.otherChip, on && styles.otherActive]}
              >
                <Image source={r.photo} style={styles.otherAvatar} contentFit="cover" />
                <MotoText
                  variant="h3"
                  color={on ? colors.onBrandPrimary : colors.onSurface}
                  style={{ fontSize: 13 }}
                  numberOfLines={1}
                >
                  {r.name.split(' ')[0]}
                </MotoText>
                {on ? <MaterialCommunityIcons name="check-bold" size={14} color={colors.onBrandPrimary} /> : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <FooterBar bottomInset={insets.bottom}>
        <IgnitionButton
          testID="send-request-button"
          label="Send Booking Request"
          icon="send"
          onPress={() => router.push('/booking-pending')}
        />
      </FooterBar>
    </View>
  );
}

function SummaryRow({ icon, text }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; text: string }) {
  return (
    <View style={styles.summaryRow}>
      <MaterialCommunityIcons name={icon} size={16} color={colors.brandPrimary} />
      <MotoText variant="bodyStrong" numberOfLines={1} style={{ flex: 1, fontSize: 14 }}>
        {text}
      </MotoText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { padding: spacing.lg, gap: spacing.sm },
  hScroll: { gap: spacing.md, paddingRight: spacing.lg, paddingBottom: spacing.xs },
  bikeCard: {
    width: 170,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  activeCard: { borderColor: colors.brandPrimary, borderWidth: 2 },
  bikeImg: { width: '100%', height: 90 },
  check: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bikeInfo: { padding: spacing.sm, gap: 2 },
  typeRow: { flexDirection: 'row', gap: spacing.md },
  typeCard: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    padding: spacing.lg,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  chipRow: { gap: spacing.sm, paddingVertical: spacing.sm, paddingRight: spacing.lg },
  pickChip: { height: 40, backgroundColor: colors.surfaceTertiary },
  stopRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stopNode: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  stopNodeDrop: { backgroundColor: colors.chromeMid },
  stopNodeLabel: { transform: [{ rotate: '-45deg' }], fontSize: 13 },
  addStop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  fareRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: 'rgba(166,226,46,0.08)',
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderRadius: radius.md,
  },
  otherRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  otherChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: spacing.sm,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  otherActive: { backgroundColor: colors.brandPrimary, borderColor: colors.brandHighlight },
  otherAvatar: { width: 28, height: 28, borderRadius: 14 },
});
