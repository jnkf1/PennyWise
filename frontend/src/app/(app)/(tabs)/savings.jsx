import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { showAlert } from "../../../lib/alert";

import AppButton from "../../../components/AppButton";
import AppScreen from "../../../components/AppScreen";
import GoalItem from "../../../components/GoalItem";
import LoadError from "../../../components/LoadError";
import { formatUsd } from "../../../constants/currencies";
import { colors } from "../../../constants/theme";
import { useGoals } from "../../../context/GoalsContext";
import { useTransactions } from "../../../context/TransactionsContext";
import { useToast } from "../../../context/ToastContext";
import { getSavedForGoal, getTotalSaved } from "../../../lib/savings";

export default function Savings() {
  const { goals, deleteGoal, isLoading, error, loadGoals } = useGoals();
  const { showToast } = useToast();
  // Saved amounts are worked out from the transactions, so this screen
  // needs both lists before it can show correct numbers.
  const {
    transactions,
    isLoading: transactionsLoading,
    error: transactionsError,
    loadTransactions,
  } = useTransactions();

  // Loads again whichever list failed
  function retry() {
    if (error.length > 0) {
      loadGoals();
    }
    if (transactionsError.length > 0) {
      loadTransactions();
    }
  }

  function getSaved(goal) {
    return getSavedForGoal(transactions, goal.id);
  }

  function openNewGoal() {
    router.push("/goal-form");
  }

  function openEditGoal(goal) {
    router.push({ pathname: "/goal-form", params: { id: goal.id } });
  }

  function openAddMoney(goal) {
    router.push({ pathname: "/transaction-form", params: { goalId: goal.id } });
  }

  function openWithdraw() {
    router.push({ pathname: "/transaction-form", params: { mode: "withdraw" } });
  }

  function confirmDelete(goal) {
    showAlert(
      "Delete goal?",
      `"${goal.title}" will be removed. The money you saved stays in your transactions.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => handleDelete(goal) },
      ]
    );
  }

  async function handleDelete(goal) {
    try {
      await deleteGoal(goal.id);
      showToast("Goal deleted");
    } catch (error) {
      showAlert("Could not delete", error.message);
    }
  }

  if (isLoading || transactionsLoading) {
    return (
      <AppScreen centered={true}>
        <ActivityIndicator size="large" color={colors.emerald} />
      </AppScreen>
    );
  }

  if (error.length > 0 || transactionsError.length > 0) {
    return (
      <AppScreen centered={true}>
        <LoadError message={error.length > 0 ? error : transactionsError} onRetry={retry} />
      </AppScreen>
    );
  }

  const totalSaved = getTotalSaved(transactions);

  let savedForGoals = 0;
  for (const goal of goals) {
    savedForGoals += getSaved(goal);
  }

  const savedWithoutGoal = totalSaved - savedForGoals;

  return (
    <AppScreen>
      <Text style={styles.heading}>Savings</Text>
      <Text style={styles.subtitle}>Set a target and watch it fill up.</Text>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Total saved (USD)</Text>
        <Text style={styles.summaryNumber}>{formatUsd(totalSaved)}</Text>
        <View style={styles.summarySplit}>
          <View style={styles.summaryPart}>
            <Text style={styles.summaryPartLabel}>Towards goals</Text>
            <Text style={styles.summaryPartNumber}>{formatUsd(savedForGoals)}</Text>
          </View>
          <View style={styles.summaryPart}>
            <Text style={styles.summaryPartLabel}>No goal</Text>
            <Text style={styles.summaryPartNumber}>{formatUsd(savedWithoutGoal)}</Text>
          </View>
        </View>
      </View>

      {totalSaved > 0 && (
        <Pressable
          onPress={openWithdraw}
          style={({ pressed }) => [styles.withdrawButton, pressed && styles.withdrawButtonPressed]}
          accessibilityRole="button"
          accessibilityLabel="Withdraw from savings"
        >
          <Ionicons name="share-outline" size={20} color={colors.forest} />
          <Text style={styles.withdrawText}>Withdraw</Text>
        </Pressable>
      )}

      {savedWithoutGoal > 0 && goals.length > 0 && (
        <Text style={styles.hint}>
          To count savings towards a goal, open the transaction, tap Edit and pick the goal.
        </Text>
      )}

      {goals.length === 0 && (
        <View style={styles.emptyBox}>
          <Ionicons name="flag-outline" size={40} color={colors.muted} />
          <Text style={styles.emptyTitle}>No savings goals yet</Text>
          <Text style={styles.emptyText}>Create one to start saving towards something.</Text>
        </View>
      )}

      {goals.map((goal) => {
        return (
          <GoalItem
            key={goal.id}
            goal={goal}
            saved={getSaved(goal)}
            onAddMoney={openAddMoney}
            onEdit={openEditGoal}
            onDelete={confirmDelete}
          />
        );
      })}

      <AppButton text="Create New Goal" onPress={openNewGoal} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.forest,
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    marginTop: 2,
    marginBottom: 16,
  },
  summaryCard: {
    backgroundColor: colors.emerald,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  summaryLabel: {
    color: colors.mint,
    fontSize: 14,
    fontWeight: "600",
  },
  summaryNumber: {
    color: colors.white,
    fontSize: 32,
    fontWeight: "800",
    marginTop: 4,
  },
  summarySplit: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#2FA06F",
    marginTop: 14,
    paddingTop: 12,
  },
  summaryPart: {
    flex: 1,
  },
  summaryPartLabel: {
    color: colors.mint,
    fontSize: 13,
    fontWeight: "600",
  },
  summaryPartNumber: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 2,
  },
  withdrawButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    minHeight: 46,
    paddingHorizontal: 22,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    marginBottom: 16,
  },
  withdrawButtonPressed: {
    backgroundColor: colors.mintTint,
  },
  withdrawText: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.forest,
    marginLeft: 8,
  },
  hint: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
    marginBottom: 12,
  },
  emptyBox: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 24,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.ink,
    marginTop: 10,
  },
  emptyText: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
    marginTop: 4,
  },
});
