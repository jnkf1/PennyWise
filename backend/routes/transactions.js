import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import prisma from "../lib/prismaClient.js";

const router = express.Router();

const createSchema = z.strictObject({
    type: z.enum(["income", "expense", "savings", "withdrawal"], "Type must be income, expense, savings or withdrawal"),
    title: z.string("Enter a title").trim().min(1, "Enter a title").max(100, "Keep the title under 100 characters"),
    amount: z.number("Enter the amount as a number").positive("Enter an amount above 0"),
    currency: z.enum(["USD", "EUR", "LBP"], "Currency must be USD, EUR or LBP"),
    notes: z.string().trim().max(200, "Keep the note under 200 characters").optional(),
    walletId: z.number().int().positive().nullable().optional(),
    goalId: z.number().int().positive().nullable().optional()
})

// Same fields as createSchema, but all optional: PATCH changes only what is sent
const updateSchema = z.strictObject({
    type: z.enum(["income", "expense", "savings", "withdrawal"], "Type must be income, expense, savings or withdrawal").optional(),
    title: z.string("Enter a title").trim().min(1, "Enter a title").max(100, "Keep the title under 100 characters").optional(),
    amount: z.number("Enter the amount as a number").positive("Enter an amount above 0").optional(),
    currency: z.enum(["USD", "EUR", "LBP"], "Currency must be USD, EUR or LBP").optional(),
    notes: z.string().trim().max(200, "Keep the note under 200 characters").optional(),
    walletId: z.number().int().positive().nullable().optional(),
    goalId: z.number().int().positive().nullable().optional()
}).refine((data) => {
    return Object.keys(data).length > 0;
}, { message: "Send at least one field to update" });

// A transaction may only point at a wallet and a goal that belong to the same user.
// Returns an error message, or null when everything is fine.
async function checkWalletAndGoal(userId, walletId, goalId) {
    if (walletId) {
        const wallet = await prisma.wallet.findUnique({
            where: { id: walletId, userId: userId }
        });
        if (!wallet) {
            return "Wallet not found";
        }
    }

    if (goalId) {
        const goal = await prisma.goal.findUnique({
            where: { id: goalId, userId: userId }
        });
        if (!goal) {
            return "Goal not found";
        }
    }

    return null;
}

// Every route here runs after the auth middleware, so req.user is the logged-in user.

// Get all of the logged-in user's transactions, newest first
router.get("/", async (req, res) => {
    const transactions = await prisma.transaction.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: "desc" }
    });
    res.json(transactions);
})

// Get one transaction
router.get("/:id", async (req, res) => {

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid transaction ID."
        });
    }

    // userId is part of the search, so another user's
    // transaction is simply "not found" for this user.
    const transaction = await prisma.transaction.findUnique({
        where: { id: id, userId: req.user.id }
    });

    if (!transaction) {
        return res.status(404).json({
            error: "Transaction not found"
        });
    }

    res.json(transaction);
})

// Create a transaction
router.post("/", validate(createSchema), async (req, res) => {

    const problem = await checkWalletAndGoal(req.user.id, req.body.walletId, req.body.goalId);
    if (problem) {
        return res.status(400).json({ error: problem });
    }

    const transaction = await prisma.transaction.create({
        data: {
            type: req.body.type,
            title: req.body.title,
            amount: req.body.amount,
            currency: req.body.currency,
            notes: req.body.notes,
            walletId: req.body.walletId,
            goalId: req.body.goalId,
            // The owner always comes from the token, never from the request body
            userId: req.user.id
        }
    })

    res.status(201).json(transaction);
});

// Update a transaction
router.patch("/:id", validate(updateSchema), async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid transaction ID."
        });
    }

    const problem = await checkWalletAndGoal(req.user.id, req.body.walletId, req.body.goalId);
    if (problem) {
        return res.status(400).json({ error: problem });
    }

    try {
        // userId is part of the search, so a user can only update their own transaction
        const transaction = await prisma.transaction.update({
            where: { id: id, userId: req.user.id },
            data: req.body
        });

        res.json(transaction);
    } catch (error) {
        //P2025: Prisma found no transaction with this ID for this user
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Transaction not found"
            });
        }
        throw error;
    }
});

// Delete all of the logged-in user's transactions
router.delete("/", async (req, res) => {
    // The where is what keeps every other user's transactions safe
    await prisma.transaction.deleteMany({
        where: { userId: req.user.id }
    });

    res.status(204).end();
})

// Delete a transaction
router.delete("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid transaction ID."
        });
    }

    try {
        await prisma.transaction.delete({
            where: { id: id, userId: req.user.id }
        });

        res.status(204).end();
    } catch (error) {
        //P2025: Prisma found no transaction with this ID for this user
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Transaction not found"
            });
        }
        throw error;
    }
})

export default router;
