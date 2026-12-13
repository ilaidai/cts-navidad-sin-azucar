/* Motor CreaTuSabor: funciones puras (navegador y node). */
(function(root){
var NUM='(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?)';
var RX=new RegExp('^\\s*'+NUM+'(?:\\s*[-–]\\s*'+NUM+')?\\s*(.*)$');
function toNum(s){
  s=s.trim();
  var m=s.match(/^(\d+)\s+(\d+)\/(\d+)$/); if(m) return +m[1]+ +m[2]/+m[3];
  m=s.match(/^(\d+)\/(\d+)$/); if(m) return +m[1]/+m[2];
  return parseFloat(s.replace(',','.'));
}
function normKey(s){return s.toLowerCase().replace(/\s+/g,' ').replace(/[\s.,;:]+$/,'').trim();}
function parseIng(line){
  var m=RX.exec(line);
  if(!m) return {lo:null,hi:null,rest:line.trim(),key:normKey(line)};
  var lo=toNum(m[1]), hi=m[2]?toNum(m[2]):null, rest=m[3].trim();
  if(!rest) return {lo:null,hi:null,rest:line.trim(),key:normKey(line)};
  return {lo:lo,hi:hi,rest:rest,key:normKey(rest)};
}
function fmtNum(v,dec){
  if(v>=10) return String(Math.round(v));
  var q=Math.round(v*4)/4; if(q<0.25) q=0.25;
  var w=Math.floor(q), f=q-w, g={0:'',0.25:'¼',0.5:'½',0.75:'¾'}[f];
  return (w?String(w):'')+g;
}
/* items: [{recipe, factor}] -> lista agregada [{key,text,lo,hi,n}] */
function buildList(recipes,items){
  var map={},order=[];
  items.forEach(function(it){
    var r=recipes[it.id], f=it.factor;
    r.ing.forEach(function(line){
      var p=parseIng(line), e=map[p.key];
      if(!e){e=map[p.key]={key:p.key,rest:p.rest,lo:0,hi:0,hasQ:false,n:0,lines:[]};order.push(p.key);}
      e.n++; e.lines.push(line);
      if(p.lo!==null){e.hasQ=true;e.lo+=p.lo*f;e.hi+=(p.hi!==null?p.hi:p.lo)*f;}
    });
  });
  return order.sort(function(a,b){return a<b?-1:a>b?1:0;}).map(function(k){
    var e=map[k], text=e.rest;
    if(e.hasQ){
      var a=fmtNum(e.lo), b=fmtNum(e.hi);
      text=(a===b?a:a+'–'+b)+' '+e.rest;
    }
    return {key:k,text:text,lo:e.lo,hi:e.hi,hasQ:e.hasQ,n:e.n,rest:e.rest};
  });
}
function scaleLine(line,f){
  var p=parseIng(line); if(p.lo===null) return line;
  var a=fmtNum(p.lo*f), b=p.hi!==null?fmtNum(p.hi*f):null;
  return (b&&b!==a?a+'–'+b:a)+' '+p.rest;
}
function hm(min){min=((min%1440)+1440)%1440;var h=Math.floor(min/60),m=Math.round(min%60);return (h<10?'0':'')+h+':'+(m<10?'0':'')+m;}
var OFFS={extra1:-30,extra2:-30,entrante:0,principal:45,postre:100};
/* plan de tiempos: items [[rol,id]], T minutos desde 00:00 */
function timeline(recipes,menuItems,T){
  var pre2=[],eve=[],day=[];
  menuItems.forEach(function(it){
    var role=it[0],r=recipes[it[1]],serve=T+OFFS[role];
    if(role==='postre') pre2.push({role:role,id:it[1],m:r.m});
    else if(role==='extra1') eve.push({role:role,id:it[1],m:r.m});
    else if(role==='principal') eve.push({role:'prep',id:it[1],m:0});
    if(role!=='postre'&&role!=='extra1') day.push({t:serve-r.m,kind:'start',role:role,id:it[1],m:r.m});
    day.push({t:serve,kind:'serve',role:role,id:it[1],m:r.m});
  });
  day.sort(function(a,b){return a.t-b.t||(a.kind==='start'?-1:1);});
  return {pre2:pre2,eve:eve,day:day};
}
var api={parseIng:parseIng,buildList:buildList,scaleLine:scaleLine,fmtNum:fmtNum,timeline:timeline,hm:hm,normKey:normKey};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.CTS=api;
})(typeof window!=='undefined'?window:this);
