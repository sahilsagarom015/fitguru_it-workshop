-- ============================================================
-- FITNESS GUIDE (FIT GURU) - RELATIONAL DATABASE SCHEMA (MySQL 8.0+)
-- Character Set: utf8mb4, Collation: utf8mb4_unicode_ci
-- ============================================================

CREATE DATABASE IF NOT EXISTS `fitguru_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `fitguru_db`;

-- Disable foreign key checks during schema rebuild
SET FOREIGN_KEY_CHECKS = 0;
  
-- ------------------------------------------------------------
-- Drop existing views and tables if rebuilding
-- ------------------------------------------------------------
DROP VIEW IF EXISTS `view_user_summary`;
DROP VIEW IF EXISTS `view_weekly_routine_details`;
DROP VIEW IF EXISTS `view_reviews_breakdown`;
DROP VIEW IF EXISTS `view_exercise_library`;

DROP TABLE IF EXISTS `user_workout_completions`;
DROP TABLE IF EXISTS `user_meal_logs`;
DROP TABLE IF EXISTS `user_daily_nutrition`;
DROP TABLE IF EXISTS `user_weight_logs`;
DROP TABLE IF EXISTS `workout_plan_exercises`;
DROP TABLE IF EXISTS `workout_plan_days`;
DROP TABLE IF EXISTS `workout_splits`;
DROP TABLE IF EXISTS `diet_template_meals`;
DROP TABLE IF EXISTS `diet_templates`;
DROP TABLE IF EXISTS `exercise_donts`;
DROP TABLE IF EXISTS `exercise_dos`;
DROP TABLE IF EXISTS `exercises`;
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `contact_messages`;
DROP TABLE IF EXISTS `motivational_quotes`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 1. TABLE: users (Athlete Profiles & Metabolic Parameters)
-- ============================================================
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `age` TINYINT UNSIGNED NOT NULL DEFAULT 25,
  `gender` ENUM('male', 'female', 'other') NOT NULL DEFAULT 'male',
  `weight_kg` DECIMAL(5,2) NOT NULL DEFAULT 70.00,
  `height_cm` DECIMAL(5,2) NOT NULL DEFAULT 175.00,
  `goal` ENUM('lose', 'muscle', 'maintain', 'gain') NOT NULL DEFAULT 'muscle',
  `fitness_level` ENUM('beginner', 'intermediate', 'advanced') NOT NULL DEFAULT 'intermediate',
  `activity_multiplier` DECIMAL(4,3) NOT NULL DEFAULT 1.550,
  `bmi` DECIMAL(4,1) NOT NULL DEFAULT 22.9,
  `bmi_category` VARCHAR(50) NOT NULL DEFAULT 'Normal',
  `bmr_kcal` INT UNSIGNED NOT NULL DEFAULT 1680,
  `tdee_kcal` INT UNSIGNED NOT NULL DEFAULT 2400,
  `calorie_target_kcal` INT UNSIGNED NOT NULL DEFAULT 2200,
  `water_target_ml` INT UNSIGNED NOT NULL DEFAULT 2800,
  `rest_day` ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL DEFAULT 'Sunday',
  `avatar_initial` CHAR(1) GENERATED ALWAYS AS (UPPER(SUBSTRING(`full_name`, 1, 1))) STORED,
  `joined_date` VARCHAR(50) NOT NULL DEFAULT 'October 2026',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`),
  INDEX `idx_users_goal` (`goal`),
  INDEX `idx_users_fitness_level` (`fitness_level`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 2. TABLE: user_weight_logs (Bodyweight Progression Over Time)
-- ============================================================
CREATE TABLE `user_weight_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `weight_kg` DECIMAL(5,2) NOT NULL,
  `log_date` VARCHAR(30) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_weight_user` (`user_id`),
  CONSTRAINT `fk_weight_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 3. TABLE: exercises (Comprehensive Movement Library)
-- ============================================================
CREATE TABLE `exercises` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL UNIQUE,
  `category` ENUM('Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body') NOT NULL,
  `difficulty` ENUM('Beginner', 'Intermediate', 'Advanced') NOT NULL DEFAULT 'Beginner',
  `primary_muscle` VARCHAR(150) NOT NULL,
  `secondary_muscles` VARCHAR(255) NOT NULL,
  `gif_url` VARCHAR(500) NOT NULL,
  `breathing_cue` TEXT NOT NULL,
  `pro_tip` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_exercise_category` (`category`),
  INDEX `idx_exercise_difficulty` (`difficulty`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 4. TABLE: exercise_dos (Step-by-Step Form & Technique Cues)
-- ============================================================
CREATE TABLE `exercise_dos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `exercise_id` INT NOT NULL,
  `step_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `instruction` TEXT NOT NULL,
  INDEX `idx_dos_exercise` (`exercise_id`),
  CONSTRAINT `fk_dos_exercise` FOREIGN KEY (`exercise_id`)
    REFERENCES `exercises` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 5. TABLE: exercise_donts (Common User Mistakes & Injury Hazards)
-- ============================================================
CREATE TABLE `exercise_donts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `exercise_id` INT NOT NULL,
  `step_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `mistake` TEXT NOT NULL,
  INDEX `idx_donts_exercise` (`exercise_id`),
  CONSTRAINT `fk_donts_exercise` FOREIGN KEY (`exercise_id`)
    REFERENCES `exercises` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 6. TABLE: workout_splits (Program Split Definitions)
-- ============================================================
CREATE TABLE `workout_splits` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `level` ENUM('beginner', 'intermediate', 'advanced') NOT NULL UNIQUE,
  `split_name` VARCHAR(180) NOT NULL,
  `description` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 7. TABLE: workout_plan_days (7-Day Schedule Per Split)
-- ============================================================
CREATE TABLE `workout_plan_days` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `split_id` INT NOT NULL,
  `day_name` ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL,
  `session_title` VARCHAR(180) NOT NULL,
  `duration` VARCHAR(40) NOT NULL DEFAULT '45 mins',
  `calories_burned_range` VARCHAR(60) NOT NULL DEFAULT '350 kcal',
  `is_rest_day` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_split_day` (`split_id`, `day_name`),
  INDEX `idx_plan_split` (`split_id`),
  CONSTRAINT `fk_plan_split` FOREIGN KEY (`split_id`)
    REFERENCES `workout_splits` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 8. TABLE: workout_plan_exercises (Daily Exercise Assignments)
-- ============================================================
CREATE TABLE `workout_plan_exercises` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `plan_day_id` INT NOT NULL,
  `exercise_id` INT NOT NULL,
  `exercise_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `sets` VARCHAR(20) NOT NULL DEFAULT '3',
  `reps` VARCHAR(30) NOT NULL DEFAULT '10-12',
  `rest_interval` VARCHAR(30) NOT NULL DEFAULT '60s',
  INDEX `idx_plan_day` (`plan_day_id`),
  INDEX `idx_plan_exercise` (`exercise_id`),
  CONSTRAINT `fk_plan_day` FOREIGN KEY (`plan_day_id`)
    REFERENCES `workout_plan_days` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_plan_exercise` FOREIGN KEY (`exercise_id`)
    REFERENCES `exercises` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 9. TABLE: user_workout_completions (Athlete Daily Checkmarks)
-- ============================================================
CREATE TABLE `user_workout_completions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `day_name` ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL,
  `exercise_index` TINYINT UNSIGNED NOT NULL,
  `is_completed` BOOLEAN NOT NULL DEFAULT TRUE,
  `completed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_user_day_exercise` (`user_id`, `day_name`, `exercise_index`),
  INDEX `idx_completion_user` (`user_id`),
  CONSTRAINT `fk_completion_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 10. TABLE: user_daily_nutrition (Daily Water & Calorie Targets)
-- ============================================================
CREATE TABLE `user_daily_nutrition` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `log_date` DATE NOT NULL,
  `water_ml` INT UNSIGNED NOT NULL DEFAULT 0,
  `water_target_ml` INT UNSIGNED NOT NULL DEFAULT 2800,
  `calorie_target_kcal` INT UNSIGNED NOT NULL DEFAULT 2200,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_user_date_nutrition` (`user_id`, `log_date`),
  INDEX `idx_nutrition_user` (`user_id`),
  CONSTRAINT `fk_nutrition_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 11. TABLE: user_meal_logs (Meal Entries & Macronutrient Log)
-- ============================================================
CREATE TABLE `user_meal_logs` (
  `id` VARCHAR(64) PRIMARY KEY,
  `user_id` INT NOT NULL,
  `meal_type` VARCHAR(50) NOT NULL DEFAULT 'Lunch',
  `food_name` VARCHAR(150) NOT NULL,
  `calories` INT UNSIGNED NOT NULL,
  `protein_g` INT UNSIGNED NOT NULL DEFAULT 0,
  `carbs_g` INT UNSIGNED NOT NULL DEFAULT 0,
  `fat_g` INT UNSIGNED NOT NULL DEFAULT 0,
  `log_date` DATE NOT NULL,
  `time_str` VARCHAR(20) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_meal_user` (`user_id`),
  INDEX `idx_meal_date` (`log_date`),
  CONSTRAINT `fk_meal_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 12. TABLE: diet_templates (Suggested Diet Plans & Presets)
-- ============================================================
CREATE TABLE `diet_templates` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `diet_key` VARCHAR(50) NOT NULL UNIQUE,
  `title` VARCHAR(220) NOT NULL,
  `total_calories_str` VARCHAR(50) NOT NULL,
  `total_protein_str` VARCHAR(30) NOT NULL,
  `total_carbs_str` VARCHAR(30) NOT NULL,
  `total_fat_str` VARCHAR(30) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 13. TABLE: diet_template_meals (Individual Meal Presets)
-- ============================================================
CREATE TABLE `diet_template_meals` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `diet_template_id` INT NOT NULL,
  `meal_timing` VARCHAR(80) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `description` TEXT NOT NULL,
  `calories_str` VARCHAR(30) NOT NULL,
  `protein_str` VARCHAR(30) NOT NULL,
  `carbs_str` VARCHAR(30) NOT NULL,
  `fat_str` VARCHAR(30) NOT NULL,
  `meal_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  INDEX `idx_diet_template` (`diet_template_id`),
  CONSTRAINT `fk_diet_template` FOREIGN KEY (`diet_template_id`)
    REFERENCES `diet_templates` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 14. TABLE: reviews (Community Reviews, Ratings & Feedback)
-- ============================================================
CREATE TABLE `reviews` (
  `id` VARCHAR(64) PRIMARY KEY,
  `user_id` INT NULL,
  `author_name` VARCHAR(120) NOT NULL,
  `goal` VARCHAR(80) NOT NULL DEFAULT 'General Fitness',
  `stars` TINYINT UNSIGNED NOT NULL DEFAULT 5,
  `date_str` VARCHAR(50) NOT NULL DEFAULT 'Recently',
  `comment` TEXT NOT NULL,
  `helpful_votes` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_reviews_stars` (`stars`),
  INDEX `idx_reviews_user` (`user_id`),
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_reviews_stars` CHECK (`stars` BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 15. TABLE: contact_messages (Athlete Support & Coach Inquiries)
-- ============================================================
CREATE TABLE `contact_messages` (
  `id` VARCHAR(64) PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('new', 'in_progress', 'resolved') NOT NULL DEFAULT 'new',
  `received_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 16. TABLE: motivational_quotes (Daily Inspirational Quotes)
-- ============================================================
CREATE TABLE `motivational_quotes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `quote_text` TEXT NOT NULL,
  `author` VARCHAR(120) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 17. VIEWS FOR REPORTING & ANALYTICS
-- ============================================================

-- View A: Comprehensive User Dashboard Summary
CREATE OR REPLACE VIEW `view_user_summary` AS
SELECT 
  u.`id` AS `user_id`,
  u.`email`,
  u.`full_name`,
  u.`age`,
  u.`gender`,
  u.`weight_kg`,
  u.`height_cm`,
  u.`bmi`,
  u.`bmi_category`,
  u.`goal`,
  u.`fitness_level`,
  u.`calorie_target_kcal`,
  u.`water_target_ml`,
  u.`rest_day`,
  (SELECT COUNT(*) FROM `user_weight_logs` wl WHERE wl.`user_id` = u.`id`) AS `total_weight_logs`,
  (SELECT COUNT(*) FROM `user_meal_logs` ml WHERE ml.`user_id` = u.`id` AND ml.`log_date` = CURDATE()) AS `today_logged_meals`,
  COALESCE((SELECT SUM(ml.`calories`) FROM `user_meal_logs` ml WHERE ml.`user_id` = u.`id` AND ml.`log_date` = CURDATE()), 0) AS `today_consumed_calories`,
  COALESCE((SELECT SUM(ml.`protein_g`) FROM `user_meal_logs` ml WHERE ml.`user_id` = u.`id` AND ml.`log_date` = CURDATE()), 0) AS `today_consumed_protein_g`,
  COALESCE((SELECT dn.`water_ml` FROM `user_daily_nutrition` dn WHERE dn.`user_id` = u.`id` AND dn.`log_date` = CURDATE()), 0) AS `today_water_ml`,
  (SELECT COUNT(*) FROM `user_workout_completions` wc WHERE wc.`user_id` = u.`id` AND wc.`is_completed` = 1) AS `total_exercises_completed`
FROM `users` u;

-- View B: Weekly Routine Full View (Split, Day, and Exercises)
CREATE OR REPLACE VIEW `view_weekly_routine_details` AS
SELECT 
  ws.`level` AS `split_level`,
  ws.`split_name`,
  wpd.`day_name`,
  wpd.`session_title`,
  wpd.`duration`,
  wpd.`calories_burned_range`,
  wpd.`is_rest_day`,
  wpe.`exercise_order`,
  wpe.`sets`,
  wpe.`reps`,
  wpe.`rest_interval`,
  e.`name` AS `exercise_name`,
  e.`category` AS `exercise_category`,
  e.`difficulty` AS `exercise_difficulty`,
  e.`primary_muscle`,
  e.`secondary_muscles`,
  e.`gif_url`,
  e.`breathing_cue`,
  e.`pro_tip`
FROM `workout_splits` ws
JOIN `workout_plan_days` wpd ON ws.`id` = wpd.`split_id`
LEFT JOIN `workout_plan_exercises` wpe ON wpd.`id` = wpe.`plan_day_id`
LEFT JOIN `exercises` e ON wpe.`exercise_id` = e.`id`
ORDER BY ws.`id`, FIELD(wpd.`day_name`, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'), wpe.`exercise_order`;

-- View C: Community Reviews Breakdown Statistics
CREATE OR REPLACE VIEW `view_reviews_breakdown` AS
SELECT 
  COUNT(*) AS `total_reviews`,
  ROUND(AVG(`stars`), 1) AS `average_rating`,
  SUM(CASE WHEN `stars` = 5 THEN 1 ELSE 0 END) AS `five_star_count`,
  SUM(CASE WHEN `stars` = 4 THEN 1 ELSE 0 END) AS `four_star_count`,
  SUM(CASE WHEN `stars` = 3 THEN 1 ELSE 0 END) AS `three_star_count`,
  SUM(CASE WHEN `stars` = 2 THEN 1 ELSE 0 END) AS `two_star_count`,
  SUM(CASE WHEN `stars` = 1 THEN 1 ELSE 0 END) AS `one_star_count`
FROM `reviews`;

-- ============================================================
-- 18. TRIGGERS
-- ============================================================

DELIMITER $$

-- Trigger: When a new weight is logged, auto-update the user's current weight and BMI
CREATE TRIGGER `trg_after_weight_log_insert`
AFTER INSERT ON `user_weight_logs`
FOR EACH ROW
BEGIN
  DECLARE v_height_m DECIMAL(5,2);
  DECLARE v_new_bmi DECIMAL(4,1);
  DECLARE v_new_cat VARCHAR(50);
  DECLARE v_age TINYINT;
  DECLARE v_gender VARCHAR(10);
  DECLARE v_activity DECIMAL(4,3);
  DECLARE v_goal VARCHAR(20);
  DECLARE v_bmr INT;
  DECLARE v_tdee INT;
  DECLARE v_cal_target INT;

  SELECT `height_cm` / 100, `age`, `gender`, `activity_multiplier`, `goal`
    INTO v_height_m, v_age, v_gender, v_activity, v_goal
    FROM `users` WHERE `id` = NEW.`user_id`;

  IF v_height_m > 0 THEN
    SET v_new_bmi = ROUND(NEW.`weight_kg` / (v_height_m * v_height_m), 1);

    IF v_new_bmi < 18.5 THEN
      SET v_new_cat = 'Underweight';
    ELSEIF v_new_bmi >= 25.0 AND v_new_bmi < 29.9 THEN
      SET v_new_cat = 'Overweight';
    ELSEIF v_new_bmi >= 30.0 THEN
      SET v_new_cat = 'Obesity';
    ELSE
      SET v_new_cat = 'Normal';
    END IF;

    -- Recalculate Mifflin-St Jeor BMR
    SET v_bmr = ROUND((10 * NEW.`weight_kg`) + (6.25 * (v_height_m * 100)) - (5 * v_age) + IF(v_gender = 'male', 5, -161));
    SET v_tdee = ROUND(v_bmr * v_activity);

    IF v_goal = 'lose' THEN
      SET v_cal_target = v_tdee - 500;
    ELSEIF v_goal = 'muscle' OR v_goal = 'gain' THEN
      SET v_cal_target = v_tdee + 350;
    ELSE
      SET v_cal_target = v_tdee;
    END IF;

    UPDATE `users`
    SET `weight_kg` = NEW.`weight_kg`,
        `bmi` = v_new_bmi,
        `bmi_category` = v_new_cat,
        `bmr_kcal` = v_bmr,
        `tdee_kcal` = v_tdee,
        `calorie_target_kcal` = v_cal_target,
        `water_target_ml` = ROUND(NEW.`weight_kg` * 38)
    WHERE `id` = NEW.`user_id`;
  END IF;
END$$

DELIMITER ;
