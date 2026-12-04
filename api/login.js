import {createSession,setSession} from '../lib/auth.js';
export default async function handler(req,res) {
  if(req.method!=='POST') return res.status(405).json({ok:false,error:'Method not allowed'});
  if(!process.env.SESSION_SECRET) return res.status(500).json({ok:false,error:'SESSION_SECRET belum diatur'});
  let body=req.body;
  if(typeof body==='string'){try{body=JSON.parse(body)}catch{body={}}}
  const username=String(body?.username||'');
  const password=String(body?.password||'');
  if(username!==process.env.ADMIN_USERNAME || password!==process.env.ADMIN_PASSWORD)
    return res.status(401).json({ok:false,error:'Username atau password salah'});
  setSession(res,createSession(username));
  return res.status(200).json({ok:true});
}
