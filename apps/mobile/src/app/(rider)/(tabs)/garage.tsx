import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { DocStatus } from '@tblp/shared';
import { MotoText, useToast } from '@/components';
import { RIDER_BIKES, RIDER_DOCS, RIDER_ME, RIDER_REVIEWS } from '@/data/rider';
import { colors, radius, spacing } from '@/theme';

type Glyph = keyof typeof MaterialCommunityIcons.glyphMap;

const docColor = (s: DocStatus) =>
  s === 'verified' ? colors.brandPrimary : s === 'pending' ? colors.warning : s === 'rejected' ? colors.error : colors.info;
const docLabel = (s: DocStatus) => (s === 'verified' ? 'Verified' : s === 'rejected' ? 'Rejected' : 'Pending');

/** The rider's own profile: verification, bio, bikes, reviews and documents. */
export default function RiderGarage() {
  const insets = useSafeAreaInsets();
  const toast = useToast();

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + spacing['3xl'] }}>
        <View style={styles.hero}>
          <Image source={RIDER_ME.photo} style={StyleSheet.absoluteFill} contentFit="cover" />
          <View style={styles.heroScrim} />
          <View style={styles.heroCut} />
          <View style={[styles.heroContent, { paddingTop: insets.top + spacing.md }]}>
            <View style={styles.verifiedBadge}>
              <MaterialCommunityIcons name="shield-check" size={13} color={colors.onBrandPrimary} />
              <MotoText variant="label" color={colors.onBrandPrimary}>
                Verified Rider
              </MotoText>
            </View>
            <MotoText variant="h1" style={{ fontSize: 40, marginTop: spacing.md }}>
              {RIDER_ME.name}
            </MotoText>
            <View style={styles.heroStats}>
              <View style={styles.inline}>
                <MaterialCommunityIcons name="star" size={16} color={colors.brandPrimary} />
                <MotoText variant="h2" color={colors.brandPrimary} style={{ fontSize: 20 }}>
                  {RIDER_ME.rating.toFixed(1)}
                </MotoText>
              </View>
              <View style={styles.dot} />
              <MotoText variant="bodyStrong" style={{ fontSize: 15 }}>{`${RIDER_ME.trips} trips`}</MotoText>
              <View style={styles.dot} />
              <MotoText variant="bodyStrong" style={{ fontSize: 15 }}>{`Since ${RIDER_ME.memberSince}`}</MotoText>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.verRow}>
            {['License', 'Bike Reg', 'ID'].map((v) => (
              <View key={v} style={styles.verChip}>
                <MaterialCommunityIcons name="check-circle" size={14} color={colors.onBrandPrimary} />
                <MotoText variant="label" color={colors.onBrandPrimary}>
                  {v}
                </MotoText>
              </View>
            ))}
          </View>

          <View style={styles.bio}>
            <MotoText variant="label" color={colors.info}>
              About
            </MotoText>
            <MotoText variant="body" style={{ fontSize: 14, marginTop: 4 }}>
              {RIDER_ME.bio}
            </MotoText>
          </View>

          <SectionHead title="My Bikes" meta={`${RIDER_BIKES.length} machines`} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bikeScroll}>
            {RIDER_BIKES.map((b) => (
              <View key={b.id} style={styles.bikeCard}>
                <Image source={b.photo} style={styles.bikeImg} contentFit="cover" />
                <View style={styles.bikeInfo}>
                  <MotoText variant="h3" style={{ fontSize: 17 }}>{`${b.brand} ${b.model}`}</MotoText>
                  <MotoText variant="caption">{`${b.year} · ${b.engine} · ${b.color}`}</MotoText>
                  <View style={styles.plate}>
                    <MotoText variant="h3" style={{ fontSize: 13, letterSpacing: 2 }}>
                      {b.plate ?? ''}
                    </MotoText>
                  </View>
                  <Pressable
                    testID={`edit-${b.id}`}
                    onPress={() => toast.show('Bike editor arrives with the backend in Step 2.')}
                    style={styles.editLink}
                  >
                    <MaterialCommunityIcons name="pencil-outline" size={13} color={colors.brandPrimary} />
                    <MotoText variant="label" color={colors.brandPrimary}>
                      Edit
                    </MotoText>
                  </Pressable>
                </View>
              </View>
            ))}
            <Pressable
              testID="add-bike"
              onPress={() => toast.show('Add Bike arrives with the backend in Step 2.')}
              style={styles.addBike}
            >
              <MaterialCommunityIcons name="plus-circle-outline" size={40} color={colors.brandPrimary} />
              <MotoText variant="h3" color={colors.brandPrimary} style={{ fontSize: 15 }}>
                Add Bike
              </MotoText>
            </Pressable>
          </ScrollView>

          <SectionHead title="My Reviews" meta={`${RIDER_REVIEWS.length} shout-outs`} />
          <View style={{ gap: spacing.md }}>
            {RIDER_REVIEWS.map((r) => (
              <View key={r.id} style={styles.reviewCard}>
                <View style={styles.reviewCut} />
                <View style={styles.reviewHead}>
                  <MotoText variant="h3" style={{ fontSize: 15 }}>
                    {r.name}
                  </MotoText>
                  <View style={styles.inline}>
                    <MaterialCommunityIcons name="star" size={13} color={colors.brandPrimary} />
                    <MotoText variant="bodyStrong" color={colors.brandPrimary} style={{ fontSize: 14 }}>
                      {r.rating.toFixed(1)}
                    </MotoText>
                  </View>
                </View>
                <MotoText variant="body" style={{ fontSize: 13, marginTop: 4 }}>{`"${r.text}"`}</MotoText>
              </View>
            ))}
          </View>

          <SectionHead title="My Documents" />
          <View style={{ gap: spacing.sm }}>
            {RIDER_DOCS.map((d) => {
              const tint = docColor(d.status);
              return (
                <View key={d.id} style={styles.docRow}>
                  <View style={[styles.docIcon, { borderColor: tint }]}>
                    <MaterialCommunityIcons name={d.icon as Glyph} size={20} color={tint} />
                  </View>
                  <MotoText variant="bodyStrong" style={{ flex: 1, fontSize: 15 }}>
                    {d.label}
                  </MotoText>
                  {d.status === 'optional' ? (
                    <MotoText variant="label" color={colors.info}>
                      Optional
                    </MotoText>
                  ) : (
                    <View style={[styles.docTag, { borderColor: tint }]}>
                      <MaterialCommunityIcons
                        name={d.status === 'verified' ? 'check-bold' : d.status === 'rejected' ? 'close' : 'clock-outline'}
                        size={12}
                        color={tint}
                      />
                      <MotoText variant="label" color={tint}>
                        {docLabel(d.status)}
                      </MotoText>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
      {toast.node}
    </View>
  );
}

function SectionHead({ title, meta }: { title: string; meta?: string }) {
  return (
    <View style={styles.sectionHead}>
      <MotoText variant="h2" style={{ fontSize: 22 }}>
        {title}
      </MotoText>
      {meta ? (
        <MotoText variant="label" color={colors.info}>
          {meta}
        </MotoText>
      ) : null}
    </View>
  );
}

const card = {
  backgroundColor: colors.surfaceSecondary,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.md,
} as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  hero: { height: 240, backgroundColor: colors.surfaceSecondary, overflow: 'hidden' },
  heroScrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(10,10,10,0.55)' },
  heroCut: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 34,
    backgroundColor: colors.surface,
    transform: [{ skewY: '-4deg' }, { translateY: 14 }],
  },
  heroContent: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: colors.brandPrimary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  heroStats: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.info },
  body: { padding: spacing.lg, gap: spacing.lg },
  verRow: { flexDirection: 'row', gap: spacing.sm },
  verChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.brandPrimary,
    paddingVertical: 8,
    borderRadius: radius.sm,
  },
  bio: { ...card, padding: spacing.md, borderLeftWidth: 4, borderLeftColor: colors.brandPrimary },
  sectionHead: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: spacing.sm },
  bikeScroll: { gap: spacing.md, paddingRight: spacing.lg },
  bikeCard: { ...card, width: 230, overflow: 'hidden' },
  bikeImg: { width: '100%', height: 120 },
  bikeInfo: { padding: spacing.md, gap: 4 },
  plate: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
  },
  editLink: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  addBike: {
    width: 150,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.brandPrimary,
    borderStyle: 'dashed',
    borderRadius: radius.md,
  },
  reviewCard: { ...card, padding: spacing.md, overflow: 'hidden' },
  reviewCut: {
    position: 'absolute',
    top: -18,
    right: -18,
    width: 46,
    height: 46,
    backgroundColor: colors.surfaceTertiary,
    transform: [{ rotate: '45deg' }],
  },
  reviewHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  docRow: { ...card, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  docIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceTertiary,
  },
  docTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
});
