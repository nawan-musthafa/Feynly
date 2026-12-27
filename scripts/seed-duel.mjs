// node --experimental-strip-types scripts/seed-duel.mjs   (re-run after editing questions.ts)
import { writeFileSync } from 'node:fs';
const { QUESTIONS } = await import('../src/data/questions.ts');
const s = (v) => (v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const rows = QUESTIONS.filter((q) => q.verified).map((q) => {
  const mcq = q.type === 'single_mcq';
  return `(${[q.id, q.subject.toLowerCase(), mcq ? 'mcq' : 'numerical', q.question_latex,
    mcq ? JSON.stringify(q.option_latex ?? q.options) : null, q.diagram_url, q.difficulty, q.answer].map(s).join(',')},${q.tolerance ?? 0})`;
});
writeFileSync('supabase/duel_seed.sql', `insert into duel_questions values\n${rows.join(',\n')}\non conflict(id) do update set prompt=excluded.prompt,options=excluded.options,answer=excluded.answer,diagram=excluded.diagram,tolerance=excluded.tolerance;\n`);
console.log(rows.length, 'questions');
