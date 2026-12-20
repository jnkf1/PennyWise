import { Stack } from "expo-router";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import { TransactionsProvider } from "../context/TransactionsContext";
import { AuthProvider } from "../context/AuthContext";
import { GoalsProvider } from "../context/GoalsContext";
import { WalletsProvider } from "../context/WalletsContext";
import { ToastProvider } from "../context/ToastContext";

export default function RootLayout() {
  return (
    <ToastProvider>
    <AuthProvider>
      <TransactionsProvider>
      <GoalsProvider>
      <WalletsProvider>
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: "#123C2C",
            },
            headerTintColor: "#fff",
          }}
        >
          <Stack.Screen
            name="index"
            options={{
              title: "Welcome",
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="login"
            options={{
              title: "Log In",
            }}
          />
          <Stack.Screen
            name="register"
            options={{
              title: "Sign Up",
            }}
          />
          <Stack.Screen
            name="(app)/(tabs)"
            options={{
              headerTitle: () => (
                <View style={styles.headerTitle}>
                  <Image
                    source={require("../../assets/images/mascot.png")}
                    style={styles.headerMascot}
                    contentFit="contain"
                  />
                  <Text style={styles.headerText}>PennyWise</Text>
                </View>
              ),
              title: "PennyWise",
            }}
          />
          <Stack.Screen
            name="(app)/transactions"
            options={{
              title: "All Transactions",
            }}
          />
          <Stack.Screen
            name="(app)/transaction/[id]"
            options={{
              title: "Transaction Details",
            }}
          />
          <Stack.Screen
            name="(app)/wallet-form"
            options={{
              title: "New Wallet",
            }}
          />
          <Stack.Screen
            name="(app)/goal-form"
            options={{
              title: "New Goal",
            }}
          />
          <Stack.Screen
            name="(app)/transaction-form"
            options={{
              title: "Add Transaction",
            }}
          />
        </Stack>
      </WalletsProvider>
      </GoalsProvider>
      </TransactionsProvider>
    </AuthProvider>
    </ToastProvider>
  );
}

const styles = StyleSheet.create({
  headerTitle: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerMascot: {
    width: 38,
    height: 32,
    marginRight: 8,
  },
  headerText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
});
