// Local labels and selected full articles, plus optional on-device translation.
// Original routes, analytics preferences, link destinations and user input stay unchanged.
const languages = [
  ['en','English','EN','Language','Automatic translations may vary. Some pages are available in English only.'],
  ['id','Bahasa Indonesia','ID','Bahasa','Hasil terjemahan otomatis bisa berbeda. Beberapa halaman hanya tersedia dalam bahasa Inggris.'],
  ['zh-CN','简体中文','简','语言','自动翻译可能有误。部分页面目前仅提供英文版。'],
  ['yue-HK','廣東話（香港）','粵','語言','自動翻譯可能有出入。部分頁面暫時只提供英文版。'],
  ['ja','日本語','JA','言語','自動翻訳には誤りが含まれることがあります。一部のページは英語のみです。'],
  ['ko','한국어','KO','언어','자동 번역은 정확하지 않을 수 있습니다. 일부 페이지는 영어로만 제공됩니다.'],
  ['fr','Français','FR','Langue','La traduction automatique peut comporter des erreurs. Certaines pages restent en anglais.'],
  ['ar','العربية','ع','اللغة','قد تتضمن الترجمة الآلية أخطاء. بعض الصفحات متاحة بالإنجليزية فقط.'],
  ['es','Español','ES','Idioma','La traducción automática puede contener errores. Algunas páginas solo están disponibles en inglés.']
]
const fullPage = ['Translate this page with Google Translate','Terjemahkan halaman ini dengan Google Terjemahan','用 Google 翻译查看整页','用 Google 翻譯睇成頁','Google 翻訳でページ全体を読む','Google 번역으로 전체 페이지 보기','Lire cette page avec Google Traduction','اقرأ الصفحة كاملة عبر ترجمة Google','Ver esta página con el Traductor de Google']
const translateHere = ['Translate on this device','Terjemahkan di perangkat ini','在此设备上翻译','喺呢部裝置翻譯','この端末で翻訳','이 기기에서 번역','Traduire sur cet appareil','ترجمة على هذا الجهاز','Traducir en este dispositivo']
const waitLabel = ['Translating…','Menerjemahkan…','正在翻译…','翻譯緊…','翻訳中…','번역 중…','Traduction en cours…','جارٍ الترجمة…','Traduciendo…']
const auto = ['Automatic translation','Terjemahan otomatis','自动翻译','自動翻譯','自動翻訳','자동 번역','Traduction automatique','ترجمة آلية','Traducción automática']
const storage = 'sourmimosa:reading-language'
const langButton = document.getElementById('reading-language') || document.createElement('button')
langButton.type = 'button'
langButton.id = 'reading-language'
langButton.setAttribute('aria-haspopup','dialog')
langButton.setAttribute('aria-controls','reading-choices')
langButton.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/></svg><span>Language</span>'
const dialog = document.createElement('dialog')
dialog.id='reading-choices'
dialog.setAttribute('aria-labelledby','reading-title')
dialog.innerHTML = '<div class="language-head"><h2 id="reading-title"></h2><form method="dialog"><button type="submit">×</button></form></div><div class="language-grid" dir="ltr"></div><p></p>'
const header=document.querySelector('header')
if(!langButton.isConnected)header.insertBefore(langButton,document.getElementById('menu'))
const menuLanguage=document.createElement('button')
menuLanguage.type='button'
menuLanguage.id='menu-language'
menuLanguage.setAttribute('aria-haspopup','dialog')
menuLanguage.setAttribute('aria-controls','reading-choices')
document.getElementById('nav').append(menuLanguage)
document.body.append(dialog)
const notice=document.createElement('div')
notice.id='reading-note'
notice.hidden=true
notice.setAttribute('aria-live','polite')
const main=document.querySelector('main')
function attachNote(){
  if(notice.isConnected)return
  const slot=main.querySelector('.prose,.j-body,.about-copy,.j-index,.intro,.edition>div:nth-child(2),.split>div:not(.plate)')||main
  slot.prepend(notice)
}
const saved = new WeakMap(), translated = new Map()
let revision=0, active=0, lexicon={}, request, observer
let engine, inFlight
const pendingProse = new Set()
const nativeLang = i => i===3?'yue':i===2?'zh':languages[i][0]
const options = i=>({sourceLanguage:'en',targetLanguage:nativeLang(i)})
function source(node,kind,value) {
  const state=saved.get(node)||{}
  if (!state[kind] || (value!==state[kind].last && value!==state[kind].original))
    state[kind]={original:value,last:value}
  saved.set(node,state)
  return state[kind]
}
const compact=s=>s.replace(/\s+/g,' ').trim()
function replace(s) {
  if(!active||!s)return s
  const exact=k=>Object.hasOwn(lexicon,k)?lexicon[k][active-1]:''
  const t=compact(s)
  let value=exact(t)||translated.get(t)
  if(!value){
    const divided=t.match(/^(.+?) (·|\/) (.+)$/)
    const numbered=t.match(/^(Instagram post|Reel|Story highlight) (\d+)$/)
    if(divided) value=(exact(divided[1])||divided[1])+' '+divided[2]+' '+(exact(divided[3])||divided[3])
    if(numbered) value=(exact(numbered[1])||numbered[1])+' '+numbered[2]
    if(/^\d+ entr(y|ies)$/.test(t)) value=[null,'{n} entri','共 {n} 项','共 {n} 項','{n} 件','{n}개 항목','{n} résultat'+(t.startsWith('1 ')?'':'s'),'{n} نتيجة','{n} resultado'+(t.startsWith('1 ')?'':'s')][active].replace('{n}',t.split(' ')[0])
    if(/^In (Paris|London|Bangkok|Bali)$/.test(t)) value=['','Di $','$精选','$精選','$でのひととき','$에서','À $','في $','En $'][active].replace('$',exact(t.slice(3))||t.slice(3))
    if(t.startsWith('All places in ')) value=['','Semua tempat di $','查看$的所有地点','$嘅所有地點','$のすべてのスポット','$의 모든 장소','Toutes les adresses à $','جميع الأماكن في $','Todos los lugares en $'][active].replace('$',t.slice(14))
    if(t.startsWith('Explore ')&&/^Explore (Paris|London|Bangkok|Bali)$/.test(t)) value=['','Jelajahi $','探索$','探索$','$を巡る','$ 둘러보기','Explorer $','استكشف $','Explorar $'][active].replace('$',t.slice(8))
  }
  return value?s.replace(/\S[\s\S]*\S|\S/,()=>value):s
}
const ignored='script,style,noscript,svg,code,.logo,.venue-name,#reading-choices, #reading-language,#menu-language,#reading-note,[translate="no"],[contenteditable],textarea'
function applyText(node) {
  if(!node.parentElement||!node.data.trim()||node.parentElement.closest(ignored))return
  const record=source(node,'text',node.data)
  let val=replace(record.original)
  const time=node.parentElement
  if(active&&time.matches('time[datetime]')&&/^\d{4}-\d{2}-\d{2}$/.test(time.dateTime)){
    val=new Date(time.dateTime+'T12:00:00Z').toLocaleDateString(languages[active][0],{timeZone:'UTC',dateStyle:'long'})
  }
  if(val!==node.data)node.data=val
  record.last=val
}
function refresh(root){
  if(root.nodeType===3){applyText(root);return}
  if(root.nodeType!==1||root.closest(ignored))return
  const elements=[root,...root.querySelectorAll('option,[aria-label],[placeholder],[title],img[alt],h1,h2,h3')]
  for(const el of elements){
    if(el.closest(ignored))continue
    if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.setAttribute('value',el.textContent)
    for(const attr of ['aria-label','placeholder','title','alt']){
      if(!el.hasAttribute(attr))continue
      const value=el.getAttribute(attr),record=source(el,attr,value)
      const result=replace(record.original)
      if(value!==result)el.setAttribute(attr,result)
      record.last=result
    }
    // Headings with an italic word are one phrase. Keep the original nodes for English.
    if((el.querySelector(':scope > i:only-child')||saved.get(el)?.phrase?.nodes)&&/^H[123]$/.test(el.tagName)&&!el.querySelector('a,button,svg')){
      let state=source(el,'phrase',el.textContent)
      const value=replace(state.original)
      if(active&&value!==state.original){
        if(!state.nodes)state.nodes=[...el.childNodes]
        if(el.textContent!==value)el.textContent=value
        state.last=value
      }
    }
    const prior=saved.get(el)?.phrase
    if(prior?.nodes&&!active){el.replaceChildren(...prior.nodes);delete prior.nodes;prior.last=prior.original}
  }
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  while(walker.nextNode())applyText(walker.currentNode)
}
function googleLink(i){
  const el=document.createElement('a')
  const canonical=document.querySelector('link[rel="canonical"]')?.href
  const url=new URL(canonical||'https://www.sourmimosa.com/')
  if(url.origin!=='https://www.sourmimosa.com')return document.createTextNode('')
  const query=new URLSearchParams({sl:'en',tl:i===3?'yue':languages[i][0],u:url.origin+url.pathname})
  el.href='https://translate.google.com/translate?'+query
  el.target='_blank'
  el.rel='noreferrer noopener nofollow'
  el.textContent=fullPage[i]+' ↗'
  return el
}
function setLabels(){
  const [tag,name,,label,hint]=languages[active]
  const html=document.documentElement
  html.lang=tag
  html.dir=active===7?'rtl':'ltr'
  html.classList.toggle('reading-local',!!active)
  langButton.querySelector('span').textContent=label
  menuLanguage.textContent=label+' · '+name
  langButton.setAttribute('aria-label',label+' · '+name)
  langButton.title=label
  dialog.querySelector('h2').textContent=label
  dialog.querySelector('form button').setAttribute('aria-label',replace('Close'))
  dialog.querySelector('p').textContent=hint
  if(active)dialog.querySelector('p').append(document.createElement('br'),googleLink(active))
  dialog.querySelectorAll('.language-grid button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))
}
function contentQueue(){
  const nodes=[]
  // Translate prose only. Never include account fields, form values, navigation URLs or private input.
  for(const el of main.querySelectorAll('.prose p,.j-body>p,.j-body>h2,.j-top h1,.j-deck,.intro>p,.edition p,.about-copy p,.split p,.j-lead p,.j-card h2,.j-card h3,.j-lead h2')){
    if(el.closest(ignored))continue
    for(const n of el.childNodes){
      if(n.nodeType!==3)continue
      const text=compact(source(n,'text',n.data).original)
      if(!text||text.includes('@')||text.split(' ').length<3||Object.hasOwn(lexicon,text)||translated.has(text))continue
      if(!el.hasAttribute('lang') && !el.hasAttribute('dir') && el.childNodes.length===1){
        el.lang='en'
        el.dir='ltr'
        pendingProse.add(el)
      }
      nodes.push([n,text])
    }
  }
  return nodes
}
function renderNote(i,mode){
  notice.replaceChildren()
  if(i&&mode!=='none')attachNote()
  notice.hidden=!i||mode==='none'
  if(notice.hidden)return
  const label=document.createElement('span')
  label.textContent=mode==='working'?waitLabel[i]:auto[i]
  if(mode==='done'||mode==='working')notice.append(label)
  if(mode==='offer'){
    const button=document.createElement('button')
    button.type='button'
    button.textContent=translateHere[i]
    button.onclick=()=>translatePage(i,revision,true)
    notice.append(button)
  }
  if(mode!=='done'&&mode!=='working')notice.append(googleLink(i))
}
async function translatePage(i,version,clicked){
  if(!i||version!==revision)return
  const queue=contentQueue()
  if(!queue.length){renderNote(i,main.querySelector('.j-article,.prose')?'done':'none');return}
  renderNote(i,'external')
  if(!window.Translator)return
  try{
    const ok=await Translator.availability(options(i))
    if(version!==revision||ok==='unavailable')return
    if(ok!=='available'&&(!clicked||!navigator.userActivation?.isActive)){renderNote(i,'offer');return}
    renderNote(i,'working')
    const local=await Translator.create(options(i))
    if(version!==revision){local.destroy?.();return}
    engine=local
    for(const [node,text] of queue){
      if(version!==revision)return
      const result=(await local.translate(text)).trim()
      if(version!==revision)return
      if(!result)throw Error('Empty translation')
      translated.set(text,result)
      if(node.isConnected){
        applyText(node)
        const el=node.parentElement
        if(pendingProse.delete(el)){el.removeAttribute('lang');el.removeAttribute('dir')}
      }
    }
    renderNote(i,'done')
  }catch{
    if(version===revision)renderNote(i,'external')
  }
}
function readLanguage(){
  try{return Math.max(0,languages.findIndex(row=>row[0]===sessionStorage.getItem(storage)))}catch{return 0}
}
async function choose(i,clicked=false){
  const version=++revision
  if(inFlight)clearTimeout(inFlight)
  engine?.destroy?.()
  engine=null
  translated.clear()
  notice.remove()
  notice.hidden=true
  if(i){
    try{
      request??=fetch('/reading-copy.json?v=1').then(r=>{if(!r.ok)throw Error('Missing language file');return r.json()})
      lexicon=await request
    }catch{
      request=null
      if(version===revision){
        attachNote()
        notice.hidden=false
        notice.replaceChildren(googleLink(i))
      }
      return
    }
  }
  if(version!==revision)return
  for(const el of pendingProse){el.removeAttribute('lang');el.removeAttribute('dir')}
  pendingProse.clear()
  active=i
  try{if(i)sessionStorage.setItem(storage,languages[i][0]);else sessionStorage.removeItem(storage)}catch{}
  observer?.disconnect()
  setLabels()
  refresh(document.body)
  if(active){
    observer??=new MutationObserver(records=>{
      for(const r of records)for(const node of r.addedNodes)if(node.isConnected)refresh(node)
    })
    observer.observe(document.body,{childList:true,subtree:true})
    inFlight=setTimeout(()=>{if(version===revision)renderNote(i,'external')},15000)
    translatePage(i,version,clicked).finally(()=>{if(version===revision)clearTimeout(inFlight)})
  }
}
languages.forEach(([code,name],i)=>{
  const b=document.createElement('button')
  b.type='button'
  b.lang=code
  b.dir=i===7?'rtl':'ltr'
  b.textContent=name
  b.onclick=()=>{dialog.close();choose(i,true)}
  dialog.querySelector('.language-grid').append(b)
})
langButton.onclick=()=>{
  dialog.showModal()
  dialog.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})
}
menuLanguage.onclick=langButton.onclick
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return
  const rect=dialog.getBoundingClientRect()
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close()
})
setLabels()
const selected=readLanguage()
if(selected)choose(selected)
if(new URLSearchParams(location.search).get('language')==='choose')langButton.click()
window.addEventListener('pageshow',e=>{if(e.persisted&&active!==readLanguage())choose(readLanguage())})
