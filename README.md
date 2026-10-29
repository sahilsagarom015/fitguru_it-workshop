# 🏋️ Fit Guru — Full-Stack Fitness Guide & MySQL Relational Database

> **Evidence-based athletic training routines, biomechanical movement library with animated GIFs, real-time macronutrient & hydration tracking, and a production-grade MySQL 8.0+ database.**

---

## 📁 Repository Structure

```text
Varshit IT Workshop/
├── schema.sql              # MySQL 8.0+ DDL (16 tables, 3 views, auto-recalculation triggers, indexes)
├── seed.sql                # Complete seed data (athletes, 18 exercises with form cues, 3 splits, 6 diet plans, reviews)
├── init-db.js              # One-command automated database migration & audit verification script
├── db.js                   # Production MySQL2 connection pool with parameterized query helpers
├── server.js               # Node.js Express REST API connected to MySQL (with fallback persistence)
├── index.html              # Modern, responsive multi-view single page application
├── style.css               # Polished styling with dark/light themes, micro-animations, glassmorphism
├── script.js               # Interactive client logic, REST API integration, rest timer & charts
├── package.json            # Node.js dependencies (express, mysql2, dotenv, cors)
├── .env                    # Configurable MySQL database credentials
└── DATABASE_DOCS.md        # Comprehensive SQL schema documentation and query cheatsheet
```

---

## ⚡ Quick Start Guide

### 1. Configure MySQL Connection
Check the `.env` file and adjust your MySQL credentials if needed:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=fitguru_db
```

### 2. Initialize the MySQL Database
With your MySQL server running (e.g. XAMPP, WAMP, Docker, or MySQL Workbench), execute:
```bash
npm run db:init
```
This automatically:
- Creates the `fitguru_db` database
- Builds all 16 relational tables with foreign keys and indexes
- Creates SQL reporting views (`view_user_summary`, `view_weekly_routine_details`, `view_reviews_breakdown`)
- Installs the trigger (`trg_after_weight_log_insert`) for automated biometric recalculation
- Inserts all seed athletes, 18 exercises with Do's and Don'ts, 3 program splits, 6 diet plans, and community reviews
- Prints a database audit report

### 3. Launch the Application
```bash
npm start
```
Open your browser at **[http://localhost:5000](http://localhost:5000)**.

---

## 🗄️ Relational Database Highlights

- **`users`**: Athlete profiles with Mifflin-St Jeor BMR, TDEE, BMI, and daily hydration targets.
- **`user_weight_logs`**: Progressive bodyweight tracking.
- **`exercises`**: 18 movement library with GIFs, breathing cues, and pro tips.
- **`exercise_dos`** & **`exercise_donts`**: Step-by-step proper technique and common user mistakes.
- **`workout_splits`**, **`workout_plan_days`**, **`workout_plan_exercises`**: 7-day routine calendar across Beginner, Intermediate, and Advanced tiers.
- **`user_workout_completions`**: Checkmark tracking per routine.
- **`user_daily_nutrition`** & **`user_meal_logs`**: Calorie, protein, carbs, fat, and hydration tracking.
- **`diet_templates`** & **`diet_template_meals`**: 6 meal plans (Balanced, High-Protein, Fat-Loss, Vegetarian, Vegan, Keto).
- **`reviews`**: Community ratings and helpful upvotes.
- **`contact_messages`**: Consultation inquiries.
- **`motivational_quotes`**: Daily motivation library.

---

## 📡 Key REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health & MySQL connection status |
| `POST` | `/api/auth/signin` | Athlete sign in / demo account selection |
| `GET` | `/api/users/:email` | Retrieve athlete profile and weight progression |
| `POST` | `/api/users/:email/weight` | Log bodyweight (triggers automatic BMI recalculation) |
| `GET` | `/api/planner/:email` | Get weekly workout completion checkmarks |
| `POST` | `/api/planner/:email/toggle` | Toggle completion status for an exercise |
| `GET` | `/api/nutrition/:email` | Retrieve today's meals, calorie totals, and water intake |
| `POST` | `/api/nutrition/:email/meals` | Log a custom or quick meal item |
| `POST` | `/api/nutrition/:email/water` | Log hydration (+250ml, +500ml) or reset |
| `GET` | `/api/exercises` | Retrieve exercise library with Do's & Don'ts |
| `GET` | `/api/reviews` | Retrieve community reviews with star rating breakdown |
| `POST` | `/api/reviews` | Submit a new community review |
| `POST` | `/api/contact` | Submit a coaching consultation message |
