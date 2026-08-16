import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import db from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const PORT = process.env.PORT || 3001;

const ALLOWED_CATEGORIES = [
  'Travel',
  'Meals',
  'Office supplies',
  'Software',
  'Events',
  'Training',
  'Other'
];

const getJsonBody = (req) => {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', err => reject(err));
  });
};

const setCorsHeaders = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-User-Role, X-User-Id');
};

const sendJson = (res, statusCode, data) => {
  setCorsHeaders(res);
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

const sendError = (res, statusCode, message, details = null) => {
  sendJson(res, statusCode, { error: message, details });
};

const parseMultipartForm = (req) => {
  return new Promise((resolve, reject) => {
    const contentType = req.headers['content-type'] || '';
    if (!contentType.includes('multipart/form-data')) {
      return reject(new Error('Expected multipart/form-data'));
    }
    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
    if (!boundaryMatch) {
      return reject(new Error('Missing multipart boundary'));
    }
    const boundary = boundaryMatch[1] || boundaryMatch[2];
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      const buffer = Buffer.concat(chunks);
      const boundaryBuf = Buffer.from('--' + boundary);
      const parts = [];
      let start = 0;

      while (start < buffer.length) {
        const boundaryIdx = buffer.indexOf(boundaryBuf, start);
        if (boundaryIdx === -1) break;
        if (start > 0) {
          const partBuffer = buffer.subarray(start, boundaryIdx - 2);
          parts.push(partBuffer);
        }
        start = boundaryIdx + boundaryBuf.length + 2;
      }

      const result = { fields: {}, file: null };

      for (const part of parts) {
        const headerEnd = part.indexOf('\r\n\r\n');
        if (headerEnd === -1) continue;
        const headerText = part.subarray(0, headerEnd).toString('utf-8');
        const bodyBuf = part.subarray(headerEnd + 4);

        const nameMatch = headerText.match(/name="([^"]+)"/);
        if (!nameMatch) continue;
        const fieldName = nameMatch[1];

        const filenameMatch = headerText.match(/filename="([^"]+)"/);
        if (filenameMatch) {
          const originalFilename = filenameMatch[1];
          const contentTypeMatch = headerText.match(/Content-Type:\s*([^\r\n]+)/i);
          const mimeType = contentTypeMatch ? contentTypeMatch[1].trim() : 'application/octet-stream';

          result.file = {
            filename: originalFilename,
            mimeType,
            buffer: bodyBuf
          };
        } else {
          result.fields[fieldName] = bodyBuf.toString('utf-8');
        }
      }
      resolve(result);
    });
    req.on('error', err => reject(err));
  });
};

const server = http.createServer(async (req, res) => {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = reqUrl.pathname;
  const method = req.method;

  try {
    if (method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, { status: 'ok', serverTime: new Date().toISOString() });
    }

    if (method === 'GET' && pathname.startsWith('/uploads/')) {
      const filename = path.basename(pathname);
      const filePath = path.join(UPLOADS_DIR, filename);

      if (!fs.existsSync(filePath)) {
        return sendError(res, 404, 'File not found');
      }

      const ext = path.extname(filePath).toLowerCase();
      const mimeTypes = {
        '.pdf': 'application/pdf',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.webp': 'image/webp'
      };

      res.writeHead(200, {
        'Content-Type': mimeTypes[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=86400'
      });
      return fs.createReadStream(filePath).pipe(res);
    }

    // Get list of users
    if (method === 'GET' && pathname === '/api/users') {
      const stmt = db.prepare('SELECT * FROM users ORDER BY name ASC');
      const users = stmt.all();
      return sendJson(res, 200, { users });
    }

    // Create New User & Assign Role (RBAC Security: Reviewer Only)
    if (method === 'POST' && pathname === '/api/users') {
      const body = await getJsonBody(req);
      const { name, email, role, department, actor_id } = body;

      if (!actor_id) {
        return sendError(res, 401, 'Authentication error: Actor ID missing.');
      }
      const actorStmt = db.prepare('SELECT * FROM users WHERE id = ?');
      const actor = actorStmt.get(actor_id);
      if (!actor || actor.role !== 'reviewer') {
        return sendError(res, 403, 'Security Policy Error: Only authorized Reviewers can create team members or assign roles.');
      }

      const errors = [];
      if (!name || typeof name !== 'string' || name.trim() === '') {
        errors.push('Full Name is required.');
      }
      if (!email || typeof email !== 'string' || !email.includes('@')) {
        errors.push('Valid email address is required.');
      }
      const validRoles = ['requester', 'reviewer'];
      if (!role || !validRoles.includes(role)) {
        errors.push('Role must be either "requester" or "reviewer".');
      }

      // Check for duplicate email
      const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim());
      if (existing) {
        errors.push(`A user account with email "${email}" already exists.`);
      }

      if (errors.length > 0) {
        return sendError(res, 400, 'Validation Error', errors);
      }

      const newUserId = 'usr-' + Date.now();
      const avatars = [
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'
      ];
      const avatar = avatars[Math.floor(Math.random() * avatars.length)];

      const insertStmt = db.prepare(`
        INSERT INTO users (id, name, email, role, department, avatar)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      insertStmt.run(newUserId, name.trim(), email.trim(), role, department ? department.trim() : 'General', avatar);

      const newUser = db.prepare('SELECT * FROM users WHERE id = ?').get(newUserId);
      return sendJson(res, 201, { message: 'User created successfully', user: newUser });
    }

    // File Upload endpoint
    if (method === 'POST' && pathname === '/api/upload') {
      const { fields, file } = await parseMultipartForm(req);
      if (!file) {
        return sendError(res, 400, 'No file uploaded');
      }

      const MAX_SIZE = 5 * 1024 * 1024;
      if (file.buffer.length > MAX_SIZE) {
        return sendError(res, 400, 'File size exceeds maximum allowed limit of 5MB.');
      }

      const allowedExts = ['.pdf', '.png', '.jpg', '.jpeg', '.webp'];
      const ext = path.extname(file.filename).toLowerCase();
      if (!allowedExts.includes(ext)) {
        return sendError(res, 400, `Invalid file type "${ext}". Allowed file formats: PNG, JPG, WEBP, PDF.`);
      }

      const safeFilename = `receipt_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`;
      const savePath = path.join(UPLOADS_DIR, safeFilename);

      fs.writeFileSync(savePath, file.buffer);

      return sendJson(res, 201, {
        message: 'File uploaded successfully',
        receipt_url: `/uploads/${safeFilename}`,
        receipt_filename: file.filename
      });
    }

    // Get Overview Statistics
    if (method === 'GET' && pathname === '/api/stats') {
      const totalStmt = db.prepare(`
        SELECT 
          COUNT(*) as total_count,
          COALESCE(SUM(amount), 0) as total_amount,
          COALESCE(SUM(CASE WHEN status = 'Approved' THEN amount ELSE 0 END), 0) as approved_amount,
          COALESCE(SUM(CASE WHEN status = 'Pending' THEN amount ELSE 0 END), 0) as pending_amount,
          COALESCE(SUM(CASE WHEN status = 'Paid' THEN amount ELSE 0 END), 0) as paid_amount,
          COALESCE(SUM(CASE WHEN status = 'Rejected' THEN amount ELSE 0 END), 0) as rejected_amount
        FROM expenses
      `);
      const totals = totalStmt.get();

      const statusCountsStmt = db.prepare(`
        SELECT status, COUNT(*) as count, COALESCE(SUM(amount), 0) as sum
        FROM expenses
        GROUP BY status
      `);
      const statusCounts = statusCountsStmt.all();

      const categoryCountsStmt = db.prepare(`
        SELECT category, COUNT(*) as count, COALESCE(SUM(amount), 0) as sum
        FROM expenses
        GROUP BY category
      `);
      const categoryCounts = categoryCountsStmt.all();

      const countMap = { Pending: 0, Approved: 0, Rejected: 0, Paid: 0 };
      for (const row of statusCounts) {
        countMap[row.status] = row.count;
      }

      return sendJson(res, 200, {
        totals: {
          total_requested: totals.total_amount,
          total_approved: totals.approved_amount,
          total_pending: totals.pending_amount,
          total_paid: totals.paid_amount,
          total_rejected: totals.rejected_amount,
          total_count: totals.total_count
        },
        count_by_status: countMap,
        category_breakdown: categoryCounts
      });
    }

    // List Expenses
    if (method === 'GET' && pathname === '/api/expenses') {
      const statusParam = reqUrl.searchParams.get('status');
      const categoryParam = reqUrl.searchParams.get('category');
      const searchParam = reqUrl.searchParams.get('search');
      const requesterIdParam = reqUrl.searchParams.get('requester_id');
      const dateFrom = reqUrl.searchParams.get('date_from');
      const dateTo = reqUrl.searchParams.get('date_to');

      let query = 'SELECT * FROM expenses WHERE 1=1';
      const params = [];

      if (statusParam && statusParam !== 'All') {
        query += ' AND status = ?';
        params.push(statusParam);
      }

      if (categoryParam && categoryParam !== 'All') {
        query += ' AND category = ?';
        params.push(categoryParam);
      }

      if (requesterIdParam) {
        query += ' AND requester_id = ?';
        params.push(requesterIdParam);
      }

      if (dateFrom) {
        query += ' AND date >= ?';
        params.push(dateFrom);
      }

      if (dateTo) {
        query += ' AND date <= ?';
        params.push(dateTo);
      }

      if (searchParam && searchParam.trim() !== '') {
        const term = `%${searchParam.trim()}%`;
        query += ' AND (title LIKE ? OR description LIKE ? OR requester_name LIKE ? OR category LIKE ?)';
        params.push(term, term, term, term);
      }

      query += ' ORDER BY created_at DESC';

      const stmt = db.prepare(query);
      const expenses = stmt.all(...params);

      const logStmt = db.prepare('SELECT * FROM audit_logs WHERE expense_id = ? ORDER BY created_at ASC');
      for (const exp of expenses) {
        exp.audit_logs = logStmt.all(exp.id);
      }

      return sendJson(res, 200, { expenses, count: expenses.length });
    }

    // Single Expense
    if (method === 'GET' && pathname.startsWith('/api/expenses/')) {
      const id = pathname.replace('/api/expenses/', '');
      const stmt = db.prepare('SELECT * FROM expenses WHERE id = ?');
      const expense = stmt.get(id);

      if (!expense) {
        return sendError(res, 404, 'Expense request not found');
      }

      const logStmt = db.prepare('SELECT * FROM audit_logs WHERE expense_id = ? ORDER BY created_at ASC');
      expense.audit_logs = logStmt.all(expense.id);

      return sendJson(res, 200, { expense });
    }

    // Create Expense
    if (method === 'POST' && pathname === '/api/expenses') {
      const body = await getJsonBody(req);
      const { title, amount, category, date, description, receipt_url, receipt_filename, requester_id } = body;

      const errors = [];
      if (!title || typeof title !== 'string' || title.trim() === '') {
        errors.push('Title is required.');
      }
      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        errors.push('Amount must be a positive number greater than 0.');
      }
      if (!category || !ALLOWED_CATEGORIES.includes(category)) {
        errors.push(`Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}.`);
      }
      if (!date || isNaN(Date.parse(date))) {
        errors.push('A valid date is required.');
      }
      if (!requester_id) {
        errors.push('Requester ID is required.');
      }

      const userStmt = db.prepare('SELECT * FROM users WHERE id = ?');
      const requester = userStmt.get(requester_id);
      if (!requester) {
        errors.push('Invalid requester ID.');
      }

      if (errors.length > 0) {
        return sendError(res, 400, 'Validation Error', errors);
      }

      const newId = 'exp-' + Date.now() + '-' + crypto.randomBytes(2).toString('hex');
      const now = new Date().toISOString();

      const insertExpense = db.prepare(`
        INSERT INTO expenses (id, title, amount, category, date, description, receipt_url, receipt_filename, status, rejection_reason, requester_id, requester_name, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', null, ?, ?, ?, ?)
      `);

      insertExpense.run(
        newId,
        title.trim(),
        parsedAmount,
        category,
        date,
        description ? description.trim() : '',
        receipt_url || null,
        receipt_filename || null,
        requester.id,
        requester.name,
        now,
        now
      );

      const insertAuditLog = db.prepare(`
        INSERT INTO audit_logs (id, expense_id, actor_id, actor_name, actor_role, action, comment, created_at)
        VALUES (?, ?, ?, ?, ?, 'CREATED', ?, ?)
      `);
      insertAuditLog.run(
        'log-' + crypto.randomUUID(),
        newId,
        requester.id,
        requester.name,
        requester.role,
        'Submitted expense reimbursement request',
        now
      );

      const createdStmt = db.prepare('SELECT * FROM expenses WHERE id = ?');
      const createdExpense = createdStmt.get(newId);
      const logStmt = db.prepare('SELECT * FROM audit_logs WHERE expense_id = ? ORDER BY created_at ASC');
      createdExpense.audit_logs = logStmt.all(newId);

      return sendJson(res, 201, {
        message: 'Expense request submitted successfully',
        expense: createdExpense
      });
    }

    // Update Status
    if (method === 'PATCH' && pathname.includes('/status')) {
      const match = pathname.match(/\/api\/expenses\/([^\/]+)\/status/);
      if (!match) return sendError(res, 400, 'Invalid URL format');
      const expenseId = match[1];

      const body = await getJsonBody(req);
      const { status, comment, actor_id } = body;

      const expStmt = db.prepare('SELECT * FROM expenses WHERE id = ?');
      const expense = expStmt.get(expenseId);
      if (!expense) {
        return sendError(res, 404, 'Expense request not found');
      }

      if (!actor_id) {
        return sendError(res, 401, 'Authentication error: Actor ID missing.');
      }
      const actorStmt = db.prepare('SELECT * FROM users WHERE id = ?');
      const actor = actorStmt.get(actor_id);
      if (!actor) {
        return sendError(res, 403, 'Forbidden: User account does not exist.');
      }

      if (actor.role !== 'reviewer') {
        return sendError(res, 403, 'Security Policy Error: Requesters cannot approve, reject, or mark requests as Paid.');
      }

      if (expense.requester_id === actor.id) {
        return sendError(res, 403, 'Security Policy Error: Reviewers cannot approve or process their own reimbursement requests.');
      }

      const validStatuses = ['Approved', 'Rejected', 'Paid'];
      if (!validStatuses.includes(status)) {
        return sendError(res, 400, `Invalid status. Must be one of: ${validStatuses.join(', ')}`);
      }

      if (status === 'Rejected' && (!comment || comment.trim() === '')) {
        return sendError(res, 400, 'A clear rejection reason is mandatory when rejecting a reimbursement request.');
      }

      if (status === 'Paid' && expense.status !== 'Approved') {
        return sendError(res, 400, 'Only Approved reimbursement requests can be marked as Paid.');
      }

      const now = new Date().toISOString();
      const updateStmt = db.prepare(`
        UPDATE expenses 
        SET status = ?, rejection_reason = ?, updated_at = ?
        WHERE id = ?
      `);
      const rejectionReasonVal = status === 'Rejected' ? comment.trim() : (status === 'Approved' ? null : expense.rejection_reason);
      updateStmt.run(status, rejectionReasonVal, now, expenseId);

      const insertAuditLog = db.prepare(`
        INSERT INTO audit_logs (id, expense_id, actor_id, actor_name, actor_role, action, comment, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      insertAuditLog.run(
        'log-' + crypto.randomUUID(),
        expenseId,
        actor.id,
        actor.name,
        actor.role,
        status.toUpperCase(),
        comment ? comment.trim() : `Request status changed to ${status}`,
        now
      );

      const updatedStmt = db.prepare('SELECT * FROM expenses WHERE id = ?');
      const updatedExpense = updatedStmt.get(expenseId);
      const logStmt = db.prepare('SELECT * FROM audit_logs WHERE expense_id = ? ORDER BY created_at ASC');
      updatedExpense.audit_logs = logStmt.all(expenseId);

      return sendJson(res, 200, {
        message: `Request status successfully updated to ${status}`,
        expense: updatedExpense
      });
    }

    // Resubmit Rejected Request
    if (method === 'POST' && pathname.includes('/resubmit')) {
      const match = pathname.match(/\/api\/expenses\/([^\/]+)\/resubmit/);
      if (!match) return sendError(res, 400, 'Invalid URL format');
      const expenseId = match[1];

      const body = await getJsonBody(req);
      const { title, amount, category, date, description, receipt_url, receipt_filename, requester_id } = body;

      const expStmt = db.prepare('SELECT * FROM expenses WHERE id = ?');
      const expense = expStmt.get(expenseId);
      if (!expense) {
        return sendError(res, 404, 'Expense request not found');
      }

      if (expense.status !== 'Rejected') {
        return sendError(res, 400, 'Only Rejected requests can be resubmitted.');
      }

      if (expense.requester_id !== requester_id) {
        return sendError(res, 403, 'Forbidden: You can only resubmit your own request.');
      }

      const parsedAmount = parseFloat(amount || expense.amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return sendError(res, 400, 'Amount must be a positive number.');
      }

      const now = new Date().toISOString();
      const updateStmt = db.prepare(`
        UPDATE expenses
        SET title = ?, amount = ?, category = ?, date = ?, description = ?, receipt_url = ?, receipt_filename = ?, status = 'Pending', rejection_reason = null, updated_at = ?
        WHERE id = ?
      `);

      updateStmt.run(
        title ? title.trim() : expense.title,
        parsedAmount,
        category || expense.category,
        date || expense.date,
        description ? description.trim() : expense.description,
        receipt_url || expense.receipt_url,
        receipt_filename || expense.receipt_filename,
        now,
        expenseId
      );

      const userStmt = db.prepare('SELECT * FROM users WHERE id = ?');
      const requester = userStmt.get(requester_id);
      const insertAuditLog = db.prepare(`
        INSERT INTO audit_logs (id, expense_id, actor_id, actor_name, actor_role, action, comment, created_at)
        VALUES (?, ?, ?, ?, ?, 'RESUBMITTED', ?, ?)
      `);
      insertAuditLog.run(
        'log-' + crypto.randomUUID(),
        expenseId,
        requester.id,
        requester.name,
        requester.role,
        'Resubmitted request with updated information',
        now
      );

      const updatedStmt = db.prepare('SELECT * FROM expenses WHERE id = ?');
      const updatedExpense = updatedStmt.get(expenseId);
      const logStmt = db.prepare('SELECT * FROM audit_logs WHERE expense_id = ? ORDER BY created_at ASC');
      updatedExpense.audit_logs = logStmt.all(expenseId);

      return sendJson(res, 200, {
        message: 'Expense request resubmitted for review',
        expense: updatedExpense
      });
    }

    return sendError(res, 404, 'Endpoint not found');
  } catch (err) {
    console.error('API Error:', err);
    return sendError(res, 500, 'Internal Server Error', err.message);
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

export default server;
