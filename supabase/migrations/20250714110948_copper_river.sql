-- HomeBudget+ Database Schema
-- Run this in phpMyAdmin or MySQL Workbench

CREATE DATABASE IF NOT EXISTS homebudget_db;
USE homebudget_db;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'member') DEFAULT 'member',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Budgets table
CREATE TABLE budgets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category VARCHAR(50) NOT NULL,
    year INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    spent DECIMAL(10,2) DEFAULT 0.00,
    monthly_allocation DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_category_year (user_id, category, year)
);

-- Expenses table
CREATE TABLE expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category VARCHAR(50) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    date DATE NOT NULL,
    notes TEXT,
    receipt_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Income table
CREATE TABLE income (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    source VARCHAR(100) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notifications table
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    message TEXT NOT NULL,
    type ENUM('info', 'warning', 'success', 'error') DEFAULT 'info',
    seen BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert sample data
INSERT INTO users (name, email, password, role) VALUES
('John Doe', 'admin@homebudget.com', '$2b$10$rQZ9vXqZ9vXqZ9vXqZ9vXe', 'admin'),
('Jane Smith', 'member@homebudget.com', '$2b$10$rQZ9vXqZ9vXqZ9vXqZ9vXe', 'member');

INSERT INTO budgets (user_id, category, year, amount, spent, monthly_allocation) VALUES
(1, 'Groceries', 2024, 6000.00, 2400.00, 500.00),
(1, 'Utilities', 2024, 2400.00, 1200.00, 200.00),
(1, 'Entertainment', 2024, 1800.00, 800.00, 150.00);

INSERT INTO expenses (user_id, category, amount, date, notes) VALUES
(1, 'Groceries', 120.00, '2024-01-15', 'Weekly grocery shopping'),
(1, 'Utilities', 80.00, '2024-01-20', 'Electricity bill');

INSERT INTO income (user_id, source, amount, date) VALUES
(1, 'Salary', 5000.00, '2024-01-01'),
(1, 'Freelance', 800.00, '2024-01-15');

INSERT INTO notifications (user_id, message, type, seen) VALUES
(1, 'You have exceeded your Groceries budget for this month', 'warning', FALSE),
(1, 'Monthly spending summary is ready', 'info', FALSE);