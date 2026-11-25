import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import * as z from "zod";
import AppButton from "../../components/AppButton";
import AppScreen from "../../components/AppScreen";
import AppTextInput from "../../components/AppTextInput";
import { useTransactions } from "../../context/TransactionsContext";
import OptionPicker from "../../components/OptionPicker";

export default function AddTransactionScreen() {
    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [currency, setCurrency] = useState("USD");
    const { addTransaction } = useTransactions();

    const [error, setError] = useState("");
    const [type, setType] = useState("expense");
    

    //Form Validation using Zod
    const transactionSchema = z.object({
    title: z.string().min(1, "Enter a title"),
    amount: z.coerce.number().positive("Enter an amount above 0")
})


    function handleSave() {

        setError("");

        //Check the values against the zod schema
        const result = transactionSchema.safeParse({
            title: title,
            amount: amount
        })

        if (result.success === false) {
            setError(result.error.issues[0].message);
            return;
        }

        addTransaction({ title: title, amount: result.data.amount, type: "type", currency: currency });
        router.back();
    }

    return (
        <AppScreen>
            <Text style={styles.subtitle}>Record money coming in, going out or set aside.</Text>

            <OptionPicker options={["expense", "income", "savings"]} selected={type} onChange={setType} />

            <View style={styles.formCard}>
                <Text style={styles.label}>Title</Text>

                <AppTextInput value={title}
                    icon="create-outline"
                    onChangeText={setTitle}
                    placeholder="e.g. Groceries"
                />

                <Text style={styles.label}>Amount</Text>
                <AppTextInput
                    icon="cash-outline"
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0.00"
                    keyboardType="numeric"
                    style={styles.amountInput}
                />
            </View>

            {/* Show form errors for all fields */}
            {error.length > 0 &&
                <Text style={styles.error}>{error}</Text>
            }

            <AppButton text="Save Transaction" onPress={handleSave} style={styles.saveButton} />
        </AppScreen>
    )
}

const styles = StyleSheet.create({

    heading: {
        fontSize: 28, fontWeight: "800", color: "#123C2C"
    },
    subtitle: {
        fontSize: 15, color: "#61736b", marginBottom: 4
    },
    formCard: {
        backgroundColor: "white",
        borderRadius: 16,
        padding: 16,
        paddingTop: 8
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
        color: "#61736b",
        marginTop: 12
    },
    amountInput: {
        fontSize: 24,
        fontWeight: "700"
    },
    error: {
        color: "#B83E46",
        backgroundColor: "#FBECEC",
        borderRadius: 10,
        padding: 12,
        marginTop: 16,
        fontSize: 15
    },
    saveButton: {
        backgroundColor: "#176B4D",
        marginTop: 20,
        padding: 16
    }
})
