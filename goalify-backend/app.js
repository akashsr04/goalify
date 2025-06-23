const express = require('express')
const mongoose = require('mongoose')
const userRoutes = require('./routes/userRoutes')
const goalRoutes = require('./routes/goalRoutes')
const cors = require("cors");

const app=express()

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

mongoose.connect('mongodb://localhost:27017/goalify')


app.use('/api/users',userRoutes)
app.use('/api',goalRoutes)
app.get('/',(req,res)=>{
    res.send('Welcome to Goalify')
})

const PORT = process.env.PORT || 3000
app.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`)
})


