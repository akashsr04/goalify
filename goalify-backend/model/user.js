const mongoose = require("mongoose")
const { Schema } = require("mongoose")
//Connection

const connectDB = async() =>{
    try{
        await mongoose.connect("mongodb://localhost:27017/sitedata",{
        //useNewUrlParser:true,
        //useUnifiedTopology:true
        })
        console.log('Database connected successfully')
    }
    catch(err){
        console.log('Database connection failed')
        console.log(err)
        process.exit(1)
    }
}
const userSchema = new Schema({
    username : String,
    email : { type : String , required:true},
    password : String
})
const goalSchema = new Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    title: { type: String, required: true },
    description: String,
    completed: { type: Boolean, default: false },
    dueDate: Date,
    type: { 
        type: String, 
        enum: ['daily', 'weekly', 'monthly', 'yearly'], 
        required: true 
    },
    parentGoal: { type: mongoose.Schema.Types.ObjectId, ref: 'Goal', default: null },
    createdAt: { type: Date, default: Date.now }
})
const goal = mongoose.model('goal',goalSchema)
const user = mongoose.model('user',userSchema)

module.exports = {user,goal}
