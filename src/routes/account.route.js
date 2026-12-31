const express = require('express');
const { authMiddleware } = require('../middleware/auth.middleware')
const accountController = require('../controllers/account.controller')

const accountRouter = express.Router();

/**
 * - POST /api/account
 * - Create a new account
 * - Protected Route
 */
accountRouter.post("/", authMiddleware, accountController.createAccountController);


/**
 * - GET /api/account
 * - fetch all accounts of loggin user
 * - Protected Route
 */

accountRouter.get("/", authMiddleware, accountController.getUserAccountsController)


/**
 * - GET /api/accounts/balance/:accountId
 * - Protected Route
 */

accountRouter.get("/balance/:accountId", authMiddleware, accountController.getAccountBalanceController)


module.exports = accountRouter;