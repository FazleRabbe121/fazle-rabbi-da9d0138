import { z } from 'zod';
import { ENGLISH_EXAM_QUESTIONS } from '../data/englishExamBank';
const levels = ['A1','A2','B1','B2','C1','C2'] as const;
export function gradeEnglishAnswers(input: unknown) {
  const answers = z.array(z.string().max(1000).nullable()).length(ENGLISH_EXAM_QUESTIONS.length).parse(input);
  const counts = [0,0,0,0,0,0];
  const skills: Record<string, [number, number]> = {};
  const incorrectAnswers: { n:number; type:string; q:string; yours:string; correct:string }[] = [];
  ENGLISH_EXAM_QUESTIONS.forEach((q,i) => {
    const answer = answers[i];
    if (answer !== null && !q.options.includes(answer!)) throw new Error('Invalid answer choice');
    const totals = skills[q.skill] ?? (skills[q.skill] = [0,0]);
    totals[1]++;
    if (answer === q.options[0]) { counts[q.levelIndex] = (counts[q.levelIndex] ?? 0) + 1; totals[0]++; }
    else incorrectAnswers.push({ n:i+1,type:q.skill,q:q.question,yours:answer ?? 'No answer',correct:q.options[0] });
  });
  let level: typeof levels[number] | 'Below A1' = 'Below A1';
  for (let i=0;i<levels.length;i++) { if ((counts[i] ?? 0) < 3) break; level=levels[i]!; }
  return { objective: { level, score:counts.reduce((a,b)=>a+b,0), total:ENGLISH_EXAM_QUESTIONS.length,
    byLevel:Object.fromEntries(levels.map((l,i)=>[l,`${counts[i]}/5`])),
    bySkill:Object.fromEntries(Object.entries(skills).map(([k,v])=>[k,`${v[0]}/${v[1]}`])) }, incorrectAnswers };
}
