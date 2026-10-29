-- ============================================================
-- FITNESS GUIDE (FIT GURU) - SEED DATA SCRIPT (MySQL 8.0+)
-- Character Set: utf8mb4, Collation: utf8mb4_unicode_ci
-- ============================================================

USE `fitguru_db`;

-- ------------------------------------------------------------
-- 1. SEED USERS (Preset Athlete Accounts)
-- ------------------------------------------------------------
INSERT INTO `users` 
(`id`, `email`, `password_hash`, `full_name`, `age`, `gender`, `weight_kg`, `height_cm`, `goal`, `fitness_level`, `activity_multiplier`, `bmi`, `bmi_category`, `bmr_kcal`, `tdee_kcal`, `calorie_target_kcal`, `water_target_ml`, `rest_day`, `joined_date`)
VALUES
(1, 'alex.fitness@gmail.com', '$2b$10$e8T7G6F5D4C3B2A1Z9Y8X7W6V5U4T3S2R1Q0P9O8N7M6L5K4J3I2H1', 'Alex Vance', 26, 'male', 74.00, 178.00, 'muscle', 'intermediate', 1.550, 23.4, 'Normal', 1708, 2647, 2600, 2812, 'Sunday', 'September 2026'),
(2, 'sarah.athlete@gmail.com', '$2b$10$a1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6A7', 'Sarah Jenkins', 28, 'female', 64.00, 165.00, 'lose', 'beginner', 1.375, 23.5, 'Normal', 1370, 1884, 1384, 2432, 'Wednesday', 'October 2026'),
(3, 'marcus.coach@gmail.com', '$2b$10$z9Y8X7W6V5U4T3S2R1Q0P9O8N7M6L5K4J3I2H1G0F9E8D7C6B5A4Z3', 'Marcus Cole', 32, 'male', 85.00, 182.00, 'gain', 'advanced', 1.725, 25.7, 'Overweight', 1833, 3162, 3512, 3230, 'Sunday', 'August 2026')
ON DUPLICATE KEY UPDATE `full_name` = VALUES(`full_name`);

-- ------------------------------------------------------------
-- 2. SEED USER WEIGHT LOGS
-- ------------------------------------------------------------
INSERT INTO `user_weight_logs` (`user_id`, `weight_kg`, `log_date`) VALUES
(1, 72.80, 'Sep 25'),
(1, 73.40, 'Oct 02'),
(1, 74.00, 'Today'),
(2, 68.00, 'Sep 15'),
(2, 66.20, 'Sep 28'),
(2, 64.00, 'Today'),
(3, 83.50, 'Sep 10'),
(3, 84.20, 'Sep 25'),
(3, 85.00, 'Today');

-- ------------------------------------------------------------
-- 3. SEED EXERCISES LIBRARY (All 18 Movements)
-- ------------------------------------------------------------
INSERT INTO `exercises` 
(`id`, `name`, `category`, `difficulty`, `primary_muscle`, `secondary_muscles`, `gif_url`, `breathing_cue`, `pro_tip`)
VALUES
-- CHEST
(1, 'Bench Press', 'Chest', 'Intermediate', 'Pectoralis Major', 'Triceps, Anterior Deltoids', 
 'https://static.exercisedb.dev/media/EIeI8Vf.gif', 
 'Inhale deeply into the abdomen on the way down; exhale forcefully as you drive through the sticking point.', 
 'Try to \'bend the bar\' in half with your hands throughout the press to fire the lats and stabilize the shoulder capsule.'),

(2, 'Push-Ups', 'Chest', 'Beginner', 'Pectoralis Major', 'Triceps, Core, Deltoids', 
 'https://static.exercisedb.dev/media/I4hDWkc.gif', 
 'Inhale as you lower your chest smoothly; exhale firmly as you push the ground away.', 
 'Screw your hands into the floor outwardly to lock your shoulders into their strongest biomechanical groove.'),

(3, 'Incline Dumbbell Press', 'Chest', 'Intermediate', 'Upper Chest (Clavicular Head)', 'Front Deltoids, Triceps', 
 'https://static.exercisedb.dev/media/3TZduzM.gif', 
 'Inhale on the controlled 2-second descent; exhale as you press dumbbells upward.', 
 'Think about pressing the biceps toward each other at the top for maximum upper-chest contraction.'),

-- BACK
(4, 'Deadlift', 'Back', 'Advanced', 'Hamstrings, Glutes, Erector Spinae', 'Lats, Traps, Forearms, Core', 
 'https://static.exercisedb.dev/media/ila4NZS.gif', 
 'Breathe into belly and brace before pulling; exhale only after passing knees or locking out.', 
 'Treat the deadlift not as a pull, but as an aggressive leg press into the floor while holding the bar.'),

(5, 'Barbell Row', 'Back', 'Intermediate', 'Latissimus Dorsi, Rhomboids', 'Biceps, Rear Deltoids, Lower Back', 
 'https://static.exercisedb.dev/media/eZyBC3j.gif', 
 'Exhale as you pull the bar into your torso; inhale as you lower under control.', 
 'Imagine pulling through your elbows, treating your hands merely as hooks holding the bar.'),

(6, 'Pull-Ups', 'Back', 'Intermediate', 'Latissimus Dorsi', 'Biceps, Rhomboids, Core', 
 'https://static.exercisedb.dev/media/lBDjFxJ.gif', 
 'Exhale on the pull upward; inhale smoothly as you lower into the stretch.', 
 'Think about pulling your chest to the bar rather than just your chin over the bar.'),

(7, 'Dumbbell Row', 'Back', 'Beginner', 'Lats, Upper Back', 'Biceps, Core', 
 'https://static.exercisedb.dev/media/BJ0Hz5L.gif', 
 'Exhale as you pull toward the hip; inhale as you stretch downward.', 
 'Pause for half a second at the peak of the contraction to feel the lat clamp down.'),

-- LEGS
(8, 'Bodyweight Squats', 'Legs', 'Beginner', 'Quadriceps, Glutes', 'Hamstrings, Core, Calves', 
 'https://static.exercisedb.dev/media/zG0zs85.gif', 
 'Inhale as you sit down; exhale as you push the floor away to stand tall.', 
 'Keep your chest tall and imagine spreading the floor apart with the soles of your feet.'),

(9, 'Romanian Deadlift', 'Legs', 'Intermediate', 'Hamstrings, Gluteus Maximus', 'Erector Spinae, Core', 
 'https://static.exercisedb.dev/media/wQ2c4XD.gif', 
 'Inhale on the hinge backward; exhale as glutes contract forward to stand.', 
 'The motion is strictly horizontal (hips traveling back), not vertical.'),

(10, 'Walking Lunges', 'Legs', 'Beginner', 'Quadriceps, Glutes', 'Hamstrings, Calves, Core', 
 'https://static.exercisedb.dev/media/IZVHb27.gif', 
 'Inhale stepping down; exhale as you push up and forward into the next step.', 
 'Stay on train tracks, not a tightrope—keep feet hip-width apart laterally for balance.'),

(11, 'Calf Raise', 'Legs', 'Beginner', 'Gastrocnemius, Soleus', 'Tibialis Posterior', 
 'https://static.exercisedb.dev/media/bJYHBIN.gif', 
 'Exhale on the upward push; inhale on the controlled descent.', 
 'Pausing at the absolute bottom eliminates elastic rebound and forces pure calf fiber recruitment.'),

-- SHOULDERS
(12, 'Dumbbell Shoulder Press', 'Shoulders', 'Intermediate', 'Anterior & Lateral Deltoids', 'Triceps, Upper Traps', 
 'https://static.exercisedb.dev/media/znQUdHY.gif', 
 'Inhale at the bottom; exhale as you press the weight overhead.', 
 'Keep ribs pulled down and abs tightly clamped to protect your lumbar spine.'),

(13, 'Lateral Raises', 'Shoulders', 'Beginner', 'Lateral Deltoids (Side Delts)', 'Trapezius, Forearms', 
 'https://static.exercisedb.dev/media/DsgkuIt.gif', 
 'Exhale on the lift; inhale smoothly as dumbbells return to thighs.', 
 'Think about pushing the dumbbells OUT toward the walls rather than UP.'),

(14, 'Rear Delt Fly', 'Shoulders', 'Beginner', 'Posterior Deltoids (Rear Delts)', 'Rhomboids, Mid Trapezius', 
 'https://static.exercisedb.dev/media/mu5Guxt.gif', 
 'Exhale raising the weights outward; inhale lowering them smoothly.', 
 'Turn your pinkies slightly upward as if pouring water out of pitchers at the top.'),

-- ARMS
(15, 'Bicep Curls', 'Arms', 'Beginner', 'Biceps Brachii', 'Brachialis, Forearms', 
 'https://static.exercisedb.dev/media/NbVPDMW.gif', 
 'Exhale as you curl dumbbells toward shoulders; inhale as you lower.', 
 'Keep elbows glued to an imaginary wall behind you to prevent deltoid takeover.'),

(16, 'Tricep Pushdown', 'Arms', 'Beginner', 'Triceps Brachii (All 3 heads)', 'Forearms, Core', 
 'https://static.exercisedb.dev/media/gAwDzB3.gif', 
 'Exhale pushing downward; inhale controlling the cable back up.', 
 'Lock your shoulder blades back and down before starting your set.'),

-- CORE
(17, 'Plank', 'Core', 'Beginner', 'Rectus Abdominis, Transverse Abdominis', 'Glutes, Deltoids, Lower Back', 
 'https://static.exercisedb.dev/media/mu5Guxt.gif', 
 'Breathe continuously with controlled diaphragmatic breaths.', 
 'Actively pull your elbows toward your toes isometrically to double core tension.'),

(18, 'Mountain Climbers', 'Core', 'Beginner', 'Core, Hip Flexors', 'Shoulders, Calves, Cardiovascular', 
 'https://static.exercisedb.dev/media/RJgzwny.gif', 
 'Keep a steady 2-step breathing rhythm synchronized with your leg drives.', 
 'Focus on abdominal tension to pull the knee in rather than just kicking with your feet.')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- ------------------------------------------------------------
-- 4. SEED EXERCISE DO'S (Correct Form Cues)
-- ------------------------------------------------------------
INSERT INTO `exercise_dos` (`exercise_id`, `step_order`, `instruction`) VALUES
-- 1. Bench Press
(1, 1, 'Plant feet firmly on the ground and retract shoulder blades into the bench.'),
(1, 2, 'Maintain a slight natural arch in the lower back while keeping glutes pinned.'),
(1, 3, 'Lower the barbell under control to the lower-to-mid chest line.'),
(1, 4, 'Keep wrists straight and elbows tucked at roughly 45 to 70 degrees.'),

-- 2. Push-Ups
(2, 1, 'Place hands slightly wider than shoulder-width, fingers spread for ground grip.'),
(2, 2, 'Form a completely straight line from the crown of your head to your heels.'),
(2, 3, 'Engage glutes and brace your core as if holding an active plank.'),
(2, 4, 'Lower chest until it is approximately 2 inches above the floor.'),

-- 3. Incline Dumbbell Press
(3, 1, 'Set bench to an incline of 30 to 45 degrees.'),
(3, 2, 'Drive dumbbells upward in a slight converging arc without banging them.'),
(3, 3, 'Keep shoulder blades pinned to the bench throughout the movement.'),
(3, 4, 'Lower dumbbells until you feel a deep, comfortable stretch across the upper chest.'),

-- 4. Deadlift
(4, 1, 'Stand with feet hip-width apart, barbell directly over the midfoot.'),
(4, 2, 'Hinge hips back, grip the bar, and pull the slack out before lifting.'),
(4, 3, 'Brace core with a deep Valsalva breath and lock lats tight against ribs.'),
(4, 4, 'Drive feet through the floor, extending hips and knees simultaneously.'),

-- 5. Barbell Row
(5, 1, 'Hinge hips back to a 45 to 60-degree torso angle, spine neutral.'),
(5, 2, 'Pull barbell toward your lower abdomen / belly button.'),
(5, 3, 'Drive elbows straight back and squeeze shoulder blades together at the top.'),
(5, 4, 'Control the barbell down without letting shoulders round forward.'),

-- 6. Pull-Ups
(6, 1, 'Grip the bar slightly wider than shoulder-width with overhand grip.'),
(6, 2, 'Start from a dead hang with active shoulders (depress scapulae first).'),
(6, 3, 'Drive elbows down and back until your chin clears the bar comfortably.'),
(6, 4, 'Control your descent through a full range of motion.'),

-- 7. Dumbbell Row
(7, 1, 'Support non-working knee and hand firmly on a flat bench.'),
(7, 2, 'Keep spine parallel to the floor with core lightly braced.'),
(7, 3, 'Pull dumbbell in an arc back toward your hip pocket.'),
(7, 4, 'Feel a full lat stretch at the bottom before initiating the next rep.'),

-- 8. Bodyweight Squats
(8, 1, 'Set feet shoulder-width apart with toes turned out 15 to 30 degrees.'),
(8, 2, 'Initiate movement by unlocking hips and knees simultaneously.'),
(8, 3, 'Track knees out in the same direction as your toes.'),
(8, 4, 'Descend until hip crease is at or slightly below parallel with knees.'),

-- 9. Romanian Deadlift
(9, 1, 'Stand with feet hip-width apart and a slight soft bend in knees.'),
(9, 2, 'Hinge hips backwards as if trying to touch the wall behind you.'),
(9, 3, 'Keep the barbell or dumbbells glued close against your legs.'),
(9, 4, 'Stop when hamstrings reach full stretch, usually just below kneecap level.'),

-- 10. Walking Lunges
(10, 1, 'Take an ample step forward so both knees bend to 90 degrees.'),
(10, 2, 'Keep front knee stacked directly over the ankle.'),
(10, 3, 'Gently kiss the back knee to the floor with zero hard impact.'),
(10, 4, 'Push through the front heel to drive into the next step.'),

-- 11. Calf Raise
(11, 1, 'Place the balls of your feet on an elevated step or block.'),
(11, 2, 'Lower heels for a deep 2-second stretch below step level.'),
(11, 3, 'Drive all the way up onto the big toe for a peaked contraction.'),
(11, 4, 'Hold the top squeeze for a full 1-second pause.'),

-- 12. Dumbbell Shoulder Press
(12, 1, 'Sit tall with back supported, or stand with glutes braced tight.'),
(12, 2, 'Start dumbbells at ear height with elbows tucked at roughly 60 degrees.'),
(12, 3, 'Press dumbbells overhead until arms are nearly straight without banging.'),
(12, 4, 'Control the descent slowly back down to shoulder height.'),

-- 13. Lateral Raises
(13, 1, 'Stand with a slight forward hip hinge (10-15 degrees).'),
(13, 2, 'Lead with the elbows, maintaining a slight soft bend in arms.'),
(13, 3, 'Raise dumbbells to parallel with the floor (shoulder level).'),
(13, 4, 'Lower slowly over a 2-second negative count.'),

-- 14. Rear Delt Fly
(14, 1, 'Hinge at the hips until torso is nearly parallel to the floor.'),
(14, 2, 'Keep a slight bend in elbows and maintain flat back alignment.'),
(14, 3, 'Sweep dumbbells out and slightly forward in a wide arc.'),
(14, 4, 'Squeeze rear deltoids at the top of the motion.'),

-- 15. Bicep Curls
(15, 1, 'Keep elbows pinned firmly at your sides throughout the curl.'),
(15, 2, 'Supinate your wrists (turn palms upward) as you curl the dumbbell.'),
(15, 3, 'Squeeze biceps hard at the peak of the curl.'),
(15, 4, 'Lower dumbbells under total control until arms are fully extended.'),

-- 16. Tricep Pushdown
(16, 1, 'Keep elbows tucked tightly at ribs with upper arms completely vertical.'),
(16, 2, 'Push cable attachment down until triceps contract into full lockout.'),
(16, 3, 'Spread rope ends apart at the bottom for extra contraction.'),
(16, 4, 'Allow hands to return to chest height for a full triceps stretch.'),

-- 17. Plank
(17, 1, 'Rest on forearms with elbows stacked directly beneath shoulders.'),
(17, 2, 'Keep spine neutral: straight line from crown of head to heels.'),
(17, 3, 'Squeeze glutes tight and pull belly button up toward spine.'),
(17, 4, 'Actively push through elbows to prevent shoulder blades from collapsing.'),

-- 18. Mountain Climbers
(18, 1, 'Start in a solid high plank with wrists directly beneath shoulders.'),
(18, 2, 'Drive knees forward toward chest alternately with rhythm.'),
(18, 3, 'Keep hips low and level throughout the entire duration.'),
(18, 4, 'Maintain a steady, controlled pace without bouncing hips.');

-- ------------------------------------------------------------
-- 5. SEED EXERCISE DON'TS (Mistakes to Avoid)
-- ------------------------------------------------------------
INSERT INTO `exercise_donts` (`exercise_id`, `step_order`, `mistake`) VALUES
-- 1. Bench Press
(1, 1, 'Flaring elbows straight out at 90 degrees (excessive shoulder impingement).'),
(1, 2, 'Bouncing the barbell forcefully off the ribcage or sternum.'),
(1, 3, 'Lifting hips and butt off the bench to generate false leverage.'),
(1, 4, 'Bending wrists backward, creating severe wrist joint strain.'),

-- 2. Push-Ups
(2, 1, 'Sagging hips and lumbar spine toward the floor.'),
(2, 2, 'Flaring elbows excessively out like chicken wings.'),
(2, 3, 'Craning the neck downward toward the floor rather than keeping it neutral.'),
(2, 4, 'Performing short, hurried half-reps without full lockout.'),

-- 3. Incline Dumbbell Press
(3, 1, 'Setting bench incline above 45 degrees (shifts emphasis to shoulders).'),
(3, 2, 'Clanking the dumbbells violently together at the peak.'),
(3, 3, 'Allowing elbows to flare backwards behind the torso.'),
(3, 4, 'Lifting feet off the floor or squirming under load.'),

-- 4. Deadlift
(4, 1, 'Rounding the lower back (lumbar flexion) under heavy load.'),
(4, 2, 'Allowing the barbell to drift forward away from the shins.'),
(4, 3, 'Hyperextending and leaning backward excessively at the lockout.'),
(4, 4, 'Jerking the barbell off the floor with slack in the arms.'),

-- 5. Barbell Row
(5, 1, 'Standing too upright, which turns the movement into a shrug.'),
(5, 2, 'Using aggressive torso momentum or jerking to heave the bar.'),
(5, 3, 'Letting wrists curl in (pull with the elbows, not wrists).'),
(5, 4, 'Rounding the thoracic or lumbar spine.'),

-- 6. Pull-Ups
(6, 1, 'Kicking or kipping your legs to swing yourself up.'),
(6, 2, 'Reaching with your chin while keeping chest sunken.'),
(6, 3, 'Doing half-reps and avoiding the full extension at the bottom.'),
(6, 4, 'Rolling shoulders forward at the top of the rep.'),

-- 7. Dumbbell Row
(7, 1, 'Rotating the torso open violently toward the ceiling.'),
(7, 2, 'Pulling the weight straight up to the chest instead of back to hip.'),
(7, 3, 'Allowing the working shoulder to slouch downward completely unsupported.'),
(7, 4, 'Using momentum and swinging the dumbbell like a pendulum.'),

-- 8. Bodyweight Squats
(8, 1, 'Letting knees cave inward (valgus collapse) on descent or ascent.'),
(8, 2, 'Allowing heels to lift off the floor (weight shifting onto toes).'),
(8, 3, 'Rounding the spine and folding chest forward.'),
(8, 4, 'Cutting depth short by stopping high.'),

-- 9. Romanian Deadlift
(9, 1, 'Bending knees excessively into a conventional squat movement.'),
(9, 2, 'Rounding the lower back to reach lower to the floor.'),
(9, 3, 'Letting the weight drift far away from your legs.'),
(9, 4, 'Hyperextending the hips forward at the top.'),

-- 10. Walking Lunges
(10, 1, 'Taking too short of a stride, causing the front knee to slam forward.'),
(10, 2, 'Letting the front knee wobble inward toward the centerline.'),
(10, 3, 'Slamming the rear knee hard against the ground.'),
(10, 4, 'Leaning the torso excessively far forward.'),

-- 11. Calf Raise
(11, 1, 'Bouncing rapidly at the bottom utilizing the Achilles tendon spring.'),
(11, 2, 'Bending knees back and forth to heave the weight.'),
(11, 3, 'Rolling weight onto the outer pinky edge of the foot.'),
(11, 4, 'Using heavy momentum rather than muscular control.'),

-- 12. Dumbbell Shoulder Press
(12, 1, 'Arching lower back excessively to turn the press into an incline bench.'),
(12, 2, 'Flaring elbows 90 degrees out into the high-impingement zone.'),
(12, 3, 'Locking out elbows violently with jarring impact.'),
(12, 4, 'Dropping weights hurriedly without an eccentric phase.'),

-- 13. Lateral Raises
(13, 1, 'Swinging hips or using body bounce to heave heavy dumbbells.'),
(13, 2, 'Shrugging traps up toward ears on every repetition.'),
(13, 3, 'Raising weights higher than shoulder level with hands above elbows.'),
(13, 4, 'Dropping weights quickly without fighting gravity.'),

-- 14. Rear Delt Fly
(14, 1, 'Using heavy weights that force you to yank with your lower back.'),
(14, 2, 'Bending elbows to 90 degrees and turning it into a row.'),
(14, 3, 'Looking up and cranking the neck backwards.'),
(14, 4, 'Dropping chest between repetitions.'),

-- 15. Bicep Curls
(15, 1, 'Swinging torso forward and backward to gain momentum.'),
(15, 2, 'Allowing elbows to drift forward past your ribcage to rest.'),
(15, 3, 'Bending wrists backward into wrist extension.'),
(15, 4, 'Performing short half-reps without full stretch at the bottom.'),

-- 16. Tricep Pushdown
(16, 1, 'Letting elbows flare outward or drift forward during the movement.'),
(16, 2, 'Using body weight to lean over the bar and press with chest.'),
(16, 3, 'Failing to achieve full extension at the bottom.'),
(16, 4, 'Letting the cable stack crash down between reps.'),

-- 17. Plank
(17, 1, 'Sagging the lower back and letting hips drop toward the floor.'),
(17, 2, 'Piking the hips high up in the air into a triangle shape.'),
(17, 3, 'Holding your breath during the isometric hold.'),
(17, 4, 'Looking up or dropping the head between the arms.'),

-- 18. Mountain Climbers
(18, 1, 'Letting hips bounce high up into the air.'),
(18, 2, 'Allowing hands to slide forward in front of shoulders.'),
(18, 3, 'Rounding shoulders or collapsing core stability.'),
(18, 4, 'Holding your breath during cardio intervals.');

-- ------------------------------------------------------------
-- 6. SEED WORKOUT SPLITS
-- ------------------------------------------------------------
INSERT INTO `workout_splits` (`id`, `level`, `split_name`, `description`) VALUES
(1, 'beginner', 'Full-Body Fundamentals (3x Week + Active Recovery)', 'Focuses on foundational compound movements, core stability, and habit formation with ample recovery.'),
(2, 'intermediate', 'Upper / Lower / PPL Hypertrophy Split', 'Balanced progressive overload frequency split targeting hypertrophy, strength, and active recovery intervals.'),
(3, 'advanced', 'High-Volume Power & Hypertrophy Split', 'Intense periodized split with heavy compound progression, supersets, metabolic conditioning, and complete neurological recovery.')
ON DUPLICATE KEY UPDATE `split_name` = VALUES(`split_name`);

-- ------------------------------------------------------------
-- 7. SEED WORKOUT PLAN DAYS (21 Days Total: 7 Days * 3 Splits)
-- ------------------------------------------------------------
INSERT INTO `workout_plan_days` 
(`id`, `split_id`, `day_name`, `session_title`, `duration`, `calories_burned_range`, `is_rest_day`)
VALUES
-- BEGINNER (Split 1)
(1,  1, 'Monday',    'Full Body A: Push & Quads',               '45 mins', '320-380 kcal', FALSE),
(2,  1, 'Tuesday',   'Active Recovery & Mobility',              '30 mins', '180-220 kcal', FALSE),
(3,  1, 'Wednesday', 'Full Body B: Pull & Posterior Chain',     '45 mins', '340-400 kcal', FALSE),
(4,  1, 'Thursday',  'Core & Light Conditioning',               '30 mins', '200-250 kcal', FALSE),
(5,  1, 'Friday',    'Full Body C: Strength & Arms',            '45 mins', '350-420 kcal', FALSE),
(6,  1, 'Saturday',  'Weekend Functional Conditioning',         '35 mins', '220-280 kcal', FALSE),
(7,  1, 'Sunday',    'Rest & System Regeneration',              '0 mins',  'Rest Day',     TRUE),

-- INTERMEDIATE (Split 2)
(8,  2, 'Monday',    'Push Day: Chest, Shoulders & Triceps',    '55 mins', '420-500 kcal', FALSE),
(9,  2, 'Tuesday',   'Pull Day: Back, Rear Delts & Biceps',     '55 mins', '440-520 kcal', FALSE),
(10, 2, 'Wednesday', 'Legs & Core Day: Quads, Hams & Abs',      '60 mins', '480-560 kcal', FALSE),
(11, 2, 'Thursday',  'Active Recovery & Mobility Flow',         '30 mins', '180-240 kcal', FALSE),
(12, 2, 'Friday',    'Upper Body Hypertrophy & Arms',           '55 mins', '430-510 kcal', FALSE),
(13, 2, 'Saturday',  'Lower Body & Metabolic Core',             '50 mins', '420-490 kcal', FALSE),
(14, 2, 'Sunday',    'Rest & Muscle Protein Synthesis',         '0 mins',  'Rest Day',     TRUE),

-- ADVANCED (Split 3)
(15, 3, 'Monday',    'Heavy Bench & Upper Power',               '65 mins', '500-600 kcal', FALSE),
(16, 3, 'Tuesday',   'Posterior Chain Power & Pull',            '65 mins', '520-620 kcal', FALSE),
(17, 3, 'Wednesday', 'Heavy Squats & Quad Hypertrophy',         '65 mins', '550-650 kcal', FALSE),
(18, 3, 'Thursday',  'Delts & Core Conditioning',               '50 mins', '380-460 kcal', FALSE),
(19, 3, 'Friday',    'Back & Chest Volume Giant Set',           '60 mins', '480-580 kcal', FALSE),
(20, 3, 'Saturday',  'Hamstrings, Arms & Work Capacity',        '55 mins', '450-540 kcal', FALSE),
(21, 3, 'Sunday',    'Complete Rest & Neurological Recovery',   '0 mins',  'Rest Day',     TRUE)
ON DUPLICATE KEY UPDATE `session_title` = VALUES(`session_title`);

-- ------------------------------------------------------------
-- 8. SEED WORKOUT PLAN EXERCISES (Exercise Mappings)
-- ------------------------------------------------------------
INSERT INTO `workout_plan_exercises`
(`plan_day_id`, `exercise_id`, `exercise_order`, `sets`, `reps`, `rest_interval`)
VALUES
-- Beginner Monday (Plan Day 1)
(1, 2,  1, '3', '10-12',  '60s'), -- Push-Ups
(1, 8,  2, '3', '12-15',  '60s'), -- Bodyweight Squats
(1, 7,  3, '3', '10-12',  '60s'), -- Dumbbell Row
(1, 17, 4, '3', '30-45s', '45s'), -- Plank

-- Beginner Tuesday (Plan Day 2)
(2, 10, 1, '2', '12 each', '45s'), -- Walking Lunges
(2, 11, 2, '3', '15',      '45s'), -- Calf Raise
(2, 17, 3, '2', '30s',     '45s'), -- Plank

-- Beginner Wednesday (Plan Day 3)
(3, 7,  1, '3', '10-12',  '60s'), -- Dumbbell Row
(3, 9,  2, '3', '10-12',  '60s'), -- Romanian Deadlift
(3, 12, 3, '3', '10-12',  '60s'), -- Dumbbell Shoulder Press
(3, 18, 4, '3', '30s',    '45s'), -- Mountain Climbers

-- Beginner Thursday (Plan Day 4)
(4, 18, 1, '3', '30s',     '45s'), -- Mountain Climbers
(4, 17, 2, '3', '45s',     '45s'), -- Plank
(4, 10, 3, '2', '10 each', '45s'), -- Walking Lunges

-- Beginner Friday (Plan Day 5)
(5, 8,  1, '3', '15', '60s'), -- Bodyweight Squats
(5, 2,  2, '3', '12', '60s'), -- Push-Ups
(5, 15, 3, '3', '12', '45s'), -- Bicep Curls
(5, 16, 4, '3', '12', '45s'), -- Tricep Pushdown
(5, 11, 5, '3', '15', '45s'), -- Calf Raise

-- Beginner Saturday (Plan Day 6)
(6, 10, 1, '3', '12 each', '45s'), -- Walking Lunges
(6, 13, 2, '3', '12',      '45s'), -- Lateral Raises
(6, 17, 3, '3', '45s',     '45s'), -- Plank

-- Intermediate Monday (Plan Day 8)
(8, 1,  1, '4', '8-10',  '90s'), -- Bench Press
(8, 3,  2, '3', '10-12', '75s'), -- Incline DB Press
(8, 12, 3, '3', '10-12', '60s'), -- DB Shoulder Press
(8, 13, 4, '3', '12-15', '60s'), -- Lateral Raises
(8, 16, 5, '3', '12-15', '60s'), -- Tricep Pushdown

-- Intermediate Tuesday (Plan Day 9)
(9, 4,  1, '4', '6-8',   '120s'), -- Deadlift
(9, 6,  2, '3', '8-10',  '90s'),  -- Pull-Ups
(9, 5,  3, '3', '8-10',  '75s'),  -- Barbell Row
(9, 14, 4, '3', '12-15', '60s'),  -- Rear Delt Fly
(9, 15, 5, '3', '10-12', '60s'),  -- Bicep Curls

-- Intermediate Wednesday (Plan Day 10)
(10, 8,  1, '4', '12-15', '90s'), -- Bodyweight Squats
(10, 9,  2, '4', '8-10',  '90s'), -- Romanian Deadlift
(10, 10, 3, '3', '12 each', '60s'), -- Walking Lunges
(10, 11, 4, '4', '15-20', '45s'), -- Calf Raise
(10, 17, 5, '3', '60s',   '45s'), -- Plank

-- Intermediate Thursday (Plan Day 11)
(11, 18, 1, '3', '30s', '45s'), -- Mountain Climbers
(11, 17, 2, '3', '45s', '45s'), -- Plank

-- Intermediate Friday (Plan Day 12)
(12, 2,  1, '3', '15-20', '60s'), -- Push-Ups
(12, 7,  2, '3', '10-12', '60s'), -- DB Row
(12, 12, 3, '3', '10-12', '60s'), -- DB Shoulder Press
(12, 15, 4, '3', '12',    '45s'), -- Bicep Curls
(12, 16, 5, '3', '12',    '45s'), -- Tricep Pushdown

-- Intermediate Saturday (Plan Day 13)
(13, 9,  1, '3', '10-12', '75s'), -- Romanian Deadlift
(13, 10, 2, '3', '10 each', '60s'), -- Walking Lunges
(13, 11, 3, '3', '20',    '45s'), -- Calf Raise
(13, 18, 4, '3', '40s',   '45s'), -- Mountain Climbers

-- Advanced Monday (Plan Day 15)
(15, 1,  1, '5', '5',     '120s'), -- Bench Press
(15, 3,  2, '4', '8-10',  '90s'),  -- Incline DB Press
(15, 2,  3, '3', 'AMRAP', '60s'),  -- Push-Ups
(15, 16, 4, '4', '12',    '60s'),  -- Tricep Pushdown

-- Advanced Tuesday (Plan Day 16)
(16, 4,  1, '5', '5',    '150s'), -- Deadlift
(16, 6,  2, '4', '8-10', '90s'),  -- Pull-Ups
(16, 5,  3, '4', '8-10', '90s'),  -- Barbell Row
(16, 14, 4, '4', '15',   '60s'),  -- Rear Delt Fly
(16, 15, 5, '4', '10',   '60s'),  -- Bicep Curls

-- Advanced Wednesday (Plan Day 17)
(17, 8,  1, '5', '15',    '90s'), -- Bodyweight Squats
(17, 10, 2, '4', '12 each', '75s'), -- Walking Lunges
(17, 9,  3, '4', '8',     '90s'), -- Romanian Deadlift
(17, 11, 4, '4', '20',    '45s'), -- Calf Raise

-- Advanced Thursday (Plan Day 18)
(18, 12, 1, '4', '8-10', '90s'), -- DB Shoulder Press
(18, 13, 2, '4', '15',   '60s'), -- Lateral Raises
(18, 17, 3, '4', '60s',  '45s'), -- Plank
(18, 18, 4, '4', '45s',  '45s'), -- Mountain Climbers

-- Advanced Friday (Plan Day 19)
(19, 5, 1, '4', '8-10', '75s'), -- Barbell Row
(19, 1, 2, '4', '8-10', '75s'), -- Bench Press
(19, 7, 3, '3', '12',   '60s'), -- DB Row
(19, 2, 4, '3', '20',   '45s'), -- Push-Ups

-- Advanced Saturday (Plan Day 20)
(20, 9,  1, '4', '10', '90s'), -- Romanian Deadlift
(20, 15, 2, '4', '12', '45s'), -- Bicep Curls
(20, 16, 3, '4', '12', '45s'), -- Tricep Pushdown
(20, 17, 4, '3', '75s', '45s'); -- Plank

-- ------------------------------------------------------------
-- 9. SEED DIET TEMPLATES (6 Nutrition Frameworks)
-- ------------------------------------------------------------
INSERT INTO `diet_templates`
(`id`, `diet_key`, `title`, `total_calories_str`, `total_protein_str`, `total_carbs_str`, `total_fat_str`)
VALUES
(1, 'balanced',    'Balanced Macro Nutrition Plan (40% Carbs / 30% Protein / 30% Fat)', '2,000 kcal', '149g', '191g', '62g'),
(2, 'highprotein', 'High-Protein Hypertrophy Fuel (35% Protein / 45% Carbs / 20% Fat)',   '2,200 kcal', '204g', '188g', '59g'),
(3, 'fatloss',     'Low-Calorie Shred Plan (High Satiety & Lean Protein)',                '1,480 kcal', '159g', '78g',  '47g'),
(4, 'vegetarian',  'High-Protein Vegetarian Blueprint',                                  '1,990 kcal', '143g', '212g', '56g'),
(5, 'vegan',       '100% Plant-Based High-Energy Plan',                                  '2,000 kcal', '125g', '232g', '59g'),
(6, 'keto',        'Keto / Low-Carb High-Fat Metabolic Plan (< 35g Net Carbs)',           '1,990 kcal', '144g', '20g',  '141g')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);

-- ------------------------------------------------------------
-- 10. SEED DIET TEMPLATE MEALS
-- ------------------------------------------------------------
INSERT INTO `diet_template_meals`
(`diet_template_id`, `meal_timing`, `title`, `description`, `calories_str`, `protein_str`, `carbs_str`, `fat_str`, `meal_order`)
VALUES
-- Balanced (Template 1)
(1, '🌅 Breakfast (7:30 AM)', 'Steel-Cut Oats with Berries & Whey', '1 cup rolled oats, 1 scoop whey protein, 1 tbsp chia seeds, half cup fresh blueberries, and almond milk.', '450 kcal', '34g', '55g', '10g', 1),
(1, '🍏 Mid-Morning (10:30 AM)', 'Greek Yogurt & Walnuts', '200g plain 0% Greek yogurt with 15g crushed walnuts and a drizzle of raw honey.', '220 kcal', '20g', '12g', '10g', 2),
(1, '🥗 Lunch (1:00 PM)', 'Grilled Chicken Breast with Brown Rice', '180g herb-seasoned chicken breast, 1 cup cooked brown rice, steamed broccoli, and 1 tsp extra virgin olive oil.', '580 kcal', '48g', '52g', '12g', 3),
(1, '⚡ Pre-Workout Fuel (4:30 PM)', 'Banana & Almond Butter Rice Cake', '1 ripe medium banana with 1 tbsp creamy almond butter on a whole-grain brown rice cake.', '210 kcal', '5g', '34g', '8g', 4),
(1, '🍽️ Dinner (7:30 PM)', 'Pan-Seared Salmon with Sweet Potato', '170g wild salmon fillet, 1 medium baked sweet potato, and large mixed greens salad with lemon dressing.', '540 kcal', '42g', '38g', '22g', 5),

-- High Protein (Template 2)
(2, '🌅 Breakfast (7:30 AM)', 'Egg White Omelet & Whole Wheat Toast', '4 egg whites + 1 whole egg, spinach, tomatoes, 2 slices sprouted grain toast, and 1 apple.', '420 kcal', '36g', '44g', '9g', 1),
(2, '🍏 Mid-Morning (10:30 AM)', 'Protein Shake & Raw Almonds', '1.5 scoops whey isolate mixed with cold water or skim milk, plus 20 raw almonds.', '280 kcal', '38g', '6g', '12g', 2),
(2, '🥗 Lunch (1:00 PM)', 'Lean Ground Turkey with Quinoa Bowl', '200g 93% lean ground turkey breast, 1 cup fluffy cooked quinoa, roasted bell peppers, and avocado slices.', '620 kcal', '52g', '54g', '16g', 3),
(2, '⚡ Post-Workout (4:30 PM)', 'Cream of Rice with Whey & Berries', '50g instant cream of rice with 1 scoop vanilla whey protein and sliced strawberries.', '310 kcal', '28g', '48g', '2g', 4),
(2, '🍽️ Dinner (7:30 PM)', 'Grilled Sirloin Steak with Asparagus', '180g lean top sirloin steak, roasted baby potatoes, and grilled asparagus spears tossed in olive oil.', '570 kcal', '50g', '36g', '20g', 5),

-- Fat Loss (Template 3)
(3, '🌅 Breakfast (8:00 AM)', 'Veggie Scramble & High-Fiber Berries', '3 whole eggs scrambled with spinach, mushrooms, and zucchini, paired with 1 cup fresh raspberries.', '330 kcal', '24g', '18g', '18g', 1),
(3, '🍏 Mid-Morning (11:00 AM)', 'Cottage Cheese with Cinnamon', '1 cup low-fat cottage cheese sprinkled with Ceylon cinnamon and chia seeds.', '180 kcal', '26g', '8g', '4g', 2),
(3, '🥗 Lunch (1:30 PM)', 'Tuna & Mixed Green Power Salad', '1 can solid light tuna in water, 3 cups dark greens, cucumber, tomatoes, 1 tbsp olive oil vinaigrette.', '390 kcal', '40g', '12g', '16g', 3),
(3, '⚡ Afternoon Snack (4:30 PM)', 'Green Apple & Whey Protein Isolate', '1 medium crisp green apple with 1 scoop cold whey isolate shaken in water.', '200 kcal', '25g', '22g', '1g', 4),
(3, '🍽️ Dinner (7:00 PM)', 'Herb Baked White Fish & Cauliflower Mash', '200g cod or tilapia fillet, garlic cauliflower mash, and roasted green beans.', '380 kcal', '44g', '18g', '8g', 5),

-- Vegetarian (Template 4)
(4, '🌅 Breakfast (7:30 AM)', 'Spiced Paneer / Tofu Scramble & Toast', '150g firm tofu or low-fat paneer cooked with turmeric, onions, bell peppers, on seeded bread.', '410 kcal', '28g', '38g', '14g', 1),
(4, '🍏 Mid-Morning (10:30 AM)', 'Greek Yogurt & Pumpkin Seeds', '200g Greek yogurt with 20g raw pumpkin seeds and diced pear.', '240 kcal', '22g', '16g', '9g', 2),
(4, '🥗 Lunch (1:00 PM)', 'Lentil Dahl with Basmati & Spinach', '1.5 cups hearty yellow dal (lentils), 1 cup cooked basmati rice, sautéed baby spinach, and cucumber raita.', '560 kcal', '30g', '82g', '10g', 3),
(4, '⚡ Afternoon (4:30 PM)', 'Roasted Chickpeas & Plant Shake', '50g crunchy spiced roasted chickpeas and a pea protein shake with oat milk.', '270 kcal', '25g', '28g', '5g', 4),
(4, '🍽️ Dinner (7:30 PM)', 'Edamame & Tempeh Quinoa Bowl', '100g grilled tempeh, half cup shelled edamame, 1 cup quinoa, and stir-fried Asian greens with sesame drizzle.', '510 kcal', '38g', '48g', '18g', 5),

-- Vegan (Template 5)
(5, '🌅 Breakfast (7:30 AM)', 'Overnight Oats with Hemp Seeds & Peanut Butter', 'Rolled oats soaked in soy milk with 2 tbsp hemp hearts, 1 tbsp peanut butter, and sliced bananas.', '470 kcal', '24g', '58g', '18g', 1),
(5, '🍏 Mid-Morning (10:30 AM)', 'Edamame & Citrus Fruit', '1 cup steamed edamame pods with sea salt plus an orange.', '220 kcal', '18g', '20g', '6g', 2),
(5, '🥗 Lunch (1:00 PM)', 'Crispy Tofu & Black Bean Burrito Bowl', '180g air-fried tofu cubes, black beans, brown rice, salsa, shredded romaine, and guacamole.', '590 kcal', '36g', '64g', '18g', 3),
(5, '⚡ Pre-Workout (4:30 PM)', 'Pea Protein Shake with Frozen Berries', '30g organic pea protein isolate blended with almond milk, spinach, and mixed blueberries.', '230 kcal', '27g', '20g', '3g', 4),
(5, '🍽️ Dinner (7:30 PM)', 'Chickpea & Sweet Potato Coconut Curry', 'Simmered chickpeas, tender sweet potatoes, kale, light coconut milk, and wild grain rice.', '490 kcal', '20g', '70g', '14g', 5),

-- Keto (Template 6)
(6, '🌅 Breakfast (8:00 AM)', 'Avocado & Scrambled Eggs with Cheddar', '3 pasture-raised eggs scrambled in grass-fed butter, topped with sharp cheddar and half an avocado.', '480 kcal', '26g', '5g', '38g', 1),
(6, '🍏 Mid-Morning (11:00 AM)', 'Macadamia Nuts & String Cheese', '30g raw macadamia nuts and 1 stick organic mozzarella cheese.', '260 kcal', '8g', '4g', '24g', 2),
(6, '🥗 Lunch (1:30 PM)', 'Bacon & Grilled Chicken Caesar Salad', '180g chicken breast, 2 strips crispy bacon, crisp romaine, parmesan, and creamy caesar dressing.', '560 kcal', '48g', '4g', '36g', 3),
(6, '⚡ Afternoon (4:30 PM)', 'Keto Collagen Shake with MCT Oil', '1 scoop collagen peptides mixed in cold water or almond milk with 1 tsp MCT oil.', '150 kcal', '18g', '1g', '8g', 4),
(6, '🍽️ Dinner (7:30 PM)', 'Pan-Fried Salmon with Garlic Herb Butter', '200g wild salmon cooked in garlic butter, served with sautéed spinach and roasted zucchini.', '540 kcal', '44g', '6g', '35g', 5);

-- ------------------------------------------------------------
-- 11. SEED REVIEWS (Community Feed)
-- ------------------------------------------------------------
INSERT INTO `reviews`
(`id`, `user_id`, `author_name`, `goal`, `stars`, `date_str`, `comment`, `helpful_votes`)
VALUES
('rev-1', 2, 'Sarah Jenkins', 'Weight Loss', 5, '2 days ago', 
 'Lost 14 kg in 4 months using the weekly planner and calorie tracker! The meal suggestions made prep so easy, and tracking water kept me energized throughout the day.', 24),

('rev-2', NULL, 'Rahul Verma', 'Form Correction', 5, '1 week ago', 
 'The exercise form guide is unbelievable! I had chronic front shoulder pinch during bench press until I read the common mistakes section about flared elbows. Immediate relief!', 38),

('rev-3', 1, 'Marcus Vance', 'Muscle Building', 5, '2 weeks ago', 
 'Followed the Intermediate PPL split for 10 weeks and added 4.5kg of lean mass. The built-in rest timer during sets is such a thoughtful feature—keeps you accountable.', 19),

('rev-4', NULL, 'Emily Watson', 'Consistency & Habit', 5, '3 weeks ago', 
 'As someone working 9-to-6 at a desk, the hydration wave animation and simple meal logging finally got me into a steady routine. Highly recommended to beginners!', 15),

('rev-5', NULL, 'Carlos Rivera', 'Beginner Journey', 4, '1 month ago', 
 'Clean interface, great GIFs, and love the Do\'s & Don\'ts format. Helped me feel confident walking into the gym without paying an exorbitant personal trainer fee.', 12)
ON DUPLICATE KEY UPDATE `author_name` = VALUES(`author_name`);

-- ------------------------------------------------------------
-- 12. SEED MOTIVATIONAL QUOTES
-- ------------------------------------------------------------
INSERT INTO `motivational_quotes` (`quote_text`, `author`) VALUES
('"Discipline is choosing between what you want now and what you want most."', 'Abraham Lincoln'),
('"We are what we repeatedly do. Excellence, then, is not an act, but a habit."', 'Will Durant'),
('"The body achieves what the mind believes."', 'Napoleon Hill'),
('"Take care of your body. It\'s the only place you have to live."', 'Jim Rohn'),
('"Action is the foundational key to all success."', 'Pablo Picasso'),
('"No citizen has a right to be an amateur in the matter of physical training."', 'Socrates'),
('"Strength does not come from physical capacity. It comes from an indomitable will."', 'Mahatma Gandhi');

-- ------------------------------------------------------------
-- 13. SEED INITIAL NUTRITION & MEALS FOR PRESET USER
-- ------------------------------------------------------------
INSERT INTO `user_daily_nutrition` (`user_id`, `log_date`, `water_ml`, `water_target_ml`, `calorie_target_kcal`)
VALUES
(1, CURDATE(), 1750, 2812, 2600),
(2, CURDATE(), 1200, 2432, 1384),
(3, CURDATE(), 2500, 3230, 3512)
ON DUPLICATE KEY UPDATE `water_ml` = VALUES(`water_ml`);

INSERT INTO `user_meal_logs` 
(`id`, `user_id`, `meal_type`, `food_name`, `calories`, `protein_g`, `carbs_g`, `fat_g`, `log_date`, `time_str`)
VALUES
('meal-seed-1', 1, 'Breakfast', 'Rolled Oats & Whey Protein', 420, 32, 54, 8, CURDATE(), '08:15 AM'),
('meal-seed-2', 1, 'Lunch', 'Grilled Chicken & Rice', 580, 48, 52, 12, CURDATE(), '01:30 PM'),
('meal-seed-3', 1, 'Quick Log', 'Banana with Peanut Butter', 220, 6, 30, 9, CURDATE(), '04:45 PM')
ON DUPLICATE KEY UPDATE `food_name` = VALUES(`food_name`);

-- ------------------------------------------------------------
-- 14. SEED SAMPLE WORKOUT COMPLETIONS (Alex Vance - Monday)
-- ------------------------------------------------------------
INSERT INTO `user_workout_completions` (`user_id`, `day_name`, `exercise_index`, `is_completed`)
VALUES
(1, 'Monday', 0, 1),
(1, 'Monday', 1, 1),
(1, 'Monday', 2, 1)
ON DUPLICATE KEY UPDATE `is_completed` = VALUES(`is_completed`);
