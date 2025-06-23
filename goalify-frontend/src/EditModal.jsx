import React, { useContext } from "react";
import { ThemeContext } from "./ThemeContext";

const EditModal = ({ isOpen, goal, onChange, onClose, onSave }) => {
  const { theme } = useContext(ThemeContext);

  if (!isOpen || !goal) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className={`
        p-6 rounded shadow-md w-full max-w-md space-y-4 transition-colors duration-300
        ${theme === 'light' ? 'bg-white text-gray-800' : 'bg-gray-800 text-gray-300'}
      `}>
        <h2 className="text-lg font-semibold">Edit Goal</h2>

        <label className="block text-sm font-medium">Title</label>
        <input
          type="text"
          name="title"
          value={goal.title}
          onChange={onChange}
          className={`w-full border px-3 py-2 rounded bg-transparent
            ${theme === 'light' ? 'border-gray-300 text-gray-900' : 'border-gray-600 text-gray-100'}`}
        />

        <label className="block text-sm font-medium">Description</label>
        <textarea
          name="description"
          value={goal.description}
          onChange={onChange}
          className={`w-full border px-3 py-2 rounded bg-transparent
            ${theme === 'light' ? 'border-gray-300 text-gray-900' : 'border-gray-600 text-gray-100'}`}
        />

        <label className="block text-sm font-medium">Due Date</label>
        <input
          type="date"
          name="dueDate"
          value={goal.dueDate?.slice(0, 10)}
          onChange={onChange}
          className={`w-full border px-3 py-2 rounded bg-transparent
            ${theme === 'light' ? 'border-gray-300 text-gray-900' : 'border-gray-600 text-gray-100'}`}
        />

        <div className="flex justify-end space-x-2">
          <button
            onClick={onClose}
            className={`text-sm rounded px-4 py-2 hover:bg-gray-700
              ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditModal;
