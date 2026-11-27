import { Tabs, router } from 'expo-router';
import { Pressable, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { tabBarStyles, tabBarColors, centerIcon } from '../../../constants/tabBarStyles';

function AddButton() {
    return (
        <View style={tabBarStyles.centerSlot}>
            <Pressable
                style={({ pressed }) => [
                    tabBarStyles.centerButton,
                    pressed && tabBarStyles.centerButtonPressed,
                ]}
                onPress={() => router.push("/transaction-form")}
                accessibilityRole="button"
                accessibilityLabel="Add transaction"
            >
                <Ionicons name="add" size={centerIcon.size} color={centerIcon.color} />
            </Pressable>
        </View>
    );
}

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                // The root Stack already shows the PennyWise header for the tabs.
                headerShown: false,
                tabBarStyle: tabBarStyles.bar,
                tabBarItemStyle: tabBarStyles.item,
                tabBarLabelStyle: tabBarStyles.label,
                tabBarActiveTintColor: tabBarColors.active,
                tabBarInactiveTintColor: tabBarColors.inactive,
                tabBarActiveBackgroundColor: tabBarColors.activePill,
            }}
        >
            <Tabs.Screen name="dashboard" options={{
                title: "Home",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="home" color={color} size={size} />
                )
            }} />
            <Tabs.Screen name="wallets" options={{
                title: "Wallets",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="wallet" color={color} size={size} />
                )
            }} />
            <Tabs.Screen name="add" options={{
                title: "Add",
                tabBarButton: () => <AddButton />
            }} />
            <Tabs.Screen name="savings" options={{
                title: "Savings",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="trophy" color={color} size={size} />
                )
            }} />
            <Tabs.Screen name="settings" options={{
                title: "Settings",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="settings" color={color} size={size} />
                )
            }} />
        </Tabs>
    );
}
