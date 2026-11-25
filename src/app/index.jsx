import { router, Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, Text } from "react-native";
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
      <Text style={styles.heading}>PennyWise</Text>
      <Text style={styles.subtitle}>Where did my money go?</Text>

      <AppButton onPress={openLogin} text="Get Started" />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#203B35",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    lineHeight: 26,
    color: "#61736b",
    marginVertical: 20,
    textAlign: "center",
  },
});
