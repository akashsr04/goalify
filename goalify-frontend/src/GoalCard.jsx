import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import ConfirmModal from './ConfirmModal';
import { ThemeContext } from './ThemeContext';

export default function GoalCard({
  goal,
  onExpand,
  onEdit,
  onDelete,
  onStatusChange
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [completed, setCompleted] = useState(goal.completed);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(null);
  const { theme } = useContext(ThemeContext);

  useEffect(() => {
    setCompleted(goal.completed);
    if (goal.type === 'daily') {
      setProgress(goal.completed ? 100 : 0);
    } else {
      computeProgress();
    }
  }, [goal._id, goal.completed]);

  const computeProgress = async () => {
    try {
      const { data: children } = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/goals/children/${goal._id}`
      );
      if (children.length === 0) {
        setProgress(goal.completed ? 100 : 0);
        return;
      }
      const done = children.filter(c => c.completed).length;
      setProgress(Math.round((done / children.length) * 100));
    } catch (err) {
      console.error('Progress error', err);
    }
  };

  const handleToggle = async () => {
    setLoading(true);
    try {
      const { data } = await axios.patch(
        `${import.meta.env.VITE_API_URL}/api/goals/${goal._id}/complete`
      );
      setCompleted(data.goal.completed);
      if (onStatusChange) {
        onStatusChange(goal._id, data.goal.completed);
      }
      if (goal.type !== 'daily') {
        computeProgress();
      }
    } catch (err) {
      console.error('Toggle error', err);
      alert('Could not update completion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`p-4 rounded shadow space-y-2 transition-colors duration-300 
      ${theme === 'light' ? 'bg-white text-gray-800' : 'bg-gray-800 text-gray-300'}`}>

      {/* Title & Finish Button */}
      <div className="flex justify-between items-center">
        <h3
          className={`text-lg font-bold ${
            progress === 100
              ? theme === 'light'
                ? 'line-through text-gray-500'
                : 'line-through text-gray-100'
              : ''
          }`}
        >
          {goal.title}
        </h3>
        <button
          onClick={() => setShowConfirm(true)}
          disabled={loading}
          className={`px-4 py-2 rounded text-white cursor-pointer ${
            progress === 100
              ? theme==='light'? 'bg-green-600 hover:bg-green-700':'bg-sky-900 hover:bg-gray-'
              : theme==='light'? 'bg-blue-600 hover:bg-blue-700':'bg-violet-600 hover:bg-violet-900'
          }`}
        >
          {loading ? 'Updating...' : progress === 100 ? 'Finished' : 'Pending'}
        </button>
      </div>

      {/* Progress Bar */}
      {progress !== null && (
        <div className={`w-full h-2 rounded-full mt-2 ${theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'}`}>
          <div
            className={`h-2 rounded-full ${theme==='light'?'bg-green-500':'bg-violet-500'} transition-all duration-500`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Description & Due Date */}
      <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
        {goal.description}
      </p>
      <p className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
        Due: {
          goal.type === 'yearly'
            ? new Date(goal.dueDate).getFullYear()
            : goal.type === 'monthly'
              ? new Date(goal.dueDate).toLocaleDateString('en-US', { month: 'long' })
              : new Date(goal.dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
        }
      </p>

      {/* Actions */}
      <div className="flex justify-between">
        <button
          onClick={onExpand}
            className={`cursor-pointer m-px ${theme==='light'?'text-blue-500 hover:bg-gray-200':'text-fuchsia-500 hover:bg-gray-900'} rounded-2xl px-2 py-1 `}
        >
          Expand
        </button>
        <div className="space-x-2">
          <button
            onClick={() => onEdit(goal)}
            className="text-yellow-500 hover:underline"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(goal)}
            className="text-red-500 hover:underline"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={showConfirm}
        message={!completed
          ? `Have you finished "${goal.title}"?`
          : `Are you yet to finish this goal?`}
        onConfirm={() => {
          setShowConfirm(false);
          handleToggle();
        }}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
