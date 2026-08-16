import React from 'react';

export default function DemoAccountBanner({ currentUser, theme }) {
  const isReviewer = currentUser.role === 'reviewer';
  const isDark = theme === 'dark';

  return (
    <div className={`border-b text-xs py-2 px-4 transition-colors ${
      isReviewer 
        ? isDark
          ? 'bg-amber-950/40 border-amber-800/60 text-amber-200' 
          : 'bg-amber-50 border-amber-200 text-amber-900'
        : isDark
          ? 'bg-indigo-950/40 border-indigo-800/60 text-indigo-200'
          : 'bg-indigo-50 border-indigo-200 text-indigo-900'
    }`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-xs uppercase tracking-wider">
            {isReviewer ? '🛡️ Active Role: Reviewer / Approver' : '👤 Active Role: Requester / Employee'}
          </span>
          <span className="opacity-50">|</span>
          <span>Logged in as <strong>{currentUser.name}</strong> ({currentUser.department})</span>
        </div>

        <div className="hidden md:block opacity-90 font-medium">
          {isReviewer ? (
            <span>✅ Authorized to approve, reject with reasons, and disburse payments.</span>
          ) : (
            <span>🔒 Requesters can submit & track requests. Self-approval is blocked by RBAC.</span>
          )}
        </div>
      </div>
    </div>
  );
}
