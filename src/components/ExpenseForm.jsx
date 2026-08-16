import React, { useState } from 'react';
import { ALLOWED_CATEGORIES, createExpense } from '../services/api';

export default function ExpenseForm({ currentUser, onSuccess, theme }) {
  const isDark = theme === 'dark';
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Office supplies');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptFileName, setReceiptFileName] = useState('');
  const [errors, setErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrors(['Receipt file size must not exceed 5MB.']);
      return;
    }

    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrors(['Invalid file type. Allowed formats: PNG, JPG, WEBP, PDF.']);
      return;
    }

    setErrors([]);
    setReceiptFile(file);
    setReceiptFileName(file.name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);

    const validationErrors = [];
    if (!title.trim()) validationErrors.push('Expense Title is required.');
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) validationErrors.push('Expense Amount must be a positive number greater than 0.');
    if (!category) validationErrors.push('Please select a valid Category.');
    if (!date) validationErrors.push('Transaction date is required.');

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      let receiptUrl = null;
      let safeFilename = receiptFileName;

      if (receiptFile) {
        receiptUrl = `/uploads/${receiptFileName}`;
      }

      await createExpense({
        title: title.trim(),
        amount: numAmount,
        category,
        date,
        description: description.trim(),
        receipt_url: receiptUrl,
        receipt_filename: safeFilename || null,
        requester_id: currentUser.id,
        requester_name: currentUser.name
      });

      setTitle('');
      setAmount('');
      setDescription('');
      setReceiptFile(null);
      setReceiptFileName('');

      if (onSuccess) onSuccess();
    } catch (err) {
      setErrors([err.message || 'Failed to submit expense request.']);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`max-w-3xl mx-auto border rounded-2xl p-6 sm:p-8 shadow-2xl transition-colors ${
      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
    }`}>
      <div className={`border-b pb-5 mb-6 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
        <h2 className={`text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Submit New Expense & Reimbursement Claim
        </h2>
        <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Reimbursement claims are evaluated by designated Reviewers per organizational budget guidelines.
        </p>
      </div>

      {errors.length > 0 && (
        <div className={`mb-6 border rounded-xl p-4 text-xs space-y-1 ${
          isDark ? 'bg-rose-950/60 border-rose-800 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          <div className="font-bold flex items-center gap-1 text-sm text-rose-600 dark:text-rose-400">
            <span>⚠️ Validation Error</span>
          </div>
          {errors.map((err, i) => (
            <div key={i}>• {err}</div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Title */}
        <div>
          <label className={`block text-xs font-extrabold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            Expense Title / Item Description *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Flight to Conference, Ergonomic Mouse, Client Lunch"
            className={`w-full border rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Amount & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={`block text-xs font-extrabold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Amount ($ USD) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold">$</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                className={`w-full border rounded-xl py-2.5 pl-8 pr-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={`block text-xs font-extrabold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Category *
            </label>
            <select
              required
              className={`w-full border rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {ALLOWED_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Date */}
        <div>
          <label className={`block text-xs font-extrabold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            Expense Date *
          </label>
          <input
            type="date"
            required
            className={`w-full border rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        {/* Description / Justification */}
        <div>
          <label className={`block text-xs font-extrabold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            Business Purpose / Justification
          </label>
          <textarea
            rows="3"
            placeholder="Explain why this expense was incurred and how it benefits project activities..."
            className={`w-full border rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
        </div>

        {/* Receipt Upload Dropzone */}
        <div>
          <label className={`block text-xs font-extrabold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            Attach Receipt / Proof of Payment
          </label>
          
          <div className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors cursor-pointer relative ${
            isDark 
              ? 'border-slate-700 hover:border-indigo-500 bg-slate-800/40' 
              : 'border-slate-300 hover:border-indigo-500 bg-slate-50'
          }`}>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="text-2xl mb-1">📎</div>
            {receiptFileName ? (
              <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                Selected file: {receiptFileName}
              </div>
            ) : (
              <div>
                <span className="text-sm text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Click to upload receipt file</span>
                <span className={`text-xs block mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Supports PDF, PNG, JPG, WEBP (Max 5MB)</span>
              </div>
            )}
          </div>
        </div>

        {/* Submit Action */}
        <div className="pt-3 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-xl shadow-emerald-600/30 transition-all disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting Request...' : 'Submit Reimbursement Claim'}
          </button>
        </div>

      </form>
    </div>
  );
}
