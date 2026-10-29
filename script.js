/* =========================================================
   FITNESS GUIDE (FIT GURU) - COMPLETE SCRIPT.JS
   ========================================================= */

"use strict";

/* =========================================================
   1. GLOBAL DATA & STATE
   ========================================================= */

let currentUserProfile = null;
let selectedDay = "Monday";
let restDaySelected = "Sunday";
let selectedLevel = "intermediate";

// Water state
let waterCount = 0;
let waterTarget = 3000;

// Calories & Meals state
let calorieTarget = 2200;
let loggedMeals = [];

// Weekly planner completion state { Monday: [true, false, ...], ... }
let plannerCompletions = {};

// Timer state
let timerInterval = null;
let timerSeconds = 60;
let initialTimerSeconds = 60;
let isTimerRunning = false;

// Audio context for timer beep
let audioCtx = null;

// Reviews state
let userReviews = [];

/* =========================================================
   BACKEND REST API INTEGRATION
   ========================================================= */

async function apiFetch(endpoint, options = {}) {
    try {
        const res = await fetch(endpoint, {
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {})
            },
            ...options
        });
        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }
        return await res.json();
    } catch (err) {
        return null;
    }
}

/* =========================================================
   2. EXERCISE DATABASE WITH GIFS, DO'S & DON'TS
   ========================================================= */

const exerciseDatabase = [
    // --- CHEST ---
    {
        name: "Bench Press",
        category: "Chest",
        difficulty: "Intermediate",
        primaryMuscle: "Pectoralis Major",
        secondaryMuscles: "Triceps, Anterior Deltoids",
        gifUrl: "https://static.exercisedb.dev/media/EIeI8Vf.gif",
        dos: [
            "Plant feet firmly on the ground and retract shoulder blades into the bench.",
            "Maintain a slight natural arch in the lower back while keeping glutes pinned.",
            "Lower the barbell under control to the lower-to-mid chest line.",
            "Keep wrists straight and elbows tucked at roughly 45 to 70 degrees."
        ],
        donts: [
            "Flaring elbows straight out at 90 degrees (excessive shoulder impingement).",
            "Bouncing the barbell forcefully off the ribcage or sternum.",
            "Lifting hips and butt off the bench to generate false leverage.",
            "Bending wrists backward, creating severe wrist joint strain."
        ],
        breathing: "Inhale deeply into the abdomen on the way down; exhale forcefully as you drive through the sticking point.",
        proTip: "Try to 'bend the bar' in half with your hands throughout the press to fire the lats and stabilize the shoulder capsule."
    },
    {
        name: "Push-Ups",
        category: "Chest",
        difficulty: "Beginner",
        primaryMuscle: "Pectoralis Major",
        secondaryMuscles: "Triceps, Core, Deltoids",
        gifUrl: "https://static.exercisedb.dev/media/I4hDWkc.gif",
        dos: [
            "Place hands slightly wider than shoulder-width, fingers spread for ground grip.",
            "Form a completely straight line from the crown of your head to your heels.",
            "Engage glutes and brace your core as if holding an active plank.",
            "Lower chest until it is approximately 2 inches above the floor."
        ],
        donts: [
            "Sagging hips and lumbar spine toward the floor.",
            "Flaring elbows excessively out like chicken wings.",
            "Craning the neck downward toward the floor rather than keeping it neutral.",
            "Performing short, hurried half-reps without full lockout."
        ],
        breathing: "Inhale as you lower your chest smoothly; exhale firmly as you push the ground away.",
        proTip: "Screw your hands into the floor outwardly to lock your shoulders into their strongest biomechanical groove."
    },
    {
        name: "Incline Dumbbell Press",
        category: "Chest",
        difficulty: "Intermediate",
        primaryMuscle: "Upper Chest (Clavicular Head)",
        secondaryMuscles: "Front Deltoids, Triceps",
        gifUrl: "https://static.exercisedb.dev/media/3TZduzM.gif",
        dos: [
            "Set bench to an incline of 30 to 45 degrees.",
            "Drive dumbbells upward in a slight converging arc without banging them.",
            "Keep shoulder blades pinned to the bench throughout the movement.",
            "Lower dumbbells until you feel a deep, comfortable stretch across the upper chest."
        ],
        donts: [
            "Setting bench incline above 45 degrees (shifts emphasis to shoulders).",
            "Clanking the dumbbells violently together at the peak.",
            "Allowing elbows to flare backwards behind the torso.",
            "Lifting feet off the floor or squirming under load."
        ],
        breathing: "Inhale on the controlled 2-second descent; exhale as you press dumbbells upward.",
        proTip: "Think about pressing the biceps toward each other at the top for maximum upper-chest contraction."
    },

    // --- BACK ---
    {
        name: "Deadlift",
        category: "Back",
        difficulty: "Advanced",
        primaryMuscle: "Hamstrings, Glutes, Erector Spinae",
        secondaryMuscles: "Lats, Traps, Forearms, Core",
        gifUrl: "https://static.exercisedb.dev/media/ila4NZS.gif",
        dos: [
            "Stand with feet hip-width apart, barbell directly over the midfoot.",
            "Hinge hips back, grip the bar, and pull the slack out before lifting.",
            "Brace core with a deep Valsalva breath and lock lats tight against ribs.",
            "Drive feet through the floor, extending hips and knees simultaneously."
        ],
        donts: [
            "Rounding the lower back (lumbar flexion) under heavy load.",
            "Allowing the barbell to drift forward away from the shins.",
            "Hyperextending and leaning backward excessively at the lockout.",
            "Jerking the barbell off the floor with slack in the arms."
        ],
        breathing: "Breathe into belly and brace before pulling; exhale only after passing knees or locking out.",
        proTip: "Treat the deadlift not as a pull, but as an aggressive leg press into the floor while holding the bar."
    },
    {
        name: "Barbell Row",
        category: "Back",
        difficulty: "Intermediate",
        primaryMuscle: "Latissimus Dorsi, Rhomboids",
        secondaryMuscles: "Biceps, Rear Deltoids, Lower Back",
        gifUrl: "https://static.exercisedb.dev/media/eZyBC3j.gif",
        dos: [
            "Hinge hips back to a 45 to 60-degree torso angle, spine neutral.",
            "Pull barbell toward your lower abdomen / belly button.",
            "Drive elbows straight back and squeeze shoulder blades together at the top.",
            "Control the barbell down without letting shoulders round forward."
        ],
        donts: [
            "Standing too upright, which turns the movement into a shrug.",
            "Using aggressive torso momentum or jerking to heave the bar.",
            "Letting wrists curl in (pull with the elbows, not wrists).",
            "Rounding the thoracic or lumbar spine."
        ],
        breathing: "Exhale as you pull the bar into your torso; inhale as you lower under control.",
        proTip: "Imagine pulling through your elbows, treating your hands merely as hooks holding the bar."
    },
    {
        name: "Pull-Ups",
        category: "Back",
        difficulty: "Intermediate",
        primaryMuscle: "Latissimus Dorsi",
        secondaryMuscles: "Biceps, Rhomboids, Core",
        gifUrl: "https://static.exercisedb.dev/media/lBDjFxJ.gif",
        dos: [
            "Grip the bar slightly wider than shoulder-width with overhand grip.",
            "Start from a dead hang with active shoulders (depress scapulae first).",
            "Drive elbows down and back until your chin clears the bar comfortably.",
            "Control your descent through a full range of motion."
        ],
        donts: [
            "Kicking or kipping your legs to swing yourself up.",
            "Reaching with your chin while keeping chest sunken.",
            "Doing half-reps and avoiding the full extension at the bottom.",
            "Rolling shoulders forward at the top of the rep."
        ],
        breathing: "Exhale on the pull upward; inhale smoothly as you lower into the stretch.",
        proTip: "Think about pulling your chest to the bar rather than just your chin over the bar."
    },
    {
        name: "Dumbbell Row",
        category: "Back",
        difficulty: "Beginner",
        primaryMuscle: "Lats, Upper Back",
        secondaryMuscles: "Biceps, Core",
        gifUrl: "https://static.exercisedb.dev/media/BJ0Hz5L.gif",
        dos: [
            "Support non-working knee and hand firmly on a flat bench.",
            "Keep spine parallel to the floor with core lightly braced.",
            "Pull dumbbell in an arc back toward your hip pocket.",
            "Feel a full lat stretch at the bottom before initiating the next rep."
        ],
        donts: [
            "Rotating the torso open violently toward the ceiling.",
            "Pulling the weight straight up to the chest instead of back to hip.",
            "Allowing the working shoulder to slouch downward completely unsupported.",
            "Using momentum and swinging the dumbbell like a pendulum."
        ],
        breathing: "Exhale as you pull toward the hip; inhale as you stretch downward.",
        proTip: "Pause for half a second at the peak of the contraction to feel the lat clamp down."
    },

    // --- LEGS ---
    {
        name: "Bodyweight Squats",
        category: "Legs",
        difficulty: "Beginner",
        primaryMuscle: "Quadriceps, Glutes",
        secondaryMuscles: "Hamstrings, Core, Calves",
        gifUrl: "https://static.exercisedb.dev/media/zG0zs85.gif",
        dos: [
            "Set feet shoulder-width apart with toes turned out 15 to 30 degrees.",
            "Initiate movement by unlocking hips and knees simultaneously.",
            "Track knees out in the same direction as your toes.",
            "Descend until hip crease is at or slightly below parallel with knees."
        ],
        donts: [
            "Letting knees cave inward (valgus collapse) on descent or ascent.",
            "Allowing heels to lift off the floor (weight shifting onto toes).",
            "Rounding the spine and folding chest forward.",
            "Cutting depth short by stopping high."
        ],
        breathing: "Inhale as you sit down; exhale as you push the floor away to stand tall.",
        proTip: "Keep your chest tall and imagine spreading the floor apart with the soles of your feet."
    },
    {
        name: "Romanian Deadlift",
        category: "Legs",
        difficulty: "Intermediate",
        primaryMuscle: "Hamstrings, Gluteus Maximus",
        secondaryMuscles: "Erector Spinae, Core",
        gifUrl: "https://static.exercisedb.dev/media/wQ2c4XD.gif",
        dos: [
            "Stand with feet hip-width apart and a slight soft bend in knees.",
            "Hinge hips backwards as if trying to touch the wall behind you.",
            "Keep the barbell or dumbbells glued close against your legs.",
            "Stop when hamstrings reach full stretch, usually just below kneecap level."
        ],
        donts: [
            "Bending knees excessively into a conventional squat movement.",
            "Rounding the lower back to reach lower to the floor.",
            "Letting the weight drift far away from your legs.",
            "Hyperextending the hips forward at the top."
        ],
        breathing: "Inhale on the hinge backward; exhale as glutes contract forward to stand.",
        proTip: "The motion is strictly horizontal (hips traveling back), not vertical."
    },
    {
        name: "Walking Lunges",
        category: "Legs",
        difficulty: "Beginner",
        primaryMuscle: "Quadriceps, Glutes",
        secondaryMuscles: "Hamstrings, Calves, Core",
        gifUrl: "https://static.exercisedb.dev/media/IZVHb27.gif",
        dos: [
            "Take an ample step forward so both knees bend to 90 degrees.",
            "Keep front knee stacked directly over the ankle.",
            "Gently kiss the back knee to the floor with zero hard impact.",
            "Push through the front heel to drive into the next step."
        ],
        donts: [
            "Taking too short of a stride, causing the front knee to slam forward.",
            "Letting the front knee wobble inward toward the centerline.",
            "Slamming the rear knee hard against the ground.",
            "Leaning the torso excessively far forward."
        ],
        breathing: "Inhale stepping down; exhale as you push up and forward into the next step.",
        proTip: "Stay on train tracks, not a tightrope—keep feet hip-width apart laterally for balance."
    },
    {
        name: "Calf Raise",
        category: "Legs",
        difficulty: "Beginner",
        primaryMuscle: "Gastrocnemius, Soleus",
        secondaryMuscles: "Tibialis Posterior",
        gifUrl: "https://static.exercisedb.dev/media/bJYHBIN.gif",
        dos: [
            "Place the balls of your feet on an elevated step or block.",
            "Lower heels for a deep 2-second stretch below step level.",
            "Drive all the way up onto the big toe for a peaked contraction.",
            "Hold the top squeeze for a full 1-second pause."
        ],
        donts: [
            "Bouncing rapidly at the bottom utilizing the Achilles tendon spring.",
            "Bending knees back and forth to heave the weight.",
            "Rolling weight onto the outer pinky edge of the foot.",
            "Using heavy momentum rather than muscular control."
        ],
        breathing: "Exhale on the upward push; inhale on the controlled descent.",
        proTip: "Pausing at the absolute bottom eliminates elastic rebound and forces pure calf fiber recruitment."
    },

    // --- SHOULDERS ---
    {
        name: "Dumbbell Shoulder Press",
        category: "Shoulders",
        difficulty: "Intermediate",
        primaryMuscle: "Anterior & Lateral Deltoids",
        secondaryMuscles: "Triceps, Upper Traps",
        gifUrl: "https://static.exercisedb.dev/media/znQUdHY.gif",
        dos: [
            "Sit tall with back supported, or stand with glutes braced tight.",
            "Start dumbbells at ear height with elbows tucked at roughly 60 degrees.",
            "Press dumbbells overhead until arms are nearly straight without banging.",
            "Control the descent slowly back down to shoulder height."
        ],
        donts: [
            "Arching lower back excessively to turn the press into an incline bench.",
            "Flaring elbows 90 degrees out into the high-impingement zone.",
            "Locking out elbows violently with jarring impact.",
            "Dropping weights hurriedly without an eccentric phase."
        ],
        breathing: "Inhale at the bottom; exhale as you press the weight overhead.",
        proTip: "Keep ribs pulled down and abs tightly clamped to protect your lumbar spine."
    },
    {
        name: "Lateral Raises",
        category: "Shoulders",
        difficulty: "Beginner",
        primaryMuscle: "Lateral Deltoids (Side Delts)",
        secondaryMuscles: "Trapezius, Forearms",
        gifUrl: "https://static.exercisedb.dev/media/DsgkuIt.gif",
        dos: [
            "Stand with a slight forward hip hinge (10-15 degrees).",
            "Lead with the elbows, maintaining a slight soft bend in arms.",
            "Raise dumbbells to parallel with the floor (shoulder level).",
            "Lower slowly over a 2-second negative count."
        ],
        donts: [
            "Swinging hips or using body bounce to heave heavy dumbbells.",
            "Shrugging traps up toward ears on every repetition.",
            "Raising weights higher than shoulder level with hands above elbows.",
            "Dropping weights quickly without fighting gravity."
        ],
        breathing: "Exhale on the lift; inhale smoothly as dumbbells return to thighs.",
        proTip: "Think about pushing the dumbbells OUT toward the walls rather than UP."
    },
    {
        name: "Rear Delt Fly",
        category: "Shoulders",
        difficulty: "Beginner",
        primaryMuscle: "Posterior Deltoids (Rear Delts)",
        secondaryMuscles: "Rhomboids, Mid Trapezius",
        gifUrl: "https://static.exercisedb.dev/media/mu5Guxt.gif",
        dos: [
            "Hinge at the hips until torso is nearly parallel to the floor.",
            "Keep a slight bend in elbows and maintain flat back alignment.",
            "Sweep dumbbells out and slightly forward in a wide arc.",
            "Squeeze rear deltoids at the top of the motion."
        ],
        donts: [
            "Using heavy weights that force you to yank with your lower back.",
            "Bending elbows to 90 degrees and turning it into a row.",
            "Looking up and cranking the neck backwards.",
            "Dropping chest between repetitions."
        ],
        breathing: "Exhale raising the weights outward; inhale lowering them smoothly.",
        proTip: "Turn your pinkies slightly upward as if pouring water out of pitchers at the top."
    },

    // --- ARMS ---
    {
        name: "Bicep Curls",
        category: "Arms",
        difficulty: "Beginner",
        primaryMuscle: "Biceps Brachii",
        secondaryMuscles: "Brachialis, Forearms",
        gifUrl: "https://static.exercisedb.dev/media/NbVPDMW.gif",
        dos: [
            "Keep elbows pinned firmly at your sides throughout the curl.",
            "Supinate your wrists (turn palms upward) as you curl the dumbbell.",
            "Squeeze biceps hard at the peak of the curl.",
            "Lower dumbbells under total control until arms are fully extended."
        ],
        donts: [
            "Swinging torso forward and backward to gain momentum.",
            "Allowing elbows to drift forward past your ribcage to rest.",
            "Bending wrists backward into wrist extension.",
            "Performing short half-reps without full stretch at the bottom."
        ],
        breathing: "Exhale as you curl dumbbells toward shoulders; inhale as you lower.",
        proTip: "Keep elbows glued to an imaginary wall behind you to prevent deltoid takeover."
    },
    {
        name: "Tricep Pushdown",
        category: "Arms",
        difficulty: "Beginner",
        primaryMuscle: "Triceps Brachii (All 3 heads)",
        secondaryMuscles: "Forearms, Core",
        gifUrl: "https://static.exercisedb.dev/media/gAwDzB3.gif",
        dos: [
            "Keep elbows tucked tightly at ribs with upper arms completely vertical.",
            "Push cable attachment down until triceps contract into full lockout.",
            "Spread rope ends apart at the bottom for extra contraction.",
            "Allow hands to return to chest height for a full triceps stretch."
        ],
        donts: [
            "Letting elbows flare outward or drift forward during the movement.",
            "Using body weight to lean over the bar and press with chest.",
            "Failing to achieve full extension at the bottom.",
            "Letting the cable stack crash down between reps."
        ],
        breathing: "Exhale pushing downward; inhale controlling the cable back up.",
        proTip: "Lock your shoulder blades back and down before starting your set."
    },

    // --- CORE ---
    {
        name: "Plank",
        category: "Core",
        difficulty: "Beginner",
        primaryMuscle: "Rectus Abdominis, Transverse Abdominis",
        secondaryMuscles: "Glutes, Deltoids, Lower Back",
        gifUrl: "https://static.exercisedb.dev/media/mu5Guxt.gif",
        dos: [
            "Rest on forearms with elbows stacked directly beneath shoulders.",
            "Keep spine neutral: straight line from crown of head to heels.",
            "Squeeze glutes tight and pull belly button up toward spine.",
            "Actively push through elbows to prevent shoulder blades from collapsing."
        ],
        donts: [
            "Sagging the lower back and letting hips drop toward the floor.",
            "Piking the hips high up in the air into a triangle shape.",
            "Holding your breath during the isometric hold.",
            "Looking up or dropping the head between the arms."
        ],
        breathing: "Breathe continuously with controlled diaphragmatic breaths.",
        proTip: "Actively pull your elbows toward your toes isometrically to double core tension."
    },
    {
        name: "Mountain Climbers",
        category: "Core",
        difficulty: "Beginner",
        primaryMuscle: "Core, Hip Flexors",
        secondaryMuscles: "Shoulders, Calves, Cardiovascular",
        gifUrl: "https://static.exercisedb.dev/media/RJgzwny.gif",
        dos: [
            "Start in a solid high plank with wrists directly beneath shoulders.",
            "Drive knees forward toward chest alternately with rhythm.",
            "Keep hips low and level throughout the entire duration.",
            "Maintain a steady, controlled pace without bouncing hips."
        ],
        donts: [
            "Letting hips bounce high up into the air.",
            "Allowing hands to slide forward in front of shoulders.",
            "Rounding shoulders or collapsing core stability.",
            "Holding your breath during cardio intervals."
        ],
        breathing: "Keep a steady 2-step breathing rhythm synchronized with your leg drives.",
        proTip: "Focus on abdominal tension to pull the knee in rather than just kicking with your feet."
    }
];

/* =========================================================
   3. WEEKLY ROUTINE TEMPLATES BY LEVEL & GOAL
   ========================================================= */

const weeklyTemplates = {
    beginner: {
        splitName: "Full-Body Fundamentals (3x Week + Active Recovery)",
        Monday: {
            title: "Full Body A: Push & Quads",
            duration: "45 mins",
            calories: "320-380 kcal",
            exercises: [
                { name: "Push-Ups", sets: "3", reps: "10-12", rest: "60s" },
                { name: "Bodyweight Squats", sets: "3", reps: "12-15", rest: "60s" },
                { name: "Dumbbell Row", sets: "3", reps: "10-12", rest: "60s" },
                { name: "Plank", sets: "3", reps: "30-45s", rest: "45s" }
            ]
        },
        Tuesday: {
            title: "Active Recovery & Mobility",
            duration: "30 mins",
            calories: "180-220 kcal",
            exercises: [
                { name: "Walking Lunges", sets: "2", reps: "12 each", rest: "45s" },
                { name: "Calf Raise", sets: "3", reps: "15", rest: "45s" },
                { name: "Plank", sets: "2", reps: "30s", rest: "45s" }
            ]
        },
        Wednesday: {
            title: "Full Body B: Pull & Posterior Chain",
            duration: "45 mins",
            calories: "340-400 kcal",
            exercises: [
                { name: "Dumbbell Row", sets: "3", reps: "10-12", rest: "60s" },
                { name: "Romanian Deadlift", sets: "3", reps: "10-12", rest: "60s" },
                { name: "Dumbbell Shoulder Press", sets: "3", reps: "10-12", rest: "60s" },
                { name: "Mountain Climbers", sets: "3", reps: "30s", rest: "45s" }
            ]
        },
        Thursday: {
            title: "Core & Light Conditioning",
            duration: "30 mins",
            calories: "200-250 kcal",
            exercises: [
                { name: "Mountain Climbers", sets: "3", reps: "30s", rest: "45s" },
                { name: "Plank", sets: "3", reps: "45s", rest: "45s" },
                { name: "Walking Lunges", sets: "2", reps: "10 each", rest: "45s" }
            ]
        },
        Friday: {
            title: "Full Body C: Strength & Arms",
            duration: "45 mins",
            calories: "350-420 kcal",
            exercises: [
                { name: "Bodyweight Squats", sets: "3", reps: "15", rest: "60s" },
                { name: "Push-Ups", sets: "3", reps: "12", rest: "60s" },
                { name: "Bicep Curls", sets: "3", reps: "12", rest: "45s" },
                { name: "Tricep Pushdown", sets: "3", reps: "12", rest: "45s" },
                { name: "Calf Raise", sets: "3", reps: "15", rest: "45s" }
            ]
        },
        Saturday: {
            title: "Weekend Functional Conditioning",
            duration: "35 mins",
            calories: "220-280 kcal",
            exercises: [
                { name: "Walking Lunges", sets: "3", reps: "12 each", rest: "45s" },
                { name: "Lateral Raises", sets: "3", reps: "12", rest: "45s" },
                { name: "Plank", sets: "3", reps: "45s", rest: "45s" }
            ]
        },
        Sunday: {
            title: "Rest & System Regeneration",
            duration: "0 mins",
            calories: "Rest Day",
            exercises: []
        }
    },

    intermediate: {
        splitName: "Upper / Lower / PPL Hypertrophy Split",
        Monday: {
            title: "Push Day: Chest, Shoulders & Triceps",
            duration: "55 mins",
            calories: "420-500 kcal",
            exercises: [
                { name: "Bench Press", sets: "4", reps: "8-10", rest: "90s" },
                { name: "Incline Dumbbell Press", sets: "3", reps: "10-12", rest: "75s" },
                { name: "Dumbbell Shoulder Press", sets: "3", reps: "10-12", rest: "60s" },
                { name: "Lateral Raises", sets: "3", reps: "12-15", rest: "60s" },
                { name: "Tricep Pushdown", sets: "3", reps: "12-15", rest: "60s" }
            ]
        },
        Tuesday: {
            title: "Pull Day: Back, Rear Delts & Biceps",
            duration: "55 mins",
            calories: "440-520 kcal",
            exercises: [
                { name: "Deadlift", sets: "4", reps: "6-8", rest: "120s" },
                { name: "Pull-Ups", sets: "3", reps: "8-10", rest: "90s" },
                { name: "Barbell Row", sets: "3", reps: "8-10", rest: "75s" },
                { name: "Rear Delt Fly", sets: "3", reps: "12-15", rest: "60s" },
                { name: "Bicep Curls", sets: "3", reps: "10-12", rest: "60s" }
            ]
        },
        Wednesday: {
            title: "Legs & Core Day: Quads, Hams & Abs",
            duration: "60 mins",
            calories: "480-560 kcal",
            exercises: [
                { name: "Bodyweight Squats", sets: "4", reps: "12-15", rest: "90s" },
                { name: "Romanian Deadlift", sets: "4", reps: "8-10", rest: "90s" },
                { name: "Walking Lunges", sets: "3", reps: "12 each", rest: "60s" },
                { name: "Calf Raise", sets: "4", reps: "15-20", rest: "45s" },
                { name: "Plank", sets: "3", reps: "60s", rest: "45s" }
            ]
        },
        Thursday: {
            title: "Active Recovery & Mobility Flow",
            duration: "30 mins",
            calories: "180-240 kcal",
            exercises: [
                { name: "Mountain Climbers", sets: "3", reps: "30s", rest: "45s" },
                { name: "Plank", sets: "3", reps: "45s", rest: "45s" }
            ]
        },
        Friday: {
            title: "Upper Body Hypertrophy & Arms",
            duration: "55 mins",
            calories: "430-510 kcal",
            exercises: [
                { name: "Push-Ups", sets: "3", reps: "15-20", rest: "60s" },
                { name: "Dumbbell Row", sets: "3", reps: "10-12", rest: "60s" },
                { name: "Dumbbell Shoulder Press", sets: "3", reps: "10-12", rest: "60s" },
                { name: "Bicep Curls", sets: "3", reps: "12", rest: "45s" },
                { name: "Tricep Pushdown", sets: "3", reps: "12", rest: "45s" }
            ]
        },
        Saturday: {
            title: "Lower Body & Metabolic Core",
            duration: "50 mins",
            calories: "420-490 kcal",
            exercises: [
                { name: "Romanian Deadlift", sets: "3", reps: "10-12", rest: "75s" },
                { name: "Walking Lunges", sets: "3", reps: "10 each", rest: "60s" },
                { name: "Calf Raise", sets: "3", reps: "20", rest: "45s" },
                { name: "Mountain Climbers", sets: "3", reps: "40s", rest: "45s" }
            ]
        },
        Sunday: {
            title: "Rest & Muscle Protein Synthesis",
            duration: "0 mins",
            calories: "Rest Day",
            exercises: []
        }
    },

    advanced: {
        splitName: "High-Volume Power & Hypertrophy Split",
        Monday: {
            title: "Heavy Bench & Upper Power",
            duration: "65 mins",
            calories: "500-600 kcal",
            exercises: [
                { name: "Bench Press", sets: "5", reps: "5", rest: "120s" },
                { name: "Incline Dumbbell Press", sets: "4", reps: "8-10", rest: "90s" },
                { name: "Push-Ups", sets: "3", reps: "AMRAP", rest: "60s" },
                { name: "Tricep Pushdown", sets: "4", reps: "12", rest: "60s" }
            ]
        },
        Tuesday: {
            title: "Posterior Chain Power & Pull",
            duration: "65 mins",
            calories: "520-620 kcal",
            exercises: [
                { name: "Deadlift", sets: "5", reps: "5", rest: "150s" },
                { name: "Pull-Ups", sets: "4", reps: "8-10", rest: "90s" },
                { name: "Barbell Row", sets: "4", reps: "8-10", rest: "90s" },
                { name: "Rear Delt Fly", sets: "4", reps: "15", rest: "60s" },
                { name: "Bicep Curls", sets: "4", reps: "10", rest: "60s" }
            ]
        },
        Wednesday: {
            title: "Heavy Squats & Quad Hypertrophy",
            duration: "65 mins",
            calories: "550-650 kcal",
            exercises: [
                { name: "Bodyweight Squats", sets: "5", reps: "15", rest: "90s" },
                { name: "Walking Lunges", sets: "4", reps: "12 each", rest: "75s" },
                { name: "Romanian Deadlift", sets: "4", reps: "8", rest: "90s" },
                { name: "Calf Raise", sets: "4", reps: "20", rest: "45s" }
            ]
        },
        Thursday: {
            title: "Delts & Core Conditioning",
            duration: "50 mins",
            calories: "380-460 kcal",
            exercises: [
                { name: "Dumbbell Shoulder Press", sets: "4", reps: "8-10", rest: "90s" },
                { name: "Lateral Raises", sets: "4", reps: "15", rest: "60s" },
                { name: "Plank", sets: "4", reps: "60s", rest: "45s" },
                { name: "Mountain Climbers", sets: "4", reps: "45s", rest: "45s" }
            ]
        },
        Friday: {
            title: "Back & Chest Volume Giant Set",
            duration: "60 mins",
            calories: "480-580 kcal",
            exercises: [
                { name: "Barbell Row", sets: "4", reps: "8-10", rest: "75s" },
                { name: "Bench Press", sets: "4", reps: "8-10", rest: "75s" },
                { name: "Dumbbell Row", sets: "3", reps: "12", rest: "60s" },
                { name: "Push-Ups", sets: "3", reps: "20", rest: "45s" }
            ]
        },
        Saturday: {
            title: "Hamstrings, Arms & Work Capacity",
            duration: "55 mins",
            calories: "450-540 kcal",
            exercises: [
                { name: "Romanian Deadlift", sets: "4", reps: "10", rest: "90s" },
                { name: "Bicep Curls", sets: "4", reps: "12", rest: "45s" },
                { name: "Tricep Pushdown", sets: "4", reps: "12", rest: "45s" },
                { name: "Plank", sets: "3", reps: "75s", rest: "45s" }
            ]
        },
        Sunday: {
            title: "Complete Rest & Neurological Recovery",
            duration: "0 mins",
            calories: "Rest Day",
            exercises: []
        }
    }
};

/* =========================================================
   4. SUGGESTED DIET PLANS BY GOAL & PREFERENCE
   ========================================================= */

const dietPlansDatabase = {
    balanced: {
        title: "Balanced Macro Nutrition Plan (40% Carbs / 30% Protein / 30% Fat)",
        meals: [
            {
                time: "🌅 Breakfast (7:30 AM)",
                title: "Steel-Cut Oats with Berries & Whey",
                desc: "1 cup rolled oats, 1 scoop whey protein, 1 tbsp chia seeds, half cup fresh blueberries, and almond milk.",
                cals: "450 kcal",
                p: "34g", c: "55g", f: "10g"
            },
            {
                time: "🍏 Mid-Morning (10:30 AM)",
                title: "Greek Yogurt & Walnuts",
                desc: "200g plain 0% Greek yogurt with 15g crushed walnuts and a drizzle of raw honey.",
                cals: "220 kcal",
                p: "20g", c: "12g", f: "10g"
            },
            {
                time: "🥗 Lunch (1:00 PM)",
                title: "Grilled Chicken Breast with Brown Rice",
                desc: "180g herb-seasoned chicken breast, 1 cup cooked brown rice, steamed broccoli, and 1 tsp extra virgin olive oil.",
                cals: "580 kcal",
                p: "48g", c: "52g", f: "12g"
            },
            {
                time: "⚡ Pre-Workout Fuel (4:30 PM)",
                title: "Banana & Almond Butter Rice Cake",
                desc: "1 ripe medium banana with 1 tbsp creamy almond butter on a whole-grain brown rice cake.",
                cals: "210 kcal",
                p: "5g", c: "34g", f: "8g"
            },
            {
                time: "🍽️ Dinner (7:30 PM)",
                title: "Pan-Seared Salmon with Sweet Potato",
                desc: "170g wild salmon fillet, 1 medium baked sweet potato, and large mixed greens salad with lemon dressing.",
                cals: "540 kcal",
                p: "42g", c: "38g", f: "22g"
            }
        ],
        totals: { cals: "2,000 kcal", p: "149g", c: "191g", f: "62g" }
    },

    highprotein: {
        title: "High-Protein Hypertrophy Fuel (35% Protein / 45% Carbs / 20% Fat)",
        meals: [
            {
                time: "🌅 Breakfast (7:30 AM)",
                title: "Egg White Omelet & Whole Wheat Toast",
                desc: "4 egg whites + 1 whole egg, spinach, tomatoes, 2 slices sprouted grain toast, and 1 apple.",
                cals: "420 kcal",
                p: "36g", c: "44g", f: "9g"
            },
            {
                time: "🍏 Mid-Morning (10:30 AM)",
                title: "Protein Shake & Raw Almonds",
                desc: "1.5 scoops whey isolate mixed with cold water or skim milk, plus 20 raw almonds.",
                cals: "280 kcal",
                p: "38g", c: "6g", f: "12g"
            },
            {
                time: "🥗 Lunch (1:00 PM)",
                title: "Lean Ground Turkey with Quinoa Bowl",
                desc: "200g 93% lean ground turkey breast, 1 cup fluffy cooked quinoa, roasted bell peppers, and avocado slices.",
                cals: "620 kcal",
                p: "52g", c: "54g", f: "16g"
            },
            {
                time: "⚡ Post-Workout (4:30 PM)",
                title: "Cream of Rice with Whey & Berries",
                desc: "50g instant cream of rice with 1 scoop vanilla whey protein and sliced strawberries.",
                cals: "310 kcal",
                p: "28g", c: "48g", f: "2g"
            },
            {
                time: "🍽️ Dinner (7:30 PM)",
                title: "Grilled Sirloin Steak with Asparagus",
                desc: "180g lean top sirloin steak, roasted baby potatoes, and grilled asparagus spears tossed in olive oil.",
                cals: "570 kcal",
                p: "50g", c: "36g", f: "20g"
            }
        ],
        totals: { cals: "2,200 kcal", p: "204g", c: "188g", f: "59g" }
    },

    fatloss: {
        title: "Low-Calorie Shred Plan (High Satiety & Lean Protein)",
        meals: [
            {
                time: "🌅 Breakfast (8:00 AM)",
                title: "Veggie Scramble & High-Fiber Berries",
                desc: "3 whole eggs scrambled with spinach, mushrooms, and zucchini, paired with 1 cup fresh raspberries.",
                cals: "330 kcal",
                p: "24g", c: "18g", f: "18g"
            },
            {
                time: "🍏 Mid-Morning (11:00 AM)",
                title: "Cottage Cheese with Cinnamon",
                desc: "1 cup low-fat cottage cheese sprinkled with Ceylon cinnamon and chia seeds.",
                cals: "180 kcal",
                p: "26g", c: "8g", f: "4g"
            },
            {
                time: "🥗 Lunch (1:30 PM)",
                title: "Tuna & Mixed Green Power Salad",
                desc: "1 can solid light tuna in water, 3 cups dark greens, cucumber, tomatoes, 1 tbsp olive oil vinaigrette.",
                cals: "390 kcal",
                p: "40g", c: "12g", f: "16g"
            },
            {
                time: "⚡ Afternoon Snack (4:30 PM)",
                title: "Green Apple & Whey Protein Isolate",
                desc: "1 medium crisp green apple with 1 scoop cold whey isolate shaken in water.",
                cals: "200 kcal",
                p: "25g", c: "22g", f: "1g"
            },
            {
                time: "🍽️ Dinner (7:00 PM)",
                title: "Herb Baked White Fish & Cauliflower Mash",
                desc: "200g cod or tilapia fillet, garlic cauliflower mash, and roasted green beans.",
                cals: "380 kcal",
                p: "44g", c: "18g", f: "8g"
            }
        ],
        totals: { cals: "1,480 kcal", p: "159g", c: "78g", f: "47g" }
    },

    vegetarian: {
        title: "High-Protein Vegetarian Blueprint",
        meals: [
            {
                time: "🌅 Breakfast (7:30 AM)",
                title: "Spiced Paneer / Tofu Scramble & Toast",
                desc: "150g firm tofu or low-fat paneer cooked with turmeric, onions, bell peppers, on seeded bread.",
                cals: "410 kcal",
                p: "28g", c: "38g", f: "14g"
            },
            {
                time: "🍏 Mid-Morning (10:30 AM)",
                title: "Greek Yogurt & Pumpkin Seeds",
                desc: "200g Greek yogurt with 20g raw pumpkin seeds and diced pear.",
                cals: "240 kcal",
                p: "22g", c: "16g", f: "9g"
            },
            {
                time: "🥗 Lunch (1:00 PM)",
                title: "Lentil Dahl with Basmati & Spinach",
                desc: "1.5 cups hearty yellow dal (lentils), 1 cup cooked basmati rice, sautéed baby spinach, and cucumber raita.",
                cals: "560 kcal",
                p: "30g", c: "82g", f: "10g"
            },
            {
                time: "⚡ Afternoon (4:30 PM)",
                title: "Roasted Chickpeas & Plant Shake",
                desc: "50g crunchy spiced roasted chickpeas and a pea protein shake with oat milk.",
                cals: "270 kcal",
                p: "25g", c: "28g", f: "5g"
            },
            {
                time: "🍽️ Dinner (7:30 PM)",
                title: "Edamame & Tempeh Quinoa Bowl",
                desc: "100g grilled tempeh, half cup shelled edamame, 1 cup quinoa, and stir-fried Asian greens with sesame drizzle.",
                cals: "510 kcal",
                p: "38g", c: "48g", f: "18g"
            }
        ],
        totals: { cals: "1,990 kcal", p: "143g", c: "212g", f: "56g" }
    },

    vegan: {
        title: "100% Plant-Based High-Energy Plan",
        meals: [
            {
                time: "🌅 Breakfast (7:30 AM)",
                title: "Overnight Oats with Hemp Seeds & Peanut Butter",
                desc: "Rolled oats soaked in soy milk with 2 tbsp hemp hearts, 1 tbsp peanut butter, and sliced bananas.",
                cals: "470 kcal",
                p: "24g", c: "58g", f: "18g"
            },
            {
                time: "🍏 Mid-Morning (10:30 AM)",
                title: "Edamame & Citrus Fruit",
                desc: "1 cup steamed edamame pods with sea salt plus an orange.",
                cals: "220 kcal",
                p: "18g", c: "20g", f: "6g"
            },
            {
                time: "🥗 Lunch (1:00 PM)",
                title: "Crispy Tofu & Black Bean Burrito Bowl",
                desc: "180g air-fried tofu cubes, black beans, brown rice, salsa, shredded romaine, and guacamole.",
                cals: "590 kcal",
                p: "36g", c: "64g", f: "18g"
            },
            {
                time: "⚡ Pre-Workout (4:30 PM)",
                title: "Pea Protein Shake with Frozen Berries",
                desc: "30g organic pea protein isolate blended with almond milk, spinach, and mixed blueberries.",
                cals: "230 kcal",
                p: "27g", c: "20g", f: "3g"
            },
            {
                time: "🍽️ Dinner (7:30 PM)",
                title: "Chickpea & Sweet Potato Coconut Curry",
                desc: "Simmered chickpeas, tender sweet potatoes, kale, light coconut milk, and wild grain rice.",
                cals: "490 kcal",
                p: "20g", c: "70g", f: "14g"
            }
        ],
        totals: { cals: "2,000 kcal", p: "125g", c: "232g", f: "59g" }
    },

    keto: {
        title: "Keto / Low-Carb High-Fat Metabolic Plan (< 35g Net Carbs)",
        meals: [
            {
                time: "🌅 Breakfast (8:00 AM)",
                title: "Avocado & Scrambled Eggs with Cheddar",
                desc: "3 pasture-raised eggs scrambled in grass-fed butter, topped with sharp cheddar and half an avocado.",
                cals: "480 kcal",
                p: "26g", c: "5g", f: "38g"
            },
            {
                time: "🍏 Mid-Morning (11:00 AM)",
                title: "Macadamia Nuts & String Cheese",
                desc: "30g raw macadamia nuts and 1 stick organic mozzarella cheese.",
                cals: "260 kcal",
                p: "8g", c: "4g", f: "24g"
            },
            {
                time: "🥗 Lunch (1:30 PM)",
                title: "Bacon & Grilled Chicken Caesar Salad",
                desc: "180g chicken breast, 2 strips crispy bacon, crisp romaine, parmesan, and creamy caesar dressing.",
                cals: "560 kcal",
                p: "48g", c: "4g", f: "36g"
            },
            {
                time: "⚡ Afternoon (4:30 PM)",
                title: "Keto Collagen Shake with MCT Oil",
                desc: "1 scoop collagen peptides mixed in cold water or almond milk with 1 tsp MCT oil.",
                cals: "150 kcal",
                p: "18g", c: "1g", f: "8g"
            },
            {
                time: "🍽️ Dinner (7:30 PM)",
                title: "Pan-Fried Salmon with Garlic Herb Butter",
                desc: "200g wild salmon cooked in garlic butter, served with sautéed spinach and roasted zucchini.",
                cals: "540 kcal",
                p: "44g", c: "6g", f: "35g"
            }
        ],
        totals: { cals: "1,990 kcal", p: "144g", c: "20g", f: "141g" }
    }
};

/* =========================================================
   5. INITIAL REVIEWS SEED DATA
   ========================================================= */

const initialReviews = [
    {
        id: "rev-1",
        name: "Sarah Jenkins",
        goal: "Weight Loss",
        stars: 5,
        date: "2 days ago",
        comment: "Lost 14 kg in 4 months using the weekly planner and calorie tracker! The meal suggestions made prep so easy, and tracking water kept me energized throughout the day.",
        helpful: 24
    },
    {
        id: "rev-2",
        name: "Rahul Verma",
        goal: "Form Correction",
        stars: 5,
        date: "1 week ago",
        comment: "The exercise form guide is unbelievable! I had chronic front shoulder pinch during bench press until I read the common mistakes section about flared elbows. Immediate relief!",
        helpful: 38
    },
    {
        id: "rev-3",
        name: "Marcus Vance",
        goal: "Muscle Building",
        stars: 5,
        date: "2 weeks ago",
        comment: "Followed the Intermediate PPL split for 10 weeks and added 4.5kg of lean mass. The built-in rest timer during sets is such a thoughtful feature—keeps you accountable.",
        helpful: 19
    },
    {
        id: "rev-4",
        name: "Emily Watson",
        goal: "Consistency & Habit",
        stars: 5,
        date: "3 weeks ago",
        comment: "As someone working 9-to-6 at a desk, the hydration wave animation and simple meal logging finally got me into a steady routine. Highly recommended to beginners!",
        helpful: 15
    },
    {
        id: "rev-5",
        name: "Carlos Rivera",
        goal: "Beginner Journey",
        stars: 4,
        date: "1 month ago",
        comment: "Clean interface, great GIFs, and love the Do's & Don'ts format. Helped me feel confident walking into the gym without paying an exorbitant personal trainer fee.",
        helpful: 12
    }
];

/* =========================================================
   6. MOTIVATIONAL QUOTES
   ========================================================= */

const motivationalQuotes = [
    "\"Discipline is choosing between what you want now and what you want most.\" — Abraham Lincoln",
    "\"We are what we repeatedly do. Excellence, then, is not an act, but a habit.\" — Will Durant",
    "\"The body achieves what the mind believes.\" — Napoleon Hill",
    "\"Take care of your body. It's the only place you have to live.\" — Jim Rohn",
    "\"Action is the foundational key to all success.\" — Pablo Picasso",
    "\"No citizen has a right to be an amateur in the matter of physical training.\" — Socrates",
    "\"Strength does not come from physical capacity. It comes from an indomitable will.\" — Mahatma Gandhi"
];

/* =========================================================
   7. PAGE ROUTING & NAVIGATION
   ========================================================= */

function switchPage(pageId) {
    if (!pageId) pageId = "home";
    pageId = pageId.replace("#", "").trim();

    const validPages = ["home", "planner", "nutrition", "exercises", "reviews", "about", "signin", "dashboard"];
    if (!validPages.includes(pageId)) {
        pageId = "home";
    }

    // Hide all pages, show target page
    document.querySelectorAll(".page-view").forEach(page => {
        page.classList.remove("active");
    });

    const targetEl = document.getElementById(`page-${pageId}`);
    if (targetEl) {
        targetEl.classList.add("active");
    }

    if (pageId === "dashboard") {
        renderDashboard();
    }

    // Update desktop nav links
    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.nav === pageId);
    });

    // Update mobile links
    document.querySelectorAll(".mobile-link").forEach(link => {
        link.classList.toggle("active", link.dataset.nav === pageId);
    });

    // Close mobile drawer
    const drawer = document.getElementById("mobileDrawer");
    if (drawer) drawer.classList.remove("open");

    // Scroll window smoothly to top
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Update URL hash without jumping
    if (window.location.hash !== `#${pageId}`) {
        history.replaceState(null, "", `#${pageId}`);
    }
}

function initNavigation() {
    // Handle all elements with data-nav
    document.querySelectorAll("[data-nav]").forEach(el => {
        el.addEventListener("click", e => {
            e.preventDefault();
            const target = el.dataset.nav;
            switchPage(target);
        });
    });

    // Mobile menu button toggle
    const menuBtn = document.getElementById("mobileMenuBtn");
    const drawer = document.getElementById("mobileDrawer");
    if (menuBtn && drawer) {
        menuBtn.addEventListener("click", () => {
            drawer.classList.toggle("open");
        });
    }

    // Listen to hash changes
    window.addEventListener("hashchange", () => {
        const hash = window.location.hash.replace("#", "");
        if (hash) switchPage(hash);
    });

    // Read initial hash
    const initialHash = window.location.hash.replace("#", "");
    if (initialHash) {
        switchPage(initialHash);
    } else {
        switchPage("home");
    }
}

/* =========================================================
   8. TOAST NOTIFICATIONS & AUDIO BEEP
   ========================================================= */

function showToast(message, type = "success") {
    let container = document.getElementById("toastContainer");
    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        container.style.cssText = "position:fixed; bottom:24px; right:24px; z-index:9999; display:flex; flex-direction:column; gap:10px;";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.style.cssText = "background:var(--card); border:1px solid var(--primary); padding:12px 20px; border-radius:var(--radius-sm); box-shadow:var(--shadow); color:var(--text); font-weight:700; font-size:13px; transition:all 0.3s ease; display:flex; align-items:center; gap:8px;";
    toast.innerHTML = `<span>${escapeHTML(message)}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(10px)";
        setTimeout(() => toast.remove(), 250);
    }, 3200);
}

function playTimerChime() {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
        osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.5);

        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
        console.warn("Audio chime could not play", e);
    }
}

function escapeHTML(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/* =========================================================
   9. HOME PAGE FEATURES (BMI & MOTIVATION)
   ========================================================= */

function initHomePage() {
    // Motivational quote
    const quoteText = document.getElementById("dailyQuoteText");
    const newQuoteBtn = document.getElementById("newQuoteBtn");

    function renderRandomQuote() {
        if (!quoteText) return;
        const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
        quoteText.textContent = motivationalQuotes[randomIndex];
    }

    if (newQuoteBtn) {
        newQuoteBtn.addEventListener("click", renderRandomQuote);
    }

    // Quick inline BMI
    const homeBmiBtn = document.getElementById("homeBmiBtn");
    const homeWeight = document.getElementById("homeWeight");
    const homeHeight = document.getElementById("homeHeight");
    const homeBmiResult = document.getElementById("homeBmiResult");

    if (homeBmiBtn && homeWeight && homeHeight && homeBmiResult) {
        homeBmiBtn.addEventListener("click", () => {
            const w = parseFloat(homeWeight.value);
            const h = parseFloat(homeHeight.value);

            if (!w || !h || w <= 0 || h <= 0) {
                showToast("Please enter valid weight and height.", "info");
                return;
            }

            const heightM = h / 100;
            const bmi = (w / (heightM * heightM)).toFixed(1);
            let category = "Normal weight";
            let badgeClass = "badge-success";

            if (bmi < 18.5) {
                category = "Underweight";
                badgeClass = "badge-accent";
            } else if (bmi >= 25 && bmi < 29.9) {
                category = "Overweight";
                badgeClass = "badge-accent";
            } else if (bmi >= 30) {
                category = "Obesity range";
                badgeClass = "badge-primary";
            }

            const minIdeal = (18.5 * heightM * heightM).toFixed(1);
            const maxIdeal = (24.9 * heightM * heightM).toFixed(1);

            homeBmiResult.innerHTML = `
                <div class="bmi-result-card-inner">
                    <div class="bmi-number-row">
                        <div>
                            <span class="cal-label">CALCULATED BMI</span>
                            <span class="bmi-val">${bmi}</span>
                        </div>
                        <span class="badge ${badgeClass}">${category}</span>
                    </div>
                    <p class="metric-tile-desc">
                        Healthy weight range for ${h}cm: <strong>${minIdeal} - ${maxIdeal} kg</strong>.
                    </p>
                    <button type="button" class="btn btn-primary btn-sm" style="margin-top:12px;" data-nav="planner" id="jumpToPlannerFromBmi">
                        Generate 7-Day Plan with this BMI &rarr;
                    </button>
                </div>
            `;

            const jumpBtn = document.getElementById("jumpToPlannerFromBmi");
            if (jumpBtn) {
                jumpBtn.addEventListener("click", () => {
                    const plannerW = document.getElementById("weight");
                    const plannerH = document.getElementById("height");
                    if (plannerW) plannerW.value = w;
                    if (plannerH) plannerH.value = h;
                    switchPage("planner");
                });
            }
        });
    }

    renderHomeReviewsPreview();
}

function renderHomeReviewsPreview() {
    const container = document.getElementById("homeReviewsPreview");
    if (!container) return;

    const previewList = userReviews.slice(0, 3);
    container.innerHTML = previewList.map(r => `
        <div class="card review-card">
            <div class="review-user-row">
                <div class="review-avatar">${r.name.charAt(0).toUpperCase()}</div>
                <div class="review-user-info">
                    <h4>${escapeHTML(r.name)}</h4>
                    <span class="review-verified">✓ Verified Athlete</span>
                </div>
            </div>
            <div class="review-stars-row">
                <span class="stars-gold">${"★".repeat(r.stars)}</span>
                <span class="badge badge-accent">${escapeHTML(r.goal)}</span>
            </div>
            <p class="review-comment-text">"${escapeHTML(r.comment)}"</p>
        </div>
    `).join("");
}

/* =========================================================
   10. PAGE 2: USER PROFILE & WEEKLY PLANNER
   ========================================================= */

function calculateAndRenderProfile() {
    const nameInput = document.getElementById("name");
    const ageInput = document.getElementById("age");
    const genderInput = document.getElementById("gender");
    const weightInput = document.getElementById("weight");
    const heightInput = document.getElementById("height");
    const goalInput = document.getElementById("goal");
    const levelInput = document.getElementById("level");
    const activityInput = document.getElementById("activity");

    const name = nameInput ? nameInput.value.trim() : "Athlete";
    const age = parseInt(ageInput?.value, 10);
    const gender = genderInput?.value;
    const weight = parseFloat(weightInput?.value);
    const height = parseFloat(heightInput?.value);
    const goal = goalInput?.value || "maintain";
    const level = levelInput?.value || "intermediate";
    const activity = parseFloat(activityInput?.value || "1.375");

    if (!age || !gender || !weight || !height) {
        showToast("Please enter age, gender, weight, and height to generate your plan.", "info");
        return;
    }

    // BMI
    const heightM = height / 100;
    const bmi = (weight / (heightM * heightM)).toFixed(1);
    let bmiCat = "Normal";
    if (bmi < 18.5) bmiCat = "Underweight";
    else if (bmi >= 25 && bmi < 29.9) bmiCat = "Overweight";
    else if (bmi >= 30) bmiCat = "Obesity";

    // BMR (Mifflin-St Jeor)
    let bmr = (10 * weight) + (6.25 * height) - (5 * age);
    if (gender === "male") bmr += 5;
    else bmr -= 161;
    bmr = Math.round(bmr);

    // TDEE
    const tdee = Math.round(bmr * activity);

    // Calorie Target
    let targetCals = tdee;
    if (goal === "lose") targetCals = Math.round(tdee - 500);
    else if (goal === "muscle" || goal === "gain") targetCals = Math.round(tdee + 350);

    // Hydration Target
    const hydroTarget = Math.round(weight * 38);

    currentUserProfile = {
        name,
        age,
        gender,
        weight,
        height,
        goal,
        level,
        activity,
        bmi,
        bmiCat,
        bmr,
        tdee,
        calorieTarget: targetCals,
        waterTarget: hydroTarget
    };

    selectedLevel = level;
    calorieTarget = targetCals;
    waterTarget = hydroTarget;

    // Save profile locally
    localStorage.setItem("fitGuruProfile", JSON.stringify(currentUserProfile));

    // Render result card
    renderMetricsDashboard(currentUserProfile);

    // Update Nutrition Page stats
    updateNutritionTargets();

    // Render Weekly Routine
    renderWeeklyPlanner();

    showToast(`Blueprint calculated for ${name}! 7-day routine ready.`, "success");

    // Sync with backend API
    if (currentAuthUser && currentAuthUser.email) {
        apiFetch(`/api/users/${encodeURIComponent(currentAuthUser.email)}`, {
            method: "PUT",
            body: JSON.stringify(currentUserProfile)
        });
    }
}

function renderMetricsDashboard(p) {
    const resultContainer = document.getElementById("profileResult");
    if (!resultContainer) return;

    resultContainer.innerHTML = `
        <div class="metrics-dashboard-grid">
            <div class="metric-tile highlight">
                <span class="metric-tile-label">Body Mass Index</span>
                <span class="metric-tile-val">${p.bmi}</span>
                <span class="metric-tile-desc">${p.bmiCat} category</span>
            </div>
            <div class="metric-tile highlight">
                <span class="metric-tile-label">Target Calories</span>
                <span class="metric-tile-val">${p.calorieTarget.toLocaleString()}</span>
                <span class="metric-tile-desc">kcal/day for ${capitalize(p.goal)}</span>
            </div>
            <div class="metric-tile">
                <span class="metric-tile-label">Basal Metabolism</span>
                <span class="metric-tile-val">${p.bmr}</span>
                <span class="metric-tile-desc">BMR resting burn</span>
            </div>
            <div class="metric-tile">
                <span class="metric-tile-label">Hydration Target</span>
                <span class="metric-tile-val">${p.waterTarget.toLocaleString()}</span>
                <span class="metric-tile-desc">ml water daily</span>
            </div>
        </div>
        <div style="margin-top:16px; font-size:13px; color:var(--text-muted); text-align:center;">
            Status: <strong>${escapeHTML(p.name)}</strong> &bull; Level: <strong>${capitalize(p.level)}</strong> &bull; TDEE: <strong>${p.tdee} kcal</strong>
        </div>
    `;
}

function renderWeeklyPlanner() {
    const template = weeklyTemplates[selectedLevel] || weeklyTemplates.intermediate;

    // Split title
    const splitTitleEl = document.getElementById("plannerSplitTitle");
    if (splitTitleEl) {
        splitTitleEl.textContent = `${capitalize(selectedLevel)} Plan: ${template.splitName}`;
    }

    // Day buttons active state
    document.querySelectorAll(".day-btn").forEach(btn => {
        const day = btn.dataset.day;
        btn.classList.toggle("active", day === selectedDay);

        // Completion indicator dot
        const dot = btn.querySelector(".day-status-dot");
        if (dot) {
            const dayExercises = template[day]?.exercises || [];
            const dayChecks = plannerCompletions[day] || [];
            const isCompleted = dayExercises.length > 0 && dayChecks.filter(Boolean).length === dayExercises.length;
            dot.style.background = isCompleted ? "var(--success)" : "var(--text-muted)";
        }
    });

    const isRest = (selectedDay === restDaySelected);
    const dayData = template[selectedDay] || { title: "Training Session", duration: "45m", calories: "350 kcal", exercises: [] };

    // Header summary
    const dayTitleEl = document.getElementById("selectedDayTitle");
    const dayMetaEl = document.getElementById("selectedDayMeta");
    const completedBadgeEl = document.getElementById("dayCompletedCount");

    if (isRest) {
        if (dayTitleEl) dayTitleEl.textContent = `${selectedDay}: Dedicated Rest & Recovery Day 🧘`;
        if (dayMetaEl) dayMetaEl.textContent = "0 mins • 0 kcal • Hydrate, stretch, and let muscles rebuild";
        if (completedBadgeEl) completedBadgeEl.textContent = "Rest Active ✓";
    } else {
        if (dayTitleEl) dayTitleEl.textContent = `${selectedDay}: ${dayData.title}`;
        if (dayMetaEl) dayMetaEl.textContent = `${dayData.exercises.length} Exercises • ~${dayData.duration} • ${dayData.calories}`;
    }

    const grid = document.getElementById("workoutDisplay");
    if (!grid) return;

    if (isRest || dayData.exercises.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align:center; padding: 40px 20px; background:var(--bg2); border-radius:var(--radius-sm); border:1px dashed var(--border);">
                <div style="font-size:42px; margin-bottom:10px;">🛌</div>
                <h3>Active Recovery & Rest Day</h3>
                <p class="muted" style="max-width:500px; margin:0 auto 16px;">
                    True muscular hypertrophy and fat adaptation happen during recovery. Drink at least ${waterTarget.toLocaleString()}ml of water and get 7-9 hours of restful sleep tonight.
                </p>
                <button type="button" class="btn btn-outline btn-sm" id="switchRestDayBtn">Change Designated Rest Day</button>
            </div>
        `;
        const switchBtn = document.getElementById("switchRestDayBtn");
        if (switchBtn) {
            switchBtn.addEventListener("click", () => {
                const restSelect = document.getElementById("restDay");
                if (restSelect) restSelect.focus();
            });
        }
        return;
    }

    // Populate day's exercises
    const savedChecks = plannerCompletions[selectedDay] || [];
    let completedCount = 0;

    grid.innerHTML = dayData.exercises.map((exItem, index) => {
        const dbExercise = exerciseDatabase.find(e => e.name.toLowerCase() === exItem.name.toLowerCase()) || {
            gifUrl: "https://static.exercisedb.dev/media/I4hDWkc.gif",
            category: "Full Body"
        };

        const isChecked = Boolean(savedChecks[index]);
        if (isChecked) completedCount++;

        return `
            <div class="exercise-plan-card ${isChecked ? "completed" : ""}" data-index="${index}">
                <div class="exercise-plan-thumb">
                    <img src="${dbExercise.gifUrl}" alt="${escapeHTML(exItem.name)}" loading="lazy" onerror="this.onerror=null; this.parentElement.innerHTML='<div style=&quot;color:#999;font-size:12px;display:flex;align-items:center;justify-content:center;height:100%;&quot;>🏋️ ${escapeHTML(exItem.name)}</div>';">
                </div>
                <div class="exercise-plan-body">
                    <div>
                        <span class="badge badge-accent" style="margin-bottom:6px;">${escapeHTML(dbExercise.category)}</span>
                        <h4>${escapeHTML(exItem.name)}</h4>
                        <div class="exercise-plan-meta">
                            <span><strong>Sets:</strong> ${exItem.sets}</span>
                            <span><strong>Reps:</strong> ${exItem.reps}</span>
                            <span><strong>Rest:</strong> ${exItem.rest}</span>
                        </div>
                    </div>
                    <div class="plan-check-row">
                        <label class="complete-label">
                            <input type="checkbox" class="complete-checkbox" data-ex-index="${index}" ${isChecked ? "checked" : ""}>
                            <span>${isChecked ? "Completed ✓" : "Mark Done"}</span>
                        </label>
                        <button type="button" class="btn-text" data-guide-ex="${escapeHTML(exItem.name)}">View Form &rarr;</button>
                    </div>
                </div>
            </div>
        `;
    }).join("");

    if (completedBadgeEl) {
        completedBadgeEl.textContent = `${completedCount} / ${dayData.exercises.length}`;
    }

    // Event listeners on checkboxes
    grid.querySelectorAll(".complete-checkbox").forEach(box => {
        box.addEventListener("change", e => {
            const idx = parseInt(e.target.dataset.exIndex, 10);
            if (!plannerCompletions[selectedDay]) {
                plannerCompletions[selectedDay] = [];
            }
            plannerCompletions[selectedDay][idx] = e.target.checked;
            localStorage.setItem("fitGuruPlannerChecks", JSON.stringify(plannerCompletions));

            renderWeeklyPlanner();
            if (e.target.checked) {
                showToast("Exercise checked as completed! Keep going! 💪", "success");
            }

            // Sync with backend API
            if (currentAuthUser && currentAuthUser.email) {
                apiFetch(`/api/planner/${encodeURIComponent(currentAuthUser.email)}/toggle`, {
                    method: "POST",
                    body: JSON.stringify({ day: selectedDay, index: idx, completed: e.target.checked })
                });
            }
        });
    });

    // Links to exercise guide
    grid.querySelectorAll("[data-guide-ex]").forEach(btn => {
        btn.addEventListener("click", () => {
            const exName = btn.dataset.guideEx;
            switchPage("exercises");
            const searchInput = document.getElementById("exerciseSearchInput");
            if (searchInput) {
                searchInput.value = exName;
                filterExercises();
            }
        });
    });
}

function initWeeklyPlanner() {
    // Calculate button
    const calcBtn = document.getElementById("calculateProfile");
    if (calcBtn) {
        calcBtn.addEventListener("click", calculateAndRenderProfile);
    }

    // Day buttons (Monday - Sunday)
    document.querySelectorAll(".day-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            selectedDay = btn.dataset.day;
            renderWeeklyPlanner();
        });
    });

    // Rest Day dropdown
    const restDaySelect = document.getElementById("restDay");
    if (restDaySelect) {
        restDaySelect.addEventListener("change", e => {
            restDaySelected = e.target.value;
            localStorage.setItem("fitGuruRestDay", restDaySelected);
            renderWeeklyPlanner();
            showToast(`Rest day set to ${restDaySelected}.`, "info");

            if (currentAuthUser && currentAuthUser.email) {
                apiFetch(`/api/planner/${encodeURIComponent(currentAuthUser.email)}/rest-day`, {
                    method: "POST",
                    body: JSON.stringify({ restDay: restDaySelected })
                });
            }
        });
    }

    // Reset Week completions button
    const resetWeekBtn = document.getElementById("resetWeekCompletionsBtn");
    if (resetWeekBtn) {
        resetWeekBtn.addEventListener("click", () => {
            if (confirm("Reset all completed checkmarks for the week?")) {
                plannerCompletions = {};
                localStorage.removeItem("fitGuruPlannerChecks");
                renderWeeklyPlanner();
                showToast("All workout checkboxes cleared for the new week.", "info");

                if (currentAuthUser && currentAuthUser.email) {
                    apiFetch(`/api/planner/${encodeURIComponent(currentAuthUser.email)}/reset`, {
                        method: "POST"
                    });
                }
            }
        });
    }

    // Print planner button
    const printBtn = document.getElementById("printPlannerBtn");
    if (printBtn) {
        printBtn.addEventListener("click", () => {
            window.print();
        });
    }

    // Timer controls
    initRestTimer();
}

function initRestTimer() {
    const display = document.getElementById("timerDisplay");
    const startBtn = document.getElementById("startTimer");
    const pauseBtn = document.getElementById("pauseTimer");
    const resetBtn = document.getElementById("resetTimer");

    function updateDisplay() {
        if (!display) return;
        const mins = Math.floor(timerSeconds / 60);
        const secs = timerSeconds % 60;
        display.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    if (startBtn) {
        startBtn.addEventListener("click", () => {
            if (isTimerRunning) return;
            isTimerRunning = true;
            timerInterval = setInterval(() => {
                if (timerSeconds > 0) {
                    timerSeconds--;
                    updateDisplay();
                } else {
                    clearInterval(timerInterval);
                    isTimerRunning = false;
                    playTimerChime();
                    showToast("Rest time is up! Begin your next set! 🔔", "info");
                }
            }, 1000);
        });
    }

    if (pauseBtn) {
        pauseBtn.addEventListener("click", () => {
            clearInterval(timerInterval);
            isTimerRunning = false;
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            clearInterval(timerInterval);
            isTimerRunning = false;
            timerSeconds = initialTimerSeconds;
            updateDisplay();
        });
    }

    // Presets (30s, 60s, 90s, 120s)
    document.querySelectorAll(".preset-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".preset-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            clearInterval(timerInterval);
            isTimerRunning = false;
            initialTimerSeconds = parseInt(btn.dataset.sec, 10);
            timerSeconds = initialTimerSeconds;
            updateDisplay();
        });
    });

    updateDisplay();
}

/* =========================================================
   11. PAGE 3: CALORIE & WATER TRACKERS + DIET SUGGESTER
   ========================================================= */

function updateNutritionTargets() {
    const targetEl = document.getElementById("nutritionTargetCal");
    if (targetEl) targetEl.textContent = calorieTarget.toLocaleString();

    const waterTargetEl = document.getElementById("waterTargetNumber");
    if (waterTargetEl) waterTargetEl.textContent = waterTarget.toLocaleString();

    renderCalorieUI();
    renderWaterUI();
}

function renderCalorieUI() {
    let totalCals = 0;
    let totalProtein = 0;

    loggedMeals.forEach(m => {
        totalCals += (m.cal || 0);
        totalProtein += (m.p || 0);
    });

    const consumedEl = document.getElementById("nutritionConsumedCal");
    const remainingEl = document.getElementById("nutritionRemainingCal");
    const progressBar = document.getElementById("calorieProgressBar");

    if (consumedEl) consumedEl.textContent = totalCals.toLocaleString();
    const remaining = Math.max(0, calorieTarget - totalCals);
    if (remainingEl) remainingEl.textContent = remaining.toLocaleString();

    const pct = Math.min(100, Math.round((totalCals / calorieTarget) * 100));
    if (progressBar) progressBar.style.width = `${pct}%`;

    // Protein display
    const proteinTarget = Math.round(calorieTarget * 0.25 / 4); // ~25% protein
    const proteinDisplay = document.getElementById("proteinDisplay");
    const proteinBar = document.getElementById("proteinBar");
    if (proteinDisplay) proteinDisplay.textContent = `${totalProtein}g / ${proteinTarget}g`;
    if (proteinBar) {
        const pPct = Math.min(100, Math.round((totalProtein / proteinTarget) * 100));
        proteinBar.style.width = `${pPct}%`;
    }

    // Render logged meals list
    const list = document.getElementById("loggedMealsList");
    const countEl = document.getElementById("loggedMealsCount");
    if (countEl) countEl.textContent = loggedMeals.length;

    if (!list) return;

    if (loggedMeals.length === 0) {
        list.innerHTML = `<p class="muted empty-note">No meals logged yet today. Click a quick item or type above!</p>`;
        return;
    }

    list.innerHTML = loggedMeals.map((meal, index) => `
        <div class="logged-meal-item">
            <div>
                <span class="meal-tag">${escapeHTML(meal.type)}</span>
                <strong>${escapeHTML(meal.name)}</strong>
                <span class="muted" style="margin-left:6px;">(${meal.cal} kcal ${meal.p ? `• ${meal.p}g P` : ""})</span>
            </div>
            <button type="button" class="btn-text danger-text" data-remove-meal="${index}" title="Remove Item">&times;</button>
        </div>
    `).join("");

    list.querySelectorAll("[data-remove-meal]").forEach(btn => {
        btn.addEventListener("click", () => {
            const idx = parseInt(btn.dataset.removeMeal, 10);
            const removed = loggedMeals.splice(idx, 1)[0];
            localStorage.setItem("fitGuruMeals", JSON.stringify(loggedMeals));
            renderCalorieUI();

            if (currentAuthUser && currentAuthUser.email && removed && removed.id) {
                apiFetch(`/api/nutrition/${encodeURIComponent(currentAuthUser.email)}/meals/${removed.id}`, {
                    method: "DELETE"
                });
            }
        });
    });
}

function initCalorieTracker() {
    // Quick food chips
    document.querySelectorAll(".food-chip").forEach(chip => {
        chip.addEventListener("click", () => {
            const name = chip.dataset.name;
            const cal = parseInt(chip.dataset.cal, 10);
            const p = parseInt(chip.dataset.p, 10) || 0;

            const newMeal = {
                id: `meal-${Date.now()}`,
                type: "Quick Log",
                name,
                cal,
                p,
                time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            };

            loggedMeals.push(newMeal);
            localStorage.setItem("fitGuruMeals", JSON.stringify(loggedMeals));
            renderCalorieUI();
            showToast(`Added ${name} (+${cal} kcal)`, "success");

            if (currentAuthUser && currentAuthUser.email) {
                apiFetch(`/api/nutrition/${encodeURIComponent(currentAuthUser.email)}/meals`, {
                    method: "POST",
                    body: JSON.stringify(newMeal)
                });
            }
        });
    });

    // Custom meal form
    const form = document.getElementById("addCalorieForm");
    if (form) {
        form.addEventListener("submit", e => {
            e.preventDefault();
            const type = document.getElementById("mealTypeSelect")?.value || "Lunch";
            const name = document.getElementById("foodNameInput")?.value.trim() || "Meal";
            const cal = parseInt(document.getElementById("foodCalInput")?.value, 10) || 0;
            const p = parseInt(document.getElementById("foodProteinInput")?.value, 10) || 0;

            if (cal <= 0) return;

            const newMeal = {
                id: `meal-${Date.now()}`,
                type,
                name,
                cal,
                p,
                time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            };

            loggedMeals.push(newMeal);
            localStorage.setItem("fitGuruMeals", JSON.stringify(loggedMeals));
            form.reset();
            renderCalorieUI();
            showToast(`Logged ${name} (${cal} kcal) to ${type}`, "success");

            if (currentAuthUser && currentAuthUser.email) {
                apiFetch(`/api/nutrition/${encodeURIComponent(currentAuthUser.email)}/meals`, {
                    method: "POST",
                    body: JSON.stringify(newMeal)
                });
            }
        });
    }

    // Clear meals
    const clearBtn = document.getElementById("clearMealsBtn");
    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            if (loggedMeals.length === 0) return;
            if (confirm("Clear all food entries for today?")) {
                loggedMeals = [];
                localStorage.removeItem("fitGuruMeals");
                renderCalorieUI();
                showToast("Cleared today's calorie logs.", "info");

                if (currentAuthUser && currentAuthUser.email) {
                    apiFetch(`/api/nutrition/${encodeURIComponent(currentAuthUser.email)}/meals`, {
                        method: "DELETE"
                    });
                }
            }
        });
    }
}

function renderWaterUI() {
    const numberEl = document.getElementById("waterNumber");
    const targetEl = document.getElementById("waterTargetNumber");
    const liquidLevel = document.getElementById("waterLiquidLevel");
    const percentOverlay = document.getElementById("waterPercentageText");

    if (numberEl) numberEl.textContent = waterCount.toLocaleString();
    if (targetEl) targetEl.textContent = waterTarget.toLocaleString();

    const pct = Math.min(100, Math.round((waterCount / waterTarget) * 100));
    if (liquidLevel) liquidLevel.style.height = `${pct}%`;
    if (percentOverlay) percentOverlay.textContent = `${pct}%`;

    const statusMsg = document.getElementById("hydrationStatusMsg");
    if (statusMsg) {
        if (pct >= 100) {
            statusMsg.textContent = "🎉 Daily hydration target accomplished! Outstanding discipline.";
        } else if (pct >= 50) {
            statusMsg.textContent = "💧 Halfway hydrated! Keep drinking water regularly between meals.";
        } else {
            statusMsg.textContent = "Hydration promotes joint lubrication, digestion, and muscle recovery.";
        }
    }
}

function addWater(amount) {
    waterCount += amount;
    localStorage.setItem("fitGuruWater", waterCount);
    renderWaterUI();
    showToast(`Logged +${amount} ml water! 💧`, "success");

    if (currentAuthUser && currentAuthUser.email) {
        apiFetch(`/api/nutrition/${encodeURIComponent(currentAuthUser.email)}/water`, {
            method: "POST",
            body: JSON.stringify({ amount })
        });
    }
}

function initWaterTracker() {
    document.querySelectorAll(".water-btn[data-water]").forEach(btn => {
        btn.addEventListener("click", () => {
            const amount = parseInt(btn.dataset.water, 10);
            addWater(amount);
        });
    });

    const customBtn = document.getElementById("addCustomWaterBtn");
    const customInput = document.getElementById("customWaterInput");
    if (customBtn && customInput) {
        customBtn.addEventListener("click", () => {
            const val = parseInt(customInput.value, 10);
            if (val && val > 0) {
                addWater(val);
                customInput.value = "";
            }
        });
    }

    const resetBtn = document.getElementById("resetWater");
    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            if (confirm("Reset today's water counter back to 0 ml?")) {
                waterCount = 0;
                localStorage.setItem("fitGuruWater", 0);
                renderWaterUI();
                showToast("Water counter reset.", "info");

                if (currentAuthUser && currentAuthUser.email) {
                    apiFetch(`/api/nutrition/${encodeURIComponent(currentAuthUser.email)}/water`, {
                        method: "POST",
                        body: JSON.stringify({ reset: true })
                    });
                }
            }
        });
    }
}

function renderSuggestedDietPlan(preference = "balanced") {
    const plan = dietPlansDatabase[preference] || dietPlansDatabase.balanced;
    const container = document.getElementById("dietResult");
    if (!container) return;

    container.innerHTML = `
        <div style="margin-top: 18px; margin-bottom: 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <h4 style="font-size:18px; font-weight:800;">${escapeHTML(plan.title)}</h4>
            <span class="badge badge-primary">Total: ${plan.totals.cals} • ${plan.totals.p} Protein</span>
        </div>
        <div class="diet-meals-grid">
            ${plan.meals.map(m => `
                <div class="diet-meal-card">
                    <div>
                        <span class="meal-timing-badge">${m.time}</span>
                        <h4>${escapeHTML(m.title)}</h4>
                        <p class="diet-meal-desc">${escapeHTML(m.desc)}</p>
                    </div>
                    <div class="diet-meal-macros">
                        <span><strong>Cals:</strong> ${m.cals}</span>
                        <span><strong>P:</strong> ${m.p}</span>
                        <span><strong>C:</strong> ${m.c}</span>
                        <span><strong>F:</strong> ${m.f}</span>
                    </div>
                </div>
            `).join("")}
        </div>
    `;
}

function initDietPlanSuggester() {
    const generateBtn = document.getElementById("generateDiet");
    const select = document.getElementById("dietPreferenceSelect");

    if (generateBtn && select) {
        generateBtn.addEventListener("click", () => {
            renderSuggestedDietPlan(select.value);
            showToast("Tailored diet meal plan generated!", "success");
        });
    }

    // Initial render
    renderSuggestedDietPlan("balanced");
}

/* =========================================================
   12. PAGE 4: EXERCISE GUIDE & FORM WITH GIFS & MISTAKES
   ========================================================= */

let activeMuscleFilter = "all";

function renderExerciseGuide(list = exerciseDatabase) {
    const grid = document.getElementById("exerciseGuideGrid");
    if (!grid) return;

    if (list.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align:center; padding: 40px; color:var(--text-muted);">
                <p>No exercises match your search query. Try typing another muscle or keyword.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = list.map(ex => `
        <article class="guide-card">
            <div class="guide-media-wrap">
                <span class="guide-muscle-badge">${escapeHTML(ex.category)} &bull; ${escapeHTML(ex.difficulty)}</span>
                <img class="guide-gif" src="${escapeHTML(ex.gifUrl)}" alt="${escapeHTML(ex.name)} form demonstration" loading="lazy" onerror="this.onerror=null; this.parentElement.innerHTML='<div style=&quot;display:flex;align-items:center;justify-content:center;height:100%;color:#fff;background:#111;&quot;>🏋️ ${escapeHTML(ex.name)} Demo</div>';">
            </div>
            <div class="guide-body">
                <div class="guide-title-row">
                    <h3>${escapeHTML(ex.name)}</h3>
                    <span class="guide-subtitle">Target: <strong>${escapeHTML(ex.primaryMuscle)}</strong> (${escapeHTML(ex.secondaryMuscles)})</span>
                </div>

                <div class="form-rules-container">
                    <!-- DO'S -->
                    <div class="rules-box dos">
                        <div class="rules-heading">
                            <span>✅</span> Correct Form & Step-by-Step (Do's)
                        </div>
                        <ul class="rules-list">
                            ${ex.dos.map(item => `<li>${escapeHTML(item)}</li>`).join("")}
                        </ul>
                    </div>

                    <!-- DON'TS -->
                    <div class="rules-box donts">
                        <div class="rules-heading">
                            <span>❌</span> Common Mistakes Done by Users (Don'ts)
                        </div>
                        <ul class="rules-list">
                            ${ex.donts.map(item => `<li>${escapeHTML(item)}</li>`).join("")}
                        </ul>
                    </div>
                </div>

                <div class="guide-cue-bar">
                    <div class="cue-item">
                        <strong>🌬️ Breathing Cue:</strong>
                        <span>${escapeHTML(ex.breathing)}</span>
                    </div>
                </div>

                <div style="font-size:12px; color:var(--text-muted); background:var(--bg2); padding:10px; border-radius:var(--radius-sm); border-left:3px solid var(--primary);">
                    <strong>💡 Trainer Pro Tip:</strong> ${escapeHTML(ex.proTip)}
                </div>
            </div>
        </article>
    `).join("");
}

function filterExercises() {
    const searchInput = document.getElementById("exerciseSearchInput");
    const query = searchInput ? searchInput.value.toLowerCase().trim() : "";

    const filtered = exerciseDatabase.filter(ex => {
        const matchesMuscle = (activeMuscleFilter === "all") || (ex.category.toLowerCase() === activeMuscleFilter.toLowerCase());
        const matchesQuery = !query || ex.name.toLowerCase().includes(query) || ex.primaryMuscle.toLowerCase().includes(query) || ex.category.toLowerCase().includes(query);
        return matchesMuscle && matchesQuery;
    });

    renderExerciseGuide(filtered);
}

function initExerciseGuide() {
    // Muscle filter chips
    document.querySelectorAll(".filter-chip[data-filter]").forEach(chip => {
        chip.addEventListener("click", () => {
            const parent = chip.closest(".muscle-filter-chips");
            if (!parent) return;

            parent.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
            chip.classList.add("active");
            activeMuscleFilter = chip.dataset.filter;
            filterExercises();
        });
    });

    // Search bar input & clear
    const searchInput = document.getElementById("exerciseSearchInput");
    const clearBtn = document.getElementById("clearSearchBtn");

    if (searchInput) {
        searchInput.addEventListener("input", filterExercises);
    }

    if (clearBtn && searchInput) {
        clearBtn.addEventListener("click", () => {
            searchInput.value = "";
            filterExercises();
        });
    }

    // Try fetching from MySQL backend API if available
    apiFetch("/api/exercises").then(res => {
        if (res && res.exercises && res.exercises.length > 0) {
            renderExerciseGuide(res.exercises);
        } else {
            renderExerciseGuide(exerciseDatabase);
        }
    });
}

/* =========================================================
   13. PAGE 5: REVIEWS & COMMUNITY FEED
   ========================================================= */

let activeReviewFilter = "all";

function renderReviews() {
    const grid = document.getElementById("reviewsListGrid");
    const totalCountEl = document.getElementById("totalReviewsCount");
    const overallScoreEl = document.getElementById("overallRatingScore");

    if (!grid) return;

    const filtered = userReviews.filter(r => {
        if (activeReviewFilter === "all") return true;
        if (activeReviewFilter === "5" && r.stars === 5) return true;
        if (activeReviewFilter === "4" && r.stars === 4) return true;
        if (r.goal && r.goal.toLowerCase().includes(activeReviewFilter.toLowerCase())) return true;
        return false;
    });

    let totalStars = 0;
    userReviews.forEach(r => totalStars += r.stars);
    const avgScore = userReviews.length > 0 ? (totalStars / userReviews.length).toFixed(1) : "5.0";

    if (totalCountEl) totalCountEl.textContent = userReviews.length;
    if (overallScoreEl) overallScoreEl.textContent = avgScore;

    if (filtered.length === 0) {
        grid.innerHTML = `<p class="muted" style="grid-column: 1 / -1; text-align:center; padding:30px;">No reviews match this filter.</p>`;
        return;
    }

    grid.innerHTML = filtered.map(r => `
        <article class="review-card">
            <div>
                <div class="review-user-row">
                    <div class="review-avatar">${r.name.charAt(0).toUpperCase()}</div>
                    <div class="review-user-info">
                        <h4>${escapeHTML(r.name)}</h4>
                        <span class="review-verified">✓ Verified Athlete</span>
                    </div>
                </div>
                <div class="review-stars-row">
                    <span class="stars-gold">${"★".repeat(r.stars)}</span>
                    <span class="badge badge-accent">${escapeHTML(r.goal)}</span>
                </div>
                <p class="review-comment-text">"${escapeHTML(r.comment)}"</p>
            </div>
            <div class="review-footer">
                <span>${escapeHTML(r.date || "Recently")}</span>
                <button type="button" class="btn-text" data-helpful-id="${r.id}">
                    👍 Helpful (${r.helpful || 0})
                </button>
            </div>
        </article>
    `).join("");

    // Helpful upvote button listeners
    grid.querySelectorAll("[data-helpful-id]").forEach(btn => {
        btn.addEventListener("click", () => {
            const revId = btn.dataset.helpfulId;
            const rev = userReviews.find(item => item.id === revId);
            if (rev) {
                rev.helpful = (rev.helpful || 0) + 1;
                localStorage.setItem("fitGuruReviews", JSON.stringify(userReviews));
                renderReviews();
                showToast("Thank you for your feedback!", "info");

                apiFetch(`/api/reviews/${encodeURIComponent(revId)}/helpful`, {
                    method: "POST"
                });
            }
        });
    });
}

function initReviews() {
    apiFetch("/api/reviews").then(data => {
        if (data && Array.isArray(data.reviews) && data.reviews.length > 0) {
            userReviews = data.reviews;
            localStorage.setItem("fitGuruReviews", JSON.stringify(userReviews));
            renderReviews();
            renderHomeReviewsPreview();
        }
    });

    const starPicker = document.getElementById("starRatingPicker");
    const starInput = document.getElementById("reviewStarValue");
    const starText = document.getElementById("selectedStarText");

    if (starPicker && starInput) {
        starPicker.querySelectorAll(".star-picker-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const val = parseInt(btn.dataset.val, 10);
                starInput.value = val;

                starPicker.querySelectorAll(".star-picker-btn").forEach(b => {
                    b.classList.toggle("active", parseInt(b.dataset.val, 10) <= val);
                });

                const descriptions = [
                    "1 Star - Needs Improvement",
                    "2 Stars - Fair",
                    "3 Stars - Good",
                    "4 Stars - Very Good",
                    "5 Stars - Outstanding!"
                ];
                if (starText) starText.textContent = descriptions[val - 1];
            });
        });
    }

    const reviewForm = document.getElementById("submitReviewForm");
    if (reviewForm) {
        reviewForm.addEventListener("submit", e => {
            e.preventDefault();
            const name = document.getElementById("reviewName")?.value.trim() || "Anonymous Athlete";
            const goal = document.getElementById("reviewGoalTag")?.value || "General Fitness";
            const stars = parseInt(document.getElementById("reviewStarValue")?.value || "5", 10);
            const comment = document.getElementById("reviewComment")?.value.trim() || "";

            if (!comment) return;

            const newRev = {
                id: `rev-${Date.now()}`,
                name,
                goal,
                stars,
                date: "Just now",
                comment,
                helpful: 0
            };

            userReviews.unshift(newRev);
            localStorage.setItem("fitGuruReviews", JSON.stringify(userReviews));

            reviewForm.reset();
            if (starInput) starInput.value = "5";
            if (starPicker) {
                starPicker.querySelectorAll(".star-picker-btn").forEach(b => b.classList.add("active"));
            }
            if (starText) starText.textContent = "5 Stars - Outstanding!";

            renderReviews();
            renderHomeReviewsPreview();
            showToast("Your review was posted to the community! Thank you! ⭐", "success");

            // Post to backend API
            apiFetch("/api/reviews", {
                method: "POST",
                body: JSON.stringify(newRev)
            }).then(res => {
                if (res && res.reviews) {
                    userReviews = res.reviews;
                    localStorage.setItem("fitGuruReviews", JSON.stringify(userReviews));
                    renderReviews();
                    renderHomeReviewsPreview();
                }
            });
        });
    }

    document.querySelectorAll("#reviewFilterChips .filter-chip").forEach(chip => {
        chip.addEventListener("click", () => {
            document.querySelectorAll("#reviewFilterChips .filter-chip").forEach(c => c.classList.remove("active"));
            chip.classList.add("active");
            activeReviewFilter = chip.dataset.filter;
            renderReviews();
        });
    });

    renderReviews();
}

/* =========================================================
   14. PAGE 6: ABOUT US & FAQ
   ========================================================= */

function initAboutPage() {
    const faqItems = document.querySelectorAll(".faq-item");
    faqItems.forEach(item => {
        const questionBtn = item.querySelector(".faq-question");
        if (questionBtn) {
            questionBtn.addEventListener("click", () => {
                const isOpen = item.classList.contains("open");
                faqItems.forEach(other => other.classList.remove("open"));
                if (!isOpen) {
                    item.classList.add("open");
                }
            });
        }
    });

    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", e => {
            e.preventDefault();
            const name = document.getElementById("contactName")?.value.trim() || "";
            const email = document.getElementById("contactEmail")?.value.trim() || "";
            const message = document.getElementById("contactMessage")?.value.trim() || "";

            apiFetch("/api/contact", {
                method: "POST",
                body: JSON.stringify({ name, email, message })
            });

            showToast("Thank you for reaching out! A coach will review your message shortly.", "success");
            contactForm.reset();
        });
    }
}

/* =========================================================
   14B. SIGN IN & USER PERSONAL DASHBOARD
   ========================================================= */

let currentAuthUser = null;
let userWeightLogs = [
    { date: "Oct 01", weight: 75.0 },
    { date: "Oct 06", weight: 74.5 },
    { date: "Today", weight: 74.0 }
];

const presetAccounts = {
    "alex.fitness@gmail.com": {
        name: "Alex Vance",
        email: "alex.fitness@gmail.com",
        age: 26,
        gender: "male",
        weight: 74.0,
        height: 178,
        goal: "muscle",
        level: "intermediate",
        activity: 1.55,
        restDay: "Sunday",
        weightLogs: [
            { date: "Sep 25", weight: 72.8 },
            { date: "Oct 02", weight: 73.4 },
            { date: "Today", weight: 74.0 }
        ]
    },
    "sarah.athlete@gmail.com": {
        name: "Sarah Jenkins",
        email: "sarah.athlete@gmail.com",
        age: 28,
        gender: "female",
        weight: 64.0,
        height: 165,
        goal: "lose",
        level: "beginner",
        activity: 1.375,
        restDay: "Wednesday",
        weightLogs: [
            { date: "Sep 15", weight: 68.0 },
            { date: "Sep 28", weight: 66.2 },
            { date: "Today", weight: 64.0 }
        ]
    },
    "marcus.coach@gmail.com": {
        name: "Marcus Cole",
        email: "marcus.coach@gmail.com",
        age: 32,
        gender: "male",
        weight: 85.0,
        height: 182,
        goal: "gain",
        level: "advanced",
        activity: 1.725,
        restDay: "Sunday",
        weightLogs: [
            { date: "Sep 10", weight: 83.5 },
            { date: "Sep 25", weight: 84.2 },
            { date: "Today", weight: 85.0 }
        ]
    }
};

async function signInWithAccount(email, name, extraData = {}) {
    if (!email) return;

    currentAuthUser = {
        email: email,
        name: name || email.split("@")[0],
        avatar: (name || email).charAt(0).toUpperCase(),
        joinedDate: "October 2026"
    };
    localStorage.setItem("fitGuruAuthUser", JSON.stringify(currentAuthUser));

    // Try backend sign in
    const backendRes = await apiFetch("/api/auth/signin", {
        method: "POST",
        body: JSON.stringify({ email, name, ...extraData })
    });

    if (backendRes && backendRes.user) {
        currentUserProfile = backendRes.user;
        if (backendRes.user.weightLogs) {
            userWeightLogs = backendRes.user.weightLogs;
        }
    } else {
        // Fallback local resolution
        let profileData = presetAccounts[email];
        if (profileData) {
            const heightM = profileData.height / 100;
            const bmi = (profileData.weight / (heightM * heightM)).toFixed(1);
            let bmiCat = "Normal";
            if (bmi < 18.5) bmiCat = "Underweight";
            else if (bmi >= 25 && bmi < 29.9) bmiCat = "Overweight";
            else if (bmi >= 30) bmiCat = "Obesity";

            let bmr = Math.round((10 * profileData.weight) + (6.25 * profileData.height) - (5 * profileData.age) + (profileData.gender === "male" ? 5 : -161));
            let tdee = Math.round(bmr * profileData.activity);
            let targetCals = tdee;
            if (profileData.goal === "lose") targetCals = Math.round(tdee - 500);
            else if (profileData.goal === "muscle" || profileData.goal === "gain") targetCals = Math.round(tdee + 350);

            currentUserProfile = {
                ...profileData,
                bmi,
                bmiCat,
                bmr,
                tdee,
                calorieTarget: targetCals,
                waterTarget: Math.round(profileData.weight * 38)
            };
            if (profileData.weightLogs) {
                userWeightLogs = [...profileData.weightLogs];
            }
        } else {
            currentUserProfile = {
                name: currentAuthUser.name,
                email: currentAuthUser.email,
                age: extraData.age || 25,
                gender: extraData.gender || "male",
                weight: extraData.weight || 72,
                height: extraData.height || 176,
                goal: extraData.goal || "muscle",
                level: extraData.level || "intermediate",
                activity: 1.55,
                bmi: "23.2",
                bmiCat: "Normal",
                bmr: 1710,
                tdee: 2420,
                calorieTarget: 2600,
                waterTarget: 2740
            };
        }
    }

    selectedLevel = currentUserProfile.level || "intermediate";
    calorieTarget = currentUserProfile.calorieTarget || 2200;
    waterTarget = currentUserProfile.waterTarget || 2800;

    localStorage.setItem("fitGuruProfile", JSON.stringify(currentUserProfile));
    localStorage.setItem("fitGuruWeightLogs", JSON.stringify(userWeightLogs));

    // Update UI components
    updateAuthHeaderUI();
    renderMetricsDashboard(currentUserProfile);
    updateNutritionTargets();
    renderWeeklyPlanner();
    renderDashboard();

    switchPage("dashboard");
    showToast(`Signed in as ${email}. Welcome to your dashboard!`, "success");
}

function signOutUser() {
    currentAuthUser = null;
    localStorage.removeItem("fitGuruAuthUser");
    updateAuthHeaderUI();
    switchPage("home");
    showToast("Signed out successfully. See you next workout! 👋", "info");
}

function updateAuthHeaderUI() {
    const signInBtn = document.getElementById("googleSignIn");
    const userChip = document.getElementById("userChip");
    const userName = document.getElementById("userName");
    const userAvatar = document.getElementById("userAvatarSmall");
    const navDash = document.getElementById("navDashboardLink");
    const mobileDash = document.getElementById("mobileDashboardLink");
    const mobileSignIn = document.getElementById("mobileSignInLink");

    if (currentAuthUser) {
        if (signInBtn) signInBtn.style.display = "none";
        if (userChip) {
            userChip.style.display = "inline-flex";
            if (userName) userName.textContent = currentAuthUser.name;
            if (userAvatar) userAvatar.textContent = currentAuthUser.avatar || "A";
        }
        if (navDash) navDash.style.display = "inline-flex";
        if (mobileDash) mobileDash.style.display = "block";
        if (mobileSignIn) mobileSignIn.style.display = "none";
    } else {
        if (signInBtn) signInBtn.style.display = "inline-flex";
        if (userChip) userChip.style.display = "none";
        if (navDash) navDash.style.display = "none";
        if (mobileDash) mobileDash.style.display = "none";
        if (mobileSignIn) mobileSignIn.style.display = "block";
    }
}

function renderDashboard() {
    const p = currentUserProfile || {
        name: currentAuthUser ? currentAuthUser.name : "Athlete",
        email: currentAuthUser ? currentAuthUser.email : "athlete@fitguide.com",
        age: 25,
        gender: "male",
        weight: 72.0,
        height: 176,
        goal: "muscle",
        level: "intermediate",
        bmi: "23.2",
        bmiCat: "Normal",
        bmr: 1710,
        tdee: 2420,
        calorieTarget: 2600,
        waterTarget: 2750,
        restDay: "Sunday"
    };

    const avatarEl = document.getElementById("dashAvatar");
    const nameEl = document.getElementById("dashUserName");
    const emailEl = document.getElementById("dashUserEmail");
    const goalBadgeEl = document.getElementById("dashGoalBadge");
    const levelBadgeEl = document.getElementById("dashLevelBadge");
    const splitBadgeEl = document.getElementById("dashSplitBadge");

    if (avatarEl) avatarEl.textContent = (p.name || "A").charAt(0).toUpperCase();
    if (nameEl) nameEl.textContent = p.name || "Athlete";
    if (emailEl) emailEl.textContent = p.email || (currentAuthUser ? currentAuthUser.email : "athlete@fitguide.com");

    const goalLabels = {
        lose: "Weight Loss",
        muscle: "Muscle Building",
        maintain: "Maintain & Tone",
        gain: "Strength & Mass"
    };
    if (goalBadgeEl) goalBadgeEl.textContent = goalLabels[p.goal] || capitalize(p.goal);
    if (levelBadgeEl) levelBadgeEl.textContent = capitalize(p.level);

    const template = weeklyTemplates[selectedLevel] || weeklyTemplates.intermediate;
    if (splitBadgeEl) splitBadgeEl.textContent = template.splitName || "Personal Split";

    const weightEl = document.getElementById("dashWeight");
    const weightTargetEl = document.getElementById("dashWeightTarget");
    const bmiEl = document.getElementById("dashBmi");
    const bmiCatEl = document.getElementById("dashBmiCat");
    const calEl = document.getElementById("dashCalories");
    const bmrTdeeEl = document.getElementById("dashBmrTdee");
    const waterEl = document.getElementById("dashWater");

    if (weightEl) weightEl.innerHTML = `${parseFloat(p.weight).toFixed(1)} <small>kg</small>`;
    const heightM = p.height / 100;
    const minIdeal = (18.5 * heightM * heightM).toFixed(1);
    const maxIdeal = (24.9 * heightM * heightM).toFixed(1);
    if (weightTargetEl) weightTargetEl.textContent = `Healthy range: ${minIdeal} - ${maxIdeal} kg`;

    if (bmiEl) bmiEl.innerHTML = `${p.bmi} <small>BMI</small>`;
    if (bmiCatEl) bmiCatEl.textContent = `${p.bmiCat} Category`;

    if (calEl) calEl.innerHTML = `${p.calorieTarget.toLocaleString()} <small>kcal</small>`;
    if (bmrTdeeEl) bmrTdeeEl.textContent = `BMR: ${p.bmr} • TDEE: ${p.tdee}`;

    if (waterEl) waterEl.innerHTML = `${p.waterTarget.toLocaleString()} <small>ml</small>`;

    // Full Details Table
    const detailEmail = document.getElementById("detailEmail");
    const detailName = document.getElementById("detailName");
    const detailAge = document.getElementById("detailAge");
    const detailGender = document.getElementById("detailGender");
    const detailHeight = document.getElementById("detailHeight");
    const detailWeight = document.getElementById("detailWeight");
    const detailBmr = document.getElementById("detailBmr");
    const detailTdee = document.getElementById("detailTdee");
    const detailGoal = document.getElementById("detailGoal");
    const detailLevel = document.getElementById("detailLevel");
    const detailRestDay = document.getElementById("detailRestDay");

    if (detailEmail) detailEmail.textContent = p.email || (currentAuthUser ? currentAuthUser.email : "athlete@fitguide.com");
    if (detailName) detailName.textContent = p.name;
    if (detailAge) detailAge.textContent = `${p.age} Years`;
    if (detailGender) detailGender.textContent = capitalize(p.gender);
    if (detailHeight) detailHeight.textContent = `${p.height} cm`;
    if (detailWeight) detailWeight.textContent = `${p.weight} kg`;
    if (detailBmr) detailBmr.textContent = `${p.bmr} kcal/day`;
    if (detailTdee) detailTdee.textContent = `${p.tdee} kcal/day`;
    if (detailGoal) detailGoal.textContent = goalLabels[p.goal] || capitalize(p.goal);
    const levelLabels = {
        beginner: "Beginner (0 - 6 months)",
        intermediate: "Intermediate (6m - 2 yrs)",
        advanced: "Advanced (2+ years)"
    };
    if (detailLevel) detailLevel.textContent = levelLabels[p.level] || capitalize(p.level);
    if (detailRestDay) detailRestDay.textContent = restDaySelected || "Sunday";

    // Today's workout status
    const dayData = template[selectedDay] || { title: "Training Session", duration: "45m", calories: "350 kcal", exercises: [] };
    const todayDayBadge = document.getElementById("dashTodayDayBadge");
    const todayWorkoutTitle = document.getElementById("dashTodayWorkoutTitle");
    const todayWorkoutMeta = document.getElementById("dashTodayWorkoutMeta");
    const workoutCountText = document.getElementById("dashWorkoutCountText");
    const workoutProgressBar = document.getElementById("dashWorkoutProgressBar");

    if (todayDayBadge) todayDayBadge.textContent = selectedDay;
    if (selectedDay === restDaySelected) {
        if (todayWorkoutTitle) todayWorkoutTitle.textContent = "Dedicated Rest & Recovery Day 🧘";
        if (todayWorkoutMeta) todayWorkoutMeta.textContent = "Focus on clean hydration, light stretching, and restorative sleep.";
        if (workoutCountText) workoutCountText.textContent = "Rest Active ✓";
        if (workoutProgressBar) workoutProgressBar.style.width = "100%";
    } else {
        if (todayWorkoutTitle) todayWorkoutTitle.textContent = dayData.title;
        if (todayWorkoutMeta) todayWorkoutMeta.textContent = `${dayData.exercises.length} Exercises • ~${dayData.duration} • ${dayData.calories}`;
        const checks = plannerCompletions[selectedDay] || [];
        const completed = checks.filter(Boolean).length;
        if (workoutCountText) workoutCountText.textContent = `${completed} / ${dayData.exercises.length} Completed`;
        const pct = dayData.exercises.length > 0 ? Math.round((completed / dayData.exercises.length) * 100) : 0;
        if (workoutProgressBar) workoutProgressBar.style.width = `${pct}%`;
    }

    // Nutrition & Water status on Dashboard
    let totalCals = 0;
    loggedMeals.forEach(m => totalCals += (m.cal || 0));
    const dashConsumedCal = document.getElementById("dashConsumedCal");
    const dashTargetCal = document.getElementById("dashTargetCal");
    const dashCalProgressBar = document.getElementById("dashCalProgressBar");

    if (dashConsumedCal) dashConsumedCal.textContent = totalCals.toLocaleString();
    if (dashTargetCal) dashTargetCal.textContent = p.calorieTarget.toLocaleString();
    const calPct = Math.min(100, Math.round((totalCals / p.calorieTarget) * 100));
    if (dashCalProgressBar) dashCalProgressBar.style.width = `${calPct}%`;

    const dashWaterConsumed = document.getElementById("dashWaterConsumed");
    const dashWaterGoal = document.getElementById("dashWaterGoal");
    const dashWaterProgressBar = document.getElementById("dashWaterProgressBar");

    if (dashWaterConsumed) dashWaterConsumed.textContent = waterCount.toLocaleString();
    if (dashWaterGoal) dashWaterGoal.textContent = p.waterTarget.toLocaleString();
    const waterPct = Math.min(100, Math.round((waterCount / p.waterTarget) * 100));
    if (dashWaterProgressBar) dashWaterProgressBar.style.width = `${waterPct}%`;

    renderDashboardWeightHistory();
}

function renderDashboardWeightHistory() {
    const container = document.getElementById("dashWeightHistory");
    if (!container) return;

    if (userWeightLogs.length === 0) {
        container.innerHTML = `<span class="muted" style="font-size:12px;">No logged weight history yet.</span>`;
        return;
    }

    container.innerHTML = userWeightLogs.map(w => `
        <span class="weight-history-chip">
            <strong>${escapeHTML(w.date)}:</strong> ${w.weight} kg
        </span>
    `).join("");
}

function initSignInAndDashboard() {
    document.querySelectorAll(".account-card").forEach(card => {
        card.addEventListener("click", () => {
            const email = card.dataset.accountEmail;
            const name = card.dataset.accountName;
            const goal = card.dataset.accountGoal;
            const level = card.dataset.accountLevel;
            const weight = parseFloat(card.dataset.accountWeight);
            const height = parseFloat(card.dataset.accountHeight);
            const age = parseInt(card.dataset.accountAge, 10);
            const gender = card.dataset.accountGender;

            signInWithAccount(email, name, { goal, level, weight, height, age, gender });
        });
    });

    const customForm = document.getElementById("customSignInForm");
    if (customForm) {
        customForm.addEventListener("submit", e => {
            e.preventDefault();
            const emailInput = document.getElementById("customEmailInput");
            const nameInput = document.getElementById("customNameInput");

            const email = emailInput?.value.trim();
            const name = nameInput?.value.trim();

            if (!email) return;

            signInWithAccount(email, name);
            customForm.reset();
        });
    }

    const dashSignOut = document.getElementById("dashSignOutBtn");
    const googleSignOut = document.getElementById("googleSignOut");

    if (dashSignOut) dashSignOut.addEventListener("click", signOutUser);
    if (googleSignOut) googleSignOut.addEventListener("click", e => { e.stopPropagation(); signOutUser(); });

    const logWeightBtn = document.getElementById("dashLogWeightBtn");
    const weightInput = document.getElementById("dashWeightInput");

    if (logWeightBtn && weightInput) {
        logWeightBtn.addEventListener("click", () => {
            const val = parseFloat(weightInput.value);
            if (!val || val <= 0) {
                showToast("Please enter a valid weight in kg.", "info");
                return;
            }

            const todayStr = new Date().toLocaleDateString([], { month: "short", day: "numeric" });
            userWeightLogs.push({ date: todayStr, weight: val });
            localStorage.setItem("fitGuruWeightLogs", JSON.stringify(userWeightLogs));

            if (currentUserProfile) {
                currentUserProfile.weight = val;
                const heightM = currentUserProfile.height / 100;
                currentUserProfile.bmi = (val / (heightM * heightM)).toFixed(1);
                localStorage.setItem("fitGuruProfile", JSON.stringify(currentUserProfile));
            }

            weightInput.value = "";
            renderDashboard();
            showToast(`Weight updated to ${val} kg! ⚖️`, "success");

            if (currentAuthUser && currentAuthUser.email) {
                apiFetch(`/api/users/${encodeURIComponent(currentAuthUser.email)}/weight`, {
                    method: "POST",
                    body: JSON.stringify({ weight: val })
                });
            }
        });
    }

    updateAuthHeaderUI();
}

/* =========================================================
   15. THEME TOGGLE & PERSISTENCE
   ========================================================= */

function initTheme() {
    const toggleBtn = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("fitGuruTheme") || "dark";

    document.documentElement.setAttribute("data-theme", savedTheme);

    if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
            const current = document.documentElement.getAttribute("data-theme") || "dark";
            const next = current === "dark" ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", next);
            localStorage.setItem("fitGuruTheme", next);
            showToast(`Switched to ${capitalize(next)} mode 🎨`, "info");
        });
    }
}

/* =========================================================
   16. LOCAL STORAGE RESTORATION & CLOUD SYNC
   ========================================================= */

function loadSavedData() {
    try {
        const savedProfile = localStorage.getItem("fitGuruProfile");
        if (savedProfile) {
            currentUserProfile = JSON.parse(savedProfile);
            selectedLevel = currentUserProfile.level || "intermediate";
            calorieTarget = currentUserProfile.calorieTarget || 2200;
            waterTarget = currentUserProfile.waterTarget || 3000;

            const nameIn = document.getElementById("name");
            const ageIn = document.getElementById("age");
            const genderIn = document.getElementById("gender");
            const weightIn = document.getElementById("weight");
            const heightIn = document.getElementById("height");
            const goalIn = document.getElementById("goal");
            const levelIn = document.getElementById("level");
            const actIn = document.getElementById("activity");

            if (nameIn && currentUserProfile.name) nameIn.value = currentUserProfile.name;
            if (ageIn && currentUserProfile.age) ageIn.value = currentUserProfile.age;
            if (genderIn && currentUserProfile.gender) genderIn.value = currentUserProfile.gender;
            if (weightIn && currentUserProfile.weight) weightIn.value = currentUserProfile.weight;
            if (heightIn && currentUserProfile.height) heightIn.value = currentUserProfile.height;
            if (goalIn && currentUserProfile.goal) goalIn.value = currentUserProfile.goal;
            if (levelIn && currentUserProfile.level) levelIn.value = currentUserProfile.level;
            if (actIn && currentUserProfile.activity) actIn.value = currentUserProfile.activity;

            renderMetricsDashboard(currentUserProfile);
        }
    } catch (e) {
        console.warn("Could not load saved profile", e);
    }

    const savedRest = localStorage.getItem("fitGuruRestDay");
    if (savedRest) {
        restDaySelected = savedRest;
        const select = document.getElementById("restDay");
        if (select) select.value = savedRest;
    }

    const savedWater = localStorage.getItem("fitGuruWater");
    if (savedWater !== null) {
        waterCount = parseInt(savedWater, 10) || 0;
    }

    try {
        const savedMeals = localStorage.getItem("fitGuruMeals");
        if (savedMeals) loggedMeals = JSON.parse(savedMeals);
        else loggedMeals = [];
    } catch (e) {
        loggedMeals = [];
    }

    try {
        const savedChecks = localStorage.getItem("fitGuruPlannerChecks");
        if (savedChecks) plannerCompletions = JSON.parse(savedChecks);
        else plannerCompletions = {};
    } catch (e) {
        plannerCompletions = {};
    }

    try {
        const savedReviews = localStorage.getItem("fitGuruReviews");
        if (savedReviews) userReviews = JSON.parse(savedReviews);
        else {
            userReviews = [...initialReviews];
            localStorage.setItem("fitGuruReviews", JSON.stringify(userReviews));
        }
    } catch (e) {
        userReviews = [...initialReviews];
    }

    try {
        const savedAuth = localStorage.getItem("fitGuruAuthUser");
        if (savedAuth) currentAuthUser = JSON.parse(savedAuth);
    } catch (e) {
        currentAuthUser = null;
    }

    try {
        const savedWeights = localStorage.getItem("fitGuruWeightLogs");
        if (savedWeights) userWeightLogs = JSON.parse(savedWeights);
    } catch (e) {}
}

function capitalize(str) {
    if (!str) return "";
    return String(str).charAt(0).toUpperCase() + String(str).slice(1);
}

/* =========================================================
   17. APP INITIALIZATION
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    loadSavedData();
    initTheme();
    initNavigation();
    initHomePage();
    initWeeklyPlanner();
    initCalorieTracker();
    initWaterTracker();
    initDietPlanSuggester();
    initExerciseGuide();
    initReviews();
    initAboutPage();
    initSignInAndDashboard();

    updateNutritionTargets();
    renderWeeklyPlanner();
    if (currentAuthUser) {
        renderDashboard();
    }
});
