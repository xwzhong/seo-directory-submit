import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { home } from './runtime.mjs'

// Pass secrets on stdin only. Never put them in arguments, URLs, diagnostics or the ledger.
export function saveKey(host,id,key) {
  if(typeof key!=='string'||!key||/[\r\n\0]/.test(key))return false
  const label='seo-directory-submit:'+id+':'+host
  const hash=createHash('sha256').update(label).digest('hex')
  const run=(cmd,args,input)=>spawnSync(cmd,args,{input,encoding:'utf8',windowsHide:true,timeout:12000})
  try {
    if(process.platform==='win32') {
      const code=`$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Security
        $data=[Text.Encoding]::UTF8.GetBytes([Console]::In.ReadToEnd())
        [Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Protect($data,$null,'CurrentUser'))`
      const r=run('powershell.exe',['-NonInteractive','-NoProfile','-Command',code],key)
      if (r.status!==0 || !r.stdout.trim()) return false
      mkdirSync(join(home,'keys'),{recursive:true,mode:0o700})
      writeFileSync(join(home,'keys',hash+'.dpapi'),r.stdout.trim(),{mode:0o600,flag:'wx'})
      return true
    }
    if(process.platform==='darwin') {
      if(!/^[a-zA-Z0-9._~+/=-]+$/.test(key)) return false
      return run('/usr/bin/security',['-i'],`add-generic-password -U -s seo-directory-submit -a "${hash}" -w "${key}"\n`).status===0
    }
    return run('secret-tool',['store','--label='+label,'service','seo-directory-submit','account',hash],key).status===0
  } catch { return false }
}
