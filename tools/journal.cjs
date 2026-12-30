/* Compile the Journal from article data. No reader-side fetch is needed. */
const fs=require('node:fs'), assert=require('node:assert/strict')
module.exports=({read,write,out,url,rows,escape})=>{
 const posts=JSON.parse(read('tools/journal.json')),home=read(out+'/index.html')
 const names=new Map(rows.map(([,key,name])=>[key,name]))
 const path=p=>'/journal/'+p.slug+'/'
 const e=escape, index='/journal/', titles=new Set(), urls=new Set(), pages=[]
 for(const p of posts){
   assert(/^[a-z0-9-]+$/.test(p.slug)&&!urls.has(p.slug)&&!titles.has(p.title))
   urls.add(p.slug); titles.add(p.title)
   assert(p.description.length<=165&&p.date&&p.sections.length&&p.intro.length)
   assert(/^\/(img|posts)\/[\w./-]+$/.test(p.image)&&!p.image.includes('..')&&fs.statSync('.'+p.image).size>0)
   for(const s of p.sections){
     if(s.clip)assert(s.photo&&s.photo.image!==p.image&&/^\/(img|posts)\/[\w./-]+\.mp4$/.test(s.clip)&&!s.clip.includes('..')&&fs.statSync('.'+s.clip).size>0,'Invalid section video')
     for(const k of s.keys) assert(names.has(k),k)
     for(const c of s.coverage||[]) assert(c.title&&new URL(c.url).protocol==='https:'&&new URL(c.url).hostname==='www.instagram.com')
     for(const m of [s.photo,...(s.extraPhotos||[])].filter(Boolean)){assert(/^\/(img|posts)\/[\w./-]+$/.test(m.image)&&!m.image.includes('..')&&fs.statSync('.'+m.image).size>0&&m.alt&&m.width>0&&m.height>0)}
   }
   for(const film of p.films||[]){
     if(film.photo)assert(film.photo.alt&&film.photo.width>0&&film.photo.height>0&&/^\/img\/[\w./-]+$/.test(film.photo.image)&&!film.photo.image.includes('..')&&fs.statSync('.'+film.photo.image).size>0)
     assert(names.has(film.key)&&film.title&&/^https:\/\/www\.instagram\.com\/reels?\/[\w-]+\/$/.test(film.url))
   }
   for(const s of p.sources) assert(new URL(s.url).protocol==='https:')
 }
 const label=p=>'<span class="tag j-kicker">'+e(p.city)+' &nbsp; / &nbsp; '+e(p.category)+'</span>'
 const image=(p,first=false)=>'<figure><img src="'+e(p.image)+'" alt="'+e(p.alt)+'" width="'+p.width+'" height="'+p.height+'" decoding="async" '+(first?'fetchpriority="high"':'loading="lazy"')+'>'+(p.credit?'<figcaption class="tag" style="display:block;margin-top:.6em">'+e(p.credit)+'</figcaption>':'')+'</figure>'
 const video=(m,src)=>'<figure><video controls playsinline muted preload="none" width="'+m.width+'" height="'+m.height+'" poster="'+e(m.image)+'" aria-label="'+e(m.alt)+'" style="display:block;width:100%;height:auto;max-height:85vh;object-fit:contain"><source src="'+e(src)+'" type="video/mp4"><a href="'+e(src)+'">Watch the video</a></video></figure>'
 const tile=(p,tag='h2')=>'<a class="j-card" href="'+path(p)+'">'+image(p)+label(p)+'<'+tag+'>'+e(p.title)+'</'+tag+'></a>'
 // The Journal lead and initial index follow the handpicked editorial order.
 const latest=[...posts]
 const shelf=posts.slice(0,3)
 const grid='<section class="j-shelf" aria-labelledby="journal-home"><div class="bar"><h2 id="journal-home">The <i>Journal</i></h2><a class="link" href="/journal/">All articles</a></div><div class="j-grid">'+shelf.map(p=>tile(p,'h3')).join('')+'</div></section>'
 assert(home.includes('<section id="films"'))
 write('index.html',home.replace('<section id="films"',()=>grid+'<section id="films"'))
 const dom=(p,body)=>{
   const entry=!!p, route=entry?path(p):index,canonical=url+route, cover=p||latest[0]
   const name=entry?p.title:'The Journal', title=entry?name+' | Sourmimosa Journal':'The Journal | Hotels, dining and travel by Sourmimosa'
   const desc=entry?p.description:'City guides, hotel comparisons and dining itineraries from Genta Mansyur’s travels, with original photography and links to the places behind each story.'
   const schema={'@context':'https://schema.org','@type':entry?'Article':'CollectionPage',name,url:canonical,description:desc,inLanguage:'en-GB',image:url+cover.image,publisher:{'@type':'Organization',name:'Sourmimosa',url:url+'/'}}
   if(entry)Object.assign(schema,{headline:name,author:{'@type':'Person',name:'Genta Mansyur',url:url+'/about/'},mainEntityOfPage:canonical,articleSection:p.category,datePublished:p.date,...(p.dateModified?{dateModified:p.dateModified}:{}),isPartOf:{'@type':'CollectionPage',name:'The Journal',url:url+index}})
   else schema.mainEntity={'@type':'ItemList',itemListElement:latest.map((it,i)=>({'@type':'ListItem',name:it.title,url:url+path(it),position:i+1}))}
   let html=home.replace(/<title>.*?<\/title>/,()=>'<title>'+e(title)+'</title>').replace(/<main id="main">[\s\S]*?<\/main>/,()=>'<main id="main">'+body+'</main>').replace(/<body [^>]+>/,'<body data-route="'+route.slice(1,-1)+'" data-group="Journal">').replace('<a href="/journal/">Journal</a>','<a aria-current="page" href="/journal/">Journal</a>').replace(/<link rel="canonical" href="[^"]+">/,'<link rel="canonical" href="'+canonical+'">').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,()=>'<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>')
   for(const [field,value] of Object.entries({'description':desc,'og:url':canonical,'og:type':entry?'article':'website','og:title':title,'og:description':desc,'og:image':url+cover.image,'og:image:alt':cover.alt})){
     const token='"'+field+'" content="'; assert(html.includes(token),field)
     html=html.replace(new RegExp('("'+field+'" content=")[^"]*'),(_,s)=>s+e(value))
   }
   if(!entry)html=html.replace('</head>','<link rel="stylesheet" href="/journal-index.css?v=2"><script defer src="/journal-index.js?v=4"></script></head>')
   assert(html.split('<h1').length===2&&html.includes('href="'+canonical+'"'))
   write(route.slice(1)+'index.html',html);pages.push(route)
 }
 const categories=[...new Set(latest.map(p=>p.category))].sort((a,b)=>a.localeCompare(b,'en'))
 const usedImages=new Set()
 const cards=latest.map((p,i)=>{
   // Avoid repeated covers using only photographs from that same article.
   const alternatives=p.sections.flatMap(s=>[s.photo,...(s.extraPhotos||[])]).filter(Boolean)
   const photo=usedImages.has(p.image)
     ? alternatives.find(m=>!usedImages.has(m.image)&&m.width>=560&&m.height>=700)||p
     : p
   usedImages.add(photo.image)
   // Keep in-house photo credits on the article, outside compact index thumbnails.
   const thumbnail=photo.credit?.endsWith(' · Sourmimosa')?{...photo,credit:null}:photo
   const places=new Set(p.sections.flatMap(s=>s.keys.map(k=>names.get(k))))
   for(const film of p.films||[])places.add(names.get(film.key))
   const terms=[p.title,p.city,p.category,...places,...p.sections.map(s=>s.heading),...(p.routes||[]).map(r=>r.line+' '+r.stages.map(s=>s[0]).join(' '))].join(' ')
   const details=i===0?'<p>'+e(p.description)+'</p><span class="link">Read the story</span>':''
   return '<a href="'+path(p)+'" class="'+(i===0?'j-lead':'j-card')+'" data-tag="'+e(p.category)+'" data-date="'+e(p.date)+'" data-search="'+e(terms)+'">'+
     image(thumbnail,i===0)+'<div>'+label(p)+'<h2>'+e(p.title)+'</h2>'+details+'</div></a>'
 })
 const options=categories.map(t=>'<option value="'+e(t)+'">'+e(t)+'</option>').join('')
 dom(null,`<section class="j-index">
   <div class="j-mast"><h1>The <i>Journal</i></h1><p>Hotels, tables and weekends worth planning a trip around.</p></div>
   <div class="j-find" role="search" hidden>
     <label class="j-query"><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="7.5"/><path d="M15.5 15.5 22 22"/></svg>
       <input type="search" id="journal-query" aria-label="Search articles or places" placeholder="Search articles or places" autocomplete="off" maxlength="140">
     </label>
     <select id="journal-tag" aria-label="Filter by tag"><option value="">All tags</option>${options}</select>
     <select id="journal-sort" aria-label="Sort articles"><option value="editorial">Editor’s picks</option><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="title">Title A to Z</option><option value="group">Group by tag</option></select>
   </div>
   <div class="j-edition">${cards[0]}<div class="j-grid">${cards.slice(1,4).join('')}</div></div>
   <div class="j-list-head"${cards.length<5?' hidden':''}>
     <h2>More articles</h2>
     <div role="status" aria-live="polite" aria-atomic="true"></div>
     <button type="button" class="link" id="journal-reset" hidden>Clear filters</button>
   </div>
   <div class="j-list">${cards.slice(4).join('')}</div>
 </section>`)
 const paras=t=>t.map(x=>'<p>'+e(x)+'</p>').join('')
 const link=k=>'<a href="/story/'+k+'/">'+e(names.get(k))+'</a>'
 for(const [i,post] of posts.entries()){
   const p=post
   const usedPhotos=new Set([p.image])
   const uniquePhoto=m=>{if(!m||usedPhotos.has(m.image))return false;usedPhotos.add(m.image);return true}
   const date=new Date(p.date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
   const intro='<div class="j-top"><div><a href="/journal/" class="tag j-back">The Journal</a>'+label(p)+'<h1>'+e(p.title)+'</h1><p class="j-deck">'+e(p.description)+'</p><div class="j-by">By <a href="/about/">Genta Mansyur</a> &nbsp; / &nbsp; <time datetime="'+p.date+'">'+date+'</time></div></div>'+image(p,true)+'</div>'
   const itineraries=p.routes||[]
   const travel=itineraries.length?'<div role="navigation" aria-label="Choose your itinerary" style="margin:2em 0;padding:1.4em 0;border-block:1px solid var(--rule)"><span class="tag">How long do you have?</span><div style="display:flex;flex-wrap:wrap;gap:8px 24px;margin-top:10px">'+itineraries.map(t=>'<a href="#days-'+t.days+'">'+t.days+' days</a>').join('')+'<a href="#stays">Where to stay</a></div></div>'+
     itineraries.map(t=>{
       assert(Number.isInteger(t.days)&&t.stages.reduce((n,[city,d])=>n+d,0)===t.days-1)
       const nights=t.stages.map(([city,d])=>e(city)+' ('+d+')').join(' · ')
       return '<h2 style="scroll-margin-top:120px" id="days-'+t.days+'">'+t.days+' days<br><i>'+e(t.line)+'</i></h2><div style="border-left:1px solid #988363;padding-left:1.15em;margin:1.6em 0 2em"><span class="tag">'+(t.days-1)+' nights</span><div style="margin-top:5px">'+nights+'</div></div>'+t.paragraphs.map(text=>'<p>'+e(text).replace(/^(Days? [0-9]+(?: to [0-9]+)?\.) /,'<strong>$1</strong> ')+'</p>').join('')+'<p><a class="tag" href="#stays">Where to stay</a></p>'
     }).join('')+'<h2 id="stays" style="scroll-margin-top:120px;border-top:1px solid var(--rule);padding-top:1em"><i>Where to stay</i></h2>':''
   const sectionId=i=>'stop-'+(i+1)
   const contents=p.contentsLabel?'<details style="border-top:1px solid var(--rule);margin-top:2em"><summary style="justify-content:space-between;font-size:25px">'+e(p.contentsLabel)+'</summary><div style="columns:16em 2;column-gap:24px;font-size:16px;line-height:1.45;margin-top:12px">'+p.sections.map((s,i)=>'<a href="#'+sectionId(i)+'" style="display:block;break-inside:avoid;padding:8px 0;margin:0">'+e(s.heading)+'</a>').join('')+'</div></details>':''
   const body=paras(p.intro)+travel+contents+p.sections.map((s,i)=>(contents?'<h2 id="'+sectionId(i)+'" style="scroll-margin-top:32px">':'<h2>')+e(s.heading)+'</h2>'+paras(s.paragraphs)+[s.photo,...(s.extraPhotos||[])].filter(uniquePhoto).map(m=>'<div class="j-section-photo" style="margin:1.5em 0">'+(s.clip&&m===s.photo?video(m,s.clip):image(m))+'</div>').join('')+(s.coverage||[]).map(c=>'<p class="j-coverage"><a target="_blank" rel="noopener noreferrer" href="'+e(c.url)+'">'+e(c.title)+'</a></p>').join('')+(s.keys.length?'<div class="j-places"><span class="tag">In the archive</span>'+s.keys.map(link).join('')+'</div>':'')).join('')+'<p class="j-end">'+e(p.closing)+'</p>'
   const films=p.films?.length?'<aside aria-label="On film"><h2>On film</h2>'+p.films.map(f=>(uniquePhoto(f.photo)?'<div class="j-section-photo" style="margin:1.5em 0">'+image(f.photo)+'</div>':'')+'<p class="j-coverage"><a target="_blank" rel="noopener noreferrer" href="'+e(f.url)+'">Watch on Instagram · '+e(f.title)+'</a></p><div class="j-places"><span class="tag">In the archive</span>'+link(f.key)+'</div>').join('')+'</aside>':''
   const refs='<aside class="j-notes"><p>This guide draws on the Sourmimosa archive, which includes hosted stays and meals.</p><details><summary>Sources and booking information</summary><ul>'+p.sources.map(s=>'<li><a rel="noopener" href="'+e(s.url)+'">'+e(s.title)+'</a></li>').join('')+'</ul></details></aside>'
   const next=[...posts.slice(i+1),...posts.slice(0,i)].sort((a,b)=>Number(b.city===p.city)-Number(a.city===p.city)).slice(0,2)
   const foot='<aside class="j-next"><div class="bar"><h2>Read <i>next</i></h2><a class="link" href="/journal/">All articles</a></div><div>'+next.map(n=>'<a href="'+path(n)+'">'+label(n)+'<h3>'+e(n.title)+'</h3></a>').join('')+'</div></aside>'
   dom(p,'<article class="j-article">'+intro+'<div class="j-body">'+body+films+refs+'</div></article>'+foot)
 }
 // Retain existing inbound links to the short river feature after merging it.
 const legacy='/journal/bangkok-riverside-mandarin-oriental-capella-four-seasons/'
 const combined='/journal/bangkok-river-weekend-itinerary/'
 assert(pages.includes(combined)&&!pages.includes(legacy))
 write(legacy.slice(1)+'index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><link rel="canonical" href="'+url+combined+'"><meta http-equiv="refresh" content="0;url='+combined+'"><title>A Weekend on Bangkok’s Chao Phraya | Sourmimosa</title></head><body><p><a href="'+combined+'">Read the full Chao Phraya weekend itinerary</a></p></body></html>')
 // Keep existing links to the former four-hotel feature working.
 const oldLobbies='/journal/four-hotel-lobbies-paris-tokyo-london-bangkok/', lobbies='/journal/extraordinary-hotel-lobbies-around-the-world/'
 assert(pages.includes(lobbies)&&!pages.includes(oldLobbies))
 write(oldLobbies.slice(1)+'index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><link rel="canonical" href="'+url+lobbies+'"><meta http-equiv="refresh" content="0;url='+lobbies+'"><title>Hotel Lobbies | Sourmimosa</title></head><body><p><a href="'+lobbies+'">Read the full hotel lobby feature</a></p></body></html>')
 return pages
}

