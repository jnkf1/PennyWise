// Imports
import { Pressable, StyleSheet, Text, View } from "react-native";

import AppScreen from "../components/AppScreen";
import AppButton from "../components/AppButton";
import TransactionItem from "../components/TransactionItem";
import { useTransactions } from "../context/TransactionsContext";
import { router } from "expo-router";

// Functional component
export default function Dashboard() {
  //Store transactions in state
  const {transactions, addTransaction} = useTransactions();

  function openTransactionDetails(transaction) {
    router.push({
      pathname: "/transaction-details",
      params: { transactionId: transaction.id, 
        transactionTitle: transaction.title, 
        transactionAmount: transaction.amount, 
        transactionType: transaction.type, 
        transactionDate: transaction.date, 
        transactionCurrency: transaction.currency 
      },
    });
  }
  let totalIncome = 0;
  let totalExpenses = 0;
  let totalSaved = 0;

  for (const transaction of transactions) {
    if (transaction.type === "income") {
      totalIncome += transaction.amount;
    } else if (transaction.type === "expense") {
      totalExpenses += transaction.amount;
    } else if (transaction.type === "savings") {
      totalSaved += transaction.amount;
    }
  }

  let balance = totalIncome - totalExpenses - totalSaved;

  // Render the transaction lists with JSX.
  return (
    <AppScreen>
      <Text style={styles.heading}>Dashboard</Text>
      <Text style={styles.subtitle}>Here's where your money's going!</Text>
      <View style={styles.WalletCard}>
        <Text style={styles.cardLabel}>Available Balance</Text>
        <Text style={styles.balanceNumber}>{balance} USD</Text>
        <View style={styles.totalsRow}>
          <View>
            <Text style={styles.cardLabel}>Total Income</Text>
            <Text style={styles.cardNumber}>{totalIncome} USD</Text>
          </View>
          <View>
            <Text style={styles.cardLabel}>Total Expenses</Text>
            <Text style={styles.cardNumber}>{totalExpenses} USD</Text>
          </View>
          <View>
            <Text style={styles.cardLabel}>Total Saved</Text>
            <Text style={styles.cardNumber}>{totalSaved} USD</Text>
          </View>
        </View>
      </View>
      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <Pressable
          style={styles.addButton}
          onPress={() => router.push("/add-transaction")}
          accessibilityLabel="Add transaction"
        >
          <Text style={styles.addButtonText}>+</Text>
        </Pressable>
      </View>
      {transactions.length > 0 &&
        transactions.map((transaction) => {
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
  heading: {
    fontSize: 34,
    fontWeight: "800",
    color: "#203B35",
  },
  section: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 24,
    marginBottom: 12,
    color: "#203B35",
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#203B35",
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#176B4D",
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 28,
    lineHeight: 30,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 15,
    color: "#61736b",
    marginBottom: 20,
  },
  WalletCard: {
    backgroundColor: "#123C2C",
    borderRadius: 16,
    padding: 20,
  },
  balanceNumber: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "800",
    marginTop: 4,
    marginBottom: 20,
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#176B4D",
    paddingTop: 16,
  },
  cardLabel: {
    color: "#BCE8CE",
    fontSize: 13,
  },
  cardNumber: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 2,
  },

});
