import { pending } from './store.mjs'
import { profile, authorizedHost } from './http.mjs'
import { payload, send, verify, yesaasHost } from './channels.mjs'
import { Forms } from './forms.mjs'

export function eligible(d,p) {
  if(d.mode==='paused')return 'paused'
  if(authorizedHost(new URL(d.submit).hostname,p.host))return 'self_submission'
  if(!d.requires.every(rule=>rule.split(' or ').some(tag=>p.features.includes(tag))))return 'not_a_fit'
  if(d.id==='sitesontop')return ''
  if(d.id==='yesaas' && !yesaasHost(p.host))return 'not_a_fit'
  if(d.id==='yesaas' && p.description?.length>300)return 'insufficient_metadata'
  if(!p.name || ((d.fields.description || d.fields.tagline==='description') && !p.description))return 'insufficient_metadata'
  for(const field of ['feed','repository','docs','skillURL']){
    if(d.fields[field] && !p.references?.[field])return 'insufficient_metadata'
  }
  return ''
}

export async function run({host,dirs,db,action,now=new Date(),getProfile=profile,lookup=verify,
                           api=send,forms=new Forms(),checked=false}) {
  if(!['submit','dry-run','verify','due','begin-form'].includes(action))throw Error('Invalid command')
  const write=['submit','begin-form'].includes(action)
  if(action==='begin-form' && (dirs.length!==1 || dirs[0].mode==='api'))throw Error('Select one web directory')
  if(action==='begin-form' && !checked)throw Error('Check free access, terms, rights and duplicates first')
  // This route accepts a domain only and validates the homepage independently.
  const onlyDomain=dirs.length===1 && dirs[0].id==='sitesontop'
  const site=write || action==='dry-run'
    ? (onlyDomain?{host,url:'https://'+host+'/',features:['general']}:await getProfile(host))
    : null
  const outcomes=[]
  let acceptedThisRun=0
  try {
    for(const d of dirs) {
      const row=db.get(host,d.id)
      const localized=d.language && site?.languageURLs?.[d.language]
      const p=localized ? {...site,url:localized} : site||{host,url:row.siteURL||'https://'+host+'/'}
      const skip=site ? eligible(d,p) : ''
      if(action==='dry-run') {
        outcomes.push({id:d.id,mode:d.mode,eligibility:skip||'candidate',state:row.state})
        continue
      }
      if(d.mode==='paused'){if(write)db.skip(host,d,'paused');continue}
      if(action==='due' && (!pending(row)||row.due>now.toISOString()))continue
      const canSubmit=write && !row.listing && ['new','skipped','limited'].includes(row.state)
      if(canSubmit && row.due && row.due>now.toISOString())continue
      if(canSubmit && skip) {db.skip(host,d,skip);continue}
      if(write && !canSubmit && (!pending(row)||row.due>now.toISOString()))continue
      if(row.state==='limited' && row.due>now.toISOString())continue
      // Client routes need a live scope, fee and rights check before any submission.
      if(action==='submit' && canSubmit && d.mode==='agent'){db.skip(host,d,'client_browser');continue}
      const found=await lookup(d,p,row)
      db.checked(host,d,found)
      if(!canSubmit || found.url)continue
      if(found.result!=='not_seen') {
        db.skip(host,d,found.result==='pending'?'possible_duplicate':'lookup_'+found.result,found.wait)
        continue
      }
      const begin=()=>db.begin(host,d,new Date(),p.url,action==='begin-form')
      if(action==='begin-form') {
        if(begin())return {ready:true,channel:d.id,form:d.submit,fields:d.fields,site:p}
        continue
      }
      try {
        let result
        if(d.mode==='api'){
          const body=payload(d,p)
          if(!body){db.skip(host,d,'insufficient_metadata');continue}
          if(!begin())continue
          result=await api(d,p,body)
        }else result=await forms.send(d,p,begin)
        if(result.skip) {
          if(result.skip!=='locked')db.skip(host,d,result.skip,result.skip==='rate_limited'?3600:0)
          continue
        }
        const saved=db.finish(host,d,result)
        if(saved?.state==='submitted')acceptedThisRun++
        const conflict=saved?.reason==='possible_duplicate' && saved.ref
        if(saved && (conflict || ['submitted','uncertain'].includes(saved.state)) && saved.reason!=='rate_limited' && !result.wait){
          db.checked(host,d,await lookup(d,p,saved))
        }
      } catch {
        // A durable attempt stays uncertain. Exceptions never become automatic retries.
        db.skip(host,d,'channel_unavailable')
      }
    }
    if(action==='begin-form')return {ready:false,record:db.get(host,dirs[0].id)}
    if(action==='dry-run')return {site,channels:outcomes}
    return {...db.report(host,dirs),acceptedThisRun}
  } finally { await forms.close() }
}
