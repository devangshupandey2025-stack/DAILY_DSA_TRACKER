# DSA Tracker 🔥

A LeetCode-style DSA tracking app with AI-powered problem categorization, streak tracking, and daily email reminders.

![Dashboard Preview](https://img.shields.io/badge/UI-LeetCode%20Dark%20Theme-ffa116?style=flat-square)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js)
![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=next.js)

## ✨ Features

- 🤖 **AI Problem Categorization** - Automatically categorizes problems by topic (Trees, DP, Graphs, etc.)
- 🔥 **Streak Tracking** - Maintain daily streaks like Duolingo
- 📊 **GitHub-style Heatmap** - Visualize your consistency over 365 days
- 📈 **Concept Breakdown** - Track progress by DSA concepts and subcategories
- 📬 **Daily Email Reminders** - Configurable reminders to keep you consistent
- 🎨 **LeetCode Dark Theme** - Beautiful dark UI matching LeetCode's design
- ⚡ **Quick Problem Logging** - Just paste a URL, everything else is automatic

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | SQLite (Prisma ORM) |
| AI | Groq (Llama 3.3 70B) |
| Email | Resend API |
| Auth | JWT |

## 📋 Prerequisites

- **Node.js 18+** - [Download](https://nodejs.org/)
- **npm** or **yarn**
- **Groq API Key** (free) - For AI categorization
- **Resend API Key** (free) - For email reminders (optional)

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/devangshupandey2025-stack/DAILY_DSA_TRACKER.git
cd DAILY_DSA_TRACKER
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your API keys (see Configuration section below)

# Initialize database
npx prisma generate
npx prisma db push

# Start backend server
npm run dev
```

Backend runs at **http://localhost:3001**

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file (optional - defaults work for local dev)
cp .env.example .env.local

# Start frontend server
npm run dev
```

Frontend runs at **http://localhost:3000**

---

## ⚙️ Configuration

### Backend Environment Variables (`backend/.env`)

```env
# Database (SQLite - works out of the box)
DATABASE_URL="file:./dev.db"

# JWT (change in production!)
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"

# Server
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# ========== GROQ (Required for AI Categorization) ==========
# Get your free API key: https://console.groq.com/keys
GROQ_API_KEY="gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"

# ========== RESEND (Required for Email Reminders) ==========
# Get your free API key: https://resend.com/api-keys
RESEND_API_KEY="re_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"

# Sender email (use this for free tier)
FROM_EMAIL="DSA Tracker <onboarding@resend.dev>"

# Your Resend account email (for free tier testing)
RESEND_ACCOUNT_EMAIL="your-email@example.com"
```

### Frontend Environment Variables (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## 🔑 API Keys Setup

### Groq API (AI Categorization)

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up for a free account
3. Navigate to **API Keys** → **Create API Key**
4. Copy the key and add to `backend/.env`:
   ```env
   GROQ_API_KEY="gsk_your_key_here"
   ```

### Resend API (Email Reminders)

1. Go to [resend.com](https://resend.com)
2. Sign up for a free account
3. Navigate to **API Keys** → **Create API Key**
4. Copy the key and add to `backend/.env`:
   ```env
   RESEND_API_KEY="re_your_key_here"
   RESEND_ACCOUNT_EMAIL="email-you-signed-up-with@example.com"
   ```

> **Note:** Resend free tier only allows sending emails to your own account email. For production, you'll need to verify a domain.

---

## 📁 Project Structure

```
DAILY_DSA_TRACKER/
├── backend/
│   ├── src/
│   │   ├── controllers/        # API route handlers
│   │   ├── middleware/         # Auth, error handling
│   │   ├── routes/             # Express routes
│   │   ├── services/           # Business logic
│   │   │   ├── aiCategorizationService.js  # Groq AI integration
│   │   │   ├── emailService.js             # Resend integration
│   │   │   ├── reminderScheduler.js        # Cron jobs
│   │   │   ├── streakService.js            # Streak logic
│   │   │   └── urlParser.js                # Problem URL parsing
│   │   └── index.js            # Express app entry
│   ├── prisma/
│   │   └── schema.prisma       # Database schema
│   ├── .env.example            # Environment template
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/                # Next.js pages
│   │   │   ├── dashboard/      # Main dashboard
│   │   │   ├── (auth)/         # Login/Signup
│   │   │   └── page.tsx        # Landing page
│   │   ├── components/         # React components
│   │   │   ├── Navbar.tsx
│   │   │   ├── Heatmap.tsx
│   │   │   ├── ConceptsView.tsx
│   │   │   ├── AddProblemModal.tsx
│   │   │   └── ReminderSettings.tsx
│   │   └── lib/                # API client, contexts
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🎯 Supported Platforms

| Platform | Example URL |
|----------|-------------|
| LeetCode | `https://leetcode.com/problems/two-sum` |
| Codeforces | `https://codeforces.com/problemset/problem/1/A` |
| HackerRank | `https://hackerrank.com/challenges/solve-me-first` |
| GeeksForGeeks | `https://geeksforgeeks.org/problems/array-search` |
| CodeChef | `https://codechef.com/problems/TEST` |

---

## 🔥 Streak Logic

| Scenario | Action |
|----------|--------|
| First problem ever | Streak = 1 |
| Already solved today | No change |
| Solved yesterday | Streak + 1 |
| Gap > 1 day | Reset to 1 |

---

## 📡 API Endpoints

### Authentication
- `POST /auth/signup` - Register new user
- `POST /auth/login` - Login and get JWT
- `GET /auth/me` - Get current user

### Problems
- `POST /problems/log` - Log a solved problem
- `GET /problems` - Get user's problems
- `GET /problems/concepts` - Get concept breakdown

### Dashboard
- `GET /dashboard` - Get stats, heatmap, recent problems

### Reminders
- `GET /reminders/settings` - Get reminder settings
- `PUT /reminders/settings` - Update settings
- `POST /reminders/test` - Send test email

---

## 🔒 Security Notes

- **Never commit `.env` files** - They contain API keys
- `.env` is already in `.gitignore`
- Change `JWT_SECRET` in production
- Use environment variables in deployment

---

## 🚀 Deployment

### Backend (Railway/Render/Fly.io)

1. Set environment variables in dashboard
2. Build command: `npm install && npx prisma generate && npx prisma db push`
3. Start command: `npm start`

### Frontend (Vercel)

1. Connect GitHub repository
2. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL
3. Deploy

---

## 📄 License

MIT

---

## 🙏 Credits

- UI inspired by [LeetCode](https://leetcode.com)
- AI powered by [Groq](https://groq.com)
- Email by [Resend](https://resend.com)
