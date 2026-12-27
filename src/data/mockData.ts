import type { SubjectId } from '../types/feynly';

type MockSubjectId = SubjectId | 'all-rounder';

export interface Chapter {
  id: string;
  subject: SubjectId;
  name: string;
}

export interface CohortMember {
  rank: number;
  name: string;
  weeklyEloGain: number;
  totalElo: number;
  isCurrentUser?: boolean;
}

export interface MockQuestion {
  id: string;
  subject: SubjectId;
  chapterId: string;
  chapterName: string;
  prompt: string;
  latex?: string;
  options: string[];
  optionLatex?: string[];
  correctIndex: number;
  avgSolveTimeSec: number;
  concept: string;
  trap: string;
  shortcut: string;
}

export const SUBJECTS: { id: MockSubjectId; label: string; code: string }[] = [
  { id: 'physics', label: 'Physics', code: 'PHY' },
  { id: 'chemistry', label: 'Chemistry', code: 'CHE' },
  { id: 'mathematics', label: 'Maths', code: 'MTH' },
  { id: 'all-rounder', label: 'All-Rounder', code: 'ALL' },
];

export const CHAPTERS: Chapter[] = [
  { id: 'phy-kin', subject: 'physics', name: 'Kinematics & Projectile' },
  { id: 'phy-nlm', subject: 'physics', name: 'Laws of Motion' },
  { id: 'phy-wpe', subject: 'physics', name: 'Work, Power & Energy' },
  { id: 'phy-rot', subject: 'physics', name: 'Rotational Motion' },
  { id: 'phy-elec', subject: 'physics', name: 'Current Electricity' },

  { id: 'che-mole', subject: 'chemistry', name: 'Mole Concept & Stoichiometry' },
  { id: 'che-atomic', subject: 'chemistry', name: 'Atomic Structure' },
  { id: 'che-bond', subject: 'chemistry', name: 'Chemical Bonding' },
  { id: 'che-thermo', subject: 'chemistry', name: 'Thermodynamics & Equilibrium' },
  { id: 'che-org', subject: 'chemistry', name: 'GOC & Reaction Mechanisms' },

  { id: 'mth-quad', subject: 'mathematics', name: 'Quadratic Equations' },
  { id: 'mth-trig', subject: 'mathematics', name: 'Trigonometry' },
  { id: 'mth-calc', subject: 'mathematics', name: 'Limits & Derivatives' },
  { id: 'mth-pnc', subject: 'mathematics', name: 'Permutations & Combinations' },
  { id: 'mth-vec', subject: 'mathematics', name: 'Vectors & 3D Geometry' },
];

export const QUESTIONS: MockQuestion[] = [
  {
    id: 'q1',
    subject: 'physics',
    chapterId: 'phy-nlm',
    chapterName: 'Laws of Motion',
    prompt: 'A block of mass 2 kg rests on a smooth horizontal surface. A horizontal force of 6 N is applied. What is its acceleration?',
    latex: 'a = \\frac{F_{\\text{net}}}{m} = \\frac{6}{2} = 3\\,\\text{m/s}^2',
    options: ['2 m/s²', '3 m/s²', '6 m/s²', '12 m/s²'],
    correctIndex: 1,
    avgSolveTimeSec: 18,
    concept: 'Newton’s Second Law: net external force equals mass times acceleration (F = ma).',
    trap: 'Dividing mass by force (2/6) or confusing weight with applied horizontal force.',
    shortcut: 'Since surface is smooth, horizontal force is the sole net force: 6 ÷ 2 = 3.',
  },
  {
    id: 'q2',
    subject: 'physics',
    chapterId: 'phy-wpe',
    chapterName: 'Work, Power & Energy',
    prompt: 'A body is dropped from height h. Neglecting air resistance, what is its speed just before hitting the ground?',
    latex: 'v = \\sqrt{2gh}',
    options: ['\\sqrt{gh}', '\\sqrt{2gh}', '2\\sqrt{gh}', 'gh'],
    optionLatex: ['\\sqrt{gh}', '\\sqrt{2gh}', '2\\sqrt{gh}', 'gh'],
    correctIndex: 1,
    avgSolveTimeSec: 22,
    concept: 'Conservation of mechanical energy: mgh = ½mv².',
    trap: 'Forgetting the factor of 2 in kinetic energy ½mv² and picking √(gh).',
    shortcut: 'Dimensional analysis immediately fixes form √(gh) times √2.',
  },
  {
    id: 'q3',
    subject: 'physics',
    chapterId: 'phy-elec',
    chapterName: 'Current Electricity',
    prompt: 'Two resistors of 4 Ω and 6 Ω are connected in parallel across a 12 V battery. What is the total current drawn?',
    latex: 'R_{\\text{eq}} = \\frac{4 \\times 6}{4 + 6} = 2.4\\,\\Omega,\\quad I = \\frac{12}{2.4} = 5\\,\\text{A}',
    options: ['1.2 A', '2.0 A', '5.0 A', '10.0 A'],
    correctIndex: 2,
    avgSolveTimeSec: 30,
    concept: 'Parallel equivalent resistance R_eq = (R₁R₂)/(R₁+R₂), then Ohm’s law I = V/R_eq.',
    trap: 'Adding 4 + 6 = 10 Ω as if in series and getting 1.2 A.',
    shortcut: 'Product-over-sum gives 2.4 Ω; 12 V ÷ 2.4 Ω = 5 A.',
  },
  {
    id: 'q4',
    subject: 'chemistry',
    chapterId: 'che-mole',
    chapterName: 'Mole Concept & Stoichiometry',
    prompt: 'How many moles of oxygen atoms are present in 1 mole of H₂SO₄?',
    latex: '\\text{H}_2\\text{SO}_4 \\implies 4\\text{ O atoms per formula unit}',
    options: ['1 mole', '2 moles', '4 moles', '6 moles'],
    correctIndex: 2,
    avgSolveTimeSec: 15,
    concept: 'The molecular formula subscript gives atoms per mole of compound.',
    trap: 'Counting total atoms (7) or confusing O₂ molecules with O atoms.',
    shortcut: 'Read subscript after O in H₂SO₄ directly: 4.',
  },
  {
    id: 'q5',
    subject: 'chemistry',
    chapterId: 'che-atomic',
    chapterName: 'Atomic Structure',
    prompt: 'Which quantum number determines the orientation of an orbital in space?',
    options: ['Principal (n)', 'Azimuthal (l)', 'Magnetic (mₗ)', 'Spin (mₛ)'],
    correctIndex: 2,
    avgSolveTimeSec: 16,
    concept: 'The magnetic quantum number mₗ specifies spatial orientation of a subshell.',
    trap: 'Confusing azimuthal l (shape) with magnetic mₗ (orientation).',
    shortcut: 'Shape = l, Size/energy = n, Orientation = mₗ, Spin = mₛ.',
  },
  {
    id: 'q6',
    subject: 'chemistry',
    chapterId: 'che-bond',
    chapterName: 'Chemical Bonding',
    prompt: 'Which molecule has a linear geometry according to VSEPR theory?',
    options: ['H₂O', 'NH₃', 'CO₂', 'SO₂'],
    correctIndex: 2,
    avgSolveTimeSec: 24,
    concept: 'CO₂ has two bonding pairs and zero lone pairs on carbon (AX₂), giving 180° linear geometry.',
    trap: 'Assuming all triatomic molecules are bent like H₂O.',
    shortcut: 'Zero lone pairs on central atom + 2 sigma bonds = linear sp hybrid.',
  },
  {
    id: 'q7',
    subject: 'mathematics',
    chapterId: 'mth-quad',
    chapterName: 'Quadratic Equations',
    prompt: 'If α and β are roots of x² − 5x + 6 = 0, what is α² + β²?',
    latex: '\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta = 5^2 - 2(6) = 13',
    options: ['11', '12', '13', '25'],
    correctIndex: 2,
    avgSolveTimeSec: 25,
    concept: 'Sum and product of roots: α+β = 5, αβ = 6; use (α+β)² − 2αβ.',
    trap: 'Forgetting to subtract 2αβ and answering 25 (just (α+β)²).',
    shortcut: 'Roots are obviously 2 and 3 → 4 + 9 = 13.',
  },
  {
    id: 'q8',
    subject: 'mathematics',
    chapterId: 'mth-calc',
    chapterName: 'Limits & Derivatives',
    prompt: 'What is the derivative of sin(x) with respect to x?',
    latex: '\\frac{d}{dx}(\\sin x) = \\cos x',
    options: ['−cos x', 'cos x', '−sin x', 'sec² x'],
    correctIndex: 1,
    avgSolveTimeSec: 12,
    concept: 'Standard differentiation identity: d/dx(sin x) = cos x.',
    trap: 'Mixing sign conventions with derivative of cos x (−sin x) or integral of cos x.',
    shortcut: 'Derivative cycle starting at sin → cos (positive).',
  },
  {
    id: 'q9',
    subject: 'mathematics',
    chapterId: 'mth-vec',
    chapterName: 'Vectors & 3D Geometry',
    prompt: 'If two non-zero vectors are perpendicular, what is their dot product?',
    latex: '\\vec{a} \\cdot \\vec{b} = |\\vec{a}||\\vec{b}|\\cos 90^\\circ = 0',
    options: ['1', '0', '|a||b|', 'Undefined'],
    correctIndex: 1,
    avgSolveTimeSec: 14,
    concept: 'Dot product measures cosine projection; cos 90° = 0.',
    trap: 'Confusing perpendicular (dot = 0) with parallel (cross = 0).',
    shortcut: 'Perpendicular ⇒ dot product zero; parallel ⇒ cross product zero.',
  },
];

export const INITIAL_COHORT: CohortMember[] = [
  { rank: 1, name: 'Aarav Mehta', weeklyEloGain: 134, totalElo: 1642 },
  { rank: 2, name: 'Ishita Rao', weeklyEloGain: 112, totalElo: 1715 },
  { rank: 3, name: 'You (Guest)', weeklyEloGain: 86, totalElo: 1420, isCurrentUser: true },
  { rank: 4, name: 'Kabir Nair', weeklyEloGain: 64, totalElo: 1558 },
  { rank: 5, name: 'Sneha Kulkarni', weeklyEloGain: 51, totalElo: 1489 },
];