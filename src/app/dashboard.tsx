import { FlatList } from "react-native";

import TransactionRow from "../components/transaction-row";
import { mockTransactions } from "../data/mock-transactions";
import { Stack } from "expo-router";
import { Button, StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useAuth } from "@/context/auth-context";

export default function DashboardScreen() {
  const { signOut } = useAuth();
  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{ title: "PennyWise", headerBackVisible: false }}
      />
      <ThemedText type="subtitle">Welcome to PennyWise</ThemedText>
      <ThemedText type="subtitle">Recent transactions</ThemedText>

      <FlatList
        data={mockTransactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TransactionRow transaction={item} />}
        ListEmptyComponent={<ThemedText>No transactions yet.</ThemedText>}
      />
      <Button title="Log out" onPress={signOut} color="#166534" />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.four, gap: Spacing.four },
});
