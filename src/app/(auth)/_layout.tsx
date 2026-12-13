// Layout for the logged-out screens (login, signup). No header bar.
// Login is listed first, so it's the screen people land on.
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
    </Stack>
  );
}
