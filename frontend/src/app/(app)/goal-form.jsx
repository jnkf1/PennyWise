import { Stack, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import * as z from "zod";
import AppButton from "../../components/AppButton";
import AppScreen from "../../components/AppScreen";
import AppTextInput from "../../components/AppTextInput";
import { colors } from "../../constants/theme";
import { useGoals } from "../../context/GoalsContext";
import { useToast } from "../../context/ToastContext";

const goalSchema = z.object({
    title: z.string().trim().min(1, "Enter a name for the goal"),
    target: z.coerce.number("Enter the target as a number").positive("Enter a target above 0")
})

export default function GoalFormScreen() {
    const params = useLocalSearchParams();
    const { goals, addGoal, updateGoal } = useGoals();

    const existing = goals.find((g) => g.id === params.id);
    const isEditing = existing !== undefined;

    const [title, setTitle] = useState(isEditing ? existing.title : "");
    const [target, setTarget] = useState(isEditing ? String(existing.target) : "");
    const [error, setError] = useState("");
    // true while the save request is on its way to the backend
    const [isSaving, setIsSaving] = useState(false);
    const { showToast } = useToast();

    async function handleSave() {
        setError("");

        const result = goalSchema.safeParse({
            title: title,
            target: target
        })

        if (result.success === false) {
            setError(result.error.issues[0].message);
            return;
        }

        const values = {
            title: result.data.title,
            target: result.data.target
        };

        setIsSaving(true);
        try {
            // Wait for the backend, so the screen only closes once it is really saved
            if (isEditing) {
                await updateGoal(existing.id, values);
                showToast("Changes saved");
            } else {
                await addGoal(values);
                showToast("Goal created");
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
            <Stack.Screen options={{ title: isEditing ? "Edit Goal" : "New Goal" }} />

            <Text style={styles.subtitle}>
                {isEditing
                    ? "Change the name or target, then save."
                    : "Name what you are saving for and how much you need."}
            </Text>

            <View style={styles.formCard}>
                <Text style={styles.label}>Goal name</Text>
                <AppTextInput
                    value={title}
                    icon="flag-outline"
                    onChangeText={setTitle}
                    placeholder="e.g. Trip to Japan"
                />

                <Text style={styles.label}>Target amount (USD)</Text>
                <AppTextInput
                    icon="cash-outline"
                    value={target}
                    onChangeText={setTarget}
                    placeholder="0.00"
                    keyboardType="numeric"
                    style={styles.amountInput}
                />
            </View>

            {error.length > 0 &&
                <Text style={styles.error}>{error}</Text>
            }

            <AppButton
                text={isSaving ? "Saving…" : isEditing ? "Save Changes" : "Create Goal"}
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
    amountInput: {
        fontSize: 24,
        fontWeight: "700"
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
