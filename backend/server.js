import "dotenv/config";

import express from "express";
import users from "./routes/users.js";
import auth from "./routes/auth.js";
import transactions from "./routes/transactions.js";
import wallets from "./routes/wallets.js";
import goals from "./routes/goals.js";

import errorHandler from "./middleware/errorHandler.js";
import requireAuth from "./middleware/auth.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON request bodies so routes can read what the app sends.
app.use(express.json());

//register the routes
app.use("/users", users);
app.use("/auth", auth);
app.use("/transactions", requireAuth, transactions);
app.use("/wallets", requireAuth, wallets);
app.use("/goals", requireAuth, goals);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "PennyWise API is running!"
    })
})

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

// Must come after every route, so it catches their errors.
app.use(errorHandler);

app.listen(PORT, () => {
    console.log("Server is running on port", PORT);
});
