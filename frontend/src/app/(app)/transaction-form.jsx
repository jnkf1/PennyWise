import { Stack, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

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
import { useToast } from "../../context/ToastContext";

const transactionSchema = z.object({
    title: z.string().trim().min(1, "Enter a title"),
    amount: z.coerce.number("Enter the amount as a number").positive("Enter an amount above 0"),
    notes: z.string().trim().max(200, "Keep the note under 200 characters")
})

// The screen. The form fills in its starting values (which wallet is picked,
// whether it is editing) from the three lists the moment it first appears,
// so it must not appear until all three have loaded. Until then, show a spinner.
export default function TransactionFormScreen() {
    const transactionsState = useTransactions();
    const goalsState = useGoals();
    const walletsState = useWallets();

    if (transactionsState.isLoading || goalsState.isLoading || walletsState.isLoading) {
        return (
            <AppScreen centered={true}>
                <ActivityIndicator size="large" color="#176B4D" />
            </AppScreen>
        );
    }

    return <TransactionForm />;
}

function TransactionForm() {
    const params = useLocalSearchParams();
    const { transactions, addTransaction, updateTransaction } = useTransactions();

    const existing = transactions.find((t) => t.id === params.id);
    const isEditing = existing !== undefined;

    const { goals } = useGoals();
    const startGoalId = isEditing ? existing.goalId : params.goalId;
    const startGoal = goals.find((g) => g.id === startGoalId);

    let startTitle = "";
    let startType = "expense";
    if (isEditing) {
        startTitle = existing.title;
        startType = existing.type;
    } else if (params.mode === "withdraw") {
        startTitle = "Withdrawal";
        startType = "withdrawal";
    } else if (startGoal !== undefined) {
        startTitle = startGoal.title;
        startType = "savings";
    }

    const [selectedGoalId, setSelectedGoalId] = useState(startGoal !== undefined ? startGoal.id : null);

    const { wallets } = useWallets();
    const startWalletId = isEditing ? existing.walletId : params.walletId;
    const startWallet = wallets.find((w) => w.id === startWalletId);

    const [selectedWalletId, setSelectedWalletId] = useState(startWallet !== undefined ? startWallet.id : null);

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
    // true while the save request is on its way to the backend
    const [isSaving, setIsSaving] = useState(false);
    const { showToast } = useToast();

    const isWithdrawal = type === "withdrawal";

    let walletLabel = "Pay from wallet";
    if (type === "income" || isWithdrawal) {
        walletLabel = "Add to wallet";
    }
    if (type === "savings") {
        walletLabel = "Take from wallet";
    }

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

    const selectedWallet = wallets.find((w) => w.id === selectedWalletId);

    const walletOptional = isEditing && startWallet === undefined;

    function pickWallet(walletId) {
        setSelectedWalletId(walletId);
        const wallet = wallets.find((w) => w.id === walletId);
        if (wallet !== undefined) {
            setCurrency(wallet.currency);
        }
    }

    async function handleSave() {

        setError("");

        const result = transactionSchema.safeParse({
            title: title,
            amount: amount,
            notes: notes
        })

        if (result.success === false) {
            setError(result.error.issues[0].message);
            return;
        }

        if (wallets.length === 0 && walletOptional === false) {
            setError("Add a wallet first.");
            return;
        }
        if (selectedWallet === undefined && walletOptional === false) {
            setError("Choose a wallet.");
            return;
        }

        if (isWithdrawal) {
            const otherTransactions = transactions.filter((t) => {
                return t.id !== params.id;
            });

            let available = getSavedWithoutGoal(otherTransactions, goals);
            if (selectedGoalId !== null) {
                available = getSavedForGoal(otherTransactions, selectedGoalId);
            }

            if (toUsd(result.data.amount, currency) > available + 0.005) {
                setError("You only have " + formatUsd(Math.max(available, 0)) + " saved there.");
                return;
            }
        }

        let savedAmount = result.data.amount;
        let savedCurrency = currency;
        if (selectedWallet !== undefined && selectedWallet.currency !== currency) {
            const converted = convert(result.data.amount, currency, selectedWallet.currency);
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
            goalId: (type === "savings" || isWithdrawal) && selectedGoalId !== null ? selectedGoalId : undefined,
            walletId: selectedWallet !== undefined ? selectedWallet.id : undefined
        };

        setIsSaving(true);
        try {
            // Wait for the backend, so the screen only closes once it is really saved
            if (isEditing) {
                await updateTransaction(existing.id, values);
                showToast("Changes saved");
            } else {
                await addTransaction(values);
                showToast(isWithdrawal ? "Withdrawal saved" : "Transaction added");
            }
            router.back();
        } catch (error) {
            // Shows the backend's message and keeps the form open to try again
            setError(error.message);
            setIsSaving(false);
        }
    }

    return (
        <AppScreen>
            <Stack.Screen options={{ title: screenTitle }} />

            <Text style={styles.subtitle}>{subtitle}</Text>

            {isWithdrawal === false && (
                <OptionPicker options={["expense", "income", "savings"]} selected={type} onChange={setType} />
            )}

            {wallets.length > 0 && (
                <ChipPicker
                    label={walletLabel}
                    options={wallets}
                    selectedId={selectedWalletId}
                    onChange={pickWallet}
                />
            )}

            {wallets.length === 0 && walletOptional === false && (
                <View style={styles.noWalletBox}>
                    <Text style={styles.noWalletText}>
                        You need a wallet before you can save a transaction.
                    </Text>
                    <AppButton text="Add Wallet" onPress={() => router.push("/wallet-form")} />
                </View>
            )}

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

            {error.length > 0 &&
                <Text style={styles.error}>{error}</Text>
            }

            <AppButton
                text={isSaving ? "Saving…" : saveText}
                onPress={handleSave}
                disabled={isSaving}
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
