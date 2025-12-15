# HomeBudget+ Personal Finance Management System

A modern, data-focused personal finance dashboard with glassmorphism styling, animated charts (Recharts + Framer Motion), and responsive navigation.

## Research Paper Generation

Use the files in `docs/` to generate an academic-style paper using any LLM. Start with `docs/research_paper_prompt.md` and provide `docs/app_metadata.json` as supplemental context.

A comprehensive family finance management system built with React.js frontend and Node.js/MySQL backend.

## 🚀 Features

- **Multi-user Authentication** - Admin and Member roles
- **Budget Management** - Set yearly budgets with monthly allocations
- **Expense Tracking** - Log and categorize expenses with receipt support
- **Income Management** - Track multiple income sources
- **Real-time Dashboard** - Visual charts and analytics
- **Notifications** - Budget alerts and spending summaries
- **Reports** - Export financial reports and analytics
- **User Management** - Admin can manage family members

## 🛠️ Tech Stack

### Frontend
- React.js 18 with TypeScript
- Tailwind CSS for styling
- React Router for navigation
- Axios for API calls
- Lucide React for icons

### Backend
- Node.js with Express
- MySQL database
- JWT authentication
- CORS enabled

## 📋 Prerequisites

1. **XAMPP** - For MySQL database
2. **Node.js** - Version 16 or higher
3. **npm** - Package manager

## 🔧 Setup Instructions

### 1. Database Setup (XAMPP)

1. Start XAMPP and run Apache + MySQL
2. Open phpMyAdmin (http://localhost/phpmyadmin)
3. Create a new database called `homebudget_db`
4. Import the SQL schema from `server/database/schema.sql`

### 2. Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Start the server
npm run dev
```

The API server will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Install frontend dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:5173`

## 🔐 Default Login Credentials

- **Admin**: admin@homebudget.com / password
- **Member**: member@homebudget.com / password

## 📊 Database Schema

### Tables
- `users` - User authentication and roles
- `budgets` - Yearly budget allocations by category
- `expenses` - Daily expense tracking
- `income` - Income source tracking
- `notifications` - System notifications

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Budgets
- `GET /api/budgets` - Get user budgets
- `POST /api/budgets` - Create new budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget

### Expenses
- `GET /api/expenses` - Get user expenses
- `POST /api/expenses` - Create new expense
- `DELETE /api/expenses/:id` - Delete expense

### Income
- `GET /api/income` - Get user income
- `POST /api/income` - Create new income
- `DELETE /api/income/:id` - Delete income

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all as read

### Users (Admin only)
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## 📱 Usage

1. **Login** with provided credentials
2. **Set Budgets** - Define yearly budget categories
3. **Track Expenses** - Log daily expenses with categories
4. **Add Income** - Record income from various sources
5. **View Dashboard** - Monitor spending vs budget
6. **Generate Reports** - Analyze financial trends
7. **Manage Users** - Admin can add/remove family members

## 🔒 Security Features

- JWT token-based authentication
- Role-based access control
- SQL injection protection
- CORS configuration
- Password hashing (bcrypt)

## 📈 Key Metrics Tracked

- Budget utilization percentage
- Monthly spending trends
- Category-wise expense breakdown
- Savings rate calculation
- Year-over-year comparisons

## 🚀 Deployment

### Backend Deployment
- Railway, Render, or Heroku
- Environment variables for database connection

### Frontend Deployment
- Vercel, Netlify, or similar
- Update API base URL in production

### Database
- PlanetScale, ClearDB, or AWS RDS for production MySQL

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support and questions, please create an issue in the repository.