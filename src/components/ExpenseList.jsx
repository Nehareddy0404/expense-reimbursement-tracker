import React, { useState } from 'react';

export default function ExpenseList({ expenses, onSelectExpense, title, filterStatus, setFilterStatus, filterCategory, setFilterCategory, searchKeyword, setSearchKeyword, theme }) {
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  const isDark = theme === 'dark';

  const formatMoney = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${isDark ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-amber-100 text-amber-800 border-amber-300'}`}>⏳ Pending</span>;
      case 'Approved':
        return <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${isDark ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' : 'bg-blue-100 text-blue-800 border-blue-300'}`}>👍 Approved</span>;
      case 'Paid':
        return <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${isDark ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-emerald-100 text-emerald-800 border-emerald-300'}`}>✅ Paid</span>;
      case 'Rejected':
        return <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${isDark ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' : 'bg-rose-100 text-rose-800 border-rose-300'}`}>❌ Rejected</span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-slate-200 text-slate-700">{status}</span>;
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Search & Filter Header Bar */}
      <div className={`border rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 transition-colors ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        
        {/* Search Input */}
        <div className="flex-1 relative">
          <span className="absolute left-3.5 top-2.5 text-slate-400 text-sm">🔍</span>
          <input
            type="text"
            placeholder="Search by title, requester, description..."
            className={`w-full border rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              isDark
                ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-400'
                : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-500'
            }`}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Status Dropdown */}
          <div className="flex items-center space-x-1.5">
            <span className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Status:</span>
            <select
              className={`text-xs font-bold py-2 px-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
                isDark ? 'bg-slate-800 text-white border-slate-700' : 'bg-slate-50 text-slate-900 border-slate-300'
              }`}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Paid">Paid</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center space-x-1.5">
            <span className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Category:</span>
            <select
              className={`text-xs font-bold py-2 px-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
                isDark ? 'bg-slate-800 text-white border-slate-700' : 'bg-slate-50 text-slate-900 border-slate-300'
              }`}
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Travel">Travel</option>
              <option value="Meals">Meals</option>
              <option value="Office supplies">Office supplies</option>
              <option value="Software">Software</option>
              <option value="Events">Events</option>
              <option value="Training">Training</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className={`flex p-1 rounded-xl border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-300'}`}>
            <button
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                viewMode === 'table' 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Table
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                viewMode === 'grid' 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cards
            </button>
          </div>

        </div>

      </div>

      {/* List Title & Result Count */}
      <div className="flex items-center justify-between px-1">
        <h3 className={`text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>{title || 'Reimbursement Claims'}</h3>
        <span className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Showing {expenses.length} claims</span>
      </div>

      {/* Expenses Display */}
      {expenses.length === 0 ? (
        <div className={`border rounded-2xl p-12 text-center transition-colors ${
          isDark ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
        }`}>
          <div className="text-4xl mb-2">📂</div>
          <p className="text-sm font-bold">No reimbursement requests match your current filters.</p>
          <p className="text-xs opacity-75 mt-1">Try resetting search keywords or status filters.</p>
        </div>
      ) : viewMode === 'table' ? (
        
        /* Table View */
        <div className={`border rounded-2xl overflow-hidden shadow-xl transition-colors ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className={`text-xs uppercase tracking-wider border-b font-extrabold ${
                isDark ? 'bg-slate-800/80 text-slate-400 border-slate-800' : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}>
                <tr>
                  <th className="py-3.5 px-4">Claim Title</th>
                  <th className="py-3.5 px-4">Requester</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-slate-800 text-slate-300' : 'divide-slate-200 text-slate-700'}`}>
                {expenses.map((exp) => (
                  <tr key={exp.id} className={`transition-colors ${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    
                    <td className="py-3.5 px-4 font-semibold">
                      <div className={isDark ? 'text-white' : 'text-slate-900'}>{exp.title}</div>
                      {exp.receipt_filename && (
                        <span className="text-[10px] text-indigo-500 dark:text-indigo-400 inline-flex items-center gap-1 font-bold mt-0.5">
                          📎 Receipt attached
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs font-semibold">
                      <span className={isDark ? 'text-slate-200' : 'text-slate-800'}>{exp.requester_name}</span>
                    </td>

                    <td className="py-3.5 px-4 text-xs">
                      <span className={`px-2 py-0.5 rounded-lg border font-semibold ${
                        isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
                      }`}>
                        {exp.category}
                      </span>
                    </td>

                    <td className={`py-3.5 px-4 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {exp.date}
                    </td>

                    <td className={`py-3.5 px-4 font-black text-right ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {formatMoney(exp.amount)}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {getStatusBadge(exp.status)}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onSelectExpense(exp)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-sm transition-all"
                      >
                        View & Review
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      ) : (

        /* Grid View Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {expenses.map((exp) => (
            <div key={exp.id} className={`border rounded-2xl p-5 shadow-md flex flex-col justify-between transition-all ${
              isDark ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-slate-300'
            }`}>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-lg border ${
                    isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}>
                    {exp.category}
                  </span>
                  {getStatusBadge(exp.status)}
                </div>

                <h4 className={`font-bold text-base leading-snug ${isDark ? 'text-white' : 'text-slate-900'}`}>{exp.title}</h4>
                <p className={`text-xs mt-1 line-clamp-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{exp.description || 'No description provided.'}</p>
              </div>

              <div className={`mt-5 pt-4 border-t flex items-center justify-between ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                <div>
                  <span className={`text-[10px] uppercase font-bold tracking-wider block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Submitted by</span>
                  <span className={`text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>{exp.requester_name}</span>
                </div>
                <div className="text-right">
                  <span className={`text-base font-black block ${isDark ? 'text-white' : 'text-slate-900'}`}>{formatMoney(exp.amount)}</span>
                  <button
                    onClick={() => onSelectExpense(exp)}
                    className="mt-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Details →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      )}

    </div>
  );
}
