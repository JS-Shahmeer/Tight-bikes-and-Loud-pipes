import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PLATFORM_COMMISSION, usd } from '@tblp/shared';
import { Chip, MotoText, TabScreenHeader } from '@/components';
import { DAY_LABELS, RIDER_ME, RIDER_TRIPS, WEEK_BARS } from '@/data/rider';
import { colors, radius, spacing } from '@/theme';

type Period = 'today' | 'week' | 'month';

/** Earnings by period, a weekly bar chart, pending payout and a per-trip breakdown (gross vs net). */
export default function RiderEarnings() {
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState<Period>('week');
  const amount =
    period === 'today' ? RIDER_ME.todayEarnings : period === 'week' ? RIDER_ME.weekEarnings : RIDER_ME.monthEarnings;
  const commission = amount * PLATFORM_COMMISSION;
  const peak = Math.max(...WEEK_BARS);

  return (
    <View style={styles.root}>
      <TabScreenHeader title="Your Earnings" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        <View style={styles.periods}>
          {(['today', 'week', 'month'] as const).map((p) => (
            <Chip
              key={p}
              testID={`period-${p}`}
              label={p}
              active={period === p}
              onPress={() => setPeriod(p)}
              style={styles.period}
            />
          ))}
        </View>

        <View style={[styles.card, styles.big]}>
          <MotoText variant="label" color={colors.info}>{`This ${period}`}</MotoText>
          <MotoText variant="metric" color={colors.brandPrimary} style={{ fontSize: 56 }}>
            {usd(amount)}
          </MotoText>
          <MotoText variant="caption">{`After ${usd(commission)} platform commission`}</MotoText>
        </View>

        <View style={[styles.card, styles.chart]}>
          {WEEK_BARS.map((v, i) => (
            <View key={i} style={styles.barCol}>
              <View style={[styles.bar, { height: 8 + (v / peak) * 90 }]} />
              <MotoText variant="label" color={colors.info}>
                {DAY_LABELS[i]}
              </MotoText>
            </View>
          ))}
        </View>

        <View style={styles.payout}>
          <MaterialCommunityIcons name="wallet-outline" size={18} color={colors.brandPrimary} />
          <MotoText variant="h3" color={colors.brandPrimary} style={{ flex: 1, fontSize: 15 }}>
            {`Pending payout: ${usd(RIDER_ME.pendingPayout)}`}
          </MotoText>
        </View>

        <MotoText variant="label" style={{ marginTop: spacing.sm }}>
          Per-trip breakdown
        </MotoText>
        <View>
          {RIDER_TRIPS.map((t) => (
            <View key={t.id} style={styles.trip}>
              <View style={{ flex: 1 }}>
                <MotoText variant="bodyStrong" style={{ fontSize: 14 }}>
                  {t.name}
                </MotoText>
                <MotoText variant="caption" numberOfLines={1}>{`${t.route} · ${t.date} · ${t.hours}h`}</MotoText>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <MotoText variant="h3" color={colors.brandPrimary} style={{ fontSize: 15 }}>
                  {usd(t.net)}
                </MotoText>
                <MotoText variant="caption">{`gross ${usd(t.gross)}`}</MotoText>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { padding: spacing.lg, gap: spacing.lg },
  periods: { flexDirection: 'row', gap: spacing.sm },
  period: { flex: 1, alignItems: 'center' },
  card: {
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  big: { alignItems: 'center', padding: spacing.lg },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 130,
    padding: spacing.md,
  },
  barCol: { alignItems: 'center', gap: 6, flex: 1 },
  bar: { width: 16, backgroundColor: colors.brandPrimary, borderRadius: 2 },
  payout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderLeftWidth: 4,
    borderRadius: radius.md,
  },
  trip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
});
