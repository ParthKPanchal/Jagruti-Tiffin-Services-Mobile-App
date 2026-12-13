// Login screen: email + password, using Supabase email auth.
// After a successful login, the root layout (src/app/_layout.tsx) notices the
// new session and switches to the main app automatically.

import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AuthScreen, Message, PrimaryButton, TextField } from '@/components/auth/form';
import { Brand } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    setError(null);

    // Basic checks before calling Supabase.
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (loginError) {
      setError(loginError.message);
    }
    // On success there's nothing else to do — we get redirected automatically.
  }

  return (
    <AuthScreen title="Welcome back" subtitle="Log in to order your daily tiffin">
      <Message text={error} type="error" />

      <TextField
        label="Email"
        placeholder="you@example.com"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
      />
      <TextField
        label="Password"
        placeholder="Your password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        onSubmitEditing={handleLogin} // pressing Enter / Go logs in
      />

      <PrimaryButton title="Log In" onPress={handleLogin} loading={loading} />

      <Text style={styles.footer}>
        New here?{' '}
        <Link href="/signup" replace style={styles.link}>
          Create an account
        </Link>
      </Text>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  footer: { textAlign: 'center', color: Brand.textMuted, fontSize: 15 },
  link: { color: Brand.green, fontWeight: '700' },
});
