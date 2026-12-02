import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import AppButton from "../../components/AppButton";
import AppScreen from "../../components/AppScreen";
import OptionPicker from "../../components/OptionPicker";
import TransactionItem from "../../components/TransactionItem";
import { colors } from "../../constants/theme";
import { useTransactions } from "../../context/TransactionsContext";
import { useWallets } from "../../context/WalletsContext";
import ChipPicker from "../../components/ChipPicker";

export default function AllTransactionsScreen() {
    const { transactions, isLoading } = useTransactions();
    const { wallets } = useWallets();

    // Wallet filter: null shows every wallet, "none" shows transactions
    // without a wallet, anything else is the id of one wallet
    const [walletFilter, setWalletFilter] = useState(null);

    // One chip per wallet, so a new wallet gets its own filter automatically
    const walletOptions = [...wallets];

    // Older transactions may have no wallet: offer a chip to find them
    const hasUnassigned = transactions.some((t) => {
        return wallets.some((w) => w.id === t.walletId) === false;
    });
    if (hasUnassigned) {
        walletOptions.push({ id: "none", title: "No wallet" });
    }

    // "all" shows everything, the other options show one type only
    const [filter, setFilter] = useState("all");

    // Time range: "all", "today", "week", "month" or "year"
    const [period, setPeriod] = useState("all");

    // Opens the details screen, where the transaction can be edited or deleted
    function openTransactionDetails(transaction) {
        router.push({
            pathname: "/transaction/[id]",
            params: { id: transaction.id },
        });
    }

    if (isLoading) {
        return (
            <AppScreen centered={true}>
                <ActivityIndicator size="large" color={colors.emerald} />
            </AppScreen>
        );
    }

    // Nothing saved at all
    if (transactions.length === 0) {
        return (
            <AppScreen centered={true}>
                <View style={styles.emptyBox}>
                    <Ionicons name="receipt-outline" size={40} color={colors.muted} />
                    <Text style={styles.emptyTitle}>No transactions yet</Text>
                    <Text style={styles.emptyText}>Add your first one to start tracking.</Text>
                </View>
                <AppButton text="Add Transaction" onPress={() => router.push("/transaction-form")} />
            </AppScreen>
        );
    }

    // Dates are saved as "YYYY-MM-DD", so they can be compared as text
    const today = new Date();
    const thisDay = today.toISOString().slice(0, 10);
    const thisMonth = today.toISOString().slice(0, 7);
    const thisYear = today.toISOString().slice(0, 4);

    // Find this week's Monday: getUTCDay() gives 0 for Sunday up to 6 for Saturday
    const daysSinceMonday = (today.getUTCDay() + 6) % 7;
    const monday = new Date(today);
    monday.setUTCDate(today.getUTCDate() - daysSinceMonday);
    const weekStart = monday.toISOString().slice(0, 10);

    function matchesPeriod(transaction) {
        if (period === "today"){
            return transaction.date === thisDay;
        }
        if (period === "week") {
            return transaction.date >= weekStart;
        }
        if (period === "month") {
            return transaction.date.startsWith(thisMonth);
        }
        if (period === "year"){
            return transaction.date.startsWith(thisYear);
        }
        return true;
    }

    function matchesWallet(transaction) {
        if (walletFilter === null) {
            return true;
        }
        // Does this transaction belong to a wallet that still exists?
        const hasWallet = wallets.some((w) => w.id === transaction.walletId);
        if (walletFilter === "none") {
            return hasWallet === false;
        }
        return transaction.walletId === walletFilter;
    }

    // A transaction is shown only when it matches the type, the period AND the wallet
    const filteredTransactions = transactions.filter((t) => {
        // Withdrawals are listed with the savings they came out of
        const typeToMatch = t.type === "withdrawal" ? "savings" : t.type;
        const matchesType = filter === "all" || typeToMatch === filter;
        return matchesType && matchesPeriod(t) && matchesWallet(t);
    });

    return (
        <AppScreen>
            <Text style={styles.filterLabel}>Type</Text>
            <OptionPicker
                options={["all", "income", "expense", "savings"]}
                selected={filter}
                onChange={setFilter}
            />

            <Text style={styles.filterLabel}>Period</Text>
            <OptionPicker
                options={["all", "today", "week", "month", "year"]}
                selected={period}
                onChange={setPeriod}
            />

            {wallets.length > 0 && (
                <ChipPicker
                    label="Wallet"
                    noneLabel="All wallets"
                    options={walletOptions}
                    selectedId={walletFilter}
                    onChange={setWalletFilter}
                />
            )}

            <Text style={styles.count}>
                {filteredTransactions.length} of {transactions.length} shown
            </Text>

            {/* The filters matched nothing */}
            {filteredTransactions.length === 0 && (
                <View style={styles.noResults}>
                    <Ionicons name="funnel-outline" size={32} color={colors.muted} />
                    <Text style={styles.emptyText}>No transactions match these filters.</Text>
                </View>
            )}

            {filteredTransactions.map((transaction) => {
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
    filterLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: colors.muted,
        marginTop: 4,
        marginBottom: -4,
    },
    count: {
        fontSize: 13,
        color: colors.muted,
        marginBottom: 12,
    },
    noResults: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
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
