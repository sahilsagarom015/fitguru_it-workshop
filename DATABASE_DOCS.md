# 🏋️ Fit Guru — MySQL 8.0+ Relational Database Architecture

Welcome to the **Fit Guru (Fitness Guide)** database documentation. This project utilizes an enterprise-grade MySQL relational database (`fitguru_db`) designed in 3rd Normal Form (3NF) to support athlete biometrics, progressive overload routines, exercise technique tutorials, nutrition & hydration tracking, and community reviews.

---

## 📌 1. Database Specifications

| Specification | Configuration |
| :--- | :--- |
| **Database Name** | `fitguru_db` |
| **Database Engine** | MySQL 8.0+ / MariaDB 10.4+ (InnoDB Engine) |
| **Character Set** | `utf8mb4` (Full Unicode including emojis) |
| **Collation** | `utf8mb4_unicode_ci` |
| **Foreign Keys** | Enabled with cascading deletes on child records |
| **Auto Calculations** | MySQL Triggers (`trg_after_weight_log_insert`) |
| **Reporting Layer** | Pre-built SQL Analytical Views |

---

## 🗂️ 2. Relational Schema Architecture (16 Tables)

### **A. Core Athletes & Biometrics**

#### 1. `users`
Stores athlete registration, personal attributes, metabolic rates, and training goals.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`): Unique athlete ID.
* **`email`** (`VARCHAR(255) NOT NULL UNIQUE`): Athlete email account.
* **`password_hash`** (`VARCHAR(255)`): Hashed credentials (optional for SSO).
* **`full_name`** (`VARCHAR(120) NOT NULL`): Athlete display name.
* **`age`** (`TINYINT UNSIGNED NOT NULL DEFAULT 25`): Age in years.
* **`gender`** (`ENUM('male', 'female', 'other')`): Biological sex for BMR calculation.
* **`weight_kg`** (`DECIMAL(5,2) NOT NULL DEFAULT 70.00`): Current bodyweight in kilograms.
* **`height_cm`** (`DECIMAL(5,2) NOT NULL DEFAULT 175.00`): Stature in centimeters.
* **`goal`** (`ENUM('lose', 'muscle', 'maintain', 'gain')`): Caloric objective.
* **`fitness_level`** (`ENUM('beginner', 'intermediate', 'advanced')`): Training split tier.
* **`activity_multiplier`** (`DECIMAL(4,3) NOT NULL DEFAULT 1.550`): TDEE multiplier.
* **`bmi`** (`DECIMAL(4,1)`): Body Mass Index ($kg / m^2$).
* **`bmi_category`** (`VARCHAR(50)`): Underweight, Normal, Overweight, Obesity.
* **`bmr_kcal`** (`INT UNSIGNED`): Basal Metabolic Rate via Mifflin-St Jeor equation.
* **`tdee_kcal`** (`INT UNSIGNED`): Total Daily Energy Expenditure.
* **`calorie_target_kcal`** (`INT UNSIGNED`): Daily caloric budget adjusted for goal.
* **`water_target_ml`** (`INT UNSIGNED`): Daily hydration requirement ($weight \times 38\text{ml}$).
* **`rest_day`** (`ENUM('Monday'...'Sunday') DEFAULT 'Sunday'`): Designated weekly recovery day.
* **`avatar_initial`** (`CHAR(1)` Generated column): First initial uppercase.
* **`joined_date`** (`VARCHAR(50)`): Date of joining.
* **`created_at`**, **`updated_at`**: Timestamps.

#### 2. `user_weight_logs`
Tracks periodic bodyweight measurements to plot progress curves.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`user_id`** (`INT NOT NULL` $\rightarrow$ `users.id` `ON DELETE CASCADE`)
* **`weight_kg`** (`DECIMAL(5,2) NOT NULL`)
* **`log_date`** (`VARCHAR(30) NOT NULL`): Display label (e.g., "Sep 25", "Today")
* **`created_at`** (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`)

---

### **B. Exercise Library & Biomechanics**

#### 3. `exercises`
The movement directory with primary/secondary muscles and media URLs.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`name`** (`VARCHAR(120) NOT NULL UNIQUE`): Movement title (e.g., "Bench Press", "Deadlift")
* **`category`** (`ENUM('Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body')`)
* **`difficulty`** (`ENUM('Beginner', 'Intermediate', 'Advanced')`)
* **`primary_muscle`** (`VARCHAR(150)`): Main anatomical driver.
* **`secondary_muscles`** (`VARCHAR(255)`): Synergist muscle groups.
* **`gif_url`** (`VARCHAR(500)`): Animated GIF demonstrating movement mechanics.
* **`breathing_cue`** (`TEXT`): Diaphragmatic inhalation/exhalation guidelines.
* **`pro_tip`** (`TEXT`): Expert coaching cues.

#### 4. `exercise_dos`
Normalized table for step-by-step proper execution cues.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`exercise_id`** (`INT NOT NULL` $\rightarrow$ `exercises.id` `ON DELETE CASCADE`)
* **`step_order`** (`TINYINT UNSIGNED NOT NULL DEFAULT 1`)
* **`instruction`** (`TEXT NOT NULL`)

#### 5. `exercise_donts`
Normalized table for common mistakes, biomechanical flaws, and injury hazards.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`exercise_id`** (`INT NOT NULL` $\rightarrow$ `exercises.id` `ON DELETE CASCADE`)
* **`step_order`** (`TINYINT UNSIGNED NOT NULL DEFAULT 1`)
* **`mistake`** (`TEXT NOT NULL`)

---

### **C. 7-Day Workout Routines & Tracking**

#### 6. `workout_splits`
High-level routine templates.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`level`** (`ENUM('beginner', 'intermediate', 'advanced') UNIQUE`)
* **`split_name`** (`VARCHAR(180) NOT NULL`)
* **`description`** (`TEXT`)

#### 7. `workout_plan_days`
Daily breakdown (Monday through Sunday) for each split.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`split_id`** (`INT NOT NULL` $\rightarrow$ `workout_splits.id` `ON DELETE CASCADE`)
* **`day_name`** (`ENUM('Monday'...'Sunday') NOT NULL`)
* **`session_title`** (`VARCHAR(180) NOT NULL`): e.g., "Push Day: Chest, Delts & Triceps"
* **`duration`** (`VARCHAR(40)`): e.g., "55 mins"
* **`calories_burned_range`** (`VARCHAR(60)`): e.g., "420-500 kcal"
* **`is_rest_day`** (`BOOLEAN NOT NULL DEFAULT FALSE`)
* **UNIQUE KEY**: (`split_id`, `day_name`)

#### 8. `workout_plan_exercises`
Junction table mapping exercises to days with set/rep prescriptions.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`plan_day_id`** (`INT NOT NULL` $\rightarrow$ `workout_plan_days.id` `ON DELETE CASCADE`)
* **`exercise_id`** (`INT NOT NULL` $\rightarrow$ `exercises.id` `ON DELETE CASCADE`)
* **`exercise_order`** (`TINYINT UNSIGNED NOT NULL DEFAULT 1`)
* **`sets`** (`VARCHAR(20) NOT NULL`): e.g., "4"
* **`reps`** (`VARCHAR(30) NOT NULL`): e.g., "8-10" or "AMRAP"
* **`rest_interval`** (`VARCHAR(30) NOT NULL`): e.g., "90s"

#### 9. `user_workout_completions`
Records individual exercise checkmarks when an athlete completes an exercise.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`user_id`** (`INT NOT NULL` $\rightarrow$ `users.id` `ON DELETE CASCADE`)
* **`day_name`** (`ENUM('Monday'...'Sunday') NOT NULL`)
* **`exercise_index`** (`TINYINT UNSIGNED NOT NULL`): 0-indexed position within routine
* **`is_completed`** (`BOOLEAN NOT NULL DEFAULT TRUE`)
* **`completed_at`** (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`)
* **UNIQUE KEY**: (`user_id`, `day_name`, `exercise_index`)

---

### **D. Nutrition, Meals & Hydration**

#### 10. `user_daily_nutrition`
Daily hydration and energy summary per athlete.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`user_id`** (`INT NOT NULL` $\rightarrow$ `users.id` `ON DELETE CASCADE`)
* **`log_date`** (`DATE NOT NULL`)
* **`water_ml`** (`INT UNSIGNED NOT NULL DEFAULT 0`)
* **`water_target_ml`** (`INT UNSIGNED NOT NULL DEFAULT 2800`)
* **`calorie_target_kcal`** (`INT UNSIGNED NOT NULL DEFAULT 2200`)
* **UNIQUE KEY**: (`user_id`, `log_date`)

#### 11. `user_meal_logs`
Granular food items logged throughout the day.
* **`id`** (`VARCHAR(64) PRIMARY KEY`): Unique meal ID (e.g. `meal-1728800000`)
* **`user_id`** (`INT NOT NULL` $\rightarrow$ `users.id` `ON DELETE CASCADE`)
* **`meal_type`** (`VARCHAR(50)`): "Breakfast", "Lunch", "Dinner", "Snack", "Quick Log"
* **`food_name`** (`VARCHAR(150) NOT NULL`)
* **`calories`** (`INT UNSIGNED NOT NULL`)
* **`protein_g`** (`INT UNSIGNED DEFAULT 0`)
* **`carbs_g`** (`INT UNSIGNED DEFAULT 0`)
* **`fat_g`** (`INT UNSIGNED DEFAULT 0`)
* **`log_date`** (`DATE NOT NULL`)
* **`time_str`** (`VARCHAR(20) NOT NULL`)

#### 12. `diet_templates`
Structured dietary meal plans (Balanced, High-Protein, Fat-Loss, Vegetarian, Vegan, Keto).
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`diet_key`** (`VARCHAR(50) NOT NULL UNIQUE`)
* **`title`** (`VARCHAR(220) NOT NULL`)
* **`total_calories_str`**, **`total_protein_str`**, **`total_carbs_str`**, **`total_fat_str`**

#### 13. `diet_template_meals`
Individual scheduled meals belonging to each template plan.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`diet_template_id`** (`INT NOT NULL` $\rightarrow$ `diet_templates.id` `ON DELETE CASCADE`)
* **`meal_timing`** (`VARCHAR(80) NOT NULL`): e.g., "🌅 Breakfast (7:30 AM)"
* **`title`** (`VARCHAR(180) NOT NULL`)
* **`description`** (`TEXT NOT NULL`)
* **`calories_str`**, **`protein_str`**, **`carbs_str`**, **`fat_str`**
* **`meal_order`** (`TINYINT UNSIGNED NOT NULL DEFAULT 1`)

---

### **E. Social, Reviews & Communications**

#### 14. `reviews`
Community ratings, testimonials, and verified athlete feedback.
* **`id`** (`VARCHAR(64) PRIMARY KEY`): e.g. `rev-1`
* **`user_id`** (`INT NULL` $\rightarrow$ `users.id` `ON DELETE SET NULL`)
* **`author_name`** (`VARCHAR(120) NOT NULL`)
* **`goal`** (`VARCHAR(80) NOT NULL`)
* **`stars`** (`TINYINT UNSIGNED NOT NULL CHECK (stars BETWEEN 1 AND 5)`)
* **`date_str`** (`VARCHAR(50) NOT NULL`)
* **`comment`** (`TEXT NOT NULL`)
* **`helpful_votes`** (`INT UNSIGNED NOT NULL DEFAULT 0`)

#### 15. `contact_messages`
Inquiries submitted through the advisory coaches consultation form.
* **`id`** (`VARCHAR(64) PRIMARY KEY`)
* **`name`** (`VARCHAR(120) NOT NULL`)
* **`email`** (`VARCHAR(255) NOT NULL`)
* **`message`** (`TEXT NOT NULL`)
* **`status`** (`ENUM('new', 'in_progress', 'resolved') DEFAULT 'new'`)
* **`received_at`** (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`)

#### 16. `motivational_quotes`
Daily discipline and athletic quotes repository.
* **`id`** (`INT AUTO_INCREMENT PRIMARY KEY`)
* **`quote_text`** (`TEXT NOT NULL`)
* **`author`** (`VARCHAR(120) NOT NULL`)

---

## ⚡ 3. SQL Views & Triggers

### **A. View: `view_user_summary`**
Aggregates an athlete's biometrics, today's calories consumed, today's water intake, and completed workouts into a single fast query:
```sql
SELECT * FROM view_user_summary WHERE user_id = 1;
```

### **B. View: `view_weekly_routine_details`**
Joins `workout_splits`, `workout_plan_days`, and `workout_plan_exercises` with the movement library and GIF demonstrations.

### **C. View: `view_reviews_breakdown`**
Calculates average star rating, total review count, and percentage distribution across 1 to 5 stars.

### **D. Trigger: `trg_after_weight_log_insert`**
Fires automatically whenever a new bodyweight entry is inserted into `user_weight_logs`:
1. Updates `users.weight_kg`
2. Recalculates `users.bmi` and updates `users.bmi_category`
3. Recalculates Mifflin-St Jeor `bmr_kcal`
4. Recalculates `tdee_kcal` based on activity multiplier
5. Adjusts `calorie_target_kcal` for surplus/deficit
6. Recalculates daily water hydration target ($weight \times 38\text{ml}$)

---

## 🚀 4. How to Setup & Run the Database

### **Method 1: One-Command Automated Node.js Setup (Recommended)**
Make sure your MySQL server is running (e.g., via XAMPP, WAMP, or standalone MySQL service), then run:
```bash
npm run db:init
```
This script connects to MySQL, creates `fitguru_db`, creates all 16 tables, views, triggers, and populates the complete seed data.

---

### **Method 2: MySQL Command Line**
```bash
# 1. Login to MySQL and run schema
mysql -u root -p < schema.sql

# 2. Populate all seed data
mysql -u root -p fitguru_db < seed.sql
```

---

### **Method 3: phpMyAdmin / XAMPP / WAMP**
1. Open **phpMyAdmin** in your browser (`http://localhost/phpmyadmin`).
2. Click **Import** in the top menu.
3. Select `schema.sql` and click **Go**.
4. Select the newly created `fitguru_db` database on the left sidebar.
5. Click **Import**, select `seed.sql`, and click **Go**.

---

### **Method 4: MySQL Workbench**
1. Connect to your local MySQL instance.
2. Go to **File $\rightarrow$ Open SQL Script...** and choose `schema.sql`.
3. Click the ⚡ **Execute** button.
4. Open `seed.sql` and click the ⚡ **Execute** button.

---

## 📊 5. Useful Verification SQL Queries

```sql
-- 1. Check all users with calculated metabolic parameters
SELECT id, full_name, email, weight_kg, height_cm, bmi, bmi_category, calorie_target_kcal, water_target_ml 
FROM users;

-- 2. View full training routine for Intermediate Push Day
SELECT day_name, session_title, exercise_name, sets, reps, rest_interval, gif_url
FROM view_weekly_routine_details
WHERE split_level = 'intermediate' AND day_name = 'Monday';

-- 3. Check community reviews and average rating
SELECT * FROM view_reviews_breakdown;

-- 4. Check today's meals logged by user
SELECT u.full_name, ml.meal_type, ml.food_name, ml.calories, ml.protein_g, ml.time_str
FROM user_meal_logs ml
JOIN users u ON ml.user_id = u.id
WHERE ml.log_date = CURDATE();
```
