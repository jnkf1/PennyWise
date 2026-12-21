import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../constants/theme";

export default function AppScreen(props) {
    // insets.bottom is the height of the phone's own navigation bar.
    // Adding it keeps the last button on a screen from ending up under that bar.
    const insets = useSafeAreaInsets();
    const contentStyle = [styles.content, { paddingBottom: 40 + insets.bottom }, props.contentStyle];
    if (props.centered === true) contentStyle.push(styles.centered);
    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={contentStyle}
                keyboardShouldPersistTaps="handled">
                {props.children}
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.ivory },
    content: { flexGrow: 1, padding: 20, paddingBottom: 40 },
    centered: { justifyContent: "center", padding: 24 }
})