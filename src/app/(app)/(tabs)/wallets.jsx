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

  // Deleting a wallet keeps its transactions: they are then listed under "No wallet"
  function confirmDelete(wallet) {
    const count = getTransactions(wallet).length;

    let message = `"${wallet.title}" will be deleted.`;
    if (count === 1) {
      message += ' Its 1 transaction is kept and moves to "No wallet".';
    }
    if (count > 1) {
      message += ` Its ${count} transactions are kept and move to "No wallet".`;
    }
    Alert.alert(`Delete ${wallet.title}?`, message, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteWallet(wallet.id) },
    ]);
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

  // How much is held in each kind of wallet, in US dollars.
  // The Home tab already shows the overall balance, so this shows the split instead.
  let cashTotal = 0;
  let cardTotal = 0;
  let bankTotal = 0;
  for (const wallet of wallets) {
    const balanceInUsd = toUsd(getBalance(wallet), wallet.currency);
    if (wallet.type === "cash") {
      cashTotal += balanceInUsd;
    } else if (wallet.type === "card") {
      cardTotal += balanceInUsd;
    } else {
      bankTotal += balanceInUsd;
    }
  }

  // Income and expenses that are not in any existing wallet.
  // Savings kept from a deleted wallet are allowed to have none.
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
        <Text style={styles.totalLabel}>By wallet type (USD)</Text>
        <View style={styles.split}>
          <View style={styles.splitPart}>
            <Ionicons name="cash-outline" size={20} color={colors.mint} />
            <Text style={styles.splitLabel}>Cash</Text>
            <Text style={styles.splitNumber} numberOfLines={1} adjustsFontSizeToFit={true}>
              {formatUsd(cashTotal)}
            </Text>
          </View>
          <View style={styles.splitPart}>
            <Ionicons name="card-outline" size={20} color={colors.mint} />
            <Text style={styles.splitLabel}>Cards</Text>
            <Text style={styles.splitNumber} numberOfLines={1} adjustsFontSizeToFit={true}>
              {formatUsd(cardTotal)}
            </Text>
          </View>
          <View style={styles.splitPart}>
            <Ionicons name="business-outline" size={20} color={colors.mint} />
            <Text style={styles.splitLabel}>Bank</Text>
            <Text style={styles.splitNumber} numberOfLines={1} adjustsFontSizeToFit={true}>
              {formatUsd(bankTotal)}
            </Text>
          </View>
        </View>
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
          {unassignedCount} transactions are not in a wallet. Find them in All Transactions under
          &quot;No wallet&quot;, and edit one to move it into a wallet.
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
  split: {
    flexDirection: "row",
    marginTop: 12,
  },
  splitPart: {
    flex: 1,
    paddingRight: 8,
  },
  splitLabel: {
    color: colors.mint,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },
  splitNumber: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 2,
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
