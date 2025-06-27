const express = require('express')
const router = express.Router()
const userController = require('../controller/userController')

router.post('/users/register',userController.registerUser)
router.post('/users/verify',userController.verifyUser)
router.post('/users/login',userController.loginUser)

module.exports = router