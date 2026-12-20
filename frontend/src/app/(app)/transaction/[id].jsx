import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { showAlert } from "../../../lib/alert";

import AppButton from "../../../components/AppButton";
import AppScreen from "../../../components/AppScreen";
import { colors } from "../../../constants/theme";
import { useTransactions } from "../../../context/TransactionsContext";
import { useWallets } from "../../../context/WalletsContext";
import { useToast } from "../../../context/ToastContext";

export default function TransactionDetailsScreen() {
    const params = useLocalSearchParams();
    const { transactions, deleteTransaction, isLoading } = useTransactions();
    // true while the delete request is on its way to the backend
    const [isDeleting, setIsDeleting] = useState(false);
    const { showToast } = useToast();
    const { wallets } = useWallets();

    const transaction = transactions.find((t) => t.id === params.id);

    function goBack() {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace("/dashboard");
        }
    }

    // Still loading the list, or the delete just finished and the screen is closing
    if (transaction === undefined && (isLoading || isDeleting)) {
        return (
            <AppScreen centered={true}>
                <ActivityIndicator size="large" color={colors.emerald} />
            </AppScreen>
        );
    }

    if (transaction === undefined) {
        return (
            <AppScreen centered={true}>
                <View style={styles.emptyBox}>
                    <Ionicons name="alert-circle-outline" size={40} color={colors.muted} />
                    <Text style={styles.emptyTitle}>Transaction not found</Text>
                    <Text style={styles.emptyText}>It may have been deleted.</Text>
                </View>
                <AppButton text="Back to dashboard" onPress={goBack} />
            </AppScreen>
        );
    }

    const transactionId = transaction.id;
    const transactionTitle = transaction.title;

    function openEdit() {
        router.push({
            pathname: "/transaction-form",
            params: { id: transactionId },
        });
    }

    function confirmDelete() {
        showAlert(
            "Delete transaction?",
            `"${transactionTitle}" will be removed. This cannot be undone.`,
            [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: handleDelete },
            ]
        );
    }

    async function handleDelete() {
        setIsDeleting(true);
        try {
            // Wait for the backend, so the screen only closes once it is really deleted
            await deleteTransaction(transactionId);
            showToast("Transaction deleted");
            goBack();
        } catch (error) {
            setIsDeleting(false);
            showAlert("Could not delete", error.message);
        }
    }

    let iconName = "arrow-down";
    let color = colors.emerald;
    let tint = colors.mintTint;
    let sign = "+";
    if (transaction.type === "expense") {
        iconName = "arrow-up";
        color = colors.coral;
        tint = colors.coralTint;
        sign = "-";
    }
    if (transaction.type === "savings") {
        iconName = "wallet";
        color = colors.forest;
    }
    if (transaction.type === "withdrawal") {
        iconName = "share-outline";
        color = colors.forest;
    }

    const wallet = wallets.find((w) => w.id === transaction.walletId);

    const hasNotes = transaction.notes !== undefined && transaction.notes.length > 0;

    return (
        <AppScreen>
            <View style={styles.summary}>
                <View style={[styles.iconCircle, { backgroundColor: tint }]}>
                    <Ionicons name={iconName} size={34} color={color} />
                </View>
                <Text style={styles.title}>{transaction.title}</Text>
                <Text style={[styles.amount, { color: color }]}>
                    {sign}{transaction.amount} {transaction.currency}
                </Text>
            </View>

            <View style={styles.card}>
                <View style={styles.row}>
                    <Ionicons name="calendar-outline" size={20} color={colors.muted} />
                    <Text style={styles.rowLabel}>Date</Text>
                    <Text style={styles.rowValue}>{transaction.date}</Text>
                </View>
                <View style={styles.row}>
                    <Ionicons name="pricetag-outline" size={20} color={colors.muted} />
                    <Text style={styles.rowLabel}>Type</Text>
                    <Text style={[styles.rowValue, styles.capitalize]}>{transaction.type}</Text>
                </View>
                {wallet !== undefined && (
                    <View style={styles.row}>
                        <Ionicons name="wallet-outline" size={20} color={colors.muted} />
                        <Text style={styles.rowLabel}>Wallet</Text>
                        <Text style={styles.rowValue}>{wallet.title}</Text>
                    </View>
                )}
                <View style={[styles.row, hasNotes === false && styles.rowLast]}>
                    <Ionicons name="cash-outline" size={20} color={colors.muted} />
                    <Text style={styles.rowLabel}>Currency</Text>
                    <Text style={styles.rowValue}>{transaction.currency}</Text>
                </View>
                {hasNotes && (
                    <View style={[styles.notesRow, styles.rowLast]}>
                        <View style={styles.notesHeading}>
                            <Ionicons name="document-text-outline" size={20} color={colors.muted} />
                            <Text style={styles.rowLabel}>Notes</Text>
                        </View>
                        <Text style={styles.notesText}>{transaction.notes}</Text>
                    </View>
                )}
            </View>

            <View style={styles.actions}>
                <Pressable
                    style={({ pressed }) => [styles.editButton, pressed && styles.editButtonPressed]}
                    onPress={openEdit}
                    disabled={isDeleting}
                    accessibilityRole="button"
                    accessibilityLabel="Edit transaction"
                >
                    <Ionicons name="create-outline" size={20} color={colors.white} />
                    <Text style={styles.editButtonText}>Edit</Text>
                </Pressable>
                <Pressable
                    style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
                    onPress={confirmDelete}
                    disabled={isDeleting}
                    accessibilityRole="button"
                    accessibilityLabel="Delete transaction"
                >
                    <Ionicons name="trash-outline" size={20} color={colors.coral} />
                    <Text style={styles.deleteButtonText}>{isDeleting ? "Deleting…" : "Delete"}</Text>
                </Pressable>
            </View>
        </AppScreen>
    )
}

const styles = StyleSheet.create({
    summary: {
        alignItems: "center",
        marginTop: 8,
        marginBottom: 24
    },
    iconCircle: {
        width: 76,
        height: 76,
        borderRadius: 38,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 14
    },
    title: {
        fontSize: 22,
        fontWeight: "700",
        color: colors.ink,
        textAlign: "center"
    },
    amount: {
        fontSize: 34,
        fontWeight: "800",
        marginTop: 4
    },
    card: {
        backgroundColor: colors.white,
        borderRadius: 16,
        paddingHorizontal: 16
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#EEF3EF"
    },
    rowLast: {
        borderBottomWidth: 0
    },
    rowLabel: {
        flex: 1,
        marginLeft: 10,
        fontSize: 15,
        color: colors.muted
    },
    rowValue: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.ink
    },
    capitalize: {
        textTransform: "capitalize"
    },
    notesRow: {
        paddingVertical: 14
    },
    notesHeading: {
        flexDirection: "row",
        alignItems: "center"
    },
    notesText: {
        fontSize: 16,
        lineHeight: 22,
        color: colors.ink,
        marginTop: 8
    },
    actions: {
        flexDirection: "row",
        marginTop: 24
    },
    editButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.emerald,
        borderRadius: 14,
        minHeight: 52,
        marginRight: 6
    },
    deleteButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.white,
        borderWidth: 1.5,
        borderColor: colors.coral,
        borderRadius: 14,
        minHeight: 52,
        marginLeft: 6
    },
    deleteButtonPressed: {
        backgroundColor: colors.coralTint
    },
    deleteButtonText: {
        color: colors.coral,
        fontSize: 17,
        fontWeight: "700",
        marginLeft: 8
    },
    editButtonPressed: {
        backgroundColor: colors.forest
    },
    editButtonText: {
        color: colors.white,
        fontSize: 17,
        fontWeight: "700",
        marginLeft: 8
    },
    emptyBox: {
        alignItems: "center",
        marginBottom: 20
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: colors.ink,
        marginTop: 10
    },
    emptyText: {
        fontSize: 15,
        color: colors.muted,
        marginTop: 4
    }
})
