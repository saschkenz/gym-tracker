import React, { useState, useEffect, useMemo, Component } from 'react';

// ============================================================================
// KONSTANTEN & DATENMODELL
// ============================================================================

const STORAGE_KEY = 'gym_tracker_phase1_v6';
const APP_VERSION = '1.0 Beta';

const TRAINING_DAYS = ['Push', 'Pull', 'Beine', 'Individuell'];
const BASE_CATEGORIES = ['Push', 'Pull', 'Beine'];

const DEFAULT_TARGETS = {
  Push: 45,
  Pull: 45,
  Beine: 45,
  Individuell: 45,
};

const WEEKDAY_SHORT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const MONTH_SHORT = [
  'JAN.', 'FEB.', 'MÄR.', 'APR.', 'MAI', 'JUN.',
  'JUL.', 'AUG.', 'SEP.', 'OKT.', 'NOV.', 'DEZ.',
];
const MONTH_INITIALS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

const TROPHY_META = {
  versager: {
    key: 'versager',
    label: 'Versager Stempel',
    shortLabel: 'Versager',
    rule: 'Unter der Tages-Zielvorgabe',
    text: 'text-rose-400',
    bg: 'bg-rose-500/12',
    border: 'border-rose-500/40',
    bar: 'bg-rose-500',
    hex: '#FB7185',
  },
  bronze: {
    key: 'bronze',
    label: 'Bronze Trophäe',
    shortLabel: 'Bronze',
    rule: 'Exakte Zielvorgabe erreicht',
    text: 'text-orange-400',
    bg: 'bg-orange-500/12',
    border: 'border-orange-500/40',
    bar: 'bg-orange-400',
    hex: '#FB923C',
  },
  silber: {
    key: 'silber',
    label: 'Silber Trophäe',
    shortLabel: 'Silber',
    rule: 'Zielvorgabe + bis zu 5 % mehr',
    text: 'text-slate-200',
    bg: 'bg-slate-300/12',
    border: 'border-slate-300/40',
    bar: 'bg-slate-300',
    hex: '#CBD5E1',
  },
  gold: {
    key: 'gold',
    label: 'Goldene Trophäe',
    shortLabel: 'Gold',
    rule: 'Zielvorgabe + 6 % bis 14 % mehr',
    text: 'text-amber-300',
    bg: 'bg-amber-400/12',
    border: 'border-amber-400/40',
    bar: 'bg-amber-400',
    hex: '#FBBF24',
  },
  platin: {
    key: 'platin',
    label: 'Platin Trophäe',
    shortLabel: 'Platin',
    rule: 'Zielvorgabe + ab 15 % mehr',
    text: 'text-cyan-300',
    bg: 'bg-cyan-400/12',
    border: 'border-cyan-400/40',
    bar: 'bg-cyan-400',
    hex: '#67E8F9',
  },
};

const TROPHY_ORDER = ['platin', 'gold', 'silber', 'bronze', 'versager'];

// Standard-Übungen: Push (vollständig), Pull (offene Soll-Werte), Beine (offene Soll-Werte), Nicht zugeordnet
const OPEN_3_SETS = [
  { reps: '', weight: '' },
  { reps: '', weight: '' },
  { reps: '', weight: '' },
];

const INITIAL_EXERCISES = [
  // ==================== PUSH (11 Übungen) ====================
  {
    id: 'ex-push-butterfly',
    name: 'Butterfly',
    category: 'Push',
    type: 'standard',
    iconKey: 'butterfly',
    note: '',
    sets: [
      { reps: 10, weight: 72 },
      { reps: 10, weight: 79 },
      { reps: 8, weight: 86 },
    ],
  },
  {
    id: 'ex-push-bankdruecken',
    name: 'Bankdrücken',
    category: 'Push',
    type: 'standard',
    iconKey: 'bankdruecken',
    note: 'Das Gewicht bezieht sich auf die Summe der Gewichte beider Seiten, ohne das Gewicht der Stange',
    sets: [
      { reps: 10, weight: 25 },
      { reps: 10, weight: 25 },
      { reps: 8, weight: 25 },
    ],
  },
  {
    id: 'ex-push-schraegbank',
    name: 'Schrägbankdrücken',
    category: 'Push',
    type: 'standard',
    iconKey: 'schraegbank',
    note: 'Das Gewicht bezieht sich auf die Summe der Gewichte beider Seiten, ohne das Gewicht der Stange',
    sets: [
      { reps: 10, weight: 25 },
      { reps: 10, weight: 25 },
      { reps: 8, weight: 25 },
    ],
  },
  {
    id: 'ex-push-kh-flachbank',
    name: 'Kurzhantel-Flachbankdrücken',
    category: 'Push',
    type: 'standard',
    iconKey: 'kh_flachbank',
    note: 'Das Gewicht versteht sich pro Hantel',
    sets: [
      { reps: 10, weight: 18 },
      { reps: 10, weight: 18 },
      { reps: 8, weight: 20 },
    ],
  },
  {
    id: 'ex-push-pushback-trizeps',
    name: 'Pushback Trizeps',
    category: 'Push',
    type: 'standard',
    iconKey: 'pushback_trizeps',
    note: 'Ein Satz besteht aus 12 Wiederholungen pro Seite',
    sets: [
      { reps: 12, weight: 12 },
      { reps: 12, weight: 12 },
      { reps: 10, weight: 14 },
    ],
  },
  {
    id: 'ex-push-brustpresse',
    name: 'Brustpresse',
    category: 'Push',
    type: 'standard',
    iconKey: 'brustpresse',
    note: '',
    sets: [
      { reps: 10, weight: 43 },
      { reps: 10, weight: 43 },
      { reps: 8, weight: 48 },
    ],
  },
  {
    id: 'ex-push-schulterpresse',
    name: 'Schulterpresse',
    category: 'Push',
    type: 'standard',
    iconKey: 'schulterpresse',
    note: '',
    sets: [
      { reps: 10, weight: 27 },
      { reps: 10, weight: 27 },
      { reps: 8, weight: 27 },
    ],
  },
  {
    id: 'ex-push-trizeps-turm',
    name: 'Trizeps Turm',
    category: 'Push',
    type: 'standard',
    iconKey: 'trizeps_turm',
    note: '',
    sets: [
      { reps: 10, weight: 18 },
      { reps: 10, weight: 18 },
      { reps: 10, weight: 18 },
    ],
  },
  {
    id: 'ex-push-trizepsdruecken',
    name: 'Trizepsdrücken',
    category: 'Push',
    type: 'standard',
    iconKey: 'trizepsdruecken',
    note: '',
    sets: [
      { reps: 10, weight: 63 },
      { reps: 10, weight: 63 },
      { reps: 8, weight: 63 },
    ],
  },
  {
    id: 'ex-push-iso-chest',
    name: 'Iso-Lateral Chest Press',
    category: 'Push',
    type: 'standard',
    iconKey: 'iso_chest',
    note: 'Das Gewicht bezieht sich auf die Summe der Gewichte beider Seiten',
    sets: [
      { reps: 10, weight: 50 },
      { reps: 8, weight: 50 },
      { reps: 6, weight: 50 },
    ],
  },
  {
    id: 'ex-push-bauch',
    name: 'Bauch Maschine',
    category: 'Push',
    type: 'combo',
    iconKey: 'bauch_maschine',
    note: 'Ein Kombi-Satz umfasst Gerade, Seitlich links und Seitlich rechts',
    comboSets: [
      {
        subRows: [
          { label: 'Gerade', reps: 15, weight: 59 },
          { label: 'Seitlich links', reps: 10, weight: 50 },
          { label: 'Seitlich rechts', reps: 10, weight: 50 },
        ],
      },
      {
        subRows: [
          { label: 'Gerade', reps: 15, weight: 63 },
          { label: 'Seitlich links', reps: 10, weight: 50 },
          { label: 'Seitlich rechts', reps: 10, weight: 50 },
        ],
      },
    ],
  },

  // ==================== PULL (11 Übungen) ====================
  { id: 'ex-pull-latzug-breit', name: 'Latzug breit', category: 'Pull', type: 'standard', iconKey: 'latzug_breit', note: '', sets: OPEN_3_SETS },
  { id: 'ex-pull-latzug-eng', name: 'Latzug eng', category: 'Pull', type: 'standard', iconKey: 'latzug_eng', note: '', sets: OPEN_3_SETS },
  { id: 'ex-pull-butterfly-reverse', name: 'Butterfly reverse', category: 'Pull', type: 'standard', iconKey: 'butterfly_reverse', note: '', sets: OPEN_3_SETS },
  { id: 'ex-pull-lh-curls', name: 'Langhantel Curls', category: 'Pull', type: 'standard', iconKey: 'lh_curls', note: '', sets: OPEN_3_SETS },
  { id: 'ex-pull-rueckenstrecken', name: 'Rückenstrecken', category: 'Pull', type: 'standard', iconKey: 'rueckenstrecken', note: '', sets: OPEN_3_SETS },
  { id: 'ex-pull-hammer-curls', name: 'Hammer Curls', category: 'Pull', type: 'standard', iconKey: 'hammer_curls', note: '', sets: OPEN_3_SETS },
  { id: 'ex-pull-kh-curls', name: 'Kurzhantel Curls', category: 'Pull', type: 'standard', iconKey: 'kh_curls', note: '', sets: OPEN_3_SETS },
  { id: 'ex-pull-iso-back', name: 'Iso Lateral back', category: 'Pull', type: 'standard', iconKey: 'iso_back', note: '', sets: OPEN_3_SETS },
  { id: 'ex-pull-iso-low-row', name: 'Iso Lateral low row', category: 'Pull', type: 'standard', iconKey: 'iso_low_row', note: '', sets: OPEN_3_SETS },
  { id: 'ex-pull-klimmzuege', name: 'Klimmzüge', category: 'Pull', type: 'standard', iconKey: 'klimmzuege', note: '', sets: OPEN_3_SETS },
  { id: 'ex-pull-rueckenstrecker', name: 'Rückenstrecker', category: 'Pull', type: 'standard', iconKey: 'rueckenstrecker', note: '', sets: OPEN_3_SETS },

  // ==================== BEINE (5 Übungen) ====================
  { id: 'ex-beine-beinpresse', name: 'Beinpresse', category: 'Beine', type: 'standard', iconKey: 'beinpresse', note: '', sets: OPEN_3_SETS },
  { id: 'ex-beine-beinbeuger', name: 'Beinbeuger', category: 'Beine', type: 'standard', iconKey: 'beinbeuger', note: '', sets: OPEN_3_SETS },
  { id: 'ex-beine-beinstrecker', name: 'Beinstrecker', category: 'Beine', type: 'standard', iconKey: 'beinstrecker', note: '', sets: OPEN_3_SETS },
  { id: 'ex-beine-wadenstrecker', name: 'Wadenstrecker', category: 'Beine', type: 'standard', iconKey: 'wadenstrecker', note: '', sets: OPEN_3_SETS },
  { id: 'ex-beine-rotary-torso', name: 'Rotary Torso', category: 'Beine', type: 'standard', iconKey: 'rotary_torso', note: '', sets: OPEN_3_SETS },

  // ==================== NICHT ZUGEORDNET (2 Beispielübungen) ====================
  {
    id: 'ex-uncat-laufband',
    name: 'Laufband',
    category: 'Nicht zugeordnet',
    type: 'time',
    iconKey: 'laufband',
    note: 'Grün ab Erreichen der Minimalzeit',
    targetMinutes: 15,
  },
  {
    id: 'ex-uncat-seitheben',
    name: 'Seitheben Kurzhantel',
    category: 'Nicht zugeordnet',
    type: 'standard',
    iconKey: 'seitheben',
    note: 'Gewicht pro Hantel',
    sets: [
      { reps: 12, weight: 8 },
      { reps: 12, weight: 8 },
      { reps: 10, weight: 10 },
    ],
  },
];

// ============================================================================
// HILFSFUNKTIONEN (DATUM, BEWERTUNG, TROPHÄEN, NORMALISIERUNG)
// ============================================================================

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatHeaderDate(date) {
  const wd = WEEKDAY_SHORT[date.getDay()];
  return `${wd}, ${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}.${String(
    date.getFullYear()
  ).slice(-2)}`;
}

function formatNumericDate(date) {
  return `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}.${String(
    date.getFullYear()
  ).slice(-2)}`;
}

function formatISODate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function isoToNumericDate(iso) {
  if (!iso || typeof iso !== 'string') return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}.${parts[1]}.${parts[0].slice(-2)}`;
}

function formatWeightKg(val) {
  const num = Number(val);
  if (Number.isNaN(num)) return '–';
  return num.toFixed(1).replace('.', ',');
}

function formatTimeHHMM(date) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function formatDurationHHMM(startMs, endMs) {
  const diffMins = Math.max(1, Math.round((endMs - startMs) / 60000));
  const h = Math.floor(diffMins / 60);
  const m = diffMins % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

function parseNum(val) {
  if (val === '' || val === null || val === undefined) return NaN;
  const cleaned = String(val).replace(',', '.').trim();
  if (!cleaned) return NaN;
  return Number(cleaned);
}

function getExerciseCategories(ex) {
  if (!ex || typeof ex !== 'object') return [];
  if (Array.isArray(ex.categories)) {
    return Array.from(
      new Set(ex.categories.filter((c) => BASE_CATEGORIES.includes(c)))
    );
  }
  if (ex.category && BASE_CATEGORIES.includes(ex.category)) {
    return [ex.category];
  }
  return [];
}

function getCategoryBadges(ex) {
  const cats = getExerciseCategories(ex);
  return cats.length > 0 ? cats : ['Nicht zugeordnet'];
}

function isExerciseInCategory(ex, cat) {
  if (cat === 'Alle' || cat === 'Individuell') return true;
  const cats = getExerciseCategories(ex);
  if (cat === 'Nicht zugeordnet') return cats.length === 0;
  return cats.includes(cat);
}

function normalizeExercise(ex) {
  if (!ex || typeof ex !== 'object') return null;
  const cats = getExerciseCategories(ex);
  return {
    ...ex,
    categories: cats,
    category: cats.length > 0 ? cats[0] : 'Nicht zugeordnet',
  };
}

/**
 * Bewertet einen einzelnen Satz gegen den Soll-Wert (1–3 Hanteln):
 * - Mind. ein Wert > Soll und keiner < Soll => 3
 * - Exakt gleich ODER Ausgleich (einer höher, einer niedriger) => 2
 * - Mind. ein Wert < Soll und keiner > Soll => 1
 * - Offener Soll-Wert => 2
 */
function scoreStandardSet(actualReps, actualWeight, targetReps, targetWeight) {
  const tR = parseNum(targetReps);
  const tW = parseNum(targetWeight);
  const aR = parseNum(actualReps);
  const aW = parseNum(actualWeight);

  if (Number.isNaN(tR) && Number.isNaN(tW)) return 2;
  const effTR = Number.isNaN(tR) ? 0 : tR;
  const effTW = Number.isNaN(tW) ? 0 : tW;
  const effAR = Number.isNaN(aR) ? 0 : aR;
  const effAW = Number.isNaN(aW) ? 0 : aW;

  const rDiff = effAR - effTR;
  const wDiff = effAW - effTW;

  if (rDiff === 0 && wDiff === 0) return 2;
  if ((rDiff > 0 && wDiff < 0) || (rDiff < 0 && wDiff > 0)) return 2;
  if (rDiff >= 0 && wDiff >= 0 && (rDiff > 0 || wDiff > 0)) return 3;
  return 1;
}

function scoreComboSet(subRows) {
  if (!Array.isArray(subRows) || subRows.length === 0) return 2;
  let hasHigher = false;
  let hasLower = false;
  for (const row of subRows) {
    const s = scoreStandardSet(row.reps, row.weight, row.targetReps, row.targetWeight);
    if (s === 3) hasHigher = true;
    if (s === 1) hasLower = true;
  }
  if (hasHigher && !hasLower) return 3;
  if (hasLower && !hasHigher) return 1;
  return 2;
}

function scoreTimeExercise(actualMinutes, targetMinutes) {
  const aM = parseNum(actualMinutes);
  const tM = parseNum(targetMinutes);
  if (Number.isNaN(aM) || aM <= 0) return 0;
  if (Number.isNaN(tM) || tM <= 0) return 2;
  if (aM < tM) return 1;
  if (aM === tM) return 2;
  return 3;
}

function calculateTrophy(achieved, target) {
  const t = Math.max(1, Number(target) || 45);
  const a = Math.max(0, Number(achieved) || 0);
  if (a < t) return TROPHY_META.versager;
  if (a === t) return TROPHY_META.bronze;
  const pct = ((a - t) / t) * 100;
  if (pct <= 5) return TROPHY_META.silber;
  if (pct < 15) return TROPHY_META.gold;
  return TROPHY_META.platin;
}

function createWorkoutEntryFromExercise(ex) {
  if (ex.type === 'time') {
    return {
      type: 'time',
      targetMinutes: ex.targetMinutes ?? 15,
      minutes: ex.targetMinutes ?? 15,
      completed: false,
      dumbbells: 0,
    };
  }
  if (ex.type === 'combo') {
    const src = ex.comboSets?.length
      ? ex.comboSets
      : [
          {
            subRows: [
              { label: 'Gerade', reps: 15, weight: 50 },
              { label: 'Seitlich links', reps: 10, weight: 40 },
              { label: 'Seitlich rechts', reps: 10, weight: 40 },
            ],
          },
        ];
    return {
      type: 'combo',
      standardCount: src.length,
      comboSets: src.map((cs) => ({
        completed: false,
        dumbbells: 0,
        subRows: cs.subRows.map((sr) => ({
          label: sr.label,
          reps: sr.reps,
          weight: sr.weight,
          targetReps: sr.reps,
          targetWeight: sr.weight,
        })),
      })),
    };
  }
  const srcSets = ex.sets?.length ? ex.sets : OPEN_3_SETS;
  return {
    type: 'standard',
    standardCount: srcSets.length,
    sets: srcSets.map((s) => ({
      reps: s.reps,
      weight: s.weight,
      targetReps: s.reps,
      targetWeight: s.weight,
      completed: false,
      dumbbells: 0,
    })),
  };
}

function getExerciseProgress(entry, ex) {
  if (!entry) {
    return { status: 'idle', dumbbells: 0, doneCount: 0, requiredCount: 3, minutesLogged: 0 };
  }
  if (entry.type === 'time') {
    const targetM = entry.targetMinutes ?? ex?.targetMinutes ?? 15;
    const mins = parseNum(entry.minutes);
    if (!entry.completed || Number.isNaN(mins) || mins <= 0) {
      return { status: 'idle', dumbbells: 0, doneCount: 0, requiredCount: 1, minutesLogged: 0 };
    }
    const status = mins >= targetM ? 'completed' : 'in_progress';
    return {
      status,
      dumbbells: entry.dumbbells || scoreTimeExercise(mins, targetM),
      doneCount: status === 'completed' ? 1 : 0,
      requiredCount: 1,
      minutesLogged: mins,
    };
  }
  if (entry.type === 'combo') {
    const list = entry.comboSets || [];
    const req = entry.standardCount || ex?.comboSets?.length || 2;
    const done = list.filter((s) => s.completed).length;
    const dbs = list.reduce((sum, s) => sum + (s.completed ? s.dumbbells || 0 : 0), 0);
    const status = done === 0 ? 'idle' : done >= req ? 'completed' : 'in_progress';
    return { status, dumbbells: dbs, doneCount: done, requiredCount: req, minutesLogged: 0 };
  }
  const list = entry.sets || [];
  const req = entry.standardCount || ex?.sets?.length || 3;
  const done = list.filter((s) => s.completed).length;
  const dbs = list.reduce((sum, s) => sum + (s.completed ? s.dumbbells || 0 : 0), 0);
  const status = done === 0 ? 'idle' : done >= req ? 'completed' : 'in_progress';
  return { status, dumbbells: dbs, doneCount: done, requiredCount: req, minutesLogged: 0 };
}

// ============================================================================
// ERROR BOUNDARY (SCHUTZ GEGEN ABSTÜRZE)
// ============================================================================

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unbekannter Fehler' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0F14] text-white flex items-center justify-center p-6">
          <div className="max-w-sm w-full bg-[#131922] border border-rose-500/40 rounded-2xl p-5 space-y-3 text-center">
            <h2 className="text-base font-extrabold text-rose-400">Anzeigefehler abgefangen</h2>
            <p className="text-xs text-slate-300">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem(STORAGE_KEY);
                } catch {}
                window.location.reload();
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-[#05140E] text-xs font-bold"
            >
              App sauber neu laden
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// UI-KOMPONENTEN: HANTEL-ICON, TROPHÄEN-ICON, GERÄTE-ICONS & ANIMATIONEN
// ============================================================================

function DumbbellScoreIcon({ active = true, trophyKey = 'gold', className = 'w-4 h-4' }) {
  const colorClass = active
    ? (TROPHY_META[trophyKey] || TROPHY_META.gold).text
    : 'text-slate-600/70';

  return (
    <svg
      className={`${className} ${colorClass} shrink-0`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? '2.2' : '1.7'}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect
        x="2.5"
        y="8.5"
        width="2.5"
        height="7"
        rx="0.8"
        fill={active ? 'currentColor' : 'none'}
      />
      <rect
        x="5.5"
        y="6.5"
        width="2.5"
        height="11"
        rx="0.8"
        fill={active ? 'currentColor' : 'none'}
      />
      <line x1="8" y1="12" x2="16" y2="12" strokeWidth={active ? '2.6' : '1.9'} />
      <rect
        x="16"
        y="6.5"
        width="2.5"
        height="11"
        rx="0.8"
        fill={active ? 'currentColor' : 'none'}
      />
      <rect
        x="19"
        y="8.5"
        width="2.5"
        height="7"
        rx="0.8"
        fill={active ? 'currentColor' : 'none'}
      />
    </svg>
  );
}

function TrophyBadgeIcon({ trophyKey = 'gold', className = 'w-8 h-8' }) {
  const meta = TROPHY_META[trophyKey] || TROPHY_META.versager;
  if (trophyKey === 'versager') {
    return (
      <svg className={`${className} text-rose-400 shrink-0`} viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="3" strokeDasharray="5 3" />
        <circle cx="32" cy="32" r="22" stroke="currentColor" strokeWidth="1.5" />
        <text
          x="32"
          y="35"
          textAnchor="middle"
          fill="currentColor"
          fontSize="8.5"
          fontWeight="900"
          letterSpacing="0.8"
          transform="rotate(-12 32 32)"
        >
          VERSAGER
        </text>
      </svg>
    );
  }
  return (
    <svg
      className={`${className} ${meta.text} shrink-0`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" fill="currentColor" fillOpacity="0.18" />
    </svg>
  );
}

/**
 * Einheitliche minimalistische Geräte-SVGs für alle Push-, Pull- & Beine-Übungen
 */
function ExerciseIcon({ iconKey, className = 'w-7 h-7' }) {
  const p = {
    className,
    viewBox: '0 0 36 36',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (iconKey) {
    case 'butterfly':
      return (
        <svg {...p}>
          <path d="M10 6h16M14 6v4M22 6v4" />
          <path d="M14 10L6 15v8M22 10l8 5v8" />
          <path d="M6 20v5M30 20v5" strokeWidth="2.4" />
          <rect x="14" y="18" width="8" height="10" rx="1.5" />
          <path d="M11 30h14" />
        </svg>
      );
    case 'bankdruecken':
      return (
        <svg {...p}>
          <path d="M5 12h26M7 8v8M29 8v8" />
          <path d="M10 22h16M12 22v7M24 22v7" />
          <circle cx="13" cy="18.5" r="2" />
          <path d="M15 20h9M17 20l1-8" />
        </svg>
      );
    case 'schraegbank':
      return (
        <svg {...p}>
          <path d="M7 9h20M9 6v6M25 6v6" />
          <path d="M10 26l8-11h6" />
          <path d="M12 26v4M24 23v7" />
          <circle cx="15" cy="14" r="2" />
          <path d="M17 17l2-8" />
        </svg>
      );
    case 'kh_flachbank':
      return (
        <svg {...p}>
          <path d="M8 23h20M11 23v6M25 23v6" />
          <circle cx="13" cy="19.5" r="2" />
          <path d="M15 21h9M18 21v-8" />
          <path d="M14 11h8M15 9v4M21 9v4" />
        </svg>
      );
    case 'pushback_trizeps':
      return (
        <svg {...p}>
          <path d="M6 26h24M9 26v4M27 26v4" />
          <circle cx="12" cy="13" r="2" />
          <path d="M13 15l8 2M12 17l-2 9M21 17l-2 9M21 17l6 3" />
          <path d="M17 16l8-1M25 13v4" strokeWidth="2.2" />
        </svg>
      );
    case 'brustpresse':
      return (
        <svg {...p}>
          <path d="M9 7v23M9 28h18" />
          <rect x="6" y="12" width="4" height="12" rx="1" />
          <path d="M13 14v10M13 22h8" />
          <path d="M16 16h11M27 13v6" strokeWidth="2.1" />
        </svg>
      );
    case 'schulterpresse':
      return (
        <svg {...p}>
          <path d="M11 29h14M18 17v12M13 24h10" />
          <path d="M9 14l4-7M27 14l-4-7M7 14h5M24 14h5" />
          <circle cx="18" cy="13" r="2.2" />
        </svg>
      );
    case 'trizeps_turm':
      return (
        <svg {...p}>
          <path d="M10 6v24M10 6h14M20 6v10" />
          <path d="M16 16h8M18 16l-2 7M22 16l2 7" />
          <rect x="7" y="13" width="5" height="12" rx="1" />
        </svg>
      );
    case 'trizepsdruecken':
      return (
        <svg {...p}>
          <rect x="6" y="8" width="7" height="19" rx="1.5" />
          <path d="M15 11v13M15 22h9M20 22v7" />
          <path d="M18 15l7 5M24 18l2 3" strokeWidth="2.2" />
        </svg>
      );
    case 'iso_chest':
      return (
        <svg {...p}>
          <path d="M10 7v23M26 7v23M8 30h20" />
          <path d="M10 10l6 9M26 10l-6 9" />
          <circle cx="12" cy="14" r="3" />
          <circle cx="24" cy="14" r="3" />
          <path d="M15 23h6" />
        </svg>
      );
    case 'bauch_maschine':
      return (
        <svg {...p}>
          <path d="M10 29h16M13 29l4-10h7" />
          <circle cx="10" cy="18" r="3.5" />
          <path d="M17 19l-2-8h5" />
          <circle cx="26" cy="25" r="2.2" />
        </svg>
      );
    case 'latzug_breit':
      return (
        <svg {...p}>
          <path d="M18 5v6M6 11h24M7 11l-1 3M29 11l1 3" />
          <circle cx="18" cy="16" r="2.2" />
          <path d="M18 19v9M13 28h10" />
        </svg>
      );
    case 'latzug_eng':
      return (
        <svg {...p}>
          <path d="M18 5v7M14 12h8M14 12v4M22 12v4" />
          <circle cx="18" cy="18" r="2.2" />
          <path d="M18 20v8M13 28h10" />
        </svg>
      );
    case 'butterfly_reverse':
      return (
        <svg {...p}>
          <path d="M11 6h14M15 6v5M21 6v5" />
          <path d="M15 11L7 17M21 11l8 6" />
          <path d="M6 17l3-2M30 17l-3-2" />
          <rect x="15" y="19" width="6" height="10" rx="1.5" />
        </svg>
      );
    case 'lh_curls':
      return (
        <svg {...p}>
          <circle cx="18" cy="9" r="2.5" />
          <path d="M18 12v10M18 22l-3 7M18 22l3 7" />
          <path d="M8 19h20M9 16v6M27 16v6" strokeWidth="2.1" />
        </svg>
      );
    case 'rueckenstrecken':
      return (
        <svg {...p}>
          <path d="M8 29h20M11 29l11-12M23 29l-4-8" />
          <circle cx="25" cy="11" r="2.2" />
          <path d="M14 23l9-9" strokeWidth="2.2" />
        </svg>
      );
    case 'hammer_curls':
    case 'kh_curls':
      return (
        <svg {...p}>
          <circle cx="18" cy="9" r="2.4" />
          <path d="M18 12v10M18 22l-3 7M18 22l3 7" />
          <path d="M14 14l-3 5h3M22 14l3 5h-3" />
          <path d="M10 17v4M26 17v4" strokeWidth="2.4" />
        </svg>
      );
    case 'iso_back':
    case 'iso_low_row':
      return (
        <svg {...p}>
          <path d="M8 29h20M10 8v21M26 8v21" />
          <circle cx="12" cy="20" r="3" />
          <circle cx="24" cy="20" r="3" />
          <path d="M12 17l4-5M24 17l-4-5M15 24h6" />
        </svg>
      );
    case 'klimmzuege':
      return (
        <svg {...p}>
          <path d="M6 7h24M8 7v23M28 7v23" />
          <circle cx="18" cy="12" r="2.3" />
          <path d="M12 7l3 7h6l3-7M18 15v9M16 24l-1 5M20 24l1 5" />
        </svg>
      );
    case 'rueckenstrecker':
      return (
        <svg {...p}>
          <rect x="6" y="9" width="6" height="19" rx="1.5" />
          <path d="M14 23h10M16 23v6M24 23v6" />
          <path d="M14 14l4 9M12 14h5" strokeWidth="2.1" />
        </svg>
      );
    case 'beinpresse':
      return (
        <svg {...p}>
          <path d="M7 29h22M9 29l17-19M26 10l4 4" />
          <path d="M10 23l5 5M15 22l8-6" strokeWidth="2.2" />
          <circle cx="10" cy="19" r="2.2" />
        </svg>
      );
    case 'beinbeuger':
      return (
        <svg {...p}>
          <path d="M8 29h20M11 10v13h11M11 23v6" />
          <path d="M22 23l-3 5" strokeWidth="2.4" />
          <circle cx="19" cy="27" r="2" />
        </svg>
      );
    case 'beinstrecker':
      return (
        <svg {...p}>
          <path d="M8 29h20M11 10v13h10M11 23v6" />
          <path d="M21 23l7-4" strokeWidth="2.4" />
          <circle cx="28" cy="19" r="2" />
        </svg>
      );
    case 'wadenstrecker':
      return (
        <svg {...p}>
          <path d="M9 29h18M12 26h12" />
          <circle cx="18" cy="9" r="2.3" />
          <path d="M14 12h8M18 12v8M16 20v6M20 20v6" />
        </svg>
      );
    case 'rotary_torso':
      return (
        <svg {...p}>
          <path d="M12 29h12M18 17v12M13 24h10" />
          <circle cx="18" cy="10" r="2.4" />
          <path d="M10 15c2.5-2 13.5-2 16 0" />
          <path d="M10 15l2-2M26 15l-2-2" />
        </svg>
      );
    case 'laufband':
      return (
        <svg {...p}>
          <path d="M6 27l20-4M26 23l3-13h-4" />
          <circle cx="16" cy="11" r="2.3" />
          <path d="M16 14l-2 5 4 3M16 14l3 2M14 19l-4 3" />
        </svg>
      );
    case 'seitheben':
      return (
        <svg {...p}>
          <circle cx="18" cy="9" r="2.4" />
          <path d="M18 12v11M18 23l-3 6M18 23l3 6" />
          <path d="M7 15l11-1 11 1" />
          <path d="M6 13v4M30 13v4" strokeWidth="2.3" />
        </svg>
      );
    default:
      return (
        <svg {...p}>
          <path d="M9 18h18M11 13v10M25 13v10M7 15v6M29 15v6" />
        </svg>
      );
  }
}

/**
 * Einheitliche Vektor-Ausführungs-Animationen für alle Übungen (einklappbar)
 */
function ExerciseAnimation({ iconKey, paused }) {
  const animState = paused ? 'paused' : 'running';

  const renderScene = () => {
    switch (iconKey) {
      case 'butterfly':
        return (
          <g>
            {/* Rahmen & Gewichtsturm */}
            <rect x="70" y="34" width="22" height="72" rx="3" stroke="#334155" strokeWidth="2" />
            <rect
              x="73"
              y="72"
              width="16"
              height="28"
              rx="2"
              fill="#1E293B"
              stroke="#475569"
              strokeWidth="1.5"
              style={{ animation: 'gymLiftBlock 2.6s ease-in-out infinite', animationPlayState: animState }}
            />
            <path d="M88 30h64M104 30v12M136 30v12" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
            {/* Sitz & Figur frontal */}
            <rect x="112" y="56" width="16" height="32" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
            <rect x="108" y="88" width="24" height="6" rx="2" fill="#334155" />
            <circle cx="120" cy="46" r="7" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M107 58c4-3 22-3 26 0l-3 28h-20z" fill="#1E293B" stroke="#E2E8F0" strokeWidth="1.8" />
            {/* Brust-Highlight */}
            <path
              d="M111 63c3-2 7-1 9 2 2-3 6-4 9-2 1 5-3 9-9 9s-10-4-9-9z"
              fill="#F59E0B"
              style={{ animation: 'gymMuscleGlow 2.6s ease-in-out infinite', animationPlayState: animState }}
            />
            {/* Beine */}
            <path d="M111 88l-8 22M129 88l8 22" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
            {/* Linker & rechter Schwenkarm */}
            <g style={{ transformOrigin: '104px 42px', animation: 'gymFlyLeft 2.6s ease-in-out infinite', animationPlayState: animState }}>
              <path d="M104 42L66 58v20" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="66" y1="68" x2="66" y2="82" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
              <path d="M109 62L68 74" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
            </g>
            <g style={{ transformOrigin: '136px 42px', animation: 'gymFlyRight 2.6s ease-in-out infinite', animationPlayState: animState }}>
              <path d="M136 42l38 16v20" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="174" y1="68" x2="174" y2="82" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
              <path d="M131 62l41 12" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        );

      case 'bankdruecken':
      case 'kh_flachbank': {
        const isDB = iconKey === 'kh_flachbank';
        return (
          <g>
            {/* Flachbank */}
            <rect x="64" y="84" width="112" height="7" rx="3" fill="#334155" stroke="#475569" strokeWidth="1.5" />
            <path d="M78 91v20M162 91v20" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
            {/* Liegende Figur flach */}
            <circle cx="80" cy="76" r="7" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M88 79h48" stroke="#E2E8F0" strokeWidth="7" strokeLinecap="round" />
            <path
              d="M96 74h22v7H96z"
              fill="#F59E0B"
              style={{ animation: 'gymMuscleGlow 2.4s ease-in-out infinite', animationPlayState: animState }}
            />
            <path d="M136 80l18 4 6 24" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {/* Drückbewegung vertikal nach oben */}
            <g style={{ animation: 'gymPressUp 2.4s ease-in-out infinite', animationPlayState: animState }}>
              <path d="M106 76v-26" stroke="#E2E8F0" strokeWidth="4.5" strokeLinecap="round" />
              {isDB ? (
                <>
                  <rect x="96" y="42" width="20" height="8" rx="2" fill="#10B981" />
                  <rect x="93" y="40" width="4" height="12" rx="1" fill="#34D399" />
                  <rect x="115" y="40" width="4" height="12" rx="1" fill="#34D399" />
                </>
              ) : (
                <>
                  <line x1="78" y1="46" x2="134" y2="46" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
                  <rect x="82" y="34" width="7" height="24" rx="2" fill="#10B981" />
                  <rect x="123" y="34" width="7" height="24" rx="2" fill="#10B981" />
                </>
              )}
            </g>
          </g>
        );
      }

      case 'schraegbank':
        return (
          <g>
            {/* 45° Schrägbank */}
            <path d="M74 96h94" stroke="#334155" strokeWidth="2" />
            <path d="M84 58l42 30h34" stroke="#475569" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M96 70v26M150 88v20" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
            {/* Figur 45° angewinkelt */}
            <circle cx="94" cy="52" r="7" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M100 58l28 22" stroke="#E2E8F0" strokeWidth="7" strokeLinecap="round" />
            <circle
              cx="110"
              cy="64"
              r="5"
              fill="#F59E0B"
              style={{ animation: 'gymMuscleGlow 2.4s ease-in-out infinite', animationPlayState: animState }}
            />
            <path d="M128 80h24l8 26" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {/* Drückbewegung */}
            <g style={{ animation: 'gymPressUp 2.4s ease-in-out infinite', animationPlayState: animState }}>
              <path d="M110 64l4-24" stroke="#E2E8F0" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="88" y1="38" x2="140" y2="38" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
              <rect x="92" y="27" width="7" height="22" rx="2" fill="#10B981" />
              <rect x="129" y="27" width="7" height="22" rx="2" fill="#10B981" />
            </g>
          </g>
        );

      case 'pushback_trizeps':
        return (
          <g>
            {/* Flachbank */}
            <rect x="66" y="84" width="108" height="7" rx="3" fill="#334155" stroke="#475569" strokeWidth="1.5" />
            <path d="M78 91v18M162 91v18" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
            {/* Kniende Figur stabil */}
            <circle cx="92" cy="48" r="7" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M98 54l44 6" stroke="#E2E8F0" strokeWidth="6.5" strokeLinecap="round" />
            {/* Stützarm & ruhige Beine */}
            <path d="M100 56l-10 28" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
            <path d="M142 60l-6 24h24" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M142 60l-12 46" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
            {/* Oberarm fest am Körper, Trizeps-Highlight */}
            <path d="M104 56l16 10" stroke="#E2E8F0" strokeWidth="4.5" strokeLinecap="round" />
            <circle
              cx="114"
              cy="61"
              r="4.5"
              fill="#F59E0B"
              style={{ animation: 'gymMuscleGlow 2.2s ease-in-out infinite', animationPlayState: animState }}
            />
            {/* Nur der Unterarm streckt die Hantel nach hinten */}
            <g style={{ transformOrigin: '120px 66px', animation: 'gymKickbackArm 2.2s ease-in-out infinite', animationPlayState: animState }}>
              <path d="M120 66l24-4" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
              <rect x="142" y="56" width="12" height="10" rx="2" fill="#10B981" />
            </g>
          </g>
        );

      case 'brustpresse':
        return (
          <g>
            {/* Sitzmaschine Seitenprofil */}
            <rect x="64" y="34" width="18" height="72" rx="3" fill="#1E293B" stroke="#475569" strokeWidth="2" />
            <rect x="86" y="46" width="8" height="36" rx="2" fill="#334155" />
            <rect x="86" y="82" width="28" height="6" rx="2" fill="#334155" />
            {/* Figur sitzend */}
            <circle cx="102" cy="44" r="7" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M101 52v30h22l4 24" stroke="#E2E8F0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <circle
              cx="108"
              cy="62"
              r="5"
              fill="#F59E0B"
              style={{ animation: 'gymMuscleGlow 2.4s ease-in-out infinite', animationPlayState: animState }}
            />
            {/* Gerade nach vorne drücken */}
            <g style={{ animation: 'gymPushForward 2.4s ease-in-out infinite', animationPlayState: animState }}>
              <path d="M104 60h38" stroke="#E2E8F0" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M142 46v28" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        );

      case 'latzug_breit':
      case 'latzug_eng':
      case 'klimmzuege': {
        const wide = iconKey !== 'latzug_eng';
        return (
          <g>
            <path d="M76 24h88M80 24v84M160 24v84" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="120" cy="56" r="7" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M108 66h24l-4 28h-16z" fill="#1E293B" stroke="#E2E8F0" strokeWidth="1.8" />
            <path
              d="M110 70l10 14 10-14z"
              fill="#F59E0B"
              style={{ animation: 'gymMuscleGlow 2.4s ease-in-out infinite', animationPlayState: animState }}
            />
            <g style={{ animation: 'gymPullDown 2.4s ease-in-out infinite', animationPlayState: animState }}>
              <line x1="120" y1="24" x2="120" y2="38" stroke="#64748B" strokeWidth="2" />
              <line x1={wide ? 86 : 106} y1="38" x2={wide ? 154 : 134} y2="38" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
              <path d={`M109 66L${wide ? 92 : 110} 38M131 66L${wide ? 148 : 130} 38`} stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        );
      }

      case 'beinpresse':
      case 'beinstrecker':
      case 'beinbeuger':
      case 'wadenstrecker':
        return (
          <g>
            <path d="M68 102h104" stroke="#334155" strokeWidth="2" />
            <rect x="82" y="54" width="12" height="34" rx="3" fill="#334155" />
            <rect x="82" y="84" width="32" height="6" rx="2" fill="#334155" />
            <circle cx="102" cy="48" r="7" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M100 56v28" stroke="#E2E8F0" strokeWidth="6" strokeLinecap="round" />
            <g style={{ animation: 'gymPushForward 2.4s ease-in-out infinite', animationPlayState: animState }}>
              <path d="M102 84l32-12 20-8" stroke="#E2E8F0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="150" y="48" width="8" height="32" rx="2" fill="#10B981" />
            </g>
            <circle
              cx="120"
              cy="76"
              r="5"
              fill="#F59E0B"
              style={{ animation: 'gymMuscleGlow 2.4s ease-in-out infinite', animationPlayState: animState }}
            />
          </g>
        );

      default:
        return (
          <g>
            <line x1="70" y1="106" x2="170" y2="106" stroke="#334155" strokeWidth="2" />
            <circle cx="120" cy="40" r="7.5" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M108 52h24l-4 30h-16z" fill="#1E293B" stroke="#E2E8F0" strokeWidth="1.8" />
            <path d="M114 82l-4 24M126 82l4 24" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
            <circle
              cx="120"
              cy="64"
              r="5.5"
              fill="#F59E0B"
              style={{ animation: 'gymMuscleGlow 2.4s ease-in-out infinite', animationPlayState: animState }}
            />
            <g style={{ animation: 'gymPressUp 2.4s ease-in-out infinite', animationPlayState: animState }}>
              <path d="M108 56l-14 14M132 56l14 14" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
              <rect x="86" y="65" width="12" height="8" rx="2" fill="#10B981" />
              <rect x="142" y="65" width="12" height="8" rx="2" fill="#10B981" />
            </g>
          </g>
        );
    }
  };

  return (
    <div className="relative rounded-xl bg-[#0B0F14] border border-[#1E2733] overflow-hidden">
      <svg viewBox="0 0 240 120" className="w-full h-36">
        <defs>
          <pattern id="animGrid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#16202C" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="240" height="120" fill="url(#animGrid)" />
        {renderScene()}
      </svg>
      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-[#131922]/90 border border-[#253142] text-[10px] font-bold text-emerald-300">
        {paused ? 'Pausiert' : 'Ausführung'}
      </span>
    </div>
  );
}

// ============================================================================
// MODALS & FORMULARE
// ============================================================================

function ModalWrapper({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
      <div className="w-full max-w-md bg-[#131922] border border-[#253142] rounded-2xl p-4 shadow-2xl space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1E2733]">
          <h3 className="text-sm font-extrabold text-white truncate">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-[#0B0F14] border border-[#253142] text-slate-400 hover:text-white text-xs font-bold flex items-center justify-center shrink-0"
            aria-label="Schließen"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ExerciseFormModal({
  title,
  initialExercise,
  forcedUncategorized = false,
  onCancel,
  onSave,
}) {
  const [name, setName] = useState(initialExercise?.name || '');
  const [categories, setCategories] = useState(() => {
    if (forcedUncategorized) return [];
    if (initialExercise) return getExerciseCategories(initialExercise);
    return ['Push'];
  });
  const [type, setType] = useState(initialExercise?.type || 'standard');
  const [note, setNote] = useState(initialExercise?.note || '');
  const [targetMinutes, setTargetMinutes] = useState(initialExercise?.targetMinutes ?? 15);
  const [sets, setSets] = useState(
    initialExercise?.sets?.length
      ? initialExercise.sets.map((s) => ({ ...s }))
      : [
          { reps: 10, weight: 20 },
          { reps: 10, weight: 20 },
          { reps: 8, weight: 25 },
        ]
  );
  const [comboSets, setComboSets] = useState(
    initialExercise?.comboSets?.length
      ? initialExercise.comboSets.map((cs) => ({
          subRows: cs.subRows.map((sr) => ({ ...sr })),
        }))
      : [
          {
            subRows: [
              { label: 'Gerade', reps: 15, weight: 50 },
              { label: 'Seitlich links', reps: 10, weight: 40 },
              { label: 'Seitlich rechts', reps: 10, weight: 40 },
            ],
          },
          {
            subRows: [
              { label: 'Gerade', reps: 15, weight: 50 },
              { label: 'Seitlich links', reps: 10, weight: 40 },
              { label: 'Seitlich rechts', reps: 10, weight: 40 },
            ],
          },
        ]
  );
  const [errorMsg, setErrorMsg] = useState('');

  const toggleCategory = (cat) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMsg('Bitte gib einen Namen für die Übung ein.');
      return;
    }
    const finalCategories = forcedUncategorized ? [] : categories;
    const base = {
      id: initialExercise?.id || `ex-custom-${Date.now()}`,
      name: trimmed,
      categories: finalCategories,
      category: finalCategories.length > 0 ? finalCategories[0] : 'Nicht zugeordnet',
      type,
      iconKey: initialExercise?.iconKey || (type === 'time' ? 'laufband' : 'custom'),
      note: note.trim(),
    };

    if (type === 'time') {
      onSave({ ...base, targetMinutes: Math.max(1, parseNum(targetMinutes) || 15) });
    } else if (type === 'combo') {
      onSave({
        ...base,
        comboSets: comboSets.map((cs) => ({
          subRows: cs.subRows.map((sr) => ({
            label: sr.label,
            reps: sr.reps === '' ? '' : Math.max(0, parseNum(sr.reps) || 0),
            weight: sr.weight === '' ? '' : Math.max(0, parseNum(sr.weight) || 0),
          })),
        })),
      });
    } else {
      onSave({
        ...base,
        sets: sets.map((s) => ({
          reps: s.reps === '' ? '' : Math.max(0, parseNum(s.reps) || 0),
          weight: s.weight === '' ? '' : Math.max(0, parseNum(s.weight) || 0),
        })),
      });
    }
  };

  return (
    <ModalWrapper title={title} onClose={onCancel}>
      <form onSubmit={handleSubmit} className="space-y-3.5 max-h-[75vh] overflow-y-auto pr-1">
        {errorMsg && (
          <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 font-medium">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-1">
            Name der Übung
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrorMsg('');
            }}
            placeholder="z. B. Kabelzug Flys"
            className="w-full px-3 py-2.5 rounded-xl bg-[#0B0F14] border border-[#253142] text-sm text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        {!forcedUncategorized ? (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                Kategorien
              </label>
              <span className="text-[10px] text-slate-500">Mehrfachauswahl möglich</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {BASE_CATEGORIES.map((cat) => {
                const selected = categories.includes(cat);
                return (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${
                      selected
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                        : 'bg-[#0B0F14] border-[#1E2733] text-slate-400 hover:text-white'
                    }`}
                  >
                    {selected && <span className="text-[11px] font-black">✓</span>}
                    <span>{cat}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setCategories([])}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${
                  categories.length === 0
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                    : 'bg-[#0B0F14] border-[#1E2733] text-slate-400 hover:text-white'
                }`}
              >
                {categories.length === 0 && <span className="text-[11px] font-black">✓</span>}
                <span>Nicht zugeordnet</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="px-3 py-2 rounded-xl bg-[#0B0F14] border border-[#1E2733] text-xs text-slate-400">
            Wird heute direkt hinzugefügt und im Hintergrund unter{' '}
            <span className="text-emerald-300 font-semibold">Nicht zugeordnet</span> gespeichert.
          </div>
        )}

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-1">
            Übungstyp
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'standard', label: 'Sätze' },
              { id: 'combo', label: 'Kombi (Bauch)' },
              { id: 'time', label: 'Zeit (Cardio)' },
            ].map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setType(t.id)}
                className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                  type === t.id
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                    : 'bg-[#0B0F14] border-[#1E2733] text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {type === 'time' && (
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-1">
              Minimalzeit (Minuten)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={targetMinutes}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setTargetMinutes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B0F14] border border-[#253142] text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}

        {type === 'standard' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                Standard-Sätze (Soll)
              </label>
              <button
                type="button"
                onClick={() => {
                  const last = sets[sets.length - 1] || { reps: 10, weight: 20 };
                  setSets((prev) => [...prev, { ...last }]);
                }}
                className="text-xs font-bold text-emerald-400"
              >
                + Satz
              </button>
            </div>
            {sets.map((s, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-2 rounded-xl bg-[#0B0F14] border border-[#1E2733]"
              >
                <span className="text-xs font-bold text-slate-400 w-12 shrink-0">
                  {idx + 1}. Satz
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Wdh"
                  value={s.reps}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) =>
                    setSets((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, reps: e.target.value } : item))
                    )
                  }
                  className="w-full px-2 py-1.5 rounded-lg bg-[#131922] border border-[#253142] text-xs font-bold text-white text-center focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[11px] text-slate-500">×</span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="kg"
                  value={s.weight}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) =>
                    setSets((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, weight: e.target.value } : item
                      )
                    )
                  }
                  className="w-full px-2 py-1.5 rounded-lg bg-[#131922] border border-[#253142] text-xs font-bold text-white text-center focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[11px] text-slate-500">kg</span>
                {sets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSets((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-rose-400 text-xs font-bold px-1"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {type === 'combo' && (
          <div className="space-y-2">
            <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold">
              Kombi-Sätze (Soll)
            </label>
            {comboSets.map((cs, cIdx) => (
              <div
                key={cIdx}
                className="p-2.5 rounded-xl bg-[#0B0F14] border border-[#1E2733] space-y-1.5"
              >
                <div className="text-xs font-bold text-emerald-300">{cIdx + 1}. Kombi-Satz</div>
                {cs.subRows.map((sr, rIdx) => (
                  <div key={rIdx} className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-400 w-24 truncate">{sr.label}</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={sr.reps}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) =>
                        setComboSets((prev) =>
                          prev.map((c, ci) =>
                            ci === cIdx
                              ? {
                                  ...c,
                                  subRows: c.subRows.map((r, ri) =>
                                    ri === rIdx ? { ...r, reps: e.target.value } : r
                                  ),
                                }
                              : c
                          )
                        )
                      }
                      className="w-14 px-1.5 py-1 rounded-lg bg-[#131922] border border-[#253142] text-xs font-bold text-white text-center"
                    />
                    <span className="text-[10px] text-slate-500">×</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={sr.weight}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) =>
                        setComboSets((prev) =>
                          prev.map((c, ci) =>
                            ci === cIdx
                              ? {
                                  ...c,
                                  subRows: c.subRows.map((r, ri) =>
                                    ri === rIdx ? { ...r, weight: e.target.value } : r
                                  ),
                                }
                              : c
                          )
                        )
                      }
                      className="w-16 px-1.5 py-1 rounded-lg bg-[#131922] border border-[#253142] text-xs font-bold text-white text-center"
                    />
                    <span className="text-[10px] text-slate-500">kg</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-1">
            Bemerkungen (optional)
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="z. B. Gewicht ohne Stange / Sitzeinstellung 4"
            className="w-full px-3 py-2 rounded-xl bg-[#0B0F14] border border-[#253142] text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
          />
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl bg-[#0B0F14] border border-[#253142] text-slate-300 text-xs font-bold"
          >
            Abbrechen
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-xs font-bold transition"
          >
            Speichern
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}

// ============================================================================
// KOMPAKTE TRAININGS-ÜBERSICHT (ABSCHLUSS & KALENDER-RÜCKBLICK)
// ============================================================================

function WorkoutSummaryCard({ workout, onBack, backLabel = 'Zurück' }) {
  const tKey =
    workout.trophyKey ||
    workout.trophy?.key ||
    calculateTrophy(workout.totalDumbbells ?? 0, workout.target ?? 45).key;
  const tMeta = TROPHY_META[tKey] || TROPHY_META.versager;
  const items = workout.exercises || [];

  return (
    <div className="space-y-4">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-xl bg-[#131922] border border-[#1E2733] text-xs font-bold text-slate-200 hover:border-emerald-500/50 transition"
        >
          ← {backLabel}
        </button>
      )}

      {/* Kopf-Karte mit Trophäe & Info-Boxen */}
      <div className={`bg-[#131922] border ${tMeta.border} rounded-2xl p-4 space-y-3`}>
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-extrabold">
                {workout.day}
              </span>
              {workout.dateNumeric && (
                <span className="px-2 py-0.5 rounded-md bg-sky-500/12 border border-sky-500/30 text-sky-300 text-[11px] font-semibold tabular-nums">
                  {workout.dateNumeric}
                </span>
              )}
              {workout.startTime && (
                <span className="px-2 py-0.5 rounded-md bg-slate-500/15 border border-slate-500/30 text-slate-300 text-[11px] font-semibold tabular-nums">
                  {workout.startTime}
                  {workout.endTime ? ` - ${workout.endTime}` : ''}
                </span>
              )}
              {workout.duration && (
                <span className="px-2 py-0.5 rounded-md bg-violet-500/12 border border-violet-500/30 text-violet-300 text-[11px] font-semibold tabular-nums">
                  {workout.duration}
                </span>
              )}
            </div>
            <div className={`text-sm font-extrabold ${tMeta.text}`}>{tMeta.label}</div>
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <TrophyBadgeIcon trophyKey={tKey} className="w-11 h-11" />
            <div
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${tMeta.bg} border ${tMeta.border}`}
            >
              <span className={`text-xs font-extrabold tabular-nums ${tMeta.text}`}>
                {workout.totalDumbbells} / {workout.target}
              </span>
              <DumbbellScoreIcon active trophyKey={tKey} className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Übungsliste */}
      <div className="space-y-2.5">
        <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">
          Absolvierte Übungen ({items.length})
        </div>

        {items.length === 0 ? (
          <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-6 text-center text-xs text-slate-400">
            Keine abgeschlossenen Sätze in diesem Training.
          </div>
        ) : (
          items.map((item, idx) => {
            const entry = item.entry || item;
            return (
              <div
                key={item.id || idx}
                className="bg-[#131922] border border-[#1E2733] rounded-2xl p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#0B0F14] border border-[#1E2733] flex items-center justify-center text-slate-300 shrink-0">
                      <ExerciseIcon iconKey={item.iconKey} className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-white truncate">{item.name}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400/12 border border-amber-400/30 text-xs font-extrabold text-amber-300 shrink-0 tabular-nums">
                    <span>{item.dumbbells ?? 0}</span>
                    <DumbbellScoreIcon active trophyKey="gold" className="w-3.5 h-3.5" />
                  </span>
                </div>

                {item.type === 'time' ? (
                  <div className="inline-flex px-2.5 py-1 rounded-lg bg-[#0B0F14] border border-[#253142] text-xs font-semibold text-slate-200">
                    Zeit: {entry.minutes ?? 0} Min
                  </div>
                ) : item.type === 'combo' ? (
                  <div className="space-y-1">
                    {(entry.comboSets || [])
                      .filter((cs) => cs.completed)
                      .map((cs, cIdx) => (
                        <div
                          key={cIdx}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0B0F14] border border-[#253142] text-[11px] text-slate-300"
                        >
                          <span className="font-bold text-white">{cIdx + 1}. Kombi:</span>{' '}
                          {(cs.subRows || [])
                            .map((sr) => `${sr.label} ${sr.reps}×${sr.weight}kg`)
                            .join(' · ')}
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {(entry.sets || [])
                      .filter((s) => s.completed)
                      .map((s, sIdx) => (
                        <span
                          key={sIdx}
                          className="px-2.5 py-1 rounded-lg bg-[#0B0F14] border border-[#253142] text-xs font-bold text-slate-200 tabular-nums"
                        >
                          {s.reps} × {s.weight} kg
                        </span>
                      ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ============================================================================
// GEWICHTS-GRAFIK IM AKTIENKURS-STIL
// ============================================================================

function WeightStockChart({ entries, range, selectedId, onSelectPoint }) {
  const sorted = useMemo(
    () => [...entries].sort((a, b) => (a.dateISO || '').localeCompare(b.dateISO || '')),
    [entries]
  );

  const filtered = useMemo(() => {
    if (range === 'ALLE' || sorted.length === 0) return sorted;
    const now = new Date();
    const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (range === '1M') cutoff.setMonth(cutoff.getMonth() - 1);
    else if (range === '3M') cutoff.setMonth(cutoff.getMonth() - 3);
    else if (range === '1J') cutoff.setFullYear(cutoff.getFullYear() - 1);
    const cutoffISO = formatISODate(cutoff);
    const inRange = sorted.filter((e) => e.dateISO >= cutoffISO);
    return inRange.length > 0 ? inRange : sorted;
  }, [sorted, range]);

  if (filtered.length === 0) {
    return (
      <div className="rounded-xl bg-[#0B0F14] border border-[#1E2733] h-44 flex flex-col items-center justify-center px-4 text-center space-y-1.5">
        <div className="text-xs font-bold text-slate-300">Noch keine Gewichtseinträge</div>
        <p className="text-[11px] text-slate-500">
          Tippe auf <span className="text-emerald-400 font-bold">Wiegen</span>, um deinen ersten
          Wert einzutragen.
        </p>
      </div>
    );
  }

  const firstVal = Number(filtered[0].weight);
  const lastVal = Number(filtered[filtered.length - 1].weight);
  const diff = lastVal - firstVal;
  const diffPct = firstVal > 0 ? (diff / firstVal) * 100 : 0;
  const isUp = diff > 0.001;
  const isDown = diff < -0.001;
  const strokeColor = isDown ? '#FB7185' : '#10B981';
  const badgeStyle = isDown
    ? 'bg-rose-500/12 border-rose-500/35 text-rose-300'
    : 'bg-emerald-500/12 border-emerald-500/35 text-emerald-300';

  const weights = filtered.map((e) => Number(e.weight));
  const rawMin = Math.min(...weights);
  const rawMax = Math.max(...weights);
  const span = rawMax - rawMin;
  const padYVal = span < 0.5 ? 1 : span * 0.18;
  const minY = Math.max(0, rawMin - padYVal);
  const maxY = rawMax + padYVal;
  const yRange = Math.max(0.5, maxY - minY);

  const W = 320;
  const H = 160;
  const padL = 10;
  const padR = 44;
  const padT = 14;
  const padB = 24;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const points = filtered.map((e, idx) => {
    const x =
      filtered.length === 1
        ? padL + plotW * 0.5
        : padL + (idx / (filtered.length - 1)) * plotW;
    const y = padT + ((maxY - Number(e.weight)) / yRange) * plotH;
    return { ...e, x, y };
  });

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(
          1
        )} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const gridLevels = [maxY, (maxY + minY) / 2, minY];
  const activePoint =
    points.find((p) => p.id === selectedId) || points[points.length - 1];

  return (
    <div className="space-y-2.5">
      {/* Ausgewählter Punkt + Kursänderung */}
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] text-slate-400">
          <span className="font-bold text-slate-200 tabular-nums">
            {formatWeightKg(activePoint.weight)} kg
          </span>{' '}
          am {activePoint.dateNumeric || isoToNumericDate(activePoint.dateISO)}
        </div>
        {filtered.length > 1 && (
          <span
            className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold tabular-nums ${badgeStyle}`}
          >
            {isUp ? '▲ +' : isDown ? '▼ ' : '• '}
            {diff.toFixed(1).replace('.', ',')} kg ({diff >= 0 ? '+' : ''}
            {diffPct.toFixed(1).replace('.', ',')} %)
          </span>
        )}
      </div>

      {/* SVG Aktienkurs-Chart */}
      <div className="rounded-xl bg-[#0B0F14] border border-[#1E2733] p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 overflow-visible">
          <defs>
            <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.32" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontale Hilfslinien & Y-Achsen-Werte */}
          {gridLevels.map((val, idx) => {
            const gy = padT + (idx / 2) * plotH;
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={gy}
                  x2={padL + plotW}
                  y2={gy}
                  stroke="#1E2733"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={W - 4}
                  y={gy + 3.5}
                  textAnchor="end"
                  fill="#64748B"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {val.toFixed(1).replace('.', ',')}
                </text>
              </g>
            );
          })}

          {/* Einzelpunkt-Referenzlinie bei genau 1 Eintrag */}
          {points.length === 1 && (
            <line
              x1={padL}
              y1={points[0].y}
              x2={padL + plotW}
              y2={points[0].y}
              stroke={strokeColor}
              strokeOpacity="0.45"
              strokeDasharray="4 4"
              strokeWidth="1.5"
            />
          )}

          {/* Gefüllte Fläche unter der Kurslinie */}
          {areaPath && <path d={areaPath} fill="url(#weightAreaGrad)" />}

          {/* Kurslinie */}
          {points.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Vertikale Fokuslinie am aktiven Datenpunkt */}
          {activePoint && (
            <line
              x1={activePoint.x}
              y1={padT}
              x2={activePoint.x}
              y2={padT + plotH}
              stroke={strokeColor}
              strokeOpacity="0.3"
              strokeDasharray="2 2"
              strokeWidth="1"
            />
          )}

          {/* Interaktive Datenpunkte */}
          {points.map((pt) => {
            const isSelected = pt.id === activePoint.id;
            return (
              <g
                key={pt.id}
                onClick={() => onSelectPoint(pt.id)}
                className="cursor-pointer"
              >
                <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                {isSelected && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="6.5"
                    fill={strokeColor}
                    fillOpacity="0.22"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? '3.8' : points.length > 20 ? '2' : '2.8'}
                  fill={isSelected ? '#FFFFFF' : strokeColor}
                  stroke={strokeColor}
                  strokeWidth="1.8"
                />
              </g>
            );
          })}

          {/* X-Achse Start & Ende */}
          <text
            x={padL}
            y={H - 5}
            textAnchor="start"
            fill="#64748B"
            fontSize="9.5"
            fontWeight="700"
          >
            {points[0].dateNumeric || isoToNumericDate(points[0].dateISO)}
          </text>
          {points.length > 1 && (
            <text
              x={padL + plotW}
              y={H - 5}
              textAnchor="end"
              fill="#64748B"
              fontSize="9.5"
              fontWeight="700"
            >
              {points[points.length - 1].dateNumeric ||
                isoToNumericDate(points[points.length - 1].dateISO)}
            </text>
          )}
        </svg>
      </div>
    </div>
  );
}

// ============================================================================
// HAUPT-APP
// ============================================================================

function GymTrackerInner() {
  const loadSaved = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return null;
  };

  const saved = useMemo(() => loadSaved(), []);

  const [exercises, setExercises] = useState(() => {
    if (Array.isArray(saved?.exercises) && saved.exercises.length > 0) {
      const existingIds = new Set(saved.exercises.map((e) => e.id));
      const missingDefaults = INITIAL_EXERCISES.filter((e) => !existingIds.has(e.id));
      return [...saved.exercises, ...missingDefaults].map(normalizeExercise).filter(Boolean);
    }
    return INITIAL_EXERCISES.map(normalizeExercise).filter(Boolean);
  });

  const [targetDumbbells, setTargetDumbbells] = useState(
    () => saved?.targetDumbbells || DEFAULT_TARGETS
  );
  const [activeWorkout, setActiveWorkout] = useState(() => saved?.activeWorkout || null);
  const [completedWorkouts, setCompletedWorkouts] = useState(
    () => (Array.isArray(saved?.completedWorkouts) ? saved.completedWorkouts : [])
  );
  const [changeHistory, setChangeHistory] = useState(
    () => (Array.isArray(saved?.changeHistory) ? saved.changeHistory : [])
  );
  const [weightEntries, setWeightEntries] = useState(
    () => (Array.isArray(saved?.weightEntries) ? saved.weightEntries : [])
  );

  // Navigation & Views
  const [activeTab, setActiveTab] = useState('home');
  const [showCalendarView, setShowCalendarView] = useState(false);
  const [calendarSubTab, setCalendarSubTab] = useState('monat');
  const [calendarCursor, setCalendarCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [calendarDayWorkouts, setCalendarDayWorkouts] = useState(null);
  const [calendarDetailWorkout, setCalendarDetailWorkout] = useState(null);

  const [selectedExerciseId, setSelectedExerciseId] = useState(null);
  const [showAnimExpanded, setShowAnimExpanded] = useState(false);
  const [animPaused, setAnimPaused] = useState(false);
  const [showResultsView, setShowResultsView] = useState(false);
  const [justCompletedSnapshot, setJustCompletedSnapshot] = useState(null);
  const [selectedTrophyInfo, setSelectedTrophyInfo] = useState(null);

  // Settings State
  const [settingsSection, setSettingsSection] = useState(null);
  const [settingsSearch, setSettingsSearch] = useState('');
  const [settingsFilter, setSettingsFilter] = useState('Alle');

  // Gewicht State
  const [weightRange, setWeightRange] = useState('3M');
  const [selectedWeightId, setSelectedWeightId] = useState(null);
  const [showWeighModal, setShowWeighModal] = useState(false);
  const [weighDate, setWeighDate] = useState(() => formatISODate(new Date()));
  const [weighValue, setWeighValue] = useState('');
  const [weighError, setWeighError] = useState('');

  // Import / Export State
  const [showImportPaste, setShowImportPaste] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [pendingImportData, setPendingImportData] = useState(null);

  // Modals
  const [showAddExistingModal, setShowAddExistingModal] = useState(false);
  const [showCreateTodayModal, setShowCreateTodayModal] = useState(false);
  const [editingExerciseModal, setEditingExerciseModal] = useState(null);
  const [confirmFinishModal, setConfirmFinishModal] = useState(false);
  const [confirmAbortModal, setConfirmAbortModal] = useState(false);
  const [confirmDeleteExercise, setConfirmDeleteExercise] = useState(null);
  const [trophyPopupData, setTrophyPopupData] = useState(null);
  const [viewingHistoryWorkout, setViewingHistoryWorkout] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Persistenz in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          exercises,
          targetDumbbells,
          activeWorkout,
          completedWorkouts,
          changeHistory,
          weightEntries,
        })
      );
    } catch {}
  }, [exercises, targetDumbbells, activeWorkout, completedWorkouts, changeHistory, weightEntries]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  // Beim Öffnen einer anderen Übung Animation wieder standardmäßig einklappen
  useEffect(() => {
    setShowAnimExpanded(false);
    setAnimPaused(false);
  }, [selectedExerciseId]);

  const todayDate = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => formatISODate(todayDate), [todayDate]);

  // Übungen des aktuell laufenden Trainingstages
  const activeWorkoutExercises = useMemo(() => {
    if (!activeWorkout) return [];
    const baseList =
      activeWorkout.day === 'Individuell'
        ? exercises
        : exercises.filter((ex) => isExerciseInCategory(ex, activeWorkout.day));

    const baseIds = new Set(baseList.map((e) => e.id));
    const extras = (activeWorkout.extraExerciseIds || [])
      .filter((id) => !baseIds.has(id))
      .map((id) => exercises.find((e) => e.id === id))
      .filter(Boolean);

    return [...baseList, ...extras];
  }, [activeWorkout, exercises]);

  // Live-Fortschritt des aktiven Trainings
  const liveStats = useMemo(() => {
    if (!activeWorkout) {
      return { totalDumbbells: 0, target: 45, trophyKey: 'versager' };
    }
    let total = 0;
    for (const ex of activeWorkoutExercises) {
      const entry = activeWorkout.entries?.[ex.id];
      total += getExerciseProgress(entry, ex).dumbbells;
    }
    const target = activeWorkout.targetAtStart ?? targetDumbbells[activeWorkout.day] ?? 45;
    const trophyKey = calculateTrophy(total, target).key;
    return { totalDumbbells: total, target, trophyKey };
  }, [activeWorkout, activeWorkoutExercises, targetDumbbells]);

  const trophyCounts = useMemo(() => {
    const counts = { platin: 0, gold: 0, silber: 0, bronze: 0, versager: 0 };
    for (const wk of completedWorkouts) {
      const key =
        wk.trophyKey ||
        wk.trophy?.key ||
        calculateTrophy(wk.totalDumbbells ?? 0, wk.target ?? 45).key;
      if (counts[key] !== undefined) counts[key] += 1;
    }
    return counts;
  }, [completedWorkouts]);

  // Trainings nach Datum (ISO) gruppiert für den Kalender
  const workoutsByDate = useMemo(() => {
    const map = {};
    for (const wk of completedWorkouts) {
      if (!wk.dateISO) continue;
      if (!map[wk.dateISO]) map[wk.dateISO] = [];
      map[wk.dateISO].push(wk);
    }
    return map;
  }, [completedWorkouts]);

  // ==================== WORKOUT AKTIONEN ====================

  const startWorkout = (day) => {
    const now = new Date();
    const list =
      day === 'Individuell'
        ? exercises
        : exercises.filter((ex) => isExerciseInCategory(ex, day));
    const initialEntries = {};
    for (const ex of list) {
      initialEntries[ex.id] = createWorkoutEntryFromExercise(ex);
    }
    setActiveWorkout({
      id: `wk-${Date.now()}`,
      day,
      dateHeader: formatHeaderDate(now),
      dateNumeric: formatNumericDate(now),
      dateISO: formatISODate(now),
      startTime: formatTimeHHMM(now),
      startMs: now.getTime(),
      targetAtStart: targetDumbbells[day] ?? 45,
      extraExerciseIds: [],
      entries: initialEntries,
    });
    setSelectedExerciseId(null);
    setShowResultsView(false);
    setJustCompletedSnapshot(null);
    setShowCalendarView(false);
    setActiveTab('training');
  };

  const updateStandardSetField = (exId, setIdx, field, value) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const entry = prev.entries[exId];
      if (!entry || entry.type !== 'standard') return prev;
      const nextSets = entry.sets.map((s, idx) => {
        if (idx !== setIdx) return s;
        const updated = { ...s, [field]: value };
        if (updated.completed) {
          updated.dumbbells = scoreStandardSet(
            updated.reps,
            updated.weight,
            updated.targetReps,
            updated.targetWeight
          );
        }
        return updated;
      });
      return { ...prev, entries: { ...prev.entries, [exId]: { ...entry, sets: nextSets } } };
    });
  };

  const toggleStandardSetComplete = (exId, setIdx) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const entry = prev.entries[exId];
      if (!entry || entry.type !== 'standard') return prev;
      const nextSets = entry.sets.map((s, idx) => {
        if (idx !== setIdx) return s;
        const nextCompleted = !s.completed;
        return {
          ...s,
          completed: nextCompleted,
          dumbbells: nextCompleted
            ? scoreStandardSet(s.reps, s.weight, s.targetReps, s.targetWeight)
            : 0,
        };
      });
      return { ...prev, entries: { ...prev.entries, [exId]: { ...entry, sets: nextSets } } };
    });
  };

  const addExtraStandardSet = (exId) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const entry = prev.entries[exId];
      if (!entry || entry.type !== 'standard') return prev;
      const baseSet = entry.sets[Math.min(2, entry.sets.length - 1)] || {
        reps: 10,
        weight: 20,
        targetReps: 10,
        targetWeight: 20,
      };
      const newSet = {
        reps: baseSet.targetReps,
        weight: baseSet.targetWeight,
        targetReps: baseSet.targetReps,
        targetWeight: baseSet.targetWeight,
        completed: false,
        dumbbells: 0,
      };
      return {
        ...prev,
        entries: { ...prev.entries, [exId]: { ...entry, sets: [...entry.sets, newSet] } },
      };
    });
  };

  const updateComboField = (exId, comboIdx, rowIdx, field, value) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const entry = prev.entries[exId];
      if (!entry || entry.type !== 'combo') return prev;
      const nextCombos = entry.comboSets.map((cs, ci) => {
        if (ci !== comboIdx) return cs;
        const nextRows = cs.subRows.map((sr, ri) =>
          ri === rowIdx ? { ...sr, [field]: value } : sr
        );
        return {
          ...cs,
          subRows: nextRows,
          dumbbells: cs.completed ? scoreComboSet(nextRows) : 0,
        };
      });
      return {
        ...prev,
        entries: { ...prev.entries, [exId]: { ...entry, comboSets: nextCombos } },
      };
    });
  };

  const toggleComboComplete = (exId, comboIdx) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const entry = prev.entries[exId];
      if (!entry || entry.type !== 'combo') return prev;
      const nextCombos = entry.comboSets.map((cs, ci) => {
        if (ci !== comboIdx) return cs;
        const nextCompleted = !cs.completed;
        return {
          ...cs,
          completed: nextCompleted,
          dumbbells: nextCompleted ? scoreComboSet(cs.subRows) : 0,
        };
      });
      return {
        ...prev,
        entries: { ...prev.entries, [exId]: { ...entry, comboSets: nextCombos } },
      };
    });
  };

  const addExtraComboSet = (exId) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const entry = prev.entries[exId];
      if (!entry || entry.type !== 'combo') return prev;
      const last = entry.comboSets[entry.comboSets.length - 1];
      if (!last) return prev;
      const cloned = {
        completed: false,
        dumbbells: 0,
        subRows: last.subRows.map((sr) => ({
          ...sr,
          reps: sr.targetReps,
          weight: sr.targetWeight,
        })),
      };
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [exId]: { ...entry, comboSets: [...entry.comboSets, cloned] },
        },
      };
    });
  };

  const updateTimeMinutes = (exId, value) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const entry = prev.entries[exId];
      if (!entry || entry.type !== 'time') return prev;
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [exId]: {
            ...entry,
            minutes: value,
            dumbbells: entry.completed ? scoreTimeExercise(value, entry.targetMinutes) : 0,
          },
        },
      };
    });
  };

  const toggleTimeComplete = (exId) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const entry = prev.entries[exId];
      if (!entry || entry.type !== 'time') return prev;
      const nextCompleted = !entry.completed;
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [exId]: {
            ...entry,
            completed: nextCompleted,
            dumbbells: nextCompleted ? scoreTimeExercise(entry.minutes, entry.targetMinutes) : 0,
          },
        },
      };
    });
  };

  const addExistingExerciseForToday = (ex) => {
    if (!activeWorkout) return;
    setActiveWorkout((prev) => ({
      ...prev,
      extraExerciseIds: [...(prev.extraExerciseIds || []), ex.id],
      entries: {
        ...prev.entries,
        [ex.id]: createWorkoutEntryFromExercise(ex),
      },
    }));
    setShowAddExistingModal(false);
    showToast(`„${ex.name}“ für heute hinzugefügt`);
  };

  const handleCreateExerciseForToday = (newEx) => {
    const normalized = normalizeExercise(newEx);
    setExercises((prev) => [...prev, normalized]);
    if (activeWorkout) {
      setActiveWorkout((prev) => ({
        ...prev,
        extraExerciseIds: [...(prev.extraExerciseIds || []), normalized.id],
        entries: {
          ...prev.entries,
          [normalized.id]: createWorkoutEntryFromExercise(normalized),
        },
      }));
    }
    setShowCreateTodayModal(false);
    showToast(`„${normalized.name}“ erstellt & für heute hinzugefügt`);
  };

  const handleSaveExerciseFromSettings = (savedEx) => {
    const normalized = normalizeExercise(savedEx);
    const exists = exercises.some((e) => e.id === normalized.id);
    if (exists) {
      setExercises((prev) => prev.map((e) => (e.id === normalized.id ? normalized : e)));
      setChangeHistory((prev) => [
        {
          id: `chg-${Date.now()}`,
          kind: 'exercise',
          timestamp: new Date().toISOString(),
          exerciseId: normalized.id,
          name: normalized.name,
          categories: normalized.categories,
          sets: normalized.sets || null,
          comboSets: normalized.comboSets || null,
          targetMinutes: normalized.targetMinutes ?? null,
        },
        ...prev,
      ]);
      showToast(`„${normalized.name}“ für die Zukunft aktualisiert`);
    } else {
      setExercises((prev) => [...prev, normalized]);
      showToast(`„${normalized.name}“ angelegt`);
    }
    setEditingExerciseModal(null);
  };

  const handleUpdateTargetDumbbell = (day, rawValue) => {
    const v = parseNum(rawValue);
    const nextVal = Number.isNaN(v) ? '' : Math.max(1, Math.round(v));
    setTargetDumbbells((prev) => ({
      ...prev,
      [day]: nextVal,
    }));
    if (nextVal !== '') {
      setChangeHistory((prev) => [
        {
          id: `chg-t-${Date.now()}-${day}`,
          kind: 'target',
          timestamp: new Date().toISOString(),
          day,
          target: nextVal,
        },
        ...prev,
      ]);
    }
  };

  const handleDeleteExercise = (ex) => {
    setExercises((prev) => prev.filter((item) => item.id !== ex.id));
    setConfirmDeleteExercise(null);
    showToast(`„${ex.name}“ gelöscht`);
  };

  // ==================== GEWICHT AKTIONEN ====================

  const sortedWeightEntriesDesc = useMemo(
    () => [...weightEntries].sort((a, b) => (b.dateISO || '').localeCompare(a.dateISO || '')),
    [weightEntries]
  );

  const latestWeightEntry = sortedWeightEntriesDesc[0] || null;

  const openWeighModal = () => {
    setWeighDate(formatISODate(new Date()));
    setWeighValue(
      latestWeightEntry ? String(latestWeightEntry.weight).replace('.', ',') : ''
    );
    setWeighError('');
    setShowWeighModal(true);
  };

  const handleSaveWeight = (e) => {
    e.preventDefault();
    const num = parseNum(weighValue);
    if (Number.isNaN(num) || num <= 0 || num > 400) {
      setWeighError('Bitte gib ein gültiges Gewicht in kg ein (z. B. 82,5).');
      return;
    }
    const iso = weighDate || formatISODate(new Date());
    const rounded = Math.round(num * 10) / 10;
    const entryObj = {
      id: `wt-${iso}`,
      dateISO: iso,
      dateNumeric: isoToNumericDate(iso),
      weight: rounded,
      timestamp: new Date().toISOString(),
    };
    setWeightEntries((prev) => {
      const exists = prev.some((item) => item.dateISO === iso);
      if (exists) {
        return prev.map((item) => (item.dateISO === iso ? entryObj : item));
      }
      return [...prev, entryObj];
    });
    setSelectedWeightId(entryObj.id);
    setShowWeighModal(false);
    showToast(`Gewicht (${formatWeightKg(rounded)} kg) gespeichert`);
  };

  const handleDeleteWeight = (id) => {
    setWeightEntries((prev) => prev.filter((item) => item.id !== id));
    if (selectedWeightId === id) setSelectedWeightId(null);
    showToast('Gewichtseintrag gelöscht');
  };

  // ==================== IMPORT / EXPORT AKTIONEN ====================

  const buildBackupPayload = () => ({
    app: 'GymTracker',
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      exercises,
      targetDumbbells,
      activeWorkout,
      completedWorkouts,
      changeHistory,
      weightEntries,
    },
  });

  const handleExportDownload = () => {
    try {
      const payload = JSON.stringify(buildBackupPayload(), null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gym-tracker-backup-${formatISODate(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Backup-Datei heruntergeladen');
    } catch {
      showToast('Download fehlgeschlagen – nutze Kopieren');
    }
  };

  const handleExportCopy = async () => {
    const payload = JSON.stringify(buildBackupPayload(), null, 2);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(payload);
        showToast('Backup in Zwischenablage kopiert');
        return;
      }
    } catch {}
    try {
      const ta = document.createElement('textarea');
      ta.value = payload;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Backup in Zwischenablage kopiert');
    } catch {
      showToast('Kopieren nicht möglich');
    }
  };

  const parseAndStageImport = (rawText) => {
    setImportError('');
    try {
      const parsed = JSON.parse(rawText);
      const data = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
      if (!data || (!Array.isArray(data.exercises) && !Array.isArray(data.completedWorkouts))) {
        setImportError('Ungültiges Backup-Format. Bitte eine gültige Gym-Tracker-JSON wählen.');
        return;
      }
      setPendingImportData({
        version: parsed?.version || 'Unbekannt',
        exportedAt: parsed?.exportedAt || null,
        data,
      });
    } catch {
      setImportError('Die Datei bzw. der Text enthält kein gültiges JSON.');
    }
  };

  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      parseAndStageImport(String(reader.result || ''));
    };
    reader.onerror = () => {
      setImportError('Datei konnte nicht gelesen werden.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmImport = () => {
    if (!pendingImportData?.data) return;
    const d = pendingImportData.data;
    if (Array.isArray(d.exercises) && d.exercises.length > 0) {
      setExercises(d.exercises.map(normalizeExercise).filter(Boolean));
    }
    if (d.targetDumbbells && typeof d.targetDumbbells === 'object') {
      setTargetDumbbells({ ...DEFAULT_TARGETS, ...d.targetDumbbells });
    }
    setActiveWorkout(d.activeWorkout || null);
    if (Array.isArray(d.completedWorkouts)) {
      setCompletedWorkouts(d.completedWorkouts);
    }
    if (Array.isArray(d.changeHistory)) {
      setChangeHistory(d.changeHistory);
    }
    if (Array.isArray(d.weightEntries)) {
      setWeightEntries(d.weightEntries);
    }
    setPendingImportData(null);
    setImportText('');
    setShowImportPaste(false);
    setImportError('');
    showToast('Backup erfolgreich eingespielt');
  };

  const finishActiveWorkout = () => {
    if (!activeWorkout) return;
    const now = new Date();
    const totalDumbbells = liveStats.totalDumbbells;
    const target = liveStats.target;
    const trophy = calculateTrophy(totalDumbbells, target);
    const endTime = formatTimeHHMM(now);
    const duration = formatDurationHHMM(activeWorkout.startMs || now.getTime(), now.getTime());

    const performed = activeWorkoutExercises
      .map((ex) => {
        const entry = activeWorkout.entries?.[ex.id];
        const prog = getExerciseProgress(entry, ex);
        if (!entry || prog.status === 'idle') return null;
        return {
          id: ex.id,
          name: ex.name,
          iconKey: ex.iconKey,
          type: ex.type,
          status: prog.status,
          dumbbells: prog.dumbbells,
          entry: JSON.parse(JSON.stringify(entry)),
        };
      })
      .filter(Boolean);

    const snapshot = {
      id: activeWorkout.id,
      day: activeWorkout.day,
      dateHeader: activeWorkout.dateHeader,
      dateNumeric: activeWorkout.dateNumeric,
      dateISO: activeWorkout.dateISO,
      startTime: activeWorkout.startTime,
      endTime,
      duration,
      totalDumbbells,
      target,
      trophyKey: trophy.key,
      trophy,
      exercises: performed,
    };

    setCompletedWorkouts((prev) => [snapshot, ...prev]);
    setJustCompletedSnapshot(snapshot);
    setTrophyPopupData(snapshot);
    setActiveWorkout(null);
    setSelectedExerciseId(null);
    setShowResultsView(false);
    setConfirmFinishModal(false);
  };

  const abortActiveWorkout = () => {
    setActiveWorkout(null);
    setSelectedExerciseId(null);
    setShowResultsView(false);
    setConfirmAbortModal(false);
    showToast('Training verworfen');
  };

  const selectedExercise = selectedExerciseId
    ? exercises.find((e) => e.id === selectedExerciseId) || null
    : null;

  const liveTrophyMeta = TROPHY_META[liveStats.trophyKey] || TROPHY_META.versager;

  // ==================== KALENDER BERECHNUNG ====================

  const calendarMonthCells = useMemo(() => {
    const { year, month } = calendarCursor;
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = (firstDay.getDay() + 6) % 7;
    const cells = [];
    for (let i = 0; i < offset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${pad2(month + 1)}-${pad2(d)}`;
      cells.push({ day: d, iso, workouts: workoutsByDate[iso] || [] });
    }
    return cells;
  }, [calendarCursor, workoutsByDate]);

  const calendarYearStats = useMemo(() => {
    const y = calendarCursor.year;
    const prevY = y - 1;
    const monthly = Array(12).fill(0);
    let thisYearTotal = 0;
    let lastYearTotal = 0;

    for (const wk of completedWorkouts) {
      if (!wk.dateISO) continue;
      const [wy, wm] = wk.dateISO.split('-').map(Number);
      if (wy === y && wm >= 1 && wm <= 12) {
        monthly[wm - 1] += 1;
        thisYearTotal += 1;
      } else if (wy === prevY) {
        lastYearTotal += 1;
      }
    }
    const maxMonth = Math.max(12, ...monthly);
    const yAxisMax = Math.ceil(maxMonth / 3) * 3;
    return { monthly, thisYearTotal, lastYearTotal, yAxisMax };
  }, [calendarCursor.year, completedWorkouts]);

  // ==================== RENDER ====================

  return (
    <div className="min-h-screen bg-[#070A0E] text-white flex justify-center font-sans selection:bg-emerald-500/30">
      {/* CSS Keyframes für einheitliche Vektor-Animationen */}
      <style>{`
        @keyframes gymFlyLeft {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-42deg); }
        }
        @keyframes gymFlyRight {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(42deg); }
        }
        @keyframes gymLiftBlock {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-16px); }
        }
        @keyframes gymMuscleGlow {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 0.95; }
        }
        @keyframes gymPressUp {
          0%, 100% { transform: translateY(12px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes gymPullDown {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(18px); }
        }
        @keyframes gymPushForward {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(16px); }
        }
        @keyframes gymKickbackArm {
          0%, 100% { transform: rotate(78deg); }
          50% { transform: rotate(0deg); }
        }
      `}</style>

      <div className="w-full max-w-md min-h-screen bg-[#0B0F14] flex flex-col relative shadow-2xl border-x border-[#161E28]">
        {/* ==================== FESTE TOP-BAR ==================== */}
        <header className="sticky top-0 z-30 bg-[#0E131A]/95 backdrop-blur-md border-b border-[#1A222E] px-4 py-3 flex items-center justify-between gap-2">
          <div className="text-sm font-bold text-slate-200 tabular-nums">
            {activeWorkout ? activeWorkout.dateHeader : formatHeaderDate(todayDate)}
          </div>

          <div className="flex items-center gap-2">
            {activeWorkout && (
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${liveTrophyMeta.bg} border ${liveTrophyMeta.border}`}
              >
                <span className={`text-xs font-extrabold tabular-nums ${liveTrophyMeta.text}`}>
                  {liveStats.totalDumbbells} / {liveStats.target}
                </span>
                <DumbbellScoreIcon
                  active
                  trophyKey={liveStats.trophyKey}
                  className="w-3.5 h-3.5"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setShowCalendarView((prev) => !prev);
                setCalendarDayWorkouts(null);
                setCalendarDetailWorkout(null);
              }}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition ${
                showCalendarView
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
                  : 'bg-[#131922] border-[#1E2733] text-slate-300 hover:border-slate-500'
              }`}
              aria-label="Kalender öffnen"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </button>
          </div>
        </header>

        {/* ==================== HAUPTBEREICH ==================== */}
        <main className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
          {showCalendarView ? (
            /* ==================== KALENDER-ANSICHT (MONAT & JAHR) ==================== */
            calendarDetailWorkout ? (
              <WorkoutSummaryCard
                workout={calendarDetailWorkout}
                backLabel="Zurück zum Kalender"
                onBack={() => setCalendarDetailWorkout(null)}
              />
            ) : (
              <div className="space-y-4">
                {/* 2 Reiter: MONAT / JAHR */}
                <div className="grid grid-cols-2 bg-[#131922] border border-[#1E2733] rounded-2xl overflow-hidden">
                  {[
                    { id: 'monat', label: 'MONAT' },
                    { id: 'jahr', label: 'JAHR' },
                  ].map((tab) => (
                    <button
                      type="button"
                      key={tab.id}
                      onClick={() => {
                        setCalendarSubTab(tab.id);
                        setCalendarDayWorkouts(null);
                      }}
                      className={`py-3 text-xs font-extrabold tracking-wider transition border-b-2 ${
                        calendarSubTab === tab.id
                          ? 'text-white border-emerald-400 bg-emerald-500/8'
                          : 'text-slate-400 border-transparent hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {calendarSubTab === 'monat' ? (
                  <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-4 space-y-4">
                    {/* Monats-Navigation */}
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarCursor((prev) =>
                            prev.month === 0
                              ? { year: prev.year - 1, month: 11 }
                              : { ...prev, month: prev.month - 1 }
                          )
                        }
                        className="w-9 h-9 rounded-xl bg-[#0B0F14] border border-[#1E2733] text-slate-200 flex items-center justify-center font-bold"
                      >
                        ‹
                      </button>
                      <div className="text-sm font-extrabold tracking-wide text-white">
                        {MONTH_SHORT[calendarCursor.month]} {calendarCursor.year}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarCursor((prev) =>
                            prev.month === 11
                              ? { year: prev.year + 1, month: 0 }
                              : { ...prev, month: prev.month + 1 }
                          )
                        }
                        className="w-9 h-9 rounded-xl bg-[#0B0F14] border border-[#1E2733] text-slate-200 flex items-center justify-center font-bold"
                      >
                        ›
                      </button>
                    </div>

                    {/* Wochentage MO.–SO. */}
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {['MO.', 'DI.', 'MI.', 'DO.', 'FR.', 'SA.', 'SO.'].map((d) => (
                        <div key={d} className="text-[10px] font-bold text-slate-500 py-1">
                          {d}
                        </div>
                      ))}

                      {calendarMonthCells.map((cell, idx) => {
                        if (!cell) return <div key={`empty-${idx}`} className="h-10" />;
                        const hasWorkout = cell.workouts.length > 0;
                        const isToday = cell.iso === todayISO;
                        return (
                          <button
                            type="button"
                            key={cell.iso}
                            disabled={!hasWorkout}
                            onClick={() => {
                              if (cell.workouts.length === 1) {
                                setCalendarDetailWorkout(cell.workouts[0]);
                              } else if (cell.workouts.length > 1) {
                                setCalendarDayWorkouts({
                                  dateNumeric: cell.workouts[0].dateNumeric,
                                  list: cell.workouts,
                                });
                              }
                            }}
                            className="h-10 flex items-center justify-center"
                          >
                            <span
                              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold tabular-nums transition ${
                                hasWorkout
                                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40 hover:bg-emerald-500 cursor-pointer'
                                  : isToday
                                  ? 'border-2 border-slate-200 text-white'
                                  : 'text-slate-300'
                              }`}
                            >
                              {cell.day}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {calendarDayWorkouts && (
                      <div className="pt-3 border-t border-[#1E2733] space-y-2">
                        <div className="text-xs font-bold text-slate-400">
                          Trainings am {calendarDayWorkouts.dateNumeric}:
                        </div>
                        {calendarDayWorkouts.list.map((wk) => (
                          <button
                            type="button"
                            key={wk.id}
                            onClick={() => setCalendarDetailWorkout(wk)}
                            className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#0B0F14] border border-[#1E2733] hover:border-emerald-500/50 text-left"
                          >
                            <span className="text-xs font-bold text-white">
                              {wk.day} · {wk.startTime} - {wk.endTime}
                            </span>
                            <span className="text-xs font-bold text-emerald-400">
                              {wk.totalDumbbells}/{wk.target} ›
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* REITER JAHR: 12-Monats-Balkendiagramm + Jahresvergleich */
                  <div className="space-y-4">
                    <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-4 space-y-4">
                      {/* Jahres-Navigation */}
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() =>
                            setCalendarCursor((prev) => ({ ...prev, year: prev.year - 1 }))
                          }
                          className="w-9 h-9 rounded-xl bg-[#0B0F14] border border-[#1E2733] text-slate-200 flex items-center justify-center font-bold"
                        >
                          ‹
                        </button>
                        <div className="text-sm font-extrabold text-white">
                          {calendarCursor.year}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setCalendarCursor((prev) => ({ ...prev, year: prev.year + 1 }))
                          }
                          className="w-9 h-9 rounded-xl bg-[#0B0F14] border border-[#1E2733] text-slate-200 flex items-center justify-center font-bold"
                        >
                          ›
                        </button>
                      </div>

                      {/* Balkendiagramm */}
                      <div className="pt-2">
                        <div className="flex gap-2">
                          {/* Y-Achse */}
                          <div className="flex flex-col justify-between text-[10px] font-bold text-slate-500 h-40 pr-1 text-right tabular-nums">
                            <span>{calendarYearStats.yAxisMax}</span>
                            <span>{Math.round((calendarYearStats.yAxisMax * 3) / 4)}</span>
                            <span>{Math.round(calendarYearStats.yAxisMax / 2)}</span>
                            <span>{Math.round(calendarYearStats.yAxisMax / 4)}</span>
                            <span>0</span>
                          </div>

                          {/* 12 Balken */}
                          <div className="flex-1 flex flex-col">
                            <div className="h-40 grid grid-cols-12 gap-1.5 items-end border-b border-[#253142] pb-0.5 relative">
                              {calendarYearStats.monthly.map((count, mIdx) => {
                                const heightPct =
                                  calendarYearStats.yAxisMax > 0
                                    ? Math.min(100, (count / calendarYearStats.yAxisMax) * 100)
                                    : 0;
                                return (
                                  <button
                                    type="button"
                                    key={mIdx}
                                    onClick={() => {
                                      setCalendarCursor((prev) => ({ ...prev, month: mIdx }));
                                      setCalendarSubTab('monat');
                                    }}
                                    title={`${MONTH_SHORT[mIdx]}: ${count} Trainings`}
                                    className="h-full flex items-end justify-center group"
                                  >
                                    <div
                                      style={{ height: count > 0 ? `${Math.max(8, heightPct)}%` : '0%' }}
                                      className="w-full rounded-t bg-emerald-600 group-hover:bg-emerald-400 transition-all"
                                    />
                                  </button>
                                );
                              })}
                            </div>
                            <div className="grid grid-cols-12 gap-1.5 pt-1.5 text-center">
                              {MONTH_INITIALS.map((label, idx) => (
                                <span key={idx} className="text-[10px] font-bold text-slate-400">
                                  {label}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Jahres-Summen */}
                    <div className="bg-[#131922] border border-[#1E2733] rounded-2xl divide-y divide-[#1E2733]">
                      <div className="px-4 py-3.5 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-200">
                          Trainings dieses Jahr
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-base font-extrabold text-white tabular-nums">
                          {calendarYearStats.thisYearTotal >= calendarYearStats.lastYearTotal &&
                            calendarYearStats.thisYearTotal > 0 && (
                              <span className="text-emerald-400 text-xs">↑</span>
                            )}
                          <span>{calendarYearStats.thisYearTotal}</span>
                        </span>
                      </div>
                      <div className="px-4 py-3.5 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-400">
                          Trainings im letzten Jahr
                        </span>
                        <span className="text-base font-bold text-slate-300 tabular-nums">
                          {calendarYearStats.lastYearTotal}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          ) : (
            <>
              {/* ==================== TAB 1: HOME ==================== */}
              {activeTab === 'home' && (
                <div className="space-y-5">
                  <div className="pt-2">
                    <p className="text-xs font-semibold text-slate-400">Willkommen zurück</p>
                    <h1 className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
                      Herzlich Willkommen, Sascha
                    </h1>
                  </div>

                  {/* Aktives Training Banner */}
                  {activeWorkout && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('training')}
                      className={`w-full text-left bg-[#131922] border ${liveTrophyMeta.border} rounded-2xl p-4 space-y-2.5 transition active:scale-[0.99]`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] uppercase tracking-wider font-extrabold text-emerald-400">
                          ● Aktives Training läuft
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${liveTrophyMeta.bg} border ${liveTrophyMeta.border} text-xs font-extrabold ${liveTrophyMeta.text} tabular-nums`}
                        >
                          <span>
                            {liveStats.totalDumbbells} / {liveStats.target}
                          </span>
                          <DumbbellScoreIcon
                            active
                            trophyKey={liveStats.trophyKey}
                            className="w-3.5 h-3.5"
                          />
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold">
                          {activeWorkout.day}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-sky-500/12 border border-sky-500/30 text-sky-300 text-[11px] font-semibold tabular-nums">
                          {activeWorkout.dateNumeric}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-500/15 border border-slate-500/30 text-slate-300 text-[11px] font-semibold tabular-nums">
                          ab {activeWorkout.startTime}
                        </span>
                      </div>
                    </button>
                  )}

                  {/* Trophäen-Kasten */}
                  <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-extrabold text-white">Trophäen</h2>
                      <span className="text-[11px] text-slate-400">Antippen für Regeln</span>
                    </div>

                    <div className="grid grid-cols-5 gap-1.5">
                      {TROPHY_ORDER.map((key) => {
                        const meta = TROPHY_META[key];
                        const isSelected = selectedTrophyInfo === key;
                        return (
                          <button
                            type="button"
                            key={key}
                            onClick={() =>
                              setSelectedTrophyInfo((curr) => (curr === key ? null : key))
                            }
                            className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-xl border transition ${
                              isSelected
                                ? `${meta.bg} ${meta.border}`
                                : 'bg-[#0B0F14] border-[#1E2733] hover:border-slate-600'
                            }`}
                          >
                            <TrophyBadgeIcon trophyKey={key} className="w-7 h-7" />
                            <span className="text-xs font-extrabold text-white tabular-nums">
                              {trophyCounts[key]}
                            </span>
                            <span className="text-[9px] font-semibold text-slate-400 truncate max-w-full">
                              {meta.shortLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedTrophyInfo && (
                      <div
                        className={`px-3 py-2 rounded-xl ${TROPHY_META[selectedTrophyInfo].bg} border ${TROPHY_META[selectedTrophyInfo].border} text-xs`}
                      >
                        <span className={`font-bold ${TROPHY_META[selectedTrophyInfo].text}`}>
                          {TROPHY_META[selectedTrophyInfo].label}:
                        </span>{' '}
                        <span className="text-slate-200">
                          {TROPHY_META[selectedTrophyInfo].rule}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Version & Copyright */}
                  <div className="pt-3 pb-1 text-center space-y-0.5">
                    <div className="text-[11px] font-bold text-slate-500">
                      Version {APP_VERSION}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Copyright by Sascha Kricke
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== TAB 2: TRAINING ==================== */}
              {activeTab === 'training' && (
                <div>
                  {/* 2A: Abschluss-Zusammenfassung direkt nach Training beenden */}
                  {!activeWorkout && justCompletedSnapshot && (
                    <WorkoutSummaryCard
                      workout={justCompletedSnapshot}
                      backLabel="Zu den Trainingstagen"
                      onBack={() => setJustCompletedSnapshot(null)}
                    />
                  )}

                  {/* 2B: Trainingstag-Auswahl (Push, Pull, Beine, Individuell) */}
                  {!activeWorkout && !justCompletedSnapshot && (
                    <div className="space-y-4">
                      <div>
                        <h1 className="text-xl font-extrabold text-white">Training starten</h1>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Wähle deinen heutigen Trainingstag.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        {TRAINING_DAYS.map((day) => {
                          const count =
                            day === 'Individuell'
                              ? exercises.length
                              : exercises.filter((e) => isExerciseInCategory(e, day)).length;
                          const target = targetDumbbells[day] ?? 45;

                          return (
                            <button
                              type="button"
                              key={day}
                              onClick={() => startWorkout(day)}
                              className="w-full text-left bg-[#131922] border border-[#1E2733] hover:border-emerald-500/55 rounded-2xl p-4 flex items-center justify-between gap-3 transition active:scale-[0.99]"
                            >
                              <div className="space-y-2">
                                <div className="text-base font-extrabold text-white">{day}</div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2.5 py-1 rounded-lg bg-[#0B0F14] border border-[#253142] text-xs font-bold text-slate-300">
                                    {count} Übungen
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400/12 border border-amber-400/35 text-xs font-extrabold text-amber-300">
                                    <span>Ziel: {target}</span>
                                    <DumbbellScoreIcon
                                      active
                                      trophyKey="gold"
                                      className="w-3.5 h-3.5"
                                    />
                                  </span>
                                </div>
                              </div>
                              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center text-lg font-bold shrink-0">
                                ›
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 2C: Live-Ergebnisse während des Trainings (klickbar -> zurück in Übung) */}
                  {activeWorkout && showResultsView && (
                    <div className="space-y-4">
                      <button
                        type="button"
                        onClick={() => setShowResultsView(false)}
                        className="px-3 py-1.5 rounded-xl bg-[#131922] border border-[#1E2733] text-xs font-bold text-slate-200 hover:border-emerald-500/50 transition"
                      >
                        ← Zurück zu {activeWorkout.day}
                      </button>

                      <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h1 className="text-lg font-extrabold text-white">Live-Ergebnisse</h1>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${liveTrophyMeta.bg} border ${liveTrophyMeta.border} text-xs font-extrabold ${liveTrophyMeta.text} tabular-nums`}
                          >
                            <span>
                              {liveStats.totalDumbbells} / {liveStats.target}
                            </span>
                            <DumbbellScoreIcon
                              active
                              trophyKey={liveStats.trophyKey}
                              className="w-3.5 h-3.5"
                            />
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold">
                            {activeWorkout.day}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-sky-500/12 border border-sky-500/30 text-sky-300 text-[11px] font-semibold tabular-nums">
                            {activeWorkout.dateNumeric}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-500/15 border border-slate-500/30 text-slate-300 text-[11px] font-semibold tabular-nums">
                            ab {activeWorkout.startTime}
                          </span>
                        </div>
                      </div>

                      {(() => {
                        const started = activeWorkoutExercises.filter((ex) => {
                          const prog = getExerciseProgress(activeWorkout.entries?.[ex.id], ex);
                          return prog.status !== 'idle';
                        });

                        if (started.length === 0) {
                          return (
                            <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-6 text-center text-xs text-slate-400">
                              Du hast heute noch keinen Satz abgehakt.
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-2.5">
                            <p className="text-[11px] text-slate-400">
                              Tippe eine Übung an, um direkt Werte anzupassen oder Sätze zu ergänzen.
                            </p>
                            {started.map((ex) => {
                              const entry = activeWorkout.entries[ex.id];
                              const prog = getExerciseProgress(entry, ex);
                              return (
                                <button
                                  type="button"
                                  key={ex.id}
                                  onClick={() => {
                                    setShowResultsView(false);
                                    setSelectedExerciseId(ex.id);
                                  }}
                                  className={`w-full text-left bg-[#131922] border rounded-2xl p-3.5 space-y-2 transition ${
                                    prog.status === 'completed'
                                      ? 'border-emerald-500/40 hover:border-emerald-400'
                                      : 'border-amber-400/40 hover:border-amber-300'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span
                                        className={`w-2 h-2 rounded-full shrink-0 ${
                                          prog.status === 'completed'
                                            ? 'bg-emerald-400'
                                            : 'bg-amber-400'
                                        }`}
                                      />
                                      <span className="text-sm font-bold text-white truncate">
                                        {ex.name}
                                      </span>
                                    </div>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400/12 border border-amber-400/30 text-xs font-extrabold text-amber-300 shrink-0 tabular-nums">
                                      <span>{prog.dumbbells}</span>
                                      <DumbbellScoreIcon
                                        active
                                        trophyKey="gold"
                                        className="w-3.5 h-3.5"
                                      />
                                    </span>
                                  </div>

                                  {entry.type === 'time' ? (
                                    <div className="inline-flex px-2.5 py-1 rounded-lg bg-[#0B0F14] border border-[#253142] text-xs font-bold text-slate-200">
                                      {entry.minutes} Min
                                    </div>
                                  ) : entry.type === 'combo' ? (
                                    <div className="space-y-1">
                                      {entry.comboSets
                                        .filter((cs) => cs.completed)
                                        .map((cs, cIdx) => (
                                          <div
                                            key={cIdx}
                                            className="px-2.5 py-1 rounded-lg bg-[#0B0F14] border border-[#253142] text-[11px] text-slate-300"
                                          >
                                            <span className="font-bold text-white">
                                              {cIdx + 1}. Kombi:
                                            </span>{' '}
                                            {cs.subRows
                                              .map((sr) => `${sr.label} ${sr.reps}×${sr.weight}kg`)
                                              .join(' · ')}
                                          </div>
                                        ))}
                                    </div>
                                  ) : (
                                    <div className="flex flex-wrap gap-1.5">
                                      {entry.sets
                                        .filter((s) => s.completed)
                                        .map((s, sIdx) => (
                                          <span
                                            key={sIdx}
                                            className="px-2.5 py-1 rounded-lg bg-[#0B0F14] border border-[#253142] text-xs font-bold text-slate-200 tabular-nums"
                                          >
                                            {s.reps} × {s.weight} kg
                                          </span>
                                        ))}
                                    </div>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        );
                      })()}

                      <button
                        type="button"
                        onClick={() => setConfirmFinishModal(true)}
                        className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-sm font-extrabold transition"
                      >
                        Training beenden
                      </button>
                    </div>
                  )}

                  {/* 2D: Übungs-Detailansicht */}
                  {activeWorkout && !showResultsView && selectedExercise && (() => {
                    const entry =
                      activeWorkout.entries?.[selectedExercise.id] ||
                      createWorkoutEntryFromExercise(selectedExercise);
                    const prog = getExerciseProgress(entry, selectedExercise);
                    const stdSubtitle =
                      selectedExercise.type === 'time'
                        ? `Minimalzeit: ${entry.targetMinutes ?? 15} Min`
                        : selectedExercise.type === 'combo'
                        ? `${entry.standardCount || 2} Kombi-Sätze`
                        : `${entry.standardCount || 3} Standardsätze`;

                    return (
                      <div className="space-y-4">
                        <button
                          type="button"
                          onClick={() => setSelectedExerciseId(null)}
                          className="px-3 py-1.5 rounded-xl bg-[#131922] border border-[#1E2733] text-xs font-bold text-slate-200 hover:border-emerald-500/50 transition"
                        >
                          ← Zurück zu {activeWorkout.day}
                        </button>

                        {/* Titel + Standardsätze + Goldener Übungszähler */}
                        <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-4 space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-11 h-11 rounded-xl bg-[#0B0F14] border border-[#253142] flex items-center justify-center text-slate-200 shrink-0">
                                <ExerciseIcon iconKey={selectedExercise.iconKey} className="w-7 h-7" />
                              </div>
                              <div className="min-w-0">
                                <h1 className="text-lg font-extrabold text-white leading-tight">
                                  {selectedExercise.name}
                                </h1>
                                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                  <span className="px-2 py-0.5 rounded-md bg-[#0B0F14] border border-[#253142] text-[11px] font-semibold text-slate-300">
                                    {stdSubtitle}
                                  </span>
                                  {getCategoryBadges(selectedExercise).map((cat) => (
                                    <span
                                      key={cat}
                                      className="px-2 py-0.5 rounded-md bg-emerald-500/12 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300"
                                    >
                                      {cat}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-400/12 border border-amber-400/35 text-xs font-extrabold text-amber-300 shrink-0 tabular-nums">
                              <span>{prog.dumbbells}</span>
                              <DumbbellScoreIcon active trophyKey="gold" className="w-4 h-4" />
                            </div>
                          </div>

                          {/* Bemerkung direkt unter dem Titel */}
                          {selectedExercise.note && (
                            <div className="px-3 py-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-xs text-sky-200 leading-relaxed">
                              <span className="font-bold text-sky-300">Hinweis: </span>
                              {selectedExercise.note}
                            </div>
                          )}
                        </div>

                        {/* Ausführung (standardmäßig eingeklappt) */}
                        <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-3 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-slate-200">
                              Ausführung
                            </span>
                            <div className="flex items-center gap-1.5">
                              {showAnimExpanded && (
                                <button
                                  type="button"
                                  onClick={() => setAnimPaused((p) => !p)}
                                  className="px-2.5 py-1 rounded-lg bg-[#0B0F14] border border-[#253142] text-[11px] font-bold text-slate-200"
                                >
                                  {animPaused ? 'Start' : 'Pause'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setShowAnimExpanded((e) => !e)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/12 border border-emerald-500/35 text-[11px] font-bold text-emerald-300"
                              >
                                {showAnimExpanded ? 'Einklappen' : 'Ausklappen'}
                              </button>
                            </div>
                          </div>

                          {showAnimExpanded && (
                            <ExerciseAnimation
                              iconKey={selectedExercise.iconKey}
                              paused={animPaused}
                            />
                          )}
                        </div>

                        {/* SÄTZE: STANDARD */}
                        {entry.type === 'standard' && (
                          <div className="space-y-2.5">
                            {entry.sets.map((s, idx) => {
                              const hasSoll =
                                s.targetReps !== '' &&
                                s.targetReps !== undefined &&
                                s.targetWeight !== '' &&
                                s.targetWeight !== undefined;
                              return (
                                <div
                                  key={idx}
                                  className={`rounded-2xl border p-3.5 space-y-2.5 transition ${
                                    s.completed
                                      ? 'bg-emerald-500/8 border-emerald-500/45'
                                      : 'bg-[#131922] border-[#1E2733]'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-xs font-extrabold text-white">
                                        {idx + 1}. Satz
                                      </span>
                                      <span className="px-2 py-0.5 rounded-md bg-[#0B0F14] border border-[#253142] text-[11px] font-bold text-slate-300 tabular-nums">
                                        SOLL:{' '}
                                        {hasSoll ? `${s.targetReps} × ${s.targetWeight} kg` : 'offen'}
                                      </span>
                                    </div>

                                    {/* Immer 3 Hanteln vorab (gold bei Aktivierung) */}
                                    <div className="flex items-center gap-1">
                                      {[1, 2, 3].map((n) => (
                                        <DumbbellScoreIcon
                                          key={n}
                                          active={s.completed && s.dumbbells >= n}
                                          trophyKey="gold"
                                          className="w-4 h-4"
                                        />
                                      ))}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 flex items-center bg-[#0B0F14] border border-[#253142] focus-within:border-emerald-500 rounded-xl px-3 py-2">
                                      <input
                                        type="text"
                                        inputMode="numeric"
                                        value={s.reps}
                                        placeholder="0"
                                        onFocus={(e) => e.target.select()}
                                        onClick={(e) => e.target.select()}
                                        onChange={(e) =>
                                          updateStandardSetField(
                                            selectedExercise.id,
                                            idx,
                                            'reps',
                                            e.target.value
                                          )
                                        }
                                        className="w-full bg-transparent text-sm font-extrabold text-white focus:outline-none tabular-nums"
                                      />
                                      <span className="text-[11px] text-slate-400 font-semibold ml-1">
                                        Wdh
                                      </span>
                                    </div>

                                    <div className="flex-1 flex items-center bg-[#0B0F14] border border-[#253142] focus-within:border-emerald-500 rounded-xl px-3 py-2">
                                      <input
                                        type="text"
                                        inputMode="decimal"
                                        value={s.weight}
                                        placeholder="0"
                                        onFocus={(e) => e.target.select()}
                                        onClick={(e) => e.target.select()}
                                        onChange={(e) =>
                                          updateStandardSetField(
                                            selectedExercise.id,
                                            idx,
                                            'weight',
                                            e.target.value
                                          )
                                        }
                                        className="w-full bg-transparent text-sm font-extrabold text-white focus:outline-none tabular-nums"
                                      />
                                      <span className="text-[11px] text-slate-400 font-semibold ml-1">
                                        kg
                                      </span>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleStandardSetComplete(selectedExercise.id, idx)
                                      }
                                      className={`w-11 h-11 rounded-xl border flex items-center justify-center text-base font-extrabold shrink-0 transition ${
                                        s.completed
                                          ? 'bg-emerald-500 border-emerald-400 text-[#05140E]'
                                          : 'bg-[#0B0F14] border-[#253142] text-slate-400 hover:border-emerald-500/60 hover:text-emerald-300'
                                      }`}
                                      aria-label="Satz abhaken"
                                    >
                                      ✓
                                    </button>
                                  </div>
                                </div>
                              );
                            })}

                            <button
                              type="button"
                              onClick={() => addExtraStandardSet(selectedExercise.id)}
                              className="w-full py-2.5 rounded-xl border border-dashed border-[#2A384B] hover:border-emerald-500/60 text-xs font-bold text-slate-300 hover:text-emerald-300 transition"
                            >
                              + Satz hinzufügen
                            </button>
                          </div>
                        )}

                        {/* SÄTZE: KOMBI (BAUCH MASCHINE) */}
                        {entry.type === 'combo' && (
                          <div className="space-y-3">
                            {entry.comboSets.map((cs, cIdx) => (
                              <div
                                key={cIdx}
                                className={`rounded-2xl border p-3.5 space-y-2.5 transition ${
                                  cs.completed
                                    ? 'bg-emerald-500/8 border-emerald-500/45'
                                    : 'bg-[#131922] border-[#1E2733]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-extrabold text-white">
                                    {cIdx + 1}. Satz (Kombi)
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1">
                                      {[1, 2, 3].map((n) => (
                                        <DumbbellScoreIcon
                                          key={n}
                                          active={cs.completed && cs.dumbbells >= n}
                                          trophyKey="gold"
                                          className="w-4 h-4"
                                        />
                                      ))}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleComboComplete(selectedExercise.id, cIdx)
                                      }
                                      className={`w-9 h-9 rounded-xl border flex items-center justify-center text-sm font-extrabold transition ${
                                        cs.completed
                                          ? 'bg-emerald-500 border-emerald-400 text-[#05140E]'
                                          : 'bg-[#0B0F14] border-[#253142] text-slate-400'
                                      }`}
                                    >
                                      ✓
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-1.5">
                                  {cs.subRows.map((sr, rIdx) => (
                                    <div
                                      key={rIdx}
                                      className="grid grid-cols-12 items-center gap-1.5 bg-[#0B0F14] border border-[#1E2733] rounded-xl px-2.5 py-2"
                                    >
                                      <div className="col-span-5 min-w-0">
                                        <div className="text-xs font-bold text-slate-200 truncate">
                                          {sr.label}
                                        </div>
                                        <div className="text-[10px] text-slate-500 tabular-nums">
                                          SOLL: {sr.targetReps} × {sr.targetWeight} kg
                                        </div>
                                      </div>
                                      <div className="col-span-3 flex items-center bg-[#131922] border border-[#253142] rounded-lg px-2 py-1">
                                        <input
                                          type="text"
                                          inputMode="numeric"
                                          value={sr.reps}
                                          onFocus={(e) => e.target.select()}
                                          onClick={(e) => e.target.select()}
                                          onChange={(e) =>
                                            updateComboField(
                                              selectedExercise.id,
                                              cIdx,
                                              rIdx,
                                              'reps',
                                              e.target.value
                                            )
                                          }
                                          className="w-full bg-transparent text-xs font-extrabold text-white text-center focus:outline-none tabular-nums"
                                        />
                                      </div>
                                      <div className="col-span-4 flex items-center bg-[#131922] border border-[#253142] rounded-lg px-2 py-1">
                                        <input
                                          type="text"
                                          inputMode="decimal"
                                          value={sr.weight}
                                          onFocus={(e) => e.target.select()}
                                          onClick={(e) => e.target.select()}
                                          onChange={(e) =>
                                            updateComboField(
                                              selectedExercise.id,
                                              cIdx,
                                              rIdx,
                                              'weight',
                                              e.target.value
                                            )
                                          }
                                          className="w-full bg-transparent text-xs font-extrabold text-white text-center focus:outline-none tabular-nums"
                                        />
                                        <span className="text-[10px] text-slate-400 ml-0.5">kg</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}

                            <button
                              type="button"
                              onClick={() => addExtraComboSet(selectedExercise.id)}
                              className="w-full py-2.5 rounded-xl border border-dashed border-[#2A384B] hover:border-emerald-500/60 text-xs font-bold text-slate-300 hover:text-emerald-300 transition"
                            >
                              + Kombi-Satz hinzufügen
                            </button>
                          </div>
                        )}

                        {/* ZEIT-ÜBUNG (LAUFBAND) */}
                        {entry.type === 'time' && (
                          <div
                            className={`rounded-2xl border p-4 space-y-3 ${
                              prog.status === 'completed'
                                ? 'bg-emerald-500/8 border-emerald-500/45'
                                : prog.status === 'in_progress'
                                ? 'bg-amber-500/8 border-amber-400/45'
                                : 'bg-[#131922] border-[#1E2733]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2.5 py-1 rounded-lg bg-[#0B0F14] border border-[#253142] text-xs font-bold text-slate-300">
                                SOLL: {entry.targetMinutes} Min
                              </span>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3].map((n) => (
                                  <DumbbellScoreIcon
                                    key={n}
                                    active={entry.completed && entry.dumbbells >= n}
                                    trophyKey="gold"
                                    className="w-4 h-4"
                                  />
                                ))}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <div className="flex-1 flex items-center bg-[#0B0F14] border border-[#253142] focus-within:border-emerald-500 rounded-xl px-3 py-2.5">
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={entry.minutes}
                                  onFocus={(e) => e.target.select()}
                                  onClick={(e) => e.target.select()}
                                  onChange={(e) =>
                                    updateTimeMinutes(selectedExercise.id, e.target.value)
                                  }
                                  className="w-full bg-transparent text-base font-extrabold text-white focus:outline-none tabular-nums"
                                />
                                <span className="text-xs text-slate-400 font-bold ml-1">Min</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleTimeComplete(selectedExercise.id)}
                                className={`w-12 h-12 rounded-xl border flex items-center justify-center text-base font-extrabold transition ${
                                  entry.completed
                                    ? 'bg-emerald-500 border-emerald-400 text-[#05140E]'
                                    : 'bg-[#0B0F14] border-[#253142] text-slate-400'
                                }`}
                              >
                                ✓
                              </button>
                            </div>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => setSelectedExerciseId(null)}
                          className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-sm font-extrabold transition"
                        >
                          Übung abschließen
                        </button>
                      </div>
                    );
                  })()}

                  {/* 2E: Kachel-Übersicht des aktiven Trainingstages */}
                  {activeWorkout && !showResultsView && !selectedExercise && (
                    <div className="space-y-4">
                      {/* Header-Boxen (farblich getrennt) */}
                      <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-3.5 space-y-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-extrabold">
                            {activeWorkout.day}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-sky-500/12 border border-sky-500/30 text-sky-300 text-xs font-semibold tabular-nums">
                            {activeWorkout.dateNumeric}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-slate-500/15 border border-slate-500/30 text-slate-300 text-xs font-semibold tabular-nums">
                            ab {activeWorkout.startTime}
                          </span>
                        </div>

                        {/* Fortschrittsleiste: X von Y Hanteln gesammelt (in Trophäen-Farbe) */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-300">
                              <span className={liveTrophyMeta.text}>
                                {liveStats.totalDumbbells}
                              </span>{' '}
                              von {liveStats.target} Hanteln gesammelt
                            </span>
                            <span className={`font-extrabold ${liveTrophyMeta.text}`}>
                              {liveTrophyMeta.shortLabel}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-[#0B0F14] border border-[#1E2733] overflow-hidden">
                            <div
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.round((liveStats.totalDumbbells / liveStats.target) * 100)
                                )}%`,
                              }}
                              className={`h-full rounded-full transition-all duration-300 ${liveTrophyMeta.bar}`}
                            />
                          </div>
                        </div>
                      </div>

                      {/* 3er Kachel-Raster */}
                      <div className="grid grid-cols-3 gap-2.5">
                        {activeWorkoutExercises.map((ex) => {
                          const entry = activeWorkout.entries?.[ex.id];
                          const prog = getExerciseProgress(entry, ex);
                          const isDone = prog.status === 'completed';
                          const isStarted = prog.status === 'in_progress';

                          return (
                            <button
                              type="button"
                              key={ex.id}
                              onClick={() => setSelectedExerciseId(ex.id)}
                              className={`relative aspect-square rounded-2xl border p-2 flex flex-col items-center justify-center gap-1.5 text-center transition active:scale-[0.97] ${
                                isDone
                                  ? 'bg-emerald-500/12 border-emerald-500/55'
                                  : isStarted
                                  ? 'bg-amber-400/10 border-amber-400/55'
                                  : 'bg-[#131922] border-[#1E2733] hover:border-slate-500'
                              }`}
                            >
                              {/* Status oben links (größer) */}
                              {isDone && (
                                <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-emerald-500 text-[#05140E] text-xs font-black flex items-center justify-center">
                                  ✓
                                </span>
                              )}
                              {isStarted && (
                                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-400/45 text-[10px] font-extrabold text-amber-300 tabular-nums">
                                  {ex.type === 'time'
                                    ? `${prog.minutesLogged} Min`
                                    : `${prog.doneCount}/${prog.requiredCount}`}
                                </span>
                              )}

                              {/* Gesammelte Hanteln oben rechts (immer Gold) */}
                              {prog.dumbbells > 0 && (
                                <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#0B0F14]/90 border border-amber-400/35 text-[11px] font-extrabold text-amber-300 tabular-nums">
                                  <span>{prog.dumbbells}</span>
                                  <DumbbellScoreIcon
                                    active
                                    trophyKey="gold"
                                    className="w-3 h-3"
                                  />
                                </span>
                              )}

                              <div
                                className={`mt-2 ${
                                  isDone
                                    ? 'text-emerald-300'
                                    : isStarted
                                    ? 'text-amber-300'
                                    : 'text-slate-300'
                                }`}
                              >
                                <ExerciseIcon iconKey={ex.iconKey} className="w-8 h-8" />
                              </div>

                              <span className="text-[11px] font-bold text-slate-100 leading-tight line-clamp-2 px-0.5">
                                {ex.name}
                              </span>
                            </button>
                          );
                        })}

                        {/* Zusatz-Kachel 1: Übung hinzufügen (für heute) */}
                        <button
                          type="button"
                          onClick={() => setShowAddExistingModal(true)}
                          className="aspect-square rounded-2xl border border-dashed border-[#2C3A4E] bg-[#10161E] hover:border-emerald-500/60 p-2 flex flex-col items-center justify-center gap-1.5 text-center transition active:scale-[0.97]"
                        >
                          <span className="w-8 h-8 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-emerald-400 flex items-center justify-center text-lg font-bold">
                            +
                          </span>
                          <span className="text-[11px] font-bold text-slate-300 leading-tight">
                            Übung hinzufügen
                          </span>
                        </button>

                        {/* Zusatz-Kachel 2: Übung erstellen (neu & unkategorisiert) */}
                        <button
                          type="button"
                          onClick={() => setShowCreateTodayModal(true)}
                          className="aspect-square rounded-2xl border border-dashed border-[#2C3A4E] bg-[#10161E] hover:border-sky-500/60 p-2 flex flex-col items-center justify-center gap-1.5 text-center transition active:scale-[0.97]"
                        >
                          <span className="w-8 h-8 rounded-xl bg-sky-500/12 border border-sky-500/35 text-sky-300 flex items-center justify-center text-sm font-bold">
                            ✎
                          </span>
                          <span className="text-[11px] font-bold text-slate-300 leading-tight">
                            Übung erstellen
                          </span>
                        </button>
                      </div>

                      {/* Aktions-Buttons unter den Kacheln */}
                      <div className="space-y-2.5 pt-1">
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setShowResultsView(true)}
                            className="py-3 rounded-xl bg-[#131922] border border-[#253142] hover:border-slate-500 text-slate-100 text-xs font-extrabold transition"
                          >
                            Ergebnisse
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmFinishModal(true)}
                            className="py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-xs font-extrabold transition"
                          >
                            Training beenden
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setConfirmAbortModal(true)}
                          className="w-full py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/15 text-rose-300 text-xs font-bold transition"
                        >
                          Training abbrechen
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ==================== TAB 3: STATISTIK ==================== */}
              {activeTab === 'statistik' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h1 className="text-xl font-extrabold text-white">Statistik</h1>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Ausbau folgt in Phase 3 – alle Daten werden bereits erfasst.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCalendarView(true);
                        setCalendarDetailWorkout(null);
                      }}
                      className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold shrink-0"
                    >
                      Kalender
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-3.5">
                      <div className="text-[11px] font-bold text-slate-400">Abgeschlossen</div>
                      <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                        {completedWorkouts.length}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">Trainings</div>
                    </div>
                    <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-3.5">
                      <div className="text-[11px] font-bold text-slate-400">Gesamt-Hanteln</div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-2xl font-extrabold text-amber-300 tabular-nums">
                          {completedWorkouts.reduce((sum, wk) => sum + (wk.totalDumbbells || 0), 0)}
                        </span>
                        <DumbbellScoreIcon active trophyKey="gold" className="w-5 h-5" />
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">über alle Einheiten</div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <h2 className="text-sm font-extrabold text-white">Trainings-Historie</h2>
                    {completedWorkouts.length === 0 ? (
                      <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-5 text-center text-xs text-slate-400">
                        Noch keine Einträge vorhanden.
                      </div>
                    ) : (
                      completedWorkouts.map((wk) => {
                        const tKey =
                          wk.trophyKey ||
                          wk.trophy?.key ||
                          calculateTrophy(wk.totalDumbbells ?? 0, wk.target ?? 45).key;
                        const tMeta = TROPHY_META[tKey] || TROPHY_META.versager;

                        return (
                          <button
                            type="button"
                            key={wk.id}
                            onClick={() => setViewingHistoryWorkout(wk)}
                            className="w-full text-left bg-[#131922] border border-[#1E2733] hover:border-emerald-500/45 rounded-2xl p-3.5 flex items-center justify-between gap-3 transition"
                          >
                            <div className="space-y-2 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-extrabold">
                                  {wk.day}
                                </span>
                                {wk.dateNumeric && (
                                  <span className="px-2 py-0.5 rounded-md bg-sky-500/12 border border-sky-500/30 text-sky-300 text-[11px] font-semibold tabular-nums">
                                    {wk.dateNumeric}
                                  </span>
                                )}
                                {wk.startTime && (
                                  <span className="px-2 py-0.5 rounded-md bg-slate-500/15 border border-slate-500/30 text-slate-300 text-[11px] font-semibold tabular-nums">
                                    {wk.startTime}
                                    {wk.endTime ? ` - ${wk.endTime}` : ''}
                                  </span>
                                )}
                                {wk.duration && (
                                  <span className="px-2 py-0.5 rounded-md bg-violet-500/12 border border-violet-500/30 text-violet-300 text-[11px] font-semibold tabular-nums">
                                    {wk.duration}
                                  </span>
                                )}
                              </div>
                              <div
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ${tMeta.bg} border ${tMeta.border}`}
                              >
                                <span className={`text-xs font-extrabold tabular-nums ${tMeta.text}`}>
                                  {wk.totalDumbbells} / {wk.target}
                                </span>
                                <DumbbellScoreIcon
                                  active
                                  trophyKey={tKey}
                                  className="w-3.5 h-3.5"
                                />
                              </div>
                            </div>
                            <div className="w-11 h-11 rounded-full bg-[#0B0F14] border border-[#1E2733] flex items-center justify-center shrink-0">
                              <TrophyBadgeIcon trophyKey={tKey} className="w-9 h-9" />
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* ==================== TAB 4: EINSTELLUNGEN ==================== */}
              {activeTab === 'einstellungen' && (
                <div className="space-y-4">
                  {/* Übersicht der Einstellungs-Bereiche */}
                  {settingsSection === null && (
                    <div className="space-y-4">
                      <div>
                        <h1 className="text-xl font-extrabold text-white">Einstellungen</h1>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Wähle einen Bereich zum Bearbeiten.
                        </p>
                      </div>

                      <div className="space-y-3">
                        {/* Bereich 1: Gewicht */}
                        <button
                          type="button"
                          onClick={() => setSettingsSection('gewicht')}
                          className="w-full text-left bg-[#131922] border border-[#1E2733] hover:border-emerald-500/50 rounded-2xl p-4 flex items-center justify-between gap-3 transition active:scale-[0.99]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-sky-500/12 border border-sky-500/35 text-sky-300 flex items-center justify-center shrink-0">
                              <svg
                                className="w-5 h-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M3 17l5-5 4 3 9-9" />
                                <path d="M16 6h5v5" />
                              </svg>
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-extrabold text-white">Gewicht</div>
                              <div className="text-xs text-slate-400 mt-0.5 truncate">
                                {latestWeightEntry
                                  ? `Aktuell: ${formatWeightKg(latestWeightEntry.weight)} kg`
                                  : 'Körpergewicht & Verlauf erfassen'}
                              </div>
                            </div>
                          </div>
                          <span className="text-slate-400 text-lg font-bold shrink-0">›</span>
                        </button>

                        {/* Bereich 2: Ziele */}
                        <button
                          type="button"
                          onClick={() => setSettingsSection('ziele')}
                          className="w-full text-left bg-[#131922] border border-[#1E2733] hover:border-emerald-500/50 rounded-2xl p-4 flex items-center justify-between gap-3 transition active:scale-[0.99]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-amber-400/12 border border-amber-400/35 flex items-center justify-center shrink-0">
                              <DumbbellScoreIcon active trophyKey="gold" className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-extrabold text-white">Ziele</div>
                              <div className="text-xs text-slate-400 mt-0.5 truncate">
                                Hantel-Ziele je Trainingstag anpassen
                              </div>
                            </div>
                          </div>
                          <span className="text-slate-400 text-lg font-bold shrink-0">›</span>
                        </button>

                        {/* Bereich 2: Übungen bearbeiten */}
                        <button
                          type="button"
                          onClick={() => setSettingsSection('uebungen')}
                          className="w-full text-left bg-[#131922] border border-[#1E2733] hover:border-emerald-500/50 rounded-2xl p-4 flex items-center justify-between gap-3 transition active:scale-[0.99]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-emerald-400 flex items-center justify-center shrink-0">
                              <svg
                                className="w-5 h-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                              </svg>
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-extrabold text-white">
                                Übungen bearbeiten
                              </div>
                              <div className="text-xs text-slate-400 mt-0.5 truncate">
                                {exercises.length} Übungen suchen, filtern & Kategorien zuordnen
                              </div>
                            </div>
                          </div>
                          <span className="text-slate-400 text-lg font-bold shrink-0">›</span>
                        </button>

                        {/* Bereich 4: Import / Export */}
                        <button
                          type="button"
                          onClick={() => {
                            setImportError('');
                            setSettingsSection('backup');
                          }}
                          className="w-full text-left bg-[#131922] border border-[#1E2733] hover:border-emerald-500/50 rounded-2xl p-4 flex items-center justify-between gap-3 transition active:scale-[0.99]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-violet-500/12 border border-violet-500/35 text-violet-300 flex items-center justify-center shrink-0">
                              <svg
                                className="w-5 h-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                              </svg>
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-extrabold text-white">
                                Import / Export
                              </div>
                              <div className="text-xs text-slate-400 mt-0.5 truncate">
                                Daten sichern & auf neuem Gerät einspielen
                              </div>
                            </div>
                          </div>
                          <span className="text-slate-400 text-lg font-bold shrink-0">›</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Unterbereich: Gewicht */}
                  {settingsSection === 'gewicht' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSettingsSection(null)}
                          className="px-3 py-1.5 rounded-xl bg-[#131922] border border-[#1E2733] text-xs font-bold text-slate-200 hover:border-emerald-500/50 transition"
                        >
                          ← Einstellungen
                        </button>
                        <button
                          type="button"
                          onClick={openWeighModal}
                          className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-xs font-extrabold transition"
                        >
                          + Wiegen
                        </button>
                      </div>

                      {/* Aktuelles Gewicht + Aktienkurs-Grafik */}
                      <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-4 space-y-3.5">
                        <div className="flex items-end justify-between gap-2">
                          <div>
                            <div className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
                              Aktuelles Gewicht
                            </div>
                            <div className="text-3xl font-extrabold text-white tabular-nums mt-0.5">
                              {latestWeightEntry
                                ? `${formatWeightKg(latestWeightEntry.weight)} kg`
                                : '– kg'}
                            </div>
                          </div>
                          {latestWeightEntry && (
                            <span className="px-2.5 py-1 rounded-lg bg-[#0B0F14] border border-[#253142] text-[11px] font-semibold text-slate-300 tabular-nums">
                              Stand: {latestWeightEntry.dateNumeric}
                            </span>
                          )}
                        </div>

                        <WeightStockChart
                          entries={weightEntries}
                          range={weightRange}
                          selectedId={selectedWeightId}
                          onSelectPoint={setSelectedWeightId}
                        />

                        {/* Zeitraum-Filter wie bei Aktienkursen */}
                        <div className="grid grid-cols-4 gap-1.5">
                          {[
                            { id: '1M', label: '1M' },
                            { id: '3M', label: '3M' },
                            { id: '1J', label: '1J' },
                            { id: 'ALLE', label: 'Alle' },
                          ].map((r) => (
                            <button
                              type="button"
                              key={r.id}
                              onClick={() => setWeightRange(r.id)}
                              className={`py-1.5 rounded-xl text-xs font-bold border transition ${
                                weightRange === r.id
                                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                                  : 'bg-[#0B0F14] border-[#1E2733] text-slate-400 hover:text-white'
                              }`}
                            >
                              {r.label}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={openWeighModal}
                          className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-sm font-extrabold transition"
                        >
                          Wiegen
                        </button>
                      </div>

                      {/* Kennzahlen Tief / Hoch */}
                      {weightEntries.length > 0 && (
                        <div className="grid grid-cols-3 gap-2">
                          <div className="bg-[#131922] border border-[#1E2733] rounded-xl p-3 text-center">
                            <div className="text-[10px] font-bold uppercase text-slate-400">
                              Tief
                            </div>
                            <div className="text-sm font-extrabold text-white tabular-nums mt-0.5">
                              {formatWeightKg(
                                Math.min(...weightEntries.map((w) => Number(w.weight)))
                              )}{' '}
                              kg
                            </div>
                          </div>
                          <div className="bg-[#131922] border border-[#1E2733] rounded-xl p-3 text-center">
                            <div className="text-[10px] font-bold uppercase text-slate-400">
                              Hoch
                            </div>
                            <div className="text-sm font-extrabold text-white tabular-nums mt-0.5">
                              {formatWeightKg(
                                Math.max(...weightEntries.map((w) => Number(w.weight)))
                              )}{' '}
                              kg
                            </div>
                          </div>
                          <div className="bg-[#131922] border border-[#1E2733] rounded-xl p-3 text-center">
                            <div className="text-[10px] font-bold uppercase text-slate-400">
                              Einträge
                            </div>
                            <div className="text-sm font-extrabold text-white tabular-nums mt-0.5">
                              {weightEntries.length}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Historie aller Wiege-Einträge */}
                      {sortedWeightEntriesDesc.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">
                            Verlauf ({sortedWeightEntriesDesc.length})
                          </div>
                          <div className="space-y-1.5">
                            {sortedWeightEntriesDesc.map((entry, idx) => {
                              const prevEntry = sortedWeightEntriesDesc[idx + 1];
                              const delta = prevEntry
                                ? Number(entry.weight) - Number(prevEntry.weight)
                                : null;
                              return (
                                <div
                                  key={entry.id}
                                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#131922] border border-[#1E2733]"
                                >
                                  <div className="flex items-center gap-2.5">
                                    <span className="px-2 py-0.5 rounded-md bg-sky-500/12 border border-sky-500/30 text-sky-300 text-[11px] font-semibold tabular-nums">
                                      {entry.dateNumeric || isoToNumericDate(entry.dateISO)}
                                    </span>
                                    <span className="text-sm font-extrabold text-white tabular-nums">
                                      {formatWeightKg(entry.weight)} kg
                                    </span>
                                    {delta !== null && Math.abs(delta) >= 0.05 && (
                                      <span
                                        className={`text-[11px] font-bold tabular-nums ${
                                          delta > 0 ? 'text-emerald-400' : 'text-rose-400'
                                        }`}
                                      >
                                        {delta > 0 ? '+' : ''}
                                        {delta.toFixed(1).replace('.', ',')} kg
                                      </span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteWeight(entry.id)}
                                    className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-bold flex items-center justify-center shrink-0"
                                    aria-label="Eintrag löschen"
                                  >
                                    ✕
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Unterbereich 1: Ziele */}
                  {settingsSection === 'ziele' && (
                    <div className="space-y-4">
                      <button
                        type="button"
                        onClick={() => setSettingsSection(null)}
                        className="px-3 py-1.5 rounded-xl bg-[#131922] border border-[#1E2733] text-xs font-bold text-slate-200 hover:border-emerald-500/50 transition"
                      >
                        ← Einstellungen
                      </button>

                      <div>
                        <h1 className="text-xl font-extrabold text-white">Ziele</h1>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Lege die Ziel-Hanteln pro Trainingstag fest (gilt für zukünftige Trainings).
                        </p>
                      </div>

                      <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-4 space-y-2.5">
                        <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">
                          Ziel-Hanteln je Trainingstag
                        </div>
                        <div className="space-y-2">
                          {TRAINING_DAYS.map((day) => (
                            <div
                              key={day}
                              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1E2733]"
                            >
                              <span className="text-sm font-bold text-slate-100">{day}</span>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  value={targetDumbbells[day] ?? 45}
                                  onFocus={(e) => e.target.select()}
                                  onClick={(e) => e.target.select()}
                                  onChange={(e) =>
                                    handleUpdateTargetDumbbell(day, e.target.value)
                                  }
                                  className="w-16 px-2 py-1.5 rounded-lg bg-[#131922] border border-[#253142] text-sm font-extrabold text-amber-300 text-center focus:outline-none focus:border-emerald-500 tabular-nums"
                                />
                                <DumbbellScoreIcon
                                  active
                                  trophyKey="gold"
                                  className="w-4 h-4"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Unterbereich 2: Übungen bearbeiten */}
                  {settingsSection === 'uebungen' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSettingsSection(null)}
                          className="px-3 py-1.5 rounded-xl bg-[#131922] border border-[#1E2733] text-xs font-bold text-slate-200 hover:border-emerald-500/50 transition"
                        >
                          ← Einstellungen
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingExerciseModal({ mode: 'new' })}
                          className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-xs font-extrabold shrink-0 transition"
                        >
                          + Neue Übung
                        </button>
                      </div>

                      <div>
                        <h1 className="text-xl font-extrabold text-white">Übungen bearbeiten</h1>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Tippe eine Übung an, um Soll-Werte oder mehrere Kategorien anzupassen.
                        </p>
                      </div>

                      {/* Suchleiste über den Kategorie-Filtern */}
                      <div className="relative">
                        <svg
                          className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="11" cy="11" r="8" />
                          <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input
                          type="text"
                          value={settingsSearch}
                          onChange={(e) => setSettingsSearch(e.target.value)}
                          placeholder="Übung suchen..."
                          className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#131922] border border-[#253142] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                        />
                        {settingsSearch && (
                          <button
                            type="button"
                            onClick={() => setSettingsSearch('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg text-slate-400 hover:text-white text-xs font-bold flex items-center justify-center"
                            aria-label="Suche leeren"
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      {/* Kategorie-Filter & Übungsliste */}
                      <div className="space-y-3">
                        <div className="flex gap-1.5 overflow-x-auto pb-1">
                          {['Alle', ...BASE_CATEGORIES, 'Nicht zugeordnet'].map((cat) => (
                            <button
                              type="button"
                              key={cat}
                              onClick={() => setSettingsFilter(cat)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${
                                settingsFilter === cat
                                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                                  : 'bg-[#131922] border-[#1E2733] text-slate-400 hover:text-white'
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>

                        {(() => {
                          const q = settingsSearch.trim().toLowerCase();
                          const filtered = exercises.filter(
                            (ex) =>
                              isExerciseInCategory(ex, settingsFilter) &&
                              (!q || ex.name.toLowerCase().includes(q))
                          );

                          if (filtered.length === 0) {
                            return (
                              <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-6 text-center text-xs text-slate-400">
                                Keine passenden Übungen gefunden.
                              </div>
                            );
                          }

                          return (
                            <div className="space-y-2">
                              {filtered.map((ex) => (
                                <div
                                  key={ex.id}
                                  className="flex items-center gap-2 p-2.5 rounded-2xl bg-[#131922] border border-[#1E2733]"
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditingExerciseModal({ mode: 'edit', exercise: ex })
                                    }
                                    className="flex-1 flex items-center gap-3 min-w-0 text-left"
                                  >
                                    <div className="w-10 h-10 rounded-xl bg-[#0B0F14] border border-[#1E2733] flex items-center justify-center text-slate-300 shrink-0">
                                      <ExerciseIcon iconKey={ex.iconKey} className="w-6 h-6" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="text-sm font-bold text-white truncate">
                                        {ex.name}
                                      </div>
                                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                        {getCategoryBadges(ex).map((cat) => (
                                          <span
                                            key={cat}
                                            className="px-1.5 py-0.5 rounded bg-emerald-500/12 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300"
                                          >
                                            {cat}
                                          </span>
                                        ))}
                                        <span className="text-[10px] text-slate-500">
                                          {ex.type === 'time'
                                            ? `${ex.targetMinutes} Min`
                                            : ex.type === 'combo'
                                            ? `${ex.comboSets?.length || 2} Kombi-Sätze`
                                            : `${ex.sets?.length || 3} Sätze`}
                                        </span>
                                      </div>
                                    </div>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteExercise(ex)}
                                    className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-bold flex items-center justify-center shrink-0"
                                    aria-label="Übung löschen"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Unterbereich: Import / Export */}
                  {settingsSection === 'backup' && (
                    <div className="space-y-4">
                      <button
                        type="button"
                        onClick={() => setSettingsSection(null)}
                        className="px-3 py-1.5 rounded-xl bg-[#131922] border border-[#1E2733] text-xs font-bold text-slate-200 hover:border-emerald-500/50 transition"
                      >
                        ← Einstellungen
                      </button>

                      <div>
                        <h1 className="text-xl font-extrabold text-white">Import / Export</h1>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Sichere alle Trainings, Übungen, Ziele und Gewichtsdaten als Backup-Datei
                          oder spiele sie auf einem neuen Gerät wieder ein.
                        </p>
                      </div>

                      {/* Aktueller Datenbestand */}
                      <div className="grid grid-cols-3 gap-2">
                        <div className="bg-[#131922] border border-[#1E2733] rounded-xl p-3 text-center">
                          <div className="text-lg font-extrabold text-white tabular-nums">
                            {exercises.length}
                          </div>
                          <div className="text-[10px] font-bold text-slate-400">Übungen</div>
                        </div>
                        <div className="bg-[#131922] border border-[#1E2733] rounded-xl p-3 text-center">
                          <div className="text-lg font-extrabold text-emerald-400 tabular-nums">
                            {completedWorkouts.length}
                          </div>
                          <div className="text-[10px] font-bold text-slate-400">Trainings</div>
                        </div>
                        <div className="bg-[#131922] border border-[#1E2733] rounded-xl p-3 text-center">
                          <div className="text-lg font-extrabold text-sky-300 tabular-nums">
                            {weightEntries.length}
                          </div>
                          <div className="text-[10px] font-bold text-slate-400">Gewicht</div>
                        </div>
                      </div>

                      {/* Export-Karte */}
                      <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-4 space-y-3">
                        <div>
                          <h2 className="text-sm font-extrabold text-white">Daten exportieren</h2>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Erstellt eine vollständige Sicherung deiner App-Daten.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleExportDownload}
                          className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-xs font-extrabold transition"
                        >
                          Backup-Datei herunterladen (.json)
                        </button>

                        <button
                          type="button"
                          onClick={handleExportCopy}
                          className="w-full py-2.5 rounded-xl bg-[#0B0F14] border border-[#253142] hover:border-slate-500 text-slate-200 text-xs font-bold transition"
                        >
                          Backup in Zwischenablage kopieren
                        </button>
                      </div>

                      {/* Import-Karte */}
                      <div className="bg-[#131922] border border-[#1E2733] rounded-2xl p-4 space-y-3">
                        <div>
                          <h2 className="text-sm font-extrabold text-white">Daten importieren</h2>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Wähle eine gespeicherte JSON-Datei oder füge ein kopiertes Backup ein.
                          </p>
                        </div>

                        {importError && (
                          <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 font-medium">
                            {importError}
                          </div>
                        )}

                        <label className="block w-full py-3 rounded-xl bg-violet-500/15 border border-violet-500/40 hover:bg-violet-500/20 text-violet-200 text-xs font-extrabold text-center cursor-pointer transition">
                          Backup-Datei auswählen (.json)
                          <input
                            type="file"
                            accept=".json,application/json"
                            onChange={handleImportFileChange}
                            className="hidden"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => {
                            setShowImportPaste((p) => !p);
                            setImportError('');
                          }}
                          className="w-full py-2 rounded-xl bg-[#0B0F14] border border-[#1E2733] text-slate-400 hover:text-white text-xs font-bold transition"
                        >
                          {showImportPaste
                            ? 'Textfeld schließen'
                            : 'Oder Backup-Text einfügen'}
                        </button>

                        {showImportPaste && (
                          <div className="space-y-2 pt-1">
                            <textarea
                              rows={4}
                              value={importText}
                              onChange={(e) => {
                                setImportText(e.target.value);
                                setImportError('');
                              }}
                              placeholder='{"app":"GymTracker", ...}'
                              className="w-full p-2.5 rounded-xl bg-[#0B0F14] border border-[#253142] text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500 resize-none"
                            />
                            <button
                              type="button"
                              onClick={() => parseAndStageImport(importText)}
                              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-xs font-extrabold transition"
                            >
                              Backup prüfen & importieren
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>

        {/* ==================== FESTE BOTTOM-NAVIGATION ==================== */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-[#0E131A]/95 backdrop-blur-md border-t border-[#1A222E] px-2 py-2 grid grid-cols-4">
          {[
            { id: 'home', label: 'Home' },
            { id: 'training', label: 'Training' },
            { id: 'statistik', label: 'Statistik' },
            { id: 'einstellungen', label: 'Einstellungen' },
          ].map((tab) => {
            const active = !showCalendarView && activeTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => {
                  setShowCalendarView(false);
                  setCalendarDetailWorkout(null);
                  if (tab.id === 'einstellungen') {
                    setSettingsSection(null);
                  }
                  setActiveTab(tab.id);
                }}
                className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition relative"
              >
                {active && (
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-emerald-400" />
                )}
                <div className="relative">
                  {tab.id === 'home' && (
                    <svg
                      className={`w-5 h-5 ${active ? 'text-emerald-400' : 'text-slate-400'}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 10.5L12 3l9 7.5" />
                      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
                      <path d="M9.5 21v-6h5v6" />
                    </svg>
                  )}
                  {tab.id === 'training' && (
                    <svg
                      className={`w-5 h-5 ${active ? 'text-emerald-400' : 'text-slate-400'}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
                    </svg>
                  )}
                  {tab.id === 'statistik' && (
                    <svg
                      className={`w-5 h-5 ${active ? 'text-emerald-400' : 'text-slate-400'}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 17l5-6 4 4 7-9" />
                      <path d="M3 20h18" />
                    </svg>
                  )}
                  {tab.id === 'einstellungen' && (
                    <svg
                      className={`w-5 h-5 ${active ? 'text-emerald-400' : 'text-slate-400'}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="3" />
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                    </svg>
                  )}
                  {tab.id === 'training' && activeWorkout && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 absolute -top-0.5 -right-1 animate-pulse" />
                  )}
                </div>
                <span
                  className={`text-[10px] font-bold ${
                    active ? 'text-emerald-400' : 'text-slate-400'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* ==================== MODALS ==================== */}

        {showAddExistingModal && activeWorkout && (
          <ModalWrapper
            title="Übung für heute hinzufügen"
            onClose={() => setShowAddExistingModal(false)}
          >
            <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
              {(() => {
                const alreadyInToday = new Set(activeWorkoutExercises.map((e) => e.id));
                const uncategorized = exercises.filter(
                  (e) =>
                    isExerciseInCategory(e, 'Nicht zugeordnet') && !alreadyInToday.has(e.id)
                );
                const otherDays = exercises.filter(
                  (e) =>
                    !isExerciseInCategory(e, 'Nicht zugeordnet') &&
                    !isExerciseInCategory(e, activeWorkout.day) &&
                    !alreadyInToday.has(e.id)
                );

                return (
                  <>
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-emerald-400 font-bold mb-2">
                        Nicht zugeordnet
                      </div>
                      {uncategorized.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          Keine weiteren nicht zugeordneten Übungen verfügbar.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {uncategorized.map((ex) => (
                            <button
                              type="button"
                              key={ex.id}
                              onClick={() => addExistingExerciseForToday(ex)}
                              className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#0B0F14] border border-[#1E2733] hover:border-emerald-500/50 text-left transition"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <ExerciseIcon
                                  iconKey={ex.iconKey}
                                  className="w-6 h-6 text-slate-300"
                                />
                                <span className="text-xs font-bold text-white truncate">
                                  {ex.name}
                                </span>
                              </div>
                              <span className="text-xs font-bold text-emerald-400">+</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-2">
                        Andere Trainingstage
                      </div>
                      {otherDays.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          Keine weiteren Übungen verfügbar.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {otherDays.map((ex) => (
                            <button
                              type="button"
                              key={ex.id}
                              onClick={() => addExistingExerciseForToday(ex)}
                              className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#0B0F14] border border-[#1E2733] hover:border-emerald-500/50 text-left transition"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <ExerciseIcon
                                  iconKey={ex.iconKey}
                                  className="w-6 h-6 text-slate-300"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-white truncate">
                                    {ex.name}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {getCategoryBadges(ex).join(', ')}
                                  </div>
                                </div>
                              </div>
                              <span className="text-xs font-bold text-emerald-400">+</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          </ModalWrapper>
        )}

        {showCreateTodayModal && (
          <ExerciseFormModal
            title="Neue Übung erstellen"
            forcedUncategorized
            onCancel={() => setShowCreateTodayModal(false)}
            onSave={handleCreateExerciseForToday}
          />
        )}

        {editingExerciseModal && (
          <ExerciseFormModal
            title={
              editingExerciseModal.mode === 'edit' ? 'Übung bearbeiten' : 'Neue Übung anlegen'
            }
            initialExercise={editingExerciseModal.exercise}
            onCancel={() => setEditingExerciseModal(null)}
            onSave={handleSaveExerciseFromSettings}
          />
        )}

        {confirmFinishModal && activeWorkout && (
          <ModalWrapper
            title="Training wirklich beenden?"
            onClose={() => setConfirmFinishModal(false)}
          >
            <div className="space-y-3">
              <p className="text-xs text-slate-300 leading-relaxed">
                Du hast aktuell{' '}
                <span className="font-bold text-white">
                  {liveStats.totalDumbbells} von {liveStats.target} Hanteln
                </span>{' '}
                gesammelt. Beim Beenden wird das Training gespeichert und deine Tages-Trophäe
                vergeben.
              </p>
              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmFinishModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#0B0F14] border border-[#253142] text-slate-300 text-xs font-bold"
                >
                  Weiter trainieren
                </button>
                <button
                  type="button"
                  onClick={finishActiveWorkout}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-xs font-bold transition"
                >
                  Ja, beenden
                </button>
              </div>
            </div>
          </ModalWrapper>
        )}

        {confirmAbortModal && activeWorkout && (
          <ModalWrapper
            title="Training abbrechen?"
            onClose={() => setConfirmAbortModal(false)}
          >
            <div className="space-y-3">
              <p className="text-xs text-slate-300 leading-relaxed">
                Das laufende Training ({activeWorkout.day}) wird verworfen und{' '}
                <span className="font-bold text-white">nicht</span> gespeichert.
              </p>
              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmAbortModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#0B0F14] border border-[#253142] text-slate-300 text-xs font-bold"
                >
                  Zurück
                </button>
                <button
                  type="button"
                  onClick={abortActiveWorkout}
                  className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold transition"
                >
                  Ja, abbrechen
                </button>
              </div>
            </div>
          </ModalWrapper>
        )}

        {confirmDeleteExercise && (
          <ModalWrapper
            title="Übung löschen?"
            onClose={() => setConfirmDeleteExercise(null)}
          >
            <p className="text-xs text-slate-300 leading-relaxed">
              Möchtest du{' '}
              <span className="font-bold text-white">{confirmDeleteExercise.name}</span> wirklich
              entfernen?
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteExercise(null)}
                className="flex-1 py-2.5 rounded-xl bg-[#0B0F14] border border-[#253142] text-slate-300 text-xs font-bold"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={() => handleDeleteExercise(confirmDeleteExercise)}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold"
              >
                Löschen
              </button>
            </div>
          </ModalWrapper>
        )}

        {trophyPopupData && (() => {
          const tKey =
            trophyPopupData.trophyKey ||
            trophyPopupData.trophy?.key ||
            calculateTrophy(trophyPopupData.totalDumbbells ?? 0, trophyPopupData.target ?? 45).key;
          const meta = TROPHY_META[tKey] || TROPHY_META.versager;

          return (
            <ModalWrapper
              title="Training abgeschlossen!"
              onClose={() => setTrophyPopupData(null)}
            >
              <div className="text-center space-y-4 py-1">
                <div
                  className={`w-24 h-24 mx-auto rounded-full border-2 ${meta.border} ${meta.bg} flex items-center justify-center`}
                >
                  <TrophyBadgeIcon trophyKey={tKey} className="w-16 h-16" />
                </div>

                <div>
                  <div className={`text-lg font-extrabold ${meta.text}`}>{meta.label}</div>
                  <div className="inline-flex items-center gap-1.5 mt-1.5 px-3 py-1 rounded-full bg-[#0B0F14] border border-[#1E2733]">
                    <span className={`text-sm font-extrabold tabular-nums ${meta.text}`}>
                      {trophyPopupData.totalDumbbells} / {trophyPopupData.target}
                    </span>
                    <DumbbellScoreIcon active trophyKey={tKey} className="w-4 h-4" />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[11px] font-bold">
                    {trophyPopupData.day}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-sky-500/12 border border-sky-500/30 text-sky-300 text-[11px] font-semibold tabular-nums">
                    {trophyPopupData.dateNumeric}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-500/15 border border-slate-500/30 text-slate-300 text-[11px] font-semibold tabular-nums">
                    {trophyPopupData.startTime} - {trophyPopupData.endTime}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-violet-500/12 border border-violet-500/30 text-violet-300 text-[11px] font-semibold tabular-nums">
                    {trophyPopupData.duration}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setTrophyPopupData(null)}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-xs font-extrabold transition"
                >
                  Ergebnisse ansehen
                </button>
              </div>
            </ModalWrapper>
          );
        })()}

        {viewingHistoryWorkout && (
          <ModalWrapper
            title={`Rückblick – ${viewingHistoryWorkout.day}`}
            onClose={() => setViewingHistoryWorkout(null)}
          >
            <div className="max-h-[72vh] overflow-y-auto pr-1">
              <WorkoutSummaryCard workout={viewingHistoryWorkout} />
            </div>
          </ModalWrapper>
        )}

        {showWeighModal && (
          <ModalWrapper title="Wiegen" onClose={() => setShowWeighModal(false)}>
            <form onSubmit={handleSaveWeight} className="space-y-3.5">
              {weighError && (
                <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 font-medium">
                  {weighError}
                </div>
              )}

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-1">
                  Datum
                </label>
                <input
                  type="date"
                  value={weighDate}
                  onChange={(e) => setWeighDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B0F14] border border-[#253142] text-sm font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-1">
                  Gewicht (kg)
                </label>
                <div className="flex items-center bg-[#0B0F14] border border-[#253142] focus-within:border-emerald-500 rounded-xl px-3 py-2.5">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={weighValue}
                    placeholder="z. B. 82,5"
                    onFocus={(e) => e.target.select()}
                    onClick={(e) => e.target.select()}
                    onChange={(e) => {
                      setWeighValue(e.target.value);
                      setWeighError('');
                    }}
                    className="w-full bg-transparent text-base font-extrabold text-white focus:outline-none tabular-nums"
                  />
                  <span className="text-xs font-bold text-slate-400 ml-2">kg</span>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowWeighModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#0B0F14] border border-[#253142] text-slate-300 text-xs font-bold"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-xs font-extrabold transition"
                >
                  Speichern
                </button>
              </div>
            </form>
          </ModalWrapper>
        )}

        {pendingImportData && (
          <ModalWrapper
            title="Backup wirklich einspielen?"
            onClose={() => setPendingImportData(null)}
          >
            <div className="space-y-3">
              <p className="text-xs text-slate-300 leading-relaxed">
                Deine aktuellen Daten auf diesem Gerät werden durch das gewählte Backup ersetzt:
              </p>

              <div className="grid grid-cols-3 gap-2">
                <div className="bg-[#0B0F14] border border-[#1E2733] rounded-xl p-2.5 text-center">
                  <div className="text-sm font-extrabold text-white tabular-nums">
                    {pendingImportData.data.exercises?.length ?? 0}
                  </div>
                  <div className="text-[10px] text-slate-400">Übungen</div>
                </div>
                <div className="bg-[#0B0F14] border border-[#1E2733] rounded-xl p-2.5 text-center">
                  <div className="text-sm font-extrabold text-emerald-400 tabular-nums">
                    {pendingImportData.data.completedWorkouts?.length ?? 0}
                  </div>
                  <div className="text-[10px] text-slate-400">Trainings</div>
                </div>
                <div className="bg-[#0B0F14] border border-[#1E2733] rounded-xl p-2.5 text-center">
                  <div className="text-sm font-extrabold text-sky-300 tabular-nums">
                    {pendingImportData.data.weightEntries?.length ?? 0}
                  </div>
                  <div className="text-[10px] text-slate-400">Gewicht</div>
                </div>
              </div>

              {pendingImportData.exportedAt && (
                <div className="text-[11px] text-slate-400 text-center">
                  Erstellt am {isoToNumericDate(pendingImportData.exportedAt.slice(0, 10))} ·
                  Version {pendingImportData.version}
                </div>
              )}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingImportData(null)}
                  className="flex-1 py-2.5 rounded-xl bg-[#0B0F14] border border-[#253142] text-slate-300 text-xs font-bold"
                >
                  Abbrechen
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140E] text-xs font-extrabold transition"
                >
                  Daten übernehmen
                </button>
              </div>
            </div>
          </ModalWrapper>
        )}

        {toastMessage && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#131922] border border-emerald-500/45 shadow-xl text-xs font-bold text-emerald-300 whitespace-nowrap max-w-[90vw] truncate">
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <GymTrackerInner />
    </AppErrorBoundary>
  );
}
