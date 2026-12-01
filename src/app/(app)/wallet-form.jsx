import { Stack, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import * as z from "zod";
import AppButton from "../../components/AppButton";
import AppScreen from "../../components/AppScreen";
import AppTextInput from "../../components/AppTextInput";
import OptionPicker from "../../components/OptionPicker";
import { currencies } from "../../constants/currencies";
import { colors } from "../../constants/theme";
import { useWallets } from "../../context/WalletsContext";

const walletTypes = ["cash", "card", "bank"];

//Form Validation using Zod
const walletSchema = z.object({
    title: z.string().trim().min(1, "Enter a name for the wallet").max(30, "Keep the name under 30 characters")
})

// One screen for both adding and editing a wallet.
// When it is opened with an id, it edits that wallet.
export default function WalletFormScreen() {
    const params = useLocalSearchParams();
    const { wallets, addWallet, updateWallet } = useWallets();

    // The wallet being edited, or undefined when adding a new one
    const existing = wallets.find((w) => w.id === params.id);
    const isEditing = existing !== undefined;

    const [title, setTitle] = useState(isEditing ? existing.title : "");
    const [type, setType] = useState(isEditing ? existing.type : "cash");
    const [currency, setCurrency] = useState(isEditing ? existing.currency : "USD");
    const [error, setError] = useState("");

    function handleSave() {
        setError("");

        //Check the values against the zod schema
        const result = walletSchema.safeParse({
            title: title
        })

        if (result.success === false) {
            setError(result.error.issues[0].message);
            return;
        }

        const values = {
            title: result.data.title,
            type: type,
            currency: currency
        };

        if (isEditing) {
            updateWallet(existing.id, values);
        } else {
            addWallet(values);
        }
        router.back();
    }

    return (
        <AppScreen>
            <Stack.Screen options={{ title: isEditing ? "Edit Wallet" : "New Wallet" }} />

            <Text style={styles.subtitle}>
                {isEditing
                    ? "Change the details, then save."
                    : "Add a place you keep money, like cash or a card."}
            </Text>

            <View style={styles.formCard}>
                <Text style={styles.label}>Wallet name</Text>
                <AppTextInput
                    value={title}
                    icon="wallet-outline"
                    onChangeText={setTitle}
                    placeholder="e.g. Visa Card"
                    maxLength={30}
                />

                <Text style={styles.label}>Type</Text>
                <OptionPicker options={walletTypes} selected={type} onChange={setType} />

                <Text style={styles.label}>Currency</Text>
                <OptionPicker options={currencies} selected={currency} onChange={setCurrency} />
            </View>

            {/* Show form errors for all fields */}
            {error.length > 0 &&
                <Text style={styles.error}>{error}</Text>
            }

            <AppButton
                text={isEditing ? "Save Changes" : "Add Wallet"}
                onPress={handleSave}
                style={styles.saveButton}
            />
        </AppScreen>
    )
}

const styles = StyleSheet.create({
    subtitle: {
        fontSize: 15,
        color: colors.muted,
        marginBottom: 12
    },
    formCard: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 16,
        paddingTop: 8
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
        color: colors.muted,
        marginTop: 12
    },
    error: {
        color: colors.coral,
        backgroundColor: colors.coralTint,
        borderRadius: 10,
        padding: 12,
        marginTop: 16,
        fontSize: 15
    },
    saveButton: {
        marginTop: 20
    }
})
