import React, { useMemo } from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from 'recharts';
import { Sparkles, DollarSign, Calendar, PieChartIcon, TrendingUp } from 'lucide-react';

const COLORS = {
  Food: '#ec4899',          // Pink
  Travel: '#3b82f6',        // Blue
  Shopping: '#8b5cf6',      // Purple
  Utilities: '#f59e0b',     // Amber
  Entertainment: '#10b981', // Emerald
  Health: '#ef4444',        // Red
  Housing: '#06b6d4',       // Cyan
  Education: '#14b8a6',     // Teal
  Subscription: '#f43f5e',   // Rose
  Others: '#6b7280'         // Gray
};

export default function Dashboard({ expenses, insights, insightsLoading, fetchInsights }) {
  // 1. Calculate Analytics Metrics
  const metrics = useMemo(() => {
    let total = 0;
    let monthlyTotal = 0;
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    expenses.forEach(exp => {
      const expDate = new Date(exp.date);
      total += exp.amount;

      if (expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear) {
        monthlyTotal += exp.amount;
      }
    });

    return {
      total: total.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
      monthly: monthlyTotal.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
      count: expenses.length
    };
  }, [expenses]);

  // 2. Format Category-wise Chart Data
  const categoryData = useMemo(() => {
    const categories = {};
    expenses.forEach(exp => {
      categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });

    return Object.keys(categories).map(cat => ({
      name: cat,
      value: parseFloat(categories[cat].toFixed(2)),
      color: COLORS[cat] || COLORS.Others
    }));
  }, [expenses]);

  // 3. Format Trend Chart Data (Past 7 entries or grouped by date)
  const trendData = useMemo(() => {
    const sorted = [...expenses].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Group by Date for cleaner trend
    const grouped = {};
    sorted.forEach(exp => {
      const formattedDate = new Date(exp.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
      grouped[formattedDate] = (grouped[formattedDate] || 0) + exp.amount;
    });

    return Object.keys(grouped).map(date => ({
      date,
      Amount: parseFloat(grouped[date].toFixed(2))
    })).slice(-10); // Last 10 active days of expenses
  }, [expenses]);

  return (
    <div className="space-y-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Metric 1 */}
        <div className="glass p-6 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500"></div>
          <div>
            <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">Total Expenses</p>
            <h3 className="text-3xl font-extrabold mt-2 text-white text-glow">{metrics.total}</h3>
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
            <DollarSign size={24} />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass p-6 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-purple-500"></div>
          <div>
            <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">This Month's Spending</p>
            <h3 className="text-3xl font-extrabold mt-2 text-white text-glow">{metrics.monthly}</h3>
          </div>
          <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20 text-purple-400">
            <Calendar size={24} />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glass p-6 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500"></div>
          <div>
            <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">Receipts Logged</p>
            <h3 className="text-3xl font-extrabold mt-2 text-white text-glow">{metrics.count}</h3>
          </div>
          <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400">
            <TrendingUp size={24} />
          </div>
        </div>
      </div>

      {/* AI Spending Insights Section */}
      <div className="glass p-6 rounded-2xl shadow-xl relative overflow-hidden border border-purple-500/20">
        <div className="absolute -right-16 -top-16 w-36 h-36 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -left-16 -bottom-16 w-36 h-36 bg-indigo-500/10 rounded-full blur-3xl"></div>

        <div className="flex items-center justify-between mb-4 border-b border-gray-800 pb-4">
          <div className="flex items-center gap-3">
            <Sparkles className="text-purple-400 animate-pulse" size={24} />
            <h2 className="text-xl font-bold text-white tracking-wide">Gemini AI Spending Insights</h2>
          </div>
          <button 
            onClick={fetchInsights} 
            disabled={insightsLoading}
            className="px-4 py-1.5 bg-gradient-purple-blue text-xs font-semibold rounded-lg text-white hover:opacity-90 transition duration-300 disabled:opacity-50"
          >
            {insightsLoading ? 'Analyzing...' : 'Refresh Insights'}
          </button>
        </div>

        {insightsLoading ? (
          <div className="flex flex-col items-center py-6">
            <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-400 text-sm mt-3 animate-pulse">Gemini AI is parsing and analyzing your spending patterns...</p>
          </div>
        ) : (
          <div className="text-gray-300 leading-relaxed text-sm space-y-2 whitespace-pre-line">
            {insights}
          </div>
        )}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Trend Area Chart */}
        <div className="glass p-6 rounded-2xl shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <TrendingUp size={18} className="text-indigo-400" /> Spending Trend
          </h3>
          <div className="h-72 w-full">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="date" stroke="#9ca3af" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#9ca3af" tick={{ fontSize: 11 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#11121c', borderColor: '#374151', color: '#fff', borderRadius: '8px' }}
                    labelStyle={{ fontWeight: 'bold', color: '#a855f7' }}
                  />
                  <Area type="monotone" dataKey="Amount" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500 text-sm">
                No enough data to display trend
              </div>
            )}
          </div>
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="glass p-6 rounded-2xl shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <PieChartIcon size={18} className="text-purple-400" /> Category Breakdown
          </h3>
          <div className="h-72 w-full flex flex-col md:flex-row items-center justify-between">
            {categoryData.length > 0 ? (
              <>
                <div className="w-full md:w-1/2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#11121c', borderColor: '#374151', color: '#fff', borderRadius: '8px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-full md:w-1/2 mt-4 md:mt-0 flex flex-col gap-2.5 px-4">
                  {categoryData.map((entry, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-gray-300 font-medium">{entry.name}</span>
                      </div>
                      <span className="text-white font-bold">
                        {entry.value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="w-full flex h-full items-center justify-center text-gray-500 text-sm">
                Add expenses to see category stats
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
