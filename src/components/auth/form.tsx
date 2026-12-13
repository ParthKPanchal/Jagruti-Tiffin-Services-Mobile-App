// Small building blocks shared by the Login and Sign Up screens:
// AuthScreen (page layout), TextField, PrimaryButton and Message.

import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Brand, Spacing } from '@/constants/theme';

/** Page layout: logo + title at the top, then a white card with the form. */
export function AuthScreen({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <SafeAreaView style={styles.page}>
      {/* Moves the form up when the phone keyboard opens. */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            {/* Simple text logo: orange circle with a tiffin emoji. */}
            <View style={styles.logo}>
              <Text style={styles.logoEmoji}>🍱</Text>
            </View>
            <Text style={styles.brandName}>Jagruti Tiffin</Text>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          <View style={styles.card}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** A labelled text input. Accepts all normal TextInput props. */
export function TextField({ label, ...inputProps }: { label: string } & TextInputProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor={Brand.textMuted} {...inputProps} />
    </View>
  );
}

/** Big orange button. Shows a spinner and ignores taps while `loading`. */
export function PrimaryButton({
  title,
  onPress,
  loading = false,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [styles.button, (pressed || loading) && styles.buttonPressed]}>
      {loading ? (
        <ActivityIndicator color={Brand.white} />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </Pressable>
  );
}

/** A red error box or a green success box. Renders nothing when `text` is empty. */
export function Message({ text, type }: { text: string | null; type: 'error' | 'success' }) {
  if (!text) return null;
  const isError = type === 'error';
  return (
    <View style={[styles.message, isError ? styles.errorBox : styles.successBox]}>
      <Text style={{ color: isError ? Brand.error : Brand.green }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { flex: 1, backgroundColor: Brand.cream },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.four,
    width: '100%',
    maxWidth: 440, // keeps the form a nice width on web / tablets
    alignSelf: 'center',
  },
  header: { alignItems: 'center', marginBottom: Spacing.four },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Brand.orange,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  logoEmoji: { fontSize: 36 },
  brandName: { fontSize: 16, fontWeight: '700', color: Brand.orange, marginBottom: Spacing.three },
  title: { fontSize: 28, fontWeight: '700', color: Brand.green },
  subtitle: { fontSize: 15, color: Brand.textMuted, marginTop: Spacing.one, textAlign: 'center' },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 16,
    padding: Spacing.four,
    gap: Spacing.three,
    // Soft shadow (iOS/web) + elevation (Android)
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  field: { gap: Spacing.one },
  label: { fontSize: 14, fontWeight: '600', color: Brand.text },
  input: {
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    fontSize: 16,
    color: Brand.text,
    backgroundColor: Brand.white,
  },
  button: {
    backgroundColor: Brand.orange,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  buttonPressed: { backgroundColor: Brand.orangeDark },
  buttonText: { color: Brand.white, fontSize: 16, fontWeight: '700' },
  message: { borderRadius: 10, padding: Spacing.three },
  errorBox: { backgroundColor: Brand.errorLight },
  successBox: { backgroundColor: Brand.greenLight },
});
