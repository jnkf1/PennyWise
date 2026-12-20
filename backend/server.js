import "dotenv/config";

import express from "express";
import cors from "cors";
import users from "./routes/users.js";
import auth from "./routes/auth.js";
import transactions from "./routes/transactions.js";
import wallets from "./routes/wallets.js";
import goals from "./routes/goals.js";

import errorHandler from "./middleware/errorHandler.js";
import requireAuth from "./middleware/auth.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Allow the app to call this API when it runs in a web browser.
// A browser blocks a page from calling a different address (here the page is
// on port 8081 and the API on port 3000) unless the server says it is allowed.
// Phones and emulators do not have this rule, so they work without it.
app.use(cors());

// Parse JSON request bodies so routes can read what the app sends.
app.use(express.json());

// Print every request in the terminal, with the status code it was answered with.
// This shows whether a request from the app reached the server at all.
app.use((req, res, next) => {
    res.on("finish", () => {
        console.log(req.method, req.originalUrl, res.statusCode);
    });
    next();
});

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
