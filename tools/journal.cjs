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
     for(const k of s.keys) assert(names.has(k),k)
     for(const m of [s.photo,...(s.extraPhotos||[])].filter(Boolean)){assert(/^\/(img|posts)\/[\w./-]+$/.test(m.image)&&!m.image.includes('..')&&fs.statSync('.'+m.image).size>0&&m.alt&&m.width>0&&m.height>0)}
   }
   for(const s of p.sources) assert(new URL(s.url).protocol==='https:')
 }
 const label=p=>'<span class="tag j-kicker">'+e(p.city)+' &nbsp; / &nbsp; '+e(p.category)+'</span>'
 const image=(p,first=false)=>'<figure><img src="'+e(p.image)+'" alt="'+e(p.alt)+'" width="'+p.width+'" height="'+p.height+'" decoding="async" '+(first?'fetchpriority="high"':'loading="lazy"')+'></figure>'
 const tile=(p,tag='h2')=>'<a class="j-card" href="'+path(p)+'">'+image(p)+label(p)+'<'+tag+'>'+e(p.title)+'</'+tag+'></a>'
 const shelf=posts.slice(0,3)
 const grid='<section class="j-shelf" aria-labelledby="journal-home"><div class="bar"><h2 id="journal-home">The <i>Journal</i></h2><a class="link" href="/journal/">All articles</a></div><div class="j-grid">'+shelf.map(p=>tile(p,'h3')).join('')+'</div></section>'
 assert(home.includes('<section id="films"'))
 write('index.html',home.replace('<section id="films"',()=>grid+'<section id="films"'))
 const dom=(p,body)=>{
   const entry=!!p, route=entry?path(p):index,canonical=url+route, cover=p||posts[0]
   const name=entry?p.title:'The Journal', title=entry?name+' | Sourmimosa Journal':'The Journal | Hotels, dining and travel by Sourmimosa'
   const desc=entry?p.description:'City guides, hotel comparisons and dining itineraries from Genta Mansyur’s travels, with original photography and links to the places behind each story.'
   const schema={'@context':'https://schema.org','@type':entry?'Article':'CollectionPage',name,url:canonical,description:desc,inLanguage:'en-GB',image:url+cover.image,publisher:{'@type':'Organization',name:'Sourmimosa',url:url+'/'}}
   if(entry)Object.assign(schema,{headline:name,author:{'@type':'Person',name:'Genta Mansyur',url:url+'/about/'},mainEntityOfPage:canonical,articleSection:p.category,datePublished:p.date,isPartOf:{'@type':'CollectionPage',name:'The Journal',url:url+index}})
   else schema.mainEntity={'@type':'ItemList',itemListElement:posts.map((it,i)=>({'@type':'ListItem',name:it.title,url:url+path(it),position:i+1}))}
   let html=home.replace(/<title>.*?<\/title>/,()=>'<title>'+e(title)+'</title>').replace(/<main id="main">[\s\S]*?<\/main>/,()=>'<main id="main">'+body+'</main>').replace(/<body [^>]+>/,'<body data-route="'+route.slice(1,-1)+'" data-group="Journal">').replace('<a href="/journal/">Journal</a>','<a aria-current="page" href="/journal/">Journal</a>').replace(/<link rel="canonical" href="[^"]+">/,'<link rel="canonical" href="'+canonical+'">').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,()=>'<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>')
   for(const [field,value] of Object.entries({'description':desc,'og:url':canonical,'og:type':entry?'article':'website','og:title':title,'og:description':desc,'og:image':url+cover.image,'og:image:alt':cover.alt})){
     const token='"'+field+'" content="'; assert(html.includes(token),field)
     html=html.replace(new RegExp('("'+field+'" content=")[^"]*'),(_,s)=>s+e(value))
   }
   assert(html.split('<h1').length===2&&html.includes('href="'+canonical+'"'))
   write(route.slice(1)+'index.html',html);pages.push(route)
 }
 const p=posts[0]
 dom(null,'<section class="j-index"><div class="j-mast"><h1>The <i>Journal</i></h1><p>Hotels, tables and weekends worth planning a trip around.</p></div><a href="'+path(p)+'" class="j-lead">'+image(p,true)+'<div>'+label(p)+'<h2>'+e(p.title)+'</h2><p>'+e(p.description)+'</p><span class="link">Read the comparison</span></div></a><div class="j-grid">'+posts.slice(1).map(p=>tile(p)).join('')+'</div></section>')
 const paras=t=>t.map(x=>'<p>'+e(x)+'</p>').join('')
 const link=k=>'<a href="/story/'+k+'/">'+e(names.get(k))+'</a>'
 for(const [i,post] of posts.entries()){
   const p=post
   const date=new Date(p.date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
   const intro='<div class="j-top"><div><a href="/journal/" class="tag j-back">The Journal</a>'+label(p)+'<h1>'+e(p.title)+'</h1><p class="j-deck">'+e(p.description)+'</p><div class="j-by">By <a href="/about/">Genta Mansyur</a> &nbsp; / &nbsp; <time datetime="'+p.date+'">'+date+'</time></div></div>'+image(p,true)+'</div>'
   const body=paras(p.intro)+p.sections.map(s=>'<h2>'+e(s.heading)+'</h2>'+paras(s.paragraphs)+[s.photo,...(s.extraPhotos||[])].filter(Boolean).map(m=>'<div class="j-section-photo" style="margin:1.5em 0">'+image(m)+'</div>').join('')+'<div class="j-places"><span class="tag">In the archive</span>'+s.keys.map(link).join('')+'</div>').join('')+'<p class="j-end">'+e(p.closing)+'</p>'
   const refs='<aside class="j-notes"><p>This guide draws on the Sourmimosa archive, which includes hosted stays and meals.</p><details><summary>Sources and booking information</summary><ul>'+p.sources.map(s=>'<li><a rel="noopener" href="'+e(s.url)+'">'+e(s.title)+'</a></li>').join('')+'</ul></details></aside>'
   const next=[...posts.slice(i+1),...posts.slice(0,i)].sort((a,b)=>Number(b.city===p.city)-Number(a.city===p.city)).slice(0,2)
   const foot='<aside class="j-next"><div class="bar"><h2>Read <i>next</i></h2><a class="link" href="/journal/">All articles</a></div><div>'+next.map(n=>'<a href="'+path(n)+'">'+label(n)+'<h3>'+e(n.title)+'</h3></a>').join('')+'</div></aside>'
   dom(p,'<article class="j-article">'+intro+'<div class="j-body">'+body+refs+'</div></article>'+foot)
 }
 return pages
}

