import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import prisma from "../lib/prismaClient.js";

const router = express.Router();

// Every route here runs after the auth middleware, so req.user is the logged-in user.

const createSchema = z.strictObject({
    title: z.string("Enter a name for the wallet").trim().min(1, "Enter a name for the wallet").max(30, "Keep the name under 30 characters"),
    type: z.enum(["cash", "card", "bank"], "Type must be cash, card or bank"),
    currency: z.enum(["USD", "EUR", "LBP"], "Currency must be USD, EUR or LBP")
})

// Same fields as createSchema, but all optional: PATCH changes only what is sent
const updateSchema = z.strictObject({
    title: z.string("Enter a name for the wallet").trim().min(1, "Enter a name for the wallet").max(30, "Keep the name under 30 characters").optional(),
    type: z.enum(["cash", "card", "bank"], "Type must be cash, card or bank").optional(),
    currency: z.enum(["USD", "EUR", "LBP"], "Currency must be USD, EUR or LBP").optional()
}).refine((data) => {
    return Object.keys(data).length > 0;
}, { message: "Send at least one field to update" });

// Get all of the logged-in user's wallets, oldest first
router.get("/", async (req, res) => {
    const wallets = await prisma.wallet.findMany({
        where: { userId: req.user.id },
        orderBy: { id: "asc" }
    });
    res.json(wallets);
})

// Get one wallet
router.get("/:id", async (req, res) => {

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid wallet ID."
        });
    }

    // userId is part of the search, so another user's
    // wallet is simply "not found" for this user.
    const wallet = await prisma.wallet.findUnique({
        where: { id: id, userId: req.user.id }
    });

    if (!wallet) {
        return res.status(404).json({
            error: "Wallet not found"
        });
    }

    res.json(wallet);
})

// Create a wallet
router.post("/", validate(createSchema), async (req, res) => {

    const wallet = await prisma.wallet.create({
        data: {
            title: req.body.title,
            type: req.body.type,
            currency: req.body.currency,
            // The owner always comes from the token, never from the request body
            userId: req.user.id
        }
    })

    res.status(201).json(wallet);
});

// Update a wallet
router.patch("/:id", validate(updateSchema), async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid wallet ID."
        });
    }

    try {
        const wallet = await prisma.wallet.update({
            where: { id: id, userId: req.user.id },
            data: req.body
        });

        res.json(wallet);
    } catch (error) {
        //P2025: Prisma found no wallet with this ID for this user
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Wallet not found"
            });
        }
        throw error;
    }
});

// Delete a wallet. Its transactions are kept: the database
// sets their walletId to null (onDelete: SetNull in the schema).
router.delete("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid wallet ID."
        });
    }

    try {
        await prisma.wallet.delete({
            where: { id: id, userId: req.user.id }
        });

        res.status(204).end();
    } catch (error) {
        //P2025: Prisma found no wallet with this ID for this user
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Wallet not found"
            });
        }
        throw error;
    }
})

export default router;
