const $=s=>document.querySelector(s), dlg=$('dialog')
const paths={
pin:'M20 10C20 15 12 22 12 22S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
plus:'M12 4v16M4 12h16',down:'M6 9l6 6 6-6',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
calendar:'M4 5h16q1 0 1 2v13q0 1-1 1H4q-1 0-1-1V6q0-1 1-1M7 3v4M17 3v4M3 10h18',
compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-2.5 5.5L8 16l2.5-5.5Z',
save:'M6 3h12q1 0 1 1v17l-7-5-7 5V4q0-1 1-1Z',
filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
close:'M5 5l14 14M5 19L19 5',arrow:'M4 12h16m-6-6 6 6-6 6'}
const icon=(n,w=18)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/></svg>`
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i,i.dataset.i=='down'?15:20))
const cats=['Music','Cafés','Sports','Movies','Games','Outdoors','Comedy','Workshops','Other'], emoji=['🎸','☕','⚽','🍿','🎲','⛰️','🎙️','🎨','✨']
const users=['Ananya','Kabir','Riya','Arjun','Meera','Dev','Tara','Aman','Isha','Ved','Naina','Rohan','Anika','Adi','Aditi','Neil']
const cities=['Mumbai','Pune'], book=['Will book together','Already booked','No booking needed']
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const avatar=n=>`<img class="avatar" src="p${n}.webp" alt="${users[n]}">`
const day=n=>{let d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function seed(){
let events=[]
for(let city of cities){
let pune=city=='Pune'
let venues=pune?['High Spirits, Koregaon Park','Baner High Street','Turf Club, Kalyani Nagar','Pavilion Mall, Shivajinagar','Aundh','Vetal Tekdi','Balewadi','Kothrud']:['Jio World Garden, BKC','Pali Hill, Bandra West','Carter Road, Bandra','PVR ICON, Andheri','Powai','Sanjay Gandhi National Park','Lower Parel','Kala Ghoda, Fort']
let titles=[pune?'Indie Night at High Spirits':'Indie Under the Stars',pune?'Baner Coffee Crawl':'Bandra Café Hop','5-a-side Football','Friday Film Club','Board Game Social',pune?'Sunrise at Vetal Tekdi':'Weekend Nature Walk','Stand-up & Chill','Pottery for Beginners']
for(let i of [0,1,2,3,5,6,4,7]){
let base=(5-new Date().getDay()+7)%7||7
let host=[1,2,3,4,5,6,7,8][i]+(pune?4:0)
events.push({id:events.length,city,title:titles[i],cat:i,venue:venues[i],date:day([base,base+1,1,base,base+2,2,3,4][i]),time:['19:00','11:00','20:00','18:30','16:00','06:30','20:30','14:00'][i],cost:[799,450,250,380,150,0,499,950][i],host,base:[4,3,6,2,4,3,2,3][i],spots:[3,2,4,3,2,5,4,3][i],booking:book[[0,2,1,0,2,2,0,0][i]],desc:['Come early to find a good spot. Let’s meet at the main entrance and catch the opening act together.','Two cafés, a long walk and a search for the best cold brew in the neighbourhood.','Friendly game on turf. All skill levels welcome. Bring water and your turf shoes.','We’ll pick a movie together and grab a bite after the credits.','Catan, Codenames and a few surprises. We’ll teach the rules as we go.','Easy morning walk followed by chai. Wear comfortable shoes.','Join us for an evening of local comedians and plenty of laughs.','Try the wheel and make your first clay bowl. Materials included.'][i],requests:{},saved:[],sample:true})
}}
return events}
let plans=JSON.parse(localStorage.chaloPlans||'null')||seed(),me=Number(localStorage.chaloMe||0),page=0,cat=-1,advanced={},timer
const city=$('#city'),when=$('#when'),search=$('#search')
city.value=localStorage.chaloCity||'Mumbai'
function persist(){localStorage.chaloPlans=JSON.stringify(plans);localStorage.chaloMe=me;localStorage.chaloCity=city.value}
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').style.display='block';timer=setTimeout(()=>$('#toast').style.display='none',3200)}
function done(msg){persist();dlg.close();render();if(msg)toast(msg)}
function clearFilters(){cat=-1;when.selectedIndex=0;advanced={};search.value=''}
function go(n){page=n;clearFilters();render();scrollTo(0,0)}
city.onchange=()=>{persist();go(page)}
search.oninput=when.onchange=()=>render()
const get=id=>plans.find(p=>p.id===id),datetime=p=>new Date(p.date+'T'+p.time),past=p=>datetime(p)<=new Date()
const accepted=p=>Object.keys(p.requests).filter(k=>p.requests[k].status=='Accepted').map(Number)
const left=p=>p.spots-accepted(p).length
const price=p=>+p.cost?'₹'+Number(p.cost).toLocaleString('en-IN'):'Free'
const names=p=>[p.host,...Array.from({length:p.base-1},(_,i)=>(p.host+i+1)%16),...accepted(p)]
function cover(p){return `<div class="cover" style="background-image:url(event${p.cat==8?4:p.cat}.webp)"><span class="badge">${emoji[p.cat]} ${cats[p.cat]}</span><button aria-label="Save plan" aria-pressed="${p.saved.includes(me)}" class="save ${p.saved.includes(me)?'saved':''}" onclick="event.stopPropagation();save(${p.id})">${icon('save',19)}</button></div>`}
function save(id){let p=get(id);p.saved=p.saved.includes(me)?p.saved.filter(i=>i!=me):[...p.saved,me];persist();render();if(dlg.open)detail(id)}
function meta(p){
let d=datetime(p)
return `<div class="date">${icon('calendar',16)}${d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})} · ${d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</div><h3>${esc(p.title)}</h3><div class="meta">${icon('pin',16)}<span>${esc(p.venue)}</span> · <b>${price(p)}</b></div>`}
function people(p){return `<div class="people"><div class="stack">${names(p).slice(0,3).map(avatar).join('')}</div>${p.base+accepted(p).length} going</div>`}
function render(){document.querySelector(".hero").classList.toggle("pune",city.value==="Pune")
$('#profile').innerHTML=avatar(me)+icon('down',15)
let pending=plans.reduce((s,p)=>s+(p.host===me&&p.city===city.value&&!past(p)?Object.values(p.requests).filter(r=>r.status=='Pending').length:0),0)
$('nav').innerHTML=['Explore','My plans'+(pending?' ('+pending+')':''),'Saved'].map((t,i)=>`<button class="${page==i?'on':''}" onclick="go(${i})">${icon(['compass','calendar','save'][i])}${t}</button>`).join('')
$('.hero').style.display=page?'none':'flex'
$('#categories').style.marginTop=page?'26px':''
$('#categories').innerHTML=[-1,0,1,2,3,4,5,6,7,8].map(i=>`<button class="chip ${cat==i?'on':''}" onclick="cat=${i};render()">${i<0?icon('all',16)+' All':`<span>${emoji[i]}</span> ${cats[i]}`}</button>`).join('')
$('#heading').textContent=['Plans in '+city.value,'My plans','Saved plans'][page]
$('#filter').className='pill'+(Object.values(advanced).some(Boolean)?' on':'')
$('#filter').innerHTML=icon('filter')+' Filters'
let end=day((7-new Date().getDay())%7)
let results=plans.filter(p=>p.city==city.value&&(page===0?!past(p):page==1?p.host===me||p.requests[me]:p.saved.includes(me))&&(cat<0||p.cat===cat)&&
[p.title,p.venue,cats[p.cat],p.desc,users[p.host]].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())&&
[true,p.date===day(0),p.date===day(1),p.date<=end&&p.date>=day(0)&&[6,0].includes(datetime(p).getDay()),p.date>=day(0)&&p.date<=day(6)][when.selectedIndex]&&
(!advanced.max||p.cost<=+advanced.max)&&(!advanced.open||left(p)>0)&&(!advanced.area||p.venue.toLowerCase().includes(advanced.area.toLowerCase())))
if(advanced.order)results.sort((a,b)=>datetime(a)-datetime(b))
$('#grid').innerHTML=results.map(p=>`<article tabindex="0" aria-label="${esc(p.title)}" onclick="detail(${p.id})" onkeydown="if(event.target===this&&event.key==='Enter')detail(${p.id})">${cover(p)}<div class="info">${meta(p)}<div class="row">${people(p)}<button class="join">${past(p)?'Past plan':p.host===me?'Manage':p.requests[me]?.status||(left(p)?'Join plan':'Full')}${icon('arrow',16)}</button></div></div></article>`).join('')||`<div class="empty"><h3>${page==2?'No saved plans here':page?'No matching plans yet':'No plans match your search'}</h3><p>Showing ${city.value}. Try another city or change your filters.</p><button class="secondary" onclick="go(${page})">Clear filters</button><button class="primary" onclick="go(0)">Explore plans</button></div>`
}
function modal(title,html,submit){
dlg.innerHTML=`<div class="row"><h2>${esc(title)}</h2><button aria-label="Close" onclick="dlg.close()">${icon('close',24)}</button></div>`+html
if(submit)dlg.querySelector('form').onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(e.target)))}
if(!dlg.open)dlg.showModal()
dlg.scrollTop=0
}
dlg.onclick=e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}}
function profiles(){
modal('Switch demo profile','<p class="muted">Try hosting and joining as different people. Profiles and plans are shared only in this browser.</p>'+users.map((u,i)=>`<button class="person" onclick="me=${i};clearFilters();page=0;done('Switched to ${u}')">${avatar(i)}${u}<span>${i==me?'Active':icon('arrow')}</span></button>`).join(''))
}
function select(label,name,opts,v){return `<label>${label}<select name="${name}">${opts.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select></label>`}
function filters(){
modal('Filter plans',`<form><label>Locality or venue<input name="area" placeholder="e.g. ${city.value=='Mumbai'?'Bandra':'Baner'}" value="${esc(advanced.area||'')}"></label><label>Maximum cost per person (₹)<input name="max" type="number" min="0" placeholder="Any budget" value="${advanced.max||''}"></label><label><input type="checkbox" name="open" style="width:auto" ${advanced.open?'checked':''}> Only plans with open spots</label><label><input type="checkbox" name="order" style="width:auto" ${advanced.order?'checked':''}> Soonest first</label><button class="primary">Apply filters</button><button type="button" class="secondary" onclick="clearFilters();done()">Reset all filters</button></form>`,d=>{advanced=d;done()})
}
if(plans.some(p=>p.sample)&&plans.filter(p=>p.sample).every(past))plans=[...plans.filter(p=>!p.sample),...seed()]
persist();render()


