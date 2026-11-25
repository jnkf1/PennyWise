import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";

import * as z from "zod";
import AppButton from "../components/AppButton";
import AppScreen from "../components/AppScreen";
import AppTextInput from "../components/AppTextInput";
import { users } from "../data/mock-user";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const { login } = useAuth();

  //Form Validation using Zod
  const loginSchema = z.object({
    email: z.email("Enter a valid email address."),
    password: z.string().min(6, "Use at least 6 characters for the password"),
  });

  async function handleLogin() {
    setError("");

    //Check the values against the zod schema
    const result = loginSchema.safeParse({
      email: email,
      password: password,
    });

    if (result.success === false) {
      setError(result.error.issues[0].message);
      return;
    }

    const user = users.find((u) => u.email === email);

    if (!user || user.password !== password) {
      setError("Email or password is incorrect.");
      return;
    }

    try {
      await login(user.id);
      router.dismissAll();
      router.replace("/dashboard");
    } catch (error) {
      setError("An error occurred while logging in.");
    }
  }

  return (
    <AppScreen>
      <Text style={styles.brand}>
        Penny<Text style={styles.brandAccent}>Wise</Text>
      </Text>
      <Text style={styles.heading}>Log In</Text>

      <Text style={styles.label}>Email</Text>

      <AppTextInput
        value={email}
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setEmail}
        placeholder="Please enter your email address"
        keyboardType="email-address"
      />

      <Text style={styles.label}>Password</Text>
      <AppTextInput
        value={password}
        autoComplete="current-password"
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        onChangeText={setPassword}
        placeholder="Please enter your password"
      />

      {/* Show form errors for all fields */}
      {error.length > 0 && <Text style={styles.error}>{error}</Text>}

      <AppButton text="Log In" onPress={handleLogin} style={styles.submit} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  brand: {
    fontSize: 38,
    fontWeight: "bold",
    fontFamily: "serif",
    color: "#123C2C",
    textAlign: "center",
    marginTop: 24,
  },
  brandAccent: {
    color: "#B83E46",
  },
  heading: {
    fontSize: 24,
    fontWeight: "800",
    color: "#17241E",
    textAlign: "center",
    marginTop: 12,
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#61736b",
    marginTop: 12,
  },
  error: {
    color: "#B83E46",
    backgroundColor: "#FBECEC",
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
    fontSize: 15,
  },
  submit: {
    marginTop: 20,
  },
});
