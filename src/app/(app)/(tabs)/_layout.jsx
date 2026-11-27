import { Tabs, router } from 'expo-router';
import { Pressable, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { tabBarStyles, tabBarColors, centerIcon, tabBarContentHeight } from '../../../constants/tabBarStyles';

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
    // Space taken by the phone's own bottom bar (back / home buttons or gesture bar)
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            screenOptions={{
                // The root Stack already shows the PennyWise header for the tabs.
                headerShown: false,
                // Make the bar taller by the phone's bottom inset so its buttons stay visible
                tabBarStyle: [
                    tabBarStyles.bar,
                    {
                        height: tabBarContentHeight + insets.bottom,
                        paddingBottom: insets.bottom,
                    },
                ],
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
