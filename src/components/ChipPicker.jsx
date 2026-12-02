import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/theme";

// A card with a row of chips where one can be selected.
// options is a list of objects with an id and a title.
// selectedId is the id of the chosen option, or null for the "none" chip.
export default function ChipPicker({ label, noneLabel, options, selectedId, onChange }) {
    function getChipStyle(isSelected) {
        if (isSelected) {
            return [styles.chip, styles.chipSelected];
        }
        return styles.chip;
    }

    function getTextStyle(isSelected) {
        if (isSelected) {
            return [styles.chipText, styles.chipTextSelected];
        }
        return styles.chipText;
    }

    return (
        <View style={styles.card}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.chips}>
                {/* Leave noneLabel out when one of the options must be picked */}
                {noneLabel !== undefined && (
                    <Pressable
                        onPress={() => onChange(null)}
                        style={getChipStyle(selectedId === null)}
                        accessibilityRole="button"
                        accessibilityLabel={noneLabel}
                    >
                        <Text style={getTextStyle(selectedId === null)}>{noneLabel}</Text>
                    </Pressable>
                )}
                {options.map((option) => {
                    const isSelected = selectedId === option.id;
                    return (
                        <Pressable
                            key={option.id}
                            onPress={() => onChange(option.id)}
                            style={getChipStyle(isSelected)}
                            accessibilityRole="button"
                            accessibilityLabel={option.title}
                        >
                            <Text style={getTextStyle(isSelected)}>{option.title}</Text>
                        </Pressable>
                    );
                })}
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
    label: {
        fontSize: 13,
        fontWeight: "600",
        color: colors.muted,
    },
    chips: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginTop: 4,
    },
    chip: {
        minHeight: 40,
        justifyContent: "center",
        paddingHorizontal: 14,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.white,
        marginRight: 8,
        marginTop: 8,
    },
    chipSelected: {
        backgroundColor: colors.emerald,
        borderColor: colors.emerald,
    },
    chipText: {
        fontSize: 15,
        fontWeight: "600",
        color: colors.forest,
    },
    chipTextSelected: {
        color: colors.white,
    },
});
