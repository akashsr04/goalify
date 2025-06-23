const {goal, user} = require('../model/user')

const createGoal = async (req, res) => {
    try {
        const { userId, title, description, dueDate, type, parentGoal } = req.body;

        const userExists = await user.findById(userId);
        if (!userExists) {
            return res.status(400).json({ message: 'User not found' });
        }
        if (!dueDate) {
            return res.status(400).json({ message: 'Due date is required' });
        }

        const goalDueDate = new Date(dueDate);
        if (type === 'yearly') {
            if (parentGoal) {
                return res.status(400).json({ message: 'Yearly goals must not have a parentGoal' });
            }
        } else {
            if (!parentGoal) {
                return res.status(400).json({ message: `${type} goals must have a parentGoal` });
            }

            const parent = await goal.findById(parentGoal);
            if (!parent) {
                return res.status(400).json({ message: 'Parent goal not found' });
            }

            const expectedParentType = {
                monthly: 'yearly',
                weekly: 'monthly',
                daily: 'weekly'
            };

            if (parent.type !== expectedParentType[type]) {
                return res.status(400).json({ message: `${type} goal must have a ${expectedParentType[type]} parent` });
            }
            if (new Date(parent.dueDate) < goalDueDate) {
                return res.status(400).json({
                    message: `${type} goal's dueDate cannot be after its parent ${parent.type} goal's dueDate`
                });
            }
        }

        const newGoal = new goal({
            userId,
            title,
            description,
            dueDate: goalDueDate,
            type,
            parentGoal: parentGoal || null
        });

        await newGoal.save();
        return res.status(201).json({ message: 'Goal created successfully', goal: newGoal });

    } catch (err) {
        console.error('Error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
};
const deleteGoal = async (req, res) => {
    try {
      //console.log(`Goal id : ${id}`)
      const { id } = req.params;
  
      const goalToDelete = await goal.findById(id);
      if (!goalToDelete) {
        return res.status(404).json({ message: 'Goal not found' });
      }
  
      // Recursive delete
      const deleteRecursively = async (goalId) => {
        const children = await goal.find({ parentGoal: goalId });
        for (const child of children) {
          await deleteRecursively(child._id);
        }
        await goal.findByIdAndDelete(goalId);
      };
  
      await deleteRecursively(id);
  
      res.status(200).json({ message: 'Goal and its subgoals deleted successfully' });
    } catch (err) {
      console.error('Error deleting goal:', err);
      res.status(500).json({ error: 'Server error' });
    }
  };
  
const updateGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, dueDate } = req.body;

    const goalToUpdate = await goal.findById(id);
    if (!goalToUpdate) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    const newDueDate = new Date(dueDate);

    // 1. Check if the new dueDate is BEFORE parent's dueDate (if exists)
    if (goalToUpdate.parentGoal) {
      const parent = await goal.findById(goalToUpdate.parentGoal);      if (parent && newDueDate > new Date(parent.dueDate)) {
        return res.status(400).json({
          message: `This goal's dueDate cannot be after its parent (${parent.type}) goal's dueDate`
        });
      }
    }

    // Check if the new dueDate is after all children's dueDates
    const children = await goal.find({ parentGoal: goalToUpdate._id });
    for (const child of children) {
      if (newDueDate < new Date(child.dueDate)) {
        return res.status(400).json({
          message: `This goal's dueDate cannot be before its child (${child.type}) goal's dueDate`
        });
      }
    }

    // Update fields
    goalToUpdate.title = title;
    goalToUpdate.description = description;
    goalToUpdate.dueDate = newDueDate;

    await goalToUpdate.save();

    res.status(200).json({ message: 'Goal updated successfully', goal: goalToUpdate });
  } catch (err) {
    console.error('Error updating goal:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Recursively marks this goal and all children to newStatus
const toggleGoalAndSubgoals = async (goalId, newStatus) => {
  await goal.findByIdAndUpdate(goalId, { completed: newStatus });

  const children = await goal.find({ parentGoal: goalId });
  for (const child of children) {
    await toggleGoalAndSubgoals(child._id, newStatus);
  }
};

// Recursively update parent goals if all their children are completed
const updateParentStatusIfNeeded = async (goalId, newStatus) => {
  const goalDoc = await goal.findById(goalId);
  if (!goalDoc || !goalDoc.parentGoal) return;

  const parent = await goal.findById(goalDoc.parentGoal);
  if (!parent) return;

  const siblings = await goal.find({ parentGoal: parent._id });
  const allSiblingsCompleted = siblings.every((g) => g.completed === newStatus);

  if (allSiblingsCompleted) {
    await goal.findByIdAndUpdate(parent._id, { completed: newStatus });
    await updateParentStatusIfNeeded(parent._id, newStatus); // ⬆️ Recurse up the tree
  }
};

// PATCH /api/goals/:id/complete
const toggleGoalCompletion = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await goal.findById(id);
    if (!existing) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    const newStatus = !existing.completed;

    // ✅ Step 1: Update goal and all children
    await toggleGoalAndSubgoals(id, newStatus);

    // ✅ Step 2: If marking complete, go up and check parents
    await updateParentStatusIfNeeded(id, newStatus);

    const updatedGoal = await goal.findById(id);
    return res.status(200).json({ message: 'Goal and subgoals toggled', goal: updatedGoal });
  } catch (err) {
    console.error('Error toggling goal:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};


const getGoal = async (req, res) => {
  try {
    const { userId, type, parentGoal } = req.query;

    // Build the query object
    const query = {};

    if (parentGoal) {
      query.parentGoal = parentGoal;
    } else if (userId) {
      const userExists = await user.findById(userId);
      if (!userExists) {
        return res.status(400).json({ message: 'User Not Found' });
      }
      query.userId = userId;
      if (type) query.type = type;
    } else {
      return res.status(400).json({ message: 'userId or parentGoal is required' });
    }

    const goals = await goal.find(query).sort({ dueDate: 1 });
    return res.status(200).json(goals);
  } catch (err) {
    console.error('Error fetching goals: ', err);
    res.status(500).json({ error: 'Server error' });
  }
};
const getChildren = async(req,res)=>{
  try{
    const {id} = req.params;
    const children = await goal.find({parentGoal:id});
    res.json(children);

  }
  catch(error){
    res.status(500).json({error:message})
  }
}

module.exports = { getChildren,createGoal,getGoal,deleteGoal,updateGoal,toggleGoalCompletion }