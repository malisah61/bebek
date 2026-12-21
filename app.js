'use strict';
const KEY='ninni1',$=(s,r=document)=>r.querySelector(s),MIN=6e4,HR=36e5,DAY=864e5;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=Object.assign({baby:null,ev:[],ms:{},plan:null,settling:0,theme:'oto'},S||{});
let tab='bugun',day=dkey(Date.now()),sub='basamak',msAge=null,rt=null,nt=0,sheet=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Kaydedilemedi: telefonda yer kalmamış olabilir')}}
function dkey(t){const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const dstart=k=>new Date(k+'T00:00').getTime(),addDay=(k,n)=>dkey(dstart(k)+n*DAY+HR*2);
const hm=t=>new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
const dl=k=>k===dkey(Date.now())?'Bugün':k===addDay(dkey(Date.now()),-1)?'Dün':new Date(k+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'short'});
const dur=ms=>{const m=Math.max(0,Math.round(ms/MIN)),h=Math.floor(m/60);return h?h+' sa'+(m%60?' '+m%60+' dk':''):m+' dk'};
const loc=t=>{const d=new Date(t);return dkey(t)+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const med=a=>{if(!a.length)return null;a=[...a].sort((x,y)=>x-y);const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const num=(x,d=1)=>x==null?'–':x.toLocaleString('tr-TR',{maximumFractionDigits:d});

/* ---------- kayıtlar ---------- */
const evs=ty=>S.ev.filter(e=>!e.del&&(!ty||e.type===ty)).sort((a,b)=>a.t-b.t);
function put(e){e.u=Date.now();const i=S.ev.findIndex(x=>x.id===e.id);i<0?S.ev.push(e):S.ev[i]=e;save();return e}
const add=(type,o={})=>put({id:uid(),t:Date.now(),type,...o});
const sleeping=()=>evs('sleep').filter(e=>!e.end).pop();
const nursing=()=>evs('feed').filter(e=>e.live).pop();
const isNight=e=>{const h=new Date(e.t).getHours();return h>=19||h<7};
const nkey=t=>dkey(t-12*HR);
function lastWake(){const s=evs('sleep').filter(e=>e.end);return Math.max(S.woke||0,...s.map(e=>e.end))}

/* ---------- yaş ---------- */
const birth=()=>dstart(S.baby.birth);
const corrBase=()=>S.baby.due&&dstart(S.baby.due)-birth()>21*DAY?dstart(S.baby.due):birth();
const ageM=(t=Date.now())=>Math.max(0,(t-corrBase())/(30.4375*DAY));
const dueWeek=(t=Date.now())=>(t-(S.baby.due?dstart(S.baby.due):birth()))/(7*DAY);
function ageText(){const b=new Date(birth()),n=new Date();let m=(n.getFullYear()-b.getFullYear())*12+n.getMonth()-b.getMonth(),d=n.getDate()-b.getDate();if(d<0){m--;d+=new Date(n.getFullYear(),n.getMonth(),0).getDate()}
 let s=(m?m+' ay ':'')+d+' gün';if(corrBase()!==birth())s+=` · düzeltilmiş ${num(ageM())} ay`;return s}

/* ---------- uyku hesapları ---------- */
function nights(n){const out=[],cur=nkey(Date.now()),g={};
 for(const e of evs('sleep'))if(isNight(e))(g[nkey(e.t)]??=[]).push(e);
 for(let i=n-1;i>=0;i--){const k=addDay(cur,-i),s=g[k];if(!s){out.push({k});continue}
  const L=s.map(e=>(e.end||Date.now())-e.t);let waso=0;for(let j=1;j<s.length;j++)waso+=Math.max(0,s[j].t-(s[j-1].end||s[j].t));
  out.push({k,ok:1,open:s.some(e=>!e.end)||(i===0&&new Date().getHours()<9),bed:s[0].t,wake:s.at(-1).end,total:L.reduce((a,b)=>a+b,0),wakes:s.length-1,longest:Math.max(...L),waso,lat:s[0].settle??null,how:s[0].how})}
 return out}
const done=n=>nights(n+1).filter(x=>x.ok&&!x.open).slice(-n);
function daySleep(k){const a=dstart(k),b=a+DAY;return evs('sleep').map(e=>[Math.max(a,e.t),Math.min(b,e.end||Date.now()),e]).filter(x=>x[1]>x[0])}
function wakeWin(){const [,lo,hi]=WAKE.find(w=>ageM()<w[0]),s=evs('sleep').filter(e=>e.t>Date.now()-8*DAY),g=[];
 for(let i=1;i<s.length;i++)if(s[i-1].end&&!(isNight(s[i])&&isNight(s[i-1]))){const m=(s[i].t-s[i-1].end)/MIN;if(m>20&&m<480)g.push(m)}
 if(g.length<8)return{lo,hi,own:0};
 const c=Math.min(hi*1.2,Math.max(lo*.8,(med(g)+(lo+hi)/2)/2)),w=(hi-lo)/4;return{lo:c-w,hi:c+w,own:1}}
const afterNoon=t=>{const d=new Date(t);return((d.getHours()*60+d.getMinutes())-720+1440)%1440};
const mclock=m=>{m=Math.round((m+720)%1440/5)*5%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const toNoon=v=>afterNoon(new Date('2026-01-01T'+v).getTime());
// Kayıt birikmeden önce: ailenin söylediği düzen, o da yoksa yaşa göre pratik aralık (klinik norm değil).
function firstAdvice(){const n=done(5).length,m=ageM(),k=n?` ${n}/3 gece kaydedildi, 3 gecede kendi kayıtlarına geçer.`:' 3 gecelik kayıttan sonra kendi düzenine göre netleşir.';
 if(S.usual?.bed)return{first:1,t:S.usual.bed,m:toNoon(S.usual.bed),why:'Söylediğin, genelde uykuya daldığı saat. Bugün bu saate yakın yatır, öne çekmeye çalışma.'+k};
 const[a,b]=m<3?[540,660]:m<6?[450,540]:[420,510];return{first:1,t:mclock(a)+'–'+mclock(b),m:(a+b)/2,why:'Yaşa göre kaba bir başlangıç. Saat yerine uyku işaretlerine bak.'+k}}
function dayPlan(){const now=Date.now(),h=new Date().getHours();if(ageM()<3||h<5||h>=19)return'';const sl=sleeping();let w=lastWake();if(!sl&&(!w||now-w>14*HR))return'';
 const W=wakeWin(),mid=(W.lo+W.hi)/2*MIN,naps=evs('sleep').filter(e=>e.end&&!isNight(e)&&e.t>now-8*DAY).map(e=>e.end-e.t),nap=naps.length>=5?med(naps):HR;
 if(sl)w=Math.max(now,sl.t+nap);const a=bedAdvice(),bed=dstart(dkey(now))+(720+a.m)*MIN,out=[];let t=Math.max(w+mid,now);
 while(out.length<5&&t+nap+W.lo*MIN<=bed){out.push(t);t+=nap+mid}
 const r=x=>hm(Math.round(x/(5*MIN))*5*MIN);
 return card('Bugünün taslağı',`<ul class="log">${out.map(x=>`<li class="ro"><i class="t-sleep"></i><time>~${r(x)}</time><span>Gündüz uykusu</span></li>`).join('')}<li class="ro"><i class="t-feed"></i><time>~${r(bed-40*MIN)}</time><span>Akşam rutini</span></li><li class="ro"><i class="t-sleep"></i><time>~${r(bed)}</time><span>Gece uykusu</span></li></ul><p class="mut">Kaba bir tahmin; her uyanışta kendini yeniler. Uyku işareti görürsen saati bekleme.</p>`)}
function bedAdvice(){const d=done(5);if(d.length<3)return firstAdvice();const put=med(d.map(x=>afterNoon(x.bed)-(x.lat||0))),L=d.slice(-3).map(x=>x.lat).filter(x=>x!=null);let m=put,why='Son gecelerde yatırdığın saatlerin ortası.';
 if(ageM()>=6&&L.length>=2){const l=avg(L);if(l>30){m+=15;why=`Uykuya dalması ortalama ${Math.round(l)} dk sürüyor. Uykusu birikmeden yatıyor olabilir; 15 dk geç dene.`}
  else if(L.every(x=>x<=15)&&put>450){m-=15;why=`Kolay dalıyor (ortalama ${Math.round(l)} dk). 15 dk öne alabilirsin.`}else why=`Uykuya dalması ortalama ${Math.round(l)} dk. Bu saat iyi görünüyor, değiştirme.`}
 m=Math.min(630,Math.max(390,m));return{t:mclock(m),m,why}}

/* ---------- ekran parçaları ---------- */
const ic={ay:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',ev:'<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z"/>',fidan:'<path d="M12 20v-9M12 13c0-4-3-6-7-6 0 4 3 6 7 6ZM12 11c0-4 3-6 7-6 0 4-3 6-7 6Z"/>',grafik:'<path d="M5 20V11M12 20V5M19 20v-6"/>',kitap:'<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2ZM12 6v14"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ic[n]}</svg>`;
const btn=(a,l,c='',x='')=>`<button class="b ${c}" data-a="${a}" ${x}>${l}</button>`;
const card=(h,b,c='')=>`<section class="card ${c}">${h?`<h2>${h}</h2>`:''}${b}</section>`;
const tick=(from,pre='')=>`<span data-tick="${from}">${pre}${dur(Date.now()-from)}</span>`;
function pol(m,r){const a=m/1440*2*Math.PI-Math.PI/2;return[(150+r*Math.cos(a)).toFixed(1),(150+r*Math.sin(a)).toFixed(1)]}
function ring(k){const a=dstart(k);let s='<circle cx="150" cy="150" r="126" class="rbg"/>';
 for(let h=0;h<24;h+=6){const[x,y]=pol(h*60,102);s+=`<text x="${x}" y="${+y+4}" class="rt">${h}</text>`}
 for(const[x,y]of daySleep(k)){const m1=(x-a)/MIN,m2=Math.max(m1+3,(y-a)/MIN);if(m2-m1>=1439){s+='<circle cx="150" cy="150" r="126" class="rs"/>';continue}const p=pol(m1,126),q=pol(m2,126);s+=`<path class="rs" d="M${p}A126 126 0 ${m2-m1>720?1:0} 1 ${q}"/>`}
 for(const e of evs('feed'))if(e.t>=a&&e.t<a+DAY){const p=pol((e.t-a)/MIN,142);s+=`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="rf"/>`}
 if(k===dkey(Date.now())){const m=(Date.now()-a)/MIN,p=pol(m,112),q=pol(m,140);s+=`<path class="rn" d="M${p}L${q}"/>`}
 return`<svg viewBox="0 0 300 300" class="ring" role="img" aria-label="24 saatlik uyku halkası">${s}</svg>`}

function vBugun(){const sl=sleeping(),nu=nursing(),lw=lastWake(),w=wakeWin(),k=dkey(Date.now()),h=new Date().getHours(),nightNow=h>=19||h<7;let mid,act,hint='';
 if(sl){mid=`<small>${hm(sl.t)}'den beri uyuyor</small><b>${tick(sl.t)}</b>`;act=btn('wake','Uyandı','big')}
 else if(S.settling){mid=`<small>Uykuya geçiyor</small><b>${tick(S.settling)}</b>`;act=btn('asleep','Uyudu','big')+btn('unsettle','Vazgeç','ghost');
  if(Date.now()-S.settling>30*MIN)hint='30 dakikayı geçti. Zorlama: loş ışıkta 10–15 dakika sakin vakit geçirip yeniden dene.'}
 else{mid=lw&&Date.now()-lw<20*HR?`<small>Uyanık</small><b>${tick(lw)}</b>`:`<small>Hazır olunca başla</small><b>Merhaba</b>`;act=btn('settle','Uykuya hazırlanıyor','big')+btn('asleep','Uyudu','sec');
  if(lw&&Date.now()-lw<20*HR&&!nightNow){const a=lw+w.lo*MIN,b=lw+w.hi*MIN;hint=`Uykusu <b>${hm(a)}–${hm(b)}</b> arasında gelebilir${Date.now()>b?' (geçti, işaretlerine bak)':''}. ${w.own?'Son 8 günün kendi düzeninden hesaplandı.':'Yaşa göre kaba tahmin; saat yerine bebeğine bak.'}`}}
 if(!sl&&!S.settling&&!nightNow&&!(lw&&Date.now()-lw<20*HR))hint='Bugünkü önerileri hemen görmek için en son kaçta uyandığını yaz.'+btn('woke','En son kaçta uyandı?','sec wide');
 const ds=daySleep(k),tot=ds.reduce((x,y)=>x+y[1]-y[0],0),f=evs('feed').filter(e=>dkey(e.t)===k),d=evs('diaper').filter(e=>dkey(e.t)===k);
 let s=`<header class="top"><div><h1>${esc(S.baby.name)}</h1><p>${ageText()}</p></div><button class="gear" data-a="settings" aria-label="Ayarlar">Ayarlar</button></header>`;
 s+=`<div class="ringwrap">${ring(k)}<div class="mid">${mid}</div></div><div class="acts">${act}${btn('manual','Saati elle gir','ghost')}</div>${hint?`<p class="hint">${hint}</p>`:''}`;
 if(nightNow&&!sl)s+=card('Gece uyandı mı?','<p>Karanlıkta tek tek yol gösterir. Ağlıyorsa önce kucağına al.</p>'+btn('night','Gece yardımcısını aç','sec wide'),'moon');
 s+=nu?card('',`<div class="row"><p><b>${nu.kind==='sol'?'Sol':'Sağ'} meme</b> · ${tick(nu.t)}</p><div class="row">${btn('edit','Saat','ghost',`data-v="${nu.id}"`)}${btn('nurseEnd','Bitti','sec')}</div></div>`):'';
 s+=`<div class="quick">${btn('nurse','Sol meme','','data-v="sol"')}${btn('nurse','Sağ meme','','data-v="sag"')}${btn('bottle','Biberon')}${btn('diaper','Bez')}${btn('solid','Ek gıda')}${btn('mood','Ruh hali')}${btn('manualNurse','Geçmiş emzirme ekle','span')}</div>`;
 s+=`<div class="stats"><div><b>${dur(tot)}</b><small>uyku, bugün</small></div><div><b>${f.length}</b><small>beslenme</small></div><div><b>${d.length}</b><small>bez</small></div></div>`;
 s+=dayPlan();
 const now=PHASES.filter(p=>dueWeek()>=p[0]&&dueWeek()<=p[1])[0];if(now)s+=card('Bu dönemde',`<p><b>${now[2]}.</b> ${now[3]}</p><p>${now[4]}</p>`);
 return s}

function planDay(){return S.plan?Math.floor((dstart(dkey(Date.now()))-dstart(S.plan.start)+2*HR)/DAY)+1:0}
function vUyku(){const m=ageM(),b=bedAdvice();let s='<h1 class="pg">Uyku</h1>';
 s+=card('Bu akşam',`<p class="huge">${b.t}</p><p>${b.why}</p>`+(b.first?btn('usual',S.usual?'Düzeni değiştir':'Genelde kaçta uyuyor?','sec wide'):'')+btn('routine','Rutini başlat','wide'));
 if(S.plan){const d=planDay(),mx=m>=6?14:7,p=PLAN.find(x=>d>=x.d[0]&&d<=x.d[1]);
  if(d>mx||!p){const a=done(30).filter(x=>x.k<addDay(S.plan.start,3)&&x.k>=S.plan.start),z=done(5);
   s+=card('Plan tamamlandı',(a.length&&z.length?`<div class="cmp">${[['Gece uykusu',x=>x.total,dur],['Uyanma',x=>x.wakes,x=>num(x)],['En uzun uyku',x=>x.longest,dur]].map(([n,f,g])=>`<div><small>${n}</small><span>${g(avg(a.map(f)))} → <b>${g(avg(z.map(f)))}</b></span></div>`).join('')}</div><p class="mut">İlk 3 gece → son ${z.length} gece. Değişimin bir kısmı büyümenin kendisi olabilir.</p>`:'<p>Karşılaştırmak için yeterli gece kaydı yok.</p>')+`<p>İşe yarayan rutini koru. ${m<6?'Yatma saati ve destek adımları 6. aydan sonra açılır.':''}</p>`+btn('planStop','Planı kapat','sec wide'))}
  else s+=card(`${d}. gün: ${p.t}`,`<div class="dots">${Array.from({length:mx},(_,i)=>`<i class="${i+1<d?'x':i+1===d?'n':''}"></i>`).join('')}</div><p>${p.w}</p><ul class="todo">${p.s.map(x=>`<li>${x}</li>`).join('')}</ul><p class="mut">Hastalık, aşı günü, yolculuk ya da çok huysuz bir dönemde planı ertele. Geri adım başarısızlık değildir.</p><div class="acts2">${btn('planBack','1 gün ertele','sec')}${btn('planStop','Durdur','ghost')}</div>`)}
 else s+=card(m>=6?'Şefkatli 14 günlük plan':'Şefkatli ritim planı (7 gün)',`<p>${m<4?'Bu yaşta uyku eğitimi yok ve sık uyanmak gerekli olabilir. Plan yalnızca gece–gündüz ritmini ve sakin rutini kurar.':m<6?'6 aydan önce yalnızca ritim ve rutin çalışılır. Gece beslenmesini azaltmaz.':'Ritim, rutin, doğru yatma saati ve yanında kalarak desteği azaltma. Ağlayınca her zaman karşılık verirsin.'}</p><p class="mut">Erken doğum, kilo alımı sorunu, reflü ya da nefes sorunu varsa önce doktoruna danış. Gece beslenmesini doktoruna sormadan kesme.</p>`+btn('planStart','Planı başlat','wide'));
 s+=card('Gece yardımcısı','<p>Uyanınca adım adım: dinle, seslen, dokun, kucakla.</p>'+btn('night','Aç','sec wide'),'moon');
 s+=card('Sakin ses',`<p>Yağmura benzer sabit ses. Telefonu bebekten en az 2 metre uzağa koy, sesi kısık tut, uyuyunca kapat.</p><div class="acts2">${btn('noise',NS.on?'Durdur':'30 dk çal','sec')}</div>`);
 s+=card('Güvenli uyku',`<ul class="chk">${SAFE.map(x=>`<li>${x}</li>`).join('')}</ul>`);
 return s}

function msList(){return Object.keys(MS).map(Number)}
function curMs(){const l=msList().filter(a=>a<=ageM()+.01);return l.length?l.at(-1):2}
function vGelisim(){let s='<h1 class="pg">Gelişim</h1><div class="seg">'+[['basamak','Basamaklar'],['atak','Ataklar'],['buyume','Büyüme']].map(([k,l])=>`<button data-a="sub" data-v="${k}" aria-pressed="${sub===k}">${l}</button>`).join('')+'</div>';
 if(sub==='basamak'){const a=msAge||curMs(),g=MS[a],past=ageM()>=a;let n=0,y=0,b='';for(const c in g){b+=`<h3>${c}</h3>`;g[c].forEach((t,i)=>{const id=a+c+i,o=S.ms[id]?.d;n++;if(o)y++;b+=`<label class="ms"><input type="checkbox" data-ms="${id}" ${o?'checked':''}><span>${t}</span></label>`})}
  s+=`<div class="ages">${msList().map(x=>`<button data-a="msage" data-v="${x}" aria-pressed="${x===a}">${x} ay</button>`).join('')}</div>`;
  s+=card(`${a}. ayda çoğu bebek`,`<p class="mut">${y}/${n} işaretli${ageM()<a?` · ${esc(S.baby.name)} henüz bu yaşta değil, acele yok`:''}</p>${b}`);
  if(past&&y<n)s+=card('',`<p>Bu yaştaki bebeklerin en az dörtte üçü bunları yapar. İşaretsiz kalan varsa, ya da yaptığı bir şeyi <b>bırakmışsa</b>, beklemeden çocuk doktoruna söyle. Bu liste bir tarama testi değildir.</p>`,'warn');
  s+=card('Birlikte oyun',`<p>${PLAY[a]}</p>`)}
 if(sub==='atak'){const w=dueWeek();s+=card('',`<p>${esc(S.baby.name)}, beklenen doğum tarihine göre <b>${Math.max(0,Math.floor(w))}. haftada</b>.</p>`);
  s+='<h2 class="sh">Uykuyu etkileyebilen dönemler</h2>'+PHASES.filter(p=>p[1]>=w-4).map(p=>card(p[2],`<p class="mut">${p[0]}–${p[1]}. hafta · kanıt: ${p[5]}${w>=p[0]&&w<=p[1]?' · <b>şu an</b>':''}</p><p>${p[3]}</p><p>${p[4]}</p>`,w>=p[0]&&w<=p[1]?'now':'')).join('');
  const inL=t=>LEAPS.some(l=>Math.abs(dueWeek(t)-l)<=1),mo=evs('mood'),A=mo.filter(e=>inL(e.t)).map(e=>e.v),B=mo.filter(e=>!inL(e.t)).map(e=>e.v);
  s+='<h2 class="sh">Atak takvimi</h2>'+card('',`<p><b>Kanıtı zayıf.</b> Popüler “atak haftaları” kuramının bağımsız doğrulaması az ve tartışmalı. Kesin tarih değil, kabaca bir beklenti olarak bak.</p><ol class="leap">${LEAPS.map((l,i)=>{const t=(S.baby.due?dstart(S.baby.due):birth())+l*7*DAY,c=Math.abs(w-l)<=1?'n':w>l?'x':'';return`<li class="${c}"><b>${i+1}. atak</b><span>~${l}. hafta · ${new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}${c==='n'?' · civarında':''}</span></li>`}).join('')}</ol>`);
  s+=card('Senin bebeğinde tutuyor mu?',A.length>=5&&B.length>=5?`<p>Huysuzluk ortalaması (1 sakin, 3 çok huysuz): atak haftalarında <b>${num(avg(A),2)}</b>, diğer günlerde <b>${num(avg(B),2)}</b>.</p><p class="mut">Az sayıda gün rastlantıyla da farklı çıkabilir.</p>`:`<p>Her gün “Ruh hali” kaydet; atak haftalarını diğer günlerle karşılaştıralım (${A.length}/5 atak günü, ${B.length}/5 diğer).</p>`)}
 if(sub==='buyume'){const g=evs('grow');s+=card('Kilo',weightChart()+btn('grow','Ölçüm ekle','wide'));
  if(g.length)s+=card('Ölçümler',`<table><tr><th>Tarih</th><th>Kilo</th><th>Boy</th><th>Baş</th></tr>${[...g].reverse().map(e=>`<tr data-a="edit" data-v="${e.id}"><td>${new Date(e.t).toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'2-digit'})}</td><td>${e.kg?num(e.kg,2)+' kg':'–'}</td><td>${e.cm?num(e.cm)+' cm':'–'}</td><td>${e.head?num(e.head)+' cm':'–'}</td></tr>`).join('')}</table>`)}
 return s}
const lms=(sx,m)=>{const T=WHO[sx],i=Math.min(23,Math.floor(m)),f=Math.min(1,m-i);return[0,1,2].map(j=>T[i][j]+(T[i+1][j]-T[i][j])*f)};
const wAt=(sx,m,z)=>{const[L,M,Sg]=lms(sx,m);return Math.abs(L)<1e-6?M*Math.exp(Sg*z):M*(1+L*Sg*z)**(1/L)};
function pct(sx,m,x){const[L,M,Sg]=lms(sx,m),z=Math.abs(L)<1e-6?Math.log(x/M)/Sg:((x/M)**L-1)/(L*Sg);const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return 100*(z>0?1-p:p)}
function weightChart(){const sx=S.baby.sex;if(!sx)return'<p>Eğri için Ayarlar’dan cinsiyeti seç.</p>';
 const g=evs('grow').filter(e=>e.kg&&ageM(e.t)<=24),mx=Math.min(24,Math.max(6,Math.ceil(ageM()/3+.5)*3)),hi=Math.ceil(Math.max(wAt(sx,mx,1.881),...g.map(e=>e.kg)))+.5,X=m=>28+m/mx*282,Y=k=>206-(k-1)/(hi-1)*192;let s='';
 for(let k=2;k<hi;k+=2)s+=`<path class="gr" d="M28 ${Y(k)}H310"/><text class="ax" x="22" y="${Y(k)+4}" text-anchor="end">${k}</text>`;
 for(let m=0;m<=mx;m+=3)s+=`<text class="ax" x="${X(m)}" y="222" text-anchor="middle">${m}</text>`;
 for(const[z,n]of[[-1.881,3],[-1.036,15],[0,50],[1.036,85],[1.881,97]]){let p='';for(let m=0;m<=mx;m+=.5)p+=(m?'L':'M')+X(m).toFixed(1)+' '+Y(wAt(sx,m,z)).toFixed(1);s+=`<path class="pc ${n===50?'p50':''}" d="${p}"/><text class="ax" x="313" y="${Y(wAt(sx,mx,z))+4}">${n}</text>`}
 s+=g.length>1?`<path class="ln" d="M${g.map(e=>X(ageM(e.t)).toFixed(1)+' '+Y(e.kg).toFixed(1)).join('L')}"/>`:'';s+=g.map(e=>`<circle class="pt" cx="${X(ageM(e.t))}" cy="${Y(e.kg)}" r="4.5"/>`).join('');
 const l=g.at(-1);return`<svg viewBox="0 0 334 228" class="ch" role="img" aria-label="Kilo eğrisi">${s}</svg><p class="mut">Yatay: ay. Dikey: kg. Çizgiler DSÖ yüzdelikleri.</p>${l?`<p>Son ölçüm <b>${num(l.kg,2)} kg</b>, yaklaşık <b>${Math.min(99,Math.max(1,Math.round(pct(sx,ageM(l.t),l.kg))))}. yüzdelik</b>. Tek ölçümden çok, kendi çizgisini izlemesi önemli; belirgin sapmayı doktoruna göster.</p>`:'<p>Henüz ölçüm yok.</p>'}`}

function bars(title,N,f,fmt,unit){const v=N.map(x=>x.ok?f(x):null),mx=Math.max(1,...v.filter(x=>x!=null)),n=v.length,w=300/n;const ok=v.filter(x=>x!=null);if(!ok.length)return'';
 const a=N.filter(x=>x.ok&&!x.open),r=a.slice(-7).map(f).filter(x=>x!=null);
 return card(title,`<p class="read" data-def="Son ${r.length} gece ortalaması ${fmt(avg(r))}">Son ${r.length} gece ortalaması <b>${fmt(avg(r))}</b></p><svg viewBox="0 0 300 112" class="ch" role="img" aria-label="${title}">${v.map((x,i)=>{const h=x==null?0:Math.max(2,x/mx*88);return`<g data-bar="${esc(dl(N[i].k)+' gecesi: '+(x==null?'kayıt yok':fmt(x)))}"><rect x="${i*w}" y="0" width="${w}" height="112" fill="transparent"/>${x==null?`<path class="gr" d="M${i*w+4} 92h${w-8}"/>`:`<path class="bar ${N[i].open?'op':''}" d="M${i*w+3} 92v${-Math.max(0,h-3)}q0-${Math.min(3,h)} 3-${Math.min(3,h)}h${w-12}q3 0 3 ${Math.min(3,h)}v${Math.max(0,h-3)}z"/>`}${i%2?'':`<text class="ax" x="${i*w+w/2}" y="107" text-anchor="middle">${+N[i].k.slice(8)}</text>`}</g>`}).join('')}</svg>`)}
function vKayit(){const N=nights(14),D=done(7);let s='<h1 class="pg">Kayıtlar</h1>';
 const list=evs().filter(e=>e.type!=='grow'&&(dkey(e.t)===day||(e.end&&dkey(e.end)===day))).reverse();
 s+=card('',`<div class="dayn">${btn('dprev','‹','ghost','aria-label="Önceki gün"')}<b>${dl(day)}</b>${btn('dnext','›','ghost',day>=dkey(Date.now())?'disabled aria-label="Sonraki gün"':'aria-label="Sonraki gün"')}</div><p class="mut ce">Uyku toplamı ${dur(daySleep(day).reduce((a,b)=>a+b[1]-b[0],0))}</p>${list.length?`<ul class="log">${list.map(e=>`<li data-a="edit" data-v="${e.id}" tabindex="0" role="button"><i class="t-${e.type}"></i><time>${hm(e.t)}</time><span>${evText(e)}</span></li>`).join('')}</ul><p class="mut">Düzeltmek için kayda dokun.</p>`:'<p>Bu günde kayıt yok.</p>'}<div class="acts2">${btn('addSleep','Geçmiş uyku ekle','sec')}${btn('note','Not','sec')}</div>`);
 s+=bars('Gece uykusu',N,x=>x.total,dur)+bars('Gece uyanması',N,x=>x.wakes,x=>num(x)+' kez')+bars('En uzun kesintisiz uyku',N,x=>x.longest,dur)+bars('Uykuya dalma süresi',N,x=>x.lat,x=>Math.round(x)+' dk');
 if(D.length)s+=card('Doktor için özet','<p>Son 7 gecenin özetini metin olarak paylaş.</p>'+btn('report','Özeti paylaş','sec wide'));
 return s}
function evText(e){if(e.type==='sleep')return`<b>${isNight(e)?'Gece uykusu':'Gündüz uykusu'}</b> ${e.end?dur(e.end-e.t)+' · '+hm(e.end)+'’e kadar':'sürüyor'}${e.how?'<br>'+HOW[e.how]:''}${e.settle!=null?` · ${e.settle} dk’da daldı`:''}`;
 if(e.type==='feed')return e.kind==='bib'?`<b>Biberon</b> ${e.ml?esc(e.ml)+' ml':''}`:e.kind==='ek'?`<b>Ek gıda</b> ${esc(e.txt)}`:`<b>${e.kind==='sol'?'Sol':'Sağ'} meme</b> ${e.end?dur(e.end-e.t):'sürüyor'}`;
 if(e.type==='diaper')return`<b>Bez</b> ${DIAPER[e.kind]}`;if(e.type==='mood')return`<b>Ruh hali</b> ${MOOD[e.v]}`;if(e.type==='routine')return'<b>Akşam rutini</b> yapıldı';return`<b>Not</b> ${esc(e.txt)}`}

function vRehber(){const m=ageM();return'<h1 class="pg">Rehber</h1>'+
 card('Hemen doktora ya da 112’ye',`<ul class="chk"><li><b>Nefes güçlüğü, morarma, tepkisizlik ya da uyandırılamama: 112</b></li><li>3 aylık ya da küçükse <b>38 °C ve üzeri</b> ateş (makattan): hemen doktor</li><li>3–6 ay: 38,3 °C ve üzeri · 6 aydan büyük: 39,4 °C ve üzeri</li><li>Belirgin az ıslak bez, beslenmeyi reddetme, durmayan kusma</li><li>Alışılmadık, yatışmayan ağlama ya da aşırı uyku hâli</li><li>Uykuda düzenli horlama, nefes durması, zor nefes</li></ul><p class="mut">Bu uygulama tanı koymaz. Eşiklerin altında bile bir şey yanlış geliyorsa ara.</p>`,'warn')+
 card('Güvenli bağlanma, kısaca',`<p>Güvenli bağlanma, her ağlamayı anında susturmak değil; bebeğin çoğu zaman tahmin edilebilir, sıcak bir karşılık bulmasıdır. Kaçırdığın anlar olur. Önemli olan geri dönüp onarmandır.</p><ul class="chk"><li>Kucağına almak alışkanlık bozmaz, güven verir</li><li>Gündüz 10 dakika telefonsuz, onun yönettiği oyun</li><li>Ayrılırken vedalaş, dönünce adını söyleyerek karşıla</li><li>Uykuya destekle geçmesi normaldir; size uyuyorsa değiştirmek zorunda değilsin</li></ul>`)+
 card('Yaşına göre uyku',`<p>${m<4?'4 aydan önce normal aralık çok geniştir, uzmanlar tek bir saat önermez. Gece beslenmek için uyanması beklenir.':m<12?'4–12 ay için öneri 24 saatte <b>12–16 saat</b> (gündüz uykuları dahil).':'1–2 yaş için öneri 24 saatte <b>11–14 saat</b> (gündüz uykusu dahil).'}</p><p>12 aylık bebeklerin yaklaşık dörtte biri hâlâ 6 saat aralıksız uyumuyor. Bu tek başına bir sorun işareti değil.</p>`)+
 card('Sen nasılsın?','<p>Çok yorulduysan ya da öfkelendiysen: bebeği sırtüstü kendi yatağına koy, odadan çık, birkaç dakika nefes al, birini ara. Bebeği asla sarsma.</p><p>Geceyi bölüşün: her birinize kesintisiz bir uyku bloğu düşsün. İki haftadan uzun süren çökkünlük, yoğun kaygı ya da bebeğe yabancı hissetme doğum sonrası sık görülür ve tedavi edilir; hekimine söyle. Kendine ya da bebeğe zarar verme düşüncesi gelirse 112’yi ara, yalnız kalma.</p>')+
 card('Kaynaklar',KAYNAK.map(k=>`<details><summary>${k[0]}</summary><p>${k[1]}</p><a href="${k[2]}" target="_blank" rel="noopener">Kaynağı aç</a></details>`).join(''))}

/* ---------- alt pencereler ---------- */
function open(h,onSave){sheet=onSave;const d=$('#sheet');d.innerHTML=`<form method="dialog"><button type="button" class="x" data-a="close" aria-label="Kapat">Kapat</button>${h}</form>`;if(!d.open)d.showModal();d.scrollTop=0}
const close=()=>{sheet=null;const d=$('#sheet');if(d.open)d.close()};
const chips=(n,o,v)=>`<div class="chips">${Object.entries(o).map(([k,l])=>`<label><input type="radio" name="${n}" value="${k}" ${String(v)===k?'checked':''}><span>${l}</span></label>`).join('')}</div>`;
const fld=(l,n,t,v='',x='')=>`<label class="fl">${l}<input name="${n}" type="${t}" value="${esc(v??'')}" ${x}></label>`;
const ok='<button class="b wide" value="ok">Kaydet</button>';
const nf=x=>{const v=parseFloat(String(x||'').replace(',','.'));return v>0?v:null};
function askHow(e){open('<h2>Nasıl uykuya geçti?</h2><p class="mut">Doğru cevap yok. Zamanla değişimi görmek için.</p>'+chips('how',HOW,e.how)+ok,f=>{e.how=f.get('how')||undefined;put(e)})}
function overlap(e){return evs('sleep').some(x=>x.id!==e.id&&x.t<(e.end||Date.now())-MIN&&(x.end||Date.now())>e.t+MIN)}
// Elle girilen SS:DD, verilen andan önceki en yakın o saate çevrilir (gece yarısını kendisi çözer).
function before(v,ref=Date.now()+MIN){const d=new Date(ref),[h,m]=v.split(':');d.setHours(+h,+m,0,0);if(d.getTime()>=ref)d.setDate(d.getDate()-1);return d.getTime()}
const tm=t=>t?loc(t).slice(11):'',saat=(l='Saat',t=Date.now())=>fld(l,'at','time',tm(t),'required'),at=f=>f.get('at')===tm(Date.now())?Date.now():Math.min(Date.now(),before(f.get('at')));
function manualSleep(){const e=sleeping();open(`<h2>Saati elle gir</h2>${e?'':fld('Yatağa koydum / hazırlanmaya başladı (isteğe bağlı)','p','time',tm(S.settling))}${fld('Uyudu','t','time',e?tm(e.t):'')}${fld('Uyandı (hâlâ uyuyorsa boş bırak)','end','time')}<p class="mut">Gece yarısını geçen saatler önceki güne yazılır. Daha eski günler için Kayıtlar’ı kullan.</p>${chips('how',HOW,e?.how)}${ok}`,f=>{
 const P=f.get('p'),T=f.get('t'),E=f.get('end');if(!T){if(P&&!E){S.settling=before(P);save();return}return'Uyuduğu saati yaz.'}
 const end=E?before(E):undefined,t=e&&tm(e.t)===T?e.t:before(T,end||Date.now()+MIN),n={...(e||{id:uid(),type:'sleep'}),t,end,how:f.get('how')||undefined};
 if(end&&end<=t)return'Uyanma saati uyumadan sonra olmalı.';if((end||Date.now())-t>16*HR)return'16 saatten uzun görünüyor, saatleri kontrol et.';
 if(P){const m=Math.round((t-before(P,t+MIN))/MIN);if(m>240)return'Yatırma saati uyuduğu saatten önce ve en çok 4 saat uzak olmalı.';n.settle=m}
 if(overlap(n))return'Bu saatler başka bir uyku kaydıyla çakışıyor. Kayıtlar’dan düzeltebilirsin.';put(n);S.settling=0;const u=nursing();if(u)put({...u,end:Math.max(u.t,Math.min(t,Date.now())),live:0});save();toast('Kaydedildi: '+hm(t)+(end?'–'+hm(end):''))})}
function manualNurse(){open(`<h2>Emzirmeyi elle gir</h2>${chips('k',{sol:'Sol meme',sag:'Sağ meme'},'sol')}${fld('Başladı','t','time','','required')}${fld('Bitti','end','time',tm(Date.now()),'required')}${ok}`,f=>{const end=Math.min(Date.now(),before(f.get('end'))),t=before(f.get('t'),end+1);if(end-t>3*HR)return'3 saatten uzun görünüyor, saatleri kontrol et.';add('feed',{kind:f.get('k'),t,end,live:0})})}
function editSleep(e,isNew){open(`<h2>${isNew?'Geçmiş uyku ekle':'Uykuyu düzelt'}</h2>${fld('Uyudu','t','datetime-local',loc(e.t),'required')}${fld('Uyandı','end','datetime-local',e.end?loc(e.end):'',isNew?'required':'')}${fld('Kaç dakikada daldı? (isteğe bağlı)','settle','number',e.settle,'min="0" max="240" inputmode="numeric"')}${chips('how',HOW,e.how)}${ok}${isNew?'':btn('del','Kaydı sil','ghost wide',`type="button" data-v="${e.id}"`)}`,f=>{
 const n={...e,t:new Date(f.get('t')).getTime(),end:f.get('end')?new Date(f.get('end')).getTime():undefined,how:f.get('how')||undefined,settle:f.get('settle')===''?undefined:+f.get('settle')};
 if(!(n.t<=Date.now())||(n.end&&(n.end<=n.t||n.end>Date.now()+MIN)))return'Uyanma saati uyumadan sonra olmalı, gelecekte olamaz.';if(n.end&&n.end-n.t>16*HR)return'16 saatten uzun görünüyor, tarihleri kontrol et.';if(overlap(n))return'Bu saatler başka bir uyku kaydıyla çakışıyor.';put(n)})}
function editEv(e){if(e.type==='sleep')return editSleep(e);if(e.type==='grow')return growForm(e);
 open(`<h2>Kaydı düzelt</h2><p>${evText(e)}</p>${fld('Saat','t','datetime-local',loc(e.t),'required')}${e.end?fld('Bitiş','end','datetime-local',loc(e.end)):''}${e.kind==='bib'?fld('Miktar (ml)','ml','text',e.ml,'inputmode="numeric"'):''}${'txt'in e?fld('Yazı','txt','text',e.txt):''}${ok}${btn('del','Kaydı sil','ghost wide',`type="button" data-v="${e.id}"`)}`,f=>{const n={...e,t:new Date(f.get('t')).getTime()};if(f.get('end'))n.end=new Date(f.get('end')).getTime();if(n.t>Date.now()||n.end>Date.now()+MIN)return'Saat gelecekte olamaz.';if(n.end&&n.end<n.t)return'Bitiş başlangıçtan önce olamaz.';if(f.has('ml'))n.ml=nf(f.get('ml'));if(f.has('txt'))n.txt=f.get('txt');put(n)})}
function growForm(e){const n=!e;e=e||{id:uid(),type:'grow',t:Date.now()};open(`<h2>Ölçüm</h2>${fld('Tarih','t','date',dkey(e.t),'required')}${fld('Kilo (kg)','kg','text',e.kg??'','inputmode="decimal" placeholder="7,45"')}${fld('Boy (cm)','cm','text',e.cm??'','inputmode="decimal"')}${fld('Baş çevresi (cm)','head','text',e.head??'','inputmode="decimal"')}${ok}${n?'':btn('del','Kaydı sil','ghost wide',`type="button" data-v="${e.id}"`)}`,f=>{const o={...e,t:new Date(f.get('t')+'T12:00').getTime(),kg:nf(f.get('kg')),cm:nf(f.get('cm')),head:nf(f.get('head'))};if(o.t>Date.now()+DAY||o.t<birth()-DAY)return'Tarihi kontrol et.';if(!o.kg&&!o.cm&&!o.head)return'En az bir ölçüm yaz.';if(o.kg&&(o.kg>30||o.kg<.4))return'Kiloyu kilogram olarak yaz (örnek 7,45).';put(o)})}
function babyForm(first){const b=S.baby||{};const ios=/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone;
 open(`<h2>${first?'Hoş geldin':'Bebek bilgileri'}</h2>${first&&ios?'<div class="inst"><b>Önce ana ekrana ekle.</b> Safari’de Paylaş düğmesine, sonra “Ana Ekrana Ekle”ye dokun ve uygulamayı oradan aç. Kayıtların orada kalıcı olur, burada girdiklerin oraya taşınmaz.</div>':''}${fld('Adı','name','text',b.name,'required maxlength="30" autocomplete="off"')}${fld('Doğum tarihi','birth','date',b.birth,`required max="${dkey(Date.now())}"`)}${fld('Beklenen doğum tarihi (biliyorsan)','due','date',b.due)}<p class="mut">Erken doğduysa gelişim ve uyku buna göre düzeltilmiş yaşla hesaplanır.</p>${chips('sex',{k:'Kız',e:'Erkek'},b.sex)}<p class="mut">Kayıtlar yalnızca bu telefonda durur, hiçbir yere gönderilmez.</p><button class="b wide" value="ok">${first?'Başla':'Kaydet'}</button>${first?btn('import','Yedekten / eşimden al','ghost wide','type="button"'):''}`,f=>{const n={name:f.get('name').trim(),birth:f.get('birth'),due:f.get('due')||null,sex:f.get('sex')||null,u:Date.now()};if(!n.name)return'Adını yaz.';if(dstart(n.birth)>Date.now())return'Doğum tarihi gelecekte olamaz.';if(n.due&&Math.abs(dstart(n.due)-dstart(n.birth))>130*DAY)return'Beklenen doğum tarihi doğumdan çok uzak görünüyor.';S.baby=n;save();if(navigator.storage?.persist)navigator.storage.persist()})}
function settings(){open(`<h2>Ayarlar</h2><h3>Görünüm</h3>${chips('theme',{oto:'Otomatik (akşam karanlık)',gun:'Açık',gece:'Karanlık'},S.theme)}${btn('baby','Bebek bilgileri','sec wide','type="button"')}<h3>Yedek ve eş paylaşımı</h3><p class="mut">Dosyayı eşine gönder; o “Dosyadan al” deyince iki telefonun kayıtları birleşir. Kendiliğinden eşitleme yok. Ayda birkaç kez yedek al.</p>${btn('export','Yedek dosyası oluştur','sec wide','type="button"')}${btn('import','Dosyadan al ve birleştir','sec wide','type="button"')}${btn('wipe','Tüm kayıtları sil','ghost wide','type="button"')}`,()=>{})}
function merge(o){if(!o||!Array.isArray(o.ev))throw 0;const T=['sleep','feed','diaper','mood','note','grow','routine'],M=new Map(S.ev.map(e=>[e.id,e]));let n=0;
 for(const e of o.ev){if(!e||typeof e.id!=='string'||!/^[a-z0-9]+$/.test(e.id)||!Number.isFinite(e.t)||!T.includes(e.type))continue;if(e.end!=null&&!Number.isFinite(e.end))continue;if(e.type==='mood'&&!MOOD[e.v])continue;if(e.type==='diaper'&&!DIAPER[e.kind])continue;if(e.how&&!HOW[e.how])delete e.how;for(const k of['settle','kg','cm','head','ml'])if(e[k]!=null&&!Number.isFinite(e[k]))delete e[k];const x=M.get(e.id);if(!x||(e.u||0)>(x.u||0)){M.set(e.id,e);n++}}
 S.ev=[...M.values()];for(const k in o.ms||{})if(!S.ms[k]||o.ms[k].u>S.ms[k].u)S.ms[k]=o.ms[k];
 if(o.baby&&/^\d{4}-\d\d-\d\d$/.test(o.baby.birth)&&(!S.baby||o.baby.u>S.baby.u))S.baby={name:String(o.baby.name),birth:o.baby.birth,due:/^\d{4}-\d\d-\d\d$/.test(o.baby.due)?o.baby.due:null,sex:['k','e'].includes(o.baby.sex)?o.baby.sex:null,u:o.baby.u};
 if(!S.plan&&o.plan&&/^\d{4}-\d\d-\d\d$/.test(o.plan.start))S.plan={start:o.plan.start};save();return n}
async function exportFile(){const n='ninni-yedek-'+dkey(Date.now())+'.txt',t=JSON.stringify({ev:S.ev,ms:S.ms,baby:S.baby,plan:S.plan});
 if(window.Android)return Android.saveFile(n,t);const f=new File([t],n,{type:'text/plain'});
 if(navigator.canShare?.({files:[f]})){try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
async function shareText(t){if(window.Android)return Android.shareText(t);if(navigator.share){try{return await navigator.share({text:t})}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(t);toast('Özet kopyalandı')}catch(e){open(`<h2>Özet</h2><pre>${esc(t)}</pre>`,()=>{})}}
function report(){const D=done(7),k=Array.from({length:7},(_,i)=>addDay(dkey(Date.now()),-i-1)),tot=k.map(x=>daySleep(x).reduce((a,b)=>a+b[1]-b[0],0)).filter(Boolean),fk=evs('feed').filter(e=>k.includes(dkey(e.t))).length,dk=evs('diaper').filter(e=>k.includes(dkey(e.t))).length,g=evs('grow').filter(e=>e.kg).at(-1),L=D.map(x=>x.lat).filter(x=>x!=null),md=evs('mood').filter(e=>k.includes(dkey(e.t)));
 return`${S.baby.name} · ${ageText()}\nSon ${D.length} gece (ebeveyn kaydı)\n\n24 saatte uyku: ${dur(avg(tot)||0)}\nGece uykusu: ${dur(avg(D.map(x=>x.total)))}\nGece uyanması: ${num(avg(D.map(x=>x.wakes)))} kez\nEn uzun kesintisiz: ${dur(avg(D.map(x=>x.longest)))}\nUykuya dalma: ${L.length?Math.round(avg(L))+' dk':'kayıt yok'}\nBeslenme (7 gün): ${fk}\nBez (7 gün): ${dk}${md.length?`\nÇok huysuz gün kaydı: ${md.filter(e=>e.v==3).length}/${md.length}`:''}${g?`\nSon kilo: ${num(g.kg,2)} kg (${new Date(g.t).toLocaleDateString('tr-TR')})`:''}\n\nGeceler:\n${D.map(x=>`${x.k}: ${hm(x.bed)}, ${dur(x.total)}, ${x.wakes} uyanma`).join('\n')}`}

/* ---------- tam ekran: rutin + gece ---------- */
function full(h){const f=$('#full');f.innerHTML=h;f.hidden=!h;document.body.classList.toggle('lock',!!h);wake(!!h)}
let wl;async function wake(on){if(window.Android)return Android.keepOn(on);try{if(on)wl??=await navigator.wakeLock.request('screen');else{await wl?.release();wl=null}}catch(e){wl=null}}
function vRoutine(){if(!rt)return;const r=ROUTINE[rt.i];full(`<div class="fs"><p class="mut">Adım ${rt.i+1} / ${ROUTINE.length}</p><h1>${r[0]}</h1><p class="huge" data-tick="${rt.t}">${dur(Date.now()-rt.t)}</p><p class="mut">yaklaşık ${r[1]} dk</p><p>${r[2]}</p><div class="fb">${btn('rnext',rt.i<ROUTINE.length-1?'Sıradaki':'Yatağına yattı','big')}${btn('rclose','Çık','ghost')}</div></div>`)}
function vNight(){const n=NIGHT[nt];full(`<div class="fs red"><p class="mut">Adım ${nt+1} / ${NIGHT.length}</p><h1>${n[0]}</h1><p>${n[1]}</p><div class="fb">${nt<3?btn('ncry','Ağlıyor: kucağıma alıyorum','big')+btn('nnext','Sıradaki','sec'):nt<5?btn('nnext','Sıradaki','big'):''}${btn('nslept','Tekrar uyudu',nt===5?'big':'sec')}${btn('nclose','Kapat','ghost')}</div></div>`)}

/* ---------- sakin ses ---------- */
const NS={on:0,a:null,to:0};
function noise(){if(NS.on){NS.a.pause();NS.on=0;clearTimeout(NS.to);return}
 if(!NS.a){const r=22050,n=r*12,f=r,x=new Float32Array(n+f);let b=0;for(let i=0;i<n+f;i++){b=.97*b+.1*(Math.random()*2-1);x[i]=b}
  for(let i=0;i<f;i++){const k=i/f;x[i]=x[i]*Math.sqrt(k)+x[n+i]*Math.sqrt(1-k)}
  const d=new DataView(new ArrayBuffer(44+n*2)),s=(o,t)=>[...t].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));s(0,'RIFF');d.setUint32(4,36+n*2,1);s(8,'WAVEfmt ');d.setUint32(16,16,1);d.setUint16(20,1,1);d.setUint16(22,1,1);d.setUint32(24,r,1);d.setUint32(28,r*2,1);d.setUint16(32,2,1);d.setUint16(34,16,1);s(36,'data');d.setUint32(40,n*2,1);for(let i=0;i<n;i++)d.setInt16(44+i*2,Math.max(-1,Math.min(1,x[i]*.7))*32767,1);
  NS.a=new Audio(URL.createObjectURL(new Blob([d],{type:'audio/wav'})));NS.a.loop=true;NS.a.ontimeupdate=()=>{if(NS.on&&Date.now()>NS.till){noise();render()}}}
 NS.till=Date.now()+30*MIN;NS.on=1;NS.a.play().catch(()=>{NS.on=0;toast('Ses başlatılamadı');render()})}

/* ---------- eylemler ---------- */
function fellAsleep(){if(sleeping())return;const e=add('sleep',{settle:S.settling?Math.round((Date.now()-S.settling)/MIN):undefined});S.settling=0;const n=nursing();if(n)put({...n,end:Date.now(),live:0});save();return e}
const A={
 settle(){S.settling=Date.now();save()},unsettle(){S.settling=0;save()},
 asleep(){const e=fellAsleep();render();if(e)askHow(e)},
 wake(){const e=sleeping();if(!e)return;const end=Date.now();if(end-e.t<MIN){put({...e,del:1});return toast('1 dakikadan kısa, kaydedilmedi')}put({...e,end});if(end-e.t>16*HR){render();editSleep({...e,end})}else toast('Uyandı: '+dur(end-e.t))},
 nurse(v){const n=nursing();if(n)put({...n,end:Date.now(),live:0});add('feed',{kind:v,live:1})},nurseEnd(){const n=nursing();if(n)put({...n,end:Date.now(),live:0})},
 bottle(){open('<h2>Biberon</h2>'+fld('Miktar (ml)','ml','text','','inputmode="numeric" autofocus')+saat()+ok,f=>{add('feed',{t:at(f),kind:'bib',ml:nf(f.get('ml'))})})},
 diaper(){open('<h2>Bez</h2>'+chips('k',DIAPER,'cis')+saat()+ok,f=>{add('diaper',{t:at(f),kind:f.get('k')})})},
 solid(){open('<h2>Ek gıda</h2>'+fld('Ne yedi?','txt','text','','maxlength="80"')+(ageM()<4?'<p class="mut">4 aydan önce ek gıda önerilmez; başlamadan doktoruna danış.</p>':'')+(ageM()<12?'<p class="mut">1 yaşından önce bal verme.</p>':'')+saat()+ok,f=>{add('feed',{t:at(f),kind:'ek',txt:f.get('txt')})})},
 mood(){open('<h2>Bugün nasıldı?</h2>'+chips('v',MOOD,1)+saat()+ok,f=>{const t=at(f),k=dkey(t),x=evs('mood').find(e=>dkey(e.t)===k);x?put({...x,t,v:+f.get('v')}):add('mood',{t,v:+f.get('v')})})},
 note(){open('<h2>Not</h2>'+fld('Not','txt','text','','required maxlength="200"')+saat()+ok,f=>{const t=new Date(day+'T'+f.get('at')).getTime();if(t>Date.now())return'Saat gelecekte olamaz.';add('note',{txt:f.get('txt'),t})})},
 manual(){manualSleep()},
 woke(){open('<h2>En son kaçta uyandı?</h2><p class="mut">Sabah kalkışı ya da son gündüz uykusundan uyanışı.</p>'+saat('Uyandı')+ok,f=>{const t=at(f);if(Date.now()-t>14*HR)return'14 saatten önce görünüyor, saati kontrol et.';S.woke=t;save()})},
 usual(){open('<h2>Genelde nasıl?</h2><p class="mut">Olmasını istediğin değil, son günlerde gerçekten uykuya daldığı saat.</p>'+fld('Gece uykusuna daldığı saat','bed','time',S.usual?.bed||'','required')+ok,f=>{const v=f.get('bed'),m=toNoon(v);if(m<300||m>870)return'Gece uykusu için 17.00 ile 02.30 arasında bir saat yaz.';S.usual={bed:v};save()})},manualNurse(){manualNurse()},grow(){growForm()},addSleep(){const b=day===dkey(Date.now())?Date.now()-HR:dstart(day)+14*HR;editSleep({id:uid(),type:'sleep',t:b-HR,end:b},1)},
 edit(v){const e=S.ev.find(x=>x.id===v);if(e)editEv(e)},del(v){const e=S.ev.find(x=>x.id===v);if(e){put({...e,del:1});close();toast('Silindi')}},
 dprev(){day=addDay(day,-1)},dnext(){if(day<dkey(Date.now()))day=addDay(day,1)},sub(v){sub=v},msage(v){msAge=+v},
 planStart(){S.plan={start:dkey(Date.now())};save()},planStop(){if(confirm('Plan kapatılsın mı? Kayıtların kalır.')){S.plan=null;save()}},planBack(){S.plan.start=addDay(S.plan.start,1);if(S.plan.start>dkey(Date.now()))S.plan.start=dkey(Date.now());save()},
 routine(){rt={i:0,t:Date.now()};vRoutine()},rnext(){if(rt.i<ROUTINE.length-1){rt={i:rt.i+1,t:Date.now()};vRoutine()}else{rt=null;full('');add('routine');if(!sleeping())S.settling=Date.now();save();tab='bugun'}},rclose(){rt=null;full('')},
 night(){const e=sleeping();if(e){if(!confirm('Uyandı olarak kaydedilsin mi?'))return;A.wake()}nt=0;vNight()},nnext(){nt=Math.min(5,nt+1);vNight()},ncry(){nt=3;vNight()},nclose(){full('')},nslept(){full('');const e=fellAsleep();tab='bugun';render();if(e)askHow(e)},
 noise(){noise()},settings(){settings()},baby(){babyForm()},export(){exportFile()},import(){$('#file').click()},
 wipe(){if(confirm('Bu telefondaki tüm kayıtlar kalıcı olarak silinecek. Emin misin?')){localStorage.removeItem(KEY);location.reload()}},
 report(){shareText(report())},close(){close();if(!S.baby)babyForm(1)}};

function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)}
function theme(){const h=new Date().getHours(),n=S.theme==='gece'||(S.theme==='oto'&&(h>=19||h<7));document.documentElement.dataset.theme=n?'gece':'gun';$('meta[name=theme-color]').content=n?'#12131f':'#e9edf5'}
const TABS=[['bugun','Bugün','ev',vBugun],['uyku','Uyku','ay',vUyku],['gelisim','Gelişim','fidan',vGelisim],['kayit','Kayıtlar','grafik',vKayit],['rehber','Rehber','kitap',vRehber]];
let lastTab;function render(){theme();if(!S.baby){$('#app').innerHTML='';$('#nav').innerHTML='';return}
 $('#app').innerHTML=TABS.find(t=>t[0]===tab)[3]();$('#nav').innerHTML=TABS.map(t=>`<button data-tab="${t[0]}" ${t[0]===tab?'aria-current="page"':''}>${svg(t[2])}<span>${t[1]}</span></button>`).join('');if(lastTab!==tab)scrollTo(0,0);lastTab=tab}

document.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t){tab=t.dataset.tab;return render()}
 const g=e.target.closest('[data-bar]');if(g){const c=g.closest('.card');c.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));g.classList.add('sel');$('.read',c).textContent=g.dataset.bar;return}
 const a=e.target.closest('[data-a]');if(!a||!A[a.dataset.a])return;if(a.closest('form'))e.preventDefault();A[a.dataset.a](a.dataset.v);if(S.baby)render()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('li[data-a]'))e.target.click()});
document.addEventListener('change',e=>{if(e.target.dataset.ms){S.ms[e.target.dataset.ms]={d:e.target.checked?Date.now():0,u:Date.now()};save();render()}
 if(e.target.name==='theme'){S.theme=e.target.value;save();theme()}
 if(e.target.id==='file'){const f=e.target.files[0];e.target.value='';if(f)f.text().then(t=>{const n=merge(JSON.parse(t));if(S.baby)close();render();toast(n+' kayıt eklendi / güncellendi')}).catch(()=>toast('Dosya okunamadı: Ninni yedeği değil'))}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(!sheet)return close();const er=sheet(new FormData(f));if(er){let p=$('.err',f);if(!p){p=document.createElement('p');p.className='err';p.setAttribute('role','alert');f.querySelector('[value=ok]')?.before(p)}p.textContent=er;return}close();render()});
$('#sheet').addEventListener('cancel',e=>{if(!S.baby)e.preventDefault()});
setInterval(()=>{document.querySelectorAll('[data-tick]').forEach(x=>x.textContent=dur(Date.now()-x.dataset.tick))},5e3);
setInterval(()=>{if(tab==='bugun'&&!document.hidden)render()},6e4);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(S.baby)render();if(!$('#full').hidden){wl=null;wake(1)}}});
window.geri=()=>{if(!$('#full').hidden){rt=null;full('');return true}if($('#sheet').open&&S.baby){close();return true}if(tab!=='bugun'){tab='bugun';render();return true}return false};
render();if(!S.baby)babyForm(1);
if('serviceWorker'in navigator&&!window.Android){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)toast('Yeni sürüm hazır, bir sonraki açılışta gelir')})}
