import React, { useState } from 'react';
import { createUser } from '../services/api';

export default function UserManagementModal({ users, currentUser, onClose, onRefreshUsers, theme }) {
  const isDark = theme === 'dark';
  const isReviewer = currentUser.role === 'reviewer';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('requester');
  const [department, setDepartment] = useState('Engineering');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!isReviewer) {
      setError('Security Policy Error: Only authorized Reviewers can create team members or assign roles.');
      return;
    }

    if (!name.trim() || !email.trim()) {
      setError('Name and valid email address are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await createUser({
        name: name.trim(),
        email: email.trim(),
        role,
        department: department.trim()
      }, currentUser);

      setName('');
      setEmail('');
      setShowAddForm(false);
      onRefreshUsers();
    } catch (err) {
      setError(err.message || 'Failed to add user');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className={`border rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto transition-colors ${
        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 font-bold w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
            isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          ✕
        </button>

        {/* Modal Header */}
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-2xl">👥</span>
            <h2 className="text-2xl font-black tracking-tight">Team & Role Management</h2>
          </div>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Manage organizational team members, review directory, and assign access roles.
          </p>
        </div>

        {/* Security Alert Banner if Requester */}
        {!isReviewer && (
          <div className="bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800/60 p-3.5 rounded-xl text-amber-900 dark:text-amber-300 text-xs font-semibold">
            🔒 <strong>RBAC Security Policy:</strong> Requesters cannot add new team members or assign roles. Switch role to <strong>Sarah Jenkins</strong> or <strong>David Chen</strong> (Reviewer) to manage roles.
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="bg-rose-950/80 border border-rose-800 rounded-xl p-3.5 text-rose-200 text-xs font-semibold">
            ⚠️ {error}
          </div>
        )}

        {/* Action Button & Add User Form */}
        {isReviewer && (
          <div>
            {!showAddForm ? (
              <button
                onClick={() => setShowAddForm(true)}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all"
              >
                + Add New Team Member & Assign Role
              </button>
            ) : (
              <form onSubmit={handleSubmit} className={`border rounded-xl p-4 space-y-3 ${
                isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="font-bold text-sm text-indigo-600 dark:text-indigo-400">Add Team Member</div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jordan Lee"
                      className={`w-full border rounded-lg py-1.5 px-3 text-xs ${
                        isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="jordan.lee@example.org"
                      className={`w-full border rounded-lg py-1.5 px-3 text-xs ${
                        isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Department</label>
                    <input
                      type="text"
                      placeholder="e.g. Engineering, Finance"
                      className={`w-full border rounded-lg py-1.5 px-3 text-xs ${
                        isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Role Assignment *</label>
                    <select
                      className={`w-full border rounded-lg py-1.5 px-3 text-xs font-bold cursor-pointer ${
                        isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="requester">👤 Requester (Submit claims)</option>
                      <option value="reviewer">🛡️ Reviewer (Approve/Reject claims)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md"
                  >
                    {isSubmitting ? 'Saving...' : 'Confirm User Creation'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Directory List */}
        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">Team Directory</h4>
          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
            {users.map((u) => (
              <div 
                key={u.id}
                className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${
                  isDark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-400" />
                  <div>
                    <span className="font-bold text-sm block">{u.name}</span>
                    <span className="text-xs opacity-75">{u.email} • {u.department}</span>
                  </div>
                </div>

                <span className={`px-2.5 py-1 text-xs font-extrabold rounded-full border ${
                  u.role === 'reviewer' 
                    ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/30' 
                    : 'bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border-indigo-500/30'
                }`}>
                  {u.role === 'reviewer' ? '🛡️ Reviewer' : '👤 Requester'}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
