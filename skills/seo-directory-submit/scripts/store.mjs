import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { catalog, home } from './runtime.mjs'

const initial = { state:'new', reason:'not_run', listing:'', checked:'', due:'', ref:'', accepted:'', firstSeen:'' }
export const pending = row => !row.listing && row.decision!=='declined' && ['uncertain','submitted'].includes(row.state)

export class Ledger {
  constructor(path) {
    if(!path) {
      mkdirSync(home,{recursive:true,mode:0o700})
      path=join(home,'submissions.sqlite')
    }
    this.db=new DatabaseSync(path)
    this.db.exec(`PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS entries(
        host TEXT, directory TEXT, data TEXT NOT NULL, PRIMARY KEY(host,directory));
      CREATE TABLE IF NOT EXISTS events(
        id INTEGER PRIMARY KEY, host TEXT, directory TEXT, at TEXT, data TEXT);`)
  }
  close() { this.db.close() }
  get(host,id) {
    const row=this.db.prepare('SELECT data FROM entries WHERE host=? AND directory=?').get(host,id)
    return {...initial,...(row ? JSON.parse(row.data) : {})}
  }
  update(host,id,mutate) {
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const row=this.get(host,id)
      const changes=mutate(row)
      if (changes) {
        Object.assign(row,changes)
        const json=JSON.stringify(row)
        this.db.prepare('INSERT OR REPLACE INTO entries VALUES(?,?,?)').run(host,id,json)
        this.db.prepare('INSERT INTO events(host,directory,at,data) VALUES(?,?,?,?)')
          .run(host,id,new Date().toISOString(),json)
      }
      this.db.exec('COMMIT')
      return changes ? row : null
    } catch(e) { this.db.exec('ROLLBACK'); throw e }
  }
  // Persist uncertainty BEFORE a possible write. A crash cannot turn an attempt into a fresh job.
  begin(host,d,now=new Date(),siteURL='',client=false) {
    return this.update(host,d.id,r=>{
      if (r.listing || !['new','skipped','limited'].includes(r.state) || (r.due && r.due>now.toISOString())) return
      return {state:'uncertain',siteURL,reason:client?'client_reserved':'awaiting_receipt',attempted:now.toISOString(),
        due:new Date(+now+86400000).toISOString()}
    })
  }
  skip(host,d,reason,wait=0) {
    return this.update(host,d.id,r=>!r.listing && ['new','skipped','limited'].includes(r.state) && !(r.due && r.due>new Date().toISOString())
      ? {state:wait?'limited':'skipped',reason,due:wait?new Date(Date.now()+wait*1000).toISOString():''}:null)
  }
  finish(host,d,{state,reason,ref='',wait=0},now=new Date()) {
    if(!['submitted','limited','rejected','uncertain','skipped'].includes(state)) throw Error('Invalid result')
    return this.update(host,d.id,r=>{
      if(r.state!=='uncertain' || r.reason!==(reason.startsWith('client_')?'client_reserved':'awaiting_receipt')) return
      const seconds=wait || (state==='limited'?3600:d.days*86400)
      return {state,reason,ref,accepted:state==='submitted'?now.toISOString():'',
        due:['submitted','uncertain','limited'].includes(state)?new Date(+now+seconds*1000).toISOString():''}
    })
  }
  checked(host,d,{url='',result='not_seen',wait=0},now=new Date()) {
    return this.update(host,d.id,r=>{
      const at=now.toISOString()
      if(url) return {listing:url,checked:at,firstSeen:r.firstSeen||at,due:'',lastCheck:'public',
        ...(['new','skipped','limited'].includes(r.state) || r.reason==='existing_receipt'?{state:'existing',reason:'already_listed'}:{})}
      if(result==='declined' && !r.listing && pending(r)) return {checked:at,lastCheck:result,due:'',decision:'declined'}
      return {checked:at,lastCheck:result,
        due:pending(r)?new Date(+now+(wait || d.days*86400)*1000).toISOString():r.due}
    })
  }
  report(host,dirs=catalog) {
    const rows=dirs.map(d=>({id:d.id,name:d.name,...this.get(host,d.id)}))
    const n=fn=>rows.filter(fn).length
    const submitted=n(r=>r.state==='submitted')
    const notSubmitted={}
    for(const r of rows) if(r.state!=='submitted') notSubmitted[r.reason]=(notSubmitted[r.reason]||0)+1
    return {host,total:rows.length,submitted,unsubmitted:rows.length-submitted,
      listed:n(r=>!!r.listing),staleEvidence:n(r=>!!r.listing && r.lastCheck!=='public'),listedAfterSubmission:n(r=>!!r.listing && r.state==='submitted'),
      preexisting:n(r=>!!r.listing && r.state==='existing'),
      unattributed:n(r=>!!r.listing && !['submitted','existing'].includes(r.state)),
      pending:n(r=>pending(r) && r.state==='submitted'),declined:n(r=>r.decision==='declined'),uncertain:n(r=>pending(r) && r.state==='uncertain'),
      notSubmitted,rows}
  }
}

export function csv(report) {
  const keys=['id','name','state','reason','attempted','accepted','firstSeen','listing','checked','lastCheck','due']
  const field=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  return '\ufeff'+[['host',...keys],...report.rows.map(r=>[report.host,...keys.map(k=>r[k])])]
    .map(row=>row.map(field).join(',')).join('\r\n')+'\r\n'
}
