// API Service with dual-mode (Backend REST API + LocalStorage Fallback)

const API_BASE = 'http://localhost:3001/api';

export const ALLOWED_CATEGORIES = [
  'Travel',
  'Meals',
  'Office supplies',
  'Software',
  'Events',
  'Training',
  'Other'
];

const INITIAL_USERS = [
  { id: 'usr-1', name: 'Alex Morgan', email: 'alex.morgan@example.org', role: 'requester', department: 'Software Engineering', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
  { id: 'usr-2', name: 'Maria Santos', email: 'maria.santos@example.org', role: 'requester', department: 'Product & Design', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
  { id: 'usr-3', name: 'Sarah Jenkins', email: 'sarah.jenkins@example.org', role: 'reviewer', department: 'Finance & Management', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150' },
  { id: 'usr-4', name: 'David Chen', email: 'david.chen@example.org', role: 'reviewer', department: 'Operations & IT', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }
];

const INITIAL_EXPENSES = [
  {
    id: 'exp-101',
    title: 'Monitor Stand & Ergonomic Mouse',
    amount: 145.50,
    category: 'Office supplies',
    date: '2026-08-10',
    description: 'Purchased ergonomic desk setup accessories for home office setup.',
    receipt_url: null,
    receipt_filename: 'receipt_office_supplies.pdf',
    status: 'Pending',
    rejection_reason: null,
    requester_id: 'usr-1',
    requester_name: 'Alex Morgan',
    created_at: '2026-08-10T10:30:00Z',
    updated_at: '2026-08-10T10:30:00Z',
    audit_logs: [
      { id: 'log-1', expense_id: 'exp-101', actor_id: 'usr-1', actor_name: 'Alex Morgan', actor_role: 'requester', action: 'CREATED', comment: 'Submitted expense request', created_at: '2026-08-10T10:30:00Z' }
    ]
  },
  {
    id: 'exp-102',
    title: 'Flight to Regional Tech Conference',
    amount: 480.00,
    category: 'Travel',
    date: '2026-08-12',
    description: 'Roundtrip flight tickets to attend regional software engineering workshop.',
    receipt_url: null,
    receipt_filename: null,
    status: 'Pending',
    rejection_reason: null,
    requester_id: 'usr-1',
    requester_name: 'Alex Morgan',
    created_at: '2026-08-12T14:15:00Z',
    updated_at: '2026-08-12T14:15:00Z',
    audit_logs: [
      { id: 'log-2', expense_id: 'exp-102', actor_id: 'usr-1', actor_name: 'Alex Morgan', actor_role: 'requester', action: 'CREATED', comment: 'Submitted travel request (receipt pending from airline)', created_at: '2026-08-12T14:15:00Z' }
    ]
  },
  {
    id: 'exp-103',
    title: 'Client Lunch & Team Strategy Dinner',
    amount: 128.75,
    category: 'Meals',
    date: '2026-08-08',
    description: 'Quarterly planning lunch with client stakeholders.',
    receipt_url: null,
    receipt_filename: 'receipt_meal.png',
    status: 'Approved',
    rejection_reason: null,
    requester_id: 'usr-2',
    requester_name: 'Maria Santos',
    created_at: '2026-08-08T18:45:00Z',
    updated_at: '2026-08-09T09:10:00Z',
    audit_logs: [
      { id: 'log-3', expense_id: 'exp-103', actor_id: 'usr-2', actor_name: 'Maria Santos', actor_role: 'requester', action: 'CREATED', comment: 'Submitted meal expense', created_at: '2026-08-08T18:45:00Z' },
      { id: 'log-4', expense_id: 'exp-103', actor_id: 'usr-3', actor_name: 'Sarah Jenkins', actor_role: 'reviewer', action: 'APPROVED', comment: 'Approved per team budget guidelines.', created_at: '2026-08-09T09:10:00Z' }
    ]
  },
  {
    id: 'exp-104',
    title: 'Figma Organization License (Annual)',
    amount: 360.00,
    category: 'Software',
    date: '2026-08-01',
    description: 'Annual design software license subscription renewal for UI team.',
    receipt_url: null,
    receipt_filename: 'receipt_figma.pdf',
    status: 'Paid',
    rejection_reason: null,
    requester_id: 'usr-2',
    requester_name: 'Maria Santos',
    created_at: '2026-08-01T08:00:00Z',
    updated_at: '2026-08-03T16:20:00Z',
    audit_logs: [
      { id: 'log-5', expense_id: 'exp-104', actor_id: 'usr-2', actor_name: 'Maria Santos', actor_role: 'requester', action: 'CREATED', comment: 'Submitted software renewal expense', created_at: '2026-08-01T08:00:00Z' },
      { id: 'log-6', expense_id: 'exp-104', actor_id: 'usr-3', actor_name: 'Sarah Jenkins', actor_role: 'reviewer', action: 'APPROVED', comment: 'Verified SaaS pre-approval.', created_at: '2026-08-02T10:00:00Z' },
      { id: 'log-7', expense_id: 'exp-104', actor_id: 'usr-3', actor_name: 'Sarah Jenkins', actor_role: 'reviewer', action: 'PAID', comment: 'Disbursed reimbursement via direct deposit.', created_at: '2026-08-03T16:20:00Z' }
    ]
  },
  {
    id: 'exp-105',
    title: 'Advanced AWS Cloud Certification Course',
    amount: 650.00,
    category: 'Training',
    date: '2026-08-05',
    description: 'Online certification training program.',
    receipt_url: null,
    receipt_filename: 'receipt_aws.png',
    status: 'Rejected',
    rejection_reason: 'Amount exceeds $500 single-item training cap without prior department head written approval.',
    requester_id: 'usr-1',
    requester_name: 'Alex Morgan',
    created_at: '2026-08-05T11:00:00Z',
    updated_at: '2026-08-06T15:30:00Z',
    audit_logs: [
      { id: 'log-8', expense_id: 'exp-105', actor_id: 'usr-1', actor_name: 'Alex Morgan', actor_role: 'requester', action: 'CREATED', comment: 'Submitted training course expense', created_at: '2026-08-05T11:00:00Z' },
      { id: 'log-9', expense_id: 'exp-105', actor_id: 'usr-4', actor_name: 'David Chen', actor_role: 'reviewer', action: 'REJECTED', comment: 'Amount exceeds $500 single-item training cap without prior department head written approval.', created_at: '2026-08-06T15:30:00Z' }
    ]
  },
  {
    id: 'exp-106',
    title: 'Hackathon Orientation Catering & Drinks',
    amount: 210.30,
    category: 'Events',
    date: '2026-08-14',
    description: 'Snacks and beverages for onsite hackathon participant orientation.',
    receipt_url: null,
    receipt_filename: 'receipt_catering.jpg',
    status: 'Pending',
    rejection_reason: null,
    requester_id: 'usr-2',
    requester_name: 'Maria Santos',
    created_at: '2026-08-14T16:00:00Z',
    updated_at: '2026-08-14T16:00:00Z',
    audit_logs: [
      { id: 'log-10', expense_id: 'exp-106', actor_id: 'usr-2', actor_name: 'Maria Santos', actor_role: 'requester', action: 'CREATED', comment: 'Submitted event catering receipt', created_at: '2026-08-14T16:00:00Z' }
    ]
  }
];

function getLocalUsers() {
  const saved = localStorage.getItem('cdf_users');
  if (!saved) {
    localStorage.setItem('cdf_users', JSON.stringify(INITIAL_USERS));
    return INITIAL_USERS;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return INITIAL_USERS;
  }
}

function saveLocalUsers(users) {
  localStorage.setItem('cdf_users', JSON.stringify(users));
}

function getLocalExpenses() {
  const saved = localStorage.getItem('cdf_expenses');
  if (!saved) {
    localStorage.setItem('cdf_expenses', JSON.stringify(INITIAL_EXPENSES));
    return INITIAL_EXPENSES;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return INITIAL_EXPENSES;
  }
}

function saveLocalExpenses(expenses) {
  localStorage.setItem('cdf_expenses', JSON.stringify(expenses));
}

export async function fetchUsers() {
  try {
    const res = await fetch(`${API_BASE}/users`);
    if (res.ok) {
      const data = await res.json();
      return data.users;
    }
  } catch (e) {
    console.warn('Backend API unavailable, using local users storage.', e);
  }
  return getLocalUsers();
}

export async function createUser(payload, actor) {
  try {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, actor_id: actor.id })
    });
    if (res.ok) {
      const data = await res.json();
      return data.user;
    }
    const errData = await res.json();
    throw new Error(errData.error || errData.details?.join(', ') || 'Failed to create user');
  } catch (e) {
    if (!e.message.includes('Security Policy Error') && !e.message.includes('Failed to create')) {
      if (actor.role !== 'reviewer') {
        throw new Error('Security Policy Error: Only authorized Reviewers can create team members or assign roles.');
      }
      const users = getLocalUsers();
      const newUser = {
        id: 'usr-' + Date.now(),
        name: payload.name.trim(),
        email: payload.email.trim(),
        role: payload.role,
        department: payload.department || 'General',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
      };
      users.push(newUser);
      saveLocalUsers(users);
      return newUser;
    }
    throw e;
  }
}

export async function fetchExpenses(filters = {}) {
  try {
    const query = new URLSearchParams();
    if (filters.status && filters.status !== 'All') query.set('status', filters.status);
    if (filters.category && filters.category !== 'All') query.set('category', filters.category);
    if (filters.search) query.set('search', filters.search);
    if (filters.requester_id) query.set('requester_id', filters.requester_id);
    if (filters.date_from) query.set('date_from', filters.date_from);
    if (filters.date_to) query.set('date_to', filters.date_to);

    const res = await fetch(`${API_BASE}/expenses?${query.toString()}`);
    if (res.ok) {
      const data = await res.json();
      return data.expenses;
    }
  } catch (e) {
    console.warn('Backend API unavailable, executing local search & filter query.', e);
  }

  let list = getLocalExpenses();
  const { status, category, search, requester_id, date_from, date_to } = filters;

  return list.filter(exp => {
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

export async function createExpense(payload) {
  try {
    const res = await fetch(`${API_BASE}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      return data.expense;
    }
    const errData = await res.json();
    throw new Error(errData.error || errData.details?.join(', ') || 'Failed to create expense');
  } catch (e) {
    if (!e.message.includes('Failed to create') && !e.message.includes('Validation')) {
      const list = getLocalExpenses();
      const now = new Date().toISOString();
      const newExp = {
        id: 'exp-' + Date.now(),
        title: payload.title.trim(),
        amount: parseFloat(payload.amount),
        category: payload.category,
        date: payload.date,
        description: payload.description || '',
        receipt_url: payload.receipt_url || null,
        receipt_filename: payload.receipt_filename || null,
        status: 'Pending',
        rejection_reason: null,
        requester_id: payload.requester_id,
        requester_name: payload.requester_name || 'Alex Morgan',
        created_at: now,
        updated_at: now,
        audit_logs: [
          {
            id: 'log-' + Date.now(),
            expense_id: 'exp-' + Date.now(),
            actor_id: payload.requester_id,
            actor_name: payload.requester_name || 'Alex Morgan',
            actor_role: 'requester',
            action: 'CREATED',
            comment: 'Submitted reimbursement request',
            created_at: now
          }
        ]
      };
      list.unshift(newExp);
      saveLocalExpenses(list);
      return newExp;
    }
    throw e;
  }
}

export async function updateExpenseStatus(expenseId, status, actor, comment = '') {
  try {
    const res = await fetch(`${API_BASE}/expenses/${expenseId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, comment, actor_id: actor.id })
    });
    if (res.ok) {
      const data = await res.json();
      return data.expense;
    }
    const errData = await res.json();
    throw new Error(errData.error || errData.details?.join(', ') || 'Failed to update status');
  } catch (e) {
    if (!e.message.includes('Security Policy') && !e.message.includes('mandatory') && !e.message.includes('Failed to update')) {
      if (actor.role !== 'reviewer') {
        throw new Error('Security Policy Error: Requesters cannot approve, reject, or mark requests as Paid.');
      }
      const list = getLocalExpenses();
      const idx = list.findIndex(e => e.id === expenseId);
      if (idx === -1) throw new Error('Expense not found');

      const target = list[idx];
      if (target.requester_id === actor.id) {
        throw new Error('Security Policy Error: Reviewers cannot approve or process their own reimbursement requests.');
      }

      if (status === 'Rejected' && (!comment || comment.trim() === '')) {
        throw new Error('A clear rejection reason is mandatory when rejecting a reimbursement request.');
      }

      if (status === 'Paid' && target.status !== 'Approved') {
        throw new Error('Only Approved reimbursement requests can be marked as Paid.');
      }

      const now = new Date().toISOString();
      target.status = status;
      target.rejection_reason = status === 'Rejected' ? comment.trim() : (status === 'Approved' ? null : target.rejection_reason);
      target.updated_at = now;
      target.audit_logs.push({
        id: 'log-' + Date.now(),
        expense_id: expenseId,
        actor_id: actor.id,
        actor_name: actor.name,
        actor_role: actor.role,
        action: status.toUpperCase(),
        comment: comment ? comment.trim() : `Status updated to ${status}`,
        created_at: now
      });

      saveLocalExpenses(list);
      return target;
    }
    throw e;
  }
}

export async function resubmitExpense(expenseId, payload) {
  try {
    const res = await fetch(`${API_BASE}/expenses/${expenseId}/resubmit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      return data.expense;
    }
    const errData = await res.json();
    throw new Error(errData.error || 'Failed to resubmit expense');
  } catch (e) {
    if (!e.message.includes('Failed to resubmit')) {
      const list = getLocalExpenses();
      const idx = list.findIndex(e => e.id === expenseId);
      if (idx === -1) throw new Error('Expense not found');

      const now = new Date().toISOString();
      const target = list[idx];
      target.title = payload.title || target.title;
      target.amount = parseFloat(payload.amount) || target.amount;
      target.category = payload.category || target.category;
      target.date = payload.date || target.date;
      target.description = payload.description || target.description;
      target.receipt_url = payload.receipt_url || target.receipt_url;
      target.receipt_filename = payload.receipt_filename || target.receipt_filename;
      target.status = 'Pending';
      target.rejection_reason = null;
      target.updated_at = now;

      target.audit_logs.push({
        id: 'log-' + Date.now(),
        expense_id: expenseId,
        actor_id: payload.requester_id,
        actor_name: payload.requester_name || 'Alex Morgan',
        actor_role: 'requester',
        action: 'RESUBMITTED',
        comment: 'Resubmitted request with updated information',
        created_at: now
      });

      saveLocalExpenses(list);
      return target;
    }
    throw e;
  }
}

export async function fetchStats() {
  try {
    const res = await fetch(`${API_BASE}/stats`);
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn('Backend API unavailable, calculating local stats.', e);
  }

  const list = getLocalExpenses();
  let total_requested = 0;
  let total_approved = 0;
  let total_pending = 0;
  let total_paid = 0;
  let total_rejected = 0;

  const count_by_status = { Pending: 0, Approved: 0, Rejected: 0, Paid: 0 };
  const catMap = {};

  for (const exp of list) {
    const amt = parseFloat(exp.amount) || 0;
    total_requested += amt;

    if (exp.status === 'Approved') total_approved += amt;
    else if (exp.status === 'Pending') total_pending += amt;
    else if (exp.status === 'Paid') total_paid += amt;
    else if (exp.status === 'Rejected') total_rejected += amt;

    if (count_by_status[exp.status] !== undefined) {
      count_by_status[exp.status] += 1;
    }

    if (!catMap[exp.category]) catMap[exp.category] = { category: exp.category, count: 0, sum: 0 };
    catMap[exp.category].count += 1;
    catMap[exp.category].sum += amt;
  }

  return {
    totals: {
      total_requested,
      total_approved,
      total_pending,
      total_paid,
      total_rejected,
      total_count: list.length
    },
    count_by_status,
    category_breakdown: Object.values(catMap)
  };
}
