import { Pressable, StyleSheet, Text } from "react-native";

export default function AppButton(props) {
    return (
        <Pressable onPress={props.onPress} style={[styles.button, props.style]}>
            <Text style={styles.buttonText}>
                {props.text}
            </Text>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: "#176B4D", padding: 16, borderRadius: 14, marginVertical: 6, alignItems: "center", minHeight: 48
    },
    buttonText: {
        color: "white", fontSize: 17, fontWeight: "700"
    },
})