import React, { useState, useMemo } from 'react';
import { Edit2, Trash2, Eye, Calendar, Tag, User, Filter, X, Save } from 'lucide-react';
import { updateExpense, deleteExpense, BACKEND_URL } from '../services/api';
import toast from 'react-hot-toast';

const CATEGORY_COLORS = {
  Food: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
  Travel: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Shopping: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  Utilities: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Entertainment: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Health: 'bg-red-500/10 text-red-400 border-red-500/20',
  Housing: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  Education: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
  Subscription: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  Others: 'bg-gray-500/10 text-gray-400 border-gray-500/20'
};

export default function ExpenseList({ expenses, onExpenseUpdated }) {
  const [filterCategory, setFilterCategory] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ shopName: '', amount: '', date: '', category: 'Food' });
  const [selectedImageUrl, setSelectedImageUrl] = useState(null); // Modal for full receipt image preview

  // 1. Filter Expenses
  const filteredExpenses = useMemo(() => {
    if (filterCategory === 'All') return expenses;
    return expenses.filter(exp => exp.category === filterCategory);
  }, [expenses, filterCategory]);

  // 2. Open Edit Form
  const handleEditClick = (expense) => {
    setEditingId(expense._id);
    setEditForm({
      shopName: expense.shopName,
      amount: expense.amount,
      date: new Date(expense.date).toISOString().split('T')[0],
      category: expense.category
    });
  };

  // 3. Save Edited Expense
  const handleSaveEdit = async (id) => {
    const toastId = toast.loading('Updating expense...');
    try {
      const response = await updateExpense(id, editForm);
      if (response.success) {
        toast.success('Expense updated successfully!', { id: toastId });
        setEditingId(null);
        onExpenseUpdated();
      } else {
        toast.error(response.message || 'Failed to update expense.', { id: toastId });
      }
    } catch (error) {
      console.error('Update expense error:', error);
      toast.error('Error updating expense.', { id: toastId });
    }
  };

  // 4. Delete Expense
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;

    const toastId = toast.loading('Deleting expense...');
    try {
      const response = await deleteExpense(id);
      if (response.success) {
        toast.success('Expense deleted successfully!', { id: toastId });
        onExpenseUpdated();
      } else {
        toast.error(response.message || 'Failed to delete expense.', { id: toastId });
      }
    } catch (error) {
      console.error('Delete expense error:', error);
      toast.error('Error deleting expense.', { id: toastId });
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters row */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass p-4 rounded-xl">
        <div className="flex items-center gap-2 text-white font-medium text-sm">
          <Filter size={16} className="text-purple-400" /> Filter by Category:
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Food', 'Travel', 'Shopping', 'Utilities', 'Entertainment', 'Health', 'Housing', 'Education', 'Subscription', 'Others'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition duration-300 ${
                filterCategory === cat
                  ? 'bg-gradient-purple-blue text-white border-transparent shadow-lg shadow-purple-500/10'
                  : 'bg-gray-900/40 text-gray-400 border-gray-800 hover:text-white hover:border-gray-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Expense List Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredExpenses.length > 0 ? (
          filteredExpenses.map((expense) => {
            const isEditing = editingId === expense._id;
            
            return (
              <div key={expense._id} className="glass-interactive p-5 rounded-2xl flex flex-col justify-between border border-white/5 relative overflow-hidden">
                {/* Header info */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    {isEditing ? (
                      <select
                        value={editForm.category}
                        onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                        className="bg-gray-900 border border-gray-800 rounded px-2 py-1 text-xs text-white"
                      >
                        <option value="Food">Food</option>
                        <option value="Travel">Travel</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Utilities">Utilities</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="Health">Health</option>
                        <option value="Housing">Housing</option>
                        <option value="Education">Education</option>
                        <option value="Subscription">Subscription</option>
                        <option value="Others">Others</option>
                      </select>
                    ) : (
                      <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded border ${CATEGORY_COLORS[expense.category]}`}>
                        {expense.category}
                      </span>
                    )}

                    {/* View Invoice Image link */}
                    {expense.imageUrl && !isEditing && (
                      <button 
                        onClick={() => setSelectedImageUrl(expense.imageUrl)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-purple-400 hover:text-purple-300 transition duration-200"
                      >
                        <Eye size={12} /> View Bill
                      </button>
                    )}
                  </div>

                  {/* Main expense details */}
                  <div className="space-y-3">
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editForm.shopName}
                          onChange={(e) => setEditForm({ ...editForm, shopName: e.target.value })}
                          className="w-full bg-gray-900 border border-gray-800 rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-purple-500"
                          placeholder="Shop Name"
                        />
                        <input
                          type="number"
                          value={editForm.amount}
                          onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                          className="w-full bg-gray-900 border border-gray-800 rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-purple-500"
                          placeholder="Amount"
                        />
                        <input
                          type="date"
                          value={editForm.date}
                          onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                          className="w-full bg-gray-900 border border-gray-800 rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    ) : (
                      <>
                        <h4 className="text-lg font-bold text-white leading-tight truncate">{expense.shopName}</h4>
                        <div className="text-2xl font-extrabold text-glow text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
                          {expense.amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Footer and CRUD actions */}
                <div className="mt-6 pt-4 border-t border-gray-800 flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Calendar size={13} className="text-gray-400" />
                    {new Date(expense.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => handleSaveEdit(expense._id)}
                          className="p-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg hover:bg-emerald-500/30 transition duration-200"
                          title="Save Changes"
                        >
                          <Save size={14} />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-1.5 bg-gray-800 text-gray-400 rounded-lg hover:bg-gray-700 transition duration-200"
                          title="Cancel"
                        >
                          <X size={14} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEditClick(expense)}
                          className="p-1.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-lg hover:bg-purple-500/20 transition duration-200"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(expense._id)}
                          className="p-1.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition duration-200"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-16 text-center text-gray-500 text-sm glass rounded-2xl">
            No expenses found. Start by adding one or uploading a receipt!
          </div>
        )}
      </div>

      {/* Full Image Receipt View Modal */}
      {selectedImageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative max-w-2xl w-full glass p-4 rounded-2xl border border-white/10 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-4">
              <span className="text-white font-bold text-sm">Receipt Image Preview</span>
              <button 
                onClick={() => setSelectedImageUrl(null)}
                className="p-1.5 bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white rounded-lg transition duration-200"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-hidden flex items-center justify-center bg-black/40 rounded-xl border border-gray-800">
              <img 
                src={`${BACKEND_URL}${selectedImageUrl}`} 
                alt="Full receipt bill" 
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
