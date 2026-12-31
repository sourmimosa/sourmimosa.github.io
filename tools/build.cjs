/* Run node tools/build.cjs at the site root with Playwright and Chromium installed. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const url='https://www.sourmimosa.com',read=p=>fs.readFileSync(p,'utf8')
const out=process.env.OUTPUT||'.'
function write(p,s){p=path.join(out,p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const layout=read('tools/layout.txt')
const slug=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
async function build(){
 const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-dev-shm-usage']}:{});try{
 const p=await browser.newPage()
 await p.route('**/*',async r=>{
 const file=decodeURIComponent(new URL(r.request().url()).pathname.slice(1))
 if(!file)return r.fulfill({contentType:'text/html',body:layout})
 if(['app.js','stories-dining.json','stories-hotels.json','portfolio.json','editions.json','film-places-2026.json'].includes(file))return r.fulfill({path:file})
 return r.abort()
 })
 await p.goto(url+'/');await p.waitForSelector('.hero',{state:'attached',timeout:6000})
 const media=JSON.parse(read('tools/story-images.json'))
 const films=JSON.parse(read('tools/story-videos.json'))
 for(const [key,[w,h,,asset=key]] of Object.entries(media)){
  assert(/^[a-z0-9-]+$/.test(key)&&w>0&&h>0,'Invalid story image '+key)
  assert(asset===key||media[asset]&&media[asset].length===3&&w===media[asset][0]&&h===media[asset][1],'Invalid source '+key)
  assert(fs.statSync('img/visits/'+asset+'.webp').size>0,'Missing original '+key)
 }
 for(const [key,[w,h,alt,hasPoster]] of Object.entries(films)){
  assert(/^[a-z0-9-]+$/.test(key)&&w>0&&h>0&&alt&&!media[key],'Invalid or conflicting story film '+key)
  if(hasPoster)assert(fs.statSync('img/visits/'+key+'.webp').size>0,'Missing film poster '+key)
  assert(fs.statSync('img/visits/'+key+'.mp4').size>0,'Missing original film '+key)
 }
 await p.evaluate(({images,videos})=>{for(const [key,meta] of Object.entries(images))storyPhotos.set(key,meta);for(const [key,meta] of Object.entries(videos))storyVideos.set(key,meta)},{images:media,videos:films})
 const {rows,places,books,edits}=await p.evaluate(()=>({rows:[...byStory].map(([key,a])=>[storyURL(a).slice(1),key,displayName(a),a.city,a.category]),places:cities(),books:regions(),edits:guides}))
 const routes={},pages=[]
 function def(route,pathname,title,info,group,kind='WebPage'){
 if(routes[route]||pages.some(p=>p.pathname===pathname))throw Error('Route collision '+route)
 routes[route]=pathname;pages.push({route,pathname,title,info,group,kind})}
 def('home','/','Sourmimosa by Genta Mansyur | Luxury Hotels & Dining','Explore luxury hotels, restaurant stories and The Elite Luxury Guide through the photographs and films of Genta Mansyur.','Home','WebSite')
 for(const [route,t,d] of [['portfolio','Portfolio','Search the full archive of hotels, restaurants and experiences by name, destination or category.'],['Hotels','Luxury hotels and resorts','Explore suites, city hotels and resorts by destination, with MICHELIN Keys, original Reels and stay notes.'],['Dining','Restaurants and dining','Explore restaurants, bars and MICHELIN-starred dining by destination, with stories and films from Genta Mansyur.'],['Experiences','Travel experiences','Browse travel experiences by destination in Genta Mansyur’s archive.'],['destinations','Destinations','Explore destination guides, hotel stays and dining by city with Genta Mansyur.'],['elite','The Elite Luxury Guide','Browse city editions of The Elite Luxury Guide, with Genta Mansyur’s hotel and restaurant selections.'],['work','Work with Genta Mansyur','Explore partnerships, original photography and film commissions for hotels, restaurants and destinations.'],['about','About Genta Mansyur','Meet the Indonesian photographer, filmmaker and travel creator behind Sourmimosa, based in London.']])
 def(route,'/'+route.toLowerCase()+'/',t,d,route==='work'?'Partnerships':route,route==='about'?'ProfilePage':route==='work'?'WebPage':'CollectionPage')
 for(const [c,,lead] of edits){
 def(c,'/destinations/'+slug(c)+'/','The '+c+' Edit',lead,'Destinations','CollectionPage')
 for(const k of ['Hotels','Dining','Experiences'])if(await p.evaluate(([c,k])=>data.some(a=>a.city===c&&a.category===k),[c,k])) def(k+'/'+c,'/'+k.toLowerCase()+'/'+slug(c)+'/',k+' in '+c,'Browse the '+c+' '+k.toLowerCase()+' selection by Genta Mansyur, with original social coverage and selected stories.',k,'CollectionPage')
 }
 for(const c of places)def('portfolio/'+encodeURIComponent(c),'/portfolio/'+slug(c)+'/',c+' travel portfolio','Explore Genta Mansyur’s '+c+' portfolio with links to original coverage and travel notes.','Portfolio','CollectionPage')
 for(const c of books)def('elite/'+encodeURIComponent(c),'/elite/'+slug(c)+'/',c+' | The Elite Luxury Guide','Genta Mansyur’s '+c+' selections in The Elite Luxury Guide. Explore the featured addresses and open the original edition.','Guide','CollectionPage')
 for(const [k,t] of [['hotels','The Hotel Edit'],['dining','The Dining Edit']])def('films/2026-'+k,'/films/2026-'+k+'/',t+' 2026','Explore all the '+(k==='hotels'?'MICHELIN Key hotels':'MICHELIN-starred restaurants')+' in Genta Mansyur’s 2026 film.','Films','CollectionPage')
 for(const [route,key,name,city,cat] of rows){
 def(route,'/story/'+key+'/',name+' | '+city,null,cat,'Article')
 routes['story/'+key]=routes[route]
 }
 routes.films='/#films'
 const withoutMedia=[]
 const seen=new Set(),links=new Set(),files=new Set(),titles=new Set(),desc=new Set()
 const fix=s=>s.replace(/(<a\b[^>]*? href=")#([^"]+)"/g,(_,a,r)=>{
  if(!routes[r])throw Error('Bad href '+r)
  links.add(routes[r]);return a+routes[r]+'"'
 }).replace(/(src|poster|href)="((?:img|partners|posts)\/[^"]+|[^"/]+\.(?:woff|mp4)|(?:style.css|site-metrics.js|app.js)\?[^"]+)"/g,(_,a,x)=>{files.add(x.split('?')[0]);return a+'="/'+x+'"'})
 for(let offset=0;offset<pages.length;offset+=45){
 const block=pages.slice(offset,offset+45)
 const content=await p.evaluate(async block=>{
 const result=[]
 for(const {route,kind} of block){
 const [r,part]=route.split('/'),c=decodeURIComponent(part||'')
 main.innerHTML=''
 if(kind==='Article'){
 const a=r==='story'?byStory.get(part):data.find(x=>storyFor(x)?.[0]===r)
 await story(a,storyFor(a))
 if(!main.querySelector('.prose'))throw Error(route)
 }else if(r==='films')await filmPlaces(yearFilms.find(x=>filmRoute(x)==='#'+route))
 else if(r==='home')home()
 else if(r==='destinations')destinations()
 else if(r==='elite')elite(c)
 else if(r==='about')about()
 else if(r==='work')partnerships()
 else if(guides.some(x=>x[0]===r))guide(guides.find(x=>x[0]===r))
 else{
 archive(r,c)
 if(c){while(!$('#more').hidden)$('#more').click()
 $('main h1').textContent=(r==='portfolio'?c:r+' in '+c)
 }
 }
 if(main.querySelectorAll('h1').length!==1||main.querySelector('[role="alert"]'))throw Error('Invalid '+route)
 result.push({body:main.innerHTML,video:kind==='Article'?main.querySelector('.story video')?.getAttribute('src'):null,first:main.querySelector('.prose p')?.textContent,photo:kind==='Article'?(main.querySelector('.story .plate img')?.getAttribute('src')||main.querySelector('.story video')?.getAttribute('poster')):main.querySelector('.guide-kv')?.getAttribute('poster')||main.querySelector('img')?.getAttribute('src')?.replace(/^\//,'').replace(/-thumb\.webp$/,'.webp'),alt:kind==='Article'?(main.querySelector('.story .plate img')?.alt||main.querySelector('.story video')?.getAttribute('aria-label')):main.querySelector('.guide-kv')?.getAttribute('aria-label')||main.querySelector('img')?.alt})
 }return result
 },block)
 for(const [i,{route,pathname,title,info,group,kind}] of block.entries()){
 const {body,first,photo,alt,video}=content[i],canonical=url+pathname
 let description=info||first
 if(description.length>180)description=description.slice(0,173).replace(/\s+\S*$/,'')+'…'
 if(desc.has(description))description=title+'. '+description
 desc.add(description)
 const headline=title+(titles.has(title)?' | '+group:'');titles.add(headline)
 const fullTitle=headline+(route==='home'?'':' | Sourmimosa')
 if(kind==='Article'&&!photo&&!video)withoutMedia.push(pathname)
 const pic=photo&&!photo.startsWith('partners/')?photo:'img/share.jpg'
 const schema={'@context':'https://schema.org','@type':kind,url:canonical,name:headline,description,inLanguage:'en',publisher:{'@type':'Organization',name:'Sourmimosa',url:url+'/'}}
 const person={'@type':'Person',name:'Genta Mansyur',url:url+'/about/'}
 if(kind==='ProfilePage')schema.mainEntity=person
 if(kind==='Article')Object.assign(schema,{headline,author:person,mainEntityOfPage:canonical,...(photo?{image:url+'/'+photo}:{})})
 if(kind==='Article'&&video&&(!photo||video.startsWith('img/visits/')))schema.video={'@type':'VideoObject',name:alt||headline,contentUrl:url+'/'+video,encodingFormat:'video/mp4',...(photo?{thumbnailUrl:url+'/'+photo}:{})}
 const tags={'description':description,'og:type':kind==='Article'?'article':'website','og:title':fullTitle,'og:description':description,'og:image':url+'/'+pic,'og:image:alt':photo===pic?alt:'Sourmimosa by Genta Mansyur'}
 let html=layout.replace(/<meta property="og:image:(width|height)"[^>]*>\s*/g,'').replace(/<title>.*?<\/title>/,()=>'<title>'+escape(fullTitle)+'</title>')
 for(const [k,v] of Object.entries(tags))html=html.replace(new RegExp('("'+k+'" content=")[^"]*'),(_,a)=>a+escape(v))
 html=html.replace('</head>',()=>'<link rel="canonical" href="'+canonical+'"><meta property="og:url" content="'+canonical+'"><meta name="robots" content="max-image-preview:large"><script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script></head>')
 html=html.replace('<body>','<body data-route="'+escape(route)+'" data-group="'+escape(group)+'"'+(route==='home'?' class="home"':'')+'>').replace(/<main id="main">[\s\S]*?<\/main>/,()=>'<main id="main">'+body+'</main>')
 if(kind==='Article'&&video&&(!photo||video.startsWith('img/visits/')))html=html.replace('</head>',()=>'<meta property="og:video" content="'+escape(url+'/'+video)+'"><meta property="og:video:type" content="video/mp4"></head>')
 html=fix(html).replaceAll('v=film-2026-1','v=seo1')
 if(route==='home')html=html.replace('app.js?v=seo1','app.js?v=story-art1')
 if(route!=='home')html=html.replace('<nav id="nav">','<nav id="nav">').replace('<a href="/'+route.split('/')[0].toLowerCase()+'/">','<a aria-current="page" href="/'+route.split('/')[0].toLowerCase()+'/">')
 // Work with Genta and the linked brand directories are authored as standalone pages.
 if(route==='work'){
   const dir='work/brands'
   assert(fs.existsSync('work/index.html') && fs.existsSync(dir),'Missing partnership portfolio')
   if(path.resolve(out)!==path.resolve('.'))fs.cpSync('work',path.join(out,'work'),{recursive:true})
   for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
     if(entry.isDirectory() && fs.existsSync(path.join(dir,entry.name,'index.html')))seen.add('/work/brands/'+entry.name+'/')
   }
 }else write(pathname.slice(1)+'index.html',html)
 seen.add(pathname)
 }
 }
 for(const l of links)assert(l==='/#films'||seen.has(l),l)
 const journalRoutes=require('./journal.cjs')({read,write,out,url,rows,escape})
 const featured=require('./story-features.cjs')(out,JSON.parse(read('tools/journal.json')))
 console.log({propertiesInJournal:featured})
 for(const u of journalRoutes){
  seen.add(u)
  const body=read(path.join(out,u.slice(1),'index.html'))
  const title=body.match(/<title>(.*?)<\/title>/)[1], description=body.match(/<meta name="description" content="([^"]+)"/)[1]
  assert(!titles.has(title)&&!desc.has(description),u)
  titles.add(title);desc.add(description)
 }
 for(const u of ['/',...journalRoutes]){
  for(const [,to] of read(path.join(out,u.slice(1),'index.html')).matchAll(/href="(\/(?:journal|story)\/[^"]*)"/g)){
   assert(seen.has(to),to);links.add(to)
  }
 }
 const extra=fs.existsSync('journal')?fs.readdirSync('journal',{recursive:true}).filter(x=>x.endsWith('index.html')&&fs.statSync('journal/'+x).isFile()&&!/\bname=["']robots["'][^>]*\bcontent=["'][^"]*noindex/i.test(read('journal/'+x))).map(k=>'/journal/'+k.slice(0,-10)):[]
 write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...new Set([...seen,...extra])].map(x=>'<url><loc>'+url+x+'</loc></url>').join('\n')+'\n</urlset>\n')
 write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+url+'/sitemap.xml\n')
 console.log({storiesMissingMedia:withoutMedia.length,pages:seen.size,articles:rows.length,titles:titles.size,descriptions:desc.size,orphans:[...seen].filter(x=>!links.has(x)).slice(0,12)})
 if(process.env.OUTPUT)write('audit.json',JSON.stringify({files:[...files],routes,withoutMedia}))
 }finally{await browser.close()}
}
build().catch(e=>{console.error(e);process.exitCode=1})
