#!/usr/bin/env node
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { domain } from './http.mjs'
import { Ledger, csv } from './store.mjs'
import { verify } from './channels.mjs'
import { catalog, home, prepare } from './runtime.mjs'
import { run } from './engine.mjs'
import { schedule } from './schedule.mjs'

const help=`Usage: node scripts/cli.mjs COMMAND DOMAIN [options]
  submit | dry-run | verify   [--only directory-id[,directory-id]]
  status | export | due
  schedule                    enable | status | pause | remove
  begin-form                  directory-id --checked
  skip-form                   directory-id reason
  finish-form                 directory-id accepted | unknown | refused | blocked-before-send
  proof                       directory-id https://directory.example/public-page
  list                        (no domain)
Only submit and the explicitly reserved client-browser workflow allow external submissions.`

process.umask(0o077)
async function main(args) {
  const [action,raw,...rest]=args
  if(!action||['--help','help','-h'].includes(action))return help
  if(action==='list')return catalog.map(({id,name,mode,submit,fee,consent,requires})=>({id,name,mode,submit,fee,consent,requires}))
  if(!['submit','dry-run','verify','status','due','export','schedule','begin-form','skip-form','finish-form','proof'].includes(action))
    throw Error('Unknown command')
  const host=domain(raw)
  if(action==='schedule' && rest.length===1) {
    if(rest[0]==='enable')prepare()
    return schedule(host,rest[0])
  }
  let dirs=catalog
  const checked=action==='begin-form' && rest.length===2 && rest[1]==='--checked'
  if(checked)rest.pop()
  const single=['begin-form','skip-form','finish-form','proof'].includes(action)
  if(single && rest.length===(action==='begin-form'?1:2)) {
    dirs=catalog.filter(d=>d.id===rest[0])
    if(!dirs.length || dirs[0].mode==='paused' || (dirs[0].mode==='api'&& action!=='proof')) throw Error('Invalid channel')
  } else if(['submit','dry-run','verify'].includes(action)&&rest[0]==='--only'&&rest.length===2) {
    const ids=new Set(rest[1].split(','))
    dirs=catalog.filter(d=>ids.has(d.id))
    if(ids.size!==dirs.length)throw Error('Unknown directory ID')
  } else if(rest.length || single || action==='schedule')throw Error('Invalid arguments. Use --help.')
  const db=new Ledger()
  try {
    if(action==='status')return db.report(host)
    if(action==='export') {
      const file=join(home,host+'-'+Date.now()+'.csv')
      writeFileSync(file,csv(db.report(host)),{flag:'wx',mode:0o600})
      return {file}
    }
    if(action==='skip-form') {
      const reason=rest[1]
      if(!['verification_required','contact_required','payment_required','consent_required',
        'terms_restrict','asset_unavailable','free_unconfirmed','insufficient_metadata','not_a_fit','possible_duplicate','unavailable','browser_unavailable'].includes(reason))
        throw Error('Invalid skip reason')
      return db.skip(host,dirs[0],reason)
    }
    if(action==='finish-form') {
      const state=new Map([['accepted','submitted'],['unknown','uncertain'],['refused','rejected'],
        ['blocked-before-send','skipped']]).get(rest[1])
      const previous=db.get(host,dirs[0].id)
      if(!state || previous.reason!=='client_reserved' || previous.state!=='uncertain')throw Error('No reserved client form')
      return db.finish(host,dirs[0],{state,reason:'client_'+rest[1]})
    }
    if(action!=='due')prepare()
    if(action==='proof') {
      const d=dirs[0],row=db.get(host,d.id)
      const result=await verify(d,{host,url:row.siteURL||'https://'+host+'/'},row,undefined,rest[1])
      if(!result.url)throw Error('Could not confirm a public directory link')
      return db.checked(host,d,result)
    }
    const result=await run({host,dirs,db,action,checked})
    if(action==='due')return
    return result
  } finally {db.close()}
}

try {
  const result=await main(process.argv.slice(2))
  if(result!==undefined)console.log(typeof result==='string'?result:JSON.stringify(result,null,2))
} catch (error) {
  const msg=String(error.message)
  console.error(/^[a-zA-Z][a-zA-Z0-9 :.,-]{0,115}$/.test(msg)?msg:'Operation failed. Check prerequisites and local status before retrying.')
  process.exitCode=1
}
