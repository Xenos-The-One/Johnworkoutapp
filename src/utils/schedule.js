import { getDayOfWeek } from './dates'

// ─────────────────────────────────────────────────────────
// Shared building blocks
// ─────────────────────────────────────────────────────────

const ACTIVATION_SEQUENCE = [
  { id: 'act_9090', name: '90/90 hip switch', desc: 'Sit with both knees at 90 degrees, rotate hips side to side to open up external/internal rotation.' },
  { id: 'act_catcow', name: 'Cat-cow x10', desc: 'On all fours, alternate between arching and rounding the spine to mobilize the thoracic and lumbar regions.' },
  { id: 'act_thread', name: 'Thread the needle x8/side', desc: 'From all fours, thread one arm under your body and rotate to open the thoracic spine.' },
  { id: 'act_hipflexor_mfr', name: 'Hip flexor / psoas ball release 2min/side', desc: 'Lacrosse ball or foam roller into the hip flexor pocket below the ASIS. Press and hold on tender spots while breathing deeply — no stretching.' },
  { id: 'act_bridges', name: 'Glute bridges 3x15', sets: 3, reps: 15, desc: 'Lying supine, drive hips up squeezing glutes. Builds glute activation without pelvic floor load.' },
  { id: 'act_clamshells', name: 'Clamshells 2x15/side', sets: 2, reps: 15, desc: 'Side-lying, open knees like a clamshell. Targets glute medius for hip stability.' },
  { id: 'act_deadbug', name: 'Dead bug 2x8/side', sets: 2, reps: 8, desc: 'Supine core exercise — extend opposite arm and leg while maintaining a braced, flat back.' },
  { id: 'act_thoracic_mfr', name: 'Thoracic spine foam roll 2min', desc: 'Mid and upper back on a foam roller, pause on each segment. Opens the thoracic spine before lifting without loading the lower back.' },
]

const ACTIVATION = { id: 'activation', name: 'Activation sequence', sub: ACTIVATION_SEQUENCE, desc: 'Warm-up circuit to prime glutes, core, and hips before lifting.' }

const COOLDOWN = { id: 'postBreathing', name: 'Crocodile breathing', sets: 1, reps: 5, repsUnit: 'min', desc: 'Face-down diaphragmatic breathing to downregulate the nervous system post-session.' }
const COOLDOWN_LONG = { id: 'postBreathingC', name: 'Crocodile breathing + full-body foam roll', sets: 1, reps: 10, repsUnit: 'min', desc: 'Extended cool-down combining diaphragmatic breathing and targeted myofascial release (glutes, hip flexors, adductors) to downregulate after the session.' }

// ─────────────────────────────────────────────────────────
// LIFT A — Monday
// Phase 1: Goblet/DB foundation (RPE 6) | Phase 2: Add barbell, hypertrophy (RPE 7) | Phase 3: 5x5 strength (RPE 8)
// ─────────────────────────────────────────────────────────

const LIFT_A_P1 = [
  ACTIVATION,
  { id: 'gobletSquat', name: 'Goblet squat', sets: 4, reps: 10, desc: 'Hold a dumbbell at chest height, squat to depth. Builds quad and glute strength with upright torso. RPE 6 ceiling.', trackWeight: true },
  { id: 'hipBridge', name: 'Supine hip bridge', sets: 3, reps: 15, desc: 'Lying on back, drive hips to ceiling. Glute-dominant movement safe for pelvic floor.', trackWeight: true },
  { id: 'dbBench', name: 'DB bench press', sets: 3, reps: 12, desc: 'Flat bench dumbbell press. Upper body push with controlled breathing — exhale on press.', trackWeight: true },
  { id: 'stepUp', name: 'Step-up (low box)', sets: 3, reps: 10, desc: 'Step onto a low box one leg at a time. Unilateral leg strength with minimal spinal load.', trackWeight: true },
  { id: 'dbRow', name: 'Single-arm DB row', sets: 3, reps: 12, desc: 'One-arm dumbbell row from a bench. Builds lats and upper back with anti-rotation demand.', trackWeight: true },
  { id: 'plank', name: 'Short plank', sets: 3, reps: 20, repsUnit: 'sec', desc: 'Hold a forearm plank for 20 seconds. Core endurance without excessive pelvic floor pressure.' },
  { id: 'pallofPress', name: 'Pallof press', sets: 3, reps: 12, desc: 'Cable anti-rotation press. Trains core stability by resisting rotational force.', trackWeight: true },
  COOLDOWN,
]

const LIFT_A_P2 = [
  ACTIVATION,
  { id: 'bbBackSquatA_P2', name: 'Barbell back squat', sets: 4, reps: 8, desc: 'High-bar back squat. RPE 7 ceiling. Brace, exhale on the way up — never grind.', trackWeight: true },
  { id: 'bbHipThrust_P2', name: 'Barbell hip thrust', sets: 3, reps: 12, desc: 'Bar across hips, drive into full extension. The cleanest glute loader for CPPS recovery.', trackWeight: true },
  { id: 'bbBenchA_P2', name: 'Barbell bench press', sets: 3, reps: 10, desc: 'Flat barbell bench. Controlled tempo, exhale on press, no breath-holding.', trackWeight: true },
  { id: 'walkingLunge_P2', name: 'Walking DB lunge', sets: 3, reps: 10, repsUnit: 'reps/leg', desc: 'Holding dumbbells, step forward into alternating lunges. Builds unilateral leg strength.', trackWeight: true },
  { id: 'dbRow_P2', name: 'Single-arm DB row (heavy)', sets: 3, reps: 10, desc: 'Loaded one-arm row. Heavier than Phase 1 — keep torso braced, no pelvic shift.', trackWeight: true },
  { id: 'hollowHold_P2', name: 'Hollow body hold', sets: 3, reps: 30, repsUnit: 'sec', desc: 'Supine hollow position. Stronger core demand than the plank — exhale throughout.' },
  { id: 'pallofPress', name: 'Pallof press', sets: 3, reps: 12, desc: 'Cable anti-rotation press. Continue building core stability.', trackWeight: true },
  { id: 'cardioIntervals_P2', name: 'Cardio finisher', sets: 4, reps: 1, repsUnit: 'min on/off', desc: 'Light cardio intervals on bike or rower. Reintroduce conditioning gently.' },
  COOLDOWN,
]

const LIFT_A_P3 = [
  ACTIVATION,
  { id: 'bbBackSquatA_P3', name: 'Barbell back squat (5x5)', sets: 5, reps: 5, desc: 'Heavy back squat. RPE 8 ceiling. Brace, breathe, never compromise form.', trackWeight: true },
  { id: 'bbHipThrust_P3', name: 'Barbell hip thrust (heavy)', sets: 4, reps: 8, desc: 'Heavy hip thrust. The unsung hero — full hip extension drives glute strength.', trackWeight: true },
  { id: 'bbBenchA_P3', name: 'Barbell bench press', sets: 4, reps: 6, desc: 'Strength-focused barbell bench. RPE 8 max. Spotter recommended for top sets.', trackWeight: true },
  { id: 'bulgarianSplit_P3', name: 'Bulgarian split squat', sets: 3, reps: 8, repsUnit: 'reps/leg', desc: 'Rear-foot elevated split squat with dumbbells. Brutal but unmatched for unilateral strength.', trackWeight: true },
  { id: 'pendlayRow_P3', name: 'Pendlay row', sets: 4, reps: 6, desc: 'Strict barbell row from the floor each rep. Pure horizontal pull strength.', trackWeight: true },
  { id: 'abWheel_P3', name: 'Ab wheel rollout', sets: 3, reps: 10, desc: 'Kneeling ab wheel rollout. Anti-extension core strength — exhale on the way out.' },
  { id: 'pallofPress', name: 'Pallof press', sets: 3, reps: 12, desc: 'Cable anti-rotation. Maintenance for pelvic stability.', trackWeight: true },
  COOLDOWN,
]

// ─────────────────────────────────────────────────────────
// LIFT B — Wednesday (pull/posterior chain emphasis)
// ─────────────────────────────────────────────────────────

const LIFT_B_P1 = [
  ACTIVATION,
  { id: 'pullUps', name: 'Pull-ups / lat pulldown', sets: 4, reps: 8, desc: 'Vertical pull movement. Builds lat and upper back strength. Use lat pulldown if needed.', trackWeight: true },
  { id: 'seatedOHP', name: 'Seated DB overhead press', sets: 4, reps: 10, desc: 'Seated dumbbell press overhead. Reduces spinal load vs standing. Exhale on press.', trackWeight: true },
  { id: 'cablePullThrough', name: 'Cable pull-through', sets: 3, reps: 12, desc: 'Hip hinge with cable. Trains glutes and hamstrings without spinal loading.', trackWeight: true },
  { id: 'singleLegRDL', name: 'Single-leg RDL (bodyweight)', sets: 3, reps: 10, desc: 'Bodyweight unilateral hip hinge. Builds posterior chain control before adding load.' },
  { id: 'singleArmOHP', name: 'Single-arm DB OHP seated', sets: 3, reps: 10, desc: 'One-arm overhead press seated. Adds anti-lateral-flexion core demand.', trackWeight: true },
  { id: 'deadBug', name: 'Dead bug', sets: 3, reps: 8, desc: 'Supine core stabilization — opposite arm/leg extension while maintaining flat back and exhaling.' },
  { id: 'birdDog', name: 'Bird dog', sets: 3, reps: 10, desc: 'Quadruped opposite arm/leg extension. Trains spinal stability and glute activation.' },
  COOLDOWN,
]

const LIFT_B_P2 = [
  ACTIVATION,
  { id: 'pullUps_P2', name: 'Pull-ups (assisted → unweighted)', sets: 4, reps: 8, desc: 'Progress from band-assisted toward unassisted reps. Exhale on each pull.', trackWeight: true },
  { id: 'bbOHP_P2', name: 'Standing barbell OHP', sets: 4, reps: 8, desc: 'Strict standing overhead press. Brace abs and glutes, never lean back excessively.', trackWeight: true },
  { id: 'bbRDL_P2', name: 'Barbell Romanian deadlift', sets: 3, reps: 10, desc: 'Hip-hinge RDL with barbell. Hamstrings and glutes loaded — no rounding the spine.', trackWeight: true },
  { id: 'singleLegRDL_P2', name: 'Single-leg RDL (loaded)', sets: 3, reps: 10, repsUnit: 'reps/leg', desc: 'Now with light dumbbells. Balance plus posterior chain — slow tempo.', trackWeight: true },
  { id: 'cableRow_P2', name: 'Seated cable row', sets: 3, reps: 12, desc: 'Horizontal pulling volume. Squeeze shoulder blades, keep ribcage stacked.', trackWeight: true },
  { id: 'deadBug', name: 'Dead bug', sets: 3, reps: 10, desc: 'Core stability, exhale on extension. Increased reps from Phase 1.' },
  { id: 'birdDog', name: 'Bird dog', sets: 3, reps: 10, desc: 'Quadruped opposite arm/leg extension. Maintain a flat back throughout.' },
  { id: 'cardioIntervals_P2', name: 'Cardio finisher', sets: 4, reps: 1, repsUnit: 'min on/off', desc: 'Bike or rower intervals. 1 min moderate, 1 min easy.' },
  COOLDOWN,
]

const LIFT_B_P3 = [
  ACTIVATION,
  { id: 'deadlift_P3', name: 'Conventional deadlift (5x5)', sets: 5, reps: 5, desc: 'The gate exercise. Earned in Phase 3. RPE 8 ceiling, brace hard, exhale through the rep.', trackWeight: true },
  { id: 'pullUpsWeighted_P3', name: 'Weighted pull-ups', sets: 4, reps: 6, desc: 'Add a dip belt or DB between feet. Strict reps only.', trackWeight: true },
  { id: 'bbOHP_P3', name: 'Standing barbell OHP (heavy)', sets: 4, reps: 6, desc: 'Strength-focused overhead press. Tighten everything from feet to fists.', trackWeight: true },
  { id: 'bbRow_P3', name: 'Barbell bent row', sets: 4, reps: 8, desc: 'Strict bent row, torso ~45°. Pull to lower chest, control the eccentric.', trackWeight: true },
  { id: 'singleLegRDL_P3', name: 'Single-leg RDL (heavy)', sets: 3, reps: 10, repsUnit: 'reps/leg', desc: 'Loaded unilateral hinge — KB or DBs. Posterior chain plus balance.', trackWeight: true },
  { id: 'hangingLegRaise_P3', name: 'Hanging leg raise', sets: 3, reps: 12, desc: 'Hang from a bar, raise legs with control. Lower abs and grip strength.' },
  COOLDOWN,
]

// ─────────────────────────────────────────────────────────
// LIFT C — Friday
// ─────────────────────────────────────────────────────────

const LIFT_C_P1 = [
  ACTIVATION,
  { id: 'gobletSquatC', name: 'Goblet squat', sets: 4, reps: 12, desc: 'Higher-rep goblet squat. Builds endurance under load with safe form.', trackWeight: true },
  { id: 'dbBentRow', name: 'DB bent-over row', sets: 4, reps: 12, desc: 'Hinged-over dumbbell row. Strengthens the entire posterior chain and upper back.', trackWeight: true },
  { id: 'inclinePress', name: 'Incline DB press', sets: 3, reps: 12, desc: 'Dumbbell press on an incline bench. Targets upper chest and front delts.', trackWeight: true },
  { id: 'reverseLunge', name: 'Reverse lunge', sets: 3, reps: 10, desc: 'Step backward into a lunge. Easier on the knees than forward lunges, great for glute/quad balance.', trackWeight: true },
  { id: 'facePull', name: 'Cable face pull', sets: 3, reps: 15, desc: 'Cable pull to face height with external rotation. Strengthens rear delts and rotator cuff.', trackWeight: true },
  { id: 'suitcaseCarry', name: 'Suitcase carry', sets: 3, reps: 20, repsUnit: 'm/side', desc: 'Walk holding a weight in one hand. Trains obliques, grip, and anti-lateral flexion.', trackWeight: true },
  COOLDOWN_LONG,
]

const LIFT_C_P2 = [
  ACTIVATION,
  { id: 'frontSquat_P2', name: 'Front squat', sets: 4, reps: 8, desc: 'Front-rack barbell squat. Forces an upright torso — easier on the lower back than back squat.', trackWeight: true },
  { id: 'bbBentRow_P2', name: 'Barbell bent row', sets: 4, reps: 10, desc: 'Strict bent row. Pull to lower chest, control the eccentric.', trackWeight: true },
  { id: 'inclineBench_P2', name: 'Incline barbell press', sets: 3, reps: 10, desc: 'Incline barbell bench. Upper chest emphasis — exhale on press.', trackWeight: true },
  { id: 'walkingLunge_P2_C', name: 'Walking DB lunge', sets: 3, reps: 12, repsUnit: 'reps/leg', desc: 'Loaded walking lunge. Add carries between sets if you want extra grip work.', trackWeight: true },
  { id: 'facePull', name: 'Cable face pull', sets: 3, reps: 15, desc: 'Rear delts and rotator cuff health. Light load, controlled tempo.', trackWeight: true },
  { id: 'farmersCarry_P2', name: "Farmer's carry", sets: 3, reps: 30, repsUnit: 'm', desc: 'Heavy DBs or KBs in each hand. Walk tall, ribcage stacked, breathe.', trackWeight: true },
  { id: 'cardioIntervals_P2', name: 'Cardio finisher', sets: 4, reps: 1, repsUnit: 'min on/off', desc: 'Bike or rower intervals to close the week with conditioning.' },
  COOLDOWN_LONG,
]

const LIFT_C_P3 = [
  ACTIVATION,
  { id: 'frontSquat_P3', name: 'Front squat (heavy)', sets: 4, reps: 6, desc: 'Heavy front squat. Front-rack mobility plus quad strength. RPE 8 ceiling.', trackWeight: true },
  { id: 'pendlayRow_P3_C', name: 'Pendlay row', sets: 4, reps: 6, desc: 'Strict from-the-floor barbell row. Explosive pull, control the eccentric.', trackWeight: true },
  { id: 'inclineBench_P3', name: 'Incline barbell press (heavy)', sets: 4, reps: 6, desc: 'Strength-focused incline barbell. Upper-body push max.', trackWeight: true },
  { id: 'bulgarianSplit_P3_C', name: 'Bulgarian split squat (loaded)', sets: 3, reps: 8, repsUnit: 'reps/leg', desc: 'Loaded rear-foot-elevated split squat. Single-leg strength gold standard.', trackWeight: true },
  { id: 'facePull', name: 'Cable face pull', sets: 3, reps: 15, desc: 'Maintenance for shoulder health.', trackWeight: true },
  { id: 'heavyCarry_P3', name: "Heavy farmer's carry", sets: 3, reps: 40, repsUnit: 'm', desc: 'Maximum load you can carry with perfect posture for 40m.', trackWeight: true },
  { id: 'hiitFinisher_P3', name: 'HIIT finisher', sets: 6, reps: 30, repsUnit: 'sec on/off', desc: 'Bike or rower 30s hard / 30s easy x 6. Push the conditioning ceiling.' },
  COOLDOWN_LONG,
]

// ─────────────────────────────────────────────────────────
// MOBILITY — Tuesday + Thursday
// Same baseline across phases; Phase 2 adds light cardio intervals, Phase 3 adds harder intervals
// ─────────────────────────────────────────────────────────

const MOBILITY_BASE = [
  { id: 'walk', name: 'Brisk walk / incline treadmill', sets: 1, reps: 20, repsUnit: 'min', desc: 'Light cardiovascular warm-up to increase blood flow before myofascial release work.' },
  { id: 'mfr_glute', name: 'Glute / piriformis ball release', sets: 1, reps: 120, repsUnit: 'sec/side', desc: 'Lacrosse ball under the glute/piriformis. Sink into tender spots and breathe — no bouncing, no stretching.' },
  { id: 'mfr_hipflexor', name: 'Hip flexor / psoas foam roll', sets: 1, reps: 120, repsUnit: 'sec/side', desc: 'Prone on foam roller at the hip flexor pocket just below the ASIS. Slow and deliberate pressure, no hinging through the lumbar spine.' },
  { id: 'mfr_adductor', name: 'Adductor foam roll', sets: 1, reps: 120, repsUnit: 'sec/side', desc: 'Inner thigh on foam roller, slowly roll from groin to mid-thigh. Tight adductors pull on the pelvic floor.' },
  { id: 'mfr_tfl', name: 'TFL / IT band foam roll', sets: 1, reps: 120, repsUnit: 'sec/side', desc: 'Side-lying along the outer thigh. Releases lateral hip tension that refers to the pelvis.' },
  { id: 'mfr_quad', name: 'Quad / rectus femoris foam roll', sets: 1, reps: 120, repsUnit: 'sec/side', desc: 'Prone on roller along the front of the thigh. Releases quad tension that can pull on the anterior pelvis.' },
  { id: 'mfr_hamstring', name: 'Hamstring foam roll', sets: 1, reps: 120, repsUnit: 'sec/side', desc: 'Seated on roller, slowly work from sit bone to back of knee. Releases posterior chain tension without loading the spine.' },
  { id: 'mfr_pec', name: 'Pec / chest lacrosse ball release', sets: 1, reps: 120, repsUnit: 'sec/side', desc: 'Ball against wall into the pec minor, lean in slowly. Counteracts rounded posture from sitting without stretching through the back.' },
  { id: 'mfr_rib', name: 'Rib cage / intercostal release', sets: 1, reps: 120, repsUnit: 'sec/side', desc: 'Foam roller along the side of the rib cage. Improves breathing mechanics and diaphragm excursion.' },
  { id: 'mfr_lumbar', name: 'Thoracic / upper back foam roll', sets: 1, reps: 120, repsUnit: 'sec', desc: 'Mid and upper back on foam roller, pause on each thoracic segment. Never roll the lumbar spine.' },
  { id: 'thoracicRotation', name: 'Thoracic spine rotation', sets: 1, reps: 10, repsUnit: 'reps/side', desc: 'Open-book or side-lying rotation. Restores upper back mobility to reduce compensation patterns.' },
  { id: 'crocodileBreathing', name: 'Crocodile breathing wind-down', sets: 1, reps: 5, repsUnit: 'min', desc: 'Face-down breathing to activate the diaphragm and calm the nervous system.' },
]

const MOBILITY_P2_ADDONS = [
  { id: 'cardioInterval_mob_P2', name: 'Light cardio intervals', sets: 4, reps: 1, repsUnit: 'min on/off', desc: 'Bike or rower — 1 min moderate, 1 min easy. Reintroduce conditioning on mobility days.' },
]

const MOBILITY_P3_ADDONS = [
  { id: 'hiitInterval_mob_P3', name: 'Zone 2 → tempo cardio', sets: 1, reps: 25, repsUnit: 'min', desc: 'Steady-state cardio at moderate intensity. Build aerobic base on mobility days.' },
]

// ─────────────────────────────────────────────────────────
// SATURDAY — Active recovery (durations scale with phase)
// ─────────────────────────────────────────────────────────

const RECOVERY_BASE = (walkMin) => [
  { id: 'walkSwim', name: 'Walk or light swim', sets: 1, reps: walkMin, repsUnit: 'min', desc: 'Low-intensity movement to promote blood flow and recovery without taxing the nervous system.' },
  { id: 'mfr_hipflexor', name: 'Hip flexor / psoas foam roll', sets: 1, reps: 120, repsUnit: 'sec/side', desc: 'Foam roller into the hip flexor pocket. Key for desk workers and CPPS management — no stretching through the lumbar spine.' },
  { id: 'mfr_glute', name: 'Glute / piriformis ball release', sets: 1, reps: 120, repsUnit: 'sec/side', desc: 'Lacrosse ball under the glute. Essential daily release for pelvic tension.' },
  { id: 'mfr_adductor', name: 'Adductor foam roll', sets: 1, reps: 120, repsUnit: 'sec/side', desc: 'Inner thigh on foam roller. Tight adductors pull on the pelvic floor.' },
  { id: 'mfr_lumbar_rec', name: 'Thoracic / upper back foam roll', sets: 1, reps: 120, repsUnit: 'sec', desc: 'Mid and upper back on roller — pause on each thoracic segment. Never roll the lumbar spine.' },
  { id: 'breathingRecovery', name: 'Breathing', sets: 1, reps: 15, repsUnit: 'min', desc: 'Extended diaphragmatic breathing session for deep nervous system recovery.' },
]

// ─────────────────────────────────────────────────────────
// Schedule builder
// ─────────────────────────────────────────────────────────

const LIFT_A_BY_PHASE = { 1: LIFT_A_P1, 2: LIFT_A_P2, 3: LIFT_A_P3 }
const LIFT_B_BY_PHASE = { 1: LIFT_B_P1, 2: LIFT_B_P2, 3: LIFT_B_P3 }
const LIFT_C_BY_PHASE = { 1: LIFT_C_P1, 2: LIFT_C_P2, 3: LIFT_C_P3 }

const buildMobility = (phase) => {
  const extras = phase === 2 ? MOBILITY_P2_ADDONS : phase === 3 ? MOBILITY_P3_ADDONS : []
  return [...MOBILITY_BASE, ...extras]
}

const buildRecovery = (phase) => {
  const walkMin = phase === 1 ? 40 : phase === 2 ? 50 : 60
  return RECOVERY_BASE(walkMin)
}

export const getScheduleForPhase = (phase = 1) => {
  const p = [1, 2, 3].includes(phase) ? phase : 1
  return {
    monday:    { name: 'Lift A', type: 'lift', exercises: LIFT_A_BY_PHASE[p] },
    tuesday:   { name: 'Mobility', type: 'mobility', exercises: buildMobility(p) },
    wednesday: { name: 'Lift B', type: 'lift', exercises: LIFT_B_BY_PHASE[p] },
    thursday:  { name: 'Mobility', type: 'mobility', exercises: buildMobility(p) },
    friday:    { name: 'Lift C', type: 'lift', exercises: LIFT_C_BY_PHASE[p] },
    saturday:  { name: 'Rest — Dance Comp', type: 'rest', exercises: [] },
    sunday:    { name: 'Rest', type: 'rest', exercises: [] },
  }
}

export const getTrainingForDate = (dateStr, phase = 1) => {
  const day = getDayOfWeek(dateStr)
  const schedule = getScheduleForPhase(phase)
  return schedule[day] || schedule.sunday
}

export const isLiftDay = (dateStr) => {
  // Day type doesn't change across phases — safe to use phase 1.
  const training = getTrainingForDate(dateStr, 1)
  return training.type === 'lift'
}

// Back-compat export — defaults to Phase 1 view.
export const TRAINING_SCHEDULE = getScheduleForPhase(1)

// ─────────────────────────────────────────────────────────
// Legacy exercise ID aliases
// When an exercise ID is renamed, add the OLD id(s) here under the NEW id.
// calcCompletion in useHabits.js will check aliases when scoring historical
// days so renames don't silently undercount or orphan performance data.
// Format: { newId: ['oldId1', 'oldId2'] }
// ─────────────────────────────────────────────────────────
export const LEGACY_EXERCISE_ALIASES = {
  // No renames yet — add entries here when exercise IDs change.
  // Example: bbBackSquatA_P2: ['barbellSquatPhase2', 'bbSquatA'],
}

// Note: The old MYOFASCIAL_ITEMS (8-area morning release) and
// EVENING_RELEASE_ITEMS exports were removed when the trainer's MFR protocol
// (3 sites × L/R rep counters, owned by Coach's Focus in Today.jsx) replaced
// the dual morning/evening checklists. Historical habit data for those keys
// still lives in localStorage but is no longer scored or rendered.
