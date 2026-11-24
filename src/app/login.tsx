import { Stack } from 'expo-router';
import { useState } from 'react';
import { Button, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { MOCK_CREDENTIALS, useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { loginSchema } from '@/validation/login';

export default function LoginScreen() {
  const theme = useTheme();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; credentials?: string }>({});

  function handleLogin() {
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      setErrors({ email: fields.email?.[0], password: fields.password?.[0] });
      return;
    }
    setErrors({});
    if (!signIn(result.data.email, result.data.password)) {
      setErrors({ credentials: 'Incorrect email or password. Try the demo credentials below.' });
    }
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: 'Login', headerBackTitle: 'Welcome' }} />
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ThemedView style={styles.form}>
            <ThemedText type="title">Login</ThemedText>
            <ThemedText>Email</ThemedText>
            <TextInput
              accessibilityLabel="Email"
              value={email}
              onChangeText={(value) => { setEmail(value); setErrors({}); }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              placeholder="demo@pennywise.app"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.textSecondary }]}
            />
            {errors.email && <ThemedText accessibilityRole="alert" style={styles.error}>{errors.email}</ThemedText>}
            <ThemedText>Password</ThemedText>
            <TextInput
              accessibilityLabel="Password"
              value={password}
              onChangeText={(value) => { setPassword(value); setErrors({}); }}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              returnKeyType="go"
              onSubmitEditing={handleLogin}
              style={[styles.input, { color: theme.text, borderColor: theme.textSecondary }]}
            />
            {errors.password && <ThemedText accessibilityRole="alert" style={styles.error}>{errors.password}</ThemedText>}
            {errors.credentials && <ThemedText accessibilityRole="alert" style={styles.error}>{errors.credentials}</ThemedText>}
            <Button title="Log in" onPress={handleLogin} color="#166534" />
            <ThemedView type="backgroundElement" style={styles.demo}>
              <ThemedText type="smallBold">Demo credentials</ThemedText>
              <ThemedText selectable>{MOCK_CREDENTIALS.email}</ThemedText>
              <ThemedText selectable>{MOCK_CREDENTIALS.password}</ThemedText>
            </ThemedView>
          </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.four },
  form: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three },
  input: { borderWidth: 1, borderRadius: Spacing.two, padding: Spacing.three, fontSize: 16, minHeight: 48 },
  error: { color: '#d64545' },
  demo: { padding: Spacing.three, gap: Spacing.two, borderRadius: Spacing.two },
});
