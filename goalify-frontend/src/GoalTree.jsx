import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import GoalCard from './GoalCard';
import { AnimatePresence, motion } from 'framer-motion';
import ConfirmModal from './ConfirmModal';
import EditModal from './EditModal';
import { ThemeContext } from './ThemeContext';

const GoalTree = ({ goal = null, user, onBack , goalPath = []}) => {
  
  const { theme } = useContext(ThemeContext);
  const [editGoal, setEditGoal] = useState(null);
  const [goalToDelete, setGoalToDelete] = useState(null);
  const [childGoals, setChildGoals] = useState([]);
  const [expandedChild, setExpandedChild] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: ''
  });

  const nextGoalType = {
    yearly: 'monthly',
    monthly: 'weekly',
    weekly: 'daily'
  };

  const currentType = goal ? nextGoalType[goal.type] : 'yearly';
  
  useEffect(() => {
    if (!goal) {
      const savedPath = JSON.parse(localStorage.getItem("goalPath")) || [];
      if (savedPath.length > 0) {
        setExpandedChild(savedPath[0]);
      }
    }
  }, []);
  

  useEffect(() => {
    async function fetchGoals() {
      if (!user?.id) return;
      try {
        const params = goal
          ? {
              parentGoal: goal._id,
              userId: goal.userId,
              type: currentType
            }
          : {
              parentGoal: null,
              userId: user.id,
              type: 'yearly'
            };

        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/goals`, { params });
        setChildGoals(res.data);
      } catch (err) {
        console.error('Error fetching goals:', err);
      }
    }

    fetchGoals();
  }, [goal, user]);

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddChildGoal = async (e) => {
    e.preventDefault();

    if (goal && new Date(formData.dueDate) >= new Date(goal.dueDate)) {
      alert("Child goal must be due before its parent goal.");
      return;
    }

    try {
      const newGoal = {
        userId: goal ? goal.userId : user.id,
        title: formData.title,
        description: formData.description,
        dueDate: formData.dueDate,
        type: currentType,
        parentGoal: goal ? goal._id : null
      };

      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/goals`, newGoal);
      setChildGoals(prev => [...prev, res.data.goal]);
      setFormData({ title: '', description: '', dueDate: '' });
      setShowForm(false);
    } catch (err) {
      console.error('Failed to add goal:', err);
    }
  };

  const handleEditChildGoal = (goalToEdit) => {
    setEditGoal({ ...goalToEdit });
  };

  const handleEditChange = (e) => {
    setEditGoal(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSaveEdit = async () => {
    if (!editGoal.title || !editGoal.dueDate) return;

    if (goal && new Date(editGoal.dueDate) >= new Date(goal.dueDate)) {
      alert("Child goal must be due before its parent goal.");
      return;
    }

    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/goals/${editGoal._id}`, editGoal);
      setChildGoals(prev =>
        prev.map(g => g._id === editGoal._id ? editGoal : g)
      );
      setEditGoal(null);
    } catch (err) {
      console.error("Update failed", err);
      alert("Update failed.");
    }
  };

  const handleDeleteGoal = async (goalId) => {
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/goals/${goalId}`);
      setChildGoals(prev => prev.filter(g => g._id !== goalId));
    } catch (err) {
      console.error("Failed to delete goal", err);
      alert("Could not delete.");
    }
  };

  const handleExpand = (child) => {
    if (!child || child.type === 'daily') return;
    const newPath = [...goalPath, child];
    localStorage.setItem("goalPath", JSON.stringify(newPath));
    setExpandedChild(child);
  };
  
  // Add this block just before your return statement
if (!goal) {
  const savedPath = JSON.parse(localStorage.getItem("goalPath")) || [];

  if (savedPath.length > 0) {
    // Reduce the path into nested GoalTree components
    const nested = savedPath.reduce(
      (child, currentGoal, index) => (
        <GoalTree
          key={currentGoal._id}
          goal={currentGoal}
          user={user}
          goalPath={savedPath.slice(0, index + 1)}
          onBack={() => {
            const newPath = savedPath.slice(0, index);
            localStorage.setItem("goalPath", JSON.stringify(newPath));
            window.location.reload(); // Forces re-render after popping
          }}
        >
          {child}
        </GoalTree>
      ),
      null
    );

    return nested;
  }
}

  return (
    <motion.div
      key={goal ? goal._id : 'root'}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`p-4 rounded shadow space-y-4 transition-colors duration-300
        ${theme === 'light' ? 'bg-white text-gray-800' : 'bg-gray-900 text-gray-300'}`}
    >
      {goal && (
        <button
          onClick={() => {
            const existingPath = JSON.parse(localStorage.getItem("goalPath")) || [];
            localStorage.setItem("goalPath", JSON.stringify(existingPath.slice(1)));
            onBack && onBack();
          }}
          className={`mb-4 text-sm m-px ${theme==='light'?'text-blue-500':'text-fuchsia-500'} ${theme==='light' ? `hover:bg-gray-200`:`hover:bg-gray-800`} rounded-2xl p-1.5`}
        >
          ← {goal.type.toUpperCase()} GOAL :{' '}
          <span className={`${theme==='light'?'text-black':'text-white'}`}>{goal.title}</span>
        </button>
      )}

      {!expandedChild && (
        <>
          {goal && (
            <div className="mb-6 text-lg font-semibold">
              {goal.type.toUpperCase()} GOAL: {goal.title}
            </div>
          )}

          <div className="text-md font-semibold mb-2">
            {currentType.toUpperCase()} GOALS
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className={`mb-4 text-white px-4 py-2 rounded ${theme==='light'?'bg-blue-600 hover:bg-blue-700':'bg-violet-600 hover:bg-violet-900'} transition`}
          >
            {showForm ? "Cancel" : `Add ${currentType} Goal`}
          </button>

          {showForm && (
            <form
              onSubmit={handleAddChildGoal}
              className={`mb-6 border rounded p-4 space-y-4
                ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-gray-700 border-gray-600'}`}
            >
              <div>
                <label className="block mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  className="w-full border px-3 py-2 rounded"
                  required
                />
              </div>
              <div>
                <label className="block mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  className="w-full border px-3 py-2 rounded"
                />
              </div>
              <div>
                <label className="block mb-1">Due Date</label>
                <input
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleFormChange}
                  className="w-full border px-3 py-2 rounded"
                  required
                  max={goal?.dueDate?.slice(0, 10)}
                />
              </div>
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
              >
                Create Goal
              </button>
            </form>
          )}

          <AnimatePresence>
            <motion.div
              key="child-goals"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid gap-4"
            >
              {childGoals.map(child => (
                <GoalCard
                  key={child._id}
                  goal={child}
                  onExpand={() => {
                    if(child.type!='daily')
                      handleExpand(child)}
                    }
                  onEdit={handleEditChildGoal}
                  onDelete={(g) => setGoalToDelete(g)}
                  onStatusChange={(goalId, status) => {
                    setChildGoals(prev =>
                      prev.map(g =>
                        g._id === goalId ? { ...g, completed: status } : g
                      )
                    );
                  }}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </>
      )}

      {expandedChild && (
        <GoalTree
          goal={expandedChild}
          user={user}
          onBack={() => {
            const newPath = goalPath.slice(0, -1);
            localStorage.setItem("goalPath", JSON.stringify(newPath));
            setExpandedChild(null);
          }}
          goalPath={[...goalPath]}
        />
      )}

      <ConfirmModal
        isOpen={!!goalToDelete}
        message="Are you sure you want to delete this goal?"
        onConfirm={() => {
          handleDeleteGoal(goalToDelete._id);
          setGoalToDelete(null);
        }}
        onCancel={() => setGoalToDelete(null)}
      />

      <EditModal
        isOpen={!!editGoal}
        goal={editGoal}
        onChange={handleEditChange}
        onClose={() => setEditGoal(null)}
        onSave={handleSaveEdit}
        maxDate={goal?.dueDate?.slice(0, 10)}
      />
    </motion.div>
  );
};

export default GoalTree;
