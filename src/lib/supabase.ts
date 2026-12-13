// Supabase client — import `supabase` from this file anywhere in the app
// to read/write data or handle login. Example:
//   import { supabase } from '@/lib/supabase';
//   const { data, error } = await supabase.from('orders').select('*');

// Adds the URL API that supabase-js needs on React Native. Must be imported first.
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

// Values come from the `.env` file in the project root.
// (Expo only exposes variables that start with EXPO_PUBLIC_ to the app.)
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Fail early with a clear message if the keys are missing.
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase settings. Fill in EXPO_PUBLIC_SUPABASE_URL and ' +
      'EXPO_PUBLIC_SUPABASE_ANON_KEY in the .env file, then restart `npx expo start`.'
  );
}

// On web, pages are first rendered on the server, where there is no browser
// storage. In that case we skip saving the login session.
const isServer = Platform.OS === 'web' && typeof window === 'undefined';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Where the login session is saved (phone storage, or localStorage on web).
    storage: isServer ? undefined : AsyncStorage,
    // Keep the user logged in: save the session and refresh it automatically.
    autoRefreshToken: true,
    persistSession: !isServer,
    // Only web uses login links that land back on a URL.
    detectSessionInUrl: Platform.OS === 'web',
  },
});

// On phones, only refresh the login token while the app is open on screen.
// This keeps the user logged in without wasting battery in the background.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
