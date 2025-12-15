const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool, testConnection, initDatabase } = require('./database/connection');
const { seedDemoData } = require('./createDemoUser');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());

// Test database connection on startup
testConnection();
initDatabase();
// Dev-only seeding endpoint (disabled by default)
// Enable by setting SEED_API=true in environment
if (process.env.SEED_API === 'true') {
  app.post('/api/dev/seed', async (req, res) => {
    try {
      await seedDemoData();
      res.json({ ok: true });
    } catch (err) {
      console.error('Seed error:', err);
      res.status(500).json({ error: 'Seed failed' });
    }
  });
}


// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];
    
    // Use bcrypt to compare passwords
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.created_at
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Budget Routes
app.get('/api/budgets', authenticateToken, async (req, res) => {
  try {
    const [budgets] = await pool.execute(
      'SELECT * FROM budgets WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(budgets);
  } catch (error) {
    console.error('Get budgets error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/budgets', authenticateToken, async (req, res) => {
  try {
    const { category, year, amount, monthlyAllocation } = req.body;
    
    const [result] = await pool.execute(
      'INSERT INTO budgets (user_id, category, year, amount, monthly_allocation) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, category, year, amount, monthlyAllocation]
    );

    const [newBudget] = await pool.execute(
      'SELECT * FROM budgets WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(newBudget[0]);
  } catch (error) {
    console.error('Create budget error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/budgets/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { category, year, amount, monthlyAllocation } = req.body;
    
    await pool.execute(
      'UPDATE budgets SET category = ?, year = ?, amount = ?, monthly_allocation = ? WHERE id = ? AND user_id = ?',
      [category, year, amount, monthlyAllocation, id, req.user.id]
    );

    const [updatedBudget] = await pool.execute(
      'SELECT * FROM budgets WHERE id = ?',
      [id]
    );

    res.json(updatedBudget[0]);
  } catch (error) {
    console.error('Update budget error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/budgets/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    await pool.execute(
      'DELETE FROM budgets WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    res.status(204).send();
  } catch (error) {
    console.error('Delete budget error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Expense Routes
app.get('/api/expenses', authenticateToken, async (req, res) => {
  try {
    const [expenses] = await pool.execute(
      'SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC',
      [req.user.id]
    );
    res.json(expenses);
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/expenses', authenticateToken, async (req, res) => {
  try {
    const { category, amount, date, notes } = req.body;
    
    // Insert expense
    const [result] = await pool.execute(
      'INSERT INTO expenses (user_id, category, amount, date, notes) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, category, amount, date, notes]
    );

    // Update budget spent amount
    await pool.execute(
      'UPDATE budgets SET spent = spent + ? WHERE user_id = ? AND category = ?',
      [amount, req.user.id, category]
    );

    const [newExpense] = await pool.execute(
      'SELECT * FROM expenses WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(newExpense[0]);
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/expenses/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get expense details before deletion
    const [expenses] = await pool.execute(
      'SELECT * FROM expenses WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (expenses.length === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const expense = expenses[0];

    // Delete expense
    await pool.execute(
      'DELETE FROM expenses WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    // Update budget spent amount
    await pool.execute(
      'UPDATE budgets SET spent = spent - ? WHERE user_id = ? AND category = ?',
      [expense.amount, req.user.id, expense.category]
    );

    res.status(204).send();
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Income Routes
app.get('/api/income', authenticateToken, async (req, res) => {
  try {
    const [income] = await pool.execute(
      'SELECT * FROM income WHERE user_id = ? ORDER BY date DESC',
      [req.user.id]
    );
    res.json(income);
  } catch (error) {
    console.error('Get income error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/income', authenticateToken, async (req, res) => {
  try {
    const { source, amount, date } = req.body;
    
    const [result] = await pool.execute(
      'INSERT INTO income (user_id, source, amount, date) VALUES (?, ?, ?, ?)',
      [req.user.id, source, amount, date]
    );

    const [newIncome] = await pool.execute(
      'SELECT * FROM income WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(newIncome[0]);
  } catch (error) {
    console.error('Create income error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/income/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    await pool.execute(
      'DELETE FROM income WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    res.status(204).send();
  } catch (error) {
    console.error('Delete income error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Investment Routes
app.get('/api/investments', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM investments WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Get investments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/investments', authenticateToken, async (req, res) => {
  try {
    const { symbol, name, type, quantity, purchasePrice, currentPrice, prevClose, purchaseDate, notes } = req.body;
    const [result] = await pool.execute(
      `INSERT INTO investments (user_id, symbol, name, type, quantity, purchase_price, current_price, prev_close, purchase_date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, symbol, name, type, quantity, purchasePrice, currentPrice ?? purchasePrice, prevClose ?? purchasePrice, purchaseDate, notes]
    );
    const [rows] = await pool.execute('SELECT * FROM investments WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Create investment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/investments/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, currentPrice, prevClose, purchasePrice, purchaseDate, notes } = req.body;

    await pool.execute(
      `UPDATE investments SET
         quantity = COALESCE(?, quantity),
         current_price = COALESCE(?, current_price),
         prev_close = COALESCE(?, prev_close),
         purchase_price = COALESCE(?, purchase_price),
         purchase_date = COALESCE(?, purchase_date),
         notes = COALESCE(?, notes)
       WHERE id = ? AND user_id = ?`,
      [
        quantity ?? null,
        currentPrice ?? null,
        prevClose ?? null,
        purchasePrice ?? null,
        purchaseDate ?? null,
        notes ?? null,
        id,
        req.user.id,
      ]
    );
    const [rows] = await pool.execute('SELECT * FROM investments WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (error) {
    console.error('Update investment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/investments/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM investments WHERE id = ? AND user_id = ?', [id, req.user.id]);
    res.status(204).send();
  } catch (error) {
    console.error('Delete investment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Investment Transactions
app.get('/api/investments/:id/transactions', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM investment_transactions WHERE user_id = ? AND investment_id = ? ORDER BY date DESC',
      [req.user.id, id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Get investment transactions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/investments/:id/transactions', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { type, quantity, price, date, notes } = req.body;

    const totalAmount = Number(quantity) * Number(price);
    const [result] = await pool.execute(
      `INSERT INTO investment_transactions (user_id, investment_id, type, quantity, price, total_amount, date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, id, type, quantity, price, totalAmount, date, notes]
    );

    // Recalculate average purchase price and quantity for buys/sells
    if (type === 'buy' || type === 'sell') {
      const [tx] = await pool.execute(
        `SELECT 
           SUM(CASE WHEN type='buy' THEN quantity ELSE -quantity END) as net_qty,
           SUM(CASE WHEN type='buy' THEN quantity*price ELSE 0 END) as cost_basis
         FROM investment_transactions WHERE user_id = ? AND investment_id = ?`,
        [req.user.id, id]
      );
      const netQty = Number(tx[0].net_qty || 0);
      const costBasis = Number(tx[0].cost_basis || 0);
      const purchasePrice = netQty > 0 ? costBasis / netQty : 0;
      await pool.execute(
        'UPDATE investments SET quantity = ?, purchase_price = ? WHERE id = ? AND user_id = ?',
        [netQty, purchasePrice, id, req.user.id]
      );
    }

    const [rows] = await pool.execute('SELECT * FROM investment_transactions WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Create investment transaction error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Portfolio analytics
app.get('/api/investments-analytics', authenticateToken, async (req, res) => {
  try {
    const [inv] = await pool.execute('SELECT * FROM investments WHERE user_id = ?', [req.user.id]);
    const holdings = inv.map((i) => ({
      ...i,
      value: Number(i.quantity) * Number(i.current_price),
      cost: Number(i.quantity) * Number(i.purchase_price),
      dayChange: Number(i.quantity) * (Number(i.current_price) - Number(i.prev_close)),
    }));

    const totalValue = holdings.reduce((s, h) => s + h.value, 0);
    const totalCost = holdings.reduce((s, h) => s + h.cost, 0);
    const totalReturn = totalValue - totalCost;
    const dayChange = holdings.reduce((s, h) => s + h.dayChange, 0);
    const analytics = {
      totalValue,
      totalCost,
      totalReturn,
      totalReturnPercent: totalCost > 0 ? (totalReturn / totalCost) * 100 : 0,
      dayChange,
      dayChangePercent: totalValue - dayChange !== 0 ? (dayChange / (totalValue - dayChange)) * 100 : 0,
      assetAllocation: ['stock','etf','crypto','bond','mutual_fund','real_estate'].map((t) => {
        const val = holdings.filter(h => h.type === t).reduce((s,h)=> s + h.value, 0);
        return { type: t, value: val, percentage: totalValue > 0 ? (val/totalValue)*100 : 0 };
      })
    };
    res.json({ holdings: inv, analytics });
  } catch (error) {
    console.error('Investments analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Notification Routes
app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const [notifications] = await pool.execute(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    await pool.execute(
      'UPDATE notifications SET seen = TRUE WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    res.status(204).send();
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/notifications/read-all', authenticateToken, async (req, res) => {
  try {
    await pool.execute(
      'UPDATE notifications SET seen = TRUE WHERE user_id = ?',
      [req.user.id]
    );

    res.status(204).send();
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// User Management Routes (Admin only)
app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const [users] = await pool.execute(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { name, email, role } = req.body;
    const defaultPassword = 'password'; // In production, generate a secure password
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );

    const [newUser] = await pool.execute(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(newUser[0]);
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;
    const { name, email, role } = req.body;
    
    await pool.execute(
      'UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?',
      [name, email, role, id]
    );

    const [updatedUser] = await pool.execute(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [id]
    );

    res.json(updatedUser[0]);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;
    
    await pool.execute('DELETE FROM users WHERE id = ?', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});