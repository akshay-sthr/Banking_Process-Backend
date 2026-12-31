# Banking_Process-Backend
Banking system backend built with Node.js, Express and MongoDB, featuring JWT authentication, ledger-based balances, idempotent money transfers and email notifications.


# Banking System Backend

A REST API for core banking operations, built with Node.js, Express and MongoDB.

## Features
- User registration and login with JWT authentication
- Account creation and balance lookup
- Money transfers between accounts
- Ledger-based balances, calculated from debit and credit entries
- MongoDB transactions, so related records are saved together
- Idempotency keys to prevent duplicate payments
- Initial funding of accounts by a system user
- Email notifications for Registration and transactions

## Tech Stack
Node.js, Express.js, MongoDB, Mongoose, JWT, nodeMailer

## Getting Started
1. Clone the repository
2. Run `npm install`
3. Create a `.env` file with your database, JWT and email credentials
4. Run `npm run dev`
