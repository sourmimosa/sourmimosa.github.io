const $=s=>document.querySelector(s), main=$('main'), menu=$('#menu'), nav=$('nav')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const permalink=c=>'#portfolio/'+encodeURIComponent(c)
const img=(id,alt='')=>`<img loading="lazy" decoding="async" src="${id.startsWith('@')?'posts/'+id.slice(1):'img/'+id}.webp" alt="${esc(alt)}">`
const external=(url,title)=>`<a class="link" href="${esc(url)}" target="_blank" rel="noopener">${esc(title)}</a>`
const guides=[
 ['Paris','Genta surrounded by chandeliers in a mirrored stairwell in Paris','A balcony at Le Royal Monceau, breakfast with a view of the Eiffel Tower and three dining rooms worth looking up from your plate for.'],
 ['London','Genta looking towards the Gherkin from a window seat in London','Start in Kensington, walk through Knightsbridge and head east to Westminster. These are the rooms and tables I filmed on the way.'],
 ['Bangkok','A bath above the park with a view of the Bangkok skyline','Start by the river at The Siam, step inside the Authors’ Lounge at Mandarin Oriental and finish the day above the city at Spire.'],
 ['Bali','Genta in a sun hat looking out from an infinity pool towards the sea in Bali','Sleep in a tent above the forest in Ubud, linger over lunch in the valley and finish by the water in Jimbaran.']
]
// Keep each story linked to its own property record, even when multiple venues share a building.
const stories=[
 ["demeure","Hotels","Paris","visits/paris-hotel-demeure-montaigne","Breakfast at La Demeure Montaigne","Hôtel Demeure Montaigne","","07"],
 ["train","Dining","Paris","train-2","Beneath the frescoes of Le Train Bleu","Le Train Bleu","Le_Train"],
 ["louvre","Hotels","Paris","visits/paris-grand-hotel-du-louvre","A corner suite at Grand Hôtel du Louvre","Grand Hôtel du Louvre","","louvre"],
 ["monceau","Hotels","Paris","visits/paris-raffles-le-royal-monceau-paris","A balcony at Le Royal Monceau","Raffles Le Royal Monceau Paris","","raffles-20"],
 ["clarence","Dining","Paris","visits/paris-le-clarence","A table at Le Clarence","Le Clarence","","lcroom-0"],
 ["plaza","Dining","Paris","visits/paris-la-grande-table-plaza-athenee","Lunch at Hôtel Plaza Athénée","La Grande Table - Plaza Athénée","Hotel_Plaza"],
 ["royal","Hotels","London","visits/london-hotel-cafe-royal","Inside Hotel Café Royal","Hotel Café Royal","","visits/london-hotel-cafe-royal-salon"],
 ["milestone","Hotels","London","visits/london-the-milestone-hotel","The Milestone in Kensington","The Milestone Hotel"],
 ["hyde","Hotels","London","visits/london-mandarin-oriental-hyde-park-london","A Knightsbridge landmark","Mandarin Oriental Hyde Park, London"],
 ["conrad","Hotels","London","visits/london-conrad-london-st-james","Inside the Conrad Suite","Conrad London St. James"],
 ["carlton","Hotels","London","visits/london-jumeirah-carlton-tower","Above Cadogan Gardens","Jumeirah Carlton Tower"],
 ["capella","Hotels","Bali","capella","Among the trees at Capella Ubud","Capella Ubud","","tent"],
 ["mandapa","Hotels","Bali","visits/bali-mandapa-a-ritz-carlton-reserve","A terrace at Mandapa","Mandapa, a Ritz-Carlton Reserve","","suite"],
 ["raffles","Hotels","Bali","bali","Last light at Raffles Bali","Raffles Bali"],
 ["siam","Hotels","Bangkok","visits/bangkok-the-siam","Inside The Siam","The Siam","","visits/siam-atrium"],
 ["oriental","Hotels","Bangkok","visits/bangkok-mandarin-oriental-bangkok","The Authors’ Lounge at Mandarin Oriental","Mandarin Oriental, Bangkok","","bangkok-wicker"],
 ["spire","Dining","Bangkok","visits/bangkok-spire-rooftop-bar-dusit-thani-bangkok","Cocktails above Bangkok at Spire","Spire Rooftop Bar - Dusit Thani Bangkok","","bangkok-dusit"],
 ["rissai","Hotels","Jiuzhaigou","valley","A window on Rissai Valley","Rissai Valley, a Ritz-Carlton Reserve","","terrace"],
 ["nikko","Hotels","Nikko","kimono","A slower morning in Nikko","The Ritz-Carlton, Nikko","","lake"],
 ["oxford","Hotels","Oxford","visits/oxford-old-bank-hotel","A weekend in Oxford","Old Bank Hotel"],
 ["edinburgh","Hotels","Edinburgh","visits/edinburgh-the-caledonian-edinburgh","The Caledonian at Christmas","The Caledonian Edinburgh"]
]
let data=[],editions=[],slide=0,filter='Paris'
const cities=()=>[...new Set(data.map(a=>a.city))].sort()
const cityURL=c=>guides.some(g=>g[0]===c)?'#'+c:permalink(c)
const editionCity=e=>e.title.split(' Part')[0]
const highlights=['Paris','London','Hong Kong','Bali','Shanghai Part II','Bangkok Part II']
const coverTitles=[...highlights,'Kansai']
const postImage=post=>'@'+post.url.split('/')[4]
const recapFor=city=>editions.find(e=>editionCity(e)===city&&e.recap)?.recap
function recapLink(city){
 const recap=recapFor(city)
 return recap?external(recap.url,'Watch the '+city+' recap'):''
}
function recapCard(city,recap){
 return `<a class="recap" href="${esc(recap.url)}" target="_blank" rel="noopener"><figure>${img(postImage(recap))}</figure><span class="tag">Instagram Reel &nbsp; / &nbsp; ${esc(city)}</span><h3>${esc(recap.title)}</h3></a>`
}
const editionURL=c=>'#elite/'+encodeURIComponent(c)
const guideLinks=city=>(regions().includes(city)?`<a class="link" href="${editionURL(city)}">The Elite Luxury Guide</a>`:'')+recapLink(city)
const card=([id,type,city,image,title])=>`<a href="#${id}"><figure>${img(image)}</figure><span class="tag">${type} &nbsp; / &nbsp; ${city}</span><h3>${title}</h3></a>`
const photoURL=city=>'img/covers/'+city.toLowerCase()+'.jpg'
function cover(){
 const [city,alt]=guides[slide], box=$('.hero')
 box.classList.toggle('long',city==='Bangkok'||city==='London')
 box.dataset.place=city
 box.innerHTML=`<picture><img fetchpriority="high" src="${photoURL(city)}" alt="${esc(alt)}"></picture><div class="tag">Destination Series</div>
 <h1 aria-live="polite">The <i>${city}</i> Edit</h1><a class="btn" href="#${city}">Explore ${city}</a>
 <div class="control">0${slide+1}<span style="--width:${(slide+1)*100/guides.length}%"></span>0${guides.length}
 <button aria-label="Previous destination"></button><button aria-label="Next destination"></button></div>`
 // Warm the next photograph only after the visible one has loaded.
 const photo=box.querySelector('img')
 const next=guides[(slide+1)%guides.length][0]
 photo.onload=()=>{
  if(!photo.isConnected || navigator.connection?.saveData)return
  const upcoming=new Image()
  upcoming.fetchPriority='low'
  upcoming.src=photoURL(next)
 }
 const change=n=>{slide=(slide+n+guides.length)%guides.length;filter=guides[slide][0];cover();drawPicks()}
 box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{change(i?1:-1);box.querySelectorAll('button')[i].focus({preventScroll:true})})
 let x,y
 box.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 box.ontouchend=e=>{let dx=x-e.changedTouches[0].clientX;if(Math.abs(dx)>Math.max(55,Math.abs(y-e.changedTouches[0].clientY)))change(Math.sign(dx))}
}
function drawPicks(){
 const area=$('#picks'),list=stories.filter(s=>s[2]===filter)
 const picks=filter==='Bangkok'?[
  list.find(story=>story[0]==='siam'),
  ['elite/Bangkok','Guide','Bangkok','@DeQyb53CPSj','The Elite Luxury Guide'],
  ['portfolio/Bangkok','Portfolio','Bangkok','visits/bangkok-spire-rooftop-bar-dusit-thani-bangkok','Hotels & dining in Bangkok']
 ]:list.slice(0,3)
 const recap=recapFor(filter)
 const cards=recap?[recapCard(filter,recap),...picks.slice(1).map(card)]:picks.map(card)
 area.innerHTML=`<div class="bar"><h2>In <i>${filter}</i></h2><a class="link" href="#${filter}">Explore the edit</a></div><div class="grid">${cards.join('')}</div>`

}
// High-resolution cover artwork and silent motion from Genta's original guide exports.
const guideMedia={"Bali":"bali","Bangkok Part I":"bangkok-part-i","Bangkok Part II":"bangkok-part-ii","Hong Kong":"hong-kong","Jakarta":"jakarta","Kansai":"kansai","London":"london","Macau":"macau","Shanghai Part I":"shanghai-part-i","Shanghai Part II":"shanghai-part-ii","Sichuan":"sichuan","Singapore":"singapore","Taipei":"taipei","Tokyo":"tokyo","Paris":"paris"}
const guidePoster=(e,thumb=false)=>{
 const slug=guideMedia[e.title]
 return slug?'/img/elite-hd/'+slug+(thumb?'-thumb':'')+'.webp'+(['london','taipei'].includes(slug)?'?v=cover2':''):null
}
function guideImage(e,thumb=false){
 const url=guidePoster(e,thumb),width=e.title==='Paris'?1080:1440
 if(!url)return img(postImage(e),e.title+' by Genta Mansyur')
 const sources=thumb?' srcset="'+url+' 720w, '+guidePoster(e)+' '+width+'w" sizes="auto, (max-width: 700px) 43vw, 29vw"':''
 return `<img loading="lazy" decoding="async" src="${url}"${sources} width="${thumb?720:width}" height="${thumb?900:width*1.25}" alt="${esc(e.title)}: The Elite Luxury Guide by Genta Mansyur">`
}
function guideVisual(e){
 const slug=guideMedia[e.title],poster=guidePoster(e)
 if(!slug)return guideImage(e)
 return `<div class="guide-visual" data-edition="${esc(e.title)}"><video class="guide-kv" src="img/elite-hd/${slug}.mp4" poster="${poster.slice(1)}" muted loop playsinline controls preload="none" width="864" height="1080" aria-label="${esc(e.title)}: original Elite Luxury Guide cover film"></video></div>`
}
const allGuideTitles=()=>[...new Set([...highlights,...editions.map(e=>e.title)])]
function covers(titles){
 return titles.map(title=>editions.find(i=>i.title===title)).filter(Boolean).map(e=>`<a class="issue" href="${e.title.endsWith(' Part I')?'/elite/'+routeSlug(editionCity(e))+'/?part=1':editionURL(editionCity(e))}"><figure>${guideImage(e,true)}</figure><h3>${esc(e.title)}</h3></a>`).join('')
}
function bindGuideMotion(root=document){
 const book=root.querySelector('.edition .book')
 if(book && !book.dataset.volumeSelected && new URLSearchParams(location.search).get('part')==='1'){
  const volume=book.querySelector('.guide-volume'),primary=book.querySelector(':scope > .guide-visual'),first=volume?.querySelector('.guide-visual')
  if(first && primary){
   book.insertBefore(first,primary)
   volume.appendChild(primary)
   const label=volume.querySelector('summary')
   if(label)label.textContent=label.textContent.replace(' Part I cover',' Part II cover')
   book.dataset.volumeSelected='1'
  }
 }
 // Match the introduction to the open cover, even when autoplay is disabled.
 const volume=book?.querySelector('.guide-volume')
 if(volume && !volume.dataset.introBound){
  const intros=book.closest('.edition').querySelectorAll('.edition-intro')
  const syncIntro=()=>{
   const title=(volume.open?volume:book).querySelector(':scope > .guide-visual')?.dataset.edition
   if(title)for(const intro of intros)intro.hidden=intro.dataset.edition!==title
  }
  volume.dataset.introBound='1'
  volume.addEventListener('toggle',syncIntro)
  syncIntro()
 }
 if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return
 for(const video of root.querySelectorAll('video.guide-kv:not([data-motion-bound])')){
  video.dataset.motionBound='1'
  let wasVisible=false,resume=true
  const observer=new IntersectionObserver(entries=>{
   const entry=entries[entries.length-1],visible=entry.isIntersecting&&entry.intersectionRatio>=.35
   if(visible===wasVisible)return
   wasVisible=visible
   if(visible){if(resume){video.muted=true;video.play().catch(()=>{})}}
   else{resume=!video.paused;video.pause()}
  },{threshold:[.35]})
  observer.observe(video)
 }
}
// The 2026 films. Keep playback on the original Reel, with no third-party embeds.
const yearFilms=[
 {title:'The Hotel Edit',caption:'MICHELIN Keys',post:'DhX3e6KyoGu',list:'hotels',link:'Hotels in the film'},
 {title:'The Dining Edit',caption:'MICHELIN Stars',post:'DhX2YeUyv-e',list:'dining',link:'Restaurants in the film'},
 {title:'2026 in Motion',caption:'Behind Sourmimosa',post:'DhX23oXSqdy',link:'Behind Sourmimosa'}
]
const filmURL=f=>'https://www.instagram.com/sourmimosa/reel/'+f.post+'/'
const filmRoute=f=>f.list?'#films/2026-'+f.list:'#about'
function filmShelf(){
 return `<section id="films" class="films" aria-labelledby="film-title">
  <div class="bar"><h2 id="film-title">The Year <i>in Film</i></h2>
   <div class="film-edition">2026 Edition
    <div class="film-step">
     <button type="button" aria-label="Previous film" aria-controls="film-grid" disabled></button>
     <span aria-live="polite" aria-atomic="true">01 / 03</span>
     <button type="button" aria-label="Next film" aria-controls="film-grid"></button>
    </div>
   </div>
  </div>
  <div class="grid" id="film-grid">${yearFilms.map((f,i)=>`<article class="${i===0?'current-film':''}" aria-label="${f.title}">
   <a class="film-poster" href="${filmURL(f)}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${f.title} on Instagram">
    <figure><img src="posts/${f.post}.webp" alt="${f.title}, ${f.caption}" loading="lazy" decoding="async" width="960" height="1707">
     <span class="film-action"><span class="film-play" aria-hidden="true"><svg width="12" height="14" viewBox="0 0 12 14"><path fill="currentColor" d="M1 1L11 7L1 13Z"/></svg></span>Watch film</span>
    </figure>
   </a>
   <a class="film-link" href="${filmRoute(f)}">${f.link}<svg aria-hidden="true" width="21" height="16" viewBox="0 0 21 16"><path stroke="currentColor" fill="none" d="M1 8H20L13 1 M20 8L13 15"/></svg></a>
  </article>`).join('')}</div>
 </section>`
}
function filmControls(){
 const strip=$('#film-grid'),counter=$('.film-step span')
 const [prev,next]=$('.film-step').querySelectorAll('button')
 const slides=[...strip.children]
 let active=0
 function update(){
  const gap=slides[1].offsetLeft-slides[0].offsetLeft
  const index=Math.round(strip.scrollLeft/gap)
  if(!slides[index]||index===active)return
  active=index
  slides.forEach((slide,i)=>slide.classList.toggle('current-film',i===active))
  counter.textContent='0'+(active+1)+' / 0'+slides.length
  prev.disabled=active===0
  next.disabled=active===slides.length-1
 }
 function go(step){
  const target=slides[active+step]
  if(target)strip.scrollTo({left:target.offsetLeft-slides[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 prev.onclick=()=>go(-1)
 next.onclick=()=>go(1)
 strip.addEventListener('scroll',update,{passive:true})
}
// Film credits stay tied to the published cut, even as the full archive grows.
async function filmPlaces(f){
 const hotel=f.list==='hotels',noun=hotel?'hotel':'restaurant',kind=hotel?'Key':'Star'
 const state=saved[f.post]??={q:'',city:'',level:''}
 const here=location.hash
 main.innerHTML=`<section class="film-places">
  <a class="tag link" href="#films">The Year in Film &nbsp; / &nbsp; 2026</a>
  <h1>The <i>${hotel?'Hotel':'Dining'} Edit</i></h1>
  <div class="row"><span class="film-count" role="status">Opening the list…</span>
   ${external(filmURL(f),'Watch on Instagram')}<a class="link" href="#${hotel?'Hotels':'Dining'}">${hotel?'Hotel':'Dining'} archive</a>
  </div>
  <div class="film-directory"></div>
 </section>`
 const directory=$('.film-directory'),count=$('.film-count')
 let items
 try{
  const response=await fetch('/film-places-2026.json')
  if(!response.ok)throw Error('List unavailable')
  const keys=(await response.json())[f.list]
  if(location.hash!==here||!directory.isConnected)return
  items=keys.map(key=>byStory.get(key)).filter(Boolean)
  if(!items.length)throw Error('No entries')
 }catch(error){
  count.textContent='This list couldn’t load.'
  directory.innerHTML='<button class="btn">Try again</button>'
  directory.querySelector('button').onclick=()=>filmPlaces(f)
  return
 }
 const destinations=[...new Set(items.map(a=>a.city))].sort()
 const total=items.reduce((sum,a)=>sum+distinctionCount(a),0)
 count.textContent=total+' MICHELIN '+kind+'s across '+destinations.length+(hotel?' destinations':' cities')
 directory.innerHTML=`<div class="search">
  <input type="search" aria-label="Search in ${f.title}" placeholder="Search by name or place">
  <select aria-label="Destination"><option value="">All destinations</option>${destinations.map(c=>`<option>${esc(c)}</option>`).join('')}</select>
  <select aria-label="MICHELIN distinction"><option value="">All ${kind}s</option>${[3,2,1].map(n=>`<option value="${n}">${n} ${kind}${n===1?'':'s'}</option>`).join('')}${hotel?'':'<option value="green">Green Star</option>'}</select>
 </div>
 <div class="film-results"><span role="status"></span><button class="link" type="button" hidden>Clear filters</button></div>
 <div id="results"></div>`
 const q=directory.querySelector('input'),[place,level]=directory.querySelectorAll('select')
 const status=$('.film-results span'),clear=$('.film-results button'),results=$('#results')
 q.value=state.q;place.value=state.city;level.value=state.level
 const fold=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 function draw(){
  Object.assign(state,{q:q.value,city:place.value,level:level.value})
  if(current)history.replaceState({filters:saved},'')
  const query=fold(q.value.trim())
  const rows=items.filter(a=>(!place.value||a.city===place.value)&&
    (!level.value||(level.value==='green'?a.greenStar:distinctionCount(a)===Number(level.value)))&&
    fold([displayName(a),a.name,a.brand,a.city].join(' ')).includes(query))
  clear.hidden=!(query||place.value||level.value)
  status.textContent=rows.length?rows.length+' '+noun+(rows.length===1?'':'s')+' in the film':'No matches'
  results.innerHTML=rows.map(a=>listing(a,'film')).join('')
 }
 clear.onclick=()=>{q.value=place.value=level.value='';draw();q.focus()}
 q.oninput=place.onchange=level.onchange=draw
 draw()
}

function home(){
 main.innerHTML=`<div class="hero"></div><section id="picks"></section>
 <section class="shelf"><div class="bar"><h2>The <i>Elite Luxury</i> Guide</h2><a class="link" href="#elite">All ${editions.length} editions</a></div><div class="grid">${covers(highlights.slice(0,3))}</div></section>
 ${filmShelf()}
 <section class="split dark">${img('18_Bar_lifestyle','Genta in Paris')}<div><div class="tag">Behind Sourmimosa</div><h2>Genta Mansyur</h2><p>I’m an Indonesian travel creator based in London. My camera takes me inside hotels and restaurants around the world, from the first glimpse of a suite to the last course at dinner.</p><div class="row"><a class="link" href="#about">More about me</a><a class="link" href="#work">Work with Genta</a></div></div></section>`
 cover();drawPicks();filmControls()
}
const areas={Kansai:['Kyoto','Osaka','Nara'],Sichuan:['Chengdu','Jiuzhaigou']}
const regions=()=>[...new Set(editions.map(editionCity))]
const storyFor=r=>stories.find(s=>s[5]===r.name&&s[2]===r.city)
function linksFor(a){
 let counts={},out=[]
 for(let l of a.links){
  const type=l.includes('/reel')?'Reel':l.includes('/stories')?'Story highlight':'Instagram post'
  const label=a.linkLabels?.[l]
  if(label){out.push(external(l,label));continue}
  const n=counts[type]=(counts[type]||0)+1
  out.push(external(l,type+(n>1?' '+n:'')))
 }
 if(a.maps)out.push(external(a.maps,a.mapsReview?'Read my Google Maps review':'Google Maps'))
 return out.join('')
}
// Keys belong to hotels and Stars to restaurants. A Green Star is a separate award.
function distinctionCount(entry){
 const count=entry.category==='Hotels'?entry.keys:entry.category==='Dining'?entry.stars:0
 return [1,2,3].includes(count)?count:0
}
function distinction(entry,story=false){
 const count=distinctionCount(entry)
 if(!count)return ''
 const kind=entry.category==='Hotels'?'Key':'Star'
 const label=count+' MICHELIN '+kind+(count>1?'s':'')
 const icon=`<svg aria-hidden="true" focusable="false" width="16" height="17"><use href="#michelin-${kind.toLowerCase()}"></use></svg>`
 const marks=`<span class="distinction-marks" ${story?'aria-hidden="true"':`role="img" aria-label="${label}" title="${label}"`}>${icon.repeat(count)}</span>`
 return story?`<div class="story-distinction">${marks}<span>${label}</span></div>`:marks
}
function listing(a,context){
 const url=storyURL(a),marks=distinction(a)
 const inFilm=context==='film'
 const green=inFilm&&a.greenStar?'<span class="green-star">Green Star</span>':''
 const name=esc(displayName(a).trim())
 const label=marks?name.replace(/\S+$/,last=>`<span class="venue-tail">${last}&nbsp;${marks}</span>`):name
 return `<details><summary><span class="venue-name">${label}</span><span class="venue-meta">${esc(a.city)}${inFilm?green:" · "+esc(a.category)}</span></summary>${url?`<a class="link" data-story="${esc(displayName(a))}" href="${url}">Read the story</a>`:''}${linksFor(a)}</details>`
}
const explore=(c)=>`<a class="link" href="${permalink(c)}">All places in ${esc(c)}</a>`
function elite(city){
 const issue=editions.filter(i=>editionCity(i)===city)
 if(!issue.length){
  main.innerHTML=`<section class="intro"><div class="tag">By Genta Mansyur</div>
  <h1>The <i>Elite Luxury</i> Guide</h1><p>My shortlists for where to stay, eat and spend a day, collected in ${editions.length} editions across ${regions().length} destinations.</p>
  <div class="edition-index">${regions().map(c=>`<a href="${editionURL(c)}">${c}</a>`).join('')}</div>
  <div class="grid issues">${covers(allGuideTitles())}</div></section>`
  return
 }
 const locations=areas[city]||[city],local=data.filter(a=>locations.includes(a.city))
 const cover=issue.find(i=>coverTitles.includes(i.title))
 const photo=cover?postImage(cover):city==='Sichuan'?'valley':'guide-'+city
 const featured=city==='London'?['Hotel Café Royal','Mandarin Oriental Hyde Park, London','Alex Dilling - Hotel Café Royal','The Berkeley'].map(n=>local.find(a=>a.name===n)).filter(Boolean):locations.flatMap(place=>['Hotels','Dining'].flatMap(type=>local.filter(r=>r.city===place&&r.category===type).slice(0,locations.length>1?1:2)))
 const primary=issue.find(i=>i.title.endsWith('Part II'))||issue[0]
 const original=guidePoster(primary)
 const alternate=issue.filter(i=>i!==primary&&guideMedia[i.title])
 const intros=[primary,...alternate].map(i=>i.intro?`<p class="edition-intro" data-edition="${esc(i.title)}"${i===primary?'':' hidden'}>${esc(i.intro)}</p>`:'').join('')
 const artwork=original?guideVisual(primary)+alternate.map(i=>`<details class="guide-volume"><summary>View ${esc(i.title)} cover</summary>${guideVisual(i)}</details>`).join(''):img(photo,city+' by Genta Mansyur')
 main.innerHTML=`<section class="edition"><div class="book">${artwork}</div><div>
 <a href="#elite" class="tag link">The Elite Luxury Guide</a><h1>${city}</h1>
 ${intros}
 <div class="row">${issue.map(i=>external(i.url,issue.length>1?i.title+' on Instagram':'Read the guide on Instagram')).join('')}${recapLink(city)}</div>
 <aside><h3>More from my portfolio</h3>${featured.map(listing).join('')}</aside>
 <aside class="row">${locations.map(explore).join('')}${recapFor(city)?`<a class="link" href="${cityURL(city)}">The ${esc(city)} Edit</a>`:''}</aside>
 </div></section><section class="shelf"><div class="bar"><h2>Other editions</h2><a class="link" href="#elite">All guides</a></div><div class="grid">${covers(highlights.filter(i=>!i.startsWith(city)).slice(0,3))}</div></section>`
}
function destinations(){
 main.innerHTML=`<section class="intro"><h1>Destinations</h1><p>Choose a destination for its hotels, restaurants and experiences.</p>
 <div class="grid four">${guides.map(([c])=>card([c,'Destination',c,({Paris:'breakfast',London:'london',Bali:'capella',Bangkok:'bangkok-window'})[c],'The '+c+' Edit'])).join('')}</div>
 <aside><h2>All destinations</h2><div class="cities">${cities().map(c=>`<a href="${cityURL(c)}">${esc(c)}</a>`).join('')}</div></aside></section>`
}
function guide([city,,lead]){
 const places=data.filter(a=>a.city===city)
 main.innerHTML=`<section class="intro"><a class="tag link" href="#destinations">Destinations</a><h1>The <i>${city}</i> Edit</h1><p>${lead}</p>
 <div class="row guide-nav">${guideLinks(city)}${['Hotels','Dining','Experiences'].filter(type=>places.some(a=>a.category===type)).map(type=>`<a href="#${type}/${city}" class="link">${type} in ${city}</a>`).join('')}</div>
 <div class="grid">${stories.filter(a=>a[2]===city).map(card).join('')}</div>
 <aside><h2>Explore ${city}</h2>${places.filter(a=>!storyFor(a)).slice(0,5).map(listing).join('')}<a class="btn" href="${permalink(city)}">All ${places.length} places</a></aside></section>`
}
// Preserve the portfolio names as stable keys, including legacy spellings.
const displayName=({name})=>name
 .replace('Jade Dragon - Morpheus City of Dreams','Jade Dragon - City of Dreams')
 .replace('Shezhen','Shenzhen').replace('West Holywood','West Hollywood')
 .replace('Aloft Balli','Aloft Bali').replace('David Tautain','David Toutain')
 .replace('Ho Lee Fuk','Ho Lee Fook').replace('Victor Long','Victor Liong')
 .replace('by SingleThreads','by SingleThread').replace('Seryu Kyot Kiyomizu','Seiryu Kyoto Kiyomizu')
 .replace('Paradise Dysnasty','Paradise Dynasty').replace('KOKO Steakbouse','KoKo Steakhouse')
 .replace('RItz-Carlton','Ritz-Carlton').replace('Sami - Sami','Sami Sami')
 .replace('Sofitel Saigon Opera','Sofitel Saigon Plaza').replace('Kowloon, Shangri-La Hong Kong','Kowloon Shangri-La, Hong Kong')
 .replace('Hoshinoya Tokyo - Hoshinoya Tokyo','Dining at HOSHINOYA Tokyo')
 .replace("Uncle Ming's Whiskey","Uncle Ming’s Whisky")
const storyKey=entry=>entry.city==='Hong Kong'&&entry.name==='TATE'?'hong-kong-tate-dining-room':(entry.city+'-'+(entry.city==='Beijing'?entry.name.replace('Four Seasons Hotel Beijing','Four Seasons Beijing'):entry.name)).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
const byStory=new Map(), books=new Map()
const storyURL=entry=>{
 const key=storyKey(entry),feature=storyFor(entry)
 return feature?'#'+feature[0]:byStory.get(key)===entry?'#story/'+key:''
}
const pairs=[
 ['Mandarin Oriental Hyde Park, London','Dinner by Heston Blumenthal - MO Hyde Park, London'],
 ['Raffles at Galaxy Macau','Teppanyaki Shou - Raffles Macau','Raffles Lounge - Raffles Macau','Long Bar - Raffles Macau','Sushi Kissho - Raffles at Galaxy Macau'],
 ['Shisui','Suiyō - Shisui, A Luxury Collection Hotel, Nara'],
 ['The Apurva Kempinski','Koral - Apurva Kempinski Bali','Izakaya by Oku - Apurva Kempinski Bali'],
 ['The Ritz-Carlton, Half Moon Bay','Navio - The Ritz Carlton, Half Moon Bay','Ritz-Carlton Club - The Ritz-Carlton, Half Moon Bay'],
 ['Sofitel Saigon Plaza','Le 17 Bistro - Sofitel Saigon Opera'],
 ['Raffles Shenzhen','Yun Jing - Raffles Shezhen','Long Bar - Raffles Shezhen'],
 ['Hotel Café Royal','Alex Dilling - Hotel Café Royal'],
 ['Island Shangri-La, Hong Kong','Petrus - Island Shangri-La, Hong Kong','Summer Palace Island Shangri-La, Hong Kong'],
 ['Plaza Athénée','La Grande Table - Plaza Athénée'],
 ['Raffles Le Royal Monceau Paris','Il Carpaccio - Raffles Le Royal Monceau Paris'],
 ['Pavillon de la Reine','Anne - Le Pavillon de la Reine'],
 ['Old Bank Hotel','Old Parsonage Hotel - 36 St Giles'],
 ['The Caledonian Edinburgh','The Balmoral']
]
function companions(entry){
 const choices=new Set(pairs.find(group=>group.includes(entry.name)))
 return data.filter(other=>other!==entry&&other.city===entry.city&&(
  choices.has(other.name)||
  (entry.category==='Dining'&&other.category==='Hotels'&&displayName(entry).endsWith(' - '+displayName(other)))||
  (other.category==='Dining'&&entry.category==='Hotels'&&displayName(other).endsWith(' - '+displayName(entry)))
 )).filter(storyURL).slice(0,4)
}
function readBook(category){
 if(!books.has(category)){
  const request=fetch('/stories-'+category.toLowerCase()+'.json?v=beijing-name').then(r=>{
   if(!r.ok)throw Error('Story collection unavailable')
   return r.json()
  }).catch(err=>{books.delete(category);throw err})
  books.set(category,request)
 }
 return books.get(category)
}
// The static renderer supplies only checked local media. Existing feature films keep their players.
const storyPhotos = new Map()
const storyVideos = new Map()
function storyImage(key, name) {
 const meta=storyPhotos.get(key)
 if(!meta)return ''
 const [width,height,alt,asset=key,caption]=meta
 const image=`<img src="img/visits/${asset}.webp" width="${width}" height="${height}" fetchpriority="high" decoding="async" alt="${esc(alt||name)}">`
 return caption?`<figure style="margin:0">${image}<figcaption style="margin:12px auto 0;padding:0 10px 12px;max-width:48ch;font-size:14px;line-height:1.45;text-align:center;opacity:.78">${esc(caption)}</figcaption></figure>`:image
}
function storyVideo(key, name){
 const meta=storyVideos.get(key)
 if(!meta)return ''
 const [width,height,alt,hasPoster]=meta
 const poster=hasPoster?` poster="img/visits/${key}.webp"`:''
 return `<video src="img/visits/${key}.mp4"${poster} width="${width}" height="${height}" controls muted playsinline preload="${hasPoster?'none':'auto'}" aria-label="${esc(alt||name)}"></video>`
}
async function story(entry,feature){
 const {city,name,category:type}=entry
 const [id,,,image,title=displayName(entry),,film,second]=feature||[]
 const key=storyKey(entry),here=location.hash
 const original=storyImage(key,name)||storyVideo(key,name)
 const photo=original?`<div class="plate">${original}</div>`:image?`<div class="plate">${film?`<video src="${film}.mp4" poster="img/${image}.webp" controls muted playsinline preload="none" aria-label="${esc(name)} short film"></video>`:img(image,name)}</div>`:''
 const related=stories.filter(s=>s[2]===city&&s[0]!==id)
 const companionsHere=companions(entry)
 const more=related.filter(s=>!companionsHere.some(e=>e.name===s[5])).slice(0,3)
 // Feature headlines that name the neighbourhood, city or host hotel need the venue as a subtitle.
 const subtitle=['hyde','nikko','plaza'].includes(id)?displayName(entry).split(' - ')[0]:''
 const [venue,property]=type==='Dining'&&!feature?title.split(' - '):[title,subtitle]
 const heading=esc(venue)+(property?` <i class="property">${esc(property)}</i>`:'')
 const intro=`<div class="tag"><a class="link" href="#${type}">${type}</a> &nbsp; / &nbsp; <a class="link" href="${cityURL(city)}">${esc(city)}</a></div><h1>${heading}</h1>${distinction(entry,true)}`
 main.innerHTML=`<section class="journal"><div role="status">Opening the story…</div></section>`
 try{
  const articles=await readBook(type)
  if(location.hash!==here)return
  const copy=articles[key]
  if(!Array.isArray(copy)||!copy.length)throw Error('Missing story')
  main.innerHTML=`<section class="${photo?'split story':'journal'}">${photo}<article>
  ${intro}<div class="prose">${copy.map(p=>`<p>${esc(p)}</p>`).join('')}</div>
  <div class="row story-links">${linksFor(entry)}</div>
  ${companionsHere.length?`<aside class="also"><div class="tag">Read next</div>${companionsHere.map(other=>`<a class="link" href="${storyURL(other)}">${esc(displayName(other))}</a>`).join('')}</aside>`:''}
  <aside class="row"><a class="btn" href="${permalink(city)}">All places in ${esc(city)}</a>${regions().includes(city)?`<a class="link" href="${editionURL(city)}">${esc(city)} guide</a>`:''}</aside></article></section>
  ${second?`<section class="split dark detail"><h2>${esc(name)}</h2>${img(second,name+' detail')}</section>`:''}
  ${more.length?`<section><div class="bar"><h2>More in ${esc(city)}</h2></div><div class="grid">${more.map(card).join('')}</div></section>`:''}`
 }catch(error){
  if(location.hash!==here)return
  main.innerHTML=`<section class="journal">${intro}<p role="alert">This story couldn’t load. Please try again.</p><button class="btn" id="retry">Try again</button><div class="row">${linksFor(entry)}</div></section>`
  $('#retry').onclick=()=>{books.delete(type);story(entry,feature)}
 }
}
// Match each brand to a single published piece of work.
const partners=[
 ['mandarin-oriental','Mandarin Oriental','Mandarin Oriental, Bangkok','DeFMszxoRi1'],
 ['raffles','Raffles','Raffles Le Royal Monceau Paris','DhGn1XRyYmo'],
 ['four-seasons','Four Seasons','Four Seasons Bangkok','DTz3fF4gYs-'],
 ['capella','Capella','Capella at Galaxy Macau','DYCY3cgpxgX'],
 ['odette','Odette','Odette','DLLKgCezd91'],
 ['potong','POTONG','POTONG','DAT1VF-h8YR'],
 ['la-baie','La Baie','La Baie - The Ritz-Carlton Osaka','DHL-WsOSZKY'],
 ['maison-dunand','Maison Dunand','Maison Dunand','DAd8WPVyL-l']
]
function pastPartners(){
 const marks=partners.map(([file,brand,name,id])=>{
  const entry=data.find(r=>r.name===name)
  const url=entry?.links.find(l=>l.endsWith('/'+id+'/'))
  if(!url)return ''
  return `<a class="partner" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(brand)} in ${esc(entry.city)} on Instagram"><img loading="lazy" src="partners/${file}.webp" alt="${esc(brand)}"><span>${esc(entry.city)} <span aria-hidden="true">↗</span></span></a>`
 }).join('')
 return `<section class="partners" aria-labelledby="partner-heading"><div class="bar"><h2 id="partner-heading">Selected past <i>partners</i></h2><a href="#portfolio" class="link">Full portfolio</a></div><div class="marks">${marks}</div></section>`
}
function about(){
 const moments=[
  ['mandapa','toast','Ubud, Bali','A toast as the light fades over the Ayung Valley','Sundown on the terrace at Mandapa'],
  ['demeure','breakfast','Paris, France','Genta at breakfast with the Eiffel Tower in the distance','The morning I stayed in my bathrobe'],
  ['rissai','valley','Jiuzhaigou, China','Genta looking out over the mountains of Sichuan','First light at Rissai Valley']
 ]
 main.innerHTML=`<section class="about-profile" aria-labelledby="about-name">
  <div class="about-heading"><div class="tag">Behind Sourmimosa</div><h1 id="about-name">Genta <i>Mansyur</i></h1></div>
  <img class="about-portrait" src="img/18_Bar_lifestyle.webp" width="1100" height="1375" fetchpriority="high" alt="Genta Mansyur seated in a leather armchair in Paris">
  <div class="about-copy">
   <p class="about-lead">I’m the friend who sends you a <span>three-day</span> itinerary when all you asked for was a dinner recommendation.</p>
   <p>I’m from West Java, Indonesia, and now live in London, where I work in social media strategy. I’m also the photographer, filmmaker and writer behind Sourmimosa, my journal of luxury hotels and fine dining.</p>
   <p>I can fit a hotel stay into a minute of film. Deciding which room I’d book again, which table I’d ask for and where I’d take you for a nightcap takes a little longer. That’s where <a class="link" href="#elite"><i>The Elite Luxury Guide</i></a> comes in.</p>
   <p>Off camera, I’m into weight training and melodic techno. My cat takes up a surprising amount of my camera roll.</p>
   <div class="row about-actions"><a class="btn" href="#work">Work with Genta</a>${external('https://www.instagram.com/sourmimosa/','@sourmimosa')}</div>
  </div>
 </section>
 <section class="shelf about-journal" aria-labelledby="about-journal-title">
  <div class="bar"><h2 id="about-journal-title">From my <i>camera roll</i></h2><a class="link" href="#portfolio">Full portfolio</a></div>
  <div class="grid">${moments.map(([id,photo,place,alt,title])=>`<a href="#${id}"><figure>${img(photo,alt)}</figure><span class="tag">${place}</span><h3>${title}</h3></a>`).join('')}</div>
 </section>`
}
function partnerships(){
 main.innerHTML=`<section class="split">${img('london','Mandarin Oriental Hyde Park, London')}
 <div><div class="tag">Partnerships</div><h1>Work with <i>Genta</i></h1>
 <p>I create short films and photography for hotels, restaurants and destinations. Commission a stay, a dining story or a destination series, or license existing footage for your own channels.</p><p>For a proposal, include your location, dates, intended channels and budget.</p>
 <a class="btn" href="mailto:genta@sourmimosa.com?subject=Sourmimosa%20partnership&amp;body=Brand%20and%20location%3A%0ADates%3A%0ADeliverables%3A%0AUsage%20and%20channels%3A%0ABudget%3A">Start an enquiry</a> <a class="link" href="mailto:genta@sourmimosa.com?subject=Media%20kit%20request">Request media kit</a><p>genta@sourmimosa.com</p></div></section>
 ${pastPartners()}
 <section class="dark"><h2>Selected work</h2><p>Instagram results from the August 2026 portfolio.</p><div class="grid">${[['The Siam','siam','14.5M','43.2K'],['Mandapa, a Ritz-Carlton Reserve','mandapa','8.4M','39.1K']].map(([n,i,v,s])=>`<div>${img(i,n)}<p>${n}</p><h3>${v} views · ${s} saves</h3><p>${external(data.find(a=>a.name===n).links[0],'Explore on Instagram')}</p></div>`).join('')}<div><h3>Explore the portfolio</h3><p>Browse by destination, property or restaurant.</p><a class="link" href="#portfolio">Full archive</a></div></div></section>`
}
const saved=Object.create(null)
// Filter before pairing so every city and search has its own complete sequence.
function archiveOrder(rows){
 const tiers=[null,[],[],[]],other=[]
 for(const entry of rows){
  const count=distinctionCount(entry)
  if(count)tiers[count].push(entry)
  else other.push(entry)
 }
 const result=[]
 const priority=entry=>entry.portfolioOrder??Number.MAX_SAFE_INTEGER
 for(const level of [3,2,1]){
  const tier=tiers[level].sort((a,b)=>priority(a)-priority(b))
  const hotels=tier.filter(entry=>entry.category==='Hotels')
  const dining=tier.filter(entry=>entry.category==='Dining')
  for(let i=0;i<Math.max(hotels.length,dining.length);i++){
   if(hotels[i])result.push(hotels[i])
   if(dining[i])result.push(dining[i])
  }
 }
 return result.concat(other)
}
function archive(route,city){
 const types=['Hotels','Dining','Experiences']
 const state=saved[route+city]??={q:'',place:city,type:types.includes(route)?route:'',limit:25}
 const options=items=>items.map(c=>`<option>${esc(c)}</option>`).join('')
 main.innerHTML=`<section><div class="tag">Sourmimosa archive</div><h1>${types.includes(route)?route:'Portfolio'}</h1><div class="row guide-nav" id="shortcut"></div><div class="search"><input type="search" aria-label="Search portfolio" placeholder="Search by name or place"><select aria-label="Destination"><option value="">All destinations</option>${options(cities())}</select><select aria-label="Category"><option value="">All categories</option>${options(types)}</select></div><div id="count" aria-live="polite"></div><div id="results"></div><button class="btn" id="more">Show more</button></section>`
 let q=$('input'),place=$('select'),type=$('select+select'),more=$('#more')
 q.value=state.q;place.value=state.place;type.value=state.type;$('main h1').textContent=city&&state.place===city?(state.type?state.type+' in '+city:city):(state.type||'Portfolio')
 const fold=str=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 function draw(){
 $('#shortcut').innerHTML=place.value&&guides.some(g=>g[0]===place.value)?`<a class="link" href="#${place.value}">The ${place.value} Edit</a>`:''
 $('#shortcut').innerHTML+=guideLinks(place.value)
 if(route==='portfolio'&&!place.value)$('#shortcut').innerHTML+='<a class="link" href="#Experiences">Experiences</a>'
 const matches=data.filter(a=>(!place.value||a.city===place.value)&&(!type.value||a.category===type.value)&&fold([a.name,displayName(a),a.brand,a.city,...Object.values(a.linkLabels||{})].join(' ')).includes(fold(q.value.trim())))
 const rows=archiveOrder(matches)
 $('#count').textContent=rows.length+' '+(rows.length===1?'entry':'entries')
 $('#results').innerHTML=rows.slice(0,city&&place.value===city?rows.length:state.limit).map(listing).join('')||'<p>No matches. Try another name or destination.</p><button class="link" id="reset">Clear filters</button>'
 if(current)history.replaceState({filters:saved},'')
 more.hidden=(city&&place.value===city)||rows.length<=state.limit
 if($('#reset'))$('#reset').onclick=()=>{q.value=place.value='';type.value=types.includes(route)?route:'';$('main h1').textContent=type.value||'Portfolio';update()}
 }
 function update(){history.replaceState({filter:true},'');Object.assign(state,{q:q.value,type:type.value,place:place.value,limit:25});draw()}
 q.oninput=place.onchange=update
 type.onchange=()=>{update();$('main h1').textContent=type.value||'Portfolio'}
 more.onclick=()=>{state.limit+=25;draw()};draw()
}
function toggle(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'Close':'Menu'}
$('#symbol-credits').onclick=()=>$('#symbol-info').showModal()
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
document.addEventListener('click',e=>{if(e.target!==menu)toggle(false)})

// Keep the original GitHub Pages links usable after the www migration.
const legacyRoutes=new Map([['#story/paris-hotel-du-louvre','#louvre'],['#/portfolio','#portfolio'],['#/contact','#work'],['#/work-with-genta','#work']])
// Use only resolved routes and published content, never raw URL fragments or search input.
function measurePage(route,city,guide,entry){
 if(!window.siteMetrics)return
 const view=window.siteMetrics.view
 if(entry)return view('/story/'+storyKey(entry),displayName(entry)+' | '+entry.city,entry.category)
 if(guide)return view('/destinations/'+encodeURIComponent(guide[0]),'The '+guide[0]+' Edit','Destinations')
 const pages={portfolio:'Portfolio',Hotels:'Hotels',Dining:'Dining',Experiences:'Experiences',
  elite:'The Elite Luxury Guide',about:'About',work:'Work with Genta',destinations:'Destinations'}
 if(!Object.hasOwn(pages,route))return view('/','Sourmimosa','Home')
 const place=['elite','portfolio','Dining','Experiences','Hotels'].includes(route)?city:''
 const group=route==='work'?'Partnerships':route==='elite'&&place?'Guide':pages[route]
 view('/'+route+(place?'/'+encodeURIComponent(place):''),pages[route]+(place?' | '+place:''),group)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]'),metrics=window.siteMetrics
 if(!a||!metrics||e.defaultPrevented)return
 if(a.dataset.story)return metrics.event('read_story',a.dataset.story)
 if(a.protocol==='mailto:')return metrics.event('email_click',a.classList.contains('btn')?'Partnership enquiry':a.search?'Media kit':'Contact')
 if(a.hostname!=='www.instagram.com'&&a.hostname!=='instagram.com')return
 const film=yearFilms.find(f=>filmURL(f)===a.href)
 if(film)return metrics.event('instagram_reel_click',film.title+' | 2026')
 const guide=editions.find(item=>item.url===a.href)
 if(guide)return metrics.event('elite_guide_click',guide.title)
 if(a.pathname.startsWith('/reel/')){
  const entry=data.find(item=>item.links.includes(a.href))
  const recap=editions.find(item=>item.recap?.url===a.href)
  metrics.event('instagram_reel_click',entry?displayName(entry):recap?.recap.title||'Instagram Reel')
 }
})
function render(){
 const legacy=legacyRoutes.get(location.hash.split('?')[0].replace(/\/+$/,'').toLowerCase())
 if(legacy)history.replaceState(history.state,'',legacy)
 let [route,slug='']=location.hash.slice(1).split('/')
 const film=yearFilms.find(f=>f.list&&filmRoute(f)===location.hash)
 let city=[...cities(),...regions()].find(c=>encodeURIComponent(c)===slug)||''
 toggle(false)
 if(['Hotels','Dining','Experiences','portfolio'].includes(route)&&!history.state?.filter)delete saved[route+city];let g=guides.find(a=>a[0]===route),s=stories.find(a=>a[0]===route)
 const entry=s?data.find(e=>storyFor(e)===s):route==='story'?byStory.get(slug):null
 document.body.className=''
 document.title=(film?.title||(route==='films'?'The Year in Film':null)||g?.[0]||s?.[4]||(entry&&displayName(entry))||({work:'Partnerships',about:'About',elite:(city?city+' | ':'')+'The Elite Luxury Guide',portfolio:'Portfolio',Hotels:'Hotels',Dining:'Dining',destinations:'Destinations'})[route]||'Sourmimosa')+' | Genta Mansyur'
 for(let a of nav.querySelectorAll('a')){if(a.hash==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 if(film)filmPlaces(film)
 else if(g)guide(g)
 else if(entry)story(entry,s)
 else if(route==='destinations')destinations()
 else if(route==='elite')elite(city)
 else if(['Hotels','Dining','Experiences','portfolio'].includes(route))archive(route,city)
 else if(route==='about')about()
 else if(route==='work')partnerships()
 else{document.body.className='home';home()}
 bindGuideMotion(main)
 if(route==='films'&&!film)$('#films').scrollIntoView()
 else window.scrollTo(0,0)
 if(film)window.siteMetrics?.view('/films/2026-'+film.list,film.title+' | 2026','Films')
 else measurePage(route,city,g,entry)
}
// Paths are generated at build time. Keep shared fragments from previous editions working.
const current=document.body.dataset.route
const routeSlug=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
function publicPath(hash){
 const value=hash.split('?')[0].replace(/\/+$/,'')
 const key=(legacyRoutes.get(value.toLowerCase())||value).slice(1)
 if(!key||key==='home')return '/'
 if(key==='films')return '/#films'
 if(/^films\/2026-(hotels|dining)$/.test(key))return '/'+key+'/'
 if(/^story\/[a-z0-9-]+$/.test(key))return '/'+key+'/'
 const special=stories.find(s=>s[0]===key)
 if(special)return '/story/'+storyKey({name:special[5],city:special[2]})+'/'
 if(guides.some(g=>g[0]===key))return '/destinations/'+routeSlug(key)+'/'
 const [page,encoded]=key.split('/')
 if(!['Hotels','Dining','Experiences','portfolio','elite','about','work','destinations'].includes(page))return ''
 const dir='/'+page.toLowerCase()+'/'
 if(!encoded)return dir
 let c
 try{c=decodeURIComponent(encoded)}catch{return ''}
 if(!routeSlug(c))return ''
 if(['Hotels','Dining','Experiences'].includes(page)&&!guides.some(g=>g[0]===c))return '/portfolio/'+routeSlug(c)+'/?category='+page
 return dir+routeSlug(c)+'/'
}
function upgradeLinks(node){
 if(!current)return
 for(const a of node.querySelectorAll('a[href^="#"]')){
 const target=publicPath(a.hash)
 if(target)a.setAttribute('href',target)
 }
}
function oldLink(){
 if(!location.hash||location.hash==='#films')return false
 const target=publicPath(location.hash)
 if(!target)return false
 const dest=new URL(target,location.origin)
 for(const [k,v] of new URLSearchParams(location.search))if(!dest.searchParams.has(k))dest.searchParams.set(k,v)
 if(dest.pathname===location.pathname&&dest.search===location.search){history.replaceState(history.state,'',dest);return false}
 location.replace(dest.href);return true
}
async function startSite(){
 if(current){
 if(oldLink())return
 window.addEventListener('hashchange',oldLink)
 window.siteMetrics?.view(location.pathname,document.title,document.body.dataset.group)
 if(!/^(portfolio|Hotels|Dining|Experiences|films|home)(\/|$)/.test(current))return
 const observer=new MutationObserver(records=>{if(records.some(r=>r.addedNodes.length))upgradeLinks(main)})
 observer.observe(main,{childList:true,subtree:true})
 }
 const [rows,issues]=await Promise.all(['portfolio','editions'].map(id=>fetch('/'+id+'.json'+(id==='editions'?'?v=elite-intros1':'?v=paris-reviews-1')).then(r=>r.json())))
 data=[...stories.filter(s=>!rows.some(r=>r.name===s[5]&&r.city===s[2])).map(s=>({name:s[5],city:s[2],category:s[1],local:s[0],links:[]})),...rows]
 for(const entry of data)if(entry.category==='Hotels'||entry.category==='Dining')byStory.set(storyKey(entry),entry)
 editions=issues
 if(!current){window.onhashchange=render;render();return}
 if(current==='home'){
 cover();drawPicks();filmControls()
 if(location.hash==='#films')$('#films').scrollIntoView()
 }else{
 Object.assign(saved,history.state?.filters||{})
 if(current.startsWith('films/'))await filmPlaces(yearFilms.find(f=>filmRoute(f)==='#'+current))
 else{
 const [route,slug='']=current.split('/'),city=decodeURIComponent(slug)
 const category=new URLSearchParams(location.search).get('category')
 if(route==='portfolio'&&['Hotels','Dining','Experiences'].includes(category))saved[route+city]??={q:'',type:category,place:city,limit:25}
 archive(route,city)
 }
 }
 upgradeLinks(main)
}
bindGuideMotion()
startSite().catch(e=>{console.error(e);if(!main.children.length)main.textContent='The archive could not load. Please refresh the page.'})

// Optional reading languages. Load only on a published route, never in the static renderer.
if (current && !document.getElementById('reading-language') && !location.hostname.endsWith('.translate.goog')) {
  import('/reading-languages.js?v=2').catch(() => {
    // The English archive must remain usable even when a secondary asset is unavailable.
    console.warn('The language menu is temporarily unavailable.')
  })
}

// Trip.com room offers. Existing editorial links remain available if loading fails.
if (/^\/(?:journal|elite|story)\/[a-z0-9-]+\/$/.test(location.pathname)
    && location.hostname === 'www.sourmimosa.com' && location.protocol === 'https:') {
  const rates = import('/room-offers-20261231.js').catch(() => {
    console.warn('Room offers could not be loaded.')
  })
  if (location.pathname.startsWith('/story/') && document.querySelector('main article .story-links')) {
    Promise.all([rates, import('/hotel-stories-b-20261231.js?v=dining-six-20261231')])
      .then(([, layout]) => layout.showHotelLinks())
      .catch(() => console.warn('The original hotel links are available.'))
  }
  if (location.pathname.startsWith('/journal/') && document.querySelector('main article.j-article .j-body')) {
    Promise.all([rates, import('/journal-links-20261231.js?v=dining-six-20261231')])
      .then(([, journal]) => journal.layoutJournal())
      .catch(() => console.warn('The original Journal links are available.'))
  }
}
