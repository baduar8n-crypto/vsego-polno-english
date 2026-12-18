import {course, phrases, isCorrect, solution} from './course.mjs';
const commerce = await fetch('./commerce.json').then(r => r.json());
const prefix = 'vp-english:lesson:';
let attempt;
const day = stamp => new Intl.DateTimeFormat('sv-SE').format(stamp);
async function media(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  const hash = Array.from(new Uint8Array(bytes).slice(0,8), n => n.toString(16).padStart(2,'0')).join('');
  return './media/'+hash+'.wav';
}
async function guestState() {
  const completed = {}, daily = {};
  for (const key of Object.keys(localStorage).filter(k => k.startsWith(prefix))) {
    const {lesson, score, date} = JSON.parse(localStorage.getItem(key));
    completed[lesson] = Math.max(completed[lesson] || 0, score);
    daily[date] = (daily[date] || 0) + 1;
  }
  const dateAt = offset => { const d = new Date(); d.setDate(d.getDate()+offset); return day(d); };
  const today = dateAt(0);
  let streak = 0;
  for(let i = daily[today] ? 0 : -1; daily[dateAt(i)]; i--) streak++;
  const [text, meaning] = phrases[(new Date().getDay()+6)%7];
  return {user:null, goal:1, completed, today:daily[today] || 0, streak, commerce,
    xp:Object.values(completed).reduce((n,best)=>n+10+2*best,0),
    week:Array.from({length:7},(_,i)=>({date:dateAt(i-6),done:Boolean(daily[dateAt(i-6)])})),
    phrase:{text,meaning,audio:await media(text)},
    lessons:await Promise.all(course.map(async lesson=>({...lesson, free:true, count:lesson.exercises.length,
      words:lesson.id in completed ? await Promise.all(lesson.words.map(async ([text,meaning])=>({text,meaning,audio:lesson.stage===8?'speech:'+text:await media(text)}))) : []})))};
}
export async function api(path,data) {
  if(path==='state') return guestState();
  if(path==='start') {
    const lesson = course.find(item=>item.id===data.lesson);
    attempt = {lesson,id:crypto.randomUUID(),score:0};
    return step(lesson,attempt.id,0);
  }
  if(path==='answer' && attempt && data.attempt===attempt.id) {
    const {lesson,id}=attempt;
    const exercise=lesson.exercises[data.index];
    const correct=isCorrect(exercise,data.answer);
    attempt.score+=Number(correct);
    const next=await step(lesson,id,data.index+1,!correct);
    const result={correct,next,note:exercise.note,solution:solution(exercise)};
    if(!next.question) {
      result.score=attempt.score;
      localStorage.setItem(prefix+id,JSON.stringify({lesson:lesson.id,score:result.score,date:day(Date.now())}));
      result.state=await guestState();
    }
    return result;
  }
  throw new Error('Открой урок заново.');
}

const audio = async text => ({url:await media(text)});
async function question(exercise, support = false) {
    let hint;
    if (support && exercise.type === "write")
        hint = "Первые буквы · " + solution(exercise).replace(/\b([a-z])[a-z]+/gi, (_, initial) => initial + "…");
    if (support && exercise.type === "build")
        hint = "Начни со слова «" + exercise.options[exercise.key[0]] + "».";
    if (support && exercise.type === "listen")
        hint = "Попробуй замедлить запись кнопкой 0,75×.";
    const { type, prompt, cue, quote, options, items } = exercise;
    return { type, prompt, cue, quote, options, hint, audio: exercise.audio ? await audio(exercise.audio) : undefined,
        ...(items ? { left: items.map((item) => item[0]), right: items.map((item) => item[1]) } : {}) };
}
async function step(lesson, id, index, support = false) {
    return { id, title: lesson.title, lesson: lesson.id, stage: lesson.stage, skill: lesson.skill,
        index, total: lesson.exercises.length, question: lesson.exercises[index] ? await question(lesson.exercises[index], support) : null,
        ...(index === 0 ? { intro: lesson.intro, introAudio: lesson.stage === 8 ? 'speech:' + lesson.intro[0] : await media(lesson.intro[0]) } : {}) };
}
