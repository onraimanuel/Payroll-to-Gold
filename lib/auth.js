import crypto from 'node:crypto';
const cookieName = 'ptg_session';
const secret = () => process.env.SESSION_SECRET || '';
function sign(value) {
  return crypto.createHmac('sha256', secret()).update(value).digest('base64url');
}
export function createSession(username) {
  const payload = Buffer.from(JSON.stringify({u: username, exp: Math.floor(Date.now()/1000)+8*60*60})).toString('base64url');
  return payload+'.'+sign(payload);
}
export function getUser(req) {
  const raw = req.headers.cookie || '';
  const match = raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='));
  if (!match || !secret()) return null;
  const token = decodeURIComponent(match.slice(cookieName.length+1));
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a=Buffer.from(signature), b=Buffer.from(expected);
  if (a.length!==b.length || !crypto.timingSafeEqual(a,b)) return null;
  try {
    const data=JSON.parse(Buffer.from(payload,'base64url').toString());
    if (!data.u || data.exp < Date.now()/1000) return null;
    return data.u;
  } catch { return null; }
}
export function setSession(res, token) {
  res.setHeader('Set-Cookie', `${cookieName}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800`);
}
export function clearSession(res) {
  res.setHeader('Set-Cookie', `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}
export function unauthorized(res) {
  res.status(401).json({ok:false,error:'Silakan login kembali'});
}
