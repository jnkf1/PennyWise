import { toUsd } from "../constants/currencies";

// How much one transaction changes the savings, in US dollars.
// Savings add to them, withdrawals take away, everything else leaves them alone.
export function getSavedChange(transaction) {
  const amountInUsd = toUsd(transaction.amount, transaction.currency);
  if (transaction.type === "savings") {
    return amountInUsd;
  }
  if (transaction.type === "withdrawal") {
    return -amountInUsd;
  }
  return 0;
}

// Everything currently saved, with or without a goal.
export function getTotalSaved(transactions) {
  let total = 0;
  for (const transaction of transactions) {
    total += getSavedChange(transaction);
  }
  return total;
}

// What is currently saved towards one goal.
export function getSavedForGoal(transactions, goalId) {
  let total = 0;
  for (const transaction of transactions) {
    if (transaction.goalId === goalId) {
      total += getSavedChange(transaction);
    }
  }
  return total;
}

// What is saved without belonging to any existing goal.
export function getSavedWithoutGoal(transactions, goals) {
  let savedForGoals = 0;
  for (const goal of goals) {
    savedForGoals += getSavedForGoal(transactions, goal.id);
  }
  return getTotalSaved(transactions) - savedForGoals;
}
