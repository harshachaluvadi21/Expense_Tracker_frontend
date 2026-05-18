import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { getExpenses, getAIInsights } from './services/api';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import { LayoutDashboard, Receipt, FileText, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [expenses, setExpenses] = useState([]);
  const [insights, setInsights] = useState("AI is parsing and studying your bills. Tap 'Refresh Insights' to review financial guidelines!");
  const [loading, setLoading] = useState(true);
  const [insightsLoading, setInsightsLoading] = useState(false);

  // Fetch all expenses from backend
  const fetchExpenses = async () => {
    try {
      const response = await getExpenses();
      if (response.success) {
        setExpenses(response.data);
      }
    } catch (error) {
      console.error('Failed to load expenses:', error);
      toast.error('Unable to fetch expenses. Please make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch AI Insights from Gemini
  const fetchInsights = async () => {
    setInsightsLoading(true);
    try {
      const response = await getAIInsights();
      if (response.success) {
        setInsights(response.insights);
      }
    } catch (error) {
      console.error('Failed to load AI insights:', error);
      setInsights('Failed to generate insights. Check if the backend GEMINI_API_KEY environment variable is configured.');
    } finally {
      setInsightsLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // Automatically fetch insights on load when expenses are loaded
  useEffect(() => {
    if (expenses.length > 0 && insights.includes("AI is parsing and studying")) {
      fetchInsights();
    }
  }, [expenses]);

  const handleExpenseAddedOrUpdated = () => {
    fetchExpenses();
    fetchInsights(); // Dynamically update insights when CRUD operations happen
  };

  return (
    <div className="min-h-screen pb-12">
      {/* React Hot Toast Wrapper */}
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: '#11121c',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '12px',
          }
        }} 
      />

      {/* Premium Animated Header */}
      <header className="border-b border-white/5 py-6 mb-8 relative overflow-hidden bg-black/20 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-purple-blue rounded-xl shadow-lg shadow-purple-500/20 text-white">
              <Sparkles size={24} className="animate-spin-slow" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-wide text-glow bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400 m-0">
                Expense AI
              </h1>
              <p className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider mt-0.5">MERN AI-Powered Financial Suite</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex bg-gray-950/60 p-1.5 rounded-xl border border-gray-900">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition duration-300 ${
                activeTab === 'dashboard'
                  ? 'bg-gradient-purple-blue text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <LayoutDashboard size={14} /> Dashboard
            </button>
            <button
              onClick={() => setActiveTab('add')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition duration-300 ${
                activeTab === 'add'
                  ? 'bg-gradient-purple-blue text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Receipt size={14} /> OCR Uploader
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition duration-300 ${
                activeTab === 'list'
                  ? 'bg-gradient-purple-blue text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <FileText size={14} /> History (CRUD)
            </button>
          </nav>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <main className="max-w-6xl mx-auto px-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-400 text-sm mt-4 tracking-wide animate-pulse">Initializing financial ecosystem...</p>
          </div>
        ) : (
          <div className="transition-all duration-300 ease-in-out">
            {activeTab === 'dashboard' && (
              <Dashboard 
                expenses={expenses} 
                insights={insights} 
                insightsLoading={insightsLoading} 
                fetchInsights={fetchInsights} 
              />
            )}
            
            {activeTab === 'add' && (
              <ExpenseForm onExpenseAdded={handleExpenseAddedOrUpdated} />
            )}

            {activeTab === 'list' && (
              <ExpenseList 
                expenses={expenses} 
                onExpenseUpdated={handleExpenseAddedOrUpdated} 
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
