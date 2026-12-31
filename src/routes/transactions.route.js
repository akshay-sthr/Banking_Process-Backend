const express = require('express');
const transactionsController = require('../controllers/transactions.controller');
const { authMiddleware, authSystemMiddleware }  = require('../middleware/auth.middleware');

const transactionRouter = express.Router();

/**
 * - POST /api/transactions
 * - Protected Route
 */
transactionRouter.post("/", authMiddleware, transactionsController.createTransactions);

/**
 * - GET /api/transactions
 * - Protected Route
 */
transactionRouter.get("/", authMiddleware, transactionsController.getAllTransactions)


/**
 * - POST /api/transactions/system/initial-funds
 * - Create a initial funds transaction from system user
 * - Protected Route 
 */

transactionRouter.post("/system/initial-funds", authSystemMiddleware, transactionsController.createInitialFundsTransactions)

module.exports = transactionRouter