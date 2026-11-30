import { Stack } from 'expo-router';
import { BookingProvider } from '@/providers/BookingProvider';
import { colors } from '@/theme';

export default function PassengerLayout() {
  return (
    <BookingProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.surface },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="pick" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="sos" options={{ presentation: 'modal', animation: 'fade' }} />
      </Stack>
    </BookingProvider>
  );
}
