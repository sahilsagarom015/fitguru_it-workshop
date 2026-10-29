/* =========================================================
   EMBEDDED SQL ENGINE (Powered by sql.js WebAssembly SQLite)
   Provides live SQL query execution even if external MySQL
   daemon is offline, keeping tables & seed data active!
   ========================================================= */

const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

let SQL = null;
let dbInstance = null;
let isInitialized = false;

async function getDatabase() {
    if (dbInstance && isInitialized) {
        return dbInstance;
    }

    if (!SQL) {
        SQL = await initSqlJs();
    }

    dbInstance = new SQL.Database();

    // Initialize with tables and seed data
    const schemaSql = `
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            age INTEGER DEFAULT 25,
            gender TEXT DEFAULT 'male',
            weight_kg REAL DEFAULT 70.0,
            height_cm REAL DEFAULT 175.0,
            goal TEXT DEFAULT 'muscle',
            fitness_level TEXT DEFAULT 'intermediate',
            activity_multiplier REAL DEFAULT 1.55,
            bmi REAL DEFAULT 22.9,
            bmi_category TEXT DEFAULT 'Normal',
            bmr_kcal INTEGER DEFAULT 1680,
            tdee_kcal INTEGER DEFAULT 2400,
            calorie_target_kcal INTEGER DEFAULT 2200,
            water_target_ml INTEGER DEFAULT 2800,
            rest_day TEXT DEFAULT 'Sunday',
            joined_date TEXT DEFAULT 'October 2026'
        );

        CREATE TABLE IF NOT EXISTS user_weight_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            weight_kg REAL,
            log_date TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS exercises (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            category TEXT NOT NULL,
            difficulty TEXT DEFAULT 'Beginner',
            primary_muscle TEXT,
            secondary_muscles TEXT,
            gif_url TEXT,
            breathing_cue TEXT,
            pro_tip TEXT
        );

        CREATE TABLE IF NOT EXISTS exercise_dos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            exercise_id INTEGER,
            step_order INTEGER,
            instruction TEXT,
            FOREIGN KEY (exercise_id) REFERENCES exercises(id)
        );

        CREATE TABLE IF NOT EXISTS exercise_donts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            exercise_id INTEGER,
            step_order INTEGER,
            mistake TEXT,
            FOREIGN KEY (exercise_id) REFERENCES exercises(id)
        );

        CREATE TABLE IF NOT EXISTS workout_splits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            level TEXT UNIQUE NOT NULL,
            split_name TEXT NOT NULL,
            description TEXT
        );

        CREATE TABLE IF NOT EXISTS workout_plan_days (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            split_id INTEGER,
            day_name TEXT NOT NULL,
            session_title TEXT NOT NULL,
            duration TEXT,
            calories_burned_range TEXT,
            is_rest_day INTEGER DEFAULT 0,
            FOREIGN KEY (split_id) REFERENCES workout_splits(id)
        );

        CREATE TABLE IF NOT EXISTS workout_plan_exercises (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            plan_day_id INTEGER,
            exercise_id INTEGER,
            exercise_order INTEGER,
            sets TEXT,
            reps TEXT,
            rest_interval TEXT,
            FOREIGN KEY (plan_day_id) REFERENCES workout_plan_days(id),
            FOREIGN KEY (exercise_id) REFERENCES exercises(id)
        );

        CREATE TABLE IF NOT EXISTS user_workout_completions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            day_name TEXT NOT NULL,
            exercise_index INTEGER NOT NULL,
            is_completed INTEGER DEFAULT 1,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS user_daily_nutrition (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            log_date TEXT NOT NULL,
            water_ml INTEGER DEFAULT 0,
            water_target_ml INTEGER DEFAULT 2800,
            calorie_target_kcal INTEGER DEFAULT 2200,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS user_meal_logs (
            id TEXT PRIMARY KEY,
            user_id INTEGER,
            meal_type TEXT,
            food_name TEXT,
            calories INTEGER,
            protein_g INTEGER DEFAULT 0,
            carbs_g INTEGER DEFAULT 0,
            fat_g INTEGER DEFAULT 0,
            log_date TEXT,
            time_str TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS diet_templates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            diet_key TEXT UNIQUE NOT NULL,
            title TEXT NOT NULL,
            total_calories_str TEXT,
            total_protein_str TEXT,
            total_carbs_str TEXT,
            total_fat_str TEXT
        );

        CREATE TABLE IF NOT EXISTS diet_template_meals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            diet_template_id INTEGER,
            meal_timing TEXT,
            title TEXT,
            description TEXT,
            calories_str TEXT,
            protein_str TEXT,
            carbs_str TEXT,
            fat_str TEXT,
            meal_order INTEGER,
            FOREIGN KEY (diet_template_id) REFERENCES diet_templates(id)
        );

        CREATE TABLE IF NOT EXISTS reviews (
            id TEXT PRIMARY KEY,
            user_id INTEGER,
            author_name TEXT,
            goal TEXT,
            stars INTEGER,
            date_str TEXT,
            comment TEXT,
            helpful_votes INTEGER DEFAULT 0,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS contact_messages (
            id TEXT PRIMARY KEY,
            name TEXT,
            email TEXT,
            message TEXT,
            status TEXT DEFAULT 'new',
            received_at TEXT
        );

        CREATE TABLE IF NOT EXISTS motivational_quotes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            quote_text TEXT,
            author TEXT
        );
    `;

    dbInstance.run(schemaSql);

    // Populate initial records
    seedInitialRecords(dbInstance);

    isInitialized = true;
    return dbInstance;
}

function seedInitialRecords(db) {
    // 1. Users
    db.run(`
        INSERT OR IGNORE INTO users (id, email, full_name, age, gender, weight_kg, height_cm, goal, fitness_level, activity_multiplier, bmi, bmi_category, bmr_kcal, tdee_kcal, calorie_target_kcal, water_target_ml, rest_day, joined_date)
        VALUES
        (1, 'alex.fitness@gmail.com', 'Alex Vance', 26, 'male', 74.0, 178.0, 'muscle', 'intermediate', 1.55, 23.4, 'Normal', 1708, 2647, 2600, 2812, 'Sunday', 'September 2026'),
        (2, 'sarah.athlete@gmail.com', 'Sarah Jenkins', 28, 'female', 64.0, 165.0, 'lose', 'beginner', 1.375, 23.5, 'Normal', 1370, 1884, 1384, 2432, 'Wednesday', 'October 2026'),
        (3, 'marcus.coach@gmail.com', 'Marcus Cole', 32, 'male', 85.0, 182.0, 'gain', 'advanced', 1.725, 25.7, 'Overweight', 1833, 3162, 3512, 3230, 'Sunday', 'August 2026');
    `);

    // 2. Weight logs
    db.run(`
        INSERT INTO user_weight_logs (user_id, weight_kg, log_date) VALUES
        (1, 72.8, 'Sep 25'), (1, 73.4, 'Oct 02'), (1, 74.0, 'Today'),
        (2, 68.0, 'Sep 15'), (2, 66.2, 'Sep 28'), (2, 64.0, 'Today'),
        (3, 83.5, 'Sep 10'), (3, 84.2, 'Sep 25'), (3, 85.0, 'Today');
    `);

    // 3. Exercises
    db.run(`
        INSERT OR IGNORE INTO exercises (id, name, category, difficulty, primary_muscle, secondary_muscles, gif_url, breathing_cue, pro_tip) VALUES
        (1, 'Bench Press', 'Chest', 'Intermediate', 'Pectoralis Major', 'Triceps, Anterior Deltoids', 'https://static.exercisedb.dev/media/EIeI8Vf.gif', 'Inhale down; exhale drive.', 'Bend the bar in half.'),
        (2, 'Push-Ups', 'Chest', 'Beginner', 'Pectoralis Major', 'Triceps, Core, Deltoids', 'https://static.exercisedb.dev/media/I4hDWkc.gif', 'Inhale down; exhale press up.', 'Screw hands into floor.'),
        (3, 'Incline Dumbbell Press', 'Chest', 'Intermediate', 'Upper Chest', 'Front Delts, Triceps', 'https://static.exercisedb.dev/media/3TZduzM.gif', 'Inhale 2-sec descent; exhale press.', 'Squeeze biceps together at peak.'),
        (4, 'Deadlift', 'Back', 'Advanced', 'Hamstrings, Glutes, Erector Spinae', 'Lats, Traps, Core', 'https://static.exercisedb.dev/media/ila4NZS.gif', 'Belly breath & brace; exhale at lock.', 'Leg press floor away.'),
        (5, 'Barbell Row', 'Back', 'Intermediate', 'Latissimus Dorsi, Rhomboids', 'Biceps, Rear Delts', 'https://static.exercisedb.dev/media/eZyBC3j.gif', 'Exhale pull to belly; inhale lower.', 'Pull through elbows.'),
        (6, 'Pull-Ups', 'Back', 'Intermediate', 'Latissimus Dorsi', 'Biceps, Rhomboids', 'https://static.exercisedb.dev/media/lBDjFxJ.gif', 'Exhale pull chin over; inhale stretch.', 'Chest to bar.'),
        (7, 'Dumbbell Row', 'Back', 'Beginner', 'Lats, Upper Back', 'Biceps, Core', 'https://static.exercisedb.dev/media/BJ0Hz5L.gif', 'Exhale pull to hip; inhale lower.', 'Pause at top.'),
        (8, 'Bodyweight Squats', 'Legs', 'Beginner', 'Quadriceps, Glutes', 'Hamstrings, Calves', 'https://static.exercisedb.dev/media/zG0zs85.gif', 'Inhale sit; exhale stand.', 'Spread the floor with feet.'),
        (9, 'Romanian Deadlift', 'Legs', 'Intermediate', 'Hamstrings, Glutes', 'Lower Back, Core', 'https://static.exercisedb.dev/media/wQ2c4XD.gif', 'Inhale hinge hips back; exhale stand.', 'Strict horizontal hip travel.'),
        (10, 'Walking Lunges', 'Legs', 'Beginner', 'Quadriceps, Glutes', 'Hamstrings, Calves', 'https://static.exercisedb.dev/media/IZVHb27.gif', 'Inhale step; exhale push forward.', 'Stay on train tracks.'),
        (11, 'Calf Raise', 'Legs', 'Beginner', 'Gastrocnemius, Soleus', 'Tibialis Posterior', 'https://static.exercisedb.dev/media/bJYHBIN.gif', 'Exhale push up; inhale down.', 'Hold 1-sec top squeeze.'),
        (12, 'Dumbbell Shoulder Press', 'Shoulders', 'Intermediate', 'Deltoids', 'Triceps, Traps', 'https://static.exercisedb.dev/media/znQUdHY.gif', 'Inhale bottom; exhale press overhead.', 'Keep ribs pulled down.'),
        (13, 'Lateral Raises', 'Shoulders', 'Beginner', 'Lateral Deltoids', 'Trapezius', 'https://static.exercisedb.dev/media/DsgkuIt.gif', 'Exhale lift to parallel; inhale lower.', 'Lead with elbows.'),
        (14, 'Rear Delt Fly', 'Shoulders', 'Beginner', 'Posterior Deltoids', 'Rhomboids', 'https://static.exercisedb.dev/media/mu5Guxt.gif', 'Exhale sweep wide; inhale lower.', 'Pour pitchers at top.'),
        (15, 'Bicep Curls', 'Arms', 'Beginner', 'Biceps Brachii', 'Brachialis, Forearms', 'https://static.exercisedb.dev/media/NbVPDMW.gif', 'Exhale curl; inhale lower.', 'Keep elbows pinned.'),
        (16, 'Tricep Pushdown', 'Arms', 'Beginner', 'Triceps Brachii', 'Forearms', 'https://static.exercisedb.dev/media/gAwDzB3.gif', 'Exhale extend; inhale return.', 'Lock shoulder blades down.'),
        (17, 'Plank', 'Core', 'Beginner', 'Rectus Abdominis', 'Glutes, Lower Back', 'https://static.exercisedb.dev/media/mu5Guxt.gif', 'Steady diaphragmatic breathing.', 'Pull elbows to toes.'),
        (18, 'Mountain Climbers', 'Core', 'Beginner', 'Core, Hip Flexors', 'Shoulders, Calves', 'https://static.exercisedb.dev/media/RJgzwny.gif', 'Rhythmic 2-step breathing.', 'Drive knees with abs.');
    `);

    // 4. Splits
    db.run(`
        INSERT OR IGNORE INTO workout_splits (id, level, split_name, description) VALUES
        (1, 'beginner', 'Full-Body Fundamentals (3x Week + Active Recovery)', 'Foundational strength & motor patterns'),
        (2, 'intermediate', 'Upper / Lower / PPL Hypertrophy Split', 'Hypertrophy & progressive overload'),
        (3, 'advanced', 'High-Volume Power & Hypertrophy Split', 'Periodized strength & capacity');
    `);

    // 5. Diet Templates
    db.run(`
        INSERT OR IGNORE INTO diet_templates (id, diet_key, title, total_calories_str, total_protein_str, total_carbs_str, total_fat_str) VALUES
        (1, 'balanced', 'Balanced Macro Nutrition Plan (40C / 30P / 30F)', '2,000 kcal', '149g', '191g', '62g'),
        (2, 'highprotein', 'High-Protein Hypertrophy Fuel (35P / 45C / 20F)', '2,200 kcal', '204g', '188g', '59g'),
        (3, 'fatloss', 'Low-Calorie Shred Plan (<1,500 kcal)', '1,480 kcal', '159g', '78g', '47g'),
        (4, 'vegetarian', 'High-Protein Vegetarian Blueprint', '1,990 kcal', '143g', '212g', '56g'),
        (5, 'vegan', '100% Plant-Based High-Energy Plan', '2,000 kcal', '125g', '232g', '59g'),
        (6, 'keto', 'Keto / Low-Carb High-Fat Metabolic Plan', '1,990 kcal', '144g', '20g', '141g');
    `);

    // 6. Reviews
    db.run(`
        INSERT OR IGNORE INTO reviews (id, user_id, author_name, goal, stars, date_str, comment, helpful_votes) VALUES
        ('rev-1', 2, 'Sarah Jenkins', 'Weight Loss', 5, '2 days ago', 'Lost 14 kg in 4 months using the weekly planner and calorie tracker! The meal suggestions made prep so easy.', 24),
        ('rev-2', NULL, 'Rahul Verma', 'Form Correction', 5, '1 week ago', 'The exercise form guide is unbelievable! Fixed my shoulder impingement during bench press.', 38),
        ('rev-3', 1, 'Marcus Vance', 'Muscle Building', 5, '2 weeks ago', 'Followed the Intermediate PPL split for 10 weeks and added 4.5kg of lean mass.', 19),
        ('rev-4', NULL, 'Emily Watson', 'Consistency & Habit', 5, '3 weeks ago', 'The hydration wave animation and simple meal logging finally got me into a steady routine.', 15),
        ('rev-5', NULL, 'Carlos Rivera', 'Beginner Journey', 4, '1 month ago', 'Clean interface, great GIFs, and love the Dos & Donts format.', 12);
    `);

    // 7. Quotes
    db.run(`
        INSERT OR IGNORE INTO motivational_quotes (id, quote_text, author) VALUES
        (1, 'Discipline is choosing between what you want now and what you want most.', 'Abraham Lincoln'),
        (2, 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', 'Will Durant'),
        (3, 'The body achieves what the mind believes.', 'Napoleon Hill'),
        (4, 'Take care of your body. It is the only place you have to live.', 'Jim Rohn'),
        (5, 'Action is the foundational key to all success.', 'Pablo Picasso'),
        (6, 'No citizen has a right to be an amateur in the matter of physical training.', 'Socrates'),
        (7, 'Strength does not come from physical capacity. It comes from an indomitable will.', 'Mahatma Gandhi');
    `);

    // 8. Exercise Dos (Correct Form Cues)
    db.run(`
        INSERT OR IGNORE INTO exercise_dos (id, exercise_id, step_order, instruction) VALUES
        (1, 1, 1, 'Plant feet firmly on the ground and retract shoulder blades into the bench.'),
        (2, 1, 2, 'Maintain a slight natural arch in the lower back while keeping glutes pinned.'),
        (3, 1, 3, 'Lower the barbell under control to the lower-to-mid chest line.'),
        (4, 1, 4, 'Keep wrists straight and elbows tucked at roughly 45 to 70 degrees.'),
        (5, 2, 1, 'Place hands slightly wider than shoulder-width, fingers spread for ground grip.'),
        (6, 2, 2, 'Form a completely straight line from the crown of your head to your heels.'),
        (7, 2, 3, 'Engage glutes and brace your core as if holding an active plank.'),
        (8, 2, 4, 'Lower chest until it is approximately 2 inches above the floor.'),
        (9, 3, 1, 'Set bench to an incline of 30 to 45 degrees.'),
        (10, 3, 2, 'Drive dumbbells upward in a slight converging arc without banging them.'),
        (11, 3, 3, 'Keep shoulder blades pinned to the bench throughout the movement.'),
        (12, 3, 4, 'Lower dumbbells until you feel a deep, comfortable stretch across the upper chest.'),
        (13, 4, 1, 'Stand with feet hip-width apart, barbell directly over the midfoot.'),
        (14, 4, 2, 'Hinge hips back, grip the bar, and pull the slack out before lifting.'),
        (15, 4, 3, 'Brace core with a deep Valsalva breath and lock lats tight against ribs.'),
        (16, 4, 4, 'Drive feet through the floor, extending hips and knees simultaneously.'),
        (17, 5, 1, 'Hinge hips back to a 45 to 60-degree torso angle, spine neutral.'),
        (18, 5, 2, 'Pull barbell toward your lower abdomen / belly button.'),
        (19, 5, 3, 'Drive elbows straight back and squeeze shoulder blades together at the top.'),
        (20, 5, 4, 'Control the barbell down without letting shoulders round forward.'),
        (21, 6, 1, 'Grip the bar slightly wider than shoulder-width with overhand grip.'),
        (22, 6, 2, 'Start from a dead hang with active shoulders (depress scapulae first).'),
        (23, 6, 3, 'Drive elbows down and back until your chin clears the bar comfortably.'),
        (24, 6, 4, 'Control your descent through a full range of motion.'),
        (25, 7, 1, 'Support non-working knee and hand firmly on a flat bench.'),
        (26, 7, 2, 'Keep spine parallel to the floor with core lightly braced.'),
        (27, 7, 3, 'Pull dumbbell in an arc back toward your hip pocket.'),
        (28, 7, 4, 'Feel a full lat stretch at the bottom before initiating the next rep.'),
        (29, 8, 1, 'Set feet shoulder-width apart with toes turned out 15 to 30 degrees.'),
        (30, 8, 2, 'Initiate movement by unlocking hips and knees simultaneously.'),
        (31, 8, 3, 'Track knees out in the same direction as your toes.'),
        (32, 8, 4, 'Descend until hip crease is at or slightly below parallel with knees.'),
        (33, 9, 1, 'Stand with feet hip-width apart and a slight soft bend in knees.'),
        (34, 9, 2, 'Hinge hips backwards as if trying to touch the wall behind you.'),
        (35, 9, 3, 'Keep the barbell or dumbbells glued close against your legs.'),
        (36, 9, 4, 'Stop when hamstrings reach full stretch, usually just below kneecap level.'),
        (37, 10, 1, 'Take an ample step forward so both knees bend to 90 degrees.'),
        (38, 10, 2, 'Keep front knee stacked directly over the ankle.'),
        (39, 10, 3, 'Gently kiss the back knee to the floor with zero hard impact.'),
        (40, 10, 4, 'Push through the front heel to drive into the next step.'),
        (41, 11, 1, 'Place the balls of your feet on an elevated step or block.'),
        (42, 11, 2, 'Lower heels for a deep 2-second stretch below step level.'),
        (43, 11, 3, 'Drive all the way up onto the big toe for a peaked contraction.'),
        (44, 11, 4, 'Hold the top squeeze for a full 1-second pause.'),
        (45, 12, 1, 'Sit tall with back supported, or stand with glutes braced tight.'),
        (46, 12, 2, 'Start dumbbells at ear height with elbows tucked at roughly 60 degrees.'),
        (47, 12, 3, 'Press dumbbells overhead until arms are nearly straight without banging.'),
        (48, 12, 4, 'Control the descent slowly back down to shoulder height.'),
        (49, 13, 1, 'Stand with a slight forward hip hinge (10-15 degrees).'),
        (50, 13, 2, 'Lead with the elbows, maintaining a slight soft bend in arms.'),
        (51, 13, 3, 'Raise dumbbells to parallel with the floor (shoulder level).'),
        (52, 13, 4, 'Lower slowly over a 2-second negative count.'),
        (53, 14, 1, 'Hinge at the hips until torso is nearly parallel to the floor.'),
        (54, 14, 2, 'Keep a slight bend in elbows and maintain flat back alignment.'),
        (55, 14, 3, 'Sweep dumbbells out and slightly forward in a wide arc.'),
        (56, 14, 4, 'Squeeze rear deltoids at the top of the motion.'),
        (57, 15, 1, 'Keep elbows pinned firmly at your sides throughout the curl.'),
        (58, 15, 2, 'Supinate your wrists (turn palms upward) as you curl the dumbbell.'),
        (59, 15, 3, 'Squeeze biceps hard at the peak of the curl.'),
        (60, 15, 4, 'Lower dumbbells under total control until arms are fully extended.'),
        (61, 16, 1, 'Keep elbows tucked tightly at ribs with upper arms completely vertical.'),
        (62, 16, 2, 'Push cable attachment down until triceps contract into full lockout.'),
        (63, 16, 3, 'Spread rope ends apart at the bottom for extra contraction.'),
        (64, 16, 4, 'Allow hands to return to chest height for a full triceps stretch.'),
        (65, 17, 1, 'Rest on forearms with elbows stacked directly beneath shoulders.'),
        (66, 17, 2, 'Keep spine neutral: straight line from crown of head to heels.'),
        (67, 17, 3, 'Squeeze glutes tight and pull belly button up toward spine.'),
        (68, 17, 4, 'Actively push through elbows to prevent shoulder blades from collapsing.'),
        (69, 18, 1, 'Start in a solid high plank with wrists directly beneath shoulders.'),
        (70, 18, 2, 'Drive knees forward toward chest alternately with rhythm.'),
        (71, 18, 3, 'Keep hips low and level throughout the entire duration.'),
        (72, 18, 4, 'Maintain a steady, controlled pace without bouncing hips.');
    `);

    // 9. Exercise Don'ts (Mistakes to Avoid)
    db.run(`
        INSERT OR IGNORE INTO exercise_donts (id, exercise_id, step_order, mistake) VALUES
        (1, 1, 1, 'Flaring elbows straight out at 90 degrees (excessive shoulder impingement).'),
        (2, 1, 2, 'Bouncing the barbell forcefully off the ribcage or sternum.'),
        (3, 1, 3, 'Lifting hips and butt off the bench to generate false leverage.'),
        (4, 1, 4, 'Bending wrists backward, creating severe wrist joint strain.'),
        (5, 2, 1, 'Sagging hips and lumbar spine toward the floor.'),
        (6, 2, 2, 'Flaring elbows excessively out like chicken wings.'),
        (7, 2, 3, 'Craning the neck downward toward the floor rather than keeping it neutral.'),
        (8, 2, 4, 'Performing short, hurried half-reps without full lockout.'),
        (9, 3, 1, 'Setting bench incline above 45 degrees (shifts emphasis to shoulders).'),
        (10, 3, 2, 'Clanking the dumbbells violently together at the peak.'),
        (11, 3, 3, 'Allowing elbows to flare backwards behind the torso.'),
        (12, 3, 4, 'Lifting feet off the floor or squirming under load.'),
        (13, 4, 1, 'Rounding the lower back (lumbar flexion) under heavy load.'),
        (14, 4, 2, 'Allowing the barbell to drift forward away from the shins.'),
        (15, 4, 3, 'Hyperextending and leaning backward excessively at the lockout.'),
        (16, 4, 4, 'Jerking the barbell off the floor with slack in the arms.'),
        (17, 5, 1, 'Standing too upright, which turns the movement into a shrug.'),
        (18, 5, 2, 'Using aggressive torso momentum or jerking to heave the bar.'),
        (19, 5, 3, 'Letting wrists curl in (pull with the elbows, not wrists).'),
        (20, 5, 4, 'Rounding the thoracic or lumbar spine.'),
        (21, 6, 1, 'Kicking or kipping your legs to swing yourself up.'),
        (22, 6, 2, 'Reaching with your chin while keeping chest sunken.'),
        (23, 6, 3, 'Doing half-reps and avoiding the full extension at the bottom.'),
        (24, 6, 4, 'Rolling shoulders forward at the top of the rep.'),
        (25, 7, 1, 'Rotating the torso open violently toward the ceiling.'),
        (26, 7, 2, 'Pulling the weight straight up to the chest instead of back to hip.'),
        (27, 7, 3, 'Allowing the working shoulder to slouch downward completely unsupported.'),
        (28, 7, 4, 'Using momentum and swinging the dumbbell like a pendulum.'),
        (29, 8, 1, 'Letting knees cave inward (valgus collapse) on descent or ascent.'),
        (30, 8, 2, 'Allowing heels to lift off the floor (weight shifting onto toes).'),
        (31, 8, 3, 'Rounding the spine and folding chest forward.'),
        (32, 8, 4, 'Cutting depth short by stopping high.'),
        (33, 9, 1, 'Bending knees excessively into a conventional squat movement.'),
        (34, 9, 2, 'Rounding the lower back to reach lower to the floor.'),
        (35, 9, 3, 'Letting the weight drift far away from your legs.'),
        (36, 9, 4, 'Hyperextending the hips forward at the top.'),
        (37, 10, 1, 'Taking too short of a stride, causing the front knee to slam forward.'),
        (38, 10, 2, 'Letting the front knee wobble inward toward the centerline.'),
        (39, 10, 3, 'Slamming the rear knee hard against the ground.'),
        (40, 10, 4, 'Leaning the torso excessively far forward.'),
        (41, 11, 1, 'Bouncing rapidly at the bottom utilizing the Achilles tendon spring.'),
        (42, 11, 2, 'Bending knees back and forth to heave the weight.'),
        (43, 11, 3, 'Rolling weight onto the outer pinky edge of the foot.'),
        (44, 11, 4, 'Using heavy momentum rather than muscular control.'),
        (45, 12, 1, 'Arching lower back excessively to turn the press into an incline bench.'),
        (46, 12, 2, 'Flaring elbows 90 degrees out into the high-impingement zone.'),
        (47, 12, 3, 'Locking out elbows violently with jarring impact.'),
        (48, 12, 4, 'Dropping weights hurriedly without an eccentric phase.'),
        (49, 13, 1, 'Swinging hips or using body bounce to heave heavy dumbbells.'),
        (50, 13, 2, 'Shrugging traps up toward ears on every repetition.'),
        (51, 13, 3, 'Raising weights higher than shoulder level with hands above elbows.'),
        (52, 13, 4, 'Dropping weights quickly without fighting gravity.'),
        (53, 14, 1, 'Using heavy weights that force you to yank with your lower back.'),
        (54, 14, 2, 'Bending elbows to 90 degrees and turning it into a row.'),
        (55, 14, 3, 'Looking up and cranking the neck backwards.'),
        (56, 14, 4, 'Dropping chest between repetitions.'),
        (57, 15, 1, 'Swinging torso forward and backward to gain momentum.'),
        (58, 15, 2, 'Allowing elbows to drift forward past your ribcage to rest.'),
        (59, 15, 3, 'Bending wrists backward into wrist extension.'),
        (60, 15, 4, 'Performing short half-reps without full stretch at the bottom.'),
        (61, 16, 1, 'Letting elbows flare outward or drift forward during the movement.'),
        (62, 16, 2, 'Using body weight to lean over the bar and press with chest.'),
        (63, 16, 3, 'Failing to achieve full extension at the bottom.'),
        (64, 16, 4, 'Letting the cable stack crash down between reps.'),
        (65, 17, 1, 'Sagging the lower back and letting hips drop toward the floor.'),
        (66, 17, 2, 'Piking the hips high up in the air into a triangle shape.'),
        (67, 17, 3, 'Holding your breath during the isometric hold.'),
        (68, 17, 4, 'Looking up or dropping the head between the arms.'),
        (69, 18, 1, 'Letting hips bounce high up into the air.'),
        (70, 18, 2, 'Allowing hands to slide forward in front of shoulders.'),
        (71, 18, 3, 'Rounding shoulders or collapsing core stability.'),
        (72, 18, 4, 'Holding your breath during cardio intervals.');
    `);

    // 10. Workout Plan Days (7 days x 3 splits = 21 records)
    db.run(`
        INSERT OR IGNORE INTO workout_plan_days (id, split_id, day_name, session_title, duration, calories_burned_range, is_rest_day) VALUES
        (1,  1, 'Monday',    'Full Body A: Push & Quads',               '45 mins', '320-380 kcal', 0),
        (2,  1, 'Tuesday',   'Active Recovery & Mobility',              '30 mins', '180-220 kcal', 0),
        (3,  1, 'Wednesday', 'Full Body B: Pull & Posterior Chain',     '45 mins', '340-400 kcal', 0),
        (4,  1, 'Thursday',  'Core & Light Conditioning',               '30 mins', '200-250 kcal', 0),
        (5,  1, 'Friday',    'Full Body C: Strength & Arms',            '45 mins', '350-420 kcal', 0),
        (6,  1, 'Saturday',  'Weekend Functional Conditioning',         '35 mins', '220-280 kcal', 0),
        (7,  1, 'Sunday',    'Rest & System Regeneration',              '0 mins',  'Rest Day',     1),
        (8,  2, 'Monday',    'Push Day: Chest, Shoulders & Triceps',    '55 mins', '420-500 kcal', 0),
        (9,  2, 'Tuesday',   'Pull Day: Back, Rear Delts & Biceps',     '55 mins', '440-520 kcal', 0),
        (10, 2, 'Wednesday', 'Legs & Core Day: Quads, Hams & Abs',      '60 mins', '480-560 kcal', 0),
        (11, 2, 'Thursday',  'Active Recovery & Mobility Flow',         '30 mins', '180-240 kcal', 0),
        (12, 2, 'Friday',    'Upper Body Hypertrophy & Arms',           '55 mins', '430-510 kcal', 0),
        (13, 2, 'Saturday',  'Lower Body & Metabolic Core',             '50 mins', '420-490 kcal', 0),
        (14, 2, 'Sunday',    'Rest & Muscle Protein Synthesis',         '0 mins',  'Rest Day',     1),
        (15, 3, 'Monday',    'Heavy Bench & Upper Power',               '65 mins', '500-600 kcal', 0),
        (16, 3, 'Tuesday',   'Posterior Chain Power & Pull',            '65 mins', '520-620 kcal', 0),
        (17, 3, 'Wednesday', 'Heavy Squats & Quad Hypertrophy',         '65 mins', '550-650 kcal', 0),
        (18, 3, 'Thursday',  'Delts & Core Conditioning',               '50 mins', '380-460 kcal', 0),
        (19, 3, 'Friday',    'Back & Chest Volume Giant Set',           '60 mins', '480-580 kcal', 0),
        (20, 3, 'Saturday',  'Hamstrings, Arms & Work Capacity',        '55 mins', '450-540 kcal', 0),
        (21, 3, 'Sunday',    'Complete Rest & Neurological Recovery',   '0 mins',  'Rest Day',     1);
    `);

    // 11. Workout Plan Exercises
    db.run(`
        INSERT OR IGNORE INTO workout_plan_exercises (id, plan_day_id, exercise_id, exercise_order, sets, reps, rest_interval) VALUES
        (1, 1, 2, 1, '3', '10-12', '60s'),
        (2, 1, 8, 2, '3', '12-15', '60s'),
        (3, 1, 7, 3, '3', '10-12', '60s'),
        (4, 1, 17, 4, '3', '30-45s', '45s'),
        (5, 2, 10, 1, '2', '12 each', '45s'),
        (6, 2, 11, 2, '3', '15', '45s'),
        (7, 2, 17, 3, '2', '30s', '45s'),
        (8, 3, 7, 1, '3', '10-12', '60s'),
        (9, 3, 9, 2, '3', '10-12', '60s'),
        (10, 3, 12, 3, '3', '10-12', '60s'),
        (11, 3, 18, 4, '3', '30s', '45s'),
        (12, 4, 18, 1, '3', '30s', '45s'),
        (13, 4, 17, 2, '3', '45s', '45s'),
        (14, 4, 10, 3, '2', '10 each', '45s'),
        (15, 5, 8, 1, '3', '15', '60s'),
        (16, 5, 2, 2, '3', '12', '60s'),
        (17, 5, 15, 3, '3', '12', '45s'),
        (18, 5, 16, 4, '3', '12', '45s'),
        (19, 5, 11, 5, '3', '15', '45s'),
        (20, 6, 10, 1, '3', '12 each', '45s'),
        (21, 6, 13, 2, '3', '12', '45s'),
        (22, 6, 17, 3, '3', '45s', '45s'),
        (23, 8, 1, 1, '4', '8-10', '90s'),
        (24, 8, 3, 2, '3', '10-12', '75s'),
        (25, 8, 12, 3, '3', '10-12', '60s'),
        (26, 8, 13, 4, '3', '12-15', '60s'),
        (27, 8, 16, 5, '3', '12-15', '60s'),
        (28, 9, 4, 1, '4', '6-8', '120s'),
        (29, 9, 6, 2, '3', '8-10', '90s'),
        (30, 9, 5, 3, '3', '8-10', '75s'),
        (31, 9, 14, 4, '3', '12-15', '60s'),
        (32, 9, 15, 5, '3', '10-12', '60s'),
        (33, 10, 8, 1, '4', '12-15', '90s'),
        (34, 10, 9, 2, '4', '8-10', '90s'),
        (35, 10, 10, 3, '3', '12 each', '60s'),
        (36, 10, 11, 4, '4', '15-20', '45s'),
        (37, 10, 17, 5, '3', '60s', '45s'),
        (38, 11, 18, 1, '3', '30s', '45s'),
        (39, 11, 17, 2, '3', '45s', '45s'),
        (40, 12, 2, 1, '3', '15-20', '60s'),
        (41, 12, 7, 2, '3', '10-12', '60s'),
        (42, 12, 12, 3, '3', '10-12', '60s'),
        (43, 12, 15, 4, '3', '12', '45s'),
        (44, 12, 16, 5, '3', '12', '45s'),
        (45, 13, 9, 1, '3', '10-12', '75s'),
        (46, 13, 10, 2, '3', '10 each', '60s'),
        (47, 13, 11, 3, '3', '20', '45s'),
        (48, 13, 18, 4, '3', '40s', '45s'),
        (49, 15, 1, 1, '5', '5', '120s'),
        (50, 15, 3, 2, '4', '8-10', '90s'),
        (51, 15, 2, 3, '3', 'AMRAP', '60s'),
        (52, 15, 16, 4, '4', '12', '60s'),
        (53, 16, 4, 1, '5', '5', '150s'),
        (54, 16, 6, 2, '4', '8-10', '90s'),
        (55, 16, 5, 3, '4', '8-10', '90s'),
        (56, 16, 14, 4, '4', '15', '60s'),
        (57, 16, 15, 5, '4', '10', '60s'),
        (58, 17, 8, 1, '5', '15', '90s'),
        (59, 17, 10, 2, '4', '12 each', '75s'),
        (60, 17, 9, 3, '4', '8', '90s'),
        (61, 17, 11, 4, '4', '20', '45s'),
        (62, 18, 12, 1, '4', '8-10', '90s'),
        (63, 18, 13, 2, '4', '15', '60s'),
        (64, 18, 17, 3, '4', '60s', '45s'),
        (65, 18, 18, 4, '4', '45s', '45s'),
        (66, 19, 5, 1, '4', '8-10', '75s'),
        (67, 19, 1, 2, '4', '8-10', '75s'),
        (68, 19, 7, 3, '3', '12', '60s'),
        (69, 19, 2, 4, '3', '20', '45s'),
        (70, 20, 9, 1, '4', '10', '90s'),
        (71, 20, 15, 2, '4', '12', '45s'),
        (72, 20, 16, 3, '4', '12', '45s'),
        (73, 20, 17, 4, '3', '75s', '45s');
    `);

    // 12. Diet Template Meals (30 records: 6 plans x 5 meals)
    db.run(`
        INSERT OR IGNORE INTO diet_template_meals (id, diet_template_id, meal_timing, title, description, calories_str, protein_str, carbs_str, fat_str, meal_order) VALUES
        (1, 1, '🌅 Breakfast (7:30 AM)', 'Steel-Cut Oats with Berries & Whey', '1 cup rolled oats, 1 scoop whey protein, 1 tbsp chia seeds, half cup fresh blueberries, and almond milk.', '450 kcal', '34g', '55g', '10g', 1),
        (2, 1, '🍏 Mid-Morning (10:30 AM)', 'Greek Yogurt & Walnuts', '200g plain 0% Greek yogurt with 15g crushed walnuts and a drizzle of raw honey.', '220 kcal', '20g', '12g', '10g', 2),
        (3, 1, '🥗 Lunch (1:00 PM)', 'Grilled Chicken Breast with Brown Rice', '180g herb-seasoned chicken breast, 1 cup cooked brown rice, steamed broccoli, and 1 tsp extra virgin olive oil.', '580 kcal', '48g', '52g', '12g', 3),
        (4, 1, '⚡ Pre-Workout Fuel (4:30 PM)', 'Banana & Almond Butter Rice Cake', '1 ripe medium banana with 1 tbsp creamy almond butter on a whole-grain brown rice cake.', '210 kcal', '5g', '34g', '8g', 4),
        (5, 1, '🍽️ Dinner (7:30 PM)', 'Pan-Seared Salmon with Sweet Potato', '170g wild salmon fillet, 1 medium baked sweet potato, and large mixed greens salad with lemon dressing.', '540 kcal', '42g', '38g', '22g', 5),
        (6, 2, '🌅 Breakfast (7:30 AM)', 'Egg White Omelet & Whole Wheat Toast', '4 egg whites + 1 whole egg, spinach, tomatoes, 2 slices sprouted grain toast, and 1 apple.', '420 kcal', '36g', '44g', '9g', 1),
        (7, 2, '🍏 Mid-Morning (10:30 AM)', 'Protein Shake & Raw Almonds', '1.5 scoops whey isolate mixed with cold water or skim milk, plus 20 raw almonds.', '280 kcal', '38g', '6g', '12g', 2),
        (8, 2, '🥗 Lunch (1:00 PM)', 'Lean Ground Turkey with Quinoa Bowl', '200g 93% lean ground turkey breast, 1 cup fluffy cooked quinoa, roasted bell peppers, and avocado slices.', '620 kcal', '52g', '54g', '16g', 3),
        (9, 2, '⚡ Post-Workout (4:30 PM)', 'Cream of Rice with Whey & Berries', '50g instant cream of rice with 1 scoop vanilla whey protein and sliced strawberries.', '310 kcal', '28g', '48g', '2g', 4),
        (10, 2, '🍽️ Dinner (7:30 PM)', 'Grilled Sirloin Steak with Asparagus', '180g lean top sirloin steak, roasted baby potatoes, and grilled asparagus spears tossed in olive oil.', '570 kcal', '50g', '36g', '20g', 5),
        (11, 3, '🌅 Breakfast (8:00 AM)', 'Veggie Scramble & High-Fiber Berries', '3 whole eggs scrambled with spinach, mushrooms, and zucchini, paired with 1 cup fresh raspberries.', '330 kcal', '24g', '18g', '18g', 1),
        (12, 3, '🍏 Mid-Morning (11:00 AM)', 'Cottage Cheese with Cinnamon', '1 cup low-fat cottage cheese sprinkled with Ceylon cinnamon and chia seeds.', '180 kcal', '26g', '8g', '4g', 2),
        (13, 3, '🥗 Lunch (1:30 PM)', 'Tuna & Mixed Green Power Salad', '1 can solid light tuna in water, 3 cups dark greens, cucumber, tomatoes, 1 tbsp olive oil vinaigrette.', '390 kcal', '40g', '12g', '16g', 3),
        (14, 3, '⚡ Afternoon Snack (4:30 PM)', 'Green Apple & Whey Protein Isolate', '1 medium crisp green apple with 1 scoop cold whey isolate shaken in water.', '200 kcal', '25g', '22g', '1g', 4),
        (15, 3, '🍽️ Dinner (7:00 PM)', 'Herb Baked White Fish & Cauliflower Mash', '200g cod or tilapia fillet, garlic cauliflower mash, and roasted green beans.', '380 kcal', '44g', '18g', '8g', 5),
        (16, 4, '🌅 Breakfast (7:30 AM)', 'Spiced Paneer / Tofu Scramble & Toast', '150g firm tofu or low-fat paneer cooked with turmeric, onions, bell peppers, on seeded bread.', '410 kcal', '28g', '38g', '14g', 1),
        (17, 4, '🍏 Mid-Morning (10:30 AM)', 'Greek Yogurt & Pumpkin Seeds', '200g Greek yogurt with 20g raw pumpkin seeds and diced pear.', '240 kcal', '22g', '16g', '9g', 2),
        (18, 4, '🥗 Lunch (1:00 PM)', 'Lentil Dahl with Basmati & Spinach', '1.5 cups hearty yellow dal (lentils), 1 cup cooked basmati rice, sautéed baby spinach, and cucumber raita.', '560 kcal', '30g', '82g', '10g', 3),
        (19, 4, '⚡ Afternoon (4:30 PM)', 'Roasted Chickpeas & Plant Shake', '50g crunchy spiced roasted chickpeas and a pea protein shake with oat milk.', '270 kcal', '25g', '28g', '5g', 4),
        (20, 4, '🍽️ Dinner (7:30 PM)', 'Edamame & Tempeh Quinoa Bowl', '100g grilled tempeh, half cup shelled edamame, 1 cup quinoa, and stir-fried Asian greens with sesame drizzle.', '510 kcal', '38g', '48g', '18g', 5),
        (21, 5, '🌅 Breakfast (7:30 AM)', 'Overnight Oats with Hemp Seeds & Peanut Butter', 'Rolled oats soaked in soy milk with 2 tbsp hemp hearts, 1 tbsp peanut butter, and sliced bananas.', '470 kcal', '24g', '58g', '18g', 1),
        (22, 5, '🍏 Mid-Morning (10:30 AM)', 'Edamame & Citrus Fruit', '1 cup steamed edamame pods with sea salt plus an orange.', '220 kcal', '18g', '20g', '6g', 2),
        (23, 5, '🥗 Lunch (1:00 PM)', 'Crispy Tofu & Black Bean Burrito Bowl', '180g air-fried tofu cubes, black beans, brown rice, salsa, shredded romaine, and guacamole.', '590 kcal', '36g', '64g', '18g', 3),
        (24, 5, '⚡ Pre-Workout (4:30 PM)', 'Pea Protein Shake with Frozen Berries', '30g organic pea protein isolate blended with almond milk, spinach, and mixed blueberries.', '230 kcal', '27g', '20g', '3g', 4),
        (25, 5, '🍽️ Dinner (7:30 PM)', 'Chickpea & Sweet Potato Coconut Curry', 'Simmered chickpeas, tender sweet potatoes, kale, light coconut milk, and wild grain rice.', '490 kcal', '20g', '70g', '14g', 5),
        (26, 6, '🌅 Breakfast (8:00 AM)', 'Avocado & Scrambled Eggs with Cheddar', '3 pasture-raised eggs scrambled in grass-fed butter, topped with sharp cheddar and half an avocado.', '480 kcal', '26g', '5g', '38g', 1),
        (27, 6, '🍏 Mid-Morning (11:00 AM)', 'Macadamia Nuts & String Cheese', '30g raw macadamia nuts and 1 stick organic mozzarella cheese.', '260 kcal', '8g', '4g', '24g', 2),
        (28, 6, '🥗 Lunch (1:30 PM)', 'Bacon & Grilled Chicken Caesar Salad', '180g chicken breast, 2 strips crispy bacon, crisp romaine, parmesan, and creamy caesar dressing.', '560 kcal', '48g', '4g', '36g', 3),
        (29, 6, '⚡ Afternoon (4:30 PM)', 'Keto Collagen Shake with MCT Oil', '1 scoop collagen peptides mixed in cold water or almond milk with 1 tsp MCT oil.', '150 kcal', '18g', '1g', '8g', 4),
        (30, 6, '🍽️ Dinner (7:30 PM)', 'Pan-Fried Salmon with Garlic Herb Butter', '200g wild salmon cooked in garlic butter, served with sautéed spinach and roasted zucchini.', '540 kcal', '44g', '6g', '35g', 5);
    `);

    // 13. Sample Workout Completions & Messages
    db.run(`
        INSERT OR IGNORE INTO user_workout_completions (id, user_id, day_name, exercise_index, is_completed) VALUES
        (1, 1, 'Monday', 0, 1),
        (2, 1, 'Monday', 1, 1),
        (3, 1, 'Monday', 2, 1);

        INSERT OR IGNORE INTO contact_messages (id, name, email, message, status, received_at) VALUES
        ('msg-1', 'Jordan Miller', 'jordan.m@gmail.com', 'Incredible platform! Would love to see Apple Watch sync.', 'read', '2026-10-10 10:15:00');
    `);

    // 14. Sample Nutrition & Meals
    db.run(`
        INSERT OR IGNORE INTO user_daily_nutrition (id, user_id, log_date, water_ml, water_target_ml, calorie_target_kcal) VALUES
        (1, 1, date('now'), 1750, 2812, 2600),
        (2, 2, date('now'), 1200, 2432, 1384),
        (3, 3, date('now'), 2500, 3230, 3512);

        INSERT OR IGNORE INTO user_meal_logs (id, user_id, meal_type, food_name, calories, protein_g, carbs_g, fat_g, log_date, time_str) VALUES
        ('meal-1', 1, 'Breakfast', 'Rolled Oats & Whey Protein', 420, 32, 54, 8, date('now'), '08:15 AM'),
        ('meal-2', 1, 'Lunch', 'Grilled Chicken & Rice', 580, 48, 52, 12, date('now'), '01:30 PM'),
        ('meal-3', 1, 'Quick Log', 'Banana with Peanut Butter', 220, 6, 30, 9, date('now'), '04:45 PM');
    `);
}

/**
 * Execute query and return columns and array of objects
 */
async function runQuery(sqlText, params = []) {
    const db = await getDatabase();
    try {
        const stmt = db.prepare(sqlText);
        if (params.length > 0) stmt.bind(params);
        
        const rows = [];
        let columns = [];
        
        while (stmt.step()) {
            if (columns.length === 0) {
                columns = stmt.getColumnNames();
            }
            rows.push(stmt.getAsObject());
        }
        stmt.free();
        
        return { success: true, columns, rows, count: rows.length };
    } catch (err) {
        // For non-SELECT statements (INSERT, UPDATE, DELETE)
        try {
            db.run(sqlText, params);
            return { success: true, columns: [], rows: [], message: "Statement executed successfully" };
        } catch (innerErr) {
            return { success: false, error: innerErr.message };
        }
    }
}

/**
 * Get all tables and row counts
 */
async function getAllTables() {
    const db = await getDatabase();
    const result = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name ASC;");
    if (!result || result.length === 0) return [];
    
    const tableNames = result[0].values.map(v => v[0]);
    const tableList = [];
    
    for (const name of tableNames) {
        const countRes = db.exec(`SELECT COUNT(*) FROM "${name}";`);
        const count = countRes && countRes[0] ? countRes[0].values[0][0] : 0;
        tableList.push({ name, rowCount: count });
    }
    
    return tableList;
}

module.exports = {
    getDatabase,
    runQuery,
    getAllTables
};
