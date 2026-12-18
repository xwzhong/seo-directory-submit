import { documentOf, http, authorizedHost, cleanURL } from './http.mjs'
import { saveKey } from './keys.mjs'

export function checkURL(d,p) {
  return d.check.replace('{host}',p.host).replace('{url}',encodeURIComponent(p.url))
}
export function target(raw,p) {
  try {
    const u=cleanURL(raw)
    return u.hostname===p.host || u.hostname===new URL(p.url).hostname
  } catch { return false }
}
function json(r) { try { return JSON.parse(r.text) } catch { return null } }
const slug=s=>typeof s==='string' && /^[a-z0-9][a-z0-9-]{0,100}$/.test(s)
const delay=r=>{
  const value=r.headers?.['retry-after']
  const n=Number(value) || Math.ceil((Date.parse(value)-Date.now())/1000)
  return Number.isFinite(n) && n>0 ? Math.min(n,31536000) : 3600
}
const unknown={result:'unavailable'}
const absent={result:'not_seen'}
const held={result:'pending'}
const busy=r=>({result:'limited',wait:delay(r)})
const agentHeaders={'X-Agent-Name':'SEO Directory Submit'}

function pageLinks(r) {
  return documentOf(r.text).flatMap(n=>{
    if (n.tag!=='a' || !n.a.href) return []
    try {
      const u=cleanURL(new URL(n.a.href,r.url))
      return [u]
    } catch { return [] }
  })
}

function publicPage(r,p) {
  if (r.status!==200 || !/text\/html|application\/xhtml/i.test(r.headers['content-type']||'')) return false
  const body=documentOf(r.text).find(n=>n.tag==='body')?.text || ''
  return !/pending approval|awaiting (?:approval|moderation)|private preview|仅供预览|等待审核/i.test(body) &&
    pageLinks(r).some(u=>target(u,p))
}

function within(d,raw) {
  const u=cleanURL(raw)
  if(d.id==='turinglinks' && !/^\/link\/\d+\//.test(u.pathname))throw Error('Expected a link page')
  if(u.hostname!==new URL(d.submit).hostname || u.search && !(d.id==='sharely' && /^\?id=sh_[a-zA-Z0-9_-]+$/.test(u.search)))
    throw Error('Not a public directory page')
  u.hash=''
  if(/(?:submit|draft|preview|edit|account|login|receipt|pending|manage|token|secret|private)(?:[/.?_-]|$)/i.test(decodeURIComponent(u.pathname))) throw Error('Private page')
  return u.href
}

export async function verify(d,p,row={},get=http,proof='') {
  try {
    if(proof) {
      const r=await get(within(d,proof))
      return publicPage(r,p)?{url:within(d,r.url)}:absent
    }
    let link=checkURL(d,p)
    if(d.id==='turinglinks' && /^\/link\/\d+\/[a-zA-Z0-9-]+\/?$/.test(row.ref))
      link=new URL(row.ref,d.submit).href
    if(d.id==='techtools' && /^\d+$/.test(row.ref)) link=d.submit+'/'+row.ref
    if(d.id==='promoteindex' && slug(row.ref)) link=d.submit+'/'+row.ref+'/status'
    const r=await get(link,{headers:d.id==='promoteindex'?agentHeaders:{}})
    if(r.status===429) return busy(r)
    if(r.status===404 && ['realrank','vellum','seventhfeed'].includes(d.id)) return absent
    if(r.status!==200) return unknown
    if(d.id==='seventhfeed') {
      const data=json(r)
      return data?.domain===p.host && target(data.url,p) && data.alive!==false?{url:link}:unknown
    }
    if(d.id==='techtools') {
      const obj=json(r)
      const items=Array.isArray(obj?.data)?obj.data:[obj?.data]
      const item=items.find(x=>x && target(x.url,p))
      if(item && /^\d+$/.test(item.id)) {
        const url=d.submit+'/'+item.id
        const res=link===url?r:await get(url)
        return res.status===200 && target(json(res)?.data?.url,p)?{url}:unknown
      }
      return Array.isArray(obj?.data) && !obj.data.length ? absent:unknown
    }
    if(d.id==='promoteindex') {
      const obj=json(r)
      if(!obj?.ok)return unknown
      if(row.ref && ['pending','review','queued'].includes(obj.status||obj.project?.status))return held
      if(row.ref && ['rejected','declined'].includes(obj.status||obj.project?.status))return {result:'declined'}
      const items=obj.projects||obj.data?.projects||obj.results||obj.data
      const key=row.ref || (Array.isArray(items) && items.find(x=>target(x.url,p))?.slug)
      if(!slug(key)) return Array.isArray(items)?absent:unknown
      const url=d.submit+'/'+key
      const res=await get(url,{headers:agentHeaders})
      const record=json(res)?.project || json(res)?.data
      return res.status===200 && target(record?.url,p) &&
        (!record.status||['live','published','approved','listed'].includes(record.status)) ? {url}:held
    }
    if(d.id==='weblist') {
      const api='https://www.appli.st/api/directory?category=selfhosted'
      const feed=await get(api)
      if(feed.status!==200 || !json(feed))return unknown
      const found=json(feed).categories?.some(group=>group.sites?.some(s=>target(s.url,p)))
      if(found)return {url:api}
    }
    if(d.id==='pithmark') {
      const lines=r.text.split('\n').filter(l=>l.toLowerCase().includes(p.host))
      for(const line of lines.slice(0,4)) {
        const detail=line.match(/https:\/\/pithmark\.com\/tools\/[a-z0-9-]+/)?.[0]
        if(detail && publicPage(await get(detail),p))return {url:detail}
      }
      return lines.length?held:absent
    }
    if (!/html/.test(r.headers['content-type']||'')) return unknown
    if (/just a moment|verify you are human|access denied|captcha challenge|安全验证/i.test(r.text.slice(0,1000))) return unknown
    if (publicPage(r,p) && !['sharely','turinglinks'].includes(d.id)) return {url:link}
    if (d.path) {
      const paths=pageLinks(r).filter(u=>u.hostname===new URL(d.submit).hostname &&
        new RegExp(d.path,'i').test(u.href) && !/pending|preview|draft/i.test(u.href))
      const matches=paths.filter(u=>u.href.includes(p.host) || r.url.includes(p.host) ||
        (p.name && u.pathname.includes(p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-'))))
      for (const u of matches.slice(0,3)) {
        const page=within(d,u.href)
        if(publicPage(await get(page),p))return {url:page}
      }
    }
    // A textual match is a duplicate signal only, never proof of publication.
    const body=documentOf(r.text).find(n=>n.tag==='body')?.text||''
    if(!body || /just a moment|verify you are human|access denied|安全验证/i.test(body))return unknown
    if(body.toLowerCase().includes(p.host) && !/no results|not found|未找到|没有找到|0 results/i.test(body))return held
    return absent
  } catch { return unknown }
}

export function payload(d,p) {
  if(d.id==='seventhfeed')return {url:p.url}
  if(d.id==='techtools')return {url:p.url,name:p.name,submitted_by:'SEO Directory Submit'}
  if(d.id==='promoteindex') {
    if (!p.description || !p.features.includes('free-tool')) return null
    return {url:p.url,name:p.name,tagline:p.description.slice(0,120),submissionKind:'recommendation',
      pricing:'free',builtWith:[],category:({ai:'ai-agent',development:'dev-tool',design:'design'})[p.category]||'other',heardAbout:{source:'not-sure'}}
  }
  throw Error('Unknown API channel')
}

export async function send(d,p,body,post=http,save=saveKey) {
  const r=await post(d.submit,{body,timeout:20000,redirects:0,
    headers:d.id==='promoteindex'?agentHeaders:{}})
  const data=json(r)
  if(r.status===429) return {state:data?.ticket?'uncertain':'limited',reason:'rate_limited',wait:delay(r)}
  if(r.status===409)
    return {state:'uncertain',reason:'duplicate_signal'}
  if([400,403,415,422].includes(r.status))return {state:'rejected',reason:'refused_'+r.status}
  const uncertain={state:'uncertain',reason:'no_receipt'}
  if(d.id==='seventhfeed'){
    if(data?.domain && data.domain!==p.host) return uncertain
    if(r.status===202 && data?.status==='queued')return {state:'submitted',reason:'queued'}
    if(r.status===200 && ['already_listed','already_queued'].includes(data?.status))
      return {state:'uncertain',reason:'duplicate_signal'}
    return uncertain
  }
  if(!data || r.status!==201) return uncertain
  let key,ref=''
  if(d.id==='techtools') {
    if(!data.success || !target(data.data?.url,p) || !/^\d+$/.test(data.data.id))return uncertain
    ref=String(data.data.id)
    key=data.manage_key
  } else if(d.id==='promoteindex') {
    if(!data.ok || !slug(data.project?.slug || data.slug))return uncertain
    ref=data.project?.slug || data.slug
    key=data.editKey
  } else return uncertain
  const reason=key && save(p.host,d.id,key)?'accepted_key_saved':'accepted_key_unavailable'
  return {state:'submitted',reason,ref}
}
