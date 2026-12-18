import { env } from "cloudflare:workers";
import commerce from "../commerce.json";

type Secrets = { ROLLYPAY_API_KEY?: string; ROLLYPAY_SIGNING_SECRET?: string };
const settings = () => env as unknown as Secrets;
export const paymentsReady = () => Boolean(settings().ROLLYPAY_API_KEY && settings().ROLLYPAY_SIGNING_SECRET);
const db = () => env.DB as D1Database;
const day = 86400000;
const reply = (error: string, status: number) => Response.json({error}, {status});
async function orders() {
  await db().prepare(`CREATE TABLE IF NOT EXISTS course_orders (
    id TEXT PRIMARY KEY, owner TEXT NOT NULL, days INTEGER NOT NULL, amount TEXT NOT NULL,
    payment_id TEXT UNIQUE, status TEXT NOT NULL DEFAULT 'created', paid_at INTEGER,
    event_time INTEGER NOT NULL DEFAULT 0)`).run();
}
export async function purchasedUntil(owner: string) {
  await orders();
  const rows = await db().prepare("SELECT days,paid_at FROM course_orders WHERE owner=? AND status='paid' ORDER BY paid_at,id").bind(owner).all<{days:number,paid_at:number}>();
  return rows.results.reduce((end,row)=>Math.max(row.paid_at,end)+row.days*day,0);
}
export async function checkout(owner: string, days: unknown) {
  if (days !== 30 && days !== 365) return reply("Выбери тариф.",400);
  if (!paymentsReady()) return reply("Касса пока не подключена. Все уроки сейчас открыты бесплатно.",503);
  const amount = (days === 30 ? commerce.price : commerce.yearPrice).toFixed(2);
  const id = crypto.randomUUID();
  await orders();
  await db().prepare("INSERT INTO course_orders(id,owner,days,amount) VALUES(?,?,?,?)").bind(id,owner,days,amount).run();
  const back = "https://baduar8n-crypto.github.io/vsego-polno-english/#profile";
  const response = await fetch("https://rollypay.io/api/v1/payments", {
    method:"POST", redirect:"error", headers:{"Content-Type":"application/json","X-API-Key":settings().ROLLYPAY_API_KEY!,"X-Nonce":crypto.randomUUID()},
    body:JSON.stringify({order_id:id,amount,payment_currency:"RUB",description:"Всего полно — курс английского на "+days+" дней",success_redirect_url:back,fail_redirect_url:back})
  });
  if (!response.ok) return reply("Касса не смогла сформировать счёт. Попробуй позже.",502);
  const result = await response.json() as {order_id:string,payment_id:string,pay_url:string};
  if (result.order_id!==id || !result.payment_id || !/^https:\/\/pay\.rollypay\.io\/pay\/[\w-]+$/.test(result.pay_url)) return reply("Касса вернула некорректный счёт.",502);
  await db().prepare("UPDATE course_orders SET payment_id=? WHERE id=? AND (payment_id IS NULL OR payment_id=?)").bind(result.payment_id,id,result.payment_id).run();
  return Response.json({url:result.pay_url},{headers:{"Cache-Control":"no-store"}});
}
export async function callback(request:Request) {
  const secret=settings().ROLLYPAY_SIGNING_SECRET;
  if (!secret) return reply("Касса не подключена.",503);
  const stamp=request.headers.get("X-Timestamp") || "";
  const signature=request.headers.get("X-Signature") || "";
  if (!/^\d{10}$/.test(stamp) || !/^[\da-f]{64}$/i.test(signature)) return reply("Подпись обязательна.",403);
  const raw=await request.text();
  if(raw.length>32000) return reply("Слишком большой запрос.",413);
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
  const bytes=Uint8Array.from(signature.match(/../g)!,pair=>parseInt(pair,16));
  if (!await crypto.subtle.verify("HMAC",key,bytes,enc.encode(stamp+"."+raw))) return reply("Неверная подпись.",403);
  const event=JSON.parse(raw);
  const statuses=["paid","refunded","chargeback","expired","canceled"];
  if(event.test!==false || !statuses.includes(event.status) || event.event_type!=="payment."+event.status) return new Response(null,{status:204});
  await orders();
  await db().prepare(`UPDATE course_orders SET payment_id=?,status=?,event_time=?,
    paid_at=CASE WHEN ?='paid' THEN COALESCE(paid_at,?) ELSE paid_at END
    WHERE id=? AND amount=? AND ?='RUB' AND (payment_id IS NULL OR payment_id=?)
    AND event_time<=? AND status NOT IN ('refunded','chargeback')
    AND NOT(status='paid' AND ?='expired')`).bind(event.payment_id,event.status,Number(stamp),event.status,Date.now(),event.order_id,event.amount,event.currency,event.payment_id,Number(stamp),event.status).run();
  return new Response(null,{status:204});
}
