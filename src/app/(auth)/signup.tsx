// Sign Up screen: name, email and password, using Supabase email auth.
//
// The name is sent as user "metadata"; the database trigger in
// supabase/schema.sql copies it into the user's row in `profiles`.
//
// If "Confirm email" is ON in Supabase (Authentication > Sign In / Providers),
// the user must click the link in their email before they can log in.
// If it's OFF, they are logged in straight away.

import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AuthScreen, Message, PrimaryButton, TextField } from '@/components/auth/form';
import { Brand } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

export default function SignUpScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSignUp() {
    setError(null);
    setSuccess(null);

    // Basic checks before calling Supabase.
    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim() } }, // saved to the profile by the trigger
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    // No session means Supabase wants the user to confirm their email first.
    if (!data.session) {
      setSuccess('Account created! Check your email for a confirmation link, then log in.');
    }
    // With a session, we get redirected to the app automatically.
  }

  return (
    <AuthScreen title="Create account" subtitle="Fresh home-cooked meals, delivered daily">
      <Message text={error} type="error" />
      <Message text={success} type="success" />

      <TextField
        label="Full name"
        placeholder="Your name"
        value={name}
        onChangeText={setName}
        autoComplete="name"
      />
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
        placeholder="At least 6 characters"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
      />
      <TextField
        label="Confirm password"
        placeholder="Type it again"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={handleSignUp}
      />

      <PrimaryButton title="Sign Up" onPress={handleSignUp} loading={loading} />

      <Text style={styles.footer}>
        Already have an account?{' '}
        <Link href="/login" replace style={styles.link}>
          Log in
        </Link>
      </Text>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  footer: { textAlign: 'center', color: Brand.textMuted, fontSize: 15 },
  link: { color: Brand.green, fontWeight: '700' },
});
