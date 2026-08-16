import db from './db.js';
import crypto from 'node:crypto';

console.log('Seeding SQLite Database with synthetic test data...');

// Clear existing data
db.exec('DELETE FROM audit_logs;');
db.exec('DELETE FROM expenses;');
db.exec('DELETE FROM users;');

// Insert Demo Users
const insertUser = db.prepare(`
  INSERT INTO users (id, name, email, role, department, avatar)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const users = [
  { id: 'usr-1', name: 'Alex Morgan', email: 'alex.morgan@example.org', role: 'requester', department: 'Software Engineering', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
  { id: 'usr-2', name: 'Maria Santos', email: 'maria.santos@example.org', role: 'requester', department: 'Product & Design', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
  { id: 'usr-3', name: 'Sarah Jenkins', email: 'sarah.jenkins@example.org', role: 'reviewer', department: 'Finance & Management', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150' },
  { id: 'usr-4', name: 'David Chen', email: 'david.chen@example.org', role: 'reviewer', department: 'Operations & IT', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }
];

for (const u of users) {
  insertUser.run(u.id, u.name, u.email, u.role, u.department, u.avatar);
}

// Insert Initial Sample Expenses matching Hackathon test scenarios
const insertExpense = db.prepare(`
  INSERT INTO expenses (id, title, amount, category, date, description, receipt_url, receipt_filename, status, rejection_reason, requester_id, requester_name, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertAuditLog = db.prepare(`
  INSERT INTO audit_logs (id, expense_id, actor_id, actor_name, actor_role, action, comment, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const sampleExpenses = [
  {
    id: 'exp-101',
    title: 'Monitor Stand & Ergonomic Mouse',
    amount: 145.50,
    category: 'Office supplies',
    date: '2026-08-10',
    description: 'Purchased ergonomic desk setup accessories for home office setup.',
    receipt_url: '/uploads/receipt_office_supplies.pdf',
    receipt_filename: 'receipt_office_supplies.pdf',
    status: 'Pending',
    rejection_reason: null,
    requester_id: 'usr-1',
    requester_name: 'Alex Morgan',
    created_at: '2026-08-10T10:30:00Z',
    updated_at: '2026-08-10T10:30:00Z',
    logs: [
      { actor_id: 'usr-1', actor_name: 'Alex Morgan', actor_role: 'requester', action: 'CREATED', comment: 'Submitted expense request' }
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
    logs: [
      { actor_id: 'usr-1', actor_name: 'Alex Morgan', actor_role: 'requester', action: 'CREATED', comment: 'Submitted travel request (receipt pending from airline)' }
    ]
  },
  {
    id: 'exp-103',
    title: 'Client Lunch & Team Strategy Dinner',
    amount: 128.75,
    category: 'Meals',
    date: '2026-08-08',
    description: 'Quarterly planning lunch with client stakeholders.',
    receipt_url: '/uploads/receipt_meal.png',
    receipt_filename: 'receipt_meal.png',
    status: 'Approved',
    rejection_reason: null,
    requester_id: 'usr-2',
    requester_name: 'Maria Santos',
    created_at: '2026-08-08T18:45:00Z',
    updated_at: '2026-08-09T09:10:00Z',
    logs: [
      { actor_id: 'usr-2', actor_name: 'Maria Santos', actor_role: 'requester', action: 'CREATED', comment: 'Submitted meal expense' },
      { actor_id: 'usr-3', actor_name: 'Sarah Jenkins', actor_role: 'reviewer', action: 'APPROVED', comment: 'Approved per team budget guidelines.' }
    ]
  },
  {
    id: 'exp-104',
    title: 'Figma Organization License (Annual)',
    amount: 360.00,
    category: 'Software',
    date: '2026-08-01',
    description: 'Annual design software license subscription renewal for UI team.',
    receipt_url: '/uploads/receipt_figma.pdf',
    receipt_filename: 'receipt_figma.pdf',
    status: 'Paid',
    rejection_reason: null,
    requester_id: 'usr-2',
    requester_name: 'Maria Santos',
    created_at: '2026-08-01T08:00:00Z',
    updated_at: '2026-08-03T16:20:00Z',
    logs: [
      { actor_id: 'usr-2', actor_name: 'Maria Santos', actor_role: 'requester', action: 'CREATED', comment: 'Submitted software renewal expense' },
      { actor_id: 'usr-3', actor_name: 'Sarah Jenkins', actor_role: 'reviewer', action: 'APPROVED', comment: 'Verified SaaS pre-approval.' },
      { actor_id: 'usr-3', actor_name: 'Sarah Jenkins', actor_role: 'reviewer', action: 'PAID', comment: 'Disbursed reimbursement via direct deposit.' }
    ]
  },
  {
    id: 'exp-105',
    title: 'Advanced AWS Cloud Certification Course',
    amount: 650.00,
    category: 'Training',
    date: '2026-08-05',
    description: 'Online certification training program.',
    receipt_url: '/uploads/receipt_aws.png',
    receipt_filename: 'receipt_aws.png',
    status: 'Rejected',
    rejection_reason: 'Amount exceeds $500 single-item training cap without prior department head written approval.',
    requester_id: 'usr-1',
    requester_name: 'Alex Morgan',
    created_at: '2026-08-05T11:00:00Z',
    updated_at: '2026-08-06T15:30:00Z',
    logs: [
      { actor_id: 'usr-1', actor_name: 'Alex Morgan', actor_role: 'requester', action: 'CREATED', comment: 'Submitted training course expense' },
      { actor_id: 'usr-4', actor_name: 'David Chen', actor_role: 'reviewer', action: 'REJECTED', comment: 'Amount exceeds $500 single-item training cap without prior department head written approval.' }
    ]
  },
  {
    id: 'exp-106',
    title: 'Hackathon Orientation Catering & Drinks',
    amount: 210.30,
    category: 'Events',
    date: '2026-08-14',
    description: 'Snacks and beverages for onsite hackathon participant orientation.',
    receipt_url: '/uploads/receipt_catering.jpg',
    receipt_filename: 'receipt_catering.jpg',
    status: 'Pending',
    rejection_reason: null,
    requester_id: 'usr-2',
    requester_name: 'Maria Santos',
    created_at: '2026-08-14T16:00:00Z',
    updated_at: '2026-08-14T16:00:00Z',
    logs: [
      { actor_id: 'usr-2', actor_name: 'Maria Santos', actor_role: 'requester', action: 'CREATED', comment: 'Submitted event catering receipt' }
    ]
  }
];

for (const exp of sampleExpenses) {
  insertExpense.run(
    exp.id,
    exp.title,
    exp.amount,
    exp.category,
    exp.date,
    exp.description,
    exp.receipt_url,
    exp.receipt_filename,
    exp.status,
    exp.rejection_reason,
    exp.requester_id,
    exp.requester_name,
    exp.created_at,
    exp.updated_at
  );

  for (const log of exp.logs) {
    const logId = 'log-' + crypto.randomUUID();
    insertAuditLog.run(
      logId,
      exp.id,
      log.actor_id,
      log.actor_name,
      log.actor_role,
      log.action,
      log.comment,
      exp.created_at
    );
  }
}

console.log('Database successfully seeded with 4 users and 6 test expenses!');
