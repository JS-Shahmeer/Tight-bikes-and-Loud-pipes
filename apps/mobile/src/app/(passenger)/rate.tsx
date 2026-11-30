import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { IgnitionButton, MotoInput, MotoText, RatingSlider, ScreenHeader } from '@/components';
import { FooterBar } from '@/components/Section';
import { RATING_TAGS } from '@/data/places';
import { useBooking } from '@/providers/BookingProvider';
import { colors, radius, spacing } from '@/theme';

type Glyph = keyof typeof MaterialCommunityIcons.glyphMap;

const verdict = (r: number) =>
  r >= 4.5 ? 'Legendary' : r >= 3.5 ? 'Great' : r >= 2.5 ? 'Solid' : r >= 1.5 ? 'Meh' : 'Rough';

/** Passenger rates the rider: decimal slider, ride tags and an optional shout-out. */
export default function Rate() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { selectedRider, reset } = useBooking();
  const [rating, setRating] = useState(4.5);
  const [tags, setTags] = useState<string[]>(['smooth', 'loud']);
  const [note, setNote] = useState('');
  const bike = selectedRider.bikes[0];
  const goHome = () => router.replace('/home');

  const toggle = (id: string) => setTags((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));

  return (
    <View style={styles.root}>
      <ScreenHeader eyebrow="How was the run?" title="Rate Your Rider" onBack={goHome} />
      <KeyboardAwareScrollView
        bottomOffset={120}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 120 }]}
      >
        <View style={styles.rider}>
          <Image source={selectedRider.photo} style={styles.avatar} contentFit="cover" />
          <View>
            <MotoText variant="h2" style={{ fontSize: 20 }}>
              {selectedRider.name}
            </MotoText>
            <MotoText variant="caption">{bike ? `${bike.brand} ${bike.model}` : selectedRider.bikeLabel}</MotoText>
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
          Tag the ride
        </MotoText>
        <View style={styles.tags}>
          {RATING_TAGS.map((t) => {
            const on = tags.includes(t.id);
            return (
              <Pressable key={t.id} testID={`tag-${t.id}`} onPress={() => toggle(t.id)} style={[styles.tag, on && styles.tagOn]}>
                <MaterialCommunityIcons
                  name={t.icon as Glyph}
                  size={16}
                  color={on ? colors.onBrandPrimary : colors.brandPrimary}
                />
                <MotoText variant="h3" color={on ? colors.onBrandPrimary : colors.onSurface} style={{ fontSize: 14 }}>
                  {t.label}
                </MotoText>
              </Pressable>
            );
          })}
        </View>

        <MotoText variant="label" style={styles.sectionLabel}>
          Leave a shout-out (optional)
        </MotoText>
        <MotoInput
          testID="rate-note-input"
          icon="bullhorn-outline"
          placeholder="Loudest pipes in town 🔥"
          value={note}
          onChangeText={setNote}
        />
      </KeyboardAwareScrollView>
      <FooterBar bottomInset={insets.bottom}>
        <IgnitionButton
          testID="submit-rating-button"
          label="Submit & Finish"
          icon="check-decagram"
          onPress={() => {
            reset();
            goHome();
          }}
        />
      </FooterBar>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { padding: spacing.lg },
  rider: {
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
