const mongoose = require('mongoose');

function ConnectToDB() {
    mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log("connected to Database");
    })
    .catch(err =>{
        console.log("error connecting to db")
        process.exit(1)
    })
}

module.exports = ConnectToDB;