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
import { useToast } from "../../context/ToastContext";

const walletTypes = ["cash", "card", "bank"];

const walletSchema = z.object({
    title: z.string().trim().min(1, "Enter a name for the wallet").max(30, "Keep the name under 30 characters")
})

export default function WalletFormScreen() {
    const params = useLocalSearchParams();
    const { wallets, addWallet, updateWallet } = useWallets();

    const existing = wallets.find((w) => w.id === params.id);
    const isEditing = existing !== undefined;

    const [title, setTitle] = useState(isEditing ? existing.title : "");
    const [type, setType] = useState(isEditing ? existing.type : "cash");
    const [currency, setCurrency] = useState(isEditing ? existing.currency : "USD");
    const [error, setError] = useState("");
    // true while the save request is on its way to the backend
    const [isSaving, setIsSaving] = useState(false);
    const { showToast } = useToast();

    async function handleSave() {
        setError("");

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

        setIsSaving(true);
        try {
            // Wait for the backend, so the screen only closes once it is really saved
            if (isEditing) {
                await updateWallet(existing.id, values);
                showToast("Changes saved");
            } else {
                await addWallet(values);
                showToast("Wallet added");
            }
            router.back();
        } catch (error) {
            // Shows the backend's message and keeps the form open to try again
            setError(error.message);
            setIsSaving(false);
        }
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

            {error.length > 0 &&
                <Text style={styles.error}>{error}</Text>
            }

            <AppButton
                text={isSaving ? "Saving…" : isEditing ? "Save Changes" : "Add Wallet"}
                onPress={handleSave}
                disabled={isSaving}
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
