import { Ionicons } from "@react-native-vector-icons/ionicons";
import { StyleSheet, TextInput, View } from "react-native";

export default function AppTextInput(props) {
    return (
        <View style={styles.field}>
            {props.icon && (
                <Ionicons name={props.icon} size={20} color="#61736b" style={styles.icon} />
            )}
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
                multiline={props.multiline}
                maxLength={props.maxLength}
                style={[styles.input, props.style]}

            />
        </View>
    )
}

const styles = StyleSheet.create({
    field: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "white",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#D5E3D9",
        marginVertical: 8,
        paddingHorizontal: 14
    },
    icon: {
        marginRight: 10
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 17,
        color: "#17241E"
    },
})
