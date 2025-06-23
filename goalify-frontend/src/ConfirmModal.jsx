import React, { useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeContext } from './ThemeContext';

const ConfirmModal = ({ isOpen, onConfirm, onCancel, message }) => {
  const { theme } = useContext(ThemeContext);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.8 }}
            className={`p-6 rounded shadow-lg text-center space-y-4 w-80 transition-colors duration-300
              ${theme === 'light' ? 'bg-white text-gray-800' : 'bg-gray-800 text-gray-200'}
            `}
          >
            <p className="text-lg font-medium">{message}</p>

            <div className="flex justify-center space-x-4">
              <button
                onClick={onConfirm}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
              >
                Yes
              </button>
              <button
                onClick={onCancel}
                className={`px-4 py-2 rounded transition
                  ${theme === 'light'
                    ? 'bg-gray-300 text-gray-800 hover:bg-gray-400'
                    : 'bg-gray-700 text-gray-200 hover:bg-gray-600'}
                `}
              >
                No
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
