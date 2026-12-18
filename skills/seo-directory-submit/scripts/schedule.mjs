import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, dirname } from 'node:path'
import { root } from './runtime.mjs'
import { domain } from './http.mjs'

const xml=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const unit=s=>'"'+s.replaceAll('\\','\\\\').replaceAll('"','\\"').replaceAll('%','%%').replaceAll('$',()=>'$'+'$')+'"'
export function spec(raw,os=process.platform,base=homedir(),exe=process.execPath,script=join(root,'scripts','cli.mjs')) {
  const host=domain(raw)
  const name='seo-directory-submit-'+createHash('sha256').update(host).digest('hex').slice(0,20)
  const args=[exe,script,'due',host]
  if(args.some(x=>/[\n\r\0]/.test(x)))throw Error('Invalid path')
  if(os==='win32'){
    if(args.some(x=>x.includes('"')))throw Error('Invalid Windows path')
    const tr=`"${exe}" "${script}" due ${host}`
    if(tr.length>261)throw Error('Task path too long. Install in a shorter user directory.')
    return {name,command:'schtasks.exe',enable:['/Create','/TN',name,'/SC','DAILY','/ST','10:00','/TR',tr,'/F'],
      pause:['/Change','/TN',name,'/Disable'],remove:['/Delete','/TN',name,'/F'],status:['/Query','/TN',name,'/FO','LIST']}
  }
  if(os==='darwin'){
    const file=join(base,'Library','LaunchAgents',name+'.plist')
    const target='gui/'+(process.getuid?.()??0)
    const plist=`<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict><key>Label</key><string>${name}</string>
<key>ProgramArguments</key><array>${args.map(s=>'<string>'+xml(s)+'</string>').join('')}</array>
<key>StartCalendarInterval</key><dict><key>Hour</key><integer>10</integer><key>Minute</key><integer>0</integer></dict>
</dict></plist>\n`
    return {name,files:{[file]:plist},command:'launchctl',enable:['bootstrap',target,file],
      remove:['bootout',target+'/'+name],pause:['bootout',target+'/'+name],status:['print',target+'/'+name]}
  }
  if(os!=='linux')throw Error('Unsupported scheduler')
  const path=join(base,'.config','systemd','user',name)
  return {name,command:'systemctl',files:{
    [path+'.service']:`[Unit]\nDescription=Check public directory listings\n[Service]\nType=oneshot\nExecStart=${args.map(unit).join(' ')}\n`,
    [path+'.timer']:`[Unit]\nDescription=Check pending submissions at 10:00\n[Timer]\nOnCalendar=*-*-* 10:00:00\nPersistent=true\n[Install]\nWantedBy=timers.target\n`
  },enable:['--user','enable','--now',name+'.timer'],pause:['--user','disable','--now',name+'.timer'],
    remove:['--user','disable','--now',name+'.timer'],status:['--user','is-active',name+'.timer']}
}
export function schedule(host,action) {
  if (!['enable','pause','status','remove'].includes(action))throw Error('Use enable, pause, status or remove')
  const s=spec(host)
  const run=(args,strict=true)=>{
    const r=spawnSync(s.command,args,{encoding:'utf8',windowsHide:true,timeout:15000})
    if(r.error || (strict && r.status!==0))throw Error('Scheduler unavailable or command failed: '+s.command)
    return r
  }
  const files=Object.entries(s.files||{})
  const mac=process.platform==='darwin'
  const reload=()=>{if(process.platform==='linux')run(['--user','daemon-reload'])}
  if(action==='status'){
    const r=run(s.status,false)
    const paused=mac && existsSync(files[0][0]+'.paused')
    const installed=files.some(([file])=>existsSync(file))
    return {host,scheduler:s.command,registered:r.status===0||paused||installed,
      state:paused?'paused':r.status===0?(process.platform==='win32'?'see_detail':'active'):installed?'inactive':'not_found',
      detail:r.stdout.trim().slice(0,650)}
  }
  if(action==='enable'){
    if(mac && run(s.status,false).status===0)run(s.pause)
    for(const [path,content] of files){
      mkdirSync(dirname(path),{recursive:true,mode:0o700})
      writeFileSync(path,content,{mode:0o600})
    }
    reload()
    run(s.enable)
    if(mac)rmSync(files[0][0]+'.paused',{force:true})
  }else if(mac){
    const path=files[0][0]
    if(run(s.status,false).status===0)run(s.remove)
    if(action==='pause' && existsSync(path))writeFileSync(path+'.paused',host,{mode:0o600})
    rmSync(path,{force:true})
    if(action==='remove')rmSync(path+'.paused',{force:true})
  }else{
    run(s[action])
    if(action==='remove'){
      for(const [path] of files)rmSync(path,{force:true})
      reload()
    }
  }
  return {host,action,task:s.name,time:'10:00 local',mode:'read-only'}
}
