import { Stack } from "expo-router";
import { TransactionsProvider } from "../context/TransactionsContext";
import { AuthProvider } from "../context/AuthContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <TransactionsProvider>
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: "#203B35",
            },
            headerTintColor: "#fff",
          }}
        >
          <Stack.Screen
            name="index"
            options={{
              title: "Welcome",
              //headerShown: false
            }}
          />
          <Stack.Screen
            name="login"
            options={{
              title: "Login",
            }}
          />
          <Stack.Screen
            name="dashboard"
            options={{
              title: "PennyWise",
            }}
          />
          <Stack.Screen
            name="transaction-details"
            options={{
              title: "Transaction Details",
            }}
          />
          <Stack.Screen
            name="add-transaction"
            options={{
              title: "Add Transaction",
            }}
          />
        </Stack>
      </TransactionsProvider>
    </AuthProvider>
  );
}
