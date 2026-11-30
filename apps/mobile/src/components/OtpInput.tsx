import { useEffect, useRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors, fonts, fontSize, radius } from '@/theme';

type Props = { value: string; onChange: (value: string) => void; cells?: number; autoFocus?: boolean };

/** One box per digit; typing advances focus and backspace steps back. */
export function OtpInput({ value, onChange, cells = 6, autoFocus = true }: Props) {
  const refs = useRef<({ focus: () => void } | null)[]>([]);

  useEffect(() => {
    if (!autoFocus) return;
    const t = setTimeout(() => refs.current[0]?.focus(), 350);
    return () => clearTimeout(t);
  }, [autoFocus]);

  const setDigit = (index: number, text: string) => {
    const digit = text.replace(/[^0-9]/g, '').slice(-1);
    const chars = value.split('');
    chars[index] = digit;
    onChange(chars.join('').slice(0, cells));
    if (digit && index < cells - 1) refs.current[index + 1]?.focus();
  };

  const onKey = (index: number, key: string) => {
    if (key === 'Backspace' && !value[index] && index > 0) {
      refs.current[index - 1]?.focus();
      const chars = value.split('');
      chars[index - 1] = '';
      onChange(chars.join(''));
    }
  };

  return (
    <View style={styles.row}>
      {Array.from({ length: cells }).map((_, i) => (
        <TextInput
          key={i}
          testID={`otp-cell-${i}`}
          ref={(r) => {
            refs.current[i] = r;
          }}
          value={value[i] ?? ''}
          onChangeText={(t) => setDigit(i, t)}
          onKeyPress={({ nativeEvent }) => onKey(i, nativeEvent.key)}
          keyboardType="number-pad"
          maxLength={1}
          selectionColor={colors.brandPrimary}
          style={[styles.cell, !!value[i] && styles.cellFilled]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, justifyContent: 'space-between' },
  cell: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    height: 62,
    textAlign: 'center',
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: fontSize['2xl'],
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  cellFilled: { borderColor: colors.brandPrimary, backgroundColor: colors.surfaceTertiary, color: colors.brandPrimary },
});
