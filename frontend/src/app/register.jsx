import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

import * as z from "zod";
import AppButton from "../components/AppButton";
import AppScreen from "../components/AppScreen";
import AppTextInput from "../components/AppTextInput";
import { useAuth } from "../context/AuthContext";

// The same rules the backend checks. Checking here first gives a faster answer,
// but the backend still checks again: it is the one that cannot be skipped.
const registerSchema = z.object({
  name: z.string().trim().min(2, "Name needs at least 2 characters."),
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Password needs at least 8 characters."),
});

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  // true while the request is on its way to the backend
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();

  async function handleRegister() {
    setError("");

    const result = registerSchema.safeParse({
      name: name,
      email: email,
      password: password,
    });

    if (result.success === false) {
      setError(result.error.issues[0].message);
      return;
    }

    setIsSubmitting(true);
    try {
      // Creates the account, then logs in with it
      await register(result.data.name, result.data.email, password);
      // Close any screens underneath (welcome, login). There are none when the
      // page was opened directly, as on the web, and then there is nothing to close.
      if (router.canDismiss()) {
        router.dismissAll();
      }
      router.replace("/dashboard");
    } catch (error) {
      // Shows the backend's message, such as
      // "An account with this email already exists."
      setError(error.message);
      setIsSubmitting(false);
    }
  }

  function openLogin() {
    router.replace("/login");
  }

  return (
    <AppScreen>
      <View style={styles.blobTop} />
      <View style={styles.blobBottom} />
      <Image
        source={require("../../assets/images/mascot.png")}
        style={styles.mascot}
        contentFit="contain"
        accessibilityLabel="PennyWise clown mascot"
      />
      <Text style={styles.brand}>
        Penny<Text style={styles.brandAccent}>Wise</Text>
      </Text>
      <Text style={styles.heading}>Create Account</Text>

      <Text style={styles.label}>Name</Text>
      <AppTextInput
        icon="person-outline"
        value={name}
        autoComplete="name"
        autoCapitalize="words"
        onChangeText={setName}
        placeholder="Your name"
      />

      <Text style={styles.label}>Email</Text>
      <AppTextInput
        icon="mail-outline"
        value={email}
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setEmail}
        placeholder="Email"
        keyboardType="email-address"
      />

      <Text style={styles.label}>Password</Text>
      <AppTextInput
        icon="lock-closed-outline"
        value={password}
        autoComplete="new-password"
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        onChangeText={setPassword}
        placeholder="At least 8 characters"
      />

      {error.length > 0 && <Text style={styles.error}>{error}</Text>}

      <AppButton
        text={isSubmitting ? "Creating account…" : "Sign Up"}
        onPress={handleRegister}
        disabled={isSubmitting}
        style={styles.submit}
      />

      <Pressable onPress={openLogin} style={styles.switchLink} accessibilityRole="link">
        <Text style={styles.switchText}>
          Already have an account? <Text style={styles.switchAccent}>Log in</Text>
        </Text>
      </Pressable>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  blobTop: {
    position: "absolute",
    top: -120,
    right: -120,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#BCE8CE",
  },
  blobBottom: {
    position: "absolute",
    bottom: -140,
    left: -140,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "#BCE8CE",
    opacity: 0.6,
  },
  mascot: {
    alignSelf: "center",
    width: 130,
    height: 107,
    marginTop: 8,
  },
  brand: {
    fontSize: 38,
    fontWeight: "bold",
    fontFamily: "serif",
    color: "#123C2C",
    textAlign: "center",
    marginTop: 4,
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
    marginBottom: 16,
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
  switchLink: {
    alignSelf: "center",
    paddingVertical: 14,
  },
  switchText: {
    fontSize: 15,
    color: "#61736b",
  },
  switchAccent: {
    color: "#176B4D",
    fontWeight: "700",
  },
});
