const { pool, initDatabase } = require('./database/connection');
const bcrypt = require('bcrypt');

const seedDemoData = async () => {
  const adminEmail = 'admin@homebudget.com';
  const memberEmail = 'member@homebudget.com';
  let connection;
  try {
    // Ensure tables exist (and optionally reset if RESET_DB=true)
    await initDatabase();
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Create or get admin user
    const [existingAdmin] = await connection.execute(
      'SELECT id FROM users WHERE email = ?',
      [adminEmail]
    );

    let adminId;
    if (existingAdmin.length > 0) {
      adminId = existingAdmin[0].id;
      console.log('ℹ️ Admin user already exists (id:', adminId + ')');
    } else {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash('password', saltRounds);
      
      const [insertAdmin] = await connection.execute(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Admin User', adminEmail, hashedPassword, 'admin']
      );
      adminId = insertAdmin.insertId;
      console.log('✅ Created admin user (id:', adminId + ')');
    }

    // Create or get member user
    const [existingMember] = await connection.execute(
      'SELECT id FROM users WHERE email = ?',
      [memberEmail]
    );

    let memberId;
    if (existingMember.length > 0) {
      memberId = existingMember[0].id;
      console.log('ℹ️ Member user already exists (id:', memberId + ')');
    } else {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash('password', saltRounds);
      
      const [insertMember] = await connection.execute(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Member User', memberEmail, hashedPassword, 'member']
      );
      memberId = insertMember.insertId;
      console.log('✅ Created member user (id:', memberId + ')');
    }

    // Admin Budgets (2025)
    const adminBudgets = [
      ['Groceries', 2025, 6000.0, 0.0, 500.0],
      ['Utilities', 2025, 2400.0, 0.0, 200.0],
      ['Transportation', 2025, 1800.0, 0.0, 150.0],
      ['Entertainment', 2025, 1200.0, 0.0, 100.0],
      ['Healthcare', 2025, 1500.0, 0.0, 125.0],
    ];

    for (const [category, year, amount, spent, monthly] of adminBudgets) {
      await connection.execute(
        'INSERT INTO budgets (user_id, category, year, amount, spent, monthly_allocation) VALUES (?, ?, ?, ?, ?, ?)',
        [adminId, category, year, amount, spent, monthly]
      );
    }

    // Member Budgets (2025) - smaller amounts
    const memberBudgets = [
      ['Groceries', 2025, 3000.0, 0.0, 250.0],
      ['Utilities', 2025, 1200.0, 0.0, 100.0],
      ['Transportation', 2025, 900.0, 0.0, 75.0],
      ['Entertainment', 2025, 600.0, 0.0, 50.0],
    ];

    for (const [category, year, amount, spent, monthly] of memberBudgets) {
      await connection.execute(
        'INSERT INTO budgets (user_id, category, year, amount, spent, monthly_allocation) VALUES (?, ?, ?, ?, ?, ?)',
        [memberId, category, year, amount, spent, monthly]
      );
    }

    // Admin Income
    const adminIncomes = [
      ['Salary', 5000.0, '2025-07-01'],
      ['Freelance', 800.0, '2025-07-10'],
      ['Interest', 50.0, '2025-07-15'],
    ];
    for (const [source, amount, date] of adminIncomes) {
      await connection.execute(
        'INSERT INTO income (user_id, source, amount, date) VALUES (?, ?, ?, ?)',
        [adminId, source, amount, date]
      );
    }

    // Member Income
    const memberIncomes = [
      ['Salary', 3000.0, '2025-07-01'],
      ['Part-time', 400.0, '2025-07-10'],
    ];
    for (const [source, amount, date] of memberIncomes) {
      await connection.execute(
        'INSERT INTO income (user_id, source, amount, date) VALUES (?, ?, ?, ?)',
        [memberId, source, amount, date]
      );
    }

    // Admin Expenses
    const adminExpenses = [
      ['Groceries', 120.5, '2025-07-02', 'Weekly grocery run'],
      ['Utilities', 95.0, '2025-07-03', 'Electric bill'],
      ['Transportation', 45.0, '2025-07-04', 'Gas fill-up'],
      ['Entertainment', 30.0, '2025-07-05', 'Movie night'],
      ['Healthcare', 60.0, '2025-07-06', 'Pharmacy pickup'],
      ['Groceries', 80.25, '2025-07-09', 'Top-up produce'],
    ];
    for (const [category, amount, date, notes] of adminExpenses) {
      await connection.execute(
        'INSERT INTO expenses (user_id, category, amount, date, notes) VALUES (?, ?, ?, ?, ?)',
        [adminId, category, amount, date, notes]
      );
    }

    // Member Expenses
    const memberExpenses = [
      ['Groceries', 80.0, '2025-07-02', 'Weekly grocery run'],
      ['Utilities', 75.0, '2025-07-03', 'Electric bill'],
      ['Transportation', 30.0, '2025-07-04', 'Gas fill-up'],
      ['Entertainment', 25.0, '2025-07-05', 'Movie night'],
    ];
    for (const [category, amount, date, notes] of memberExpenses) {
      await connection.execute(
        'INSERT INTO expenses (user_id, category, amount, date, notes) VALUES (?, ?, ?, ?, ?)',
        [memberId, category, amount, date, notes]
      );
    }

    // Recompute spent per category for both users
    await connection.execute(
      `UPDATE budgets b
       JOIN (
         SELECT category, COALESCE(SUM(amount), 0) AS total
         FROM expenses
         WHERE user_id = ?
         GROUP BY category
       ) e ON e.category = b.category AND b.user_id = ?
       SET b.spent = e.total`,
      [adminId, adminId]
    );

    await connection.execute(
      `UPDATE budgets b
       JOIN (
         SELECT category, COALESCE(SUM(amount), 0) AS total
         FROM expenses
         WHERE user_id = ?
         GROUP BY category
       ) e ON e.category = b.category AND b.user_id = ?
       SET b.spent = e.total`,
      [memberId, memberId]
    );

    // Admin Notifications
    const adminNotifications = [
      ['Welcome to HomeBudget+! Start by reviewing your dashboard.', 'success'],
      ['You are close to your Entertainment budget this month.', 'warning'],
      ['New income recorded from Salary.', 'info'],
    ];
    for (const [message, type] of adminNotifications) {
      await connection.execute(
        'INSERT INTO notifications (user_id, message, type, seen) VALUES (?, ?, ?, ?)',
        [adminId, message, type, false]
      );
    }

    // Member Notifications
    const memberNotifications = [
      ['Welcome to HomeBudget+! Your account is ready.', 'success'],
      ['You have a new expense recorded.', 'info'],
    ];
    for (const [message, type] of memberNotifications) {
      await connection.execute(
        'INSERT INTO notifications (user_id, message, type, seen) VALUES (?, ?, ?, ?)',
        [memberId, message, type, false]
      );
    }

    await connection.commit();
    console.log('✅ Demo data seeded successfully');
    console.log('👑 Admin User:');
    console.log('   📧 Email:', adminEmail);
    console.log('   🔑 Password: password');
    console.log('👤 Member User:');
    console.log('   📧 Email:', memberEmail);
    console.log('   🔑 Password: password');
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error('❌ Error seeding demo data:', error.message);
  } finally {
    if (connection) connection.release();
  }
};

module.exports = { seedDemoData };

// Allow running directly via `node createDemoUser.js`
if (require.main === module) {
  seedDemoData();
}
