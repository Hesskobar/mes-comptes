// Stockage : IndexedDB, sur cet appareil. Seules des données chiffrées y sont écrites.
(()=>{const open=new Promise((ok,no)=>{const r=indexedDB.open('mes-comptes',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});open.catch(()=>{});
const tx=async(mode,f)=>{const d=await open;return new Promise((ok,no)=>{const t=d.transaction('docs',mode,mode==='readwrite'?{durability:'strict'}:undefined),q=f(t.objectStore('docs'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error||Error('idb'))})};
const snap=(id,v)=>({id,exists:v!==undefined,data:()=>v,metadata:{fromCache:false}}),subs=[];
const all=async()=>{const k=await tx('readonly',s=>s.getAllKeys()),v=await tx('readonly',s=>s.getAll());return{docs:k.map((x,i)=>snap(x,v[i])),metadata:{fromCache:false}}};
const tell=async()=>{const s=await all();subs.forEach(f=>f(s))};
const db={doc:p=>{const id=p.split('/')[3];return{get:async()=>snap(id,await tx('readonly',s=>s.get(id))),set:async v=>{await tx('readwrite',s=>s.put(v,id));await tell()},delete:async()=>{await tx('readwrite',s=>s.delete(id));await tell()}}},
collection:()=>({onSnapshot:(f,no)=>{subs.push(f);all().then(f,no)}})};
const downloads={save:async({filename,data})=>{const f=new File([data],filename,{type:'application/json'});
if(navigator.canShare?.({files:[f]})&&/iPhone|iPad|Macintosh.*Mobile/.test(navigator.userAgent))return navigator.share({files:[f]});
const u=URL.createObjectURL(f),l=document.createElement('a');l.href=u;l.download=filename;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}};
window.claude={use:async n=>({db,downloads,user:{id:async()=>'moi'}})[n]||null};navigator.storage?.persist?.().catch(()=>{})})();

{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const CATS=['Courses','Restaurant','Transport','Sorties','Achats','Santé','Voyages','Cadeaux','Épargne','Autre'],FIX='Frais fixes';
const LOOK={'Frais fixes':['#b9a5ff','<path d="M5 9a7.5 7.5 0 0 1 13-2l1.500 2M19.500 4.500V9H15M19 15a7.500 7.500 0 0 1-13 2l-1.500-2M4.500 19.500V15H9"/>'],Revenu:['#9fe3b4','<path d="M12 4v13M6.500 11.500 12 17l5.500-5.500M5 20.500h14"/>'],
Courses:['#ffd36b','<path d="M4 9.500h16l-1.800 9.500H5.800zM8 9.500 11 4M16 9.500 13 4M9.500 13v3M14.500 13v3"/>'],Restaurant:['#ffab8f','<path d="M7 4v16M4.500 4v4.500a2.500 2.500 0 0 0 5 0V4M16.500 20v-7M16.500 13c-2 0-2.500-2-2.500-4 0-3 1-5 2.500-5z"/>'],
Transport:['#94cbff','<path d="M4 16v-4l2-5.500h12l2 5.500v4zM4 12h16M6.500 16v2.500M17.500 16v2.500"/>'],Sorties:['#ff9fc6','<path d="M4 7.500h16v3a1.700 1.700 0 0 0 0 3.300v3H4v-3a1.700 1.700 0 0 0 0-3.300zM14 8v8.500" />'],
Achats:['#f5b5f0','<path d="M5.500 8.500h13l1 11.500h-15zM9 11V7a3 3 0 0 1 6 0v4"/>'],Santé:['#ff9c9c','<path d="M12 19.500S4.500 15 4.500 9.700A3.900 3.900 0 0 1 12 8a3.900 3.900 0 0 1 7.500 1.700C19.500 15 12 19.500 12 19.500z"/>'],
Voyages:['#8fe0dc','<path d="M5 8.500h14V19H5zM9 8.500V5h6v3.500M9 12v3.500M15 12v3.500"/>'],Cadeaux:['#ffc08a','<path d="M5 11h14v9H5zM4 7.500h16V11H4zM12 7.500V20M12 7.500C9 7.500 7.500 6.500 8 5s3-1 4 2.500c1-3.500 3.500-4 4-2.500s-1 2.500-4 2.500z"/>'],
'Épargne':['#c3e27c','<circle cx="12" cy="12" r="7.500"/><path d="M14.800 9.300a3.700 3.700 0 1 0 0 5.400M7.800 11h4.700M7.800 13.200h4.700"/>'],Autre:['#d3cbd0','<path d="M6 12h.01M12 12h.01M18 12h.01"/>']};
const COL={peche:['Pêche','#ffc2a6','#ff6b3d'],soleil:['Soleil','#ffdc70','#ff9f1c'],menthe:['Menthe','#b4ecd0','#1fb978'],ciel:['Ciel','#b8ddff','#2f86ff'],lilas:['Lilas','#d3c4ff','#8257ff']};
const p2=n=>String(n).padStart(2,'0');
const iso=(d=new Date())=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const shift=(m,k)=>{const[y,n]=m.split('-').map(Number);return iso(new Date(y,n-1+k,1)).slice(0,7)};
const last=m=>{const[y,n]=m.split('-').map(Number);return new Date(y,n,0).getDate()};
const name=(m,o)=>new Date(+m.slice(0,4),+m.slice(5)-1,1).toLocaleDateString('fr-FR',o);
const eur=(c,sign)=>(sign&&c>0?'+':'')+(c/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:c%100?2:0,maximumFractionDigits:2});
const parse=v=>{v=v.replace(/[\s€]/g,'');if(v.includes(','))v=v.replace(/\./g,'').replace(',','.');return/^\d*\.?\d{0,2}$/.test(v)&&/\d/.test(v)?Math.round(v*100):NaN};
const uid=()=>'o'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const KEY='mes-comptes-v1',local=!window.claude?.use;
// Chiffrement : code -> PBKDF2 -> clé qui protège une clé aléatoire, laquelle chiffre chaque opération (AES-GCM).
const te=new TextEncoder(),S=globalThis.crypto?.subtle,ITER=600000;
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),un=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const aes=(k)=>S.importKey('raw',k,'AES-GCM',false,['encrypt','decrypt']);
const seal=async(k,id,bytes)=>{const iv=rnd(12);return{v:1,iv:b64(iv),ct:b64(await S.encrypt({name:'AES-GCM',iv,additionalData:te.encode(id)},k,bytes))}};
const unseal=(k,id,o)=>S.decrypt({name:'AES-GCM',iv:un(o.iv),additionalData:te.encode(id)},k,un(o.ct));
const enc=(k,id,o)=>seal(k,id,te.encode(JSON.stringify(o)));
const dec=async(k,id,o)=>JSON.parse(new TextDecoder().decode(await unseal(k,id,o)));
const kek=async(code,salt,iter)=>S.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:iter},await S.importKey('raw',te.encode(code.normalize('NFKC').trim()),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const isMeta=o=>o&&typeof o.salt==='string'&&typeof o.ct==='string'&&typeof o.iv==='string'&&o.iter>=100000&&o.iter<=5000000;
const newMeta=async code=>{const salt=rnd(16);return{...await seal(await kek(code,salt,ITER),'meta',rnd(32)),salt:b64(salt),iter:ITER}};
const openMeta=async(code,o)=>aes(await unseal(await kek(code,un(o.salt),o.iter),'meta',o));
const isEnc=o=>o&&typeof o.iv==='string'&&typeof o.ct==='string';
// Face ID : une clé d'accès (WebAuthn PRF) fournit un secret qui protège, lui aussi, la clé de chiffrement.
const canFace=!!(self.PublicKeyCredential&&navigator.credentials?.create);let step=null,len=0;
const fkey=async out=>S.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:te.encode('mes-comptes face')},await S.importKey('raw',out,'HKDF',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const ask=async(id,salt)=>{const c=await navigator.credentials.get({publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id}],userVerification:'required',extensions:{prf:{eval:{first:salt}}}}});const o=c.getClientExtensionResults().prf?.results?.first;if(!o)throw Error('prf');return o};
async function faceOn(code){
 if(!step){const o=raw.meta;let dek;try{dek=await unseal(await kek(code,un(o.salt),o.iter),'meta',o)}catch{throw Error('code')}
  const salt=rnd(32),c=await navigator.credentials.create({publicKey:{challenge:rnd(32),timeout:90000,hints:['client-device'],rp:{name:'Mes comptes'},user:{id:rnd(16),name:'Mes comptes',displayName:'Mes comptes'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'required',userVerification:'required'},extensions:{prf:{eval:{first:salt}}}}});
  const x=c.getClientExtensionResults().prf;if(!x||!x.enabled&&!x.results)throw Error('prf');step={dek,salt,id:new Uint8Array(c.rawId),out:x.results?.first}}
 let out=step.out;if(!out)try{out=await ask(step.id,step.salt)}catch(e){throw e.message==='prf'?e:Error('again')}
 const f={...await seal(await fkey(out),'fid',step.dek),id:b64(step.id),salt:b64(step.salt)};await unseal(await fkey(out),'fid',f);
 await db.doc(base+'/meta').set({...raw.meta,fid:f});step=null}
let key=null,raw={},pend=0,turn=0,gmode='',gfile=null,away=0;
let items={},ready=false,m=iso().slice(0,7),filter=null,view='home',ed=null,db=null,base='',undo=null,tt;

const isPref=o=>o?.k==='p'&&typeof o.name==='string'&&o.name.length<=20&&o.col in COL;
const valid=o=>isPref(o)||o&&(o.s==='in'||o.s==='out')&&Number.isSafeInteger(o.a)&&o.a>0&&typeof o.n==='string'&&typeof o.c==='string'&&
 (o.k==='t'?/^\d{4}-\d\d-\d\d$/.test(o.d):o.k==='f'&&o.day>=1&&o.day<=31&&/^\d{4}-\d\d$/.test(o.from)&&(o.to===null||/^\d{4}-\d\d$/.test(o.to)));
const monthOf=q=>{const r=[];for(const[id,o]of Object.entries(items)){
  if(o.k==='t'){if(o.d.slice(0,7)===q)r.push({...o,id})}
  else if(o.k==='f'&&o.from<=q&&(!o.to||o.to>=q))r.push({...o,id,d:q+'-'+p2(Math.min(o.day,last(q)))})}
 return r};
const sum=(l,f)=>l.reduce((t,o)=>t+(f(o)?o.a:0),0);

// Tout frais fixe porte le même tag ; une ancienne catégorie disparue devient « Autre ».
const cat=o=>o.s==='in'?'Revenu':o.k==='f'?FIX:CATS.includes(o.c)?o.c:'Autre';
const ico=c=>`<span class="ico" style="background:${LOOK[c][0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${LOOK[c][1]}</svg></span>`;
const dayName=d=>{const t=iso(),y=new Date();y.setDate(y.getDate()-1);if(d===t)return'Aujourd’hui';if(d===iso(y))return'Hier';const x=new Date(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8)).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric'});return x[0].toUpperCase()+x.slice(1)};
const row=(o,sub)=>`<button class="row" data-id="${esc(o.id)}">${ico(cat(o))}<span><b>${esc(o.n||cat(o))}</b><small>${esc(sub)}</small></span><span class="num ${o.s}">${o.s==='in'?'+':''}${eur(o.a)}</span></button>`;
const when=o=>o.d>iso()?'Le '+ +o.d.slice(8)+', à venir':'Le '+ +o.d.slice(8)+', passé';
const byDay=(a,b)=>a.d<b.d?-1:a.d>b.d?1:0;
function paint(){const p=items.oprefs,c=COL[p?.col]||COL[remember()]||COL.peche,st=document.documentElement.style;st.setProperty('--c',c[1]);st.setProperty('--l',c[2]);document.querySelector('meta[name=theme-color]').content=c[1];
 $('face').hidden=!canFace||!key;$('face').textContent=raw.meta?.fid?'Désactiver Face ID':'Activer Face ID';
 $('hello').textContent=p?.name?'Bonjour '+p.name:'Bonjour';if(document.activeElement!==$('pn'))$('pn').value=p?.name||'';
 for(const b of $('cols').children)b.setAttribute('aria-pressed',COL[b.dataset.k]===c)}
function remember(k){try{if(k)localStorage.setItem('mc-col',k);return localStorage.getItem('mc-col')}catch{}}
function go(v){view=v;for(const s of document.querySelectorAll('[data-v]'))s.hidden=s.dataset.v!==v;for(const b of document.querySelectorAll('#bar [data-go]')){if(b.dataset.go===v)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 document.body.classList.toggle('sub',v!=='home');$('nav').hidden=v==='set';scrollTo(0,0)}
function render(){
 paint();const now=iso().slice(0,7),l=monthOf(m),inn=sum(l,o=>o.s==='in'),fx=l.filter(o=>o.s==='out'&&o.k==='f').sort(byDay),fix=sum(fx,()=>1),out=sum(l,o=>o.s==='out'),rest=inn-out;
 const t=name(m,{month:'long',year:'numeric'});$('month').textContent=t[0].toUpperCase()+t.slice(1);
 $('today').hidden=m===now;$('add').disabled=!ready;if(!ready)return;
 $('lab').textContent=rest<0?'Tu dépasses de':m<now?'Il t’est resté':m>now?'Il te restera':'Il te reste';
 $('rest').textContent=eur(Math.abs(rest));$('rest').classList.toggle('long',$('rest').textContent.length>8);
 const left=last(m)-new Date().getDate()+1,next=fx.filter(o=>o.d>iso()),wait=sum(next,()=>1);
 $('day').innerHTML=!l.length?'Ajoute ton premier revenu pour commencer.':m===now&&rest>0?`<b class="num">${eur(Math.floor(rest/left/100)*100)} par jour</b> jusqu’au ${last(m)}`:rest<0?'Tes dépenses dépassent tes revenus.':'';
 const lv=inn?Math.max(0,Math.min(1,rest/inn)):0;$('liq').style.transform=`translateY(${108-lv*100}px)`;
 $('mouth').setAttribute('d',!l.length||lv>.25?'M60 104q10 10 20 0':rest>=0?'M61 107h18':'M60 110q10-9 20 0');
 $('jar').setAttribute('aria-label',inn?`Bocal rempli à ${Math.round(lv*100)} % : la part de tes revenus qu’il te reste`:'Bocal vide');
 $('tin').textContent=eur(inn);$('tfix').textContent=eur(fix);$('tvar').textContent=eur(out-fix);
 // Accueil
 if(filter&&!l.some(o=>o.s==='out'&&cat(o)===filter))filter=null;
 $('nextS').hidden=!!filter||!next.length||m!==now;$('nextT').textContent=eur(wait)+' déjà déduits';
 $('nxt').innerHTML=next.slice(0,3).map(o=>row(o,'Le '+ +o.d.slice(8))).join('')+(next.length>3?`<button class="more" data-go="fix">Voir les ${next.length} frais à venir</button>`:'');
 const V=l.filter(o=>o.k==='t'||o.s==='in').filter(o=>!filter||o.s==='out'&&cat(o)===filter).sort((a,b)=>byDay(b,a)||(a.id<b.id?1:-1));let dd='';
 $('var').innerHTML=V.map(o=>{const h=o.d!==dd?`<h3>${dayName(o.d)}</h3>`:'';dd=o.d;return h+row(o,o.s==='in'?(o.k==='f'?'Revenu, chaque mois':'Revenu'):cat(o))}).join('')||'<p class="empty">Rien de noté ce mois-ci. Touche + pour ajouter une dépense ou un revenu.</p>';
 $('varT').textContent=filter||'Opérations';$('clear').hidden=!filter;
 // Frais fixes
 $('fT').textContent=eur(fix);const gone=fix-(m===now?wait:m>now?fix:0);$('fG').style.width=(fix?gone/fix*100:0)+'%';
 $('fS').textContent=!fx.length?'':gone===fix?'Tout est passé ce mois-ci.':gone?`${eur(gone)} passés, ${eur(fix-gone)} à venir`:`${eur(fix)} à venir`;$('fB').hidden=!fx.length;
 $('fix').innerHTML=fx.map(o=>row(o,when(o))).join('')||'<p class="empty">Loyer, abonnements, assurance… Note-les une fois, ils reviennent tout seuls chaque mois.</p>';
 // Bilan
 const by={};for(const o of l)if(o.s==='out')by[cat(o)]=(by[cat(o)]||0)+o.a;const C=Object.entries(by).sort((a,b)=>b[1]-a[1]);let at=0;
 $('ring').hidden=$('catH').hidden=!C.length;$('noC').hidden=!!C.length;$('ring').style.background=`conic-gradient(${C.map(([c,v])=>{const s=at;at+=v/out*100;return`${LOOK[c][0]} ${s}% ${at}%`}).join()||'#0000 0 100%'})`;$('rT').textContent=eur(out);
 $('cats').innerHTML=C.map(([c,v])=>`<button class="row" data-c="${c}">${ico(c)}<span><b>${c}</b><small>${Math.round(v/out*100)} % des dépenses</small></span><span class="num">${eur(v)}</span></button>`).join('');
 const H=[5,4,3,2,1,0].map(k=>{const q=shift(m,-k);return[q,sum(monthOf(q),o=>o.s==='out')]}),mx=Math.max(1,...H.map(h=>h[1]));
 $('hisS').hidden=H.filter(h=>h[1]).length<2;
 $('his').innerHTML=H.map(([q,v])=>`<button data-m="${q}" ${q===m?'aria-current="true"':''} aria-label="${name(q,{month:'long'})}, ${eur(v)}"><span class="num">${v?eur(Math.round(v/100)*100):''}</span><i style="height:${v?Math.max(4,v/mx*120):2}px"></i><span>${name(q,{month:'short'})}</span></button>`).join('');
}

function toast(msg,u){clearTimeout(tt);$('toast').hidden=false;$('toast').firstChild.textContent=msg;undo=u||null;$('toast').lastChild.hidden=!u;tt=setTimeout(()=>$('toast').hidden=true,7000)}
function fail(t){$('err').textContent=t;$('err').hidden=false}
let q=Promise.resolve();
// ops : [[id, opération ou null]]. Renvoie l'inverse, pour Annuler.
function apply(ops){
 const inv=ops.map(([id])=>[id,items[id]||null]).reverse();
 const put=l=>l.forEach(([id,o])=>{if(o)items[id]=o;else delete items[id]});
 put(ops);
 if(local){try{localStorage.setItem(KEY,JSON.stringify(items))}catch{fail('Ton navigateur refuse d’enregistrer. Sauvegarde tes comptes dans un fichier avant de fermer.')}}
 else{const k=key;pend++;q=q.then(async()=>{for(const[id,o]of ops){const r=db.doc(base+'/'+id);await(o?r.set(await enc(k,id,o)):r.delete())}}).catch(()=>{if(key===k){put(inv);render();toast('Échec de l’enregistrement. Recommence.')}}).finally(()=>{pend--;refresh()})}
 render();return inv}
const act=(ops,msg)=>{const inv=apply(ops);toast(msg,()=>{apply(inv);$('toast').hidden=true})};

const seg=v=>document.querySelector(`[name=s][value=${v}]`),val=n=>document.querySelector(`[name=${n}]:checked`)?.value;
function sync(){const s=val('s');$('cf').hidden=s!=='out';$('rl').hidden=s!=='in';$('fh').hidden=s!=='fix';$('n').placeholder=s==='fix'?'Loyer, abonnement, assurance…':s==='in'?'Salaire, remboursement…':'Facultatif'}
function open(o){
 ed=o.id||null;const old=items[ed];$('ft').textContent=old?'Modifier':'Ajouter';
 seg(o.s==='out'&&o.k==='f'?'fix':o.s||'out').checked=true;const c0=old?cat(o):'Courses';for(const e of document.getElementsByName('c'))e.checked=e.value===(CATS.includes(c0)?c0:'Courses');
 $('a').value=o.a||'';$('n').value=o.n||'';$('d').value=o.d;$('r').checked=old?o.k==='f':true;$('bad').hidden=true;
 $('del').hidden=!old;$('del').textContent=old?.k==='f'&&old.from<m?'Arrêter à partir de ce mois':'Supprimer';
 sync();$('dlg').showModal();$('a').focus()}
const day=()=>m===iso().slice(0,7)?iso():m+'-01';
// Une opération fixe modifiée ou arrêtée ne change jamais les mois passés.
const drop=(id,from)=>{const o=items[id];return o.k==='f'&&o.from<from?[id,{...o,to:shift(from,-1)}]:[id,null]};

$('cc').innerHTML=CATS.map(c=>`<label><input type="radio" name="c" value="${c}">${ico(c)}<span>${c}</span></label>`).join('');
$('cols').innerHTML=Object.entries(COL).map(([k,c])=>`<button data-k="${k}" style="--k:${c[1]};--j:${c[2]}"><i></i>${c[0]}</button>`).join('');
const pref=x=>apply([['oprefs',{k:'p',name:'',col:remember()in COL?remember():'peche',...items.oprefs,...x}]]);
$('cols').onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k&&ready){remember(k);pref({col:k})}};
$('pn').onchange=()=>ready&&pref({name:$('pn').value.trim().slice(0,20)});$('pf').onsubmit=e=>{e.preventDefault();$('pn').blur()};
document.addEventListener('click',e=>{const v=e.target.closest('[data-go]')?.dataset.go;if(v){filter=null;render();go(v)}});
$('addF').onclick=()=>open({d:day(),s:'out',k:'f'});
$('add').onclick=()=>open(view==='fix'?{d:day(),s:'out',k:'f'}:{d:day()});
$('prev').onclick=()=>{m=shift(m,-1);render()};$('next').onclick=()=>{m=shift(m,1);render()};$('today').onclick=()=>{m=iso().slice(0,7);render()};
for(const i of['fix','var','nxt'])$(i).onclick=e=>{const id=e.target.closest('[data-id]')?.dataset.id,o=id&&monthOf(m).find(x=>x.id===id);if(o)open({...o,a:(o.a/100).toFixed(o.a%100?2:0).replace('.',',')})};
$('cats').onclick=e=>{const c=e.target.closest('[data-c]')?.dataset.c;if(!c)return;if(c===FIX)return go('fix');filter=c;render();go('home');$('varT').scrollIntoView({block:'center'})};
$('clear').onclick=()=>{filter=null;render()};
$('his').onclick=e=>{const x=e.target.closest('[data-m]')?.dataset.m;if(x){m=x;render()}};
$('x').onclick=()=>{document.activeElement?.blur();$('dlg').close()};$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};
$('form').onchange=sync;
$('toast').lastChild.onclick=()=>undo?.();
$('del').onclick=()=>{const f=items[ed]?.k==='f'&&items[ed].from<m;if(items[ed])act([drop(ed,m)],f?'Arrêté à partir de ce mois':'Supprimé');$('dlg').close()};
$('form').onsubmit=e=>{e.preventDefault();
 const a=parse($('a').value),d=$('d').value,ty=val('s'),s=ty==='in'?'in':'out',r=ty==='fix'||ty==='in'&&$('r').checked,bad=!(a>0)?'Indique un montant, par exemple 42,50.':!/^\d{4}-\d\d-\d\d$/.test(d)?'Choisis une date.':'';
 $('bad').textContent=bad;$('bad').hidden=!bad;if(bad)return;
 const q=d.slice(0,7),old=items[ed],b={s,a,n:$('n').value.trim(),c:s==='in'?'Revenu':ty==='fix'?FIX:val('c')||'Autre'};
 // Un jour 31 affiché au 28 ou au 30 garde son jour d'origine.
 const keep=old?.k==='f'&&+d.slice(8)===last(q)&&old.day>last(q)?old.day:+d.slice(8);
 const o=r?{...b,k:'f',day:keep,from:q,to:old?.k==='f'&&old.to>=q?old.to:null}:{...b,k:'t',d};
 const ops=[];let id=ed&&old?ed:uid();
 if(old?.k==='f'){const x=drop(ed,r?q:m);if(x[1]){ops.push(x);id=uid()}}
 ops.unshift([id,o]);
 act(ops,'Enregistré');document.activeElement?.blur();m=q;filter=null;render();$('dlg').close()};
$('exp').onclick=async()=>{if(!ready)return;const filename='mes-comptes-'+iso()+'.json';
 try{const data=JSON.stringify(local?{app:KEY,items}:{app:KEY,enc:1,meta:(({fid,...x})=>x)(raw.meta),items:Object.fromEntries(await Promise.all(Object.entries(items).map(async([id,o])=>[id,await enc(key,id,o)])))},null,1);
 if(local){const u=URL.createObjectURL(new Blob([data],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=filename;l.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}
 else{const w=await claude.use('downloads');if(!w)throw 0;await w.save({filename,data})}}catch{toast('Le fichier n’a pas été enregistré.')}};
$('imp').onclick=()=>ready&&$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const j=JSON.parse(await f.text());if(j.app!==KEY)throw 0;if(j.enc){if(!isMeta(j.meta)||!j.items)throw 0;gfile=j;gate('file')}else restore(j.items)}catch{toast('Ce fichier n’est pas une sauvegarde de Mes comptes.')}};

function restore(l){const ops=Object.entries(l).filter(([id,o])=>/^o[a-z0-9]+$/.test(id)&&valid(o));if(!ops.length)throw 0;act(ops,ops.filter(x=>x[1].k!=='p').length+' opérations restaurées')}
const plain=()=>Object.fromEntries(Object.entries(raw).filter(([id,o])=>id!=='meta'&&valid(o)));
function gate(mode){
 if(!mode||mode!=='face')step=null;
 gmode=mode;const n=Object.keys(plain()).length;if(!mode)document.activeElement?.blur();$('gate').hidden=!mode;$('code').value=$('code2').value='';len=0;$('gbad').hidden=true;see(false);
 if(!mode)return;const set=mode==='set';
 $('gt').textContent=set?'Choisis ton code secret':mode==='file'?'Fichier chiffré':mode==='face'?'Activer Face ID':'Mes comptes';
 $('gp').textContent=set?'Il chiffre tes comptes sur cet appareil et reste ta clé de secours, même avec Face ID. Si tu l’oublies, personne ne pourra les récupérer : note-le dans Mots de passe.':mode==='face'?'Tape ton code une dernière fois. L’iPhone va ensuite créer une clé d’accès : enregistre-la dans l’app Mots de passe d’Apple, pas dans Bitwarden ni une autre app.':mode==='file'?'Tape le code qui protégeait tes comptes quand tu as fait cette sauvegarde.':'Tape ton code secret pour ouvrir tes comptes.';
 $('g2').hidden=!set;$('gcopy').hidden=!set||!n;$('gno').hidden=mode!=='file'&&mode!=='face';const fc=mode==='open'&&canFace&&!!raw.meta?.fid;$('gface').hidden=!fc;$('inst').hidden=true;for(const i of['g1','gsee','gok'])$(i).hidden=false;
 $('code').autocomplete=set?'new-password':'current-password';$('gok').textContent=set?'Chiffrer mes comptes':mode==='file'?'Restaurer':mode==='face'?'Continuer':'Ouvrir';
 if(!S){$('gbad').textContent='Ce navigateur ne permet pas le chiffrement. Mets-le à jour.';$('gbad').hidden=false}
 $('gok').disabled=!S;if(!set&&!fc)$('code').focus();
 if(set&&/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone&&!here){$('gt').textContent='Installe d’abord l’appli';$('gp').textContent='Tes comptes seront rangés dans l’appli installée, pas dans Safari.';$('inst').hidden=false;for(const i of['g1','g2','gsee','gok','gcopy'])$(i).hidden=true}}
let here=false;$('ghere').onclick=()=>{here=true;gate('set')};
$('face').onclick=async()=>{if(!raw.meta?.fid)return gate('face');const{fid,...x}=raw.meta;await db.doc(base+'/meta').set(x);render();toast('Face ID désactivé. Tu peux aussi supprimer la clé dans Mots de passe.')};
$('gface').onclick=async()=>{const f=raw.meta?.fid;if(!f)return;$('gbad').hidden=true;$('gface').disabled=true;
 try{const k=await aes(await unseal(await fkey(await ask(un(f.id),un(f.salt))),'fid',f));await convert(k);key=k;gate('');await refresh()}
 catch{$('gbad').textContent='Face ID n’a pas abouti. Réessaie, ou tape ton code.';$('gbad').hidden=false}finally{$('gface').disabled=false}};
function see(v){for(const i of['code','code2'])$(i).type=v?'text':'password';$('gsee').textContent=v?'Masquer le code':'Afficher le code'}
// Un gestionnaire de mots de passe (Bitwarden, Apple…) remplit le code d'un coup : on ouvre alors sans attendre.
$('code').oninput=()=>{const n=$('code').value.length;if(gmode==='open'&&n-len>=8&&!$('gok').disabled)setTimeout(()=>{if(gmode==='open'&&$('code').value)$('gf').requestSubmit()},150);len=n};
$('gsee').onclick=()=>see($('code').type==='password');
$('gno').onclick=()=>{gfile=null;gate('')};
$('gcopy').onclick=async()=>{try{const w=await claude.use('downloads');if(!w)throw 0;await w.save({filename:'mes-comptes-non-chiffre-'+iso()+'.json',data:JSON.stringify({app:KEY,items:plain()},null,1)})}catch{$('gbad').textContent='La copie n’a pas été enregistrée.';$('gbad').hidden=false}};
async function refresh(){
 if(!key||pend)return;const k=key,me=++turn,out={};let bad=0;
 for(const[id,o]of Object.entries(raw)){if(id==='meta')continue;
  try{const x=isEnc(o)?await dec(k,id,o):o;if(!valid(x))throw 0;out[id]=x}catch{bad++}}
 if(me!==turn||key!==k||pend)return;
 items=out;ready=true;$('err').hidden=true;if(bad)fail(bad+' opération(s) illisible(s). Elles n’ont pas été supprimées.');render()}
// Remplace chaque opération encore en clair par sa version chiffrée, après avoir vérifié qu'elle se relit.
async function convert(k){for(const[id,o]of Object.entries(plain())){const e=await enc(k,id,o);if(JSON.stringify(await dec(k,id,e))!==JSON.stringify(o))throw 0;await db.doc(base+'/'+id).set(e);raw={...raw,[id]:e}}}
function lock(){if(local||!key)return;key=null;turn++;items={};ready=false;filter=null;undo=null;ed=null;$('toast').hidden=true;if($('dlg').open)$('dlg').close();
 for(const i of['a','n'])$(i).value='';for(const i of['fix','var','nxt','cats','his','tin','tfix','tvar','day','fT','fS','rT','nextT'])$(i).textContent='';$('rest').textContent='…';$('liq').style.transform='translateY(108px)';$('jar').setAttribute('aria-label','Bocal');$('pn').value='';go('home');gfile=null;render();gate('open')}
$('lock').onclick=lock;
// Verrouillage : 30 s après être sorti de l'appli, ou 3 min sans y toucher. Le contenu est masqué dès qu'on en sort.
let used=Date.now(),out=0;for(const t of['pointerdown','keydown','scroll'])addEventListener(t,()=>{used=Date.now()},{capture:true,passive:true});
const idle=()=>{if(key&&(document.hidden?Date.now()-away>=30000:Date.now()-used>=180000))lock()};setInterval(idle,5000);
document.addEventListener('visibilitychange',()=>{document.documentElement.classList.toggle('away',document.hidden);
 if(document.hidden){away=Date.now();clearTimeout(out);out=setTimeout(idle,30500)}else{if(away&&Date.now()-away>=30000)lock();used=Date.now()}});
addEventListener('pageshow',()=>document.documentElement.classList.toggle('away',document.hidden));
$('gf').onsubmit=async e=>{e.preventDefault();if($('gok').disabled)return;
 const c=$('code').value,mode=gmode,say=t=>{$('gbad').textContent=t;$('gbad').hidden=!t};
 if(mode==='set'&&c.trim().length<12)return say('Choisis au moins 12 caractères, par exemple quatre mots sans rapport.');
 if(mode==='set'&&c!==$('code2').value)return say('Les deux codes sont différents.');
 if(!c&&!step)return say('Tape ton code.');
 say('');const lab=$('gok').textContent;$('gok').disabled=true;$('gok').textContent='Un instant…';
 try{
  if(mode==='file'){const k=await openMeta(c,gfile.meta),l={};for(const[id,o]of Object.entries(gfile.items))l[id]=await dec(k,id,o);gfile=null;gate('');restore(l);return}
  if(mode==='face'){await faceOn(c);gate('');render();toast('Face ID est activé');return}
  let meta=raw.meta;
  if(mode==='set'){const ref=db.doc(base+'/meta'),s=await ref.get();
   if(s.metadata?.fromCache)throw Error('net');
   if(s.exists){raw={...raw,meta:s.data()};gate('open');return say('Un code existe déjà, choisi sur un autre appareil. Tape celui-là.')}
   const fresh=await newMeta(c);await openMeta(c,fresh);await ref.set(fresh);const back=await ref.get();if(!back.exists)throw Error('net');meta=back.data();raw={...raw,meta}}
  let k;try{k=await openMeta(c,meta)}catch{throw Error('code')}
  try{await convert(k)}catch{throw Error('net')}
  key=k;gate('');await refresh()
 }catch(x){if(mode==='face'){if(x.message==='again'){$('gok').dataset.t='Confirmer avec Face ID';return say('Encore une étape : touche le bouton pour confirmer.')}return say(x.message==='code'?'Ce n’est pas le bon code.':x.message==='prf'?'Cette clé d’accès ne permet pas de chiffrer. Recommence en choisissant Mots de passe (Apple), ou laisse Bitwarden remplir ton code à l’ouverture. Pour Face ID, il faut aussi iOS 18 ou plus récent.':'Face ID n’a pas été activé. Réessaie en choisissant Mots de passe (Apple).')}
  say(x.message==='net'?'L’enregistrement a échoué, rien n’est perdu. Recommence.':mode==='set'?'Le chiffrement a échoué, rien n’est perdu. Recommence.':'Ce n’est pas le bon code.');
  if(mode==='set'&&raw.meta){gate('open');say('L’opération a été interrompue. Retape ton code pour terminer.')}}
 finally{$('gok').disabled=false;if(gmode===mode)$('gok').textContent=$('gok').dataset.t||lab;delete $('gok').dataset.t}};
async function start(h){
 if(h?.m)m=h.m;go(['fix','sum','set'].includes(h?.v)?h.v:'home');render();
 if(local){$('where').textContent='Tes comptes restent dans ce navigateur, sur cet appareil. Pense à les sauvegarder de temps en temps.';
  try{const j=JSON.parse(localStorage.getItem(KEY)||'{}');items=Object.fromEntries(Object.entries(j).filter(x=>valid(x[1])))}catch{fail('Ton navigateur bloque l’enregistrement sur cet appareil.')}
  ready=true;return render()}
 $('where').textContent='Tes comptes sont chiffrés et restent sur cet appareil : rien n’est envoyé en ligne. Pense à faire une sauvegarde chaque mois, car supprimer l’appli efface tout.';$('lock').hidden=false;
 const no=()=>{if(!ready)fail('Tes comptes ne se chargent pas. Ferme l’appli et rouvre-la.')},t=setTimeout(no,10000);
 try{const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]),id=await u?.id();if(!d||!id)throw 0;db=d;base='data/users/'+id;
  db.collection(base).onSnapshot(s=>{if(!ready&&s.metadata?.fromCache&&!s.docs.length)return;clearTimeout(t);
   raw=Object.fromEntries(s.docs.map(x=>[x.id,x.data()]));$('err').hidden=true;
   if(key)refresh();else if(isMeta(raw.meta)){if(gmode!=='open'&&!$('gok').disabled)gate('open')}else if(!gmode&&!s.metadata?.fromCache)gate(raw.meta?'open':'set')},()=>{clearTimeout(t);no()})}
 catch{clearTimeout(t);no()}}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({m,v:view}));
hot?.ready?hot.ready(start):start(hot?.data);
}

// iOS laisse parfois la page décalée quand le clavier se referme : on la recale.
document.addEventListener('focusout',()=>{for(const t of[80,350])setTimeout(()=>{if(!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName))scrollTo(scrollX,scrollY)},t)});

if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
