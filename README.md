# PennyWise

PennyWise is a personal finance tracker built with Expo and React Native. It records income, expenses and savings, keeps separate balances for each wallet (cash, cards, accounts), and tracks progress towards savings goals.

In Project 2 the app became full-stack. It now has its own backend built with Node.js and Express, and a PostgreSQL database on Supabase that is used through Prisma. Users register and log in with real accounts, and all the data is saved in the database.

Project 2 — Mobile Application Development with Expo.

Submitted commit: b715790

## Setup

You need Node.js 24, a Supabase database, and either an Android/iOS device with Expo Go or an emulator.

The project has two folders, backend and frontend. Each one needs its own terminal.

### Backend

1. Go to the backend folder and install the dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Copy .env.example to a new file called .env and fill in the two values:

   - DATABASE_URL is the Supabase session pooler connection string (port 5432) with your database password in it.
   - JWT_SECRET is any long random text. It is used to sign the login tokens.

3. Create the tables in the database and generate the Prisma Client:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

4. Start the server:

   ```bash
   npm run dev
   ```

   It prints "Server is running on port 3000". You can check it by opening http://localhost:3000 in a browser.

### Frontend

1. Open a second terminal, go to the frontend folder and install the dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Tell the app where the backend is. Copy .env.example to a new file called .env and set EXPO_PUBLIC_API_URL:

   - On a real phone, use the IP address of your computer, for example http://192.168.1.20:3000. You can find it by running ipconfig on Windows. The phone and the computer must be on the same Wi-Fi.
   - On an Android emulator, use http://10.0.2.2:3000. This is the default, so the .env file is not needed.
   - On an iOS simulator, use http://localhost:3000. This is also a default.

3. Start the development server:

   ```bash
   npx expo start
   ```

4. Scan the QR code with Expo Go (Android) or the Camera app (iOS), or press a to open an Android emulator.

If the app says "Could not reach the server", check that the backend is running, that the IP address is correct, and that the firewall allows Node.js on private networks.

## Test accounts

There is no ready-made account. To create one, press Create account on the welcome screen and enter a name, an email and a password of at least 8 characters. The app logs in right after.

To test with two users, log out from the Settings tab and create a second account with a different email. Every new account starts empty.

## Features

### Accounts

- Register with a name, email and password. An email that is already used shows an error.
- Log in with email and password. A wrong email or a wrong password shows the same message.
- The app stays logged in after it is closed and opened again.
- Log out from Settings returns to the welcome screen.
- The login lasts 7 days. After that the app says the session expired and asks to log in again.
- Delete Account removes the account and everything that belongs to it from the database.

### Transactions

- View recent transactions on the dashboard (the latest five) and every transaction on the All Transactions screen.
- Add, edit and delete transactions. Deleting asks for confirmation first.
- Each transaction has a type (income, expense, savings), title, amount, currency, a wallet, optional notes and an optional goal.
- Search the full list by title or notes, and filter it by type, period and wallet. The search and the filters work together.
- A details screen shows everything about one transaction, with Edit and Delete buttons.

### Wallets

- Create wallets for cash, cards and bank accounts, each with its own currency.
- Each wallet shows its own balance and number of transactions.
- Edit and delete wallets. Deleting a wallet keeps its transactions: they move to "No wallet".

### Savings goals

- Create goals with a target amount and see progress towards each one.
- Add money to a goal, or save without a goal.
- Withdraw savings back into a wallet. The app does not allow withdrawing more than is saved.

### Currencies

- Amounts can be entered in USD, EUR or LBP. Totals are converted to US dollars.
- A transaction in a wallet is saved in that wallet's currency.
- The exchange rates used are shown in Settings.

### Validation and feedback

- Forms are validated with Zod in the app, and the backend validates every request again with Zod.
- Loading spinners while data is loading, and buttons that show "Saving…" and cannot be pressed twice.
- If the data cannot be loaded, a message is shown with a Try again button.
- Empty states when there is nothing to show, and a "no transactions match" message when a search has no results.
- A short message such as "Transaction added" after saving or deleting.

### Security

- Passwords are hashed with bcrypt before they are saved. The password itself is never stored.
- Logging in returns a JWT. The app sends it in the Authorization header with every request.
- A middleware on the backend verifies the token before any data route runs.
- Every database query uses the ID of the logged-in user, so users can only see and change their own records. Another user's record returns 404, as if it did not exist.
- Passwords, hashes and secrets are never sent in a response and are not in the app's code.

## Screenshots

| Welcome | Sign up | Log in |
| --- | --- | --- |
| ![Welcome](screenshots/01-welcome.jpg) | ![Sign up](screenshots/02-sign-up.jpg) | ![Log in](screenshots/03-login.jpg) |

| Dashboard | Wallets | Savings |
| --- | --- | --- |
| ![Dashboard](screenshots/04-dashboard.jpg) | ![Wallets](screenshots/05-wallets.jpg) | ![Savings](screenshots/06-savings.jpg) |

| Settings | Add transaction | New wallet |
| --- | --- | --- |
| ![Settings](screenshots/07-settings.jpg) | ![Add transaction](screenshots/08-add-transaction.jpg) | ![New wallet](screenshots/09-new-wallet.jpg) |

| New goal | Transaction details | All transactions |
| --- | --- | --- |
| ![New goal](screenshots/10-new-goal.jpg) | ![Transaction details](screenshots/11-transaction-details.jpg) | ![All transactions](screenshots/12-all-transactions.jpg) |

## API endpoints

The address is http://localhost:3000. "Login needed" means the request must send the token like this: `Authorization: Bearer <token>`

| Method | Path | Login needed | What it does |
| --- | --- | --- | --- |
| POST | /users | No | Register a user |
| POST | /auth | No | Log in and get a token |
| DELETE | /users/me | Yes | Delete my own account |
| GET | /transactions | Yes | Get all my transactions |
| GET | /transactions/:id | Yes | Get one transaction |
| POST | /transactions | Yes | Create a transaction |
| PATCH | /transactions/:id | Yes | Update a transaction |
| DELETE | /transactions/:id | Yes | Delete a transaction |
| DELETE | /transactions | Yes | Delete all my transactions |
| GET | /wallets | Yes | Get all my wallets |
| GET | /wallets/:id | Yes | Get one wallet |
| POST | /wallets | Yes | Create a wallet |
| PATCH | /wallets/:id | Yes | Update a wallet |
| DELETE | /wallets/:id | Yes | Delete a wallet |
| GET | /goals | Yes | Get all my goals |
| GET | /goals/:id | Yes | Get one goal |
| POST | /goals | Yes | Create a goal |
| PATCH | /goals/:id | Yes | Update a goal |
| DELETE | /goals/:id | Yes | Delete a goal |
| GET | / | No | Check that the API is running |

Status codes used: 200 for success, 201 when something is created, 204 when something is deleted, 400 for invalid input, 401 when the token is missing or wrong, 404 when the record is not found, 409 when the email is already registered, and 500 for an unexpected error.

Every error has the same form, for example: `{ "error": "Transaction not found" }`

## Testing that users cannot change each other's records

This can be done in Postman:

1. Register two users with POST /users, then log in as each one with POST /auth and keep the two tokens.
2. As the first user, create a transaction with POST /transactions and note its id.
3. As the second user, send PATCH or DELETE to /transactions/ followed by that id. The answer is 404 "Transaction not found".
4. Send the same request with the first user's token. Now it works.

## Database

There are four models: User, Wallet, Goal and Transaction. The schema is in backend/prisma/schema.prisma.

- A user has many wallets, many goals and many transactions. Each of them has a userId. Deleting a user deletes all of them.
- A wallet has many transactions, and a goal has many transactions. The walletId and goalId of a transaction are optional. Deleting a wallet or a goal keeps its transactions and empties the link.
- The email of a user is unique, so the same email cannot register twice.

```mermaid
erDiagram
    User ||--o{ Wallet : has
    User ||--o{ Goal : has
    User ||--o{ Transaction : has
    Wallet |o--o{ Transaction : contains
    Goal |o--o{ Transaction : contains
```

## Screen flow

```mermaid
flowchart TD
    Welcome --> Login
    Welcome --> Register
    Login --> Dashboard
    Register --> Dashboard
    Dashboard --> AllTransactions[All Transactions]
    Dashboard --> TransactionForm[Transaction Form]
    AllTransactions --> Details[Transaction Details]
    Details --> TransactionForm
    Dashboard --- Wallets
    Dashboard --- Savings
    Dashboard --- Settings
    Wallets --> WalletForm[Wallet Form]
    Wallets --> TransactionForm
    Savings --> GoalForm[Goal Form]
    Savings --> TransactionForm
    Settings --> AllTransactions
    Settings --> Welcome
```

Dashboard, Wallets, Savings and Settings are the bottom tabs. Logging out or deleting the account in Settings goes back to Welcome.

## Project structure

```
backend/
  server.js       Starts Express and connects the routes
  routes/         users, auth, transactions, wallets, goals
  middleware/     auth, validation, errorHandler
  lib/            The shared Prisma client
  prisma/         The schema and the migrations

frontend/
  src/app/        Routes only (Expo Router)
  src/components/ Reusable components
  src/context/    Auth, Transactions, Wallets, Goals and Toast providers
  src/lib/        The API client and helpers
  src/constants/  Theme colours, tab bar styles, currencies
```

## Known limitations

- The backend runs on my computer and is not deployed, so the phone must be on the same Wi-Fi.
- The login lasts 7 days and is not renewed. The user has to log in again.
- There is no way to change or reset a password.
- The token is saved with AsyncStorage, which is not encrypted.
- The backend returns all of a user's transactions at once. Search and filters are done in the app.
- Exchange rates are fixed sample values, not live rates.
- A wallet holds one currency only, and wallets have no starting balance.
- No transfers between wallets. Money can only move between a wallet and savings.
- The date of a transaction cannot be changed. It is set to the day the transaction is added.
- The dashboard balance can differ from the wallet totals after a wallet is deleted, because the dashboard still counts its transactions and no wallet does.
- Tested on Android and web only. It has not been tested on iOS.

## Tested platform

- Android phone Samsung A16, using Expo Go
- Web browser on Windows, using Expo web
- Expo SDK 58, React Native 0.88

## AI use statement

AI assistance (Claude Code, by Anthropic) was used in this project for styling.

- Styling: the styling of the app (colours, spacing, layout of cards, buttons, the tab bar and form screens) was done with the help of AI.
- Review and debugging: AI was used to review code I wrote, such as saving the login with AsyncStorage in the auth context and the tab layout, and to explain and help fix errors.
- Fixed errors such as Failed to Fetch and POP_TO_TOP action

I reviewed and tested the AI-assisted parts in the app.

