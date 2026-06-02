import React, { useState } from 'react'
import CollapsibleCard from '../components/CollapsibleCard'

const TABS = ['Phases', 'Daily', 'Exercises', 'Rules']

const PHASES = [
  {
    title: 'Phase 1: Downregulate',
    weeks: 'Weeks 1-8',
    goal: 'Calm the nervous system, reduce pain baseline, build foundational habits.',
    rules: [
      'Daily myofascial release and diaphragmatic breathing',
      'Strict RPE ceiling of 6/10 on all lifts',
      'No sitting longer than 60 min without a break',
      'Prioritize sleep and stress management',
      'No high-intensity cardio or heavy compound lifts',
    ],
    avoid: [
      'Heavy deadlifts, barbell squats, or leg press',
      'Running or high-impact cardio',
      'Sitting on hard surfaces for extended periods',
      'Training through flares or pain',
      'Kegel exercises or pelvic floor "strengthening"',
    ],
  },
  {
    title: 'Phase 2: Rebuild',
    weeks: 'Weeks 9-20',
    goal: 'Gradually increase training volume and intensity while maintaining symptom control.',
    rules: [
      'RPE can increase to 7/10 on select exercises',
      'Add barbell movements if pain stays below 2/10',
      'Continue all daily habits from Phase 1',
      'Begin adding light cardio intervals',
      'Monitor post-gym response closely',
    ],
    avoid: [
      'Jumping volume too quickly',
      'Ignoring subtle flare signals',
      'Dropping daily release and breathing work',
    ],
  },
  {
    title: 'Phase 3: Consolidate',
    weeks: 'Week 21+',
    goal: 'Return to full training capacity. Maintain recovery habits as permanent lifestyle.',
    rules: [
      'Full exercise selection available',
      'RPE up to 8/10 on main lifts',
      'Daily release and breathing become maintenance (can reduce time)',
      'Continue logging symptoms weekly',
      'Flare protocol remains: back off, release, breathe, log',
    ],
    avoid: [
      'Abandoning daily habits entirely',
      'Ignoring early warning signs',
      'Ego lifting — the protocol protects you',
    ],
  },
]

const DAILY_STRUCTURE = [
  {
    block: 'Morning Block',
    time: '6:00 - 6:15 AM',
    items: [
      { name: 'Diaphragmatic breathing', detail: '5 min — crocodile position (face down, hands under forehead)' },
      { name: 'Sunlight + hydration', detail: 'Get outside, drink 500ml water' },
      { name: 'Creatine', detail: '5g creatine monohydrate' },
    ],
  },
  {
    block: "Coach's Focus (trainer-led)",
    time: 'Daily',
    items: [
      { name: 'MFR · 5 reps / side', detail: 'Glute anterior, glute posterior, TFL — lacrosse ball into each site, 5 deliberate reps per side' },
      { name: 'Plank', detail: '5 rounds × 10–20s bodyweight quality contractions' },
      { name: 'T-spine extension', detail: '5 rounds — barbell on back, extend through the upper thoracic' },
      { name: 'Isolated abduction chambers', detail: '5 rounds — slow, deliberate abduction holds' },
      { name: 'Active hamstring + med ball', detail: '5 rounds — bilateral stance, med ball stretch' },
      { name: 'Standing weight distribution', detail: '5 rounds — conscious L/R weight shifts toward 50/50' },
      { name: 'Standing posture mirror check', detail: '2 min — joint stacking, weight distribution (like session 1)' },
    ],
  },
  {
    block: 'Work Block',
    time: '8:00 AM - 6:00 PM',
    items: [
      { name: 'Movement break every 60 min', detail: '2 min — stand, walk, hip circles. Target: 4 breaks/day' },
      { name: 'Breathing check', detail: 'Ensure diaphragmatic breathing throughout the day' },
    ],
  },
  {
    block: 'Training',
    time: 'Afternoon',
    items: [
      { name: 'Mon/Wed/Fri', detail: 'Lift A/B/C — always start with activation sequence' },
      { name: 'Tue/Thu', detail: 'Mobility session — walk + full-body myofascial release (no stretching)' },
      { name: 'Saturday', detail: 'Active recovery — walk/swim + abbreviated mobility' },
      { name: 'Sunday', detail: "Rest — Coach's Focus items still hit" },
    ],
  },
  {
    block: 'Evening Block',
    time: '10:00 - 11:00 PM',
    items: [
      { name: 'Magnesium glycinate', detail: '300-400mg at 9:30 PM' },
      { name: 'Wind-down', detail: 'Phone away, 4-7-8 breathing in bed, lights out by 11 PM' },
    ],
  },
]

// Status by phase — exercises unlock as you progress through the protocol.
// Each entry: { phases: { 1, 2, 3 }, sets: { 1, 2, 3 }, notes: { 1, 2, 3 } }
// 'safe' = green, 'modified' = amber, 'avoid' = red.
const EXERCISES = [
  { name: 'Goblet Squat', purpose: 'Lower body compound — quad/glute focus',
    phases: { 1: 'safe', 2: 'safe', 3: 'modified' },
    sets:   { 1: '4x10-12', 2: '4x10', 3: 'Replaced by barbell squat' },
    notes:  { 1: 'RPE 6 max. Exhale on way up.', 2: 'RPE 7. Still useful as accessory.', 3: 'Optional warm-up only.' } },
  { name: 'Supine Hip Bridge', purpose: 'Glute activation without pelvic load',
    phases: { 1: 'safe', 2: 'modified', 3: 'modified' },
    sets:   { 1: '3x12-15', 2: 'Progress to barbell hip thrust', 3: 'Progress to barbell hip thrust' },
    notes:  { 1: 'Squeeze glutes at top, full exhale.', 2: 'Graduate to loaded hip thrust.', 3: 'Bodyweight version is now warm-up only.' } },
  { name: 'DB Bench Press', purpose: 'Upper body push',
    phases: { 1: 'safe', 2: 'safe', 3: 'modified' },
    sets:   { 1: '3x10-12', 2: '3x10', 3: 'Replaced by barbell bench' },
    notes:  { 1: 'No breath holding. Controlled tempo.', 2: 'Phase 2 introduces barbell bench.', 3: 'Use as accessory or unilateral work.' } },
  { name: 'Pull-ups / Lat Pulldown', purpose: 'Upper body pull',
    phases: { 1: 'safe', 2: 'safe', 3: 'safe' },
    sets:   { 1: '4x6-8', 2: '4x8 (assisted → unweighted)', 3: '4x6 weighted' },
    notes:  { 1: 'Avoid straining. Exhale on pull.', 2: 'Progress toward unassisted reps.', 3: 'Add weight via dip belt.' } },
  { name: 'Cable Pull-Through', purpose: 'Hip hinge pattern',
    phases: { 1: 'safe', 2: 'safe', 3: 'modified' },
    sets:   { 1: '3x12', 2: '3x12 — bridge to barbell RDL', 3: 'Replaced by RDL/deadlift' },
    notes:  { 1: 'Focus on hip extension, not lower back.', 2: 'Perfect bridge before barbell RDL.', 3: 'Optional accessory only.' } },
  { name: 'Single-Leg RDL', purpose: 'Unilateral hip hinge + balance',
    phases: { 1: 'safe', 2: 'safe', 3: 'safe' },
    sets:   { 1: '3x10/leg (bodyweight)', 2: '3x10/leg (light DB)', 3: '3x10/leg (heavy)' },
    notes:  { 1: 'Bodyweight only — master the pattern.', 2: 'Add light dumbbells now.', 3: 'Progressively load.' } },
  { name: 'Pallof Press', purpose: 'Core anti-rotation',
    phases: { 1: 'safe', 2: 'safe', 3: 'safe' },
    sets:   { 1: '3x12/side', 2: '3x12/side', 3: '3x12/side' },
    notes:  { 1: 'Light resistance. Breathe throughout.', 2: 'Maintenance — keep using.', 3: 'Maintenance staple.' } },
  { name: 'Dead Bug', purpose: 'Core stability + breathing integration',
    phases: { 1: 'safe', 2: 'safe', 3: 'safe' },
    sets:   { 1: '3x8/side', 2: '3x10/side', 3: '3x10/side' },
    notes:  { 1: 'Exhale as you extend. Key exercise.', 2: 'Increase reps slightly.', 3: 'Maintenance staple.' } },
  { name: 'Barbell Back Squat', purpose: 'Lower body compound — strength',
    phases: { 1: 'avoid', 2: 'safe', 3: 'safe' },
    sets:   { 1: '—', 2: '4x8 (RPE 7)', 3: '5x5 (RPE 8)' },
    notes:  { 1: 'Not until Phase 2 gate cleared and pain-free.', 2: 'Brace, exhale, never grind a rep.', 3: 'Strength-focused. Spotter for top sets.' } },
  { name: 'Front Squat', purpose: 'Quad-dominant squat — easier on lower back',
    phases: { 1: 'avoid', 2: 'safe', 3: 'safe' },
    sets:   { 1: '—', 2: '4x8', 3: '4x6 (heavy)' },
    notes:  { 1: 'Phase 2+ only.', 2: 'Forces upright torso.', 3: 'Heavy front squat — outstanding for CPPS-friendly leg strength.' } },
  { name: 'Barbell Hip Thrust', purpose: 'Heavy glute loading',
    phases: { 1: 'avoid', 2: 'safe', 3: 'safe' },
    sets:   { 1: '—', 2: '3x12', 3: '4x8 (heavy)' },
    notes:  { 1: 'Phase 2+ only.', 2: 'The cleanest glute loader for CPPS.', 3: 'Push the load — full hip extension.' } },
  { name: 'Standing Barbell OHP', purpose: 'Vertical push',
    phases: { 1: 'avoid', 2: 'safe', 3: 'safe' },
    sets:   { 1: '—', 2: '4x8', 3: '4x6 (heavy)' },
    notes:  { 1: 'Use seated DB version in Phase 1.', 2: 'Brace abs and glutes — no excessive lean back.', 3: 'Strict press, full-body tension.' } },
  { name: 'Deadlift', purpose: 'Posterior chain — gate exercise',
    phases: { 1: 'avoid', 2: 'avoid', 3: 'safe' },
    sets:   { 1: '—', 2: '—', 3: '5x5 (RPE 8)' },
    notes:  { 1: 'Too much intra-abdominal pressure in Phase 1.', 2: 'Still off-limits — use barbell RDL instead.', 3: 'Earned in Phase 3. Brace hard, exhale through the rep.' } },
  { name: 'Barbell RDL', purpose: 'Loaded hip hinge',
    phases: { 1: 'avoid', 2: 'safe', 3: 'safe' },
    sets:   { 1: '—', 2: '3x10', 3: 'Optional accessory' },
    notes:  { 1: 'Use cable pull-through in Phase 1.', 2: 'Hamstrings + glutes loaded — no spinal rounding.', 3: 'Replaced by deadlift as primary; use as accessory.' } },
  { name: 'Bulgarian Split Squat', purpose: 'Unilateral leg strength',
    phases: { 1: 'avoid', 2: 'modified', 3: 'safe' },
    sets:   { 1: '—', 2: 'Bodyweight only', 3: '3x8/leg loaded' },
    notes:  { 1: 'Use step-ups in Phase 1.', 2: 'Bodyweight version OK as accessory.', 3: 'Loaded — gold standard for unilateral strength.' } },
  { name: 'Kegels', purpose: '—',
    phases: { 1: 'avoid', 2: 'avoid', 3: 'avoid' },
    sets:   { 1: '—', 2: '—', 3: '—' },
    notes:  { 1: 'Contraindicated for CPPS in all phases. Increases tension.', 2: 'Still contraindicated.', 3: 'Still contraindicated.' } },
  { name: 'High-Impact Cardio', purpose: 'Running, jumping, HIIT',
    phases: { 1: 'avoid', 2: 'modified', 3: 'safe' },
    sets:   { 1: '—', 2: 'Light intervals only', 3: '6x30s on/off OK' },
    notes:  { 1: 'No running or impact in Phase 1.', 2: 'Light bike/rower intervals only.', 3: 'HIIT on lift days OK if symptom-free.' } },
  { name: 'Crocodile Breathing', purpose: 'Diaphragm training + NS regulation',
    phases: { 1: 'safe', 2: 'safe', 3: 'safe' },
    sets:   { 1: '5 min', 2: '5 min', 3: '5 min' },
    notes:  { 1: 'Face down, breathe into belly against floor.', 2: 'Maintenance — never drop.', 3: 'Maintenance — never drop.' } },
  { name: 'Glute / Piriformis Ball Release', purpose: 'Piriformis + deep rotator myofascial release',
    phases: { 1: 'safe', 2: 'safe', 3: 'safe' },
    sets:   { 1: '2 min/side', 2: '2 min/side', 3: '2 min/side' },
    notes:  { 1: 'Daily staple. Morning and evening. Replaces stretching — no pulling through the low back.', 2: 'Daily staple.', 3: 'Daily staple.' } },
  { name: 'Hip Flexor / Psoas Foam Roll', purpose: 'Iliopsoas myofascial release',
    phases: { 1: 'safe', 2: 'safe', 3: 'safe' },
    sets:   { 1: '2 min/side', 2: '2 min/side', 3: '2 min/side' },
    notes:  { 1: 'Prone on roller at the hip flexor pocket. Do not hinge through the lumbar spine.', 2: 'Daily staple.', 3: 'Daily staple.' } },
  { name: 'Adductor Foam Roll', purpose: 'Inner thigh release — relieves pelvic floor tension',
    phases: { 1: 'safe', 2: 'safe', 3: 'safe' },
    sets:   { 1: '2 min/side', 2: '2 min/side', 3: '2 min/side' },
    notes:  { 1: 'Tight adductors pull on the pelvic floor. Release beats stretching for CPPS.', 2: 'Daily staple.', 3: 'Daily staple.' } },
  { name: 'Thoracic / Upper Back Foam Roll', purpose: 'Mid-back myofascial release',
    phases: { 1: 'safe', 2: 'safe', 3: 'safe' },
    sets:   { 1: '2 min', 2: '2 min', 3: '2 min' },
    notes:  { 1: 'Pause on each thoracic segment. Never roll the lumbar spine.', 2: 'Daily staple.', 3: 'Daily staple.' } },
  { name: 'Stretching', purpose: 'REMOVED — aggravates the lower back',
    phases: { 1: 'avoid', 2: 'avoid', 3: 'avoid' },
    sets:   { 1: '—', 2: '—', 3: '—' },
    notes:  { 1: 'Static stretching has been removed from this protocol. Use myofascial release instead.', 2: 'Same — MFR only.', 3: 'Same — MFR only.' } },
]

const RULES = [
  { number: 1, rule: 'RPE ceiling 6/10', detail: 'No grinding reps. If you can\'t control the movement with your breath, it\'s too heavy. Back off.' },
  { number: 2, rule: 'Exhale on every rep', detail: 'No breath-holding (Valsalva). Exhale on the effort phase. This protects the pelvic floor from excessive pressure.' },
  { number: 3, rule: 'Do not train through flares', detail: 'If pain is above 3/10 before training, switch to mobility or rest. Pushing through flares extends recovery.' },
  { number: 4, rule: 'Consistency beats intensity', detail: 'Showing up every day matters more than any single session. A 60% day is infinitely better than skipping.' },
  { number: 5, rule: 'Nervous system regulation is as important as physical work', detail: 'Breathing, sleep, and stress management are not optional extras — they are core treatment modalities.' },
]

export default function Protocol({ settings }) {
  const [activeTab, setActiveTab] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')

  const phase = settings.currentPhase || 1
  const filteredExercises = EXERCISES
    .map(ex => ({
      name: ex.name,
      purpose: ex.purpose,
      status: ex.phases[phase],
      sets: ex.sets[phase],
      notes: ex.notes[phase],
    }))
    .filter(ex =>
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.purpose.toLowerCase().includes(searchQuery.toLowerCase())
    )

  return (
    <div className="px-4 pt-6 space-y-4">
      <h1 className="font-heading text-2xl font-bold text-gray-100">Protocol</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-charcoal-800 rounded-xl p-1">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
              activeTab === i ? 'bg-amber text-charcoal-900' : 'text-gray-400'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Rules Card — always visible */}
      {activeTab !== 3 && (
        <div className="bg-amber/5 border border-amber/15 rounded-xl p-3">
          <p className="text-xs text-amber font-medium mb-1">The 5 Rules — Always</p>
          <div className="flex flex-wrap gap-x-4 gap-y-0.5">
            {RULES.map(r => (
              <span key={r.number} className="text-[10px] text-amber/60">#{r.number} {r.rule}</span>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 0 && (
        <div className="space-y-4">
          {PHASES.map((ph, i) => (
            <CollapsibleCard
              key={i}
              title={ph.title}
              subtitle={ph.weeks}
              defaultOpen={settings.currentPhase === i + 1}
              badge={settings.currentPhase === i + 1 ? { label: 'Current', className: 'bg-amber/15 text-amber' } : undefined}
            >
              <p className="text-sm text-gray-400">{ph.goal}</p>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Key Rules</p>
                <ul className="space-y-1">
                  {ph.rules.map((r, j) => (
                    <li key={j} className="text-xs text-gray-400 flex items-start gap-2">
                      <span className="text-amber mt-1 text-[8px]">&#9679;</span>{r}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs text-red-400/70 uppercase tracking-wider mb-1">Avoid</p>
                <ul className="space-y-1">
                  {ph.avoid.map((a, j) => (
                    <li key={j} className="text-xs text-gray-500 flex items-start gap-2">
                      <span className="text-red-400 mt-1 text-[8px]">&#9679;</span>{a}
                    </li>
                  ))}
                </ul>
              </div>
            </CollapsibleCard>
          ))}
        </div>
      )}

      {activeTab === 1 && (
        <div className="space-y-4">
          {DAILY_STRUCTURE.map((block, i) => (
            <CollapsibleCard
              key={i}
              title={block.block}
              badge={{ label: block.time }}
              defaultOpen={i === 0}
            >
              <div className="space-y-2">
                {block.items.map((item, j) => (
                  <div key={j} className="border-l-2 border-amber/20 pl-3">
                    <p className="text-sm text-gray-300">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.detail}</p>
                  </div>
                ))}
              </div>
            </CollapsibleCard>
          ))}
        </div>
      )}

      {activeTab === 2 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">Showing what's available in</span>
            <span className="text-amber bg-amber/10 px-2.5 py-1 rounded-full font-medium">Phase {phase}</span>
          </div>
          <input
            type="text"
            placeholder="Search exercises..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-charcoal-700 text-gray-200 rounded-xl px-4 py-3 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none transition-colors placeholder-gray-600"
          />
          <div className="space-y-2">
            {filteredExercises.map((ex, i) => (
              <div key={i} className="bg-charcoal-800 rounded-xl p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-200">{ex.name}</span>
                  <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    ex.status === 'safe' ? 'bg-green-500/10 text-green-400' :
                    ex.status === 'modified' ? 'bg-amber/10 text-amber' :
                    'bg-red-500/10 text-red-400'
                  }`}>
                    {ex.status}
                  </span>
                </div>
                {ex.sets !== '—' && <p className="text-xs text-amber/70">{ex.sets}</p>}
                <p className="text-xs text-gray-500 mt-1">{ex.purpose}</p>
                <p className="text-xs text-gray-400 mt-1 italic">{ex.notes}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 3 && (
        <div className="space-y-3">
          {RULES.map(r => (
            <CollapsibleCard
              key={r.number}
              title={`#${r.number} ${r.rule}`}
              defaultOpen={false}
            >
              <p className="text-xs text-gray-400 leading-relaxed">{r.detail}</p>
            </CollapsibleCard>
          ))}
        </div>
      )}

      <div className="h-4" />
    </div>
  )
}
