import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import AppButton from "../../components/AppButton";
import AppScreen from "../../components/AppScreen";
import AppTextInput from "../../components/AppTextInput";
import OptionPicker from "../../components/OptionPicker";
import TransactionItem from "../../components/TransactionItem";
import LoadError from "../../components/LoadError";
import { colors } from "../../constants/theme";
import { useTransactions } from "../../context/TransactionsContext";
import { useWallets } from "../../context/WalletsContext";
import ChipPicker from "../../components/ChipPicker";

export default function AllTransactionsScreen() {
    const { transactions, isLoading, error, loadTransactions } = useTransactions();
    const { wallets } = useWallets();

    const [walletFilter, setWalletFilter] = useState(null);

    const walletOptions = [...wallets];

    const hasUnassigned = transactions.some((t) => {
        return wallets.some((w) => w.id === t.walletId) === false;
    });
    if (hasUnassigned) {
        walletOptions.push({ id: "none", title: "No wallet" });
    }

    const [filter, setFilter] = useState("all");

    const [period, setPeriod] = useState("all");

    // What the user typed in the search box
    const [search, setSearch] = useState("");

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

    if (error.length > 0) {
        return (
            <AppScreen centered={true}>
                <LoadError message={error} onRetry={loadTransactions} />
            </AppScreen>
        );
    }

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

    const today = new Date();
    const thisDay = today.toISOString().slice(0, 10);
    const thisMonth = today.toISOString().slice(0, 7);
    const thisYear = today.toISOString().slice(0, 4);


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
        const hasWallet = wallets.some((w) => w.id === transaction.walletId);
        if (walletFilter === "none") {
            return hasWallet === false;
        }
        return transaction.walletId === walletFilter;
    }

    // Ignore capital letters and spaces around the words when searching
    const searchText = search.trim().toLowerCase();

    // A transaction matches when the title or the notes contain the search text.
    // An empty search box matches everything.
    function matchesSearch(transaction) {
        if (searchText.length === 0) {
            return true;
        }
        const title = transaction.title.toLowerCase();
        const notes = transaction.notes ? transaction.notes.toLowerCase() : "";
        return title.includes(searchText) || notes.includes(searchText);
    }

    const filteredTransactions = transactions.filter((t) => {
        const typeToMatch = t.type === "withdrawal" ? "savings" : t.type;
        const matchesType = filter === "all" || typeToMatch === filter;
        return matchesType && matchesPeriod(t) && matchesWallet(t) && matchesSearch(t);
    });

    // Puts the search box and the three filters back to showing everything
    function clearAll() {
        setSearch("");
        setFilter("all");
        setPeriod("all");
        setWalletFilter(null);
    }

    return (
        <AppScreen>
            <AppTextInput
                icon="search-outline"
                value={search}
                onChangeText={setSearch}
                placeholder="Search by title or notes"
                autoCapitalize="none"
                autoCorrect={false}
            />

            <Text style={[styles.filterLabel, styles.firstFilterLabel]}>Type</Text>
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

            {filteredTransactions.length === 0 && (
                <View style={styles.noResults}>
                    <Ionicons name="funnel-outline" size={32} color={colors.muted} />
                    <Text style={styles.emptyText}>
                        {searchText.length > 0
                            ? `No transactions match "${search.trim()}" with these filters.`
                            : "No transactions match these filters."}
                    </Text>
                    <AppButton text="Clear search and filters" onPress={clearAll} style={styles.clearButton} />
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
    firstFilterLabel: {
        marginTop: 12,
    },
    clearButton: {
        alignSelf: "stretch",
        marginTop: 16,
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
