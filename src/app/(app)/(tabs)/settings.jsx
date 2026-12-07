import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { showAlert } from "../../../lib/alert";

import AppScreen from "../../../components/AppScreen";
import SettingsRow from "../../../components/SettingsRow";
import { colors } from "../../../constants/theme";
import { useAuth } from "../../../context/AuthContext";
import { useTransactions } from "../../../context/TransactionsContext";
import { useGoals } from "../../../context/GoalsContext";
import { useWallets } from "../../../context/WalletsContext";

export default function Settings() {
  const { user, logout } = useAuth();
  const { transactions, setTransactions } = useTransactions();
  const { setGoals } = useGoals();
  const { setWallets } = useWallets();

  let name = "";
  let email = "";
  let initial = "";
  if (user) {
    name = user.name;
    email = user.email;
    initial = user.name.charAt(0).toUpperCase();
  }

  function confirmLogout() {
    showAlert("Log out?", "You will need to log in again to see your transactions.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: handleLogout },
    ]);
  }

  async function handleLogout() {
    try {
      await logout();

      if (router.canDismiss()) {
        router.dismissAll();
      }
      router.replace("/");
    } catch {
      showAlert("Could not log out", "Please try again.");
    }
  }

  function confirmDeleteAccount() {
    showAlert(
      "Delete account?",
      "All your transactions will be erased from this device and you will be logged out. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete Account", style: "destructive", onPress: handleDeleteAccount },
      ]
    );
  }

  async function handleDeleteAccount() {
    setTransactions([]);
    setGoals([]);
    setWallets([]);
    await handleLogout();
  }

  function confirmDeleteAll() {
    showAlert(
      "Delete all transactions?",
      "Every transaction will be removed. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete All", style: "destructive", onPress: () => setTransactions([]) },
      ]
    );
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
