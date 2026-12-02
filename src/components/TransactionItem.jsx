import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useWallets } from "../context/WalletsContext";

export default function TransactionItem({ transaction, onOpen }) {
    // The wallet this transaction belongs to, if it has one that still exists
    const { wallets } = useWallets();
    const wallet = wallets.find((w) => w.id === transaction.walletId);

    // The line under the title: the date, then the wallet's name
    let subtitle = transaction.date;
    if (wallet !== undefined) {
        subtitle = transaction.date + " · " + wallet.title;
    }

    let sign = "+";
    if (transaction.type === "expense") {
        sign = "-";
    }

    // Styling only: pick the icon and colours that match the transaction type
    let iconName = "arrow-down";
    let color = "#176B4D";
    let tint = "#E3F4EA";
    if (transaction.type === "expense") {
        iconName = "arrow-up";
        color = "#B83E46";
        tint = "#FBECEC";
    }
    if (transaction.type === "savings") {
        iconName = "wallet";
        color = "#123C2C";
        tint = "#E3F4EA";
    }
    if (transaction.type === "withdrawal") {
        iconName = "share-outline";
        color = "#123C2C";
        tint = "#E3F4EA";
    }

    return (

            <Pressable style = {styles.card} onPress={() => { onOpen(transaction) }} >
                <View style={[styles.iconCircle, { backgroundColor: tint }]}>
                    <Ionicons name={iconName} size={20} color={color} />
                </View>
                <View style={styles.details}>
                    <Text style={[styles.transactionTitle]}>{transaction.title}</Text>
                    <Text style={styles.transactionDate} numberOfLines={1}>{subtitle}</Text>
                </View>
                <Text style={[styles.amount, { color: color }]}>{sign}{transaction.amount} {transaction.currency}</Text>
            </Pressable>


    )
}
const styles = StyleSheet.create({
    card: {
        backgroundColor: "white",
        padding: 14,
        borderRadius: 16, marginBottom: 10,
        flexDirection: "row",
        alignItems: "center"
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12
    },
    details: {
        flex: 1
    },
    transactionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#17241E"
    },
    transactionDate: {
        fontSize: 13,
        color: "#61736b",
        marginTop: 2
    },
    amount: {
        fontSize: 16,
        fontWeight: "700"
    },
})
