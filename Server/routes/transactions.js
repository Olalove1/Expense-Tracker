const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");
const protect = require("../middleware/authMiddleware");

// All routes below require a valid login
router.use(protect);

// ------------------------
// GET all transactions (only this user's)
// ------------------------

router.get("/", async (req, res) => {

    try {

        const transactions = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 });

        res.json(transactions);

    } catch (error) {

        res.status(500).json({ message: error.message });

    }

});

// ------------------------
// POST create transaction
// ------------------------

router.post("/", async (req, res) => {

    try {

        const { title, amount, type, date } = req.body;

        if (!title || !amount || !type || !date) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const transaction = new Transaction({
            user: req.user._id,
            title,
            amount,
            type,
            date
        });

        const saved = await transaction.save();

        res.status(201).json(saved);

    } catch (error) {

        res.status(500).json({ message: error.message });

    }

});

// ------------------------
// DELETE a transaction (only if it belongs to this user)
// ------------------------

router.delete("/:id", async (req, res) => {

    try {

        const transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        if (transaction.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to delete this transaction" });
        }

        await transaction.deleteOne();

        res.json({ message: "Transaction deleted" });

    } catch (error) {

        res.status(500).json({ message: error.message });

    }

});

module.exports = router;