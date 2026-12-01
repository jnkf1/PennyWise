import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatAmount } from "../constants/currencies";
import { colors } from "../constants/theme";

// One wallet card: a place money is kept, such as cash or a card.
// balance is in the wallet's own currency; count is how many transactions it has.
export default function WalletItem({ wallet, balance, count, onAddTransaction, onEdit, onDelete }) {
    // Styling only: pick the icon that matches the kind of wallet
    let iconName = "cash";
    if (wallet.type === "card") {
        iconName = "card";
    }
    if (wallet.type === "bank") {
        iconName = "business";
    }

    const isNegative = balance < 0;

    let countText = count + " transactions";
    if (count === 0) {
        countText = "No transactions yet";
    }
    if (count === 1) {
        countText = "1 transaction";
    }

    return (
        <View style={styles.card}>
            <View style={styles.topRow}>
                <View style={styles.iconCircle}>
                    <Ionicons name={iconName} size={22} color={colors.emerald} />
                </View>
                <View style={styles.details}>
                    <Text style={styles.title}>{wallet.title}</Text>
                    <Text style={styles.meta}>
                        <Text style={styles.type}>{wallet.type}</Text> · {wallet.currency} · {countText}
                    </Text>
                </View>
            </View>

            <Text style={[styles.balance, isNegative && styles.negative]}>
                {formatAmount(balance, wallet.currency)}
            </Text>

            <View style={styles.actions}>
                <Pressable
                    onPress={() => onAddTransaction(wallet)}
                    style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
                    accessibilityRole="button"
                    accessibilityLabel={"Add a transaction to " + wallet.title}
                >
                    <Ionicons name="add" size={18} color={colors.white} />
                    <Text style={styles.addButtonText}>Add Transaction</Text>
                </Pressable>
                <Pressable
                    onPress={() => onEdit(wallet)}
                    style={styles.iconButton}
                    accessibilityRole="button"
                    accessibilityLabel={"Edit " + wallet.title}
                >
                    <Ionicons name="create-outline" size={22} color={colors.emerald} />
                </Pressable>
                <Pressable
                    onPress={() => onDelete(wallet)}
                    style={styles.iconButton}
                    accessibilityRole="button"
                    accessibilityLabel={"Delete " + wallet.title}
                >
                    <Ionicons name="trash-outline" size={22} color={colors.coral} />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
    },
    topRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    iconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.mintTint,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    details: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: "700",
        color: colors.ink,
    },
    meta: {
        fontSize: 13,
        color: colors.muted,
        marginTop: 2,
    },
    type: {
        textTransform: "capitalize",
    },
    balance: {
        fontSize: 26,
        fontWeight: "800",
        color: colors.forest,
        marginTop: 12,
    },
    negative: {
        color: colors.coral,
    },
    actions: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 12,
    },
    addButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.emerald,
        borderRadius: 12,
        minHeight: 44,
        paddingHorizontal: 14,
        marginRight: "auto",
    },
    addButtonPressed: {
        backgroundColor: colors.forest,
    },
    addButtonText: {
        color: colors.white,
        fontSize: 15,
        fontWeight: "700",
        marginLeft: 4,
    },
    iconButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },
});
