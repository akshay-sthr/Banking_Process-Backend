// server.js :- start the server
require('dotenv').config();
const app = require('./src/app')
const ConnectToDB = require('./src/config/db')
const PORT = 4000


ConnectToDB();


app.listen(PORT, ()=>{
    console.log(`server is running on PORT:${PORT}`)
})