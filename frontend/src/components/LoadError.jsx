import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/theme";

// Shown when a list could not be loaded from the backend.
// props: message (what went wrong) and onRetry (runs when "Try again" is pressed)
export default function LoadError(props) {
    return (
        <View style={styles.box}>
            <Ionicons name="cloud-offline-outline" size={32} color={colors.coral} />
            <Text style={styles.title}>Could not load your data</Text>
            <Text style={styles.message}>{props.message}</Text>
            <Pressable
                onPress={props.onRetry}
                style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
                accessibilityRole="button"
                accessibilityLabel="Try again"
            >
                <Ionicons name="refresh" size={18} color={colors.white} />
                <Text style={styles.buttonText}>Try again</Text>
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    box: {
        backgroundColor: colors.coralTint,
        borderRadius: 16,
        padding: 20,
        alignItems: "center",
        marginBottom: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: "700",
        color: colors.ink,
        marginTop: 8,
    },
    message: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "center",
        marginTop: 4,
    },
    button: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.emerald,
        borderRadius: 12,
        paddingVertical: 10,
        paddingHorizontal: 18,
        marginTop: 14,
    },
    buttonPressed: {
        opacity: 0.8,
    },
    buttonText: {
        color: colors.white,
        fontSize: 15,
        fontWeight: "700",
        marginLeft: 6,
    },
});
