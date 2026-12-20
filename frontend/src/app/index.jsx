import { router, Redirect } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import AppButton from "../components/AppButton";
import AppScreen from "../components/AppScreen";
import { useAuth } from "../context/AuthContext";

export default function WelcomeScreen() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <AppScreen centered>
        <ActivityIndicator size="large" color="#203B35" />
      </AppScreen>
    );
  }

  if (user) {
    return <Redirect href="/dashboard" />;
  }

  function openLogin() {
    router.push("/login");
  }

  function openRegister() {
    router.push("/register");
  }

  return (
    <AppScreen contentStyle={styles.screen}>
      <View style={styles.blobTop} />
      <View style={styles.blobBottom} />

      <View>
        <Text style={styles.heading}>
          Penny<Text style={styles.headingAccent}>Wise</Text>
        </Text>
        <Text style={styles.subtitle}>Where Did My Money Go?</Text>
      </View>

      <Image
        source={require("../../assets/images/mascot.png")}
        style={styles.logo}
        contentFit="contain"
        accessibilityLabel="PennyWise clown mascot holding up a gold coin"
      />

      <View>
        <AppButton onPress={openLogin} text="Get Started  →" style={styles.cta} />
        <Pressable
          onPress={openRegister}
          style={({ pressed }) => [styles.secondary, pressed && styles.secondaryPressed]}
          accessibilityRole="button"
          accessibilityLabel="Create account"
        >
          <Text style={styles.secondaryText}>Create account</Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    justifyContent: "space-between",
    paddingTop: 88,
    paddingBottom: 48,
    paddingHorizontal: 24,
  },
  blobTop: {
    position: "absolute",
    top: -110,
    left: -110,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "#BCE8CE",
  },
  blobBottom: {
    position: "absolute",
    bottom: -120,
    right: -120,
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: "#BCE8CE",
    opacity: 0.6,
  },
  logo: {
    alignSelf: "center",
    width: 320,
    height: 263,
  },
  heading: {
    fontSize: 52,
    fontWeight: "bold",
    fontFamily: "serif",
    color: "#123C2C",
    textAlign: "center",
  },
  headingAccent: {
    color: "#B83E46",
  },
  subtitle: {
    fontSize: 19,
    lineHeight: 26,
    fontStyle: "italic",
    color: "#17241E",
    marginTop: 6,
    textAlign: "center",
  },
  cta: {
    paddingVertical: 18,
    borderRadius: 16,
  },
  secondary: {
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#176B4D",
    backgroundColor: "#FFFFFF",
    marginTop: 6,
  },
  secondaryPressed: {
    backgroundColor: "#E3F4EA",
  },
  secondaryText: {
    color: "#176B4D",
    fontSize: 17,
    fontWeight: "700",
  },
});
