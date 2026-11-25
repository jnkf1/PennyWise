import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";

export default function TransactionDetailsScreen() {
    const params = useLocalSearchParams();

    let title = "No title";
    let amount = 0;
    let type = "income";
    let date = "No date";
    let currency = "USD";
    let id = "-1";

    title = params.transactionTitle;
    amount = params.transactionAmount;
    type = params.transactionType;
    date = params.transactionDate;
    currency = params.transactionCurrency;
    id = params.transactionId;
  


    function goBack() {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace("/dashboard");
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>{title}</Text>
            <Text style={styles.text}>Amount: {amount} {currency}</Text>
            <Text style={styles.text}>Type: {type}</Text>
            <Text style={styles.text}>Date: {date}</Text>

            <AppButton text="Back to dashboard" onPress={goBack} />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F3EE",
        padding: 20
    },
    heading: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#203B35"
    },
    text: {
        fontSize: 18,
        marginVertical: 12,
        color: "#61736b"
    }
})
