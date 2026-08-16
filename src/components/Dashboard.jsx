import React from 'react';

export default function Dashboard({ stats, setActiveTab, onFilterSelect, theme }) {
  if (!stats) return <div className="p-8 text-center text-slate-400">Loading overview dashboard metrics...</div>;

  const isDark = theme === 'dark';
  const { totals, count_by_status, category_breakdown } = stats;

  const formatMoney = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className={`rounded-2xl p-6 border shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <div>
          <h2 className={`text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Financial Reimbursement Summary
          </h2>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Real-time tracking of organizational expense submissions, approval workflow statuses, and disbursement totals.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setActiveTab('new_request')}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-all"
          >
            + New Request
          </button>
          <button
            onClick={() => setActiveTab('reviewer_queue')}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/20 transition-all"
          >
            Review Queue ({count_by_status?.Pending || 0})
          </button>
        </div>
      </div>

      {/* Main Financial Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Requested */}
        <div className={`border rounded-2xl p-5 shadow-sm relative overflow-hidden transition-all ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-extrabold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Total Requested</span>
            <span className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-base">
              💵
            </span>
          </div>
          <div className={`mt-3 text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {formatMoney(totals.total_requested)}
          </div>
          <div className={`mt-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Across {totals.total_count} submitted reimbursement claims
          </div>
        </div>

        {/* Total Pending */}
        <div 
          onClick={() => { onFilterSelect('Pending'); setActiveTab('my_requests'); }}
          className={`border rounded-2xl p-5 shadow-sm cursor-pointer transition-all hover:scale-[1.02] ${
            isDark ? 'bg-slate-900 border-amber-500/40 hover:border-amber-500' : 'bg-amber-50/50 border-amber-200 hover:border-amber-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">Pending Review</span>
            <span className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-300 flex items-center justify-center font-bold text-base">
              ⏳
            </span>
          </div>
          <div className="mt-3 text-2xl font-black text-amber-700 dark:text-amber-300">
            {formatMoney(totals.total_pending)}
          </div>
          <div className="mt-1 text-xs text-amber-700/80 dark:text-amber-400/90 font-semibold">
            {count_by_status.Pending || 0} claims awaiting reviewer action
          </div>
        </div>

        {/* Total Approved */}
        <div 
          onClick={() => { onFilterSelect('Approved'); setActiveTab('my_requests'); }}
          className={`border rounded-2xl p-5 shadow-sm cursor-pointer transition-all hover:scale-[1.02] ${
            isDark ? 'bg-slate-900 border-blue-500/40 hover:border-blue-500' : 'bg-blue-50/50 border-blue-200 hover:border-blue-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400">Approved</span>
            <span className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-base">
              👍
            </span>
          </div>
          <div className="mt-3 text-2xl font-black text-blue-700 dark:text-blue-300">
            {formatMoney(totals.total_approved)}
          </div>
          <div className="mt-1 text-xs text-blue-700/80 dark:text-blue-400/90 font-semibold">
            {count_by_status.Approved || 0} claims approved (ready for payment)
          </div>
        </div>

        {/* Total Paid */}
        <div 
          onClick={() => { onFilterSelect('Paid'); setActiveTab('my_requests'); }}
          className={`border rounded-2xl p-5 shadow-sm cursor-pointer transition-all hover:scale-[1.02] ${
            isDark ? 'bg-slate-900 border-emerald-500/40 hover:border-emerald-500' : 'bg-emerald-50/50 border-emerald-200 hover:border-emerald-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Disbursed / Paid</span>
            <span className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 flex items-center justify-center font-bold text-base">
              ✅
            </span>
          </div>
          <div className="mt-3 text-2xl font-black text-emerald-700 dark:text-emerald-300">
            {formatMoney(totals.total_paid)}
          </div>
          <div className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-400/90 font-semibold">
            {count_by_status.Paid || 0} claims fully reimbursed
          </div>
        </div>

      </div>

      {/* Status & Category Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Status Breakdown Progress Bars */}
        <div className={`border rounded-2xl p-6 shadow-xl transition-colors ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <h3 className={`text-base font-bold mb-5 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <span>📊 Status Distribution</span>
          </h3>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5">
                <span className="text-amber-500 dark:text-amber-400">Pending Review</span>
                <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{count_by_status.Pending || 0} requests ({formatMoney(totals.total_pending)})</span>
              </div>
              <div className={`w-full h-3 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                <div 
                  className="h-full bg-amber-500 rounded-full transition-all duration-500" 
                  style={{ width: `${totals.total_requested ? (totals.total_pending / totals.total_requested) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5">
                <span className="text-blue-500 dark:text-blue-400">Approved</span>
                <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{count_by_status.Approved || 0} requests ({formatMoney(totals.total_approved)})</span>
              </div>
              <div className={`w-full h-3 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                <div 
                  className="h-full bg-blue-500 rounded-full transition-all duration-500" 
                  style={{ width: `${totals.total_requested ? (totals.total_approved / totals.total_requested) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5">
                <span className="text-emerald-500 dark:text-emerald-400">Paid / Disbursed</span>
                <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{count_by_status.Paid || 0} requests ({formatMoney(totals.total_paid)})</span>
              </div>
              <div className={`w-full h-3 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                  style={{ width: `${totals.total_requested ? (totals.total_paid / totals.total_requested) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5">
                <span className="text-rose-500 dark:text-rose-400">Rejected</span>
                <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{count_by_status.Rejected || 0} requests ({formatMoney(totals.total_rejected)})</span>
              </div>
              <div className={`w-full h-3 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                <div 
                  className="h-full bg-rose-500 rounded-full transition-all duration-500" 
                  style={{ width: `${totals.total_requested ? (totals.total_rejected / totals.total_requested) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className={`border rounded-2xl p-6 shadow-xl transition-colors ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <h3 className={`text-base font-bold mb-5 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <span>🏷️ Expenditure by Category</span>
          </h3>

          <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
            {category_breakdown && category_breakdown.length > 0 ? (
              category_breakdown.map((cat) => (
                <div 
                  key={cat.category} 
                  className={`flex items-center justify-between p-3 rounded-xl border ${
                    isDark ? 'bg-slate-800/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                    <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{cat.category}</span>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>{formatMoney(cat.sum)}</span>
                    <span className={`text-xs block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{cat.count} claims</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-slate-400 text-xs">No category data recorded yet.</div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
