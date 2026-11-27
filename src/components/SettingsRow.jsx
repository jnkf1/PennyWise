import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/theme";

// One line in a settings card.
// With onPress it is a button and shows an arrow; without it, it only shows information.
// danger={true} colours it red, for actions that remove something.
export default function SettingsRow({ icon, label, value, onPress, danger, isLast }) {
    let color = colors.ink;
    let iconColor = colors.emerald;
    if (danger === true) {
        color = colors.coral;
        iconColor = colors.coral;
    }

    const content = (
        <>
            <Ionicons name={icon} size={22} color={iconColor} />
            <Text style={[styles.label, { color: color }]}>{label}</Text>
            {value !== undefined && <Text style={styles.value}>{value}</Text>}
            {onPress !== undefined && (
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            )}
        </>
    );

    const rowStyle = [styles.row, isLast === true && styles.rowLast];

    if (onPress === undefined) {
        return <View style={rowStyle}>{content}</View>;
    }

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={label}
            style={({ pressed }) => [rowStyle, pressed && styles.rowPressed]}
        >
            {content}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 54,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#EEF3EF",
    },
    rowLast: {
        borderBottomWidth: 0,
    },
    rowPressed: {
        backgroundColor: colors.mintTint,
    },
    label: {
        flex: 1,
        marginLeft: 12,
        fontSize: 16,
    },
    value: {
        fontSize: 15,
        color: colors.muted,
        marginRight: 6,
    },
});
