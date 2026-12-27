export interface SyllabusChapter {
  subject: 'Physics' | 'Chemistry' | 'Mathematics';
  chapter: string;
  symbol: string;
  mainWeight: number;      // sums to 100 per subject
  advancedWeight: number;  // sums to 100 per subject
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export const SYLLABUS_CHAPTERS: SyllabusChapter[] = [
  // ═══════════════ PHYSICS (Main 100% · Adv 100%) ═══════════════
  { subject: 'Physics', chapter: 'Units & Measurements', symbol: '📏', mainWeight: 2, advancedWeight: 1, difficulty: 'Easy' },
  { subject: 'Physics', chapter: 'Kinematics', symbol: '🏃', mainWeight: 4, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Laws of Motion', symbol: '🍏', mainWeight: 3, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Work, Power & Energy', symbol: '⚡', mainWeight: 3, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Centre of Mass & Collisions', symbol: '💥', mainWeight: 2, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Rotational Motion', symbol: '🎡', mainWeight: 6, advancedWeight: 6, difficulty: 'Hard' },
  { subject: 'Physics', chapter: 'Gravitation', symbol: '🌍', mainWeight: 2, advancedWeight: 3, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Mechanical Properties of Solids', symbol: '🧱', mainWeight: 2, advancedWeight: 2, difficulty: 'Easy' },
  { subject: 'Physics', chapter: 'Mechanical Properties of Fluids', symbol: '💧', mainWeight: 3, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Thermal Properties & Calorimetry', symbol: '🌡️', mainWeight: 3, advancedWeight: 3, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Kinetic Theory of Gases', symbol: '🎈', mainWeight: 2, advancedWeight: 3, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Thermodynamics', symbol: '♨️', mainWeight: 5, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Oscillations & SHM', symbol: '🔔', mainWeight: 3, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Waves', symbol: '🌊', mainWeight: 3, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Electrostatics', symbol: '🧿', mainWeight: 8, advancedWeight: 5, difficulty: 'Hard' },
  { subject: 'Physics', chapter: 'Current Electricity', symbol: '🔌', mainWeight: 8, advancedWeight: 5, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Moving Charges & Magnetism', symbol: '🧲', mainWeight: 7, advancedWeight: 5, difficulty: 'Hard' },
  { subject: 'Physics', chapter: 'Magnetism & Matter', symbol: '🧭', mainWeight: 2, advancedWeight: 3, difficulty: 'Easy' },
  { subject: 'Physics', chapter: 'Electromagnetic Induction', symbol: '🔄', mainWeight: 4, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Alternating Current', symbol: '〜', mainWeight: 4, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Electromagnetic Waves', symbol: '📡', mainWeight: 2, advancedWeight: 2, difficulty: 'Easy' },
  { subject: 'Physics', chapter: 'Ray Optics', symbol: '🔍', mainWeight: 4, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Wave Optics', symbol: '🌈', mainWeight: 3, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Dual Nature of Radiation', symbol: '💫', mainWeight: 3, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Atoms', symbol: '⚛️', mainWeight: 3, advancedWeight: 3, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Nuclei', symbol: '☢️', mainWeight: 3, advancedWeight: 3, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Semiconductor Electronics', symbol: '💻', mainWeight: 4, advancedWeight: 3, difficulty: 'Medium' },
  { subject: 'Physics', chapter: 'Experimental Skills', symbol: '🔬', mainWeight: 2, advancedWeight: 1, difficulty: 'Easy' },

  // ═══════════════ CHEMISTRY (Main 100% · Adv 100%) ═══════════════
  { subject: 'Chemistry', chapter: 'Some Basic Concepts of Chemistry', symbol: '⚖️', mainWeight: 5, advancedWeight: 4, difficulty: 'Easy' },
  { subject: 'Chemistry', chapter: 'Atomic Structure', symbol: '🪐', mainWeight: 4, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Chemical Bonding & Molecular Structure', symbol: '🔗', mainWeight: 5, advancedWeight: 5, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'States of Matter', symbol: '🫧', mainWeight: 2, advancedWeight: 1, difficulty: 'Easy' },
  { subject: 'Chemistry', chapter: 'Thermodynamics', symbol: '🔥', mainWeight: 5, advancedWeight: 4, difficulty: 'Hard' },
  { subject: 'Chemistry', chapter: 'Chemical Equilibrium', symbol: '⇌', mainWeight: 2, advancedWeight: 3, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Ionic Equilibrium', symbol: '⚗️', mainWeight: 3, advancedWeight: 4, difficulty: 'Hard' },
  { subject: 'Chemistry', chapter: 'Redox Reactions', symbol: '🔁', mainWeight: 2, advancedWeight: 2, difficulty: 'Easy' },
  { subject: 'Chemistry', chapter: 'Electrochemistry', symbol: '🔋', mainWeight: 5, advancedWeight: 4, difficulty: 'Hard' },
  { subject: 'Chemistry', chapter: 'Chemical Kinetics', symbol: '⏱️', mainWeight: 4, advancedWeight: 5, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Solutions', symbol: '🥛', mainWeight: 4, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Solid State', symbol: '🧊', mainWeight: 2, advancedWeight: 3, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Surface Chemistry', symbol: '🧽', mainWeight: 2, advancedWeight: 2, difficulty: 'Easy' },
  { subject: 'Chemistry', chapter: 'p-Block Elements', symbol: '🧫', mainWeight: 6, advancedWeight: 5, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'd & f Block Elements', symbol: '🔩', mainWeight: 5, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Coordination Compounds', symbol: '🧬', mainWeight: 4, advancedWeight: 5, difficulty: 'Hard' },
  { subject: 'Chemistry', chapter: 'Periodic Table & Periodicity', symbol: '🗓️', mainWeight: 2, advancedWeight: 2, difficulty: 'Easy' },
  { subject: 'Chemistry', chapter: 'Hydrogen & s-Block Elements', symbol: '🧂', mainWeight: 2, advancedWeight: 2, difficulty: 'Easy' },
  { subject: 'Chemistry', chapter: 'Metallurgy', symbol: '⛏️', mainWeight: 2, advancedWeight: 3, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Qualitative Analysis', symbol: '🔎', mainWeight: 2, advancedWeight: 2, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'General Organic Chemistry', symbol: '🧠', mainWeight: 5, advancedWeight: 5, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Hydrocarbons', symbol: '⛽', mainWeight: 5, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Haloalkanes & Haloarenes', symbol: '🧴', mainWeight: 3, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Alcohols, Phenols & Ethers', symbol: '🍶', mainWeight: 4, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Aldehydes, Ketones & Carboxylic Acids', symbol: '🍯', mainWeight: 5, advancedWeight: 5, difficulty: 'Hard' },
  { subject: 'Chemistry', chapter: 'Amines', symbol: '🧤', mainWeight: 3, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Chemistry', chapter: 'Biomolecules', symbol: '🩺', mainWeight: 2, advancedWeight: 2, difficulty: 'Easy' },
  { subject: 'Chemistry', chapter: 'Polymers', symbol: '♻️', mainWeight: 2, advancedWeight: 1, difficulty: 'Easy' },
  { subject: 'Chemistry', chapter: 'Practical Organic Chemistry', symbol: '🧪', mainWeight: 3, advancedWeight: 3, difficulty: 'Medium' },

  // ═══════════════ MATHEMATICS (Main 100% · Adv 100%) ═══════════════
  { subject: 'Mathematics', chapter: 'Sets & Relations', symbol: '∈', mainWeight: 3, advancedWeight: 2, difficulty: 'Easy' },
  { subject: 'Mathematics', chapter: 'Complex Numbers', symbol: 'ⅈ', mainWeight: 4, advancedWeight: 6, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Quadratic Equations', symbol: 'x²', mainWeight: 4, advancedWeight: 3, difficulty: 'Easy' },
  { subject: 'Mathematics', chapter: 'Matrices & Determinants', symbol: '▦', mainWeight: 5, advancedWeight: 6, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Permutations & Combinations', symbol: 'ⁿPᵣ', mainWeight: 4, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Binomial Theorem', symbol: '(a+b)ⁿ', mainWeight: 4, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Sequences & Series', symbol: '∑', mainWeight: 5, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Limits & Continuity', symbol: 'lim', mainWeight: 4, advancedWeight: 6, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Differentiation', symbol: '∂', mainWeight: 4, advancedWeight: 3, difficulty: 'Easy' },
  { subject: 'Mathematics', chapter: 'Application of Derivatives', symbol: '↗', mainWeight: 5, advancedWeight: 5, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Indefinite Integration', symbol: '∫', mainWeight: 5, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Definite Integrals', symbol: '∫ₐᵇ', mainWeight: 4, advancedWeight: 6, difficulty: 'Hard' },
  { subject: 'Mathematics', chapter: 'Area Under Curves', symbol: '∫dx', mainWeight: 3, advancedWeight: 3, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Differential Equations', symbol: 'dy/dx', mainWeight: 5, advancedWeight: 5, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Vector Algebra', symbol: '→v', mainWeight: 5, advancedWeight: 5, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Three Dimensional Geometry', symbol: '◈', mainWeight: 5, advancedWeight: 6, difficulty: 'Hard' },
  { subject: 'Mathematics', chapter: 'Straight Lines', symbol: '╱', mainWeight: 4, advancedWeight: 3, difficulty: 'Easy' },
  { subject: 'Mathematics', chapter: 'Circles', symbol: '◯', mainWeight: 4, advancedWeight: 4, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Conic Sections', symbol: '◡', mainWeight: 5, advancedWeight: 6, difficulty: 'Hard' },
  { subject: 'Mathematics', chapter: 'Statistics', symbol: '📊', mainWeight: 3, advancedWeight: 3, difficulty: 'Easy' },
  { subject: 'Mathematics', chapter: 'Probability', symbol: '🎲', mainWeight: 5, advancedWeight: 5, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Trigonometry', symbol: '📐', mainWeight: 4, advancedWeight: 3, difficulty: 'Medium' },
  { subject: 'Mathematics', chapter: 'Inverse Trigonometric Functions', symbol: 'sin⁻¹', mainWeight: 2, advancedWeight: 2, difficulty: 'Easy' },
  { subject: 'Mathematics', chapter: 'Linear Programming', symbol: '📈', mainWeight: 2, advancedWeight: 0, difficulty: 'Easy' },
  { subject: 'Mathematics', chapter: 'Mathematical Reasoning', symbol: '∴', mainWeight: 2, advancedWeight: 0, difficulty: 'Easy' },
  { subject: 'Mathematics', chapter: 'Mathematical Induction', symbol: '∞', mainWeight: 0, advancedWeight: 2, difficulty: 'Medium' },
];

// Sanity: each subject's weights must sum to 100.
export function validateSyllabus(): boolean {
  const subjects = ['Physics', 'Chemistry', 'Mathematics'] as const;
  for (const subj of subjects) {
    const mainSum = SYLLABUS_CHAPTERS.filter(c => c.subject === subj).reduce((s, c) => s + c.mainWeight, 0);
    const advSum  = SYLLABUS_CHAPTERS.filter(c => c.subject === subj).reduce((s, c) => s + c.advancedWeight, 0);
    if (mainSum !== 100 || advSum !== 100) {
      console.error(`[syllabus] ${subj}: main=${mainSum}, advanced=${advSum} (expected 100 each)`);
      return false;
    }
  }
  return true;
}
