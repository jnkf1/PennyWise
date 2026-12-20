import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";

import AppScreen from "../../../components/AppScreen";
import TransactionItem from "../../../components/TransactionItem";
import LoadError from "../../../components/LoadError";
import { useTransactions } from "../../../context/TransactionsContext";
import { useAuth } from "../../../context/AuthContext";
import { formatUsd, toUsd } from "../../../constants/currencies";
import { router } from "expo-router";

export default function Dashboard() {
  const { user } = useAuth();
  const { transactions, isLoading, error, loadTransactions } = useTransactions();

  function openTransactionDetails(transaction) {
    router.push({
      pathname: "/transaction/[id]",
      params: { id: transaction.id, 
        transactionTitle: transaction.title, 
        transactionAmount: transaction.amount, 
        transactionType: transaction.type, 
        transactionDate: transaction.date, 
        transactionCurrency: transaction.currency 
      },
    });
  }

  const thisMonth = new Date().toISOString().slice(0, 7);
  let monthIncome = 0;
  let monthExpenses = 0;

  let totalIncome = 0;
  let totalExpenses = 0;
  let totalSaved = 0;

  for (const transaction of transactions) {
    const amountInUsd = toUsd(transaction.amount, transaction.currency);

    if (transaction.type === "income") {
      totalIncome += amountInUsd;
    } else if (transaction.type === "expense") {
      totalExpenses += amountInUsd;
    } else if (transaction.type === "savings") {
      totalSaved += amountInUsd;
    } else if (transaction.type === "withdrawal") {
      totalSaved -= amountInUsd;
    }

    if(transaction.date.startsWith(thisMonth)===true) {
      if (transaction.type === "income") {
        monthIncome += amountInUsd;
      } else if (transaction.type === "expense") {
        monthExpenses += amountInUsd;
      }
    }
  }

  let balance = totalIncome - totalExpenses - totalSaved;

  // The totals are only real once the list has loaded. Until then, or if
  // loading failed, show "…" so an empty list is not mistaken for $0.00.
  const hasData = isLoading === false && error.length === 0;

  function showTotal(amount) {
    return hasData ? formatUsd(amount) : "…";
  }

  return (
    <AppScreen>
      <View style={styles.headerRow}>
        
        <View style={styles.headerText}>
          <Text style={styles.heading}>Hi {user ? user.name : ""}!</Text>
          <Text style={styles.subtitle}>{"Here's where your money's going!"}</Text>
        </View>
        
      </View>

      <View style={styles.WalletCard}>
        <View style={styles.balanceColumn}>
          <Text style={styles.cardLabel}>Total Balance (USD)</Text>
          <Text style={styles.balanceNumber}>{showTotal(balance)}</Text>
        </View>
        <View style={styles.savedColumn}>
          <View style={styles.savedLabelRow}>
            <Ionicons name="wallet" size={14} color="#BCE8CE" />
            <Text style={styles.savedLabel}>Saved</Text>
          </View>
          <Text style={styles.savedNumber}>{showTotal(totalSaved)}</Text>
        </View>
      </View>

      <Pressable
        style={styles.actionTile}
        onPress={() => router.push("/transaction-form")}
        accessibilityLabel="Add transaction"
      >
        <View style={styles.actionIcon}>
          <Ionicons name="add" size={26} color="#123C2C" />
        </View>
        <Text style={styles.actionText}>Add Transaction</Text>
        <Ionicons name="chevron-forward" size={20} color="#BCE8CE" />
      </Pressable>

      <Text style={styles.section}>This Month</Text>
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Ionicons name="arrow-down-circle" size={22} color="#176B4D" />
          <Text style={styles.summaryLabel}>Income</Text>
          <Text style={[styles.summaryAmount, styles.income]}>{showTotal(monthIncome)}</Text>
        </View>
        <View style={[styles.summaryRow, styles.summaryRowLast]}>
          <Ionicons name="arrow-up-circle" size={22} color="#B83E46" />
          <Text style={styles.summaryLabel}>Expenses</Text>
          <Text style={[styles.summaryAmount, styles.expense]}>{showTotal(-monthExpenses)}</Text>
        </View>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <Pressable
          onPress={() => router.push("/transactions")}
          style={styles.viewAll}
          accessibilityLabel="View all transactions"
        >
          <Text style={styles.viewAllText}>View All</Text>
          <Ionicons name="chevron-forward" size={16} color="#176B4D" />
        </Pressable>
      </View>
      {isLoading && (
        <View style={styles.emptyBox}>
          <ActivityIndicator size="large" color="#176B4D" />
          <Text style={styles.emptyText}>Loading your transactions…</Text>
        </View>
      )}
      {error.length > 0 && <LoadError message={error} onRetry={loadTransactions} />}
      {isLoading === false && error.length === 0 && transactions.length === 0 && (
        <View style={styles.emptyBox}>
          <Ionicons name="receipt-outline" size={32} color="#61736b" />
          <Text style={styles.emptyText}>No transactions yet. Add your first one above.</Text>
        </View>
      )}
      {transactions.slice(0, 5).map((transaction) => {
          return (
            <TransactionItem
              key={transaction.id}
              transaction={transaction}
              onOpen={openTransactionDetails}
            />
          );
        })}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerText: {
    flex: 1,
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: "#123C2C",
  },
  subtitle: {
    fontSize: 15,
    color: "#61736b",
    marginTop: 2,
  },
  mascot: {
    width: 72,
    height: 60,
  },
  section: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 24,
    marginBottom: 12,
    color: "#17241E",
  },
  WalletCard: {
    backgroundColor: "#176B4D",
    borderRadius: 20,
    padding: 22,
    flexDirection: "row",
    alignItems: "center",
  },
  balanceColumn: {
    flex: 1,
  },
  cardLabel: {
    color: "#BCE8CE",
    fontSize: 14,
    fontWeight: "600",
  },
  balanceNumber: {
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "800",
    marginTop: 6,
  },
  savedColumn: {
    borderLeftWidth: 1,
    borderLeftColor: "#2FA06F",
    paddingLeft: 16,
    marginLeft: 12,
  },
  savedLabelRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  savedLabel: {
    color: "#BCE8CE",
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 5,
  },
  savedNumber: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 6,
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#17241E",
  },
  viewAll: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    paddingLeft: 12,
  },
  viewAllText: {
    color: "#176B4D",
    fontSize: 15,
    fontWeight: "700",
    marginRight: 2,
  },
  actionTile: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#123C2C",
    borderRadius: 16,
    padding: 14,
    marginTop: 12,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#BCE8CE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  actionText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF3EF",
  },
  summaryRowLast: {
    borderBottomWidth: 0,
  },
  summaryLabel: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: "#17241E",
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: "700",
    color: "#17241E",
  },
  income: {
    color: "#176B4D",
  },
  expense: {
    color: "#B83E46",
  },
  emptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 15,
    color: "#61736b",
    textAlign: "center",
    marginTop: 8,
  },
});
