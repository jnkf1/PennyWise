import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { showAlert } from "../../../lib/alert";

import AppScreen from "../../../components/AppScreen";
import SettingsRow from "../../../components/SettingsRow";
import { colors } from "../../../constants/theme";
import { currencies, currencyInfo, formatAmount, ratesPerUsd } from "../../../constants/currencies";
import { useAuth } from "../../../context/AuthContext";
import { useTransactions } from "../../../context/TransactionsContext";

export default function Settings() {
  const { user, logout, deleteAccount } = useAuth();
  const { transactions, deleteAllTransactions, isLoading, error } = useTransactions();

  // The count is only real once the list has loaded. Until then, or if
  // loading failed, show "…" so it is not mistaken for 0 transactions.
  let transactionCount = "…";
  if (isLoading === false && error.length === 0) {
    transactionCount = String(transactions.length);
  }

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

  // Back to the welcome screen, with no way to go "back" into the app
  function openWelcome() {
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace("/");
  }

  async function handleLogout() {
    try {
      await logout();
      openWelcome();
    } catch {
      showAlert("Could not log out", "Please try again.");
    }
  }

  function confirmDeleteAccount() {
    showAlert(
      "Delete account?",
      "Your account and all its wallets, goals and transactions will be permanently deleted. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete Account", style: "destructive", onPress: handleDeleteAccount },
      ]
    );
  }

  async function handleDeleteAccount() {
    try {
      // The backend deletes the account and everything that belongs to it
      await deleteAccount();
      openWelcome();
    } catch (error) {
      showAlert("Could not delete account", error.message);
    }
  }

  function confirmDeleteAll() {
    showAlert(
      "Delete all transactions?",
      "Every transaction will be removed. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete All", style: "destructive", onPress: handleDeleteAll },
      ]
    );
  }

  async function handleDeleteAll() {
    try {
      await deleteAllTransactions();
      showAlert("Done", "All your transactions were deleted.");
    } catch (error) {
      showAlert("Could not delete", error.message);
    }
  }

  // Every currency except the US dollar itself, which the others are measured against
  const otherCurrencies = currencies.filter((currency) => {
    return currency !== "USD";
  });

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
          value={transactionCount}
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

      <Text style={styles.section}>Exchange rates</Text>
      <View style={styles.card}>
        {otherCurrencies.map((currency, index) => {
          return (
            <SettingsRow
              key={currency}
              icon="swap-horizontal-outline"
              label={"1 USD in " + currencyInfo[currency].name}
              value={formatAmount(ratesPerUsd[currency], currency)}
              isLast={index === otherCurrencies.length - 1}
            />
          );
        })}
      </View>
      <Text style={styles.note}>
        These are fixed sample rates, not live ones. The app uses them to show totals in US dollars.
      </Text>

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
  note: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 8,
    marginHorizontal: 4,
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
