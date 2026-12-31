// app.js : - create server intances and config the server


const express = require('express');
const cookieparser = require('cookie-parser')

const app = express();

app.use(express.json());
app.use(cookieparser());

/**
 * - Routes
 */

const authRouter = require('./routes/auth.route')
const accountRouter = require('./routes/account.route')
const transactionRouter = require('./routes/transactions.route')

app.get("/", (req, res)=>{
    res.send("Welcome to Banking System API")
})


/**
 * - UseRoutes
 */
app.use("/api/auth", authRouter);
app.use("/api/account", accountRouter)
app.use("/api/transactions", transactionRouter)


module.exports = app;