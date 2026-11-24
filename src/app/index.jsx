import { router } from "expo-router";
import { StyleSheet, Text } from "react-native";
import AppButton from "../components/AppButton";
import AppScreen from "../components/AppScreen";

export default function WelcomeScreen() {
    function openLogin() {
        router.push("/login");
    }

    return (
        <AppScreen centered>
            <Text style={styles.heading}>PennyWise</Text>
            <Text style={styles.subtitle}>Where did my money go?</Text>

            <AppButton onPress={openLogin} text="Get Started" />
        </AppScreen>
    )
}

const styles = StyleSheet.create({

    heading: {
        fontSize: 34, fontWeight: "bold", color: "#203B35", textAlign: "center"
    },
    subtitle: {
        fontSize: 18, lineHeight: 26, color: "#61736b", marginVertical: 20, textAlign: "center"
    }
})