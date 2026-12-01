import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { money } from '@tblp/shared';
import { IgnitionButton, MotoText, ScreenHeader, TicketPerforation, TicketStub } from '@/components';
import { FooterBar } from '@/components/Section';
import { useBooking } from '@/providers/BookingProvider';
import { colors, radius, spacing } from '@/theme';

const TIPS = [0, 2, 5, 10];
const letter = (i: number) => String.fromCharCode(65 + i);

type Pay = 'cash' | 'card';
type CashState = 'idle' | 'waiting' | 'closed';

/** Trip receipt: legs, tip, cash or card. Cash closes once the rider confirms receipt. */
export default function Complete() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { legs, total, stops, totalKm, totalMin, tier } = useBooking();
  const [tip, setTip] = useState(0);
  const [pay, setPay] = useState<Pay>('cash');
  const [cash, setCash] = useState<CashState>('idle');
  const grand = total + tip;
  const receiptId = useMemo(() => 'LP-' + Math.random().toString(36).slice(2, 7).toUpperCase(), []);
  const canRate = pay === 'card' || cash === 'closed';
  const midStops = stops.length - 2;

  useEffect(() => {
    if (cash !== 'waiting') return;
    const t = setTimeout(() => setCash('closed'), 1500);
    return () => clearTimeout(t);
  }, [cash]);

  return (
    <View style={styles.root}>
      <ScreenHeader eyebrow="Ride wrapped" title="Trip Receipt" onBack={() => router.replace('/rate')} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 120 }]}
      >
        <TicketStub>
          <View style={styles.stubHead}>
            <View style={styles.stubBrand}>
              <MaterialCommunityIcons name="lightning-bolt" size={18} color={colors.brandPrimary} />
              <MotoText variant="h2" style={{ fontSize: 18 }}>
                TB&LP
              </MotoText>
            </View>
            <View style={styles.paidTag}>
              <MotoText variant="label" color={colors.onBrandPrimary}>
                PAID
              </MotoText>
            </View>
          </View>
          <View style={styles.metaLine}>
            <MotoText variant="caption">{receiptId}</MotoText>
            <MotoText variant="caption">{`${tier.toUpperCase()} · ${totalKm.toFixed(1)}km · ${totalMin}min`}</MotoText>
          </View>
          <View style={styles.summary}>
            <MotoText variant="h3" numberOfLines={1} style={{ fontSize: 16 }}>
              {stops[0].name}
            </MotoText>
            <View style={styles.summaryArrow}>
              <View style={styles.dashLine} />
              <View style={styles.stopsChip}>
                <MotoText variant="label" color={colors.brandPrimary}>
                  {`${midStops} STOP${midStops === 1 ? '' : 'S'}`}
                </MotoText>
              </View>
              <View style={styles.dashLine} />
            </View>
            <MotoText variant="h3" numberOfLines={1} style={{ fontSize: 16, textAlign: 'right' }}>
              {stops[stops.length - 1].name}
            </MotoText>
          </View>
          <TicketPerforation />
          <View style={styles.legs}>
            {legs.map((leg, i) => (
              <View key={leg.to.key} style={styles.legRow}>
                <View style={styles.legTag}>
                  <MotoText variant="label" color={colors.onBrandPrimary} style={{ letterSpacing: 0.5 }}>
                    {`${letter(i)}→${letter(i + 1)}`}
                  </MotoText>
                </View>
                <MotoText variant="body" numberOfLines={1} style={{ flex: 1 }}>
                  {leg.to.name}
                </MotoText>
                <MotoText variant="bodyStrong" style={styles.mono}>
                  {money(leg.fare)}
                </MotoText>
              </View>
            ))}
            <View style={styles.subRow}>
              <MotoText variant="caption">Subtotal</MotoText>
              <MotoText variant="bodyStrong" style={styles.mono}>
                {money(total)}
              </MotoText>
            </View>
            {tip > 0 ? (
              <View style={styles.subRow}>
                <MotoText variant="caption" color={colors.brandPrimary}>
                  Tip
                </MotoText>
                <MotoText variant="bodyStrong" color={colors.brandPrimary} style={styles.mono}>
                  {money(tip)}
                </MotoText>
              </View>
            ) : null}
          </View>
          <TicketPerforation />
          <View style={styles.totalRow}>
            <MotoText variant="h3" style={{ fontSize: 16 }}>
              TOTAL PAID
            </MotoText>
            <MotoText variant="hero" color={colors.brandPrimary} style={{ fontSize: 40 }}>
              {money(grand)}
            </MotoText>
          </View>
          <View style={styles.payLine}>
            <MaterialCommunityIcons name="credit-card-outline" size={14} color={colors.info} />
            <MotoText variant="caption">Visa · **** 4417</MotoText>
          </View>
        </TicketStub>

        <MotoText variant="label" style={styles.sectionLabel}>
          Slip your rider a tip
        </MotoText>
        <View style={styles.row}>
          {TIPS.map((t) => {
            const active = tip === t;
            return (
              <Pressable key={t} testID={`tip-${t}`} onPress={() => setTip(t)} style={[styles.tipChip, active && styles.active]}>
                <MotoText variant="h3" color={active ? colors.onBrandPrimary : colors.onSurface} style={{ fontSize: 16 }}>
                  {t === 0 ? 'NO TIP' : money(t)}
                </MotoText>
              </Pressable>
            );
          })}
        </View>

        <MotoText variant="label" style={styles.sectionLabel}>
          Payment
        </MotoText>
        <View style={[styles.row, { marginBottom: spacing.md }]}>
          {(['cash', 'card'] as const).map((p) => {
            const active = pay === p;
            const tint = active ? colors.onBrandPrimary : colors.info;
            return (
              <Pressable key={p} testID={`pay-${p}`} onPress={() => setPay(p)} style={[styles.payTab, active && styles.active]}>
                <MaterialCommunityIcons name={p === 'cash' ? 'cash' : 'credit-card-outline'} size={18} color={tint} />
                <MotoText variant="h3" color={tint} style={{ fontSize: 14 }}>
                  {p === 'cash' ? 'Cash' : 'Card'}
                </MotoText>
              </Pressable>
            );
          })}
        </View>

        {pay === 'card' ? (
          <PayState icon="check-circle" text={`Card charged — ${money(grand)}`} />
        ) : cash === 'closed' ? (
          <PayState icon="shield-check" color={colors.brandPrimary} text="Rider confirmed ✓ — Trip Closed" />
        ) : cash === 'waiting' ? (
          <PayState icon="progress-clock" color={colors.warning} text="Waiting for rider to confirm receipt…" />
        ) : (
          <IgnitionButton
            testID="confirm-payment-button"
            label={`I Paid Cash · ${money(grand)}`}
            icon="cash-check"
            onPress={() => setCash('waiting')}
          />
        )}
      </ScrollView>
      <FooterBar bottomInset={insets.bottom}>
        <IgnitionButton
          testID="rate-rider-button"
          label="Rate Your Rider"
          icon="star"
          disabled={!canRate}
          onPress={() => router.replace('/rate')}
        />
      </FooterBar>
    </View>
  );
}

function PayState({
  icon,
  text,
  color,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  text: string;
  color?: string;
}) {
  return (
    <View style={styles.payState}>
      <MaterialCommunityIcons name={icon} size={20} color={color ?? colors.brandPrimary} />
      <MotoText variant="bodyStrong" color={color} style={{ fontSize: 14 }}>
        {text}
      </MotoText>
    </View>
  );
}

const tile = {
  backgroundColor: colors.surfaceSecondary,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.md,
} as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { padding: spacing.lg },
  stubHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  stubBrand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  paidTag: {
    backgroundColor: colors.brandPrimary,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.sm,
    transform: [{ rotate: '-4deg' }],
  },
  metaLine: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.lg, marginTop: 4 },
  summary: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  summaryArrow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginVertical: spacing.sm },
  dashLine: { flex: 1, height: 1, backgroundColor: colors.border },
  stopsChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
  },
  legs: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.sm },
  legRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  legTag: {
    minWidth: 50,
    height: 26,
    paddingHorizontal: 6,
    borderRadius: radius.sm,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mono: { fontVariant: ['tabular-nums'] },
  subRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  payLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    marginTop: 2,
  },
  sectionLabel: { marginTop: spacing.xl, marginBottom: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  tipChip: { ...tile, flex: 1, height: 52, alignItems: 'center', justifyContent: 'center' },
  payTab: {
    ...tile,
    flex: 1,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  active: { backgroundColor: colors.brandPrimary, borderColor: colors.brandHighlight },
  payState: {
    ...tile,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 54,
  },
});
