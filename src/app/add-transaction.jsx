import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";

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
            />

            {/* Show form errors for all fields */}
            {error.length > 0 &&
                <Text style={styles.error}>{error}</Text>
            }

            <AppButton text="Submit" onPress={handleLogin} />
        </AppScreen>
    )
}

const styles = StyleSheet.create({

    heading: {
        fontSize: 20, fontWeight: "bold", color: "#203B35", marginBottom: 24
    },
    label: {
        fontSize: 16,
        color: "#203B35", marginTop: 12
    },

    error: {
        color: "#A03026"
    }
})
