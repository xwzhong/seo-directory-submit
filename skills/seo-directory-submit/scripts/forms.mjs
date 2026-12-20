import { checkURL, yesaasHost } from './channels.mjs'
import { dependency } from './runtime.mjs'
import { cleanURL, http } from './http.mjs'

const patterns={
  ai:/^ai\b|人工智能|AI工具|AI 工具/i,
  development:/developer tools|development|programming|开发工具|开发效率|编程|站长工具/i,
  design:/design|creative|设计/i,
  news:/media|news|blog|broadsheets|资讯|新闻|热榜/i,
  entertainment:/entertainment|music|movies|games|游戏|影视|娱乐/i,
  productivity:/productivity|utilities|software & tools|实用工具|在线工具|效率|工具合集/i,
  software:/software|web apps|saas|软件|应用/i
}
function choose(options,p) {
  const match=patterns[p.category]
  return (match && options.find(o=>match.test(o))) ||
    (p.features.includes('tool') && options.find(o=>/^(tools?|software & tools|utilities|在线工具集?|实用工具)$/i.test(o))) ||
    options.find(o=>/^(other|general register|general|其它|其他|精选站点)$/i.test(o))
}

const selector=s=>s.startsWith('input[')||s.startsWith('textarea')?s:'[name="'+s+'"]'
const challenge=/请完成.{0,10}验证|验证码|人机验证|verify (?:you are|that you)|sign in to submit|log in to submit|必须登录|请先登录/i
const blocker=/already (?:submitted|exists|listed)|重复提交|已收录过|已存在|已提交过|已经收录|duplicate (?:url|site|entry)/i
// A changed license needs a client review even without a mandatory checkbox.
export function consentGate(text) {
  if(/(?:no |prohibit(?:s|ed)? |do not (?:use )?)(?:automated submissions?|bots?)|禁止自动(?:化)?投稿/i.test(text))return 'terms_restrict'
  if(/\b(?:irrevocable|perpetual|sublicens\w*|(?<!non[- ])exclusive rights?|assign (?:all|your) rights|marketing materials?|CC0)\b|不可撤销|永久授权|转授权|转让版权|营销用途/i.test(text))return 'additional_consent_or_data'
  return ''
}

export function recognize(d,after,before='') {
  const fresh=after.split(/\n+/).map(s=>s.trim()).filter(s=>s && !before.includes(s)).join('\n')
  if(blocker.test(fresh))return {state:'uncertain',reason:'duplicate_signal'}
  if(challenge.test(fresh))return {state:'uncertain',reason:'verification_required'}
  if(/submission failed|unable to submit|提交失败|invalid url|未成功/i.test(fresh))return {state:'rejected',reason:'refused'}
  if(new RegExp(d.receipt,'im').test(fresh))return {state:'submitted',reason:'confirmed_form'}
  return {state:'uncertain',reason:'no_receipt'}
}

async function visibleBlock(page) {
  const selectors='iframe[src*="captcha"],iframe[src*="challenges.cloudflare"],.cf-turnstile,[data-sitekey],input[type=password]'
  if(await page.locator(selectors).filter({visible:true}).count()) return true
  return challenge.test(await page.locator('body').innerText({timeout:3000}))
}

async function pick(form,page,spec,p,id) {
  if(spec==='@picker') {
    await form.getByRole('combobox').filter({visible:true}).first().click()
    const choices=page.getByRole('option').filter({visible:true})
    await choices.first().waitFor({timeout:3000})
    const text=choose((await choices.allTextContents()).map(t=>t.trim()),p)
    if(!text)return false
    await page.getByRole('option',{name:text,exact:true}).first().click()
    return true
  }
  const field=form.locator(selector(spec)).first()
  if(!await field.isVisible())return false
  if(id==='netcity') {
    const secondary=form.locator('select[name=category_id]')
    if(await secondary.count()!==1 || !await secondary.isVisible())return false
    await field.selectOption({label:'컴퓨터와 인터넷'})
    await secondary.selectOption({label:'인터넷 서비스'})
    return true
  }
  const choices=await field.locator('option:not([disabled])').evaluateAll(list=>
    list.filter(o=>o.value).map(o=>[o.value,o.textContent.trim()]))
  let value
  if(id==='canopy' && p.features.includes('messaging-app'))value=choices.find(([,text])=>text==='Community')?.[0]
  else if(id==='weblist') value=choices.find(([v])=>v==='selfhosted')?.[0]
  else {
    const chosen=choose(choices.map(o=>o[1]),p)
    if(!chosen)return false
    value=choices.find(o=>o[1]===chosen)?.[0]
  }
  if(!value)return false
  await field.selectOption({value})
  return true
}

export class Forms {
  #browser
  #unavailable=false
  async open() {
    if(!this.#browser && !this.#unavailable) {
      const {chromium}=dependency('playwright-core')
      for(const channel of ['chrome','msedge',undefined]) {
        try {
          this.#browser=await chromium.launch({channel,headless:true,chromiumSandbox:true,timeout:12000})
          break
        } catch { /* Try another installed browser. */ }
      }
      if(!this.#browser)this.#unavailable=true
    }
    return this.#browser
  }
  async close() { await this.#browser?.close().catch(()=>{}) }

  async send(d,p,begin) {
    const browser=await this.open()
    if(!browser)return {skip:'browser_unavailable'}
    const context=await browser.newContext({acceptDownloads:false,serviceWorkers:'block'})
    context.setDefaultTimeout(5500)
    const page=await context.newPage()
    const origin=new URL(d.submit).origin
    const origins=new Set([origin])
    if(d.id==='navbar')origins.add('https://api.navbar.gallery')
    let attempted=false,dialog='',limited=false
    let profileRedirect=false,sentProfile=false,profileLoaded='',registered=false
    try {
      if(d.id==='linkwith' && (p.description.length<40 || p.description.length>600))return {skip:'insufficient_metadata'}
      if(d.id==='pithmark') {
        const icon=await http(new URL('/favicon.ico',p.url))
        if(icon.status!==200 || !/^image\//i.test(icon.headers['content-type']||''))return {skip:'no_verified_icon'}
      }
      await context.route('**/*',async route=>{
        const req=route.request()
        let u
        try { u=cleanURL(req.url()) } catch { return route.abort() }
        if (!origins.has(u.origin) || ['media','font'].includes(req.resourceType()) ||
          req.isNavigationRequest() && u.origin!==origin ||
          !['GET','HEAD','OPTIONS'].includes(req.method()) && !(attempted && req.method()==='POST'))
          return route.abort()
        if(d.id==='netcity' && u.pathname==='/submit_category_suggest.php')return route.abort()
        if((d.id==='yesaas' || d.id==='netcity') && req.method()==='POST'){
          if(sentProfile || u.href!==d.submit || !req.isNavigationRequest())return route.abort()
          sentProfile=true
        }
        await route.continue()
      })
      await context.routeWebSocket('**/*',ws=>ws.close())
      page.on('dialog',async e=>{
        dialog=e.message()
        await e.dismiss().catch(()=>{})
      })
      page.on('response',r=>{
        if(r.status()===429)limited=true
        if(!sentProfile || !r.request().isNavigationRequest() || r.frame()!==page.mainFrame())return
        if(d.id==='netcity'){
          registered=r.request().method()==='POST' && r.url()===d.submit && r.status()===200
          return
        }
        if(d.id!=='yesaas')return
        if(r.request().method()==='POST' && r.url()===d.submit && r.status()===303)
          profileRedirect=true
        if(profileRedirect && r.request().method()==='GET')
          profileLoaded=r.status()===200?r.url():''
      })
      const entry=await page.goto(d.submit,{waitUntil:'domcontentloaded',timeout:18000})
      if(!entry?.ok()||limited)return {skip:limited?'rate_limited':'unavailable'}
      if(d.id==='weblist'||d.id==='xiaoluo') {
        const open=page.getByText(/^\[?(提交网站|提交收录|网站收录|申请收录)\]?$/).filter({visible:true}).first()
        if(await open.isVisible())await open.click()
      }
      const primary=d.fields.url||d.fields.host
      const field=page.locator(selector(primary)).filter({visible:true}).first()
      await field.waitFor()
      const form=field.locator('xpath=ancestor::form[1]')
      if(await visibleBlock(page))return {skip:'verification_required'}
      if(await form.count()!==1)return {skip:'form_changed'}
      const action=await form.getAttribute('action')
      if(action && !origins.has(new URL(action,page.url()).origin))return {skip:'form_changed'}
      if(d.id==='yesaas' && (action!=='/submit/' || (await form.getAttribute('method'))?.toLowerCase()!=='post'))
        return {skip:'form_changed'}
      if(d.id==='canopy' && (action!=='/launches' || (await form.getAttribute('method'))?.toLowerCase()!=='post'))
        return {skip:'form_changed'}
      if(d.id==='indexall')await form.getByLabel('App',{exact:true}).check()
      const values={...p,tagline:p.description.slice(0,100),pitch:p.description}
      if(d.id==='yesaas')values.host=yesaasHost(p.host)
      if(d.id==='netcity'){
        if(action!=='/submit.php' || (await form.getAttribute('method'))?.toLowerCase()!=='post')
          return {skip:'form_changed'}
        if(/유료|자동등록 방지|보안문자|로그인 필수|본인인증|인증번호/.test(await form.innerText()))
          return {skip:'verification_required'}
        const country=form.locator('input[name=country_code]')
        if(await country.count()!==1 || await country.getAttribute('required')!==null)return {skip:'form_changed'}
        await country.fill('')
        values.language=p.lang||''
      }
      if(d.id==='canopy')values.description=p.description.split(/(?<=[.!?。！？])\s+/)[0]
      for(const [key,spec] of Object.entries(d.fields)) {
        if(key==='category') {
          if(!await pick(form,page,spec,p,d.id))return {skip:'category_unavailable'}
          continue
        }
        const control=form.locator(selector(spec)).filter({visible:true}).first()
        if(!await control.isVisible())return {skip:'form_changed'}
        if(key==='language' && d.id==='netcity'){await control.fill(values.language);continue}
        if(key==='lang') {await control.selectOption(p.lang==='zh'?'zh':'en');continue}
        const val=values[key]
        if(!val && await control.getAttribute('required')!==null)return {skip:'insufficient_metadata'}
        if(!val)continue
        const min=Number(await control.getAttribute('minlength'))
        if(min>0 && val.length<min)return {skip:'insufficient_metadata'}
        const max=Number(await control.getAttribute('maxlength'))
        if(max>0 && val.length>max && ['url','host','name'].includes(key))return {skip:'field_too_short'}
        await control.fill(max>0?val.slice(0,max):val)
      }
      if(d.id==='navbar')await form.getByRole('button',{name:/classify it for me/i}).click()
      if(d.id==='ogimage') {
        await field.blur()
        await form.locator('img').filter({visible:true}).first().waitFor({timeout:6000})
      }
      if(limited || await visibleBlock(page)) return {skip:limited?'rate_limited':'verification_required'}
      if(await form.locator('input[type=checkbox]:checked,input[type=checkbox][required],input[type=file][required],input[type=email][required]').count())
        return {skip:'additional_consent_or_data'}
      const button=form.locator('button[type=submit],input[type=submit],button:not([type])').filter({visible:true})
      if(await button.count()!==1 || !await button.isEnabled())return {skip:'form_changed'}
      const label=await button.evaluate(b=>b.innerText||b.value)
      const expected=d.id==='netcity'?/^등록하고\s*캡처 큐에 추가$/:d.id==='yesaas'?/^Add website$/i:d.id==='canopy'?/^List it\s*→?$/i:/submit|list (?:my|your)|suggest|send|提交|投稿|申请|收录/i
      if(!expected.test(label.trim()) ||
        /pay|buy|boost|subscribe|checkout|购买|订阅|加急|登录|互换/i.test(label))return {skip:'unexpected_action'}
      if(d.id==='netcity' && await form.locator('input[name=country_code]').inputValue())return {skip:'form_changed'}
      const before=await page.locator('body').innerText()
      const gate=consentGate(before)
      if(gate)return {skip:gate}
      if(blocker.test(dialog) || blocker.test(before) || await form.locator(':invalid').count())return {skip:'invalid_or_duplicate'}
      if(!begin())return {skip:'locked'}
      attempted=true
      await button.click({timeout:10000})
      for(let i=0;i<10;i++) {
        await page.waitForTimeout(850)
        if(limited)return {state:'uncertain',reason:'rate_limited'}
        if(new URL(page.url()).origin!==origin)return {state:'uncertain',reason:'redirected'}
        if(d.id==='yesaas'){
          if(profileLoaded===checkURL(d,values) && page.url()===profileLoaded &&
             await page.locator('h1').filter({hasText:new RegExp(d.receipt,'i')}).count()===1)
            return {state:'submitted',reason:'confirmed_form'}
          continue
        }
        if(d.id==='turinglinks' && /^\/link\/\d+\/[a-zA-Z0-9-]+\/?$/.test(new URL(page.url()).pathname))
          return {state:'uncertain',reason:'detail_returned',ref:new URL(page.url()).pathname}
        if(d.id==='netcity' && (!registered || page.url()!==d.submit))continue
        const status=recognize(d,dialog+'\n'+await page.locator('body').innerText(),before)
        if(status.reason!=='no_receipt')return status
      }
      return {state:'uncertain',reason:'no_receipt'}
    } catch {
      return attempted?{state:'uncertain',reason:'interrupted'}:{skip:'form_changed'}
    } finally { await context.close().catch(()=>{}) }
  }
}
