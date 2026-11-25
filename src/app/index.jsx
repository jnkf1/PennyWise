import { router, Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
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

  return (
    <AppScreen centered>
      <View style={styles.blobTop} />
      <View style={styles.blobBottom} />

      <Text style={styles.heading}>
        Penny<Text style={styles.headingAccent}>Wise</Text>
      </Text>
      <Text style={styles.subtitle}>Where did my money go?</Text>
      <Image
        source={require("../../assets/images/mascot.jpg")}
        style={styles.logo}
        contentFit="contain"
        accessibilityLabel="PennyWise clown mascot holding up a gold coin"
      />

      <AppButton onPress={openLogin} text="Get Started  &#8594;" style={styles.cta} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  blobTop: {
    position: "absolute",
    top: -90,
    right: -90,
    width: 280,
    height: 230,
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    borderRadius: 130,
    backgroundColor: "#BCE8CE",
  },
  blobBottom: {
    position: "absolute",
    bottom: -110,
    left: -110,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "#BCE8CE",
    opacity: 0.6,
  },
  logo: {
    alignSelf: "center",
    width: 260,
    height: 260,
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    overflow: "hidden",
    marginBottom: 24,
  },
  heading: {
    fontSize: 46,
    fontWeight: "bold",
    fontFamily: "serif",
    color: "#123C2C",
    textAlign: "center",
  },
  headingAccent: {
    color: "#B83E46",
  },
  subtitle: {
    fontSize: 18,
    lineHeight: 26,
    fontStyle: "italic",
    color: "#176B4D",
    marginTop: 8,
    marginBottom: 8,
    textAlign: "center",
  },
  cta: {
    paddingVertical: 18,
    borderRadius: 16,
  },
});
