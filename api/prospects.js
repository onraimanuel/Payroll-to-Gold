import {getUser,unauthorized} from '../lib/auth.js';
import {db} from '../lib/db.js';
const fields='id,prospect_id,worker_name,company,status,education,account_status,transaction_status,repeat_status,followup_date,officer,notes';
const toClient=r=>({id:r.id,prospectId:r.prospect_id,workerName:r.worker_name,company:r.company,status:r.status,education:r.education,account:r.account_status,transaction:r.transaction_status,repeat:r.repeat_status,followup:r.followup_date,officer:r.officer,notes:r.notes});
const statuses=['Prospek','Sudah Edukasi','Interested','Gold Account Opened','First Transaction','Active Customer','Follow-up'];
export default async function handler(req,res) {
  if(!getUser(req)) return unauthorized(res);
  try {
    if(req.method==='GET') {
      const rows=await db(`prospects?select=${fields}&order=id.desc`,{method:'GET'});
      return res.status(200).json({ok:true,records:rows.map(toClient)});
    }
    let body=req.body;
    if(typeof body==='string'){try{body=JSON.parse(body)}catch{body={}}}
    if(req.method==='DELETE') {
      const id=Number(body?.id);
      if(!id) return res.status(400).json({ok:false,error:'ID tidak valid'});
      await db(`prospects?id=eq.${id}`,{method:'DELETE',prefer:'return=minimal'});
      return res.status(200).json({ok:true});
    }
    if(req.method==='POST') {
      const id=Number(body?.id)||0, r=body?.record||{};
      const worker_name=String(r.workerName||'').trim(), company=String(r.company||'').trim();
      if(!worker_name||!company) return res.status(422).json({ok:false,error:'Nama pekerja dan company wajib diisi'});
      const record={
        prospect_id:String(r.prospectId||'').trim(),worker_name,company,
        status:statuses.includes(r.status)?r.status:'Prospek',
        education:r.education==='Sudah'?'Sudah':'Belum',
        account_status:r.account==='Sudah'?'Sudah':'Belum',
        transaction_status:r.transaction==='Sudah'?'Sudah':'Belum',
        repeat_status:r.repeat==='Sudah'?'Sudah':'Belum',
        followup_date:r.followup||null,officer:String(r.officer||'').trim(),notes:String(r.notes||'').trim()
      };
      let rows;
      if(id) rows=await db(`prospects?id=eq.${id}`,{method:'PATCH',body:JSON.stringify(record)});
      else rows=await db('prospects',{method:'POST',body:JSON.stringify(record)});
      return res.status(200).json({ok:true,record:toClient(rows[0])});
    }
    return res.status(405).json({ok:false,error:'Method not allowed'});
  } catch(e) {
    return res.status(500).json({ok:false,error:e.message||'Server error'});
  }
}
