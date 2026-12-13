// Root layout: wraps the whole app.
//
// It decides which screens the user can see:
//   - Logged in  -> the main app tabs, in (tabs)/
//   - Logged out -> the Login / Sign Up screens, in (auth)/
// The login is saved on the device, so users stay logged in between app opens.

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AuthProvider, useAuth } from '@/lib/auth-context';

// Keep the splash screen visible until we know whether the user is logged in.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

function RootNavigator() {
  const colorScheme = useColorScheme();
  const { session, isLoading } = useAuth();
  const isLoggedIn = !!session;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Only for logged-in users; anyone else is sent to the login screens. */}
        <Stack.Protected guard={isLoggedIn} redirectTo="(auth)">
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>

        {/* Only for logged-out users; logged-in users are sent to the app. */}
        <Stack.Protected guard={!isLoggedIn} redirectTo="(tabs)">
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>

      {/* Hides the splash screen once the saved login has been checked. */}
      {!isLoading && <AnimatedSplashOverlay />}
    </ThemeProvider>
  );
}
