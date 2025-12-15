const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'homebudget_db',
  port: 3306,
};

const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connected to MySQL database successfully');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  }
};

// Align DB schema with server queries (snake_case, AUTO_INCREMENT numeric ids)
// Optional reset via env var: set RESET_DB=true to drop and recreate tables
const initDatabase = async () => {
  try {
    const connection = await pool.getConnection();
    const shouldReset = process.env.RESET_DB === 'true';

    if (shouldReset) {
      await connection.query('SET FOREIGN_KEY_CHECKS = 0');
      await connection.query('DROP TABLE IF EXISTS notifications');
      await connection.query('DROP TABLE IF EXISTS income');
      await connection.query('DROP TABLE IF EXISTS expenses');
      await connection.query('DROP TABLE IF EXISTS budgets');
      await connection.query('DROP TABLE IF EXISTS users');
      await connection.query('SET FOREIGN_KEY_CHECKS = 1');
      console.log('🧹 Dropped existing tables');
    }

    // users
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100) UNIQUE,
        password VARCHAR(255),
        role ENUM('admin', 'member'),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // budgets
    await connection.query(`
      CREATE TABLE IF NOT EXISTS budgets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        category VARCHAR(100),
        year INT,
        amount DECIMAL(10,2),
        spent DECIMAL(10,2) DEFAULT 0,
        monthly_allocation DECIMAL(10,2),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_budgets_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    // expenses
    await connection.query(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        date DATE,
        category VARCHAR(100),
        amount DECIMAL(10,2),
        notes TEXT,
        receipt_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_expenses_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    // income
    await connection.query(`
      CREATE TABLE IF NOT EXISTS income (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        source VARCHAR(100),
        amount DECIMAL(10,2),
        date DATE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_income_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    // notifications
    await connection.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        message TEXT,
        type ENUM('warning', 'info', 'success', 'error'),
        seen BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_notifications_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    // investments
    await connection.query(`
      CREATE TABLE IF NOT EXISTS investments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        symbol VARCHAR(20),
        name VARCHAR(100),
        type ENUM('stock', 'etf', 'crypto', 'bond', 'mutual_fund', 'real_estate') DEFAULT 'stock',
        quantity DECIMAL(18,6) DEFAULT 0,
        purchase_price DECIMAL(18,6) DEFAULT 0,
        current_price DECIMAL(18,6) DEFAULT 0,
        prev_close DECIMAL(18,6) DEFAULT 0,
        purchase_date DATE,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_investments_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    // investment transactions
    await connection.query(`
      CREATE TABLE IF NOT EXISTS investment_transactions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        investment_id INT,
        type ENUM('buy', 'sell', 'dividend') NOT NULL,
        quantity DECIMAL(18,6) DEFAULT 0,
        price DECIMAL(18,6) DEFAULT 0,
        total_amount DECIMAL(18,6) DEFAULT 0,
        date DATE,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_inv_tx_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_inv_tx_investment_id FOREIGN KEY (investment_id) REFERENCES investments(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    console.log('✅ Tables initialized successfully');
    connection.release();
  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
  }
};

module.exports = { pool, testConnection, initDatabase };
