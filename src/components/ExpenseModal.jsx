import React, { useState } from 'react';
import { updateExpenseStatus, resubmitExpense } from '../services/api';

export default function ExpenseModal({ expense, currentUser, onClose, onRefresh, theme }) {
  const [rejectComment, setRejectComment] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [showResubmitForm, setShowResubmitForm] = useState(false);
  const [resubmitTitle, setResubmitTitle] = useState(expense?.title || '');
  const [resubmitAmount, setResubmitAmount] = useState(expense?.amount || '');
  const [resubmitDesc, setResubmitDesc] = useState(expense?.description || '');
  const [actionError, setActionError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!expense) return null;

  const isDark = theme === 'dark';
  const isReviewer = currentUser.role === 'reviewer';
  const isSelfRequest = currentUser.id === expense.requester_id;
  const canReview = isReviewer && !isSelfRequest;

  const formatMoney = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  const handleApprove = async () => {
    setActionError(null);
    setIsProcessing(true);
    try {
      await updateExpenseStatus(expense.id, 'Approved', currentUser, 'Approved reimbursement claim.');
      onRefresh();
      onClose();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    setActionError(null);
    if (!rejectComment.trim()) {
      setActionError('A clear rejection reason is mandatory when rejecting a claim.');
      return;
    }

    setIsProcessing(true);
    try {
      await updateExpenseStatus(expense.id, 'Rejected', currentUser, rejectComment.trim());
      onRefresh();
      onClose();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMarkPaid = async () => {
    setActionError(null);
    setIsProcessing(true);
    try {
      await updateExpenseStatus(expense.id, 'Paid', currentUser, 'Reimbursement payment processed.');
      onRefresh();
      onClose();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleResubmit = async (e) => {
    e.preventDefault();
    setActionError(null);
    setIsProcessing(true);
    try {
      await resubmitExpense(expense.id, {
        title: resubmitTitle,
        amount: parseFloat(resubmitAmount),
        category: expense.category,
        date: expense.date,
        description: resubmitDesc,
        requester_id: currentUser.id,
        requester_name: currentUser.name
      });
      onRefresh();
      onClose();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setIsProcessing(false);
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

        {/* Header */}
        <div className="pr-8">
          <div className="flex items-center space-x-3 mb-2">
            <span className={`px-3 py-1 text-xs font-bold rounded-lg border ${
              isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
            }`}>
              {expense.category}
            </span>
            <span className={`px-3 py-1 text-xs font-bold rounded-full border ${
              expense.status === 'Pending' ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/30' :
              expense.status === 'Approved' ? 'bg-blue-500/20 text-blue-600 dark:text-blue-300 border-blue-500/30' :
              expense.status === 'Paid' ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-500/30' :
              'bg-rose-500/20 text-rose-600 dark:text-rose-300 border-rose-500/30'
            }`}>
              {expense.status}
            </span>
          </div>

          <h2 className="text-2xl font-black tracking-tight">{expense.title}</h2>
          <div className="mt-2 text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {formatMoney(expense.amount)}
          </div>
        </div>

        {/* Error Alert */}
        {actionError && (
          <div className="bg-rose-950/80 border border-rose-800 rounded-xl p-3.5 text-rose-200 text-xs font-semibold">
            ⚠️ {actionError}
          </div>
        )}

        {/* Rejection Warning Banner */}
        {expense.status === 'Rejected' && expense.rejection_reason && (
          <div className={`border rounded-xl p-4 text-xs ${
            isDark ? 'bg-rose-950/60 border-rose-800 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}>
            <div className="font-bold text-rose-600 dark:text-rose-400 mb-1">❌ Claim Rejected by Reviewer:</div>
            <p className="italic">"{expense.rejection_reason}"</p>

            {isSelfRequest && !showResubmitForm && (
              <button
                onClick={() => setShowResubmitForm(true)}
                className="mt-3 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md"
              >
                ✏️ Resubmit Request with Changes
              </button>
            )}
          </div>
        )}

        {/* Resubmit Form for Requester */}
        {showResubmitForm && (
          <form onSubmit={handleResubmit} className={`border rounded-xl p-4 space-y-3 ${
            isDark ? 'bg-slate-800/80 border-indigo-500/40' : 'bg-indigo-50/50 border-indigo-200'
          }`}>
            <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300">Resubmit Reimbursement Request</div>
            <div>
              <label className="text-xs text-slate-500 block mb-1">Updated Title:</label>
              <input
                type="text"
                required
                className={`w-full border rounded-lg py-1.5 px-3 text-xs ${
                  isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                }`}
                value={resubmitTitle}
                onChange={(e) => setResubmitTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 block mb-1">Updated Amount ($):</label>
              <input
                type="number"
                step="0.01"
                required
                className={`w-full border rounded-lg py-1.5 px-3 text-xs ${
                  isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                }`}
                value={resubmitAmount}
                onChange={(e) => setResubmitAmount(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 block mb-1">Updated Description / Notes:</label>
              <textarea
                rows="2"
                className={`w-full border rounded-lg py-1.5 px-3 text-xs ${
                  isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                }`}
                value={resubmitDesc}
                onChange={(e) => setResubmitDesc(e.target.value)}
              />
            </div>
            <div className="flex justify-end space-x-2 pt-1">
              <button
                type="button"
                onClick={() => setShowResubmitForm(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md"
              >
                Submit Update
              </button>
            </div>
          </form>
        )}

        {/* Claim Details Grid */}
        <div className={`grid grid-cols-2 gap-4 p-4 rounded-xl border text-xs ${
          isDark ? 'bg-slate-800/50 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <div>
            <span className="text-slate-500 block uppercase font-bold tracking-wider">Submitted By</span>
            <span className="font-bold text-sm">{expense.requester_name}</span>
          </div>

          <div>
            <span className="text-slate-500 block uppercase font-bold tracking-wider">Expense Date</span>
            <span className="font-bold text-sm">{expense.date}</span>
          </div>

          <div className="col-span-2">
            <span className="text-slate-500 block uppercase font-bold tracking-wider mb-1">Business Purpose</span>
            <p className="leading-relaxed">{expense.description || 'No detailed purpose supplied.'}</p>
          </div>

          <div className={`col-span-2 border-t pt-3 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
            <span className="text-slate-500 block uppercase font-bold tracking-wider mb-1">Receipt Attachment</span>
            {expense.receipt_filename ? (
              <div className={`flex items-center justify-between p-2.5 rounded-xl border ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
              }`}>
                <span className="text-indigo-600 dark:text-indigo-300 font-bold text-xs truncate">📎 {expense.receipt_filename}</span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded">Verified</span>
              </div>
            ) : (
              <div className="text-amber-600 dark:text-amber-400 italic text-xs font-semibold">⚠️ No receipt attached to this claim.</div>
            )}
          </div>
        </div>

        {/* Reviewer Action Panel */}
        {canReview ? (
          <div className={`border p-4 rounded-xl space-y-3 ${
            isDark ? 'bg-slate-800/90 border-indigo-500/30' : 'bg-indigo-50/70 border-indigo-200'
          }`}>
            <div className="text-xs font-black text-indigo-700 dark:text-indigo-300 uppercase tracking-wider">
              🛡️ Reviewer Actions (Logged in as {currentUser.name})
            </div>

            {expense.status === 'Pending' && !showRejectForm && (
              <div className="flex gap-3">
                <button
                  onClick={handleApprove}
                  disabled={isProcessing}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all"
                >
                  👍 Approve Request
                </button>
                <button
                  onClick={() => setShowRejectForm(true)}
                  disabled={isProcessing}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-all"
                >
                  ❌ Reject Request
                </button>
              </div>
            )}

            {expense.status === 'Approved' && (
              <button
                onClick={handleMarkPaid}
                disabled={isProcessing}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
              >
                ✅ Disburse Reimbursement (Mark as Paid)
              </button>
            )}

            {/* Mandatory Rejection Reason Form */}
            {showRejectForm && (
              <form onSubmit={handleRejectSubmit} className="space-y-3 pt-2">
                <label className="block text-xs font-bold text-rose-600 dark:text-rose-300">
                  Mandatory Rejection Reason *
                </label>
                <textarea
                  rows="2"
                  required
                  placeholder="Explain why this request is rejected..."
                  className={`w-full border rounded-lg p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                    isDark ? 'bg-slate-900 border-rose-800 text-white' : 'bg-white border-rose-300 text-slate-900'
                  }`}
                  value={rejectComment}
                  onChange={(e) => setRejectComment(e.target.value)}
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRejectForm(false)}
                    className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md"
                  >
                    Confirm Rejection
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : isReviewer && isSelfRequest ? (
          <div className="bg-amber-100 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/60 p-3 rounded-xl text-amber-900 dark:text-amber-300 text-xs font-semibold">
            🔒 <strong>RBAC Policy:</strong> You submitted this claim yourself. Reviewers are prohibited from approving or rejecting their own requests.
          </div>
        ) : null}

        {/* Audit Log Timeline */}
        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">Audit Trail & Workflow Logs</h4>
          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
            {expense.audit_logs && expense.audit_logs.length > 0 ? (
              expense.audit_logs.map((log) => (
                <div 
                  key={log.id} 
                  className={`text-xs p-2.5 rounded-xl border flex items-start justify-between gap-3 ${
                    isDark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div>
                    <span className="font-extrabold">{log.actor_name}</span>
                    <span className="text-[10px] opacity-75 ml-1.5">({log.actor_role})</span>
                    <p className="mt-0.5 font-medium">{log.comment}</p>
                  </div>
                  <span className="text-[10px] opacity-60 shrink-0 font-mono">
                    {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-slate-500 text-xs">No audit logs recorded.</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
