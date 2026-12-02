import { router } from "expo-router";
import { Alert, StyleSheet, Text, View } from "react-native";

import AppScreen from "../../../components/AppScreen";
import SettingsRow from "../../../components/SettingsRow";
import { colors } from "../../../constants/theme";
import { useAuth } from "../../../context/AuthContext";
import { useTransactions } from "../../../context/TransactionsContext";
import { useGoals } from "../../../context/GoalsContext";
import { useWallets } from "../../../context/WalletsContext";
import { mockGoals } from "../../../data/mock-goals";
import { mockTransactions } from "../../../data/mock-transactions";
import { mockWallets } from "../../../data/mock-wallets";

export default function Settings() {
  const { user, logout } = useAuth();
  const { transactions, setTransactions } = useTransactions();
  const { setGoals } = useGoals();
  const { setWallets } = useWallets();

  // user is null for a moment while logging out
  let name = "";
  let email = "";
  let initial = "";
  if (user) {
    name = user.name;
    email = user.email;
    initial = user.name.charAt(0).toUpperCase();
  }

  function confirmLogout() {
    Alert.alert("Log out?", "You will need to log in again to see your transactions.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: handleLogout },
    ]);
  }

  async function handleLogout() {
    try {
      // Log out first: the welcome screen sends logged-in users back to the dashboard
      await logout();

      // Close every screen above the first one, then show the welcome screen,
      // so the back button cannot return to the app after logging out
      if (router.canDismiss()) {
        router.dismissAll();
      }
      router.replace("/");
    } catch {
      Alert.alert("Could not log out", "Please try again.");
    }
  }

  function confirmDeleteAccount() {
    Alert.alert(
      "Delete account?",
      "All your transactions will be erased from this device and you will be logged out. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete Account", style: "destructive", onPress: handleDeleteAccount },
      ]
    );
  }

  async function handleDeleteAccount() {
    // Erase the user's data, then leave the app the same way as logging out
    setTransactions([]);
    setGoals([]);
    setWallets([]);
    await handleLogout();
  }

  function confirmDeleteAll() {
    Alert.alert(
      "Delete all transactions?",
      "Every transaction will be removed. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete All", style: "destructive", onPress: () => setTransactions([]) },
      ]
    );
  }

  // The sample transactions refer to the sample wallets and goals by id,
  // so all three are replaced together
  function confirmLoadSamples() {
    Alert.alert(
      "Load sample data?",
      "Your saved transactions, wallets and goals will be replaced with the samples. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Load Samples", style: "destructive", onPress: handleLoadSamples },
      ]
    );
  }

  function handleLoadSamples() {
    setTransactions(mockTransactions);
    setWallets(mockWallets);
    setGoals(mockGoals);
  }

  return (
    <AppScreen>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <View style={styles.profileText}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email}>{email}</Text>
        </View>
      </View>

      <Text style={styles.section}>Data</Text>
      <View style={styles.card}>
        <SettingsRow
          icon="receipt-outline"
          label="Saved transactions"
          value={String(transactions.length)}
        />
        <SettingsRow
          icon="list-outline"
          label="View all transactions"
          onPress={() => router.push("/transactions")}
        />
        <SettingsRow
          icon="download-outline"
          label="Load sample data"
          onPress={confirmLoadSamples}
        />
        <SettingsRow
          icon="trash-outline"
          label="Delete all transactions"
          onPress={confirmDeleteAll}
          danger={true}
          isLast={true}
        />
      </View>

      <View style={[styles.card, styles.logoutCard]}>
        <SettingsRow
          icon="log-out-outline"
          label="Log Out"
          onPress={confirmLogout}
        />
        <SettingsRow
          icon="person-remove-outline"
          label="Delete Account"
          onPress={confirmDeleteAccount}
          danger={true}
          isLast={true}
        />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.emerald,
    borderRadius: 20,
    padding: 18,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.mint,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.forest,
  },
  profileText: {
    flex: 1,
    marginLeft: 14,
  },
  name: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.white,
  },
  email: {
    fontSize: 14,
    color: colors.mint,
    marginTop: 2,
  },
  section: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 24,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    overflow: "hidden",
  },
  logoutCard: {
    marginTop: 24,
  },
});
