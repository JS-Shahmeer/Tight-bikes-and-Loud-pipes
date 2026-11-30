import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { IgnitionButton, MotoInput, MotoText, RatingSlider, ScreenHeader } from '@/components';
import { FooterBar } from '@/components/Section';
import { RIDER_BOOKINGS } from '@/data/rider';
import { colors, radius, spacing } from '@/theme';

const PASSENGER_TAGS: { id: string; label: string; icon: keyof typeof MaterialCommunityIcons.glyphMap }[] = [
  { id: 'punctual', label: 'Punctual', icon: 'clock-check-outline' },
  { id: 'friendly', label: 'Friendly', icon: 'emoticon-happy-outline' },
  { id: 'respectful', label: 'Respectful', icon: 'handshake-outline' },
  { id: 'light', label: 'Light Luggage', icon: 'bag-personal-outline' },
  { id: 'good-vibes', label: 'Good Vibes', icon: 'thumb-up-outline' },
  { id: 'safe', label: 'Held On Tight', icon: 'shield-check-outline' },
];

const verdict = (r: number) =>
  r >= 4.5 ? 'Perfect Rider' : r >= 3.5 ? 'Great Company' : r >= 2.5 ? 'Just OK' : r >= 1.5 ? 'Tricky' : 'Rough Passenger';

/** Rider rates the passenger after the ride. */
export default function RatePassenger() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const booking = RIDER_BOOKINGS.find((b) => b.id === id) ?? RIDER_BOOKINGS[0];
  const [rating, setRating] = useState(4.5);
  const [tags, setTags] = useState<string[]>(['punctual', 'good-vibes']);
  const [note, setNote] = useState('');
  const goHome = () => router.replace('/dashboard');

  const toggle = (tag: string) => setTags((t) => (t.includes(tag) ? t.filter((x) => x !== tag) : [...t, tag]));

  return (
    <View style={styles.root}>
      <ScreenHeader eyebrow="Ride wrapped" title="Rate Passenger" onBack={goHome} />
      <KeyboardAwareScrollView
        bottomOffset={120}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 120 }]}
      >
        <View style={styles.pax}>
          <Image source={booking.photo} style={styles.avatar} contentFit="cover" />
          <View style={{ flex: 1 }}>
            <MotoText variant="h2" style={{ fontSize: 20 }}>
              {booking.name}
            </MotoText>
            <MotoText variant="caption" numberOfLines={1}>
              {booking.stops.join(' → ')}
            </MotoText>
          </View>
        </View>

        <View style={styles.dialWrap}>
          <MotoText variant="metric" color={colors.brandPrimary} style={{ fontSize: 72 }}>
            {rating.toFixed(1)}
          </MotoText>
          <MotoText variant="h1" style={{ fontSize: 26 }}>
            {verdict(rating)}
          </MotoText>
        </View>
        <View style={{ marginTop: spacing.lg }}>
          <RatingSlider value={rating} onChange={setRating} />
        </View>

        <MotoText variant="label" style={styles.sectionLabel}>
          Tag the passenger
        </MotoText>
        <View style={styles.tags}>
          {PASSENGER_TAGS.map((t) => {
            const on = tags.includes(t.id);
            return (
              <Pressable key={t.id} testID={`ptag-${t.id}`} onPress={() => toggle(t.id)} style={[styles.tag, on && styles.tagOn]}>
                <MaterialCommunityIcons name={t.icon} size={16} color={on ? colors.onBrandPrimary : colors.brandPrimary} />
                <MotoText variant="h3" color={on ? colors.onBrandPrimary : colors.onSurface} style={{ fontSize: 14 }}>
                  {t.label}
                </MotoText>
              </Pressable>
            );
          })}
        </View>

        <MotoText variant="label" style={styles.sectionLabel}>
          Leave a note (optional)
        </MotoText>
        <MotoInput
          testID="rate-pax-note"
          icon="bullhorn-outline"
          placeholder="Solid pillion, ride again anytime 🤙"
          value={note}
          onChangeText={setNote}
        />
      </KeyboardAwareScrollView>
      <FooterBar bottomInset={insets.bottom}>
        <IgnitionButton testID="submit-pax-rating" label="Submit & Finish" icon="check-decagram" onPress={goHome} />
      </FooterBar>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { padding: spacing.lg },
  pax: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.brandPrimary,
  },
  avatar: { width: 52, height: 52, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.brandPrimary },
  dialWrap: { alignItems: 'center', marginTop: spacing.xl },
  sectionLabel: { marginTop: spacing.xl, marginBottom: spacing.md },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 42,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  tagOn: { backgroundColor: colors.brandPrimary, borderColor: colors.brandHighlight },
});
