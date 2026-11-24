import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { StyleSheet, View } from 'react-native';

import type { Transaction } from '../types/transaction';
import { useColorScheme } from '../hooks/use-color-scheme';
import { useTheme } from '../hooks/use-theme';

type TransactionRowProps = {
  transaction: Transaction;
};

export default function TransactionRow({
  transaction,
}: TransactionRowProps) {
  const isIncome = transaction.type === 'income';
  const isDark = useColorScheme() === 'dark';
  const theme = useTheme();

  return (
    <ThemedView
      type="backgroundElement"
      style={[styles.container, { borderBottomColor: theme.backgroundSelected }]}>
      <View style={styles.details}>
        <ThemedText style={styles.title}>{transaction.title}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.subtitle}>
          {transaction.category} · {transaction.date}
        </ThemedText>
      </View>

      <ThemedText
        style={[
          styles.amount,
          { color: isIncome ? (isDark ? '#4ade80' : '#166534') : (isDark ? '#f87171' : '#b91c1c') },
        ]}>
        {isIncome ? '+' : '-'}
        {transaction.amount.toLocaleString('en-US')} {transaction.currency}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    
    borderBottomWidth: 1,
  },
  details: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    
  },
  amount: {
    fontWeight: '600',
  },
});
