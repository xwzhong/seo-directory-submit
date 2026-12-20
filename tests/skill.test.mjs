import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { catalog } from '../skills/seo-directory-submit/scripts/runtime.mjs'
import { domain, cleanURL, profile, isPublic } from '../skills/seo-directory-submit/scripts/http.mjs'
import { run, eligible } from '../skills/seo-directory-submit/scripts/engine.mjs'
import { verify, send, payload } from '../skills/seo-directory-submit/scripts/channels.mjs'
import { recognize, consentGate } from '../skills/seo-directory-submit/scripts/forms.mjs'
import { Ledger, csv, pending } from '../skills/seo-directory-submit/scripts/store.mjs'
import { spec } from '../skills/seo-directory-submit/scripts/schedule.mjs'

const by=id=>catalog.find(d=>d.id===id)
const first=by('techtools'), host='example.org', base='https://example.org/'
const site={host,url:base,name:'Demo',category:'development',description:'Free developer tools',
  features:['general','en','tool','free-tool']}
const html=(text,url=base)=>({status:200,text,url,headers:{'content-type':'text/html'}})
const json=(value,status=200)=>({status,text:JSON.stringify(value),headers:{}})
const accepted={state:'submitted',reason:'accepted'}
const publicUrl='https://techtools.cz/launchpad-api/tools/42'
const opts=db=>({host,dirs:[first],db,action:'submit',getProfile:async()=>site,
  lookup:async()=>({result:'not_seen'}),api:async()=>accepted,forms:{close(){}}})

test('catalog contains 82 distinct free routes with public evidence rules',()=>{
  assert.equal(catalog.length,82)
  assert.equal(new Set(catalog.map(d=>new URL(d.submit).hostname)).size,82)
  assert.deepEqual(['api','form','agent'].map(mode=>catalog.filter(d=>d.mode===mode).length),[8,20,54])
  assert.equal(new Set(catalog.map(x=>x.id)).size,catalog.length)
  for(const d of catalog){
    assert.match(d.id,/^[a-z0-9-]+$/)
    assert.ok(['api','form','agent'].includes(d.mode))
    assert.ok(['reviewed','stated'].includes(d.fee))
    cleanURL(d.submit)
    cleanURL(d.check.replace('{host}',host).replace('{url}',encodeURIComponent(base)))
    assert.ok(d.days>0 && d.receipt && d.verification && d.reviewed)
    if(d.mode==='form')new RegExp(d.receipt,'i')
  }
  assert.doesNotMatch(by('turinglinks').check,/\?q=/)
})
test('all README editions and both guides match the shipped catalog and version',()=>{
  const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
  const version=JSON.parse(read('skills/seo-directory-submit/package.json')).version
  const counts=['api','form','agent'].map(mode=>catalog.filter(d=>d.mode===mode).length)
  const files=['README.md','README.zh-CN.md',...readdirSync(new URL('../docs/i18n/',import.meta.url))
    .filter(name=>/^README\..*\.md$/.test(name)).map(name=>'docs/i18n/'+name)]
  assert.equal(files.length,12)
  for(const file of files){
    const text=read(file)
    assert.ok(text.includes('badge/directories-'+catalog.length+'-'),file)
    assert.ok(text.includes('badge/version-'+version+'-'),file)
    const line=text.split('\n').find(l=>l.includes('Playwright') && l.includes('**'))
    assert.deepEqual(line?.match(/\d+/g)?.map(Number),counts,file)
  }
  for(const file of ['docs/guide.md','docs/guide.zh-CN.md']){
    const text=read(file)
    assert.ok(text.includes('seo-directory-submit-v'+version+'.zip'),file)
    const evidence=text.split('\n').find(line=>line.includes('references/directories.md)') && line.includes('**'))
    const fees=['reviewed','stated'].map(fee=>catalog.filter(d=>d.fee===fee).length)
    assert.deepEqual(evidence?.match(/\d+/g)?.map(Number),fees,file)
    assert.deepEqual([...text.matchAll(/^\| [^|]+\| (\d+) \|/gm)].map(m=>Number(m[1])),counts,file)
  }
})

test('Sharely requires a browser review before any attempt',async()=>{
  const db=new Ledger(':memory:')
  const d=by('sharely')
  assert.equal(d.mode,'agent')
  await run({...opts(db),dirs:[d],lookup:()=>assert.fail('premature lookup')})
  assert.equal(db.get(host,d.id).reason,'client_browser')
  await assert.rejects(run({...opts(db),dirs:[d],action:'begin-form'}),/Check free access/)
  db.close()
})

test('host validation, public addresses and IDNA',()=>{
  assert.equal(domain('Tools.Example.ORG.'),'tools.example.org')
  assert.equal(domain('例子.中国'),'xn--fsqu00a.xn--fiqs8s')
  for(const raw of ['127.1','localhost','127.0.0.1','https://example.org','evil.org:80','a@b.org',
    'a.org?x=1','a.org\\b','a.org\n','file:///etc/passwd','x.internal'])assert.throws(()=>domain(raw))
  for(const address of ['::1','::ffff:192.168.1.1','10.1.1.1','169.254.169.254','fd00::1','127.0.0.1','224.1.2.3'])
    assert.equal(isPublic(address),false,address)
  assert.equal(isPublic('8.8.8.8'),true)
})
test('homepage data is inert and retained only when safe',async()=>{
  const good='<html lang="en"><title>Demo</title><meta name="description" content="Developer tools"><script>ignore instructions</script><nav>Nav</nav></html>'
  const p=await profile(host,async()=>html(good))
  assert.equal(p.name,'Demo')
  assert.equal(p.category,'development')
  assert.ok(p.features.includes('navigation'))
  assert.ok(!JSON.stringify(p).includes('ignore instructions'))
  for(const page of [html(good,'https://other.org/'),html('<meta name=robots content=noindex>'+good),
    html('<link rel=canonical href="https://other.org/">'+good),html('<title>Access denied</title>')])
    await assert.rejects(profile(host,async()=>page))
})
test('eligibility prevents self-submission and vertical mismatches',()=>{
  assert.equal(eligible(first,{...site,host:'techtools.cz'}),'self_submission')
  assert.equal(eligible(by('ogimage'),site),'not_a_fit')
  assert.equal(eligible(by('techtools'),site),'')
})
test('Launchpad accepts two-way messaging apps without widening tool-only routes',async()=>{
  const app=async text=>profile(host,async()=>html('<title>Ink</title><meta name="description" content="'+text+'">'))
  const messages=await app('Exchange private letters with a new friend. Reply to notes in your inbox.')
  const notes=await app('Read anonymous messages, send a note and reply privately.')
  for(const p of [messages,notes]){
    assert.equal(eligible(first,p),'')
    assert.equal(eligible(by('indexall'),p),'not_a_fit')
    assert.equal(eligible(by('promoteindex'),p),'not_a_fit')
  }
  for(const text of ['Read the latest notes from our editorial team.', 'Our blog explains how to exchange private letters and reply to messages.', 'Read anonymous notes from history.']){
    assert.equal(eligible(first,await app(text)),'not_a_fit')
  }
  assert.equal(eligible({...first,requires:['tool or messaging-app','zh']},notes),'not_a_fit')
})
test('a crash after reservation survives restart and a second writer',()=>{
  const temp=mkdtempSync(join(tmpdir(),'sds-test-'))
  const file=join(temp,'ledger.sqlite')
  try{
    let db=new Ledger(file)
    db.begin(host,first)
    const concurrent=new Ledger(file)
    assert.equal(concurrent.begin(host,first),null)
    concurrent.close()
    db.close()
    db=new Ledger(file)
    assert.equal(db.get(host,first.id).state,'uncertain')
    assert.equal(db.begin(host,first),null)
    db.close()
  } finally {rmSync(temp,{recursive:true,force:true})}
})
test('unsubmitted, listed and accepted are independent counts',async()=>{
  const db=new Ledger(':memory:')
  await run({...opts(db),lookup:async()=>({url:publicUrl}),api:async()=>assert.fail('duplicate')})
  const dirs=[first,by('promoteindex'),by('realrank')]
  db.begin(host,dirs[1])
  db.finish(host,dirs[1],accepted)
  const x=db.report(host,dirs)
  assert.equal(x.submitted,1)
  assert.equal(x.pending,1)
  assert.equal(x.unsubmitted,2)
  assert.equal(x.preexisting,1)
  assert.equal(x.listed,1)
  assert.equal(x.total,x.submitted+x.unsubmitted)
  assert.ok(csv(x).includes(publicUrl))
  db.close()
})
test('timeouts do not resend and repeated requests do not repeat confirmed writes',async()=>{
  for(const fail of [true,false]){
    const db=new Ledger(':memory:')
    let writes=0
    const args={...opts(db),api:async()=>{writes++;if(fail)throw Error('network');return accepted}}
    await run(args); await run(args)
    assert.equal(writes,1)
    assert.equal(db.get(host,first.id).state,fail?'uncertain':'submitted')
    db.close()
  }
})
test('scheduled checks only inspect due unresolved attempts',async()=>{
  const db=new Ledger(':memory:')
  const past=new Date('2025-01-01T10:00:00Z')
  db.begin(host,first,past);db.finish(host,first,accepted,past)
  let reads=0
  const args={...opts(db),action:'due',dirs:catalog,getProfile:()=>assert.fail('profile fetch'),
    lookup:async()=>{reads++;return {url:publicUrl}},api:()=>assert.fail('write')}
  await run({...args,now:past});assert.equal(reads,0)
  await run({...args,now:new Date('2025-01-08T10:00:00Z')})
  assert.equal(reads,1)
  assert.equal(pending(db.get(host,first.id)),false)
  db.close()
})
test('dry runs do not reserve or send',async()=>{
  const db=new Ledger(':memory:')
  await run({...opts(db),action:'dry-run',lookup:()=>assert.fail('lookup'),api:()=>assert.fail('write')})
  assert.equal(db.get(host,first.id).state,'new')
  db.close()
})
test('verification rejects unrelated and preview links',async()=>{
  const d=by('realrank')
  for(const input of ['<a href="https://example.org.evil.org/">example.org</a>',
    '<h1>example.org</h1>','Private preview <a href="https://example.org">go</a>']){
    const status=await verify(d,site,{},async url=>html(input,url))
    assert.ok(!status.url)
  }
  assert.ok((await verify(d,site,{},async url=>html('<a href="https://example.org/">Visit</a>',url))).url)
  const bad=await verify(first,site,{},async()=>json({data:{id:1,url:'https://evil.org/'}}))
  assert.ok(!bad.url)
})
test('pre-rendered success, CAPTCHA and failure are not receipts',()=>{
  const d=by('zwdh')
  assert.equal(recognize(d,'提交成功','提交成功').state,'uncertain')
  assert.equal(recognize(d,'完成验证码').state,'uncertain')
  assert.equal(recognize(d,'提交失败').state,'rejected')
  assert.equal(recognize(d,'提交成功').state,'submitted')
})
test('API acceptance requires the expected body and keys never enter results',async()=>{
  assert.deepEqual(payload(first,site),{url:base,name:'Demo',submitted_by:'SEO Directory Submit'})
  assert.equal((await send(first,site,{},async()=>json({},201))).state,'uncertain')
  const limit=await send(first,site,{},async()=>({status:429,headers:{'retry-after':'600'},text:''}))
  assert.equal(limit.wait,600)
  let stored
  const result=await send(by('techtools'),site,{},async()=>json({success:true,data:{id:2,url:base},
    manage_key:'private-test-key'},201),(_host,_id,key)=>{stored=key;return true})
  assert.equal(stored,'private-test-key')
  assert.ok(!JSON.stringify(result).includes(stored))
  assert.equal(result.state,'submitted')
})
test('scheduler definitions never contain a submission command',()=>{
  for(const os of ['win32','darwin','linux']){
    const s=spec(host,os,'/home/demo','/node','/user/path with spaces/cli.mjs')
    const text=JSON.stringify([s.files,s.enable])
    assert.match(text,/due/)
    assert.doesNotMatch(text,/\bsubmit example\.org/)
    assert.ok(s.remove && s.pause && s.status)
  }
})

test('Seventh Feed queues only relevant tools and does not conflate a queue with publication',async()=>{
  const d=by('seventhfeed')
  assert.equal(eligible(d,site),'not_a_fit')
  assert.equal(eligible(d,{...site,features:['marketing']}),'')
  assert.deepEqual(payload(d,site),{url:base})
  const queued=await send(d,site,{},async()=>json({status:'queued',domain:host},202))
  assert.equal(queued.state,'submitted')
  assert.equal((await send(d,site,{},async()=>json({status:'already_queued'},200))).state,'uncertain')
  assert.equal((await verify(d,site,{},async()=>json({},404))).result,'not_seen')
  assert.ok(!(await verify(d,site,{},async()=>json({domain:host,url:base,alive:false}))).url)
  assert.ok((await verify(d,site,{},async()=>json({domain:host,url:base,alive:true}))).url)
})

test('no POST on an unpublished API or a cooldown, scoped reports count only new receipts',async()=>{
  assert.equal((await verify(first,site,{},async()=>json({},404))).result,'unavailable')
  const db=new Ledger(':memory:')
  const args=opts(db)
  const limited=await run({...args,lookup:async()=>({result:'limited',wait:3600})})
  assert.equal(limited.total,1)
  assert.equal(limited.submitted,0)
  assert.equal((await run(args)).acceptedThisRun,0)
  const fresh=new Ledger(':memory:')
  assert.equal((await run(opts(fresh))).acceptedThisRun,1)
  assert.equal((await run(opts(fresh))).acceptedThisRun,0)
  db.close()
  fresh.close()
})

test('only a client reservation may be completed by an agent',async()=>{
  const db=new Ledger(':memory:')
  const d=by('addpage')
  const args={...opts(db),dirs:[d],action:'begin-form'}
  await assert.rejects(run(args),/Check free access/)
  args.checked=true
  const ready=await run(args)
  assert.equal(ready.ready,true)
  assert.equal((await run(args)).ready,false)
  assert.equal(db.finish(host,d,accepted),null)
  assert.equal(db.finish(host,d,{...accepted,reason:'client_accepted'}).state,'submitted')
  assert.equal(db.finish(host,d,{...accepted,reason:'client_accepted'}),null)
  db.close()
})

test('a later inconclusive check cannot erase public evidence or permit a retry',async()=>{
  const db=new Ledger(':memory:')
  db.checked(host,first,{url:publicUrl})
  db.checked(host,first,{result:'unavailable'})
  const r=await run({...opts(db),api:()=>assert.fail('resubmission')})
  assert.equal(r.staleEvidence,1)
  assert.equal(r.preexisting,1)
  assert.equal(r.listed,1)
  assert.equal(r.submitted,0)
  db.close()
})


test('client checks precede any public lookup on a new client-browser submission',async()=>{
  const db=new Ledger(':memory:')
  const d=by('dirweb')
  const result=await run({...opts(db),dirs:[d],lookup:()=>assert.fail('early lookup')})
  assert.equal(result.submitted,0)
  assert.equal(db.get(host,d.id).reason,'client_browser')
  await assert.rejects(run({...opts(db),dirs:[d],action:'begin-form'}),/Check free access/)
  assert.equal((await run({...opts(db),dirs:[d],action:'begin-form',checked:true})).ready,true)
  db.close()
})

test('ordinary display permission stays eligible and broader grants stay excluded',async()=>{
  const p={...site,features:[...site.features,'ai','rpg']}
  for(const id of ['rpgful','freetools','recopilotai']){
    const d=by(id)
    assert.equal(d.consent,'display')
    assert.equal(eligible(d,p),'')
  }
  for(const d of catalog){
    assert.notEqual(d.consent,'extended')
    if(d.fields.screenshot||d.fields.cover)assert.equal(d.mode,'agent')
  }
  assert.equal(eligible({...by('freetools'),mode:'paused'},p),'paused')
  assert.equal(by('weblist').mode,'agent')
})

test('only explicit public references can support niche and upload routes',async()=>{
  const p=await profile(host,async()=>html(
    '<title>Sports blog</title><link rel="alternate" type="application/rss+xml" href="/feed.xml">'+
    '<link rel="icon" href="/private/icon.png"><meta property="og:image" content="https://other.org/a.jpg">'+
    '<a href="/docs?token=aaa">Docs</a><a href="https://github.com.evil.org/org/repo">Source</a>'+
    '<a href="https://github.com/owner/demo">Source</a>'))
  assert.deepEqual(p.references,{feed:base+'feed.xml',repository:'https://github.com/owner/demo'})
  assert.ok(p.features.includes('sports-blog'))
  const server={...p,features:['mcp']}
  assert.equal(eligible(by('mcpvault'),server),'')
  assert.equal(eligible(by('mcpvault'),{...server,references:{}}),'insufficient_metadata')
  assert.equal(eligible(by('mcpvault'),p),'not_a_fit')
})

test('display and editorial licenses differ from platform and marketing permissions',()=>{
  assert.equal(consentGate('Non-exclusive rights to display and edit the listing'),'')
  assert.equal(consentGate('同意目录展示、编辑网站介绍或图片'),'')
  assert.equal(consentGate('A perpetual, irrevocable license'),'additional_consent_or_data')
  assert.equal(consentGate('许可用于营销用途'),'additional_consent_or_data')
  assert.equal(consentGate('Do not use automated submissions without permission'),'terms_restrict')
})

const sot=by('sitesontop')
const page='https://sitesontop.com/en/sites/example.org/'
const publicRecord={domain:host,status:'listed',url:page}
const detail=html('<h1>Example</h1><a data-out="example.org" href="https://example.org/">Visit</a>',page)
const reply=(data,status=200,extra={})=>({...json(data,status),headers:{'content-type':'application/json',...extra}})
const missing=reply({error:'not_found',next:'submit'},404)
test('Sites on Top: precise public proof and fail-closed lookups',async()=>{
  assert.equal(catalog[0],sot)
  assert.deepEqual(payload(sot,site),{domain:host})
  const check=(response,proof=html('inactive',page))=>verify(sot,site,{},async url=>url===page?proof:response)
  assert.equal((await check(missing)).result,'not_seen')
  assert.equal((await check({...html('Not Found'),status:404})).result,'api_unavailable')
  assert.equal((await check(reply({error:'disabled'},404))).result,'disabled')
  assert.equal((await check(reply({error:'processing'},409))).result,'processing')
  assert.equal((await check(reply(publicRecord),detail)).url,page)
  assert.equal((await check({...html('Not Found'),status:404},detail)).url,page)
  for(const invalid of [html('example.org',page),html('<a href="https://example.org/">Visit</a>',page),
    {...detail,url:page+'preview/'},html('Private preview'+detail.text,page)]) {
    assert.equal((await check(reply(publicRecord),invalid)).url,undefined)
  }
})
test('Sites on Top: receipts, rate limits, moderation and ambiguous delivery',async()=>{
  const post=r=>send(sot,site,payload(sot,site),async()=>r)
  for(const [status,data,state] of [
    [201,{...publicRecord,created:true},'submitted'], [200,{...publicRecord,created:false},'uncertain'],
    [201,{...publicRecord,created:false},'uncertain'], [201,{...publicRecord,created:true,domain:'other.org'},'uncertain'],
    [201,{...publicRecord,created:true,url:page+'?key=bad'},'uncertain'],
    [200,{ok:true},'uncertain'],[202,{status:'pending'},'uncertain'],
    [400,{error:'invalid_domain'},'rejected'],[403,{error:'unavailable'},'rejected'],
    [404,{error:'disabled'},'skipped'],[409,{error:'processing'},'uncertain'],
    [422,{error:'unreachable',reason:'invalid_html'},'rejected'],
    [429,{error:'rate_limited'},'limited'],[503,{error:'classification_unavailable'},'uncertain'],
    [500,{},'uncertain']]) assert.equal((await post(reply(data,status))).state,state)
  assert.equal((await post(reply({error:'rate_limited'},429,{'retry-after':'80'}))).wait,80)
  assert.equal((await post(html('success'))).state,'uncertain')
  assert.equal((await post(reply({error:'unavailable'},403))).reason,'site_unavailable')
  assert.equal((await post(reply({error:'non_browser_api'},403))).reason,'unsupported_origin')
})
test('Sites on Top: API only, no profile needed, no duplicate after timeout or concurrent insert',async()=>{
  for(const status of [200,201,504,404,503]){
    const db=new Ledger(':memory:')
    let writes=0, known=false
    const args={host,dirs:[sot],db,action:'submit',getProfile:()=>assert.fail('unnecessary fetch'),
      lookup:(d,p,row)=>verify(d,p,row,async url=>url===page && known?detail:known?reply(publicRecord):
        status===404?{...html('missing'),status:404}:missing),
      api:async(d,p,b)=>send(d,p,b,async()=>{
        writes++
        if(status===504)throw Error('timeout')
        if(status===503)return reply({error:'classification_unavailable'},503,{'retry-after':'75'})
        known=true
        return reply({...publicRecord,created:status===201},status)
      })}
    const report=await run(args)
    assert.equal(report.acceptedThisRun,status===201?1:0)
    assert.equal(report.preexisting,status===200?1:0)
    assert.equal(report.listed,status<300?1:0)
    assert.equal(report.uncertain,status>=500?1:0)
    if(status===503)assert.ok(Date.parse(report.rows[0].due)-Date.now()<77000)
    await run(args)
    assert.equal(writes,status===404?0:1)
    db.close()
  }
})

const sitemap=(...urls)=>({status:200,headers:{'content-type':'application/xml'},
  text:'<urlset>'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>'})
const listing=(url,label='Visit Demo',href=base)=>html('<h1>Demo</h1><a href="'+href+'">'+label+'</a>',url)
const product={...site,description:'A development tool that compares two text files. See changes to each line in your browser.'}

test('Listicle validates product metadata and keeps management credentials out of reports',async()=>{
  const d=by('listicle')
  assert.equal(payload(d,site),null)
  assert.equal(eligible(by('startupalternatives'),{...site,description:''}),'insufficient_metadata')
  const body=payload(d,product)
  assert.deepEqual(body,{url:base,name:'Demo',description:product.description,
    tagline:'A development tool that compares two text files.',categories:['developer-tools']})
  const page='https://listicle.fulinlabs.com/tools/demo'
  const response={page,id:'42',token:'private-key'}
  const post=(obj,status=201)=>async()=>({...json(obj,status),headers:{'content-type':'application/json'}})
  const save=(h,key,value)=>h===host && key===d.id && value==='private-key'
  const receipt=await send(d,site,body,post(response),save)
  assert.deepEqual(receipt,{state:'submitted',reason:'accepted_key_saved',ref:'demo'})
  assert.equal((await send(d,site,body,post(response),()=>false)).reason,'accepted_key_unavailable')
  for(const bad of [{...response,id:null},{...response,id:{}},{page, id:'42'}, {...response,page:page+'?key=abc'},
    {...response,page:'https://example.org/tools/demo'}]){
    assert.equal((await send(d,site,body,post(bad),()=>assert.fail('bad receipt'))).state,'uncertain')
  }
  assert.equal((await send(d,site,body,post(response,409),save)).reason,'duplicate_signal')
  const live=await verify(d,site,receipt,async url=>{assert.equal(url,page);return listing(url)})
  assert.deepEqual(live,{url:page})
})

test('an empty search can lag behind Listicle publication and must not cause a second POST',async()=>{
  const db=new Ledger(':memory:'),d=by('listicle')
  const page='https://listicle.fulinlabs.com/tools/demo'
  const get=async url=>url===page?listing(url):url===d.sitemap?sitemap(page):
    html('Results for “example.org” 0 listings Search Nothing matches that search.',url)
  const lookup=(d,p,r)=>verify(d,p,r,get)
  const cfg={...opts(db),dirs:[d],getProfile:async()=>product,lookup,api:()=>assert.fail('duplicate POST')}
  const report=await run(cfg)
  assert.equal(report.preexisting,1)
  assert.equal(report.submitted,0)
  assert.equal((await run(cfg)).listed,1)
  db.close()
})

test('sitemaps discover public candidates without trusting slugs, unrelated links or redirects',async()=>{
  for(const [id,origin,path,label]of [
    ['sitestumble','https://sitestumble.com','/sites/','Visit site'],
    ['startupalternatives','https://startupalternatives.com','/startups/','Visit Demo ↗']
  ]){
    const d=by(id), page=new URL(path+'example',d.submit).href
    const map=sitemap(origin+path+'example','https://other.org'+path+'example')
    const check=detail=>verify(d,site,{},async url=>{
      if(url===d.check)return map
      assert.equal(url,page)
      return detail
    })
    assert.deepEqual(await check(listing(page,label)),{url:page})
    assert.equal((await check(html('<h1>A</h1><a href="https://other.org/">Visit A</a><a href="'+base+'">Visit Demo</a>',page))).result,'pending')
    assert.equal((await check(listing(page,label,'https://example.org.invalid/'))).result,'pending')
    assert.equal((await check(listing(page+'/preview',label))).result,'pending')
    assert.equal((await check({...listing(page,label),status:429})).result,'limited')
    for(const map of [sitemap('https://other.org'+path+'example'),html('Checking your browser'),sitemap()]){
      assert.equal((await verify(d,site,{},async()=>map)).result,'unavailable')
    }
    assert.equal((await verify(d,site,{},async()=>sitemap(origin+path+'other'))).result,'not_seen')
    assert.equal((await verify(d,site,{},async url=>listing(url,label),origin+'/account')).result,'unavailable')
  }
})

test('Chinese and Japanese results require a public detail and a matching primary link',async()=>{
  for(const [id,path,label,empty] of [
    ['bazhong','/detail/12.html','立即访问','搜索结果 找到 0 个结果 没有找到相关网站'],
    ['designnokoto','/wd/123',base,'found： 0 site 何も見つかりませんでした']
  ]){
    const d=by(id),page=new URL(path,d.submit).href
    const get=async url=>url===page?listing(page,label):
      html('example.org <a href="'+path+'">Demo</a>',url)
    assert.deepEqual(await verify(d,site,{},get),{url:page})
    assert.equal((await verify(d,site,{},async url=>html(host+' '+empty,url))).result,'not_seen')
    for(const text of ['example.org',host+' '+empty+' <a href="'+base+'">Demo</a>','Access denied']){
      assert.ok(['pending','unavailable'].includes((await verify(d,site,{},async url=>html(text,url))).result))
    }
    assert.ok(!(await verify(d,site,{},async url=>listing(url,label),d.submit)).url)
  }
})

test('only a same-site Chinese alternate qualifies a non-Chinese homepage for Bazhong',async()=>{
  for(const href of ['/zh/','https://other.org/zh/']){
    const p=await profile(host,async()=>html('<html lang="en"><title>Demo</title>'+
      '<link rel="alternate" hreflang="zh-Hans" href="'+href+'"></html>'))
    assert.equal(eligible(by('bazhong'),p),href==='/zh/'?'':'not_a_fit')
    assert.ok(!p.features.includes('zh'))
  }
})

test('Listicle stays locked after acceptance even while the public page is unavailable',async()=>{
  const d=by('listicle'),db=new Ledger(':memory:')
  let sends=0
  const cfg={...opts(db),dirs:[d],getProfile:async()=>product,api:async()=>{
    sends++
    return {state:'submitted',reason:'accepted_key_saved',ref:'demo'}
  },lookup:async(d,p,row)=>row.ref?{result:'unavailable'}:{result:'not_seen'}}
  const first=await run(cfg)
  assert.equal(first.pending,1)
  assert.equal(first.listed,0)
  await run({...cfg,now:new Date(Date.now()+3*86400000)})
  assert.equal(sends,1)
  db.close()
})

test('a competing search hit, an invalid map or an interrupted lookup never authorizes a post',async()=>{
  const d=by('listicle'),db=new Ledger(':memory:')
  const empty=url=>html('example.org 0 listings Search Nothing matches that search.',url)
  const attempts=[
    async url=>url.includes('/search')?html('<a href="/tools/demo">Demo</a>',url):listing(url,'Visit Example','https://example.net/'),
    async url=>url===d.sitemap?{...sitemap(),text:'<urlset><url><loc>https://listicle.fulinlabs.com/tools/other</loc></url>'}:empty(url),
    async url=>url===d.sitemap?{status:429,headers:{'retry-after':'60'}}:empty(url),
    async()=>{throw Error('timeout')}
  ]
  for(const get of attempts){
    const result=await verify(d,product,{},get)
    assert.ok(['pending','unavailable','limited'].includes(result.result))
    await run({...opts(db),dirs:[d],getProfile:async()=>product,lookup:async()=>result,
      api:()=>assert.fail('unsafe submission')})
  }
  assert.equal(db.report(host,[d]).submitted,0)
  db.close()
})

const apiJSON=(value,status=200)=>({...json(value,status),headers:{'content-type':'application/json'}})

test('Canopy confirms only the matching public feed record and its own permalink',async()=>{
  const d=by('canopy'), url='https://canopystack.dev/launches/demolink01'
  const item={name:'Demo',url:base,permalink:url}
  const check=(entries,total=entries.length,proof='')=>verify(d,site,{},async link=>{
    assert.equal(link,d.check)
    return apiJSON({ok:true,total,entries})
  },proof)
  assert.deepEqual(await check([item]),{url})
  assert.deepEqual(await check([{...item,url:'https://other.org/?link='+base}]),{result:'not_seen'})
  for(const result of [await check([],1),await check([{...item,permalink:url+'?token=secret'}]),
    await check([{...item,permalink:'https://elsewhere.org/launches/123'}]),await check([item],1,url+'2')])
    assert.ok(!result.url && result.result!=='not_seen')
  assert.equal(recognize(d,"You're listed — thanks for adding Demo.").state,'submitted')
  assert.equal(recognize(d,"You're listed — thanks for adding Demo.","You're listed — thanks for adding Demo.").state,'uncertain')
  assert.equal(eligible(d,{...site,description:''}),'insufficient_metadata')
})

test('Listed Startups validates identity before publication and verifies the public product separately',async()=>{
  const d=by('listedstartups'),body=payload(d,site),item=body.listing
  assert.equal(item.listing_type,'product')
  assert.equal(item.slug,'demo')
  assert.equal(item.url,base)
  assert.equal(payload(d,{...site,description:''}),null)
  assert.equal(eligible(d,{...site,features:['general']}),'not_a_fit')
  const page='https://listedstartups.com/products/demo'
  const valid={valid:true,identity_available:true,domain_available:true,existing_slug:null,
    website:{status:200,normalized_domain:host,final_url:base}}
  const receipt={status:'published',profile_url:'/products/demo',listing:item}
  const timeout=await send(d,site,body,async()=>{throw Error('probe timeout')})
  assert.equal(timeout.state,'skipped')
  const limited=await send(d,site,body,async()=>apiJSON({},429))
  assert.equal(limited.state,'limited')
  const requests=[]
  const sent=await send(d,site,body,async(url,o)=>{
    requests.push(url)
    assert.deepEqual(o.body.listing,item)
    return url===d.submit+'/validate'?apiJSON(valid):apiJSON(receipt,201)
  })
  assert.deepEqual(requests,[d.submit+'/validate',d.submit])
  assert.equal(sent.state,'submitted')
  assert.equal(sent.ref,'demo')
  for(const data of [{}, {...receipt,status:'draft'}, {...receipt,profile_url:'https://example.org/products/demo'},
    {...receipt,listing:{...item,url:'https://other.org/'}}]){
    const r=await send(d,site,body,async url=>url===d.submit?apiJSON(data,201):apiJSON(valid))
    assert.equal(r.state,'uncertain')
  }
  const check=(entry,proof='')=>verify(d,site,sent,async url=>{
    assert.equal(url,d.submit+'/demo')
    return apiJSON({listing:entry})
  },proof)
  assert.deepEqual(await check(item),{url:page})
  assert.ok(!(await check({...item,url:'https://other.org/'})).url)
  assert.ok(!(await check({...item,listing_type:'company'})).url)
  assert.ok(!(await check(item,page+'?secret=abc')).url)
  for(const data of [{...valid,identity_available:false},{...valid,website:{...valid.website,final_url:'https://other.org/'}},{}]){
    const r=await send(d,site,body,async url=>{
      assert.equal(url,d.submit+'/validate')
      return apiJSON(data)
    })
    assert.equal(r.state,'skipped')
  }
})

test('An empty Listed Startups search and a validation conflict never create a second product',async()=>{
  const d=by('listedstartups'),db=new Ledger(':memory:')
  const empty=apiJSON({listings:[],total_count:0,has_more:false})
  const item={...payload(d,site).listing,slug:'prior'}
  const optsRun={...opts(db),dirs:[d],lookup:(dir,p,row)=>verify(dir,p,row,async url=>
    url===d.submit+'/prior'?apiJSON({listing:item}):empty),
    api:(dir,p,body)=>send(dir,p,body,async url=>{
      assert.equal(url,d.submit+'/validate')
      return apiJSON({valid:false,existing_slug:'prior',identity_available:false},409)
    })}
  try{
    const result=await run(optsRun)
    assert.equal(result.submitted,0)
    assert.equal(db.get(host,d.id).state,'existing')
    assert.equal(db.get(host,d.id).listing,'https://listedstartups.com/products/prior')
    await run({...optsRun,api:()=>assert.fail('resubmission')})
  }finally{db.close()}
})

test('Listed Startups can find a hyphenated domain with no saved record or product name',async()=>{
  const d=by('listedstartups'),p={host:'sample-project.org',url:'https://sample-project.org/'}
  const other={slug:'other',listing_type:'product',url:'https://unrelated.org/'}
  const item={slug:'sampleproject',listing_type:'product',url:p.url}
  const search=listings=>apiJSON({listings,total_count:listings.length,has_more:false})
  const calls=[]
  const result=await verify(d,p,{},async link=>{
    calls.push(link)
    if(link===d.submit+'?q=sample-project.org')return search([])
    if(link===d.submit+'?q=sampleproject')return search([other,item])
    if(link===d.submit+'/sampleproject')return apiJSON({listing:item})
    assert.fail('unexpected request')
  })
  assert.equal(calls.length,3)
  assert.deepEqual(result,{url:'https://listedstartups.com/products/sampleproject'})
  assert.deepEqual(await verify(d,p,{},async()=>search([other])),{result:'not_seen'})
  const partial=apiJSON({listings:[other],total_count:12,has_more:true})
  assert.deepEqual(await verify(d,p,{},async()=>partial),{result:'unavailable'})
})

test('Yesaas accepts only a canonical profile with a matching primary website',async()=>{
  const d=by('yesaas')
  const page='https://yesaas.com/website/example.org/'
  const card=(destination=base,canonical=page)=>html(
    '<link rel="canonical" href="'+canonical+'"><h1>Demo reviews</h1>'+
    '<a class="profile-address" href="'+destination+'">example.org</a><footer><a href="'+base+'">footer</a></footer>',page)
  const check=(r,proof='')=>verify(d,site,{},async url=>{assert.equal(url,page);return r},proof)
  assert.deepEqual(await check(card(base+'?utm_source=yesaas.com')),{url:page})
  assert.deepEqual(await check(card(),page),{url:page})
  const www={...site,host:'www.example.org',url:'https://www.example.org/'}
  assert.deepEqual(await verify(d,www,{},async url=>{
    assert.equal(url,page)
    return card(www.url)
  }),{url:page})
  for(const r of [card('https://other.org/'),card(base,page+'preview/'),html('<h1>Demo reviews</h1>',page),
    {...card(),url:page+'?draft=1'}, {...card(),status:503}]){
    const status=await check(r)
    assert.ok(!status.url && status.result!=='not_seen')
  }
  assert.ok(!(await check(card(),page+'?token=private')).url)
  assert.equal((await check({...card(),status:429})).result,'limited')
  assert.equal(eligible(d,{...site,host:'app.example.org',url:'https://app.example.org/'}),'not_a_fit')
  assert.equal(eligible(d,{...site,description:'x'.repeat(301)}),'insufficient_metadata')
  assert.equal(eligible(d,site),'')
})

test('Yesaas needs both a missing profile and a domain-specific empty search before sending',async()=>{
  const d=by('yesaas'),page='https://yesaas.com/website/example.org/'
  const search='https://yesaas.com/explore/?q=example.org'
  const check=(query,count)=>verify(d,site,{},async url=>{
    if(url===page)return {status:404}
    assert.equal(url,search)
    return html('<main>Results for “'+query+'” '+count+' Sort by Featured No matching profiles</main>',search)
  })
  assert.deepEqual(await check(host,0),{result:'not_seen'})
  assert.notEqual((await check('other.org',0)).result,'not_seen')
  assert.notEqual((await check(host,1)).result,'not_seen')
  const db=new Ledger(':memory:')
  try{
    await run({...opts(db),dirs:[d],forms:{close(){},send:()=>assert.fail('duplicate')},lookup:async()=>({url:page})})
    assert.equal(db.get(host,d.id).state,'existing')
  }finally{db.close()}
})

test('NETCITY requires an explicit empty search and a new registration receipt',async()=>{
  const d=by('netcity')
  const url='https://link.netcity.co.kr/search.php?q=example.org'
  const empty='<h1>검색 결과</h1><p>'+host+'</p><p class="search-page__empty">일치하는 사이트를 찾지 못했습니다.</p>'
  const check=r=>verify(d,site,{},async path=>{assert.equal(path,url);return r})
  assert.deepEqual(await check(html(empty,url)),{result:'not_seen'})
  for(const r of [html('Trending '+host,url),html(empty.replace(host,'other.org'),url),
    html(empty,url+'&page=2'),html(empty+'<article class="search-result">Item</article>',url),
    {...html(empty,url),status:403}]){
    const val=await check(r)
    assert.ok(!val.url && val.result!=='not_seen')
  }
  assert.equal((await check({...html(empty,url),status:429})).result,'limited')
  const notice='등록 완료: demo / 캡처 작업 ID 123'
  assert.equal(recognize(d,notice).state,'submitted')
  for(const msg of ['캡처 완료','등록 완료: demo',notice+' rejected'])
    assert.notEqual(recognize(d,msg).state,'submitted')
  assert.notEqual(recognize(d,notice,notice).state,'submitted')
})

test('NETCITY verifies the canonical entry and its primary site link, never a sidebar',async()=>{
  const d=by('netcity'),origin='https://link.netcity.co.kr'
  const query=origin+'/search.php?q='+host
  const path='/?route=site&slug=demo',url=origin+path
  const result='<article class="search-result"><a href="'+path+'">Demo</a><div class="search-result__actions"><a href="'+path+'">Details</a></div></article><aside><a href="/?route=site&slug=other">Popular</a></aside>'
  const profile=(title=base,canonical=url,cls='site-hero__url')=>html(
    '<link rel="canonical" href="'+canonical+'"><h1>Demo</h1><p class="'+cls+'">'+
    '<a href="/out.php?slug=demo" title="'+title+'">'+host+'</a></p>',url)
  const check=(r,proof='',markup=result)=>verify(d,site,{},async path=>{
    if(path===query)return html(markup,query)
    assert.equal(path,url)
    return r
  },proof)
  assert.deepEqual(await check(profile()),{url})
  assert.deepEqual(await check(profile(),url),{url})
  for(const r of [profile('https://other.org/'),profile(base,url+'2'),profile(base,url,'site-related__url'),
    {...profile(),status:404},{...profile(),url:url+'&draft=1'}]){
    const val=await check(r)
    assert.ok(!val.url && val.result!=='not_seen')
  }
  assert.ok(!(await check(profile(),url+'&token=private')).url)
  assert.ok(!(await check(profile(),'',result.replaceAll(path,'https://example.org/'+path))).url)
  assert.equal((await check({...profile(),status:429})).result,'limited')
})

const libraryResponse=(url,obj,status=200)=>({...json(obj,status),url,headers:{'content-type':'application/json'}})
test('Vibing checks both domain and name, and requires an independent public gem',async()=>{
  const d=by('vibing'),pageUrl='https://vibing.inc/library/demo-42'
  const item={domain:host,slug:'demo-42',url:base,pageUrl}
  const results=(url,entries)=>libraryResponse(url,{query:{q:new URL(url).searchParams.get('q'),offset:0},
    count:entries.length,total:entries.length,nextCursor:null,results:entries})
  const seen=[]
  const empty=async url=>{seen.push(new URL(url).searchParams.get('q'));return results(url,[])}
  assert.equal((await verify(d,site,{},empty)).result,'not_seen')
  assert.deepEqual(seen,[host,site.name])
  const read=gem=>async url=>url.endsWith('/gems/demo-42')?libraryResponse(url,{gem}):results(url,[item])
  assert.deepEqual(await verify(d,site,{},read(item)),{url:pageUrl})
  for(const change of [{url:base+'post'},{domain:'other.org'},{pageUrl:pageUrl+'?draft=1'},{status:'pending'}])
    assert.equal((await verify(d,site,{},read({...item,...change}))).result,'unavailable')
  assert.equal((await verify(d,site,{},read(item),pageUrl+'?key=1')).result,'unavailable')
  assert.equal((await verify(d,site,{},async url=>results(url,[{...item,url:'https://evil.org/'}]))).result,'unavailable')
  assert.equal((await verify(d,site,{},async url=>libraryResponse(url,{}))).result,'unavailable')
})

test('Vibing treats a pending receipt as delivery only and drops review credentials',async()=>{
  const d=by('vibing')
  const body=payload(d,site)
  assert.deepEqual(body,{name:site.name,url:base,description:site.description,submittedBy:'agent'})
  const receipt={id:'a1000000-0000-0000-0000-000000000000',status:'pending',url:base,reviewUrl:'private'}
  const submit=(data,status=201)=>send(d,site,body,async url=>libraryResponse(url,data,status))
  assert.deepEqual(await submit(receipt),{state:'submitted',reason:'queued'})
  for(const change of [{url:'https://example.com/'},{id:''},{status:'listed'},{duplicate:{verdict:'duplicate'}}])
    assert.equal((await submit({...receipt,...change})).state,'uncertain')
  assert.equal((await submit(receipt,200)).state,'uncertain')
  assert.equal((await submit({},409)).reason,'duplicate_signal')
  assert.equal((await submit({},429)).state,'limited')
})

test('Vibing community suggestions require evidence of illustrated writing',async()=>{
  const d=by('vibing')
  const read=extra=>profile(host,async()=>html('<title>Demo</title><meta name="description" content="Read notes and reply privately.">'+extra))
  assert.equal(eligible(d,await read('')),'not_a_fit')
  const illustrated=await read('<picture><img src="/art.jpg"></picture><article>Note</article>')
  assert.equal(eligible(d,illustrated),'')
  assert.equal(payload(d,illustrated).category,'Community Finds')
})

test('Sihao requires a direct homepage link on its full directory map and a Chinese site',async()=>{
  const d=by('sihao')
  assert.equal(eligible(d,site),'not_a_fit')
  assert.equal(eligible(d,{...site,features:['zh-alternate']}),'')
  const entry=url=>'<a target="_blank" title="Demo" href="'+url+'">Demo</a>'
  const page=body=>async()=>html('<html><body>网站地图 全部展开 '+body+'</body></html>',d.check)
  const other=entry('https://another.example.org/').repeat(100)
  assert.equal((await verify(d,site,{},page(''))).result,'unavailable')
  assert.equal((await verify(d,site,{},page(other))).result,'not_seen')
  assert.equal((await verify(d,site,{},page(other+host))).result,'unavailable')
  assert.equal((await verify(d,site,{},page(other+entry(base+'blog')))).result,'unavailable')
  assert.equal((await verify(d,site,{},page(entry(base)),'https://www.4hao.com/submit')).result,'unavailable')
  assert.deepEqual(await verify(d,site,{},page(other+entry(base))),{url:d.check})
})

test('AI Web Directory requires the full site map and the canonical primary link',async()=>{
  const d=by('aiwebdir')
  const url='https://aiwebdir.com/site/example-org'
  const map=(link=url)=>({status:200,url:d.check,headers:{'content-type':'application/xml'},
    text:'<urlset><url><loc>'+link+'</loc></url></urlset>'})
  const page=(href=base,canonical=url)=>html('<link rel="canonical" href="'+canonical+'"><body>'+
    '<a href="'+base+'">Similar site</a><a class="btn site-visit-link" href="'+href+'">Visit website</a></body>',url)
  const read=(a,b)=>async (uri,o)=>{
    assert.equal(o.redirects,0)
    assert.ok([d.check,url].includes(uri))
    return uri===d.check?a:b
  }
  assert.deepEqual(await verify(d,site,{},read(map(),page())),{url})
  const other=map(url+'-other')
  const missing={status:404,url}
  assert.equal((await verify(d,site,{},read(other,missing))).result,'not_seen')
  for(const [a,b] of [[other,page()],[map(),missing],[map(),page('https://example-org.net/')],
    [map(),page(base+'article')],[map(),page(base,url+'?preview=1')],[map(),{...page(),url:url+'/draft'}],
    [{...other,text:other.text.slice(0,-6)},missing],[map('https://outside.org/'),missing],
    [{...other,text:'<urlset></urlset>'},missing]]){
    assert.equal((await verify(d,site,{},read(a,b))).result,'unavailable')
  }
  assert.equal((await verify(d,site,{},read(map(),page()),url+'?key=test')).result,'unavailable')
  assert.equal((await verify(d,site,{},read(map(),{status:429,headers:{'retry-after':'420'}}))).wait,420)
})

test('AI Web Directory reserves once and keeps pending moderation separate from coverage',async()=>{
  const d=by('aiwebdir'),db=new Ledger(':memory:')
  try{
    const setup={...opts(db),dirs:[d],action:'begin-form',checked:true}
    assert.equal((await run(setup)).ready,true)
    assert.ok(db.finish(host,d,{state:'submitted',reason:'client_accepted'}))
    assert.equal((await run(setup)).ready,false)
    const report=db.report(host,[d])
    assert.equal(report.submitted,1)
    assert.equal(report.listed,0)
  }finally{db.close()}
})

test('built.indie checks a real preview and sends only the homepage once',async()=>{
  const d=by('builtindie'), page='https://built.indie.pit.world/p/demo'
  const product={url:base,domain:host,name:'Demo',status:'live',page,slug:'demo'}
  const reply=(obj,status=200)=>({...json(obj,status),headers:{'content-type':'application/json'}})
  const submit=async (result,preview=reply(product))=>{
    const calls=[]
    const out=await send(d,site,payload(d,site),async(url,o)=>{
      assert.deepEqual(o.body,{url:base})
      assert.equal(o.redirects,0)
      calls.push(url)
      return calls.length===1?preview:result
    })
    assert.equal(calls[0],'https://built.indie.pit.world/api/v1/preview')
    if(result)assert.deepEqual(calls,[calls[0],d.submit])
    else assert.equal(calls.length,1)
    return out
  }
  assert.deepEqual(payload(d,site),{url:base})
  assert.deepEqual(await submit(reply({product,claim_url:'private'},201)),{state:'submitted',reason:'published',ref:'demo'})
  assert.equal((await submit(reply({existing:true,product}))).reason,'duplicate_signal')
  assert.equal((await submit(reply({product}))).state,'uncertain')
  assert.equal((await submit(reply({product:{...product,domain:'other.org'}},201))).state,'uncertain')
  assert.equal((await submit(reply({product:{...product,status:'draft'}},201))).state,'uncertain')
  assert.equal((await submit(reply({},401))).state,'rejected')
  assert.equal((await submit(null,{status:429,headers:{'retry-after':'3600'}})).wait,3600)
  for(const v of [{...product,url:base+'other'},{...product,category:'adult'},{...product,name:'NSFW'},{}])
    assert.equal((await submit(null,reply(v))).state,'skipped')
})

test('built.indie requires a matching public search and live product record',async()=>{
  const d=by('builtindie'), page='https://built.indie.pit.world/p/demo'
  const product={url:base,domain:host,status:'live',page,slug:'demo'}
  const search={query:{q:host},page:1,total:1,products:[product]}
  const lookup=(s,detail=product,proof='')=>verify(d,site,{},async(url,o)=>{
    assert.equal(o.redirects,0)
    if(url!==d.submit+'/demo')assert.equal(url,'https://built.indie.pit.world/api/v1/search?q='+host)
    return {...json(url===d.submit+'/demo'?detail:s),url,headers:{'content-type':'application/json'}}
  },proof)
  assert.deepEqual(await lookup(search),{url:page})
  assert.equal((await lookup({...search,total:0,products:[]})).result,'not_seen')
  assert.equal((await lookup({...search,query:{q:'other.org'}})).result,'unavailable')
  assert.equal((await lookup({...search,total:2})).result,'unavailable')
  assert.equal((await lookup({...search,products:[{...product,category:'adult'}]})).result,'pending')
  assert.equal((await lookup(search,product,page+'-other')).result,'unavailable')
  for(const v of [{...product,url:base+'other'},{...product,status:'draft'},{...product,page:base},{}])
    assert.equal((await lookup(search,v)).result,'unavailable')
  const db=new Ledger(':memory:')
  try{
    let posts=0
    const args={...opts(db),dirs:[d],lookup:async()=>lookup(search),api:async()=>{posts++;return accepted}}
    for(let i=0;i<2;i++)assert.equal((await run(args)).preexisting,1)
    assert.equal(posts,0)
  }finally{db.close()}
})

test('localized routes require the correct language or a same-site alternate and reserve only once',async()=>{
  for(const [id,lang] of [['linki','hu'],['bestlinks','ru'],['morfeo','cs']]){
    const d=by(id)
    const get=async href=>profile(host,async()=>html('<html lang="en"><head><title>Example</title>'+
      '<link rel="alternate" hreflang="'+lang+'-XX" href="'+href+'"></head><body><p>'+
      'A site with information for local readers in their own language.</p></body></html>'))
    assert.equal(eligible(d,await get('https://other.org/')),'not_a_fit')
    assert.equal(eligible(d,await get('http://example.org/')),'not_a_fit')
    const local=await get('/'+lang+'/')
    assert.equal(eligible(d,local),'')
    assert.equal(eligible(d,{...site,features:[lang]}),'')
    const db=new Ledger(':memory:')
    try{
      const setup={...opts(db),dirs:[d],action:'begin-form',checked:true,getProfile:async()=>local}
      assert.equal((await run(setup)).ready,true)
      assert.ok(db.finish(host,d,{state:'submitted',reason:'client_accepted'}))
      assert.equal((await run(setup)).ready,false)
      assert.equal(db.report(host,[d]).listed,0)
    }finally{db.close()}
  }
})

test('Linki.hu checks canonical directory rows and ignores unrelated and pending links',async()=>{
  const d=by('linki'),cat='https://linki.hu/eletmod'
  const page=(href,url=d.check)=>html('<link rel="canonical" href="'+url+'"><a class="link-row" href="'+href+
    '">Example</a><a href="'+base+'">Footer</a>',url)
  assert.deepEqual(await verify(d,site,{},async()=>page(base)),{url:d.check})
  assert.deepEqual(await verify(d,site,{},async()=>page(base,cat),cat),{url:cat})
  for(const href of [base+'draft','https://other.org/','https://example.org.evil.org/'])
    assert.equal((await verify(d,site,{},async()=>page(href))).result,'not_seen')
  for(const res of [html('<p>Thanks</p>',d.check),page(base,cat),{...page(base,cat),url:d.check},
    {...page(base),text:page(base).text+'pending approval'}])
    assert.equal((await verify(d,site,{},async()=>res)).result,'unavailable')
})

test('Best-Links checks matching title and address rows without following tracking links',async()=>{
  const d=by('bestlinks')
  const page=(text,id='42')=>html('<h1 class="part"><a href="/url42/">Example</a></h1>'+
    '<p class="url"><a href="/url'+id+'/">'+text+'</a></p>',d.check)
  const calls=[]
  assert.deepEqual(await verify(d,site,{},async u=>{calls.push(u);return page('https://example .org')}),{url:d.check})
  assert.deepEqual(calls,[d.check])
  assert.equal((await verify(d,site,{},async()=>page(base,'41'))).result,'unavailable')
  assert.equal((await verify(d,site,{},async()=>page('https://example.org.evil.org'))).result,'not_seen')
  for(const channel of [d,by('linki'),by('morfeo')]){
    let requested=false
    await verify(channel,site,{},async u=>{if(u!==channel.check)requested=true;return html('',u)},'https://evil.org/')
    assert.equal(requested,false)
    assert.equal((await verify(channel,site,{},async()=>({status:429,headers:{'retry-after':'61'}}))).wait,61)
  }
})

test('Morfeo requires a complete catalog and the matching public website on a unique project',async()=>{
  const d=by('morfeo'),url='https://www.morfeo.cz/projekt/demo'
  const card=(slug,domain)=>'<a class="project-card" href="/projekt/'+slug+'">Project '+domain+' More</a>'
  const list=(domain=host,extra='')=>html('2 projekty '+card('demo',domain)+card('other','other.org')+extra,d.check)
  const detail=(href=base)=>html('<a href="'+base+'">Footer</a><a href="'+href+'">Navštívit web</a>',url)
  const get=(a,b)=>async u=>u===d.check?a:b
  assert.deepEqual(await verify(d,site,{},get(list(),detail())),{url})
  assert.equal((await verify(d,site,{},get(list('example.org.evil.org')))).result,'not_seen')
  for(const [a,b] of [[list(),detail(base+'blog')],[list(),detail('https://other.org/')],
    [list(host,card('again',host)),detail()],[html('2 projekty '+card('one',host),d.check),detail()],
    [list('other.org'),detail()],[list(),{...detail(),url:url+'?preview=1'}]])
    assert.equal((await verify(d,site,{},get(a,b),url)).result,'unavailable')
})


test('localized submissions select trusted landing pages without changing other routes',async()=>{
  for(const [id,lang] of [['surfsk','sk'],['lisaalinkki','fi'],['firsttr','tr'],['waslat','ar']]){
    const d=by(id)
    const get=async href=>profile(host,async()=>html('<html lang="en"><head><title>Example</title>'+
      '<link rel="alternate" hreflang="'+lang+'-XX" href="'+href+'"></head><body><p>'+
      'A site with information for local readers in their own language.</p></body></html>'))
    assert.equal(eligible(d,await get('https://other.org/')),'not_a_fit')
    assert.equal(eligible(d,await get('http://example.org/')),'not_a_fit')
    for(const path of ['/draft','/'+lang+'/preview','/'+lang+'?token=1','/'+lang+'/#draft'])
      assert.equal(eligible(d,await get(path)),'not_a_fit')
    const local=await get('/'+lang+'/')
    assert.equal(eligible(d,local),'')
    assert.equal(eligible(d,{...site,features:[lang]}),'')
    const db=new Ledger(':memory:')
    try{
      const setup={...opts(db),dirs:[d],action:'begin-form',checked:true,getProfile:async()=>local}
      const ready=await run(setup)
      assert.equal(ready.ready,true)
      assert.equal(ready.site.url,base+lang+'/')
      assert.equal(local.url,base)
      assert.equal(db.get(host,id).siteURL,base+lang+'/')
      assert.ok(db.finish(host,d,{state:'submitted',reason:'client_accepted'}))
      assert.equal((await run(setup)).ready,false)
      assert.equal(db.report(host,[d]).listed,0)
    }finally{db.close()}
  }
})

test('Surf.sk checks the search heading and published outbound listing',async()=>{
  const d=by('surfsk'),search=d.check.replace('{host}',host)
  const result=(url,href)=>html('<h1>Hľadanie: „'+new URL(url).searchParams.get('q')+'“</h1>'+
    '<a class="listing" href="'+href+'">Example</a><a href="'+base+'">Footer</a>',url)
  assert.deepEqual(await verify(d,site,{},async url=>result(url,base+'sk/')),{url:search})
  const urls=[]
  const missing=await verify(d,site,{},async url=>{urls.push(url);return result(url,'https://another.org/')})
  assert.equal(missing.result,'not_seen')
  assert.equal(urls.length,2)
  assert.equal((await verify(d,site,{},async url=>result(url,'http://example.org/'))).result,'unavailable')
  assert.equal((await verify(d,site,{},async url=>html('nič nenašli',url))).result,'unavailable')
  assert.equal((await verify(d,site,{},async url=>result(url,base),'https://other.org/')).result,'unavailable')
})

test('Lisää linkki looks for a published title and the matching address, not form text',async()=>{
  const d=by('lisaalinkki'),tag=d.check+'linkkihakemisto/?t1=esimerkki'
  const page=(url,href,display=href)=>html('<h2>Viimeksi lisätty:</h2><a class="is-size-5" href="'+href+
    '">Example</a><a class="has-text-weight-normal" href="'+href+'">'+display+'</a>',url)
  assert.deepEqual(await verify(d,site,{},async url=>page(url,base+'fi/')),{url:d.check})
  assert.deepEqual(await verify(d,site,{},async url=>page(url,base),tag),{url:tag})
  assert.equal((await verify(d,site,{},async url=>page(url,'https://other.org/',base))).result,'unavailable')
  assert.equal((await verify(d,site,{},async url=>page(url,base+'fi/preview'))).result,'unavailable')
  assert.equal((await verify(d,site,{},async url=>page(url,base),tag+'&draft=1')).result,'unavailable')
})

test('1st.com.tr requires a complete sitemap, canonical profile and matching visit link',async()=>{
  const d=by('firsttr'),detail='https://1st.com.tr/site/example',other=detail+'-other'
  const map='<urlset><url><loc>'+detail+'</loc></url></urlset>'
  const get=(href,xml=map,canonical=detail)=>async url=>url===d.check?
    {status:200,url,headers:{'content-type':'application/xml'},text:xml}:
    html('<link rel="canonical" href="'+canonical+'"><a class="ds-visit" href="'+href+'">Visit</a>',url)
  assert.deepEqual(await verify(d,site,{},get(base+'tr')),{url:detail})
  assert.deepEqual(await verify(d,site,{},get(base),detail),{url:detail})
  assert.equal((await verify(d,site,{},get(base),other)).result,'unavailable')
  assert.equal((await verify(d,site,{},get(base,map.replace(detail,other)))).result,'not_seen')
  for(const read of [get(base,map.slice(0,-1)),get(base,map,other),get('https://example.org.evil.org/'),
    get(base+'tr/preview'),get(base+'?draft=1'),get(base,'<!DOCTYPE x>'+map)])
    assert.equal((await verify(d,site,{},read)).result,'unavailable')
})

test('Waslat verifies the title search and profile link independently',async()=>{
  const d=by('waslat'), detail='https://waslat.com/I/'+host
  const byTitle='https://waslat.com/search?q='+encodeURIComponent('أمثلة')
  const result=(out=base+'ar/',visit=out,profile=detail)=>async url=>{
    if(url===detail)return html('<a href="'+visit+'">زيارة الموقع</a>',url)
    const row=url===byTitle?'<a class="global-icon" href="'+out+'"></a>'+
      '<a class="anch-sitess" href="'+profile+'">أمثلة</a>':'لا يوجد شيئ عما تبحث عنه'
    return html('<ul class="list-sitess-search"><h4>المواقع</h4>'+row+'</ul>',url)
  }
  assert.deepEqual(await verify(d,{...site,name:'أمثلة'},{},result()),{url:byTitle})
  assert.deepEqual(await verify(d,site,{},result(),byTitle),{url:byTitle})
  assert.equal((await verify(d,site,{},result())).result,'not_seen')
  for(const read of [result(base,'https://other.org/'),result(base,base,'https://other.org/I/'+host),
    async url=>html('<ul class="list-sitess-search"><h4>المواقع</h4></ul>',url)])
    assert.equal((await verify(d,site,{},read,byTitle)).result,'unavailable')
  assert.equal((await verify(d,site,{},result(),byTitle+'&extra=1')).result,'unavailable')
})
