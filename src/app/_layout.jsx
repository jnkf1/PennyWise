import { Stack } from "expo-router";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import { TransactionsProvider } from "../context/TransactionsContext";
import { AuthProvider } from "../context/AuthContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <TransactionsProvider>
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
            name="(app)/transaction-form"
            options={{
              title: "Add Transaction",
            }}
          />
        </Stack>
      </TransactionsProvider>
    </AuthProvider>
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
