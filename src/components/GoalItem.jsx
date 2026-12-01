import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatUsd } from "../constants/currencies";
import { colors } from "../constants/theme";

// One savings goal card with its progress bar.
// saved is how much has been put towards the goal so far, in US dollars.
export default function GoalItem({ goal, saved, onAddMoney, onEdit, onDelete }) {
    // Work out the percentage, never showing more than 100%
    let percent = 0;
    if (goal.target > 0) {
        percent = Math.round((saved / goal.target) * 100);
    }
    if (percent > 100) {
        percent = 100;
    }
    const isReached = saved >= goal.target;

    return (
        <View style={styles.card}>
            <View style={styles.topRow}>
                <View style={styles.iconCircle}>
                    <Ionicons
                        name={isReached ? "trophy" : "flag"}
                        size={22}
                        color={colors.emerald}
                    />
                </View>
                <View style={styles.details}>
                    <Text style={styles.title}>{goal.title}</Text>
                    <Text style={styles.amounts}>
                        <Text style={styles.saved}>{formatUsd(saved)}</Text> / {formatUsd(goal.target)}
                    </Text>
                </View>
                <Text style={styles.percent}>{percent}%</Text>
            </View>

            <View style={styles.track}>
                <View style={[styles.fill, { width: percent + "%" }]} />
            </View>

            {isReached && <Text style={styles.reached}>Goal reached!</Text>}

            <View style={styles.actions}>
                <Pressable
                    onPress={() => onAddMoney(goal)}
                    style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
                    accessibilityRole="button"
                    accessibilityLabel={"Add money to " + goal.title}
                >
                    <Ionicons name="add" size={18} color={colors.white} />
                    <Text style={styles.addButtonText}>Add Money</Text>
                </Pressable>
                <Pressable
                    onPress={() => onEdit(goal)}
                    style={styles.iconButton}
                    accessibilityRole="button"
                    accessibilityLabel={"Edit " + goal.title}
                >
                    <Ionicons name="create-outline" size={22} color={colors.emerald} />
                </Pressable>
                <Pressable
                    onPress={() => onDelete(goal)}
                    style={styles.iconButton}
                    accessibilityRole="button"
                    accessibilityLabel={"Delete " + goal.title}
                >
                    <Ionicons name="trash-outline" size={22} color={colors.coral} />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
    },
    topRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    iconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.mintTint,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    details: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: "700",
        color: colors.ink,
    },
    amounts: {
        fontSize: 14,
        color: colors.muted,
        marginTop: 2,
    },
    saved: {
        color: colors.emerald,
        fontWeight: "700",
    },
    percent: {
        fontSize: 15,
        fontWeight: "700",
        color: colors.forest,
        marginLeft: 8,
    },
    track: {
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.mintTint,
        marginTop: 14,
        overflow: "hidden",
    },
    fill: {
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.emerald,
    },
    reached: {
        fontSize: 13,
        fontWeight: "700",
        color: colors.emerald,
        marginTop: 8,
    },
    actions: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 12,
    },
    addButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.emerald,
        borderRadius: 12,
        minHeight: 44,
        paddingHorizontal: 14,
        marginRight: "auto",
    },
    addButtonPressed: {
        backgroundColor: colors.forest,
    },
    addButtonText: {
        color: colors.white,
        fontSize: 15,
        fontWeight: "700",
        marginLeft: 4,
    },
    iconButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },
});
