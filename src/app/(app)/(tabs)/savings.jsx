import { StyleSheet, Text } from "react-native";

import AppScreen from "../../../components/AppScreen";
import { colors } from "../../../constants/theme";

export default function Savings() {
  return (
    <AppScreen>
      <Text style={styles.heading}>Savings</Text>
      <Text style={styles.subtitle}>Your savings goals will show here.</Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.forest,
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    marginTop: 2,
  },
});
