import { env } from "cloudflare:workers";
import { course, phrases, isCorrect, solution } from "../../../course.mjs";
import commerce from "../../../commerce.json";
import { callback, checkout, paymentsReady, purchasedUntil } from "../../../lib/course-payments";

export const dynamic = "force-dynamic";
const db = () => env.DB as D1Database;
const courseMap = new Map(course.map((lesson: any) => [lesson.id, lesson]));
const month = 30 * 86400000;
const encoder = new TextEncoder();
const hex = (bytes: Uint8Array) => Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const digest = async (value: string) => hex(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))));
const hashPassword = async (password: string, salt: string) => hex(new Uint8Array(await crypto.subtle.deriveBits(
  { name: "PBKDF2", salt: encoder.encode(salt), iterations: 100000, hash: "SHA-256" },
  await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]), 256,
)));
const media = async (text: string) => "/media/" + (await digest(text)).slice(0, 16) + ".wav?v=2";
const json = (value: unknown, status = 200, cookie?: string) => Response.json(value, { status, headers: {
  "Cache-Control": "no-store", ...(cookie ? { "Set-Cookie": cookie } : {}),
}});
const error = (status: number, message: string): never => { throw { status, message }; };
const userById = (id: string) => db().prepare("SELECT * FROM users WHERE id=?").bind(id).first<any>();
const adminById = (id: string) => db().prepare("SELECT id FROM admins WHERE id=?").bind(id).first();
const allowed = (user: any) => Boolean(user?.full_access && (!user.access_expires || user.access_expires > Date.now()));
const audio = async (text: string) => ({ url: await media(text) });
function embedded(request: Request) {
  return request.headers.get("X-Course-View") === "embedded";
}
async function session(request: Request) {
  const name = embedded(request) ? "__Host-vp_embed" : "vp_session";
  const token = request.headers.get("cookie")?.split(/;\s*/).find(value => value.startsWith(name + "="))?.slice(name.length + 1);
  const record = token ? await db().prepare("SELECT * FROM sessions WHERE token=? AND expires>?").bind(await digest(token), Date.now()).first<any>() : null;
  return record || { owner: "g:" + crypto.randomUUID(), token: null };
}
async function newSession(request: Request, owner: string, old?: any) {
  if (old?.token) await db().prepare("DELETE FROM sessions WHERE token=?").bind(old.token).run();
  const raw = random();
  await db().prepare("INSERT INTO sessions VALUES (?,?,?)").bind(await digest(raw), owner, Date.now() + month).run();
  if (embedded(request)) return "__Host-vp_embed=" + raw + "; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=2592000";
  return "vp_session=" + raw + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000";
}
async function input(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > 8192) error(413, "Запрос слишком большой.");
  let value: any;
  try { value = await request.json(); } catch { error(400, "Не удалось прочитать запрос."); }
  if (!value || typeof value !== "object" || Array.isArray(value)) error(400, "Не удалось прочитать запрос.");
  return value;
}
async function state(owner: string, request: Request) {
  const user = await userById(owner);
  const paidUntil = user && paymentsReady() ? await purchasedUntil(owner) : 0;
  const rows = await db().prepare("SELECT lesson,best FROM progress WHERE owner=?").bind(owner).all<any>();
  const completed = Object.fromEntries(rows.results.map(row => [row.lesson, row.best]));
  const history = await db().prepare("SELECT lesson,finished FROM attempts WHERE owner=? AND finished>?").bind(owner, Date.now() - 367 * 86400000).all<any>();
  let zone = request.headers.get("x-time-zone") || "Europe/Moscow";
  try { new Intl.DateTimeFormat("sv-SE", { timeZone: zone }); } catch { zone = "Europe/Moscow"; }
  const day = (stamp: number) => new Intl.DateTimeFormat("sv-SE", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(stamp);
  const today = day(Date.now());
  const dates = new Set(history.results.map(row => day(row.finished)));
  const dateAt = (offset: number) => new Date(Date.parse(today) + offset * 86400000).toISOString().slice(0, 10);
  let streak = 0;
  for (let offset = dates.has(today) ? 0 : -1; dates.has(dateAt(offset)); offset--) streak++;
  const phrase = phrases[(new Date(today).getUTCDay() + 6) % phrases.length];
  return {
    user: user ? { name: user.name, email: user.email, admin: Boolean(await adminById(owner)),
      fullAccess: allowed(user) || paidUntil > Date.now(), accessExpires: allowed(user) && !user.access_expires ? null : Math.max(user.access_expires || 0, paidUntil) || null } : null,
    goal: user?.goal ?? 1, completed, streak, today: history.results.filter(row => day(row.finished) === today).length,
    xp: Object.values(completed).reduce((sum: number, best: any) => sum + 10 + best * 2, 0),
    week: Array.from({ length: 7 }, (_, i) => ({ date: dateAt(i - 6), done: dates.has(dateAt(i - 6)) })),
    phrase: { text: phrase[0], meaning: phrase[1], audio: await media(phrase[0]) }, commerce: {...commerce, paymentsReady: paymentsReady()},
    lessons: await Promise.all(course.map(async (lesson: any) => ({
      id: lesson.id, unit: lesson.unit, stage: lesson.stage, skill: lesson.skill, title: lesson.title,
      icon: lesson.icon, color: lesson.color, description: lesson.description, time: lesson.time,
      free: !paymentsReady() || course.slice(0,2).includes(lesson), count: lesson.exercises.length,
      words: lesson.id in completed ? await Promise.all(lesson.words.map(async ([text, meaning]: string[]) => ({ text, meaning, audio: lesson.stage === 8 ? 'speech:'+text : await media(text) }))) : [],
    }))),
  };
}
async function question(exercise: any, support = false) {
  let hint;
  if (support && exercise.type === "write") hint = "Первые буквы · " + solution(exercise).replace(/\b([a-z])[a-z]+/gi, (_: string, initial: string) => initial + "…");
  if (support && exercise.type === "build") hint = "Начни со слова «" + exercise.options[exercise.key[0]] + "».";
  if (support && exercise.type === "listen") hint = "Попробуй замедлить запись кнопкой 0,75×.";
  const { type, prompt, cue, quote, options, items } = exercise;
  return { type, prompt, cue, quote, options, hint, audio: exercise.audio ? await audio(exercise.audio) : undefined,
    ...(items ? { left: items.map((item: any) => item[0]), right: items.map((item: any) => item[1]) } : {}) };
}
async function step(lesson: any, id: string, index: number, support = false) {
  return { id, title: lesson.title, lesson: lesson.id, stage: lesson.stage, skill: lesson.skill,
    index, total: lesson.exercises.length, question: lesson.exercises[index] ? await question(lesson.exercises[index], support) : null,
    ...(index === 0 ? { intro: lesson.intro, introAudio: lesson.stage === 8 ? 'speech:'+lesson.intro[0] : await media(lesson.intro[0]) } : {}) };
}
async function execute(request: Request, route: string) {
  if (request.method === "POST" && route === "rollypay/callback") return callback(request);
  if (request.method !== "GET" && request.headers.get("sec-fetch-site") === "cross-site") error(403, "Запрос должен быть отправлен с этого сайта.");
  const current = await session(request);
  const owner = current.owner;
  const user = await userById(owner);
  if (request.method === "POST" && route === "checkout") {
    if (!user) error(401, "Войди в аккаунт, чтобы оформить доступ.");
    return checkout(owner, (await input(request)).days);
  }
  if (request.method === "GET" && route === "state") {
    const cookie = current.token ? undefined : await newSession(request, owner);
    return json(await state(owner, request), 200, cookie);
  }
  if (request.method === "POST" && ["register", "login"].includes(route)) {
    const body = await input(request);
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) error(400, "Проверь адрес электронной почты.");
    if (typeof body.password !== "string" || body.password.length < (route === "register" ? 10 : 1) || body.password.length > 128) error(400, "Проверь пароль.");
    const account = await db().prepare("SELECT * FROM users WHERE email=?").bind(email).first<any>();
    let nextOwner: string;
    if (route === "register") {
      if (account) error(409, "Аккаунт с такой почтой уже есть. Попробуй войти.");
      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (name.length < 2 || name.length > 40) error(400, "Имя должно содержать от 2 до 40 символов.");
      nextOwner = crypto.randomUUID();
      const salt = random();
      await db().prepare("INSERT INTO users (id,email,name,salt,password_hash) VALUES (?,?,?,?,?)")
        .bind(nextOwner, email, name, salt, await hashPassword(body.password, salt)).run();
    } else {
      if (!account || await hashPassword(body.password, account.salt) !== account.password_hash) error(401, "Почта или пароль не подошли.");
      nextOwner = account.id;
    }
    if (owner.startsWith("g:")) {
      const guest = await db().prepare("SELECT lesson,best FROM progress WHERE owner=?").bind(owner).all<any>();
      for (const row of guest.results) await db().prepare("INSERT INTO progress VALUES (?,?,?) ON CONFLICT(owner,lesson) DO UPDATE SET best=max(best,excluded.best)").bind(nextOwner, row.lesson, row.best).run();
      await db().prepare("UPDATE attempts SET owner=? WHERE owner=?").bind(nextOwner, owner).run();
      await db().prepare("DELETE FROM progress WHERE owner=?").bind(owner).run();
    }
    return json(await state(nextOwner, request), 200, await newSession(request, nextOwner, current));
  }
  if (request.method === "POST" && route === "logout") {
    await input(request);
    const nextOwner = "g:" + crypto.randomUUID();
    return json(await state(nextOwner, request), 200, await newSession(request, nextOwner, current));
  }
  if (request.method === "POST" && route === "profile") {
    if (!user) error(401, "Войди в аккаунт.");
    const body = await input(request);
    if (![1, 2, 3].includes(body.goal) || typeof body.name !== "string" || body.name.trim().length < 2 || body.name.trim().length > 40) error(400, "Проверь настройки.");
    await db().prepare("UPDATE users SET name=?,goal=? WHERE id=?").bind(body.name.trim(), body.goal, owner).run();
    return json(await state(owner, request));
  }
  if (request.method === "POST" && route === "password") {
    if (!user) error(401, "Войди в аккаунт.");
    const body = await input(request);
    if (typeof body.password !== "string" || body.password.length < 10 || body.password.length > 128) error(400, "Новый пароль должен содержать от 10 до 128 символов.");
    if (typeof body.current !== "string" || await hashPassword(body.current, user.salt) !== user.password_hash) error(400, "Проверь текущий пароль.");
    const salt = random();
    await db().prepare("UPDATE users SET salt=?,password_hash=? WHERE id=?").bind(salt, await hashPassword(body.password, salt), owner).run();
    await db().prepare("DELETE FROM sessions WHERE owner=?").bind(owner).run();
    return json(await state(owner, request), 200, await newSession(request, owner));
  }
  if (route.startsWith("admin/")) {
    if (!user || !await adminById(owner)) error(403, "Доступ только для администратора.");
    if (request.method === "GET" && route === "admin/users") {
      const rows = await db().prepare("SELECT u.id,u.email,u.name,u.full_access,u.access_expires AS expires,a.id AS admin,count(p.lesson) AS completed FROM users u LEFT JOIN admins a ON a.id=u.id LEFT JOIN progress p ON p.owner=u.id GROUP BY u.id ORDER BY u.rowid DESC").all<any>();
      return json(rows.results.map(row => ({ ...row, access: Number(allowed(row)) })));
    }
    if (request.method === "POST" && route === "admin/access") {
      const body = await input(request);
      if (typeof body.id !== "string" || typeof body.access !== "boolean" || (body.access && !["month", "year"].includes(body.duration))) error(400, "Проверь данные.");
      if (await adminById(body.id)) error(403, "У владельца всегда открыт полный курс.");
      const target = await userById(body.id);
      if (!target) error(404, "Ученик не найден.");
      const expires = body.access ? Math.max(Date.now(), target.access_expires || 0) + (body.duration === "year" ? 365 : 30) * 86400000 : null;
      await db().prepare("UPDATE users SET full_access=?,access_expires=? WHERE id=?").bind(Number(body.access), expires, body.id).run();
      return json({ access: body.access, expires });
    }
  }
  if (request.method === "POST" && route === "start") {
    const body = await input(request);
    const lesson: any = courseMap.get(body.lesson);
    if (!lesson) error(404, "Урок не найден.");
    if (paymentsReady() && !course.slice(0,2).includes(lesson) && !allowed(user) && (!user || await purchasedUntil(owner) <= Date.now())) error(403, "Для этого урока нужен полный доступ.");
    const cookie = current.token ? undefined : await newSession(request, owner);
    const id = crypto.randomUUID();
    await db().prepare("INSERT INTO attempts (id,owner,lesson,started) VALUES (?,?,?,?)").bind(id, owner, lesson.id, Date.now()).run();
    return json(await step(lesson, id, 0), 200, cookie);
  }
  if (request.method === "POST" && route === "answer") {
    const body = await input(request);
    if (typeof body.attempt !== "string" || !Number.isInteger(body.index)) error(400, "Проверь номер задания.");
    const attempt = await db().prepare("SELECT * FROM attempts WHERE id=? AND owner=?").bind(body.attempt, owner).first<any>();
    if (!attempt) error(404, "Этот урок уже закрыт.");
    const lesson: any = courseMap.get(attempt.lesson);
    const answers = JSON.parse(attempt.answers);
    const exercise = lesson.exercises[body.index];
    if (!exercise || body.index > answers.length) error(409, "Сначала ответь на текущее задание.");
    const correct = body.index < answers.length ? answers[body.index] : isCorrect(exercise, body.answer);
    if (body.index === answers.length) {
      answers.push(correct);
      const finished = answers.length === lesson.exercises.length ? Date.now() : null;
      await db().prepare("UPDATE attempts SET answers=?,finished=? WHERE id=? AND answers=?")
        .bind(JSON.stringify(answers), finished, body.attempt, attempt.answers).run();
      if (finished) await db().prepare("INSERT INTO progress VALUES (?,?,?) ON CONFLICT(owner,lesson) DO UPDATE SET best=max(best,excluded.best)")
        .bind(owner, lesson.id, answers.filter(Boolean).length).run();
    }
    const last = body.index === lesson.exercises.length - 1;
    return json({ correct, note: exercise.note, solution: solution(exercise),
      next: await step(lesson, body.attempt, body.index + 1, !correct),
      ...(last ? { score: answers.filter(Boolean).length, state: await state(owner, request) } : {}) });
  }
  error(404, "Страница не найдена.");
}
export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  try { return await execute(request, (await context.params).path.join("/")); }
  catch (failure: any) { if (!failure.status) console.error("API error", failure); return json({ error: failure.status ? failure.message : "Сервер не ответил. Попробуй ещё раз." }, failure.status || 500); }
}
export const POST = GET;
