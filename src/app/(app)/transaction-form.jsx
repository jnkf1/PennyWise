import { Stack, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import * as z from "zod";
import AppButton from "../../components/AppButton";
import AppScreen from "../../components/AppScreen";
import AppTextInput from "../../components/AppTextInput";
import { useTransactions } from "../../context/TransactionsContext";
import OptionPicker from "../../components/OptionPicker";

//Form Validation using Zod
const transactionSchema = z.object({
    title: z.string().trim().min(1, "Enter a title"),
    amount: z.coerce.number("Enter the amount as a number").positive("Enter an amount above 0"),
    notes: z.string().trim().max(200, "Keep the note under 200 characters")
})

// One screen for both adding and editing.
// When it is opened with an id, it edits that transaction.
export default function TransactionFormScreen() {
    const params = useLocalSearchParams();
    const { transactions, addTransaction, updateTransaction } = useTransactions();

    // The transaction being edited, or undefined when adding a new one
    const existing = transactions.find((t) => t.id === params.id);
    const isEditing = existing !== undefined;

    const [title, setTitle] = useState(isEditing ? existing.title : "");
    const [amount, setAmount] = useState(isEditing ? String(existing.amount) : "");
    const [currency] = useState(isEditing ? existing.currency : "USD");
    const [type, setType] = useState(isEditing ? existing.type : "expense");
    const [notes, setNotes] = useState(isEditing && existing.notes ? existing.notes : "");

    const [error, setError] = useState("");

    function handleSave() {

        setError("");

        //Check the values against the zod schema
        const result = transactionSchema.safeParse({
            title: title,
            amount: amount,
            notes: notes
        })

        if (result.success === false) {
            setError(result.error.issues[0].message);
            return;
        }

        const values = {
            title: result.data.title,
            amount: result.data.amount,
            type: type,
            currency: currency,
            notes: result.data.notes
        };

        if (isEditing) {
            updateTransaction(existing.id, values);
        } else {
            addTransaction(values);
        }
        router.back();
    }

    return (
        <AppScreen>
            <Stack.Screen options={{ title: isEditing ? "Edit Transaction" : "Add Transaction" }} />

            <Text style={styles.subtitle}>
                {isEditing
                    ? "Change the details, then save."
                    : "Record money coming in, going out or set aside."}
            </Text>

            <OptionPicker options={["expense", "income", "savings"]} selected={type} onChange={setType} />

            <View style={styles.formCard}>
                <Text style={styles.label}>Title</Text>

                <AppTextInput value={title}
                    icon="create-outline"
                    onChangeText={setTitle}
                    placeholder="e.g. Groceries"
                />

                <Text style={styles.label}>Amount ({currency})</Text>
                <AppTextInput
                    icon="cash-outline"
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0.00"
                    keyboardType="numeric"
                    style={styles.amountInput}
                />

                <Text style={styles.label}>Notes (optional)</Text>
                <AppTextInput
                    icon="document-text-outline"
                    value={notes}
                    onChangeText={setNotes}
                    placeholder="e.g. Dinner with friends"
                    multiline={true}
                    maxLength={200}
                    style={styles.notesInput}
                />
            </View>

            {/* Show form errors for all fields */}
            {error.length > 0 &&
                <Text style={styles.error}>{error}</Text>
            }

            <AppButton
                text={isEditing ? "Save Changes" : "Save Transaction"}
                onPress={handleSave}
                style={styles.saveButton}
            />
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
    notesInput: {
        minHeight: 80,
        textAlignVertical: "top"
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
