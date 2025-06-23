const express = require('express')
const router = express.Router()
const {getChildren,createGoal, getGoal, updateGoal, deleteGoal,toggleGoalCompletion} = require('../controller/goalController')

router.post('/goals',createGoal)
router.get('/goals',getGoal)
router.delete('/goals/:id', deleteGoal);
router.put('/goals/:id', updateGoal);
router.patch('/goals/:id/complete',toggleGoalCompletion);
router.get('/goals/children/:id',getChildren)

module.exports = router