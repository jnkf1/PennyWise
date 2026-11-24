import { Stack } from "expo-router";

export default function RootLayout() {
    return (
        <Stack screenOptions={{
            headerStyle: {
                backgroundColor: "#203B35",
            },
            headerTintColor: "#fff"
        }}>
            <Stack.Screen name="index" options={{
                title: "Welcome",
                //headerShown: false
            }} />
            <Stack.Screen name="login" options={{
                title: "Login"
            }} />
            <Stack.Screen name="dashboard" options={{
                title: "Pennywise"
            }} />
        </Stack>
    )
}
