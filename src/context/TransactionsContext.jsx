import { createContext, useContext, useState } from "react";
import { mockTransactions } from "../data/mock-transactions";

const TransactionsContext = createContext(null);

export function TransactionsProvider(props) {
  const [transactions, setTransactions] = useState(mockTransactions);

  function addTransaction(transaction) {
    const id = transactions.map((t) => {
        return parseInt(t.id);
    })
    let newId = 0;
    if (id.length > 0) {
        newId = Math.max(...id);
    }
    newId += 1;


    const newTransaction = {
      id: newId.toString(),
      type: transaction.type,
      title: transaction.title,
      amount: transaction.amount,
      currency: transaction.currency,
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };  
    setTransactions([newTransaction, ...transactions]);
  }

  return (
    <TransactionsContext.Provider
      value={{ transactions, setTransactions, addTransaction }}
    >
      {props.children}
    </TransactionsContext.Provider>
  );
}

export function useTransactions() {
  return useContext(TransactionsContext);
}
