
const search=document.getElementById('property-search');
const destination=document.getElementById('destination-filter');
const cards=Array.from(document.querySelectorAll('.property-card'));
const counter=document.getElementById('result-count');
const empty=document.getElementById('empty-state');
const normalize=value=>value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function filterProperties(){
 const query=normalize(search.value);const city=destination.value;let shown=0;
 for(const card of cards){const matches=normalize(card.dataset.search).includes(query)&&(!city||card.dataset.city===city);card.hidden=!matches;if(matches)shown++;}
 counter.textContent=shown+' '+(shown===1?'property':'properties');empty.hidden=shown>0;
}
search.addEventListener('input',filterProperties);destination.addEventListener('change',filterProperties);
window.addEventListener('pageshow',filterProperties);
filterProperties();
document.getElementById('clear-filters').addEventListener('click',()=>{search.value='';destination.value='';filterProperties();search.focus();});
