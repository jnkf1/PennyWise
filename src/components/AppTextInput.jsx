import { StyleSheet, TextInput } from "react-native";

export default function AppTextInput(props) {
    return (
        <TextInput
            placeholder={props.placeholder}
            placeholderTextColor="#8A9A91"
            keyboardType={props.keyboardType}
            secureTextEntry={props.secureTextEntry}
            onChangeText={props.onChangeText}
            onSubmitEditing={props.onSubmitEditing}
            value={props.value}
            autoCapitalize={props.autoCapitalize}
            autoComplete={props.autoComplete}
            autoCorrect={props.autoCorrect}
            style={[styles.input, props.style]}

        />
    )
}

const styles = StyleSheet.create({
    input: {
        backgroundColor: "white",
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#D5E3D9",
        marginVertical: 8,
        fontSize: 17,
        color: "#17241E"
    },
})
