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


const sotURL=p=>'https://sitesontop.com/en/sites/'+p.host+'/'
const responseJSON=r=>/^application\/json(?:\s*;|$)/i.test(r.headers?.['content-type']||'')?json(r):null
const listed=(data,p)=>data?.status==='listed' && data.domain===p.host && data.url===sotURL(p)

async function checkSitesOnTop(d,p,get,proof) {
  const url=sotURL(p)
  if(proof && proof!==url)return unknown
  let fallback={result:'api_unavailable'}
  if(!proof) {
    const r=await get(checkURL(d,p),{redirects:0})
    const data=responseJSON(r)
    if(r.status===429)return busy(r)
    if(r.status===409 && data?.error==='processing')return {result:'processing',wait:delay(r)}
    if(r.status===503)return {result:'unavailable',wait:delay(r)}
    if(r.status===404 && data?.error==='not_found' && data.next==='submit')return absent
    if(r.status===404 && data?.error==='disabled')fallback={result:'disabled'}
    else if(r.status===200 && listed(data,p))fallback={result:'unverified_listing'}
    else if(r.status!==404)return unknown
  }
  // A public detail may outlive the API. It can prove presence, never absence.
  const r=await get(url,{redirects:0})
  if(r.status===429)return busy(r)
  if(r.status!==200 || r.url!==url || !/^text\/html\b/i.test(r.headers?.['content-type']||''))return fallback
  const nodes=documentOf(r.text)
  const text=nodes.find(n=>n.tag==='body')?.text || ''
  if(/pending approval|awaiting (?:approval|moderation)|private preview|仅供预览|等待审核/i.test(text))return fallback
  const outbound=nodes.some(n=>n.tag==='a' && n.a['data-out']===p.host &&
    ['https://'+p.host+'/','http://'+p.host+'/'].includes(n.a.href))
  return outbound && nodes.some(n=>n.tag==='h1' && n.text)?{url}:fallback
}

async function submitSitesOnTop(d,p,post) {
  const unknown={state:'uncertain',reason:'no_receipt'}
  let r
  try {r=await post(d.submit,{body:{domain:p.host},timeout:95000,redirects:0})}
  catch {return {...unknown,reason:'delivery_unknown'}}
  const data=responseJSON(r)
  if(!data)return unknown
  if(r.status===201 && listed(data,p) && data.created===true)return {state:'submitted',reason:'accepted'}
  if(r.status===200 && listed(data,p) && data.created===false)return {...unknown,reason:'existing_receipt'}
  if(r.status===404 && data.error==='disabled')return {state:'skipped',reason:'api_disabled'}
  if(r.status===429 && data.error==='rate_limited')return {state:'limited',reason:'rate_limited',wait:delay(r)}
  if(r.status===409 && data.error==='processing')return {...unknown,reason:'processing',wait:delay(r)}
  if(r.status===503){
    const reason=['classification_unavailable','source_unavailable','incomplete'].includes(data.error)?data.error:'unavailable'
    return {...unknown,reason,wait:delay(r)}
  }
  if(r.status===422 && data.error==='unreachable'){
    const reason=['invalid_html','invalid_host','timeout','too_large','not_found','fetch_failed'].includes(data.reason)?data.reason:'unreachable'
    return {state:'rejected',reason:'homepage_'+reason}
  }
  if(r.status===403 && data.error==='non_browser_api')return {state:'rejected',reason:'unsupported_origin'}
  if(r.status===403 && data.error==='unavailable')return {state:'rejected',reason:'site_unavailable'}
  if([400,403,405,415].includes(r.status) && typeof data.error==='string')
    return {state:'rejected',reason:'refused_'+r.status}
  return unknown
}

// Yesaas groups subdomains on the same profile. Never add a different site's parent.
export function yesaasHost(host) {
  const bare=host.replace(/^www\./,'')
  return bare.split('.').length===2?bare:''
}

const library='https://vibing.inc/library/'
const libraryAPI='https://vibing.inc/api/public/library/'

function sameHome(raw,p) {
  try {
    const u=cleanURL(raw)
    return authorizedHost(u.hostname,p.host) && u.pathname===new URL(p.url).pathname && !u.search && !u.hash
  } catch { return false }
}

const builtOrigin='https://built.indie.pit.world'
function builtHome(item,p) {
  return typeof item?.domain==='string' && authorizedHost(item.domain,p.host) &&
    typeof item.url==='string' && sameHome(item.url,p)
}
function builtPage(item,p) {
  if(!builtHome(item,p) || item.status!=='live' || item.category==='adult' || !slug(item.slug))return ''
  const page=builtOrigin+'/p/'+item.slug
  return item.page===page?page:''
}

async function checkBuilt(d,p,get,proof) {
  const host=p.host.replace(/^www\./,'')
  const search=checkURL(d,{...p,host})
  const r=await get(search,{redirects:0})
  if(r.status===429)return busy(r)
  const data=responseJSON(r)
  if(r.status!==200 || r.url!==search || data?.query?.q!==host || data.page!==1 ||
     !Array.isArray(data.products) || data.total!==data.products.length)return unknown
  if(!data.total)return proof?unknown:absent
  const hits=data.products.filter(item=>builtPage(item,p))
  if(hits.length!==1)return held
  const item=hits[0],page=builtPage(item,p)
  if(proof && proof!==page)return unknown
  const url=d.submit+'/'+item.slug
  const detail=await get(url,{redirects:0})
  if(detail.status===429)return busy(detail)
  if(detail.status!==200 || detail.url!==url || builtPage(responseJSON(detail),p)!==page)return unknown
  return {url:page}
}

async function launchBuilt(d,p,post) {
  const opts={body:{url:p.url},redirects:0,timeout:60000}
  const failed={state:'skipped',reason:'validation_failed'}
  let probe
  try { probe=await post(builtOrigin+'/api/v1/preview',opts) } catch { return failed }
  const limited=r=>({state:'limited',reason:'rate_limited',wait:delay(r)})
  if(probe.status===429)return limited(probe)
  const preview=responseJSON(probe)
  if(probe.status!==200 || !builtHome(preview,p) || preview.error || preview.adult ||
     preview.category==='adult' || preview.safe===false || typeof preview.name!=='string' ||
     !preview.name.trim() || /\b(?:nsfw|porn(?:ography)?|adult (?:content|videos?|entertainment|site))\b|色情|成人视频/i.test(
       [p.name,p.description,preview.name,preview.tagline,preview.description].join(' ')))return failed
  const r=await post(d.submit,opts)
  if(r.status===429)return limited(r)
  if([400,401,403,415,422].includes(r.status))return {state:'rejected',reason:'refused_'+r.status}
  const data=responseJSON(r)
  if(r.status===409 || data?.existing)return {state:'uncertain',reason:'duplicate_signal'}
  if(r.status===201 && !data?.error && builtPage(data?.product,p))
    return {state:'submitted',reason:'published',ref:data.product.slug}
  return {state:'uncertain',reason:'no_receipt'}
}

function directoryHTML(r,url) {
  if(r.status!==200 || r.url!==url || !/^text\/html\b/i.test(r.headers?.['content-type']||''))return null
  const nodes=documentOf(r.text)
  const body=nodes.find(n=>n.tag==='body')?.text
  if(!body || /pending approval|private preview|awaiting moderation|access denied|checking your browser/i.test(body))return null
  return nodes
}

// Recent lists are positive evidence only. Before reserving, the agent also
// searches the full catalog in the browser using both domain and site name.
async function checkRecent(d,p,get,proof) {
  const url=proof||d.check
  if(url!==d.check) {
    const path=d.id==='linki'?/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/:/^\/category-[a-z0-9-]+\/$/
    if(within(d,url)!==url || !path.test(new URL(url).pathname))return unknown
  }
  const r=await get(url,{redirects:0})
  if(r.status===429)return busy(r)
  const nodes=directoryHTML(r,url)
  if(!nodes)return unknown
  const links=nodes.filter(n=>n.tag==='a' && n.a.href && n.text)
  if(d.id==='linki') {
    const canonical=nodes.filter(n=>n.tag==='link' && n.a.rel==='canonical')
    const rows=links.filter(n=>n.a.class?.split(/\s+/).includes('link-row') && /^https?:\/\//i.test(n.a.href))
    if(canonical.length!==1 || canonical[0].a.href!==url || !rows.length)return unknown
    return rows.some(n=>sameHome(n.a.href,p))?{url}:absent
  }
  // The directory publishes the destination as text with spacing around
  // dots. Match its heading and URL row, without following tracking redirects.
  const titles=new Set(links.filter(n=>n.parentClass==='part' && /^\/url\d+\/$/.test(n.a.href)).map(n=>n.a.href))
  const rows=links.filter(n=>n.parentClass==='url' && titles.has(n.a.href))
  if(!rows.length)return unknown
  return rows.some(n=>sameHome(n.text.replace(/\s*\.\s*/g,'.'),p))?{url}:absent
}

async function checkMorfeo(d,p,get,proof) {
  const r=await get(d.check,{redirects:0,timeout:25000})
  if(r.status===429)return busy(r)
  const nodes=directoryHTML(r,d.check)
  if(!nodes)return unknown
  const count=Number(nodes.find(n=>n.tag==='body').text.match(/\b(\d+)\s+projekt(?:ů|y)?\s/i)?.[1])
  const cards=nodes.filter(n=>n.tag==='a' && n.a.class?.split(/\s+/).includes('project-card'))
  if(!count || cards.length!==count || new Set(cards.map(n=>n.a.href)).size!==count ||
     cards.some(n=>!/^\/projekt\/[a-z0-9-]+$/.test(n.a.href)))return unknown
  const hits=cards.filter(n=>n.text.toLowerCase().split(/\s+/).some(word=>
    authorizedHost(word.split('/')[0],p.host)))
  if(!hits.length)return proof?unknown:absent
  if(hits.length!==1)return unknown
  const url=new URL(hits[0].a.href,d.check).href
  if(proof && proof!==url)return unknown
  const detail=await get(url,{redirects:0})
  if(detail.status===429)return busy(detail)
  const out=directoryHTML(detail,url)?.filter(n=>n.tag==='a' && n.text==='Navštívit web')
  return out?.length===1 && sameHome(out[0].a.href,p)?{url}:unknown
}

// A same-host link to an insecure or unexpected path may be an existing
// entry. Never follow it or clear the site for resubmission.
function possibleListing(rows,p) {
  return rows.some(n=>{
    try { return authorizedHost(new URL(n.a.href).hostname,p.host) }
    catch { return false }
  })
}

// Accept the submitted homepage and a single optional trailing slash.
// For an unrecorded domain, an exact locale landing path is also a lead.
function localHome(raw,p,lang) {
  try {
    const u=cleanURL(raw), home=cleanURL(p.url)
    if(!authorizedHost(u.hostname,p.host) || u.search || u.hash)return false
    const path=u.pathname.replace(/\/$/,'')
    if(!path || path==='/'+lang)return true
    return path===home.pathname.replace(/\/$/,'') && /^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(path)
  } catch { return false }
}

async function checkSurf(d,p,get,proof) {
  const queries=new Set([p.host,p.host.replace(/^www\./,'').split('.')[0].replaceAll('-','')])
  const urls=[...queries].map(q=>d.check.replace('{host}',q))
  if(proof && !urls.includes(proof))return unknown
  let ambiguous=false
  for(const url of proof?[proof]:urls) {
    const r=await get(url,{redirects:0})
    if(r.status===429)return busy(r)
    const nodes=directoryHTML(r,url)
    const query=new URL(url).searchParams.get('q')
    if(!nodes?.some(n=>n.tag==='h1' && n.text==='Hľadanie: „'+query+'“'))return unknown
    const rows=nodes.filter(n=>n.tag==='a' && n.a.class?.split(/\s+/).includes('listing') && n.a.href)
    if(rows.some(n=>localHome(n.a.href,p,'sk')))return {url}
    if(!rows.length && !nodes.some(n=>n.text.includes('nič nenašli')))return unknown
    if(possibleListing(rows,p))ambiguous=true
  }
  return proof || ambiguous ? unknown : absent
}

async function checkFinnish(d,p,get,proof) {
  const url=proof||d.check
  if(url!==d.check && !/^https:\/\/lisaalinkki\.fi\/linkkihakemisto\/\?(?:t1=[a-z0-9-]{1,48}|p=\d{1,4})$/.test(url))return unknown
  const r=await get(url,{redirects:0})
  if(r.status===429)return busy(r)
  const nodes=directoryHTML(r,url)
  if(!nodes || (url===d.check && !nodes.some(n=>n.tag==='h2' && n.text==='Viimeksi lisätty:')))return unknown
  const links=nodes.filter(n=>n.tag==='a' && n.a.href && n.text)
  const titles=new Set(links.filter(n=>n.a.href!==n.text && !n.a.style &&
    (url===d.check || n.a.class==='is-size-5')).map(n=>n.a.href))
  const rows=links.filter(n=>titles.has(n.a.href) && n.text===n.a.href &&
    (n.a.style==='font-weight:normal' || n.a.class==='has-text-weight-normal'))
  if(!rows.length)return unknown
  if(rows.some(n=>localHome(n.a.href,p,'fi')))return {url}
  return proof || possibleListing(rows,p) ? unknown : absent
}

async function checkWaslat(d,p,get,proof) {
  // Waslat indexes titles. Even a known listing may not appear for a domain.
  const brand=p.host.replace(/^www\./,'').split('.')[0].replaceAll('-','')
  const queries=new Set([p.host,brand])
  if(p.name && /^[\p{L}\p{M}\p{N} .-]{1,80}$/u.test(p.name))queries.add(p.name)
  const urls=[...queries].map(q=>d.check.replace('{host}',encodeURIComponent(q)))
  if(proof && !urls.includes(proof)) {
    const u=cleanURL(proof)
    const q=u.searchParams.get('q')
    if(!q || !/^[\p{L}\p{M}\p{N} .-]{1,80}$/u.test(q) ||
       proof!==d.check.replace('{host}',encodeURIComponent(q)))return unknown
  }
  let ambiguous=false
  for(const url of proof?[proof]:urls) {
    const r=await get(url,{redirects:0})
    if(r.status===429)return busy(r)
    const nodes=directoryHTML(r,url)
    const list=nodes?.filter(n=>n.tag==='ul' && n.a.class==='list-sitess-search')
    if(list?.length!==1 || !list[0].text.startsWith('المواقع'))return unknown
    const links=nodes.filter(n=>n.tag==='a' && n.parentClass==='list-sitess-search')
    if(!links.length) {
      if(!list[0].text.includes('لا يوجد شيئ عما تبحث عنه'))ambiguous=true
      continue
    }
    if(links.length%2)return unknown
    for(let i=0;i<links.length;i+=2) {
      const out=links[i], card=links[i+1]
      if(out.a.class!=='global-icon' || card.a.class!=='anch-sitess' || !card.text)return unknown
      if(!localHome(out.a.href,p,'ar')) {
        if(possibleListing([out],p))ambiguous=true
        continue
      }
      const profile=card.a.href
      if(!/^https:\/\/waslat\.com\/I\/[a-z0-9.-]+$/i.test(profile) ||
         !authorizedHost(profile.split('/').pop().toLowerCase(),p.host))return unknown
      const detail=await get(profile,{redirects:0})
      if(detail.status===429)return busy(detail)
      const visits=directoryHTML(detail,profile)?.filter(n=>n.tag==='a' && n.text==='زيارة الموقع')
      if(visits?.length===1 && localHome(visits[0].a.href,p,'ar'))return {url}
      return unknown
    }
  }
  return proof || ambiguous ? unknown : absent
}

async function checkFirstTR(d,p,get,proof) {
  const map=await get(d.check,{redirects:0,timeout:25000})
  if(map.status===429)return busy(map)
  if(map.status!==200 || map.url!==d.check || !/^(?:application|text)\/xml\b/i.test(map.headers?.['content-type']||'') ||
     !/<urlset(?:\s|>)/i.test(map.text) || !/<\/urlset>\s*$/i.test(map.text) ||
     /<!DOCTYPE|<!ENTITY/i.test(map.text))return unknown
  const locs=[...map.text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m=>m[1])
  if(!locs.length || locs.length!==(map.text.match(/<url(?:\s|>)/gi)||[]).length)return unknown
  const pages=locs.filter(s=>/^https:\/\/1st\.com\.tr\/site\/[a-z0-9-]+$/.test(s))
  if(!pages.length)return unknown
  const host=p.host.replace(/^www\./,'')
  const slugs=new Set([host.split('.')[0],host.replaceAll('.','-')])
  const candidates=pages.filter(s=>{
    const slug=s.split('/').pop()
    return slugs.has(slug) || slugs.has(slug.replace(/-\d+$/,''))
  })
  if(proof && !pages.includes(proof))return unknown
  if(!proof && !candidates.length)return absent
  if(!proof && candidates.length>3)return unknown
  for(const url of proof?[proof]:candidates) {
    const r=await get(url,{redirects:0})
    if(r.status===429)return busy(r)
    const nodes=directoryHTML(r,url)
    if(!nodes)continue
    const canonical=nodes.filter(n=>n.tag==='link' && n.a.rel==='canonical')
    const visit=nodes.filter(n=>n.tag==='a' && n.a.class?.split(/\s+/).includes('ds-visit'))
    if(canonical.length===1 && canonical[0].a.href===url && visit.length===1 &&
       localHome(visit[0].a.href,p,'tr'))return {url}
  }
  return unknown
}


async function checkAIWebDir(d,p,get,proof) {
  const host=p.host.replace(/^www\./,'')
  const page='https://aiwebdir.com/site/'+host.replaceAll('.','-')
  const alias=page.replace('/site/','/site/www-')
  if(proof && proof!==page && proof!==alias)return unknown
  const map=await get(d.check,{redirects:0,timeout:20000})
  if(map.status===429)return busy(map)
  if(map.status!==200 || map.url!==d.check || !/^(application|text)\/xml\b/i.test(map.headers?.['content-type']||'') ||
     !/<urlset(?:\s|>)/i.test(map.text) || !/<\/urlset>\s*$/i.test(map.text) ||
     /<!DOCTYPE|<!ENTITY/i.test(map.text))return unknown
  const urls=[...map.text.matchAll(/<loc>\s*(https:\/\/aiwebdir\.com\/site\/[a-z0-9-]+)\s*<\/loc>/g)].map(m=>m[1])
  if(!urls.length || urls.length!==(map.text.match(/<url(?:\s|>)/gi)||[]).length ||
     urls.length!==(map.text.match(/<loc\b/gi)||[]).length)return unknown
  const hits=urls.filter(u=>u===page || u===alias)
  if(hits.length>1 || (proof && proof!==hits[0]))return unknown
  const url=hits[0]||page
  const r=await get(url,{redirects:0})
  if(r.status===429)return busy(r)
  if(r.url!==url)return unknown
  if(!hits.length)return r.status===404?absent:unknown
  if(r.status!==200 || !/^text\/html\b/i.test(r.headers?.['content-type']||''))return unknown
  const nodes=documentOf(r.text)
  const canonical=nodes.filter(n=>n.tag==='link' && n.a.rel==='canonical')
  const main=nodes.filter(n=>n.tag==='a' && n.a.class?.split(/\s+/).includes('site-visit-link'))
  if(canonical.length!==1 || canonical[0].a.href!==url || main.length!==1 ||
     !sameHome(main[0].a.href,p) || !publicPage(r,p))return unknown
  return {url}
}

async function checkSihao(d,p,get,proof) {
  if(proof && proof!==d.check)return unknown
  const r=await get(d.check,{redirects:0})
  if(r.status===429)return busy(r)
  if(r.status!==200 || r.url!==d.check || !/^text\/html\b/i.test(r.headers?.['content-type']||'') ||
     !/<\/html>\s*$/i.test(r.text))return unknown
  const doc=documentOf(r.text)
  const body=doc.find(n=>n.tag==='body')?.text||''
  if(!body.includes('网站地图') || !body.includes('全部展开'))return unknown
  const links=doc.filter(n=>n.tag==='a' && n.a.href && n.text.trim() && n.a.title &&
    n.a.target==='_blank' && /^https:\/\//i.test(n.a.href))
  if(links.some(n=>sameHome(n.a.href,p)))return {url:d.check}
  // Never treat a shell, incomplete directory or related URL as an empty search.
  if(links.length<100 || body.toLowerCase().includes(p.host) ||
     links.some(n=>target(n.a.href,p)))return unknown
  return absent
}

async function checkVibing(d,p,get,proof) {
  const matches=item=>slug(item?.slug) && item.pageUrl===library+item.slug &&
    authorizedHost(item.domain,p.host) && sameHome(item.url,p)
  let page
  for(const q of new Set([p.host,p.name].filter(Boolean))) {
    const url=libraryAPI+'search?q='+encodeURIComponent(q)
    const r=await get(url,{redirects:0})
    if(r.status===429)return busy(r)
    const data=responseJSON(r)
    if(r.status!==200 || r.url!==url || data?.query?.q!==q || data.query.offset!==0 ||
       !Array.isArray(data.results) || data.count!==data.results.length)return unknown
    const hits=data.results.filter(matches)
    if(hits.length===1){page=hits[0];break}
    // A partial, ambiguous or non-empty result is unsafe for a new suggestion.
    if(data.total!==0 || data.count!==0 || data.nextCursor!==null)return unknown
  }
  if(!page)return proof?unknown:absent
  if(proof && proof!==page.pageUrl)return unknown
  const url=libraryAPI+'gems/'+page.slug
  const r=await get(url,{redirects:0})
  if(r.status===429)return busy(r)
  const item=responseJSON(r)?.gem
  if(r.status!==200 || r.url!==url || !matches(item) || item.slug!==page.slug ||
     (item.status && item.status!=='published'))return unknown
  return {url:item.pageUrl}
}

async function checkNetcity(d,p,get,proof) {
  const query=checkURL(d,p)
  const base=new URL(d.submit).origin
  const path=/^\/\?route=site&slug=([a-zA-Z0-9_-]+)$/
  const isPage=(r,url)=>r.status===200 && r.url===url && /^text\/html\b/i.test(r.headers?.['content-type']||'')
  const hasClass=(n,cls)=>n.a.class?.split(/\s+/).includes(cls)
  let url=proof
  if(!url){
    const search=await get(query,{redirects:0})
    if(search.status===429)return busy(search)
    if(!isPage(search,query))return unknown
    const doc=documentOf(search.text)
    const cards=doc.filter(n=>n.tag==='article' && hasClass(n,'search-result'))
    const empty=doc.some(n=>n.tag==='p' && hasClass(n,'search-page__empty') && n.text==='일치하는 사이트를 찾지 못했습니다.')
    const matches=doc.filter(n=>n.tag==='a' && n.parentClass?.split(/\s+/).includes('search-result__actions') &&
      path.test(n.a.href)).map(n=>n.a.href)
    if(empty && !cards.length && !matches.length && doc.some(n=>n.tag==='h1' && n.text==='검색 결과') &&
       doc.some(n=>n.tag==='body' && n.text.includes(p.host)))return absent
    if(empty || cards.length!==1 || matches.length!==1)return held
    url=base+matches[0]
  }
  if(!url.startsWith(base))return unknown
  const slug=path.exec(url.slice(base.length))?.[1]
  if(!slug)return unknown
  const page=await get(url,{redirects:0})
  if(page.status===429)return busy(page)
  if(!isPage(page,url))return unknown
  const doc=documentOf(page.text)
  const primary=doc.filter(n=>n.tag==='a' && n.parentClass?.split(/\s+/).includes('site-hero__url'))
  const canonical=doc.filter(n=>n.tag==='link' && n.a.rel==='canonical')
  if(canonical.length!==1 || canonical[0].a.href!==url || primary.length!==1 ||
     primary[0].a.href!=='/out.php?slug='+slug || !doc.some(n=>n.tag==='h1' && n.text))return held
  const dest=cleanURL(primary[0].a.title)
  return authorizedHost(dest.hostname,p.host) && authorizedHost(primary[0].text.toLowerCase(),p.host) &&
    dest.pathname==='/' && !dest.search?{url}:held
}

async function checkYesaas(d,p,get,proof) {
  const host=yesaasHost(p.host)
  if(!host)return unknown
  const url=checkURL(d,{host})
  if(proof && proof!==url)return unknown
  const r=await get(url,{redirects:0})
  if(r.status===429)return busy(r)
  if(r.status===404 && !proof){
    const query=new URL('/explore/?q='+host,d.submit).href
    const search=await get(query,{redirects:0})
    if(search.status===429)return busy(search)
    if(search.status!==200 || search.url!==query || !/^text\/html\b/i.test(search.headers?.['content-type']||''))return unknown
    const text=documentOf(search.text).find(n=>n.tag==='body')?.text || ''
    return text.includes('Results for “'+host+'” 0 ') && text.includes('No matching profiles')?absent:held
  }
  if(r.status!==200 || r.url!==url || !/^text\/html\b/i.test(r.headers?.['content-type']||''))return unknown
  const nodes=documentOf(r.text)
  const links=nodes.filter(n=>n.tag==='a' && n.a.class?.split(/\s+/).includes('profile-address'))
  const canonical=nodes.filter(n=>n.tag==='link' && n.a.rel==='canonical')
  if(canonical.length!==1 || canonical[0].a.href!==url || links.length!==1 ||
     !nodes.some(n=>n.tag==='h1' && / reviews$/i.test(n.text)))return held
  const dest=cleanURL(links[0].a.href)
  return authorizedHost(dest.hostname,host) && dest.pathname==='/'?{url}:held
}

// These providers expose directory search pages or sitemaps separately from
// public entries. Never use a search hit or an echoed query as listing proof.
const editorial=new Set(['listicle','sitestumble','startupalternatives','designnokoto','bazhong'])

function detailURL(d,raw) {
  try {
    const u=cleanURL(new URL(raw,d.submit))
    if(u.origin!==new URL(d.submit).origin || u.search || u.hash || !new RegExp(d.path).test(u.pathname))return ''
    return within(d,u.href)
  } catch { return '' }
}

async function checkDetail(d,p,url,get) {
  if(!url)return unknown
  const r=await get(url,{redirects:0})
  if(r.status===429)return busy(r)
  if(r.status!==200 || r.url!==url || !/^text\/html\b/i.test(r.headers?.['content-type']||''))return held
  const nodes=documentOf(r.text)
  const body=nodes.find(n=>n.tag==='body')?.text
  if(!body || !nodes.some(n=>n.tag==='h1' && n.text) ||
    /private preview|pending approval|awaiting (approval|moderation)|等待审核|仅供预览|captcha challenge/i.test(body))return held
  // Some detail pages also link to competitors or show an unrelated footer.
  const link=nodes.find(n=>{
    if(n.tag!=='a' || !n.a.href)return false
    if(d.id==='bazhong')return n.text==='立即访问'
    if(d.id==='designnokoto')return /^https:\/\//i.test(n.text) && n.text===n.a.href
    if(d.id==='sitestumble')return /^Visit site$/i.test(n.text)
    return /^Visit\s+\S/i.test(n.text)
  })
  return link && target(link.a.href,p)?{url}:held
}

function mapDetails(d,text) {
  if(!/<urlset(?:\s|>)/i.test(text) || !/<\/urlset>\s*$/i.test(text) || /<!DOCTYPE|<!ENTITY/i.test(text))return []
  const urls=[]
  for(const [,loc] of text.matchAll(/<loc>\s*(https:\/\/[^<\s]+)\s*<\/loc>/g)){
    // Site Stumble publishes apex URLs but serves the actual pages on www.
    const raw=d.id==='sitestumble'?loc.replace(/^https:\/\/sitestumble\.com\//,'https://www.sitestumble.com/'):loc
    const url=detailURL(d,raw)
    if(url)urls.push(url)
  }
  return urls
}

function candidateSlugs(p) {
  const host=p.host.replace(/^www\./,'')
  const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
  const name=p.name?.split(/\s+[·|–—-]\s+/)[0]||''
  return new Set([host,host.split('.')[0],name].map(normalize).filter(Boolean))
}

async function checkEditorial(d,p,row,get,proof) {
  const stored=proof || row.listing
  if(stored)return checkDetail(d,p,detailURL(d,stored),get)
  if(d.id==='listicle' && slug(row.ref))return checkDetail(d,p,detailURL(d,'/tools/'+row.ref),get)
  const candidates=new Set()
  const search=checkURL(d,p)
  const isMap=search.endsWith('.xml')
  if(!isMap){
    const r=await get(search,{redirects:0})
    if(r.status===429)return busy(r)
    if(r.status!==200 || r.url!==search || !/^text\/html\b/i.test(r.headers?.['content-type']||''))return unknown
    const body=documentOf(r.text).find(n=>n.tag==='body')?.text||''
    if(!body || /just a moment|access denied|verify you are human|captcha challenge|安全验证/i.test(body))return unknown
    const links=pageLinks(r)
    for(const u of links){
      const page=detailURL(d,u)
      if(page)candidates.add(page)
    }
    if(!candidates.size && links.some(u=>target(u,p)))return held
    const empty={
      listicle:/\b0 listings\b.*Nothing matches that search/i,
      bazhong:/找到\s*0\s*个结果.*没有找到相关网站/,
      designnokoto:/found[：:]\s*0\s*site.*何も見つかりませんでした/i
    }
    if(!candidates.size && !(body.toLowerCase().includes(p.host) && empty[d.id].test(body)))return held
  }
  // Domain search may lag the public sitemap, including after a successful POST.
  if(isMap || (d.sitemap && !candidates.size)){
    const url=d.sitemap||search
    const r=await get(url,{redirects:0,headers:{Accept:'application/xml, text/xml'}})
    if(r.status===429)return busy(r)
    if(r.status!==200 || (r.url && r.url!==url) || !/^(application|text)\/xml\b/i.test(r.headers?.['content-type']||''))return unknown
    const pages=mapDetails(d,r.text)
    if(!pages.length)return unknown
    const names=candidateSlugs(p)
    for(const page of pages){
      const name=new URL(page).pathname.split('/').filter(Boolean).pop()
      if(names.has(name.replace(/-/g,'')))candidates.add(page)
    }
  }
  for(const url of [...candidates].slice(0,3)){
    const result=await checkDetail(d,p,url,get)
    if(result.url || result.result==='limited')return result
  }
  return candidates.size?held:absent
}

// Canopy publishes the entire (rolling) directory through its documented JSON API.
async function checkCanopy(d,p,get,proof) {
  const r=await get(d.check,{redirects:0})
  if(r.status===429)return busy(r)
  const data=r.status===200 && responseJSON(r)
  if(data?.ok!==true || !Array.isArray(data.entries) || data.total!==data.entries.length)return unknown
  for(const entry of data.entries){
    if(typeof entry?.url!=='string')return unknown
    if(!target(entry.url,p))continue
    const url=detailURL(d,entry.permalink)
    if(!url || url!==entry.permalink || typeof entry.name!=='string' || !entry.name.trim() || (proof && proof!==url))return unknown
    return {url}
  }
  return absent
}

function matchesProduct(entry,p,ref) {
  return entry?.listing_type==='product' && entry.slug===ref && target(entry.url,p)
}

async function checkStartup(d,p,row,get,proof) {
  const detail=proof || row.listing
  let ref=row.ref
  if(detail){
    if(detailURL(d,detail)!==detail)return unknown
    ref=new URL(detail).pathname.split('/').pop()
  }
  // A freshly published product may be found by name before domain search catches up.
  if(!ref){
    const queries=new Set([checkURL(d,p)])
    // Read-only checks have no homepage metadata. Use the first label as a search
    // hint only. Both the search hit and the public product must point to the site.
    const label=p.host.replace(/^www\./,'').split('.')[0]
    if(!label.startsWith('xn--')){
      const hint=label.replace(/-/g,'')
      if(hint.length>=3)queries.add(d.submit+'?q='+encodeURIComponent(hint))
    }
    if(p.name)queries.add(d.submit+'?q='+encodeURIComponent(p.name))
    let incomplete=false
    for(const query of queries){
      const r=await get(query,{redirects:0})
      if(r.status===429)return busy(r)
      const data=r.status===200 && responseJSON(r)
      if(!Array.isArray(data?.listings) || data.listings.some(x=>typeof x?.slug!=='string'))return unknown
      const item=data.listings.find(x=>target(x?.url,p))
      if(item){
        if(item.listing_type!=='product' || !slug(item.slug))return held
        ref=item.slug
        break
      }
      if(data.has_more!==false || data.total_count!==data.listings.length)incomplete=true
    }
    if(!ref)return incomplete?unknown:absent
  }
  if(!slug(ref))return unknown
  const r=await get(d.submit+'/'+ref,{redirects:0})
  if(r.status===429)return busy(r)
  const url=detailURL(d,'/products/'+ref)
  if(!url || r.status!==200 || !matchesProduct(responseJSON(r)?.listing,p,ref))return held
  return {url}
}

export async function verify(d,p,row={},get=http,proof='') {
  try {
    if(d.id==='sitesontop')return await checkSitesOnTop(d,p,get,proof)
    if(d.id==='yesaas')return await checkYesaas(d,p,get,proof)
    if(d.id==='linki' || d.id==='bestlinks')return await checkRecent(d,p,get,proof)
    if(d.id==='morfeo')return await checkMorfeo(d,p,get,proof)
    if(d.id==='surfsk')return await checkSurf(d,p,get,proof)
    if(d.id==='lisaalinkki')return await checkFinnish(d,p,get,proof)
    if(d.id==='waslat')return await checkWaslat(d,p,get,proof)
    if(d.id==='firsttr')return await checkFirstTR(d,p,get,proof)
    if(d.id==='aiwebdir')return await checkAIWebDir(d,p,get,proof)
    if(d.id==='builtindie')return await checkBuilt(d,p,get,proof)
    if(d.id==='sihao')return await checkSihao(d,p,get,proof)
    if(d.id==='vibing')return await checkVibing(d,p,get,proof)
    if(d.id==='netcity')return await checkNetcity(d,p,get,proof)
    if(d.id==='canopy')return await checkCanopy(d,p,get,proof)
    if(d.id==='listedstartups')return await checkStartup(d,p,row,get,proof)
    if(editorial.has(d.id))return await checkEditorial(d,p,row,get,proof)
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
  if(d.id==='sitesontop')return {domain:p.host}
  if(d.id==='builtindie')return {url:p.url}
  if(d.id==='vibing'){
    const body={name:p.name,url:p.url,description:p.description,submittedBy:'agent'}
    if(p.features.includes('illustrated-writing'))body.category='Community Finds'
    return body
  }
  if(d.id==='listedstartups'){
    const description=p.description?.trim()
    const ref=p.name?.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
    if(!description || !slug(ref) || ref.length<2 || ref.length>80)return null
    const tagline=description.split(/(?<=[.!?。！？])\s+/)[0]
    if(tagline.length>160)return null
    const category=({ai:'AI',development:'Developer Tools',design:'Design',productivity:'Productivity',
      software:'Software'})[p.category] || (p.features.includes('messaging-app')?'Communication':'')
    if(!category)return null
    return {listing:{listing_type:'product',name:p.name,slug:ref,url:p.url,tagline,description,
      categories:[category],type_data:{platforms:['web']}},attribution:{agent_name:'SEO Directory Submit'}}
  }
  if(d.id==='listicle'){
    const description=p.description?.trim()||''
    const tagline=description.split(/(?<=[.!?。！？])\s+/)[0]
    if(description.length<80 || description.length>1500 || tagline.length<10 || tagline.length>120)return null
    const category=({development:'developer-tools',ai:'ai',productivity:'productivity',design:'design'})[p.category]||
      (p.features.includes('messaging-app') && /\b(notes?|letters?)\b/i.test(description)?'writing':'other')
    return {url:p.url,name:p.name,tagline,description,categories:[category]}
  }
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
  if(d.id==='sitesontop')return submitSitesOnTop(d,p,post)
  if(d.id==='builtindie')return launchBuilt(d,p,post)
  if(d.id==='listedstartups'){
    // Validation does not publish. Do not send on a conflict, redirect or ambiguous probe.
    let probe
    try {
      probe=await post(d.submit+'/validate',{body:{listing:body.listing},timeout:20000,redirects:0})
    } catch {
      return {state:'skipped',reason:'validation_failed'}
    }
    if(probe.status===429)return {state:'limited',reason:'rate_limited',wait:delay(probe)}
    const v=responseJSON(probe)
    if(probe.status===409 || (probe.status===200 &&
       (v?.identity_available===false || v?.domain_available===false || v?.existing_slug)))
      return {state:'skipped',reason:'possible_duplicate',ref:slug(v?.existing_slug)?v.existing_slug:''}
    if(probe.status!==200 || v?.valid!==true || v.identity_available!==true || v.domain_available!==true ||
       v.website?.status!==200 || !target(v.website.final_url,p) || !authorizedHost(v.website.normalized_domain,p.host))
      return {state:'skipped',reason:'validation_failed'}
  }
  const r=await post(d.submit,{body,timeout:20000,redirects:0,
    headers:d.id==='promoteindex'?agentHeaders:{}})
  const data=json(r)
  if(r.status===429) return {state:data?.ticket?'uncertain':'limited',reason:'rate_limited',wait:delay(r)}
  if(r.status===409)
    return {state:'uncertain',reason:'duplicate_signal'}
  if([400,403,415,422].includes(r.status))return {state:'rejected',reason:'refused_'+r.status}
  const uncertain={state:'uncertain',reason:'no_receipt'}
  if(d.id==='vibing'){
    const receipt=responseJSON(r)
    if(receipt?.status==='duplicate' || receipt?.duplicate?.verdict==='duplicate')
      return {state:'uncertain',reason:'duplicate_signal'}
    if(r.status===201 && receipt?.status==='pending' && typeof receipt.id==='string' &&
       /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(receipt.id) && sameHome(receipt.url,p))
      return {state:'submitted',reason:'queued'}
    return uncertain
  }
  if(d.id==='seventhfeed'){
    if(data?.domain && data.domain!==p.host) return uncertain
    if(r.status===202 && data?.status==='queued')return {state:'submitted',reason:'queued'}
    if(r.status===200 && ['already_listed','already_queued'].includes(data?.status))
      return {state:'uncertain',reason:'duplicate_signal'}
    return uncertain
  }
  if(!data || r.status!==201) return uncertain
  if(d.id==='listedstartups'){
    const ref=body.listing.slug
    const url=detailURL(d,'/products/'+ref)
    if(!responseJSON(r) || !url || data.status!=='published' || !matchesProduct(data.listing,p,ref) ||
       detailURL(d,data.profile_url)!==url)return uncertain
    return {state:'submitted',reason:'published',ref}
  }
  let key,ref=''
  if(d.id==='listicle'){
    const hasId=(typeof data.id==='string' && data.id.trim()) || (Number.isSafeInteger(data.id) && data.id>0)
    if(!responseJSON(r) || !hasId || typeof data.token!=='string' || !data.token.trim() ||
       typeof data.page!=='string' || !data.page.startsWith('https://') || detailURL(d,data.page)!==data.page)return uncertain
    ref=new URL(data.page).pathname.split('/').pop()
    if(!slug(ref))return uncertain
    key=data.token
  } else if(d.id==='techtools') {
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
