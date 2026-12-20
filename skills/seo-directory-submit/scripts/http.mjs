import { lookup } from 'node:dns/promises'
import { request } from 'node:https'
import { domainToASCII } from 'node:url'
import { isIP } from 'node:net'
import { dependency } from './runtime.mjs'

export function domain(raw) {
  if (typeof raw !== 'string' || /[\s/\\:@#?%\u0000-\u001f]/u.test(raw)) throw Error('Expected a single public domain')
  const host = domainToASCII(raw.replace(/\.$/, '')).toLowerCase()
  if (isIP(host) || host.length > 253 || !host.includes('.') ||
    !host.split('.').every(s => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s)) ||
    /\.(?:localhost|local|intranet|internal|home|lan|test|invalid|onion|arpa|example|\d+)$/i.test(host))
    throw Error('Expected a single public domain')
  return host
}

export function cleanURL(raw) {
  const u = new URL(raw)
  if (u.protocol !== 'https:' || u.username || u.password || u.port || domain(u.hostname)!==u.hostname)
    throw Error('Non-public or unsupported URL')
  return u
}

export function authorizedHost(host, original) {
  return host === original || host === 'www.'+original || 'www.'+host === original
}

export function isPublic(ip) {
  const ipaddr = dependency('ipaddr.js')
  const a = ipaddr.parse(ip)
  if (a.range() !== 'unicast') return false
  if (a.kind() === 'ipv6') return a.match(ipaddr.parse('2000::'),3) &&
    !a.match(ipaddr.parse('2001::'),23) && !a.match(ipaddr.parse('3fff::'),20)
  return !a.match(ipaddr.parse('192.0.0.0'),24)
}

async function pin(host, timeout) {
  let timer
  try {
    const addresses = await Promise.race([lookup(host,{all:true}),
      new Promise((_,reject)=>{ timer=setTimeout(()=>reject(Error('DNS timed out')),timeout) })])
    if (!addresses.length || addresses.some(a=>!isPublic(a.address))) throw Error('Blocked network')
    return addresses.find(a=>a.family===4) || addresses[0]
  } finally { clearTimeout(timer) }
}

export async function http(raw, { body, timeout=15000, redirects=3, headers={}, allowed }={}) {
  const deadline = Date.now()+timeout
  let u = cleanURL(raw)
  const original = u.hostname
  for (let hop=0; ;hop++) {
    if (!(allowed ? allowed(u) : authorizedHost(u.hostname,original))) throw Error('Unexpected redirect')
    const ms = deadline-Date.now()
    if (ms<=0) throw Error('Deadline exceeded')
    const addr = await pin(u.hostname, Math.min(ms,6000))
    const json = body===undefined ? null : Buffer.from(JSON.stringify(body))
    const res = await new Promise((resolve,reject)=>{
      const req=request(u,{ method:json?'POST':'GET', agent:false, family:addr.family,
        lookup:(_name,options,cb)=>options.all ? cb(null,[addr]) : cb(null,addr.address,addr.family),
        signal:AbortSignal.timeout(Math.max(1,deadline-Date.now())),
        headers:{ 'User-Agent':'SEO-Directory-Submit/1.0 (+https://github.com/xwzhong/seo-directory-submit)',
          Accept:'application/json, text/html, text/plain', 'Accept-Encoding':'identity',
          ...(json?{'Content-Type':'application/json','Content-Length':json.length}:{}), ...headers }
      },r=>{
        let len=0
        const chunks=[]
        r.on('data',b=>{
          len+=b.length
          if (len>3*1024*1024) r.destroy(Error('Response too large'))
          else chunks.push(b)
        })
        r.on('error',reject)
        r.on('end',()=>resolve({status:r.statusCode,headers:r.headers,url:u.href,
          text:Buffer.concat(chunks).toString('utf8')}))
      })
      req.on('error',reject)
      req.end(json)
    })
    if (json || ![301,302,303,307,308].includes(res.status)) return res
    if (hop>=redirects || !res.headers.location) throw Error('Excessive redirects')
    u = cleanURL(new URL(res.headers.location,u))
  }
}

export function documentOf(html) {
  const doc=dependency('parse5').parse(html)
  const nodes=[]
  function visit(n) {
    if (['script','style','noscript','template','svg','iframe'].includes(n.tagName)) return ''
    if (n.nodeName==='#text') return n.value
    const text=(n.childNodes||[]).map(visit).join(' ').replace(/\s+/g,' ').trim().slice(0,8000)
    if(n.tagName) nodes.push({tag:n.tagName, text, a:Object.fromEntries(n.attrs.map(x=>[x.name,x.value])),
      parentClass:n.parentNode?.attrs?.find(attr=>attr.name==='class')?.value})
    return text
  }
  visit(doc)
  return nodes
}

const groups = {
  ai:/\b(?:AI|LLM|machine learning|generative)\b|人工智能|大模型/i,
  development:/developer tools|code editor|programming|developer platform|\bAPI\b|编程|开发者/i,
  design:/web design|designer|design tools|图形设计|设计工具/i,
  news:/\b(news|magazine|blog|headlines|newspaper)\b|新闻|资讯|热榜|博客/i,
  productivity:/\b(toolkit|utilities|productivity|calculator|converter|editor|tools?)\b|工具|效率|转换器/i,
  entertainment:/movies|music|games|entertainment|影视|游戏|音乐|娱乐/i,
  software:/\b(software|saas|web app|application|platform)\b|应用|软件|平台/i
}

// These signals narrow the candidate list. The client still checks actual fit.
const scopes={
  mcp:/\bMCP (?:server|service)|Model Context Protocol|MCP服务器/i,
  'browser-game':/browser game|play (?:for free|online)|online game|HTML5 game|网页游戏|在线游戏/i,
  'daily-game':/daily (?:\w+ )?(?:game|puzzle|challenge|trivia)|每日(?:谜题|游戏|挑战)/i,
  rpg:/\b(?:RPG|JRPG|MMORPG|role.playing game)\b|角色扮演游戏/i,
  crossborder:/cross.border (commerce|e.commerce|trade)|海外营销|出海|外贸|跨境电商/i,
  commerce:/e.commerce|payment platform|商城|支付平台|云寄售|建站工具|营销资源/i,
  'ai-game':/(?:AI|人工智能).{0,35}(?:game|游戏)|(?:game|游戏).{0,35}(?:made with AI|AI generated|AI开发)/i,
  creator:/content creat|creator tools|video edit|podcast tools|创作工具|内容创作|视频剪辑/i,
  trades:/field service|construction management|contractor software|plumbing software|施工管理/i,
  studio:/design studio|design agency|type foundry|designer portfolio|设计工作室|设计师作品/i,
  'music-ai':/AI.{0,20}(music|rap\b|lyrics|singing|voice|音频|音乐|歌词|配音)|(?:music|rap|voice) (?:with |using )?AI\b/i,
  'design-tool':/design|illustration|typography|mockup|设计|绘图/i,
  'startup-tool':/for (?:founders|startups|entrepreneurs)|startup tools|创业者|初创企业/i,
  caie:/Cambridge (?:international|exams)|IGCSE|\bCAIE\b|剑桥国际考试/i,
  'creative-ai':/AI.{0,25}(art\b|creat|video|image|film|game|music|图像|艺术|创作|视频|游戏)|generative AI/i,
  disability:/disabilit|special needs|disabled people|残障|无障碍支持/i,
  automation:/workflow|automat(?:ion|e[ds]?)\b|自动化|工作流/i,
  'agent-resource':/agent skills?|SKILL\.md|AI agent|MCP server|AI plugin|智能体/i,
  'owned-software':/self.host|perpetual licen[sc]e|one.time purchase|自托管|买断制/i,
  'ai-governance':/AI (?:governance|policy|regulation|risk management)|人工智能治理|AI治理/i,
  'english-japan':/Japan|Tokyo|Osaka|Kyoto|日本|東京|大阪/i,
  'cooke-aid':/Cooke County|Gainesville,? (?:TX|Texas)/i,
  'nebraska-sports':/Huskers?|Nebraska (?:football|volleyball|basketball)/i,
  'morris-aid':/Morris County|Morristown,? (?:NJ|New Jersey)/i,
  vegan:/\bvegan\b|纯素食/i,
  skill:/\bagent skills?\b|SKILL\.md|Claude Code skills?|智能体技能/i
}

function publicReferences(tags, meta, final) {
  const refs={}
  function add(key,value,github=false) {
    if(!value || refs[key] || value.length>300)return
    try {
      const u=cleanURL(new URL(value,final))
      if(u.search || u.hash || /%|(?:^|\/)(?:admin|private|preview|token|login|auth|account|api)(?:\/|$)/i.test(u.pathname))return
      if(github) {
        if(u.hostname!=='github.com' || !/^\/[a-z\d-]+\/[a-z\d_.-]+(?:\/(?:tree|blob)\/[a-z\d_.\/-]+)?\/?$/i.test(u.pathname))return
      } else if(u.origin!==final.origin)return
      refs[key]=u.href
    } catch { /* Ignore malformed or non-public references. */ }
  }
  add('cover',meta('og:image'))
  for(const {a} of tags('link')){
    if(/\bicon\b/i.test(a.rel))add('icon',a.href)
    if(/\balternate\b/i.test(a.rel) && /^application\/(rss|atom)\+xml$/i.test(a.type))add('feed',a.href)
  }
  for(const {a} of tags('a')){
    if(!a.href)continue
    if(/^https:\/\/github\.com\//i.test(a.href)) {
      add('repository',a.href,true)
      if(/\/SKILL\.md$/i.test(a.href))add('skillURL',a.href,true)
    } else if(/\/SKILL\.md$/i.test(a.href))add('skillURL',a.href)
    if(/(?:^|\/)(?:docs?|documentation|developers|llms\.txt)(?:\/|$)/i.test(a.href))add('docs',a.href)
  }
  return refs
}

export async function profile(host, get=http) {
  const page=await get('https://'+host+'/')
  if(page.status!==200 || !/^(text\/html|application\/xhtml\+xml)/i.test(page.headers['content-type']||''))
    throw Error('Public HTML homepage required')
  const final=cleanURL(page.url)
  if(!authorizedHost(final.hostname,host) || final.search) throw Error('Unexpected homepage')
  const doc=documentOf(page.text)
  const tags=name=>doc.filter(n=>n.tag===name)
  const meta=key=>tags('meta').find(n=>[n.a.property,n.a.name].some(v=>v?.toLowerCase()===key))?.a.content?.trim()
  const directives=[page.headers['x-robots-tag'],...tags('meta')
    .filter(n=>/^(robots|googlebot)$/i.test(n.a.name)).map(n=>n.a.content)].join(' ')
  if (/\b(noindex|none)\b/i.test(directives)) throw Error('Indexing disabled')
  const canonical=tags('link').find(n=>/\bcanonical\b/i.test(n.a.rel))?.a.href
  if(canonical && cleanURL(new URL(canonical,final)).href.split('#')[0]!==final.href.split('#')[0])
    throw Error('Homepage canonical differs from landing URL')
  final.hash=''
  const name=meta('og:site_name')||tags('title')[0]?.text||tags('h1')[0]?.text
  const description=meta('description')||meta('og:description')||tags('p').find(p=>p.text.length>=30)?.text||''
  if(!name || /just a moment|checking your browser|access denied|domain (?:is )?for sale|安全验证|验证码|网站维护/i.test(name))
    throw Error('Could not identify a public website')
  const text=[name,description,tags('h1')[0]?.text].join(' ')
  const category=Object.keys(groups).find(k=>groups[k].test(text))||'general'
  const lang=tags('html')[0]?.a.lang?.split('-')[0]?.toLowerCase() || (/[\u4e00-\u9fff]/.test(text)?'zh':'en')
  const tool=['ai','development','productivity','software','design'].includes(category)
  const features=['general',category,lang]
  const languageURLs={}
  const localizations=new Set(['zh','hu','ru','cs','sk','fi','tr','ar'])
  for(const {a} of tags('link')) {
    const code=a.hreflang?.toLowerCase().split('-')[0]
    if(!localizations.has(code) || !/\balternate\b/i.test(a.rel) || !a.href)continue
    try {
      const alternate=cleanURL(new URL(a.href,final))
      if(authorizedHost(alternate.hostname,host)){
        if(['sk','fi','tr','ar'].includes(code)){
          if(alternate.search || alternate.hash ||
             !new RegExp('^/'+code+'(?:-[a-z]{2})?/?$','i').test(alternate.pathname))continue
          languageURLs[code]=alternate.href
        }
        features.push(code+'-alternate')
        localizations.delete(code)
      }
    } catch { /* Ignore invalid or insecure alternate links. */ }
  }
  const references=publicReferences(tags,meta,final)
  const signal=text+' '+(tags('body')[0]?.text.slice(0,1800)||'')
  for(const [tag,rule] of Object.entries(scopes))if(rule.test(signal))features.push(tag)
  if(/self.host|自托管/i.test(signal) && /open.source|开源/i.test(signal))features.push('selfhosted-oss')
  if(references.feed && /\b(?:sports?|basketball|soccer|baseball|football|cricket|rugby|hockey|tennis)\b|体育|足球|篮球/i.test(signal))features.push('sports-blog')
  // Require both a messaging action and a reply feature in first-party metadata.
  // A blog post, footer link or user comment alone should never qualify a site.
  if(category==='general' && !/\b(?:how to|tutorial|guide|article|review)\b/i.test(text) &&
    /\b(?:exchange|send|read|receive|share|write) (?:[a-z]+ ){0,3}(?:notes?|letters?|messages?)\b/i.test(description) &&
    /\b(?:reply|respond) (?:privately|to (?:a |your |the )?(?:notes?|letters?|messages?))\b/i.test(description))
    features.push('messaging-app')
  if(features.includes('messaging-app') && tags('picture').length && tags('article').length &&
     tags('img').some(n=>n.a.src))features.push('illustrated-writing')
  if(tool) features.push('tool')
  if(/\b(marketing automation|marketing tools?|social (?:analytics|scheduling)|ad creative|seo tools?|writing assistant|trend monitoring)\b|营销工具|社交分析|营销自动化|写作助手/i.test(text))
    features.push('marketing')
  if(/\b(interactive art|internet culture|quirky|oddly satisfying|generative art|interactive game|web toy)\b/i.test(text))
    features.push('unusual')
  if(tool && /\bfree\b|免费/i.test(text) && !/free trial|免费试用|freemium|free for \d|免费体验|免费试/i.test(text)) features.push('free-tool')
  if(tool && /self[- ]hosted|independent software|自托管|独立软件/i.test(text)) features.push('independent')
  if(features.includes('free-tool') && /no (?:login|sign[ -]?up|registration)|免登录|无需注册/i.test(text)) features.push('no-login')
  if(meta('og:image')) features.push('og')
  if(tags('nav').length) features.push('navigation')
  if(tags('footer').length) features.push('footer')
  if(meta('viewport')?.includes('device-width')) features.push('mobile')
  if(tags('link').some(n=>/\bicon\b/i.test(n.a.rel))) features.push('icon')
  if(/\b(just launched|newly launched)\b|刚刚上线|全新上线/i.test(text)) features.push('launch')
  const safe=s=>s.replace(/[\x00-\x1f\x7f]/g,' ').replace(/[\w.+-]+@[\w.-]+\.\w+/g,'').trim()
  return {host,url:final.href,name:safe(name).slice(0,120),description:safe(description).slice(0,800),
    category,lang,features:[...new Set(features)],references,languageURLs}
}
