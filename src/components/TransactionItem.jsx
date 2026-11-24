import { Pressable, StyleSheet, Text, View } from "react-native";

export default function TransactionItem({ transaction, onOpen }) {
    let sign = "+";
    if (transaction.type === "expense") {
        sign = "-";
    }

    return (

            <Pressable style = {styles.card} onPress={() => { onOpen(transaction) }} >
                <View>
                    <Text style={[styles.transactionTitle]}>{transaction.title}</Text>
                    <Text style={[styles.transactionTitle]}>{transaction.currency}</Text>
                    <Text style={[styles.transactionTitle]}>{transaction.date}</Text>
                </View>
                <Text style={[styles.transactionTitle]}>{sign}{transaction.amount}</Text>
            </Pressable>
        
        
    )
}
const styles = StyleSheet.create({
    card: {
        backgroundColor: "white",
        padding: 18,
        borderRadius: 16, marginBottom: 10,
        flexDirection: "row",
        alignItems: "center", justifyContent: "space-between"
    },
    transactionTitle: {
        fontSize: 20,
        fontWeight: "600",
        color: "#203B35"
    },
})
