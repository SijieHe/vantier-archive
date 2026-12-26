'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {company,characters}=ARCHIVE;
let page='company',selected=null,tab='profile',query='',genderFilter='';
function view(src){$('#fullimage').src=src;$('#viewer').showModal()}
$('#closeViewer').onclick=()=>$('#viewer').close();
const photo=(src,label,cls='')=>src?`<button class="${cls}" data-photo="${esc(src)}" aria-label="查看${esc(label)}"><img src="${esc(src)}" alt="${esc(label)}" loading="lazy"></button>`:`<div class="upload"><span class="pixel">▧</span><small>尚未公开</small></div>`;
const field=(label,value,multi=false)=>`<div class="formfield ${multi?'wide':''}"><span>${label}</span><div class="read-value">${esc(value||'—')}</div></div>`;
function renderCompany(){
 $('#content').innerHTML=`<div class="sectiontop"><h1>公司背景</h1></div><div class="companyfields"><section class="companyoverview"><h2>公司概述</h2>${photo(company.logo,'公司 Logo','companylogo')}<div class="read-value">${esc(company.overview)}</div></section><div class="brandcopy">${field('品牌历史',company.history,true)}${field('品牌广告语',company.slogan,true)}</div></div><div class="companynotes box"><div class="sectiontop"><h2>公司地点</h2></div><div class="locations">${company.locations.map(room=>`<article class="locationcard box"><div class="location"><h3>${esc(room.name)}</h3></div><div class="roomgallery">${room.images.map(src=>photo(src,room.name,'roompreview')).join('')}</div></article>`).join('')}</div></div>`;
}
function renderList(){
 $('#content').innerHTML=`<div class="sectiontop"><h1>角色设定</h1></div><div class="toolbar"><input id="search" aria-label="搜索角色" placeholder="搜索姓名或职位…" value="${esc(query)}"><div class="genderfilters" aria-label="按性别筛选">${[['','全部'],['男','男'],['女','女']].map(([value,label])=>`<button data-gender-filter="${value}" aria-pressed="${genderFilter===value}">${label}</button>`).join('')}</div></div><div id="results"></div>`;
 drawCards(); $('#search').oninput=e=>{query=e.target.value;drawCards()}; document.querySelectorAll('[data-gender-filter]').forEach(b=>b.onclick=()=>{genderFilter=b.dataset.genderFilter;document.querySelectorAll('[data-gender-filter]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.genderFilter===genderFilter));drawCards()});
}
function drawCards(){
 const list=characters.filter(c=>(c.name+' '+c.position).toLowerCase().includes(query.toLowerCase())&&(!genderFilter||c.gender===genderFilter)).sort((a,b)=>Number(b.age||0)-Number(a.age||0));
 $('#results').innerHTML=list.length?`<div class="cards">${list.map(c=>`<button class="card" data-id="${esc(c.id)}">${c.portrait?`<img alt="${esc(c.name)}" src="${esc(c.portrait)}" loading="lazy">`:'<span class="portraitempty">▧</span>'}<span class="cardname">${esc(c.name)}</span><span class="cardmeta">${esc(c.position)}${c.gender?' · '+esc(c.gender):''}${c.age?' · '+esc(c.age)+'岁':''}</span></button>`).join('')}</div>`:'<div class="empty"><h2>没有匹配的角色</h2></div>';
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{selected=b.dataset.id;tab='profile';render()});
}
function imageBox(c,key,label){return `<div class="box"><div class="boxhead pictureheading"><span>${label}</span></div>${photo(c[key],label,'public-photo')}</div>`}
function visualSlot(item,title){return `<div class="box visualslot">${photo(item?.src,item?.label||title,'squarepreview')}${item?.label?`<div class="visual-label">${esc(item.label)}</div>`:''}</div>`}
function renderCharacter(c){
 $('#content').innerHTML=`<div class="sectiontop"><h1>${esc(c.name)}</h1><button class="back" id="back">返回角色库</button></div><div class="subtabs"><button data-tab="profile" class="${tab==='profile'?'active':''}">基本档案</button><button data-tab="visuals" class="${tab==='visuals'?'active':''}">角色形象</button></div><div id="detail"></div>`;
 $('#back').onclick=()=>{selected=null;render()};document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
 if(tab==='profile')$('#detail').innerHTML=`<div class="profile"><div class="portrait">${imageBox(c,'portrait','大头照')}</div><div class="fields">${field('姓名',c.name)}${field('职位 / 身份',c.position)}${field('性别',c.gender)}${field('年龄',c.age?c.age+' 岁':'')}${field('身高',c.height)}${field('外貌与气质',c.appearance,true)}${field('性格与行为',c.personality,true)}${field('经典台词',c.quote,true)}</div></div>`;
 else $('#detail').innerHTML=`<div class="character-visuals"><section class="bodyviews"><h2>全身双视图</h2><div class="gallery fullbody">${imageBox(c,'front','正面全身照')}${imageBox(c,'back','背面全身照')}</div></section><section class="visualextras"><h2>表情</h2><div class="expressionslots">${Array.from({length:Math.max(3,c.expressions.length)},(_,i)=>visualSlot(c.expressions[i],'表情 '+(i+1))).join('')}</div><h2 class="detailheading">小物特写</h2><div class="detailslots">${Array.from({length:Math.max(2,c.details.length)},(_,i)=>visualSlot(c.details[i],'小物 '+(i+1))).join('')}</div></section></div>`;
}
function render(){
 $('#count').textContent=characters.length;
 document.querySelectorAll('[data-page]').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);b.setAttribute('aria-selected',b.dataset.page===page)});
 const c=characters.find(c=>c.id===selected);if(page==='company')renderCompany();else if(c)renderCharacter(c);else renderList();
 document.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>view(b.dataset.photo));
}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{page=b.dataset.page;selected=null;render()});
render();$('#status').textContent='公开档案 · '+characters.length+' 位角色';
