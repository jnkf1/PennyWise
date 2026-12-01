import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";

import AppButton from "../../../components/AppButton";
import AppScreen from "../../../components/AppScreen";
import WalletItem from "../../../components/WalletItem";
import { convert, formatUsd, toUsd } from "../../../constants/currencies";
import { colors } from "../../../constants/theme";
import { useTransactions } from "../../../context/TransactionsContext";
import { useWallets } from "../../../context/WalletsContext";

export default function Wallets() {
  const { wallets, deleteWallet, isLoading } = useWallets();
  const { transactions } = useTransactions();

  // The transactions that belong to one wallet
  function getTransactions(wallet) {
    return transactions.filter((t) => {
      return t.walletId === wallet.id;
    });
  }

  // A wallet's balance: money in, minus money out and money set aside.
  // Each amount is converted to the wallet's own currency first.
  function getBalance(wallet) {
    let balance = 0;
    for (const transaction of getTransactions(wallet)) {
      const amount = convert(transaction.amount, transaction.currency, wallet.currency);
      // Income and savings withdrawals put money in; expenses and savings take it out
      if (transaction.type === "income" || transaction.type === "withdrawal") {
        balance += amount;
      } else {
        balance -= amount;
      }
    }
    return balance;
  }

  function openNewWallet() {
    router.push("/wallet-form");
  }

  function openEditWallet(wallet) {
    router.push({ pathname: "/wallet-form", params: { id: wallet.id } });
  }

  // Opens the normal transaction form with this wallet already picked
  function openAddTransaction(wallet) {
    router.push({ pathname: "/transaction-form", params: { walletId: wallet.id } });
  }

  function confirmDelete(wallet) {
    Alert.alert(
      "Delete wallet?",
      `"${wallet.title}" will be removed. Its transactions stay in your list without a wallet.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteWallet(wallet.id) },
      ]
    );
  }

  if (isLoading) {
    return (
      <AppScreen centered={true}>
        <ActivityIndicator size="large" color={colors.emerald} />
      </AppScreen>
    );
  }

  if (wallets.length === 0) {
    return (
      <AppScreen centered={true}>
        <View style={styles.emptyBox}>
          <Ionicons name="wallet-outline" size={40} color={colors.muted} />
          <Text style={styles.emptyTitle}>No wallets yet</Text>
          <Text style={styles.emptyText}>Add your cash, cards or accounts to track each one.</Text>
        </View>
        <AppButton text="Add Wallet" onPress={openNewWallet} />
      </AppScreen>
    );
  }

  // The value of every wallet together, in US dollars
  let totalInUsd = 0;
  for (const wallet of wallets) {
    totalInUsd += toUsd(getBalance(wallet), wallet.currency);
  }

  // Transactions that are not in any existing wallet
  const walletIds = wallets.map((w) => {
    return w.id;
  });
  const unassignedCount = transactions.filter((t) => {
    return walletIds.includes(t.walletId) === false;
  }).length;

  return (
    <AppScreen>
      <Text style={styles.heading}>Wallets</Text>
      <Text style={styles.subtitle}>Track your cash, cards and accounts separately.</Text>

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>All wallets (USD)</Text>
        <Text style={styles.totalNumber}>{formatUsd(totalInUsd)}</Text>
      </View>

      {wallets.map((wallet) => {
        return (
          <WalletItem
            key={wallet.id}
            wallet={wallet}
            balance={getBalance(wallet)}
            count={getTransactions(wallet).length}
            onAddTransaction={openAddTransaction}
            onEdit={openEditWallet}
            onDelete={confirmDelete}
          />
        );
      })}

      {unassignedCount > 0 && (
        <Text style={styles.note}>
          {unassignedCount} of your transactions are not in a wallet. Edit a transaction to pick one.
        </Text>
      )}

      <AppButton text="Add Wallet" onPress={openNewWallet} />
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
    marginBottom: 16,
  },
  totalCard: {
    backgroundColor: colors.emerald,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  totalLabel: {
    color: colors.mint,
    fontSize: 14,
    fontWeight: "600",
  },
  totalNumber: {
    color: colors.white,
    fontSize: 32,
    fontWeight: "800",
    marginTop: 4,
  },
  note: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
    marginBottom: 8,
  },
  emptyBox: {
    alignItems: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.ink,
    marginTop: 10,
  },
  emptyText: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
    marginTop: 4,
  },
});
