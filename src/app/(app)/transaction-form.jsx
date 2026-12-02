import { Stack, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import * as z from "zod";
import AppButton from "../../components/AppButton";
import AppScreen from "../../components/AppScreen";
import AppTextInput from "../../components/AppTextInput";
import { useTransactions } from "../../context/TransactionsContext";
import OptionPicker from "../../components/OptionPicker";
import { convert, currencies, currencyInfo, formatUsd, toUsd } from "../../constants/currencies";
import { getSavedForGoal, getSavedWithoutGoal } from "../../lib/savings";
import { useGoals } from "../../context/GoalsContext";
import { useWallets } from "../../context/WalletsContext";
import ChipPicker from "../../components/ChipPicker";

//Form Validation using Zod
const transactionSchema = z.object({
    title: z.string().trim().min(1, "Enter a title"),
    amount: z.coerce.number("Enter the amount as a number").positive("Enter an amount above 0"),
    notes: z.string().trim().max(200, "Keep the note under 200 characters")
})

// One screen for both adding and editing.
// When it is opened with an id, it edits that transaction.
export default function TransactionFormScreen() {
    const params = useLocalSearchParams();
    const { transactions, addTransaction, updateTransaction } = useTransactions();

    // The transaction being edited, or undefined when adding a new one
    const existing = transactions.find((t) => t.id === params.id);
    const isEditing = existing !== undefined;

    // The savings goal this transaction starts with, if any.
    // It comes from the transaction when editing, or from "Add Money" on the Savings tab.
    const { goals } = useGoals();
    const startGoalId = isEditing ? existing.goalId : params.goalId;
    const startGoal = goals.find((g) => g.id === startGoalId);

    // Adding money to a goal starts as a savings transaction named after the goal
    let startTitle = "";
    let startType = "expense";
    if (isEditing) {
        startTitle = existing.title;
        startType = existing.type;
    } else if (params.mode === "withdraw") {
        // Opened from the Withdraw button on the Savings tab
        startTitle = "Withdrawal";
        startType = "withdrawal";
    } else if (startGoal !== undefined) {
        startTitle = startGoal.title;
        startType = "savings";
    }

    // The goal picked in the form. null means the savings belong to no goal.
    const [selectedGoalId, setSelectedGoalId] = useState(startGoal !== undefined ? startGoal.id : null);

    // The wallet this transaction starts with, if any.
    // It comes from the transaction when editing, or from "Add Transaction" on a wallet.
    const { wallets } = useWallets();
    const startWalletId = isEditing ? existing.walletId : params.walletId;
    const startWallet = wallets.find((w) => w.id === startWalletId);

    // The wallet picked in the form. null means no wallet.
    const [selectedWalletId, setSelectedWalletId] = useState(startWallet !== undefined ? startWallet.id : null);

    // A new transaction opened from a wallet starts in that wallet's currency
    let startCurrency = "USD";
    if (isEditing) {
        startCurrency = existing.currency;
    } else if (startWallet !== undefined) {
        startCurrency = startWallet.currency;
    }

    const [title, setTitle] = useState(startTitle);
    const [amount, setAmount] = useState(isEditing ? String(existing.amount) : "");
    const [currency, setCurrency] = useState(startCurrency);
    const [type, setType] = useState(startType);
    const [notes, setNotes] = useState(isEditing && existing.notes ? existing.notes : "");

    const [error, setError] = useState("");

    // A withdrawal moves money out of savings and back into a wallet.
    // It keeps that type: the type picker is hidden for it.
    const isWithdrawal = type === "withdrawal";

    // Styling only: say what the wallet is used for with each type.
    // Income goes into a wallet; expenses and savings come out of one.
    let walletLabel = "Pay from wallet";
    if (type === "income" || isWithdrawal) {
        walletLabel = "Add to wallet";
    }
    if (type === "savings") {
        walletLabel = "Take from wallet";
    }

    // Styling only: the wording for adding, editing and withdrawing
    let screenTitle = "Add Transaction";
    let subtitle = "Record money coming in, going out or set aside.";
    let saveText = "Save Transaction";
    if (isWithdrawal) {
        screenTitle = "Withdraw Savings";
        subtitle = "Move money out of your savings and back into a wallet.";
        saveText = "Withdraw";
    }
    if (isEditing) {
        screenTitle = isWithdrawal ? "Edit Withdrawal" : "Edit Transaction";
        subtitle = "Change the details, then save.";
        saveText = "Save Changes";
    }

    // The wallet picked in the form, or undefined when there is none
    const selectedWallet = wallets.find((w) => w.id === selectedWalletId);

    // A wallet must be picked, with one exception: a transaction whose
    // wallet was deleted can be edited and stay without one.
    const walletOptional = isEditing && startWallet === undefined;

    // Picking a wallet also switches the currency to that wallet's currency
    function pickWallet(walletId) {
        setSelectedWalletId(walletId);
        const wallet = wallets.find((w) => w.id === walletId);
        if (wallet !== undefined) {
            setCurrency(wallet.currency);
        }
    }

    function handleSave() {

        setError("");

        //Check the values against the zod schema
        const result = transactionSchema.safeParse({
            title: title,
            amount: amount,
            notes: notes
        })

        if (result.success === false) {
            setError(result.error.issues[0].message);
            return;
        }

        // Every transaction must belong to a wallet
        if (wallets.length === 0 && walletOptional === false) {
            setError("Add a wallet first.");
            return;
        }
        if (selectedWallet === undefined && walletOptional === false) {
            setError("Choose a wallet.");
            return;
        }

        // A withdrawal cannot take out more than is saved in the place it comes from
        if (isWithdrawal) {
            // When editing, leave this withdrawal out so it is not counted against itself
            const otherTransactions = transactions.filter((t) => {
                return t.id !== params.id;
            });

            let available = getSavedWithoutGoal(otherTransactions, goals);
            if (selectedGoalId !== null) {
                available = getSavedForGoal(otherTransactions, selectedGoalId);
            }

            // The small extra allows for rounding when converting currencies
            if (toUsd(result.data.amount, currency) > available + 0.005) {
                setError("You only have " + formatUsd(Math.max(available, 0)) + " saved there.");
                return;
            }
        }

        // A transaction in a wallet is saved in that wallet's currency.
        // An amount typed in another currency is converted first.
        let savedAmount = result.data.amount;
        let savedCurrency = currency;
        if (selectedWallet !== undefined && selectedWallet.currency !== currency) {
            const converted = convert(result.data.amount, currency, selectedWallet.currency);
            // Round to the number of decimals the wallet's currency uses
            const factor = Math.pow(10, currencyInfo[selectedWallet.currency].decimals);
            savedAmount = Math.round(converted * factor) / factor;
            savedCurrency = selectedWallet.currency;
        }

        const values = {
            title: result.data.title,
            amount: savedAmount,
            type: type,
            currency: savedCurrency,
            notes: result.data.notes,
            // Only savings and withdrawals belong to a goal
            goalId: (type === "savings" || isWithdrawal) && selectedGoalId !== null ? selectedGoalId : undefined,
            walletId: selectedWallet !== undefined ? selectedWallet.id : undefined
        };

        if (isEditing) {
            updateTransaction(existing.id, values);
        } else {
            addTransaction(values);
        }
        router.back();
    }

    return (
        <AppScreen>
            <Stack.Screen options={{ title: screenTitle }} />

            <Text style={styles.subtitle}>{subtitle}</Text>

            {isWithdrawal === false && (
                <OptionPicker options={["expense", "income", "savings"]} selected={type} onChange={setType} />
            )}

            {/* Which cash, card or account the money moved in or out of */}
            {/* Every transaction must be in a wallet, so there is no "none" chip */}
            {wallets.length > 0 && (
                <ChipPicker
                    label={walletLabel}
                    options={wallets}
                    selectedId={selectedWalletId}
                    onChange={pickWallet}
                />
            )}

            {/* Without any wallet there is nothing to pick: send the user to make one */}
            {wallets.length === 0 && walletOptional === false && (
                <View style={styles.noWalletBox}>
                    <Text style={styles.noWalletText}>
                        You need a wallet before you can save a transaction.
                    </Text>
                    <AppButton text="Add Wallet" onPress={() => router.push("/wallet-form")} />
                </View>
            )}

            {/* Savings can be put towards a goal, and withdrawals taken out of one */}
            {(type === "savings" || isWithdrawal) && goals.length > 0 && (
                <ChipPicker
                    label={isWithdrawal ? "Withdraw from" : "Count towards a goal"}
                    noneLabel="No goal"
                    options={goals}
                    selectedId={selectedGoalId}
                    onChange={setSelectedGoalId}
                />
            )}

            <View style={styles.formCard}>
                <Text style={styles.label}>Title</Text>

                <AppTextInput value={title}
                    icon="create-outline"
                    onChangeText={setTitle}
                    placeholder="e.g. Groceries"
                />

                <Text style={styles.label}>Amount ({currency})</Text>
                <AppTextInput
                    icon="cash-outline"
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0.00"
                    keyboardType="numeric"
                    style={styles.amountInput}
                />

                <Text style={styles.label}>Currency</Text>
                <OptionPicker options={currencies} selected={currency} onChange={setCurrency} />

                {/* Tell the user when the amount will be converted for the wallet */}
                {selectedWallet !== undefined && selectedWallet.currency !== currency && (
                    <Text style={styles.convertHint}>
                        This will be converted to {selectedWallet.currency} for {selectedWallet.title}.
                    </Text>
                )}

                <Text style={styles.label}>Notes (optional)</Text>
                <AppTextInput
                    icon="document-text-outline"
                    value={notes}
                    onChangeText={setNotes}
                    placeholder="e.g. Dinner with friends"
                    multiline={true}
                    maxLength={200}
                    style={styles.notesInput}
                />
            </View>

            {/* Show form errors for all fields */}
            {error.length > 0 &&
                <Text style={styles.error}>{error}</Text>
            }

            <AppButton
                text={saveText}
                onPress={handleSave}
                style={styles.saveButton}
            />
        </AppScreen>
    )
}

const styles = StyleSheet.create({

    heading: {
        fontSize: 28, fontWeight: "800", color: "#123C2C"
    },
    subtitle: {
        fontSize: 15, color: "#61736b", marginBottom: 4
    },
    formCard: {
        backgroundColor: "white",
        borderRadius: 16,
        padding: 16,
        paddingTop: 8
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
        color: "#61736b",
        marginTop: 12
    },
    noWalletBox: {
        backgroundColor: "white",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12
    },
    noWalletText: {
        fontSize: 15,
        color: "#61736b",
        marginBottom: 12
    },
    convertHint: {
        fontSize: 13,
        color: "#61736b",
        marginTop: 8
    },
    amountInput: {
        fontSize: 24,
        fontWeight: "700"
    },
    notesInput: {
        minHeight: 80,
        textAlignVertical: "top"
    },
    error: {
        color: "#B83E46",
        backgroundColor: "#FBECEC",
        borderRadius: 10,
        padding: 12,
        marginTop: 16,
        fontSize: 15
    },
    saveButton: {
        backgroundColor: "#176B4D",
        marginTop: 20,
        padding: 16
    }
})
