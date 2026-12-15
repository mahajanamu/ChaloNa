function edit(id){
let p=get(id)||{title:'',city:city.value,venue:'',date:day(1),time:'18:00',cat:0,cost:'',base:1,spots:3,booking:book[0],desc:'',requests:{},saved:[],host:me}
if(p.host!==me)return
let field=(title,name,type='text',extra='')=>`<label>${title}<input required name="${name}" type="${type}" value="${esc(p[name])}" ${extra}></label>`
modal(id==null?'Create a plan':'Edit plan',`<form>
${field('What’s the plan?','title','text','maxlength="65" placeholder="e.g. Sunday coffee crawl"')}
<div class="row">${select('City','city',cities,p.city)}${select('Category','category',cats,cats[p.cat])}</div>
${field('Venue & locality','venue','text','maxlength="90" placeholder="Where will you meet?"')}
<div class="row">${field('Date','date','date','min="'+day(0)+'"')}${field('Time','time','time')}</div>
<div class="row">${field('Already going, incl. you','base','number','min="1" max="100"')}${field('Join spots (incl. accepted)','spots','number','min="'+Math.max(1,accepted(p).length)+'" max="100"')}</div>
${field('Cost per person in ₹ (0 for free)','cost','number','min="0" max="1000000"')}
${select('Booking status','booking',book,p.booking)}
<label>Anything else?<textarea name="desc" maxlength="600" placeholder="Tell people what to expect…">${esc(p.desc)}</textarea></label>
<small>Posting as ${users[me]} · Visible in this browser only</small>
<p id="error" role="alert" style="color:#a32c2c"></p>
<button class="primary">${id==null?'Post plan':'Save changes'}</button></form>`,d=>{
if(!d.title.trim()||!d.venue.trim()||!(datetime(d)>new Date())){$('#error').textContent='Enter a title, venue and future date and time.';return}
Object.assign(p,d,{id:id??Date.now(),cat:cats.indexOf(d.category),base:+d.base,spots:+d.spots,cost:+d.cost})
if(id==null)plans.unshift(p)
city.value=p.city;clearFilters();page=id==null?0:1;done(id==null?'Plan posted in '+p.city:'Changes saved')
$('#heading').scrollIntoView({block:'center'})
})
}
function detail(id){
let p=get(id),owner=p.host===me,r=p.requests[me]
let requests=Object.entries(p.requests).filter(([k,v])=>v.status=='Pending')
modal(p.title,cover(p)+`<div style="margin-top:15px">${meta(p)}</div>
<p>${esc(p.venue)}, ${p.city}<br>${p.booking} · ${price(p)} per person</p>
<div class="person">${avatar(p.host)} Hosted by ${users[p.host]}</div>
<p style="white-space:pre-wrap">${esc(p.desc)}</p>
<div class="row">${people(p)}<b>${left(p)} spots left</b></div>
<p class="muted">${[users[p.host],...(p.base>1?[p.base-1+' guest'+(p.base>2?'s':'')]:[]),...accepted(p).map(n=>users[n])].join(', ')}</p>
${p.sample?'<small>Fictional demo event</small>':''}`+
(past(p)?'<p>This plan has ended.</p>':owner?
`<h3>Join requests (${requests.length})</h3>`+requests.map(([k,v])=>`<div class="request"><div class="person">${avatar(k)}${users[k]}</div>${esc(v.msg)}<div class="row"><button class="secondary" onclick="respond(${id},${k},false)">Decline</button>${left(p)?`<button class="primary" onclick="respond(${id},${k},true)">Accept</button>`:'Full'}</div></div>`).join('')+
`<button class="primary" onclick="edit(${id})">Edit plan</button><button class="danger" onclick="cancelPlan(${id})">Cancel plan</button>`
:r?`<p>Request status · <b>${r.status}</b></p>${r.status==='Declined'?'':`<button class="secondary" onclick="delete get(${id}).requests[me];done('You withdrew from this plan')">${r.status=='Accepted'?'Leave plan':'Withdraw request'}</button>`}`
:left(p)?`<button class="primary" onclick="join(${id})">Request to join</button>`:'<p>This plan is full.</p>'))
}
function cancelPlan(id){
modal('Cancel this plan?',`<p>This removes the plan for everyone in the demo.</p><button class="secondary" onclick="detail(${id})">Keep plan</button><button class="danger" onclick="plans=plans.filter(p=>p.id!==${id});done('Plan cancelled')">Yes, cancel plan</button>`)
}
function respond(id,k,yes){
let p=get(id)
if(p.host!==me||yes&&!left(p))return
p.requests[k].status=yes?'Accepted':'Declined'
persist();render();detail(id)
}
function join(id){
let p=get(id)
modal('Join '+users[p.host]+'’s plan?',`<p>${esc(p.title)} · ${price(p)} per person</p><form><label>Introduce yourself (optional)<textarea name="msg" maxlength="300" placeholder="Hey, I’d love to come along!"></textarea></label><p>Requesting one spot as ${users[me]}. The host will review your request.</p><button class="primary">Send request</button></form>`,d=>{
p.requests[me]={msg:d.msg,status:'Pending'};done('Request sent · Track it in My plans')
})
}
