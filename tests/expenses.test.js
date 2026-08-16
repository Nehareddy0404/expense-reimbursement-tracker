import { describe, it, expect } from 'vitest';

export const ALLOWED_CATEGORIES = [
  'Travel',
  'Meals',
  'Office supplies',
  'Software',
  'Events',
  'Training',
  'Other'
];

export function validateExpenseInput(data) {
  const errors = [];
  if (!data.title || typeof data.title !== 'string' || data.title.trim() === '') {
    errors.push('Title is required.');
  }
  const amount = parseFloat(data.amount);
  if (isNaN(amount) || amount <= 0) {
    errors.push('Amount must be a positive number greater than 0.');
  }
  if (!data.category || !ALLOWED_CATEGORIES.includes(data.category)) {
    errors.push(`Category must be one of allowed categories.`);
  }
  if (!data.date || isNaN(Date.parse(data.date))) {
    errors.push('A valid date is required.');
  }
  if (!data.requester_id) {
    errors.push('Requester ID is required.');
  }
  return { isValid: errors.length === 0, errors };
}

export function validateUserInput(data, actor) {
  const errors = [];
  if (!actor || actor.role !== 'reviewer') {
    return { isValid: false, errors: ['Security Policy Error: Only authorized Reviewers can create team members or assign roles.'] };
  }
  if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
    errors.push('Name is required.');
  }
  if (!data.email || !data.email.includes('@')) {
    errors.push('A valid email address is required.');
  }
  const validRoles = ['requester', 'reviewer'];
  if (!data.role || !validRoles.includes(data.role)) {
    errors.push('Role must be either Requester or Reviewer.');
  }
  return { isValid: errors.length === 0, errors };
}

export function canUserApprove(actor) {
  if (!actor || actor.role !== 'reviewer') {
    return { allowed: false, reason: 'Security Policy Error: Requesters cannot approve, reject, or mark requests as Paid.' };
  }
  return { allowed: true };
}

export function transitionExpenseStatus(expense, newStatus, actor, comment) {
  const rbacCheck = canUserApprove(actor);
  if (!rbacCheck.allowed) {
    throw new Error(rbacCheck.reason);
  }

  if (expense.requester_id === actor.id) {
    throw new Error('Security Policy Error: Reviewers cannot approve or process their own reimbursement requests.');
  }

  const validStatuses = ['Approved', 'Rejected', 'Paid'];
  if (!validStatuses.includes(newStatus)) {
    throw new Error(`Invalid status "${newStatus}".`);
  }

  if (newStatus === 'Rejected' && (!comment || comment.trim() === '')) {
    throw new Error('A clear rejection reason is mandatory when rejecting a reimbursement request.');
  }

  if (newStatus === 'Paid' && expense.status !== 'Approved') {
    throw new Error('Only Approved reimbursement requests can be marked as Paid.');
  }

  return {
    ...expense,
    status: newStatus,
    rejection_reason: newStatus === 'Rejected' ? comment.trim() : (newStatus === 'Approved' ? null : expense.rejection_reason),
    updated_at: new Date().toISOString()
  };
}

export function filterExpenses(expenses, filters = {}) {
  const { status, category, search, requester_id, date_from, date_to } = filters;
  return expenses.filter(exp => {
    if (status && status !== 'All' && exp.status !== status) return false;
    if (category && category !== 'All' && exp.category !== category) return false;
    if (requester_id && exp.requester_id !== requester_id) return false;
    if (date_from && exp.date < date_from) return false;
    if (date_to && exp.date > date_to) return false;

    if (search && search.trim() !== '') {
      const term = search.trim().toLowerCase();
      const matchTitle = exp.title.toLowerCase().includes(term);
      const matchDesc = (exp.description || '').toLowerCase().includes(term);
      const matchName = exp.requester_name.toLowerCase().includes(term);
      const matchCategory = exp.category.toLowerCase().includes(term);
      if (!matchTitle && !matchDesc && !matchName && !matchCategory) return false;
    }
    return true;
  });
}

export function calculateStats(expenses) {
  let total_requested = 0;
  let total_approved = 0;
  let total_pending = 0;
  let total_paid = 0;
  let total_rejected = 0;

  const count_by_status = { Pending: 0, Approved: 0, Rejected: 0, Paid: 0 };
  const category_breakdown = {};

  for (const exp of expenses) {
    const amt = parseFloat(exp.amount) || 0;
    total_requested += amt;

    if (exp.status === 'Approved') total_approved += amt;
    else if (exp.status === 'Pending') total_pending += amt;
    else if (exp.status === 'Paid') total_paid += amt;
    else if (exp.status === 'Rejected') total_rejected += amt;

    if (count_by_status[exp.status] !== undefined) {
      count_by_status[exp.status] += 1;
    }

    if (!category_breakdown[exp.category]) {
      category_breakdown[exp.category] = { count: 0, sum: 0 };
    }
    category_breakdown[exp.category].count += 1;
    category_breakdown[exp.category].sum += amt;
  }

  return {
    totals: {
      total_requested,
      total_approved,
      total_pending,
      total_paid,
      total_rejected,
      total_count: expenses.length
    },
    count_by_status,
    category_breakdown
  };
}

// Vitest Test Suite
describe('Expense & Reimbursement Tracker Domain Logic', () => {
  const requesterUser = { id: 'usr-1', name: 'Alex Morgan', role: 'requester' };
  const reviewerUser = { id: 'usr-3', name: 'Sarah Jenkins', role: 'reviewer' };

  const sampleExpense = {
    id: 'exp-1',
    title: 'Flight Ticket',
    amount: 350.00,
    category: 'Travel',
    date: '2026-08-15',
    description: 'Conference travel',
    status: 'Pending',
    requester_id: 'usr-1',
    requester_name: 'Alex Morgan'
  };

  it('validates expense input properly', () => {
    const valid = validateExpenseInput({
      title: 'Office Chair',
      amount: 120.00,
      category: 'Office supplies',
      date: '2026-08-14',
      requester_id: 'usr-1'
    });
    expect(valid.isValid).toBe(true);

    const invalid = validateExpenseInput({
      title: '',
      amount: -50,
      category: 'InvalidCategory',
      date: 'invalid-date',
      requester_id: ''
    });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.length).toBeGreaterThanOrEqual(4);
  });

  it('enforces RBAC for User & Role Management: Requesters cannot create users/roles', () => {
    const invalid = validateUserInput({
      name: 'John Doe',
      email: 'john@example.org',
      role: 'reviewer'
    }, requesterUser);
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors[0]).toContain('Security Policy Error');

    const valid = validateUserInput({
      name: 'John Doe',
      email: 'john@example.org',
      role: 'reviewer'
    }, reviewerUser);
    expect(valid.isValid).toBe(true);
  });

  it('enforces RBAC security policies: Requesters cannot approve requests', () => {
    expect(() => {
      transitionExpenseStatus(sampleExpense, 'Approved', requesterUser, 'Self approve');
    }).toThrow('Security Policy Error: Requesters cannot approve, reject, or mark requests as Paid.');
  });

  it('allows Reviewer to approve a valid Pending expense', () => {
    const updated = transitionExpenseStatus(sampleExpense, 'Approved', reviewerUser, 'Looks good');
    expect(updated.status).toBe('Approved');
    expect(updated.rejection_reason).toBeNull();
  });

  it('requires a mandatory rejection reason when Reviewer rejects a request', () => {
    expect(() => {
      transitionExpenseStatus(sampleExpense, 'Rejected', reviewerUser, '');
    }).toThrow('A clear rejection reason is mandatory when rejecting a reimbursement request.');

    const rejected = transitionExpenseStatus(sampleExpense, 'Rejected', reviewerUser, 'Missing original receipt');
    expect(rejected.status).toBe('Rejected');
    expect(rejected.rejection_reason).toBe('Missing original receipt');
  });

  it('prevents marking Paid if status is not Approved', () => {
    expect(() => {
      transitionExpenseStatus(sampleExpense, 'Paid', reviewerUser, 'Paying now');
    }).toThrow('Only Approved reimbursement requests can be marked as Paid.');
  });

  it('filters expenses by status and category', () => {
    const list = [
      { id: '1', title: 'Hotel', category: 'Travel', status: 'Pending', requester_id: 'u1', amount: 100, requester_name: 'A' },
      { id: '2', title: 'Dinner', category: 'Meals', status: 'Approved', requester_id: 'u2', amount: 50, requester_name: 'B' },
      { id: '3', title: 'Software', category: 'Software', status: 'Paid', requester_id: 'u1', amount: 200, requester_name: 'A' }
    ];

    expect(filterExpenses(list, { status: 'Pending' })).toHaveLength(1);
    expect(filterExpenses(list, { category: 'Meals' })).toHaveLength(1);
    expect(filterExpenses(list, { search: 'Hotel' })).toHaveLength(1);
    expect(filterExpenses(list, { requester_id: 'u1' })).toHaveLength(2);
  });

  it('calculates dashboard statistics accurately', () => {
    const list = [
      { id: '1', amount: 100, status: 'Pending', category: 'Meals' },
      { id: '2', amount: 200, status: 'Approved', category: 'Travel' },
      { id: '3', amount: 300, status: 'Paid', category: 'Software' },
      { id: '4', amount: 50, status: 'Rejected', category: 'Meals' }
    ];
    const stats = calculateStats(list);
    expect(stats.totals.total_requested).toBe(650);
    expect(stats.totals.total_pending).toBe(100);
    expect(stats.totals.total_approved).toBe(200);
    expect(stats.totals.total_paid).toBe(300);
    expect(stats.count_by_status.Pending).toBe(1);
    expect(stats.count_by_status.Approved).toBe(1);
    expect(stats.count_by_status.Paid).toBe(1);
    expect(stats.count_by_status.Rejected).toBe(1);
  });
});
