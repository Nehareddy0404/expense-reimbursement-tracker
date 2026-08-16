import React from 'react';

export default function Navbar({ activeTab, setActiveTab, currentUser, setCurrentUser, users, pendingReviewCount, theme, setTheme, onOpenUserModal }) {
  const isDark = theme === 'dark';

  return (
    <header className={`border-b transition-colors sticky top-0 z-30 ${
      isDark 
        ? 'bg-slate-900/95 border-slate-800 text-white backdrop-blur-md shadow-lg' 
        : 'bg-white/95 border-slate-200 text-slate-900 backdrop-blur-md shadow-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-500/20">
              CDF
            </div>
            <div>
              <h1 className="font-extrabold text-lg leading-tight tracking-tight">Expense Tracker</h1>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Reimbursement & Approval System</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex space-x-1.5">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'dashboard'
                  ? isDark
                    ? 'bg-indigo-600/25 text-indigo-400 border border-indigo-500/30'
                    : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('my_requests')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'my_requests'
                  ? isDark
                    ? 'bg-indigo-600/25 text-indigo-400 border border-indigo-500/30'
                    : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              My Requests
            </button>
            <button
              onClick={() => setActiveTab('reviewer_queue')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all relative ${
                activeTab === 'reviewer_queue'
                  ? isDark
                    ? 'bg-indigo-600/25 text-indigo-400 border border-indigo-500/30'
                    : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Reviewer Queue
              {pendingReviewCount > 0 && (
                <span className="ml-2 px-2 py-0.5 text-xs font-bold rounded-full bg-amber-500 text-slate-950 shadow-sm">
                  {pendingReviewCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('new_request')}
              className="ml-2 px-4 py-2 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition-all"
            >
              + Submit Request
            </button>
          </nav>

          {/* Controls: Theme Toggle & Demo User Switcher */}
          <div className="flex items-center space-x-2.5">
            
            {/* Manage Roles Button */}
            <button
              onClick={onOpenUserModal}
              title="Team & Role Management"
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1 ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-indigo-300 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-300 text-indigo-700 hover:bg-slate-200'
              }`}
            >
              👥 Roles
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              title="Toggle Light/Dark Theme"
              className={`p-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1 ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isDark ? '☀️ Light' : '🌙 Dark'}
            </button>

            {/* Role Switcher */}
            <div className="text-right hidden sm:block">
              <div className={`text-[10px] uppercase font-bold tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Active User:</div>
              <select
                className={`text-xs font-bold py-1 px-2.5 rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
                  isDark
                    ? 'bg-slate-800 text-white border-slate-700'
                    : 'bg-slate-100 text-slate-900 border-slate-300'
                }`}
                value={currentUser.id}
                onChange={(e) => {
                  const selected = users.find(u => u.id === e.target.value);
                  if (selected) setCurrentUser(selected);
                }}
              >
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.role === 'reviewer' ? '🛡️ Reviewer: ' : '👤 Requester: '} {u.name} ({u.department})
                  </option>
                ))}
              </select>
            </div>
            
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-9 h-9 rounded-xl ring-2 ring-indigo-500/40 object-cover shadow-sm"
            />
          </div>

        </div>
      </div>
    </header>
  );
}
