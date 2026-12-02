# PennyWise

PennyWise is a personal finance tracker built with Expo and React Native. It records income, expenses and savings, keeps separate balances for each wallet (cash, cards, accounts), and tracks progress towards savings goals.

Project 1 — Mobile Application Development with Expo.

## Setup

You need Node.js and either an Android/iOS device with Expo Go, or an emulator.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npx expo start
   ```

3. Scan the QR code with Expo Go (Android) or the Camera app (iOS), or press `a` to open an Android emulator.

## Mock login

The app uses a mock account. No real authentication server is involved.

| Field    | Value                   |
| -------- | ----------------------- |
| Email    | `pennywise@example.com` |
| Password | `pennywise1234`         |

## Features

### Navigation (Expo Router)

- Welcome screen, login screen and a main area with five bottom tabs: Home, Wallets, Add, Savings and Settings.
- Stack screens for All Transactions, Transaction Details, and the transaction, goal and wallet forms.
- Log out returns to the welcome screen and clears the navigation history.

### Transactions

- View recent transactions on the dashboard (the latest five) and every transaction on the All Transactions screen.
- Add, edit and delete transactions. Deleting asks for confirmation first.
- Each transaction has a type (income, expense, savings), title, amount, currency, a wallet, optional notes and an optional goal. Choosing a wallet is required.
- Each row in a list shows the transaction's date and the wallet it belongs to.
- Filter the full list by type (all, income, expense, savings), by period (all, today, this week, this month, this year) and by wallet. The three filters work together.
- The wallet filter has "All wallets" and one option per wallet. A newly added wallet appears in the filter automatically.
- A details screen shows everything about one transaction, with Edit and Delete buttons.

### Wallets

- Create wallets for cash, cards and bank accounts, each with its own currency.
- Each wallet shows its own balance and number of transactions; the tab also shows how much is held in cash, on cards and in bank accounts, in US dollars.
- Add a transaction straight from a wallet, with that wallet and its currency already selected.
- Edit and delete wallets. Deleting a wallet keeps its transactions: they move to "No wallet", which also appears as a filter option while any exist.

### Savings goals

- Create goals with a target amount and see progress towards each one.
- Add money to a goal, or save without a goal. The tab shows the total saved, split into "towards goals" and "no goal".
- Withdraw savings back into a wallet. The app does not allow withdrawing more than is saved.

### Currencies

- Amounts can be entered in USD, EUR or LBP. Totals on the dashboard, Savings tab and Wallets tab are converted to US dollars.
- A transaction in a wallet is saved in that wallet's currency. Picking a wallet switches the form to its currency, and an amount typed in another currency is converted when saving (for example, 100 USD into a euro wallet is saved as 91 EUR).

### Settings

- Shows the logged-in profile and the number of saved transactions.
- Load the sample data, delete all transactions, log out, or delete the account data. Each asks for confirmation.

### Validation, storage and feedback

- Forms are validated with Zod: login, transaction, goal and wallet forms show a message for the first invalid field.
- Transactions, goals, wallets and the login session are saved on the device with AsyncStorage and reloaded when the app opens. An empty list is saved and restored as empty.
- Loading spinners while saved data is read, empty states when there is nothing to show, and a "no transactions match these filters" message when a filter has no results.

## Project structure

```
src/
  app/            Routes only (Expo Router)
    index.jsx       Welcome
    login.jsx       Log in
    (app)/(tabs)/   Dashboard, Wallets, Savings, Settings
    (app)/          All Transactions, Transaction Details, forms
  components/     Reusable components (AppButton, AppScreen, AppTextInput,
                  OptionPicker, ChipPicker, TransactionItem, GoalItem,
                  WalletItem, SettingsRow)
  context/        Auth, Transactions, Goals and Wallets providers
  constants/      Theme colours, tab bar styles, currencies
  data/           Mock user and sample data
  lib/            AsyncStorage helpers and savings calculations
```

## Known limitations

- Exchange rates are fixed sample values, not live rates. They are stored in `src/constants/currencies.js`.
- Conversion into a wallet's currency happens once, when saving. The original amount and currency typed are not kept.
- Login is a mock. There is one hard-coded account, and no sign-up or password change. "Delete Account" clears the saved data and logs out, but the mock account can still log in again.
- Wallets have no starting balance. A wallet's balance comes only from its transactions.
- A wallet holds one currency only. A wallet with several currencies (for example one account holding both USD and LBP) is not supported yet; for now, create a separate wallet for each currency. This is a planned improvement.
- No transfers between wallets. Money can only move between a wallet and savings.
- The date of a transaction cannot be changed. It is set to the day the transaction is added.
- The dashboard balance can differ from the wallet totals after a wallet is deleted, because the dashboard still counts its transactions and no wallet does.
- Data is stored on the device only. There is no backup or sync, and uninstalling the app removes it.
- Tested on Android only. It has not been tested on iOS or the web.

## Tested platform

- Android phone Samsung A16, using Expo Go
- Expo SDK 58, React Native 0.88

## AI use statement

AI assistance (Claude Code, by Anthropic) was used in this project for styling.

- Styling: the styling of the app (colours, spacing, layout of cards, buttons, the tab bar and form screens) was done with the help of AI.
- Review and debugging: AI was used to review code I wrote, such as the AsyncStorage loading and saving in the transactions context and the tab layout, and to explain and help fix errors.

I reviewed and tested the AI-assisted parts in the app.
