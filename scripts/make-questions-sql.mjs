// Run after editing questions.ts:  node scripts/make-questions-sql.mjs
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { QUESTIONS } = await server.ssrLoadModule('/src/data/questions.ts');
await server.close();

const s = (v) => (v == null ? 'null' : `'${String(v).replaceAll("'", "''")}'`);
const rows = QUESTIONS.filter((q) => !q.diagram_url).map((q) => {
  const mcq = q.type === 'single_mcq';
  return `(${[s(q.id), s(q.subject), s(q.chapter), s(q.difficulty), s(mcq ? 'mcq' : 'numeric'), s(q.question_latex), mcq ? s(JSON.stringify(q.option_latex ?? q.options)) : 'null', s(q.answer), q.tolerance ?? 'null'].join(', ')})`;
});
writeFileSync('supabase/questions.sql', `insert into fy_questions (id, subject, chapter, difficulty, type, prompt, options, answer, tolerance) values
${rows.join(',\n')}
on conflict (id) do update set subject = excluded.subject, chapter = excluded.chapter, difficulty = excluded.difficulty, type = excluded.type,
  prompt = excluded.prompt, options = excluded.options, answer = excluded.answer, tolerance = excluded.tolerance;
`);
console.log(`${rows.length} questions written`);
