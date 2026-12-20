import "dotenv/config";

import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON request bodies so routes can read what the app sends.
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "PennyWise API is running!"
    })
})

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.listen(PORT, () => {
    console.log("Server is running on port", PORT);
});
