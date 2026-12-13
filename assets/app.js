(function(){
var C=window.CTS, ROOT=document.body.getAttribute('data-root')||'./';
var $=function(s,el){return (el||document).querySelector(s);};
function h(tag,attrs,kids){var e=document.createElement(tag);
  for(var k in (attrs||{})){var v=attrs[k]; if(k==='class')e.className=v; else if(k==='text')e.textContent=v; else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v); else if(v!==false&&v!==null&&v!==undefined)e.setAttribute(k,v);}
  (kids||[]).forEach(function(c){if(c==null)return; e.appendChild(typeof c==='string'?document.createTextNode(c):c);}); return e;}
var D,U,S={tab:0,menu:0,view:'menu',n:4,rid:null,time:'21:00'};
var LS=window.localStorage, KEY='cts:'+location.pathname.replace(/[^a-z0-9]+/gi,'_');
function lget(k,d){try{var v=LS.getItem(KEY+':'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}}
function lset(k,v){try{LS.setItem(KEY+':'+k,JSON.stringify(v));}catch(e){}}
function tpl(s,o){return s.replace(/\{(\w+)\}/g,function(_,k){return o[k];});}
function menusOf(t){return D.tabs[t].menus;}
function curMenu(){return menusOf(S.tab)[S.menu];}
function itemsOf(){ // elementos para la lista, segun ambito
  var ms=D.scope==='tab'?menusOf(S.tab):[curMenu()], out=[];
  ms.forEach(function(m){m.items.forEach(function(it){var r=D.recipes[it[1]];out.push({id:it[1],factor:S.n/r.s});});});
  return out;
}
function listId(){return D.scope==='tab'?D.tabs[S.tab].id:curMenu().id;}
function menuLabel(m,i){
  if(U.menuNames&&U.menuNames[m.id]) return U.menuNames[m.id];
  return tpl(U.menuN,{n:i+1})+(m.veg&&D.kind==='fecha'?' · '+U.veg:'');
}
function render(){
  var root=$('#app'); root.innerHTML='';
  var head=h('header',{class:'top'},[h('img',{class:'logo',src:ROOT+'assets/logo.png',alt:'CreaTuSabor'}),h('div',{class:'ttl'},[h('h1',{text:U.title}),h('p',{text:U.sub})])]);
  root.appendChild(head);
  if(S.rid){root.appendChild(recipeView());window.scrollTo(0,0);return;}
  var tabs=h('nav',{class:'tabs'});
  D.tabs.forEach(function(t,i){tabs.appendChild(h('button',{class:'tab'+(i===S.tab?' on':''),onclick:function(){S.tab=i;S.menu=0;render();}},[U.tabs[t.id]]));});
  if(D.tabs.length>1||D.kind==='grupos') root.appendChild(tabs);
  var ms=menusOf(S.tab);
  if(ms.length>1){
    var chips=h('nav',{class:'chips'});
    ms.forEach(function(m,i){chips.appendChild(h('button',{class:'chip'+(i===S.menu?' on':''),onclick:function(){S.menu=i;render();}},[D.kind==='plan'?tpl(U.dayN,{n:S.tab*7+i+1}):menuLabel(m,i)]));});
    root.appendChild(chips);
  }
  var bar;
  if(U.peopleOpts){
    bar=h('div',{class:'bar'},[h('span',{class:'lbl',text:U.people})]);
    U.peopleOpts.forEach(function(v){bar.appendChild(h('button',{class:'chip'+(S.n===v?' on':''),onclick:function(){S.n=v;lset('n',S.n);render();}},[String(v)]));});
  } else bar=h('div',{class:'bar'},[
    h('span',{class:'lbl',text:U.people}),
    h('button',{class:'step','aria-label':'-',onclick:function(){if(S.n>1){S.n--;lset('n',S.n);render();}}},['−']),
    h('strong',{class:'n',text:String(S.n)}),
    h('button',{class:'step','aria-label':'+',onclick:function(){if(S.n<20){S.n++;lset('n',S.n);render();}}},['+'])]);
  root.appendChild(bar);
  var views=[['menu',U.menu],['lista',U.list]]; if(D.timeline) views.push(['tiempos',U.times]);
  var vn=h('nav',{class:'views'});
  views.forEach(function(v){vn.appendChild(h('button',{class:'view'+(S.view===v[0]?' on':''),onclick:function(){S.view=v[0];render();}},[v[1]]));});
  root.appendChild(vn);
  var m=curMenu();
  if(S.view==='menu') root.appendChild(menuView(m));
  else if(S.view==='lista') root.appendChild(listView());
  else root.appendChild(timeView(m));
  root.appendChild(h('footer',{class:'foot'},[h('p',{text:U.footer})]));
}
function card(role,id){
  var r=D.recipes[id];
  return h('button',{class:'card',onclick:function(){S.rid=id;S.from=role;render();}},[
    h('img',{src:ROOT+r.img,alt:r.t,loading:'lazy'}),
    h('div',{class:'cb'},[h('span',{class:'role',text:U.roles[role]||''}),h('h3',{text:r.t}),
      h('p',{class:'meta',text:r.m+' '+U.min+' · '+tpl(U.servN,{n:r.s})+(r.af?' · '+r.af.c:'')})])]);
}
function menuView(m){
  var w=h('section',{class:'cards'});
  if(m.guide&&U.guides&&U.guides[m.guide]){
    var g=h('div',{class:'list',style:'grid-column:1/-1'});
    U.guides[m.guide].forEach(function(sec){g.appendChild(h('h3',{text:sec.h}));g.appendChild(h('ul',{class:'ing'},sec.items.map(function(t){return h('li',{text:t});})));});
    w.appendChild(g);
  }
  m.items.forEach(function(it){w.appendChild(card(it[0],it[1]));});
  return w;
}
function recipeView(){
  var r=D.recipes[S.rid], f=S.n/r.s;
  var w=h('article',{class:'recipe'},[
    h('button',{class:'back',onclick:function(){S.rid=null;render();}},['← '+U.back]),
    h('img',{class:'hero',src:ROOT+r.img,alt:r.t}),
    h('h2',{text:r.t}),
    h('p',{class:'chips2'},[h('span',{class:'pill',text:'⏱ '+r.m+' '+U.min}),h('span',{class:'pill',text:tpl(U.servN,{n:r.s})}),h('span',{class:'pill g',text:tpl(U.forN,{n:S.n})}),(r.af?h('span',{class:'pill',text:tpl(U.afN,{c:r.af.c,m:r.af.m})}):null)]),
    h('h3',{text:U.ingr}),
    h('ul',{class:'ing'},r.ing.map(function(l){return h('li',{text:C.scaleLine(l,f)});})),
    h('h3',{text:U.steps}),
    h('ol',{class:'steps'},r.pasos.map(function(p){return h('li',{text:p});}))]);
  return w;
}
function listView(){
  var items=C.buildList(D.recipes,itemsOf()), id=listId(), st=lget('chk:'+id,{});
  var done=items.filter(function(i){return st[i.key];}).length;
  var w=h('section',{class:'list'});
  var cnt=h('p',{class:'cnt',text:tpl(U.bought,{a:done,b:items.length})});
  w.appendChild(h('p',{class:'hint',text:D.scope==='tab'?U.listWeek:U.listMenu}));
  w.appendChild(cnt);
  var ul=h('ul',{class:'shop'});
  items.forEach(function(i){
    var cb=h('input',{type:'checkbox',id:'c'+i.key.length+Math.abs(hash(i.key))});
    cb.checked=!!st[i.key];
    cb.addEventListener('change',function(){st[i.key]=cb.checked;if(!cb.checked)delete st[i.key];lset('chk:'+id,st);li.className=cb.checked?'x':'';
      cnt.textContent=tpl(U.bought,{a:Object.keys(st).filter(function(k){return items.some(function(q){return q.key===k;});}).length,b:items.length});});
    var li=h('li',{class:st[i.key]?'x':''},[h('label',{for:cb.id},[cb,h('span',{text:i.text})])]);
    ul.appendChild(li);});
  w.appendChild(ul);
  w.appendChild(h('button',{class:'ghost',onclick:function(){lset('chk:'+id,{});render();}},[U.reset]));
  return w;
}
function hash(s){var x=0;for(var i=0;i<s.length;i++){x=((x<<5)-x+s.charCodeAt(i))|0;}return x;}
function timeView(m){
  var t=(S.time||'21:00').split(':'), T=(+t[0])*60+(+t[1]);
  var tl=C.timeline(D.recipes,m.items,T);
  var w=h('section',{class:'times'});
  w.appendChild(h('div',{class:'tin'},[h('label',{for:'tt',text:U.dinner}),
    h('input',{type:'time',id:'tt',value:S.time,onchange:function(e){S.time=e.target.value||'21:00';lset('time',S.time);render();}})]));
  function rn(id){return D.recipes[id].t;}
  var b1=h('div',{class:'blk'},[h('h3',{text:U.twoDays})]);
  b1.appendChild(h('p',{class:'t',text:U.doShop}));
  tl.pre2.forEach(function(x){b1.appendChild(h('p',{class:'t',text:tpl(U.doMake,{r:rn(x.id),m:x.m})}));});
  var b2=h('div',{class:'blk'},[h('h3',{text:U.eve})]);
  tl.eve.forEach(function(x){b2.appendChild(h('p',{class:'t',text:x.role==='prep'?tpl(U.doPrep,{r:rn(x.id)}):tpl(U.doMake,{r:rn(x.id),m:x.m})}));});
  var b3=h('div',{class:'blk'},[h('h3',{text:U.day})]);
  tl.day.forEach(function(x){b3.appendChild(h('p',{class:'t hr'},[h('b',{text:C.hm(x.t)}),' '+(x.kind==='start'?tpl(U.doStart,{r:rn(x.id),m:x.m}):tpl(U.doServe,{r:rn(x.id)}))]));});
  [b1,b2,b3].forEach(function(b){w.appendChild(b);});
  return w;
}
function boot(){
  fetch('data.json').then(function(r){return r.json();}).then(function(j){
    D=j; U=j.ui; S.n=lget('n',U.defaultN||4); if(U.peopleOpts&&U.peopleOpts.indexOf(S.n)<0) S.n=U.defaultN||U.peopleOpts[0]; S.time=lget('time',U.defaultTime||'21:00'); D.timeline=!!U.timeline;
    document.title=U.title; render();
  }).catch(function(){$('#app').textContent='⚠';});
  if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function(){});
}
boot();
})();
