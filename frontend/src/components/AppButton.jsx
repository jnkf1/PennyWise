import { Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../constants/theme";

// props: text, onPress, style, and disabled (true while a request is running,
// so the button cannot be pressed twice)
export default function AppButton(props) {
    return (
        <Pressable
            onPress={props.onPress}
            disabled={props.disabled}
            style={[styles.button, props.style, props.disabled && styles.buttonDisabled]}
        >
            <Text style={styles.buttonText}>
                {props.text}
            </Text>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: colors.emerald, padding: 16, borderRadius: 14, marginVertical: 6, alignItems: "center", minHeight: 48
    },
    buttonDisabled: {
        opacity: 0.6
    },
    buttonText: {
        color: colors.white, fontSize: 17, fontWeight: "700"
    },
})