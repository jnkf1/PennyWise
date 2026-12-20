import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import requireAuth from "../middleware/auth.js";
import prisma from "../lib/prismaClient.js";
import bcrypt from "bcryptjs";

const router = express.Router();

const createSchema = z.strictObject({
    name: z.string().trim().min(2, "Name needs at least 2 characters").max(100, "Keep the name under 100 characters"),
    email: z.email("Enter a valid email address").toLowerCase(),
    password: z.string().min(8, "Password needs at least 8 characters").max(80, "Keep the password under 80 characters")
})

// Register a new user
router.post("/", validate(createSchema), async (req, res) => {
    const { name, email, password } = req.body;

    // Never store the password itself, only its hash
    const passwordHash = await bcrypt.hash(password, 10);

    try {
        const user = await prisma.user.create({
            data: {
                name, email, passwordHash
            },
            select: { id: true, name: true, email: true }
        })

        res.status(201).json(user);
    } catch (error) {
        //P2002: the unique rule on email was broken, so this email is taken
        if (error.code === "P2002") {
            return res.status(409).json({
                error: "An account with this email already exists."
            });
        }
        throw error;
    }
})

// Delete the logged-in user's own account.
// Registering needs no token, but this does, so the auth middleware is added to this route only.
// There is no ID in the address: the account comes from the token, so nobody can delete someone else's.
// The user's wallets, goals and transactions go with it (onDelete: Cascade in the schema).
router.delete("/me", requireAuth, async (req, res) => {
    await prisma.user.delete({
        where: { id: req.user.id }
    });

    res.status(204).end();
})

export default router;
