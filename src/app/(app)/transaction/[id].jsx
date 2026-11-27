import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import AppButton from "../../../components/AppButton";
import AppScreen from "../../../components/AppScreen";
import { colors } from "../../../constants/theme";
import { useTransactions } from "../../../context/TransactionsContext";

export default function TransactionDetailsScreen() {
    const params = useLocalSearchParams();
    const { transactions } = useTransactions();

    // Read the transaction from shared state so edits show up here straight away
    const transaction = transactions.find((t) => t.id === params.id);

    function goBack() {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace("/dashboard");
        }
    }

    function openEdit() {
        router.push({
            pathname: "/transaction-form",
            params: { id: transaction.id },
        });
    }

    // The transaction may be missing, for example after it was deleted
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

    // Styling only: pick the icon, colours and sign that match the transaction type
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

            <Pressable
                style={({ pressed }) => [styles.editButton, pressed && styles.editButtonPressed]}
                onPress={openEdit}
                accessibilityRole="button"
                accessibilityLabel="Edit transaction"
            >
                <Ionicons name="create-outline" size={20} color={colors.white} />
                <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>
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
    editButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.emerald,
        borderRadius: 14,
        minHeight: 52,
        marginTop: 24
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
