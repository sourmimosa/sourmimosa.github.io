// Build reciprocal links from the same property keys as the Journal's "In the archive" links.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function linkStories(out,posts){
 const articles=new Map()
 for(const post of [...posts].sort((a,b)=>b.date.localeCompare(a.date))){
  assert(/^[a-z0-9-]+$/.test(post.slug)&&post.title,'Invalid article')
  const href='/journal/'+post.slug+'/'
  const file=path.join(out,href,'index.html')
  const body=fs.readFileSync(file,'utf8')
  assert(!body.includes('noindex'),href)
  const keys=new Set([...post.sections.flatMap(s=>s.keys),...(post.films||[]).map(f=>f.key)])
  for(const key of keys){
   assert(/^[a-z0-9-]+$/.test(key)&&body.includes('href="/story/'+key+'/"'),href+' does not link to '+key)
   if(!articles.has(key))articles.set(key,[])
   articles.get(key).push('<li><a href="'+href+'">'+escape(post.title)+'</a></li>')
  }
 }
 // Removing an article or changing a property key must also remove stale links.
 const storyRoot=path.join(out,'story')
 const stories=fs.readdirSync(storyRoot,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)
 const known=new Set(stories)
 for(const key of articles.keys())assert(known.has(key),'Missing property '+key)
 for(const key of stories){
  const file=path.join(storyRoot,key,'index.html')
  const original=fs.readFileSync(file,'utf8')
  let html=original.replace(/\n  <aside class="story-features"[^>]*>[\s\S]*?<\/aside>/g,'')
  const items=articles.get(key)
  if(items){
   const anchor=/<div class="row story-links">[\s\S]*?<\/div>/
   assert(anchor.test(html),'Missing story links on '+key)
   const section='<aside class="story-features" aria-labelledby="featured-journal"><h2 id="featured-journal">Featured in <i>The Journal</i></h2><ul>'+items.join('')+'</ul></aside>'
   html=html.replace(anchor,links=>links+'\n  '+section)
  }
  if(html!==original)fs.writeFileSync(file,html)
 }
 return articles.size
}
module.exports=linkStories
if(require.main===module)console.log('Properties featured in The Journal:',linkStories(process.env.OUTPUT||'.',require('./journal.json')))
