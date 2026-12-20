import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import prisma from "../lib/prismaClient.js";

const router = express.Router();

// Every route here runs after the auth middleware, so req.user is the logged-in user.

const createSchema = z.strictObject({
    title: z.string("Enter a name for the goal").trim().min(1, "Enter a name for the goal").max(100, "Keep the name under 100 characters"),
    target: z.number("Enter the target as a number").positive("Enter a target above 0")
})

// Same fields as createSchema, but all optional: PATCH changes only what is sent
const updateSchema = z.strictObject({
    title: z.string("Enter a name for the goal").trim().min(1, "Enter a name for the goal").max(100, "Keep the name under 100 characters").optional(),
    target: z.number("Enter the target as a number").positive("Enter a target above 0").optional()
}).refine((data) => {
    return Object.keys(data).length > 0;
}, { message: "Send at least one field to update" });

// Get all of the logged-in user's goals, oldest first
router.get("/", async (req, res) => {
    const goals = await prisma.goal.findMany({
        where: { userId: req.user.id },
        orderBy: { id: "asc" }
    });
    res.json(goals);
})

// Get one goal
router.get("/:id", async (req, res) => {

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid goal ID."
        });
    }

    // userId is part of the search, so another user's
    // goal is simply "not found" for this user.
    const goal = await prisma.goal.findUnique({
        where: { id: id, userId: req.user.id }
    });

    if (!goal) {
        return res.status(404).json({
            error: "Goal not found"
        });
    }

    res.json(goal);
})

// Create a goal
router.post("/", validate(createSchema), async (req, res) => {

    const goal = await prisma.goal.create({
        data: {
            title: req.body.title,
            target: req.body.target,
            // The owner always comes from the token, never from the request body
            userId: req.user.id
        }
    })

    res.status(201).json(goal);
});

// Update a goal
router.patch("/:id", validate(updateSchema), async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid goal ID."
        });
    }

    try {
        const goal = await prisma.goal.update({
            where: { id: id, userId: req.user.id },
            data: req.body
        });

        res.json(goal);
    } catch (error) {
        //P2025: Prisma found no goal with this ID for this user
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Goal not found"
            });
        }
        throw error;
    }
});

// Delete a goal. Its transactions are kept: the database
// sets their goalId to null (onDelete: SetNull in the schema).
router.delete("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid goal ID."
        });
    }

    try {
        await prisma.goal.delete({
            where: { id: id, userId: req.user.id }
        });

        res.status(204).end();
    } catch (error) {
        //P2025: Prisma found no goal with this ID for this user
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Goal not found"
            });
        }
        throw error;
    }
})

export default router;
