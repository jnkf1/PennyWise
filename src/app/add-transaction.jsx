import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import * as z from "zod";
import AppButton from "../components/AppButton";
import AppScreen from "../components/AppScreen";
import AppTextInput from "../components/AppTextInput";

export default function AddTransactionScreen() {
    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [currency, setCurrency] = useState("USD");

    const [error, setError] = useState("");

    //Form Validation using Zod
    const loginSchema = z.object({
        email: z.email("Enter a valid email address."),
        password: z.string().min(6, "Use at least 6 characters for the password")
    })


    function handleLogin() {

        setError("");

        //Check the values against the zod schema
        const result = loginSchema.safeParse({
            email: email,
            password: password
        })

        if (result.success === false) {
            setError(result.error.issues[0].message);
            return;
        }

        router.replace("/dashboard");
    }

    return (
        <AppScreen>
            <Text style={styles.heading}>Add Transaction</Text>
            <Text style={styles.subtitle}>Record money coming in, going out or set aside.</Text>

            <View style={styles.formCard}>
                <Text style={styles.label}>Title</Text>

                <AppTextInput value={title}
                    onChangeText={setTitle}
                    placeholder="Please enter your email address"
                />

                <Text style={styles.label}>Amount</Text>
                <AppTextInput
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="Please enter the amount"
                    keyboardType="numeric"
                    style={styles.amountInput}
                />
            </View>

            {/* Show form errors for all fields */}
            {error.length > 0 &&
                <Text style={styles.error}>{error}</Text>
            }

            <AppButton text="Submit" onPress={handleLogin} style={styles.saveButton} />
        </AppScreen>
    )
}

const styles = StyleSheet.create({

    heading: {
        fontSize: 28, fontWeight: "800", color: "#123C2C"
    },
    subtitle: {
        fontSize: 15, color: "#61736b", marginTop: 4, marginBottom: 20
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
