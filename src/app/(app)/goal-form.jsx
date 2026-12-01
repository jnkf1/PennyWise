import { Stack, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import * as z from "zod";
import AppButton from "../../components/AppButton";
import AppScreen from "../../components/AppScreen";
import AppTextInput from "../../components/AppTextInput";
import { colors } from "../../constants/theme";
import { useGoals } from "../../context/GoalsContext";

//Form Validation using Zod
const goalSchema = z.object({
    title: z.string().trim().min(1, "Enter a name for the goal"),
    target: z.coerce.number("Enter the target as a number").positive("Enter a target above 0")
})

// One screen for both creating and editing a goal.
// When it is opened with an id, it edits that goal.
export default function GoalFormScreen() {
    const params = useLocalSearchParams();
    const { goals, addGoal, updateGoal } = useGoals();

    // The goal being edited, or undefined when creating a new one
    const existing = goals.find((g) => g.id === params.id);
    const isEditing = existing !== undefined;

    const [title, setTitle] = useState(isEditing ? existing.title : "");
    const [target, setTarget] = useState(isEditing ? String(existing.target) : "");
    const [error, setError] = useState("");

    function handleSave() {
        setError("");

        //Check the values against the zod schema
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

        if (isEditing) {
            updateGoal(existing.id, values);
        } else {
            addGoal(values);
        }
        router.back();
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

            {/* Show form errors for all fields */}
            {error.length > 0 &&
                <Text style={styles.error}>{error}</Text>
            }

            <AppButton
                text={isEditing ? "Save Changes" : "Create Goal"}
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
