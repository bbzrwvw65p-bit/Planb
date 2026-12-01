/* Plan B 8.0.3 · lista aprobada por Joel (1 dic 2026). Ver planb8-work/lista-803.md.
   Migración con copia previa (planb-premig803): no se borra nada; lo que cambia de sitio guarda de dónde venía. */
'use strict';
GLK.push(...Object.keys(GL7).filter(k=>!GLK.includes(k)));
const BK803='planb-premig803',BKR803='planb-antes-de-restaurar';
/* Higiene «Otro»: qué cubre, para que sume días (12) */
{const A=F7.higiene.kinds['Artículo'];if(!A.some(f=>f[0]==='cubre'))A.splice(1,0,['cubre','¿Qué cubre?',['Lavarse (toallitas o gel)','Váter','Papel higiénico','Otra cosa'],'higieneSeco',1,['articulo','Otro']])}
const HCUB803={'Lavarse (toallitas o gel)':'Toallitas húmedas','Váter':'Váter de emergencia y bolsas','Papel higiénico':'Papel higiénico'};
/* Filas que valen como una unidad (un documento, una mochila, una ruta…): sin cifra no se podía completar la misión */
const UNIT803=['Documento','Mochila','Ruta','Destino','Kit para animales','Contactos en papel'];

/* ===================== Migración 8.0.2 → 8.0.3 ===================== */
function fixRows803(){let n=0;(D&&D.registro||[]).forEach(r=>{if(!r||r._del)return;const s=secOf(r);
 if(s==='com'&&r.kind==='Equipo'){
  if(r.opcion==='Batería para móviles'){r.sec803='com';r.kind803='Equipo';r.sec='energia';r.kind='Batería portátil USB';r.frente='energia';n++}
  else{r.kind803='Equipo';r.kind=kindOfCom803(r.opcion||'');n++}}});return n}
function unit803(){let n=0;(D&&D.registro||[]).forEach(r=>{if(!r||r._del)return;if(UNIT803.includes(r.kind)&&!r.cantNum&&!r.cantidad){r.cantNum='1';r.unidad803=1;n++}});return n}
const OMV803=[['com|Recibir y enviar avisos a distancia (también receptor de onda corta)',['com|Recibir avisos a distancia','com|Enviar avisos o pedir ayuda a distancia']],
 ['energia|Fresco sin luz',['otros|Plan para el calor sin luz']],['energia|Abrigo sin calefacción',['otros|Mantas o sacos de dormir']]];
function omit803(){const O=D.omit=D.omit||{};OMV803.forEach(([a,bs])=>{if(O[a])bs.forEach(b=>{if(!O[b])O[b]=Object.assign({},O[a],{de803:a})})})}
function migrate803(){fixRows803();unit803();omit803();D.hogar=D.hogar||{};D.v803={at:today()}}
let migErr803=null;
const migrate802w=window.migrate;
window.migrate=function(){migrate802w();if(!D||migErr||!D.hogar||D.v803)return;
 const snap=JSON.stringify(D);
 try{LS.setItem(BK803,JSON.stringify({at:new Date().toISOString(),de:D.v802?'8.0.2':'anterior',app:APPV,data:JSON.parse(snap)}))}catch(e){migErr='nobackup';migErr803='nobackup';D=JSON.parse(snap);return}
 try{if(window.__failMig803)throw new Error('prueba de fallo');migrate803();save()}catch(e){D=JSON.parse(snap);migErr='fail';migErr803='fail';try{LS.setItem(KEY,snap)}catch(_){}}};
const newD802=newD;newD=function(){const d=newD802();d.v803={at:today()};return d};
/* Filas que llegan de un móvil con la 8.0.2 (sincronizar o importar) */
const render802=render;render=function(){try{if(!migErr&&D&&D.v803&&D.registro&&(fixRows803()+unit803()))save()}catch(e){}render802()};

/* ===================== Qué lleva interruptor (Comunicaciones por tipo; silbato, espejo y antena no) ===================== */
const isElec802=isElec;isElec=function(r){if(secOf(r)==='com'){const o=r.opcion||'';return WCOM803.includes(o)||(r.kind==='Equipo'&&!SEN803.includes(o))}return isElec802(r)};

/* ===================== Refugio ===================== */
const effF803=r=>r.eficSabe==='La conozco'&&num7(r.efic)>0?Math.min(100,num7(r.efic))/100:null;
const CARGA803={'100 %':1,'75 %':.75,'50 %':.5,'25 %':.25};
/* Luz con batería propia: Wh (o mAh) × carga, o horas de la etiqueta × vatios */
const ownLuz803=r=>{if(r.conex!=='Batería propia')return 0;const pc=r.bpCarga===''||r.bpCarga==null?1:Math.max(0,Math.min(100,num7(r.bpCarga)))/100,u=num7(r.n)||1;
 const wh=num7(r.bpWh)||num7(r.bpMah)*3.7/1000;if(wh)return wh*u*pc;return num7(r.horasBat)*num7(r.w)*u*pc};
/* Pilas con capacidad de la etiqueta: mAh × voltaje nominal (1,5 V; 1,2 V recargables; 9 V u 8,4 V recargables) */
const pilaWh803=r=>{const m=num7(r.mahPila);if(!m)return 0;const rc=r.clase==='Recargables',v=r.tipoPila==='9 V'?(rc?8.4:9):(rc?1.2:1.5);return num7(r.n)*m*v/1000};
/* Sol: rendimiento de cada placa (eficiencia reportada o 86 %) y, para el peor caso, el peor mes del año en día nublado */
function solar803(rows,prov,sky,date){date=date||new Date();const p=pvOf(prov),m=date.getMonth(),out={day:0,good:0,bad:0,badNow:0,now:0,rest:0,ok:!!p,prov,badMes:null};
 if(!p||!rows.length)return out;const hU=date.getUTCHours(),frac=date.getUTCMinutes()/60,bm=Array(12).fill(0);
 rows.forEach(r=>{const W=num7(r.w);if(!W)return;const ef=effF803(r);
  const prof=mm=>{const t=p._t.slice(mm*4,mm*4+4),place=r.coloc==='No lo sé'?(t[0]?t[3]/t[0]:1):1,pr=ef!=null?ef:(p._pr?p._pr[mm]:PR_DEF);return p._h.slice(mm*24,mm*24+24).map(g=>g*place*W/1000*pr)};
  const P=prof(m),S=P.reduce((a,b)=>a+b,0),k=skyF(p,m,sky);
  out.day+=S*k;out.good+=S*skyF(p,m,'sol');out.badNow+=S*skyF(p,m,'nublado');out.now+=P[hU]*k;out.rest+=(P[hU]*(1-frac)+P.slice(hU+1).reduce((a,b)=>a+b,0))*k;
  for(let mm=0;mm<12;mm++)bm[mm]+=prof(mm).reduce((a,b)=>a+b,0)*skyF(p,mm,'nublado')});
 out.bad=Math.min(...bm);out.badMes=bm.indexOf(out.bad);return out}
refugio=function(only){const x=X(),lv=lvNow(),goal=GOAL7(lv),RG=(D.registro||[]).filter(r=>counts(r)&&(!only||estOf(r)==='Comprobado')),S=sec=>RG.filter(r=>secOf(r)===sec);
 const s={},n=x.n||0;
 let Lp=0,Ln=0,treat=0,hervir=false;S('agua').forEach(r=>{const L=r.kind==='Envases'?num7(r.n||1)*num7(r.litros):r.kind==='Depósito o aljibe'?num7(r.litros):!r.kind&&r.unidad==='L'?legacyQty(r):0;
  if(r.kind==='Potabilizar'){if(r.metodo==='Hervir')hervir=true;else treat+=num7(r.litrosTrat)}else if(r.potable==='No')Ln+=L;else Lp+=L});
 const Lboil=hervir?Math.max(0,Ln-treat):0,boilFrac=(Lp+Ln)>0?Lboil/(Lp+Math.min(Ln,treat)+Lboil):0,boilLday=x.Lday?x.Lday*boilFrac:0;
 const CK=S('cocina'),gasRows=CK.filter(r=>!ELEC801.test(r.tipo||'')),elecRows=CK.filter(r=>ELEC801.test(r.tipo||'')&&encOn(r));
 const boilH=boilLday&&gasRows.length?boilLday*BOIL_H:0,boilWh=boilLday&&!gasRows.length&&elecRows.length?boilLday*BOIL_WH:0;
 const gasD=r=>{const h=(num7(r.horas)||1)+boilH,c=num7(r.consumo),t=r.tipo||'';if(/Bombona/.test(t)&&c)return num7(r.n||1)*num7(r.peso)*1000/(c*h);if(/Cartucho/.test(t)&&c)return num7(r.n||1)*num7(r.peso)/(c*h);return num7(r.diasDecl)};
 const elecCookWh=elecRows.reduce((a,r)=>a+num7(r.consumo)*(num7(r.horas)||1),0)+boilWh;
 /* Energía */
 const E=S('energia'),pct=r=>r.carga===''||r.carga==null?1:Math.max(0,Math.min(100,num7(r.carga)))/100;
 let stWh=0,usbWh=0,pilWh=0,luces=0,luzApoyoH=0,velas=0,encWh=0,luzEncWh=0,medWh=0,genWh=0,windWh=0,fuelWh=0,medRows=0,luzSinH=0;const own=[];
 E.forEach(r=>{const k=r.kind;
  if(k==='Estación o batería grande'||k==='Otro acumulador')stWh+=num7(r.wh)*pct(r);else if(k==='Batería portátil USB')usbWh+=(num7(r.wh)||num7(r.mah)*3.7/1000)*pct(r);
  else if(k==='Pilas')pilWh+=pilaWh803(r);
  else if(k==='Iluminación'){const u=num7(r.n)||1;if(luzElec802(r)){luces+=u;if(encOn(r)){const h=Math.min(24,num7(r.horasDia));if(!h)luzSinH++;const w=num7(r.w)*u*h,ow=ownLuz803(r);if(ow>0&&w>0)own.push({need:w,own:ow,med:false});else{encWh+=w;luzEncWh+=w}}}else{luzApoyoH+=u*num7(r.horasLuz);if(r.tipoLuz==='Velas')velas+=u}}
  else if(k==='Aparato'){if(r.grupo==='Luz')luces+=num7(r.n)||1;const med=MED801.includes(r.grupo);if(med)medRows++;if(encOn(r)){const w=num7(r.w)*(num7(r.n)||1)*hrs801(r),ow=ownWh801(r);
   if(ow>0&&w>0)own.push({need:w,own:ow,med});else if(med)medWh+=w;else encWh+=w}}
  else if(k==='Generador'){const f=effF803(r)??1;if(encOn(r))genWh+=num7(r.w)*num7(r.horasDia)*f;const L=num7(r.combustible),c=num7(r.consumoLh);if(L>0&&c>0)fuelWh+=L/c*num7(r.w)*(CARGA803[r.cargaCons]||1)*f}
  else if((k==='Manivela o dinamo'||k==='Otro generador')&&encOn(r))genWh+=num7(r.w)*num7(r.horasDia)*(effF803(r)??1);
  else if(k==='Aerogenerador pequeño'&&encOn(r))windWh+=num7(r.whNormal)*(effF803(r)??1);
  else if(!k&&r.unidad==='Wh')stWh+=legacyQty(r);else if(!k&&r.unidad==='mAh')usbWh+=legacyQty(r)*3.7/1000});
 S('com').forEach(r=>{if(encOn(r))encWh+=num7(r.w)*(num7(r.n)||1)*hrs801(r)});
 /* La luz básica (5 Wh por persona) y las luces encendidas no se suman dos veces (M5) */
 const movWh=Math.max(1,x.moviles||0)*12,luzWh=Math.max(0,LUZ_WH*Math.max(1,n)-luzEncWh);
 const ownNeed=own.reduce((a,o)=>a+o.need,0),ownWh=own.reduce((a,o)=>a+o.own,0);
 const usable=(stWh+usbWh+pilWh)*(1-LOSS7),fuelNet=fuelWh*(1-LOSS7),base=x.n?movWh+luzWh+encWh+medWh+elecCookWh:null,need=base==null?null:base+ownNeed;
 const sol=solar803(E.filter(r=>r.kind==='Placa solar'&&encOn(r)),D.hogar&&D.hogar.prov,(D.cfg&&D.cfg.cielo)||'a ratos');
 const solNet=sol.day*(1-LOSS7),solBad=sol.bad*(1-LOSS7),genNet=genWh*(1-LOSS7),windNet=windWh*(1-LOSS7),prod=solNet+genNet+windNet;
 const bal=need==null?null:prod-need;const generador=E.some(r=>r.kind==='Generador'),generadorFuel=fuelNet>0;
 const dBat=need?daysOwn801(usable,base,own):null;
 const d=need?(solBad>=need?Infinity:daysOwn801(usable+fuelNet,base-solBad,own)):null;
 const dSol=need?(prod>0?(bal>=0?Infinity:daysOwn801(usable+fuelNet,base-prod,own)):d):null;
 const hasStore=E.some(r=>ACUM802.includes(r.kind)||(!r.kind&&['Wh','mAh'].includes(r.unidad))),hasGen=E.some(r=>PROD802.includes(r.kind));
 const medNeed=!!(x.elecDev||x.medFrio||medRows),medOk=medNeed&&medRows>0&&d!=null&&d>=goal;
 const genReq=medNeed||(D.hogar&&D.hogar.genInteres==='Sí');
 s.energia={d,dBat,dSol,usable,fuelNet,solBad,need,stWh,usbWh,pilWh,sol,solNet,genNet,windNet,prod,bal,hasStore,hasGen,genReq,medNeed,medOk,medRows,luzApoyoH,velas,luzSinH,own:{n:own.length,need:ownNeed,wh:ownWh},parts:{movWh,luzWh,encWh,medWh,elecCookWh,ownNeed}};
 /* Cocina eléctrica, hervir el agua y la comida que se cocina cuentan con el sol normal (D12); nunca 1.000.000 días (G2) */
 const gD=gasRows.reduce((a,r)=>a+gasD(r),0),eD=elecRows.length?(dSol==null?0:dSol):0,ckD=gD+eD;
 s.cocina={d:ckD,dSol:ckD,gD,eD,boilH,boilWh,filas:CK.length};
 const canBoil=hervir&&ckD>0,Lt=Lp+Math.min(Ln,treat)+(canBoil?Lboil:0);
 s.agua={d:x.Lday?Lt/x.Lday:null,L:Lt,Lp,Ln,treat,hervir,boilLday};
 const foods=S('comida').filter(r=>r.kind==='Alimento'),useF=foods.filter(f=>ckD>0||f.cocinar!=='Sí');
 const kc=f=>num7(f.n||1)*num7(f.kcal),pt=f=>num7(f.n||1)*num7(f.prot),sum=(a,f)=>a.reduce((s,r)=>s+f(r),0);
 const ppl=x.ppl||[],kNeed=x.kcal,pNeed=ppl.length&&ppl.every(q=>ans(q.p.edad))?ppl.reduce((a,q)=>a+protOf(q.p),0):null;
 const daysOf=arr=>{if(!kNeed)return null;let dd=sum(arr,kc)/kNeed;ppl.forEach(q=>{if(!q.kcal)return;const c=arr.filter(f=>compat(f,q.p));if(c.length<arr.length)dd=Math.min(dd,sum(c,kc)/q.kcal)});if(pNeed)dd=Math.min(dd,sum(arr,pt)/pNeed);return dd};
 const legacy=S('comida').filter(r=>!r.kind),rac=legacy.filter(r=>r.unidad==='raciones (persona·día)').reduce((a,r)=>a+legacyQty(r),0),dh=legacy.filter(r=>r.unidad==='días (todo el hogar)').reduce((a,r)=>a+legacyQty(r),0),legD=(x.n?rac/x.n:0)+dh;
 const fd=daysOf(useF);s.comida={d:fd==null&&!legD?null:(fd||0)+legD,dNoCook:(daysOf(foods.filter(f=>f.cocinar!=='Sí'))||0),kNeed,pNeed,legD,protKnown:!!pNeed,kcal:sum(useF,kc),prot:sum(useF,pt)};
 const faltanGrupos=foods.length?GRUPOS7.slice(0,6).filter(g=>!foods.some(f=>f.grupo===g)):[];
 /* Higiene: se suman los días de cada artículo (M8) y «Otro» suma en lo que cubre (12) */
 const H=S('higiene'),hd=a=>H.filter(r=>a.includes(r.articulo)||(r.articulo==='Otro'&&a.includes(HCUB803[r.cubre]))).reduce((t,r)=>t+num7(r.dias),0);
 s.higiene={d:H.length?Math.min(hd(['Toallitas húmedas','Gel sin aclarado']),hd(['Váter de emergencia y bolsas']),hd(['Papel higiénico'])):0,hd,filas:H.length};
 const meds=[];(D.personas||[]).forEach(p=>(p.meds||[]).forEach(m=>{if(m._del)return;const exp=m.caduca&&m.caduca<today();meds.push({p,m,d:exp?0:num7(m.dosis)>0?num7(m.unidades)/num7(m.dosis):0})}));
 const needMed=(D.personas||[]).some(p=>p.med==='Sí');s.medic={d:meds.length?Math.min(...meds.map(q=>q.d)):needMed?0:null,meds,needMed};
 const eur=S('dinero').filter(r=>r.kind!=='Fondo de intercambio').reduce((a,r)=>a+(num7(r.importe)||legacyQty(r)),0),gd=num7(D.hogar&&D.hogar.gastoDia);
 s.dinero={d:gd&&x.n?eur/(gd*x.n):null,eur,gd};
 const item=r=>r.elemento||r.articulo||r.opcion||r.documento||r.recurso||'';
 const bot=S('botiquin').map(item),C=S('com'),com=C.map(r=>r.opcion||'');
 const has=(sec,it)=>omitted(sec,it)||S(sec).some(r=>item(r)===it||r.kind===it);
 const nOf=r=>num7(r.n)||1,cuenta=list=>C.filter(r=>list.includes(r.opcion)).reduce((a,r)=>a+nOf(r),0);
 const docs=S('doc').filter(r=>r.documento&&r.documento!=='Contactos clave en papel'&&r.documento!=='Otro'),plan=typeof planHogar==='function'?planHogar()||{}:{};
 const ev=S('evac'),per=r=>r.persona!=='hogar'&&!String(r.persona||'').startsWith('a:');
 return{placaProbada:E.some(r=>r.kind==='Placa solar'&&num7(r.subio)>0&&!!r.fechaPrueba),goal,goalW:goalW(lv),lv,s,luces,usbWh,stWh,solarWh:solNet,solarBal:need==null?-1:solNet-need,bot,com,has,generador:generadorFuel,generadorAny:generador,generadorFuel,S,
  walkies:cuenta(['Walkie PMR446','Walkie de doble banda']),recibir:com.some(c=>RECIBIR803.includes(c)),enviar:com.some(c=>ENVIAR803.includes(c)),sosSat:com.includes('Móvil con SOS por satélite'),
  hablar:com.some(c=>HAB803.includes(c)||c==='Mensajero por satélite'||c==='Internet por satélite'),
  potab:S('agua').some(r=>r.kind==='Potabilizar'),faltanGrupos,fondo:S('dinero').some(r=>r.kind==='Fondo de intercambio'),
  contactosPapel:S('doc').some(r=>r.documento==='Contactos clave en papel'&&(r.papel==='Sí'||r.kind==='Contactos en papel')),
  docsOk:docs.length>0&&docs.every(r=>r.papel==='Sí'&&r.digital==='Sí'),docs,
  mochilas:new Set(ev.filter(r=>r.kind==='Mochila'&&per(r)).map(r=>r.persona||r.id)).size,mochilasAnim:ev.filter(r=>r.kind==='Kit para animales'||(r.kind==='Mochila'&&String(r.persona||'').startsWith('a:'))).length,
  rutaProbada:ev.some(r=>r.kind==='Ruta'&&r.probada),destino:ev.some(r=>r.kind==='Destino'),
  puntoExt:ans(plan.punto1)&&ans(plan.ext),reparar:has('otros','Herramientas para reparar')||S('otros').some(r=>!r.kind&&/repar|herramient|manten/i.test(r.recurso||'')),
  calorPlan:!!(D.hogar&&D.hogar.calor803&&ans(D.hogar.calor803.hab)&&D.hogar.calor803.agua==='Sí')}};

/* ===================== Kit por nivel: recibir y enviar por separado (8); generador sin combustible no aprueba (G3) ===================== */
(function(){const w=(k,f)=>{k[4]=(R,x)=>omitted(k[1],k[2])||f(R,x);k.w802=1;return k};
 const i=KIT7.findIndex(k=>k[0]===4&&k[1]==='com'&&/^Recibir y enviar avisos/.test(k[2]));
 const rows=[w([4,'com','Recibir avisos a distancia','Receptor o escáner'],R=>R.recibir),w([4,'com','Enviar avisos o pedir ayuda a distancia','Móvil con SOS por satélite'],R=>R.enviar)];
 if(i>-1)KIT7.splice(i,1,...rows);else KIT7.push(...rows);
 const r3=KIT7.find(k=>k[0]===3&&k[1]==='com');if(r3)w(r3,R=>R.hablar||R.walkies>0);
 const rd=KIT7.find(k=>k[0]===4&&k[1]==='evac'&&/^Red de apoyo/.test(k[2]));if(rd){rd[2]='Red de apoyo: quién ayuda a quién';w(rd,R=>X().solo?R.puntoExt:ans(D.hogar&&D.hogar.quienCuida))}
 KIT7.sort((a,b)=>a[0]-b[0])})();

/* ===================== «Para tu nivel» ===================== */
const PRESM803=['De 20 a 50 €','De 50 a 100 €','Más de 100 €','Moderado','Amplio'];
const ptnFor802=ptnFor;ptnFor=function(s,R,x){const P=ptnFor802(s,R,x),lv=R.lv,G=R.goal,n=x.n||1,h=x.h||{},E=R.s.energia,I=o=>{P.it.push(o);return o},rm=id=>{const i=P.it.findIndex(o=>o.id===id);if(i>-1)P.it.splice(i,1)};
 if(s==='energia'){rm('abrigo');rm('fresco');
  /* 17 · Guardar y generar: obligatorio solo con aparato médico o si te interesa */
  ['store','gen'].forEach(id=>{const o=P.it.find(q=>q.id===id);if(!o||E.genReq)return;o.q+=' · Opcional: da XP al comprobarlo';o.ok=o.ok?true:null;o.g='genInteres'});
  const res=P.it.find(o=>o.id==='res');if(res&&E.need){const tgt=E.need*G/(1-LOSS7);res.ok=E.d>=G||(lv>=4&&(R.placaProbada||R.generadorFuel));
   /* Lo que falta pasa de lo que da una batería USB (100 Wh, regla de Plan B) o es N4: se abre la batería grande; en el formulario se puede cambiar a placa o generador */
   const falta=Math.max(0,tgt-E.usable/(1-LOSS7));res.add=lv>=4||falta>100?{kind:'Estación o batería grande',pre:falta?{wh:Math.ceil(falta)}:{}}:{kind:'Batería portátil USB',pre:falta?{wh:Math.ceil(falta)}:{}}}
  if(E.luzSinH)P.tip.push(`${E.luzSinH} luz${E.luzSinH>1?'es':''} encendida${E.luzSinH>1?'s':''} sin horas al día: no suma${E.luzSinH>1?'n':''}. Edítala${E.luzSinH>1?'s':''} y pon las horas.`)}
 else if(s==='otros'){
  if(x.calor||x.calorZona)I({id:'calor',t:'Plan para el calor sin luz',q:'La habitación más fresca, agua de más y, si quieres, algo para mover el aire',ok:R.calorPlan,g:'calorPlan',go:'calorEdit803()',omit:1,oid:'Plan para el calor sin luz'});
  if(x.frio&&!P.it.some(o=>o.id==='mantas'))I({id:'mantas',t:'Mantas o sacos de dormir',q:`Para ${n}`,ok:R.has('otros','Mantas o sacos de dormir'),g:'temporada',add:{kind:'Seguridad',pre:{articulo:'Mantas o sacos de dormir',cantNum:n}},omit:1,oid:'Mantas o sacos de dormir'})}
 else if(s==='com'){const adults=x.adultos||1;
  const rad=P.it.find(o=>o.id==='radio');if(rad)rad.add={kind:'Receptor de radio',pre:{opcion:'Radio AM/FM'}};
  const hb=P.it.find(o=>o.id==='hablar');if(hb){hb.ok=x.solo?R.hablar:x.grande||adults>2?R.walkies>=adults||R.com.some(c=>/malla|radioaficionado|Mensajero|Internet por/.test(c)):R.hablar||R.walkies>0;
   hb.add={kind:'Para hablar',pre:{opcion:'Walkie PMR446',n:x.solo?1:adults}};if(!x.solo&&(x.grande||adults>2))hb.q=`${adults} walkies: uno por adulto (${PB}). Se cuentan por «Cuántos»`}
  const lj=P.it.findIndex(o=>o.id==='lejos');if(lj>-1)P.it.splice(lj,1,
   {id:'recibir',t:'Recibir avisos a distancia',q:'Un receptor de onda corta, una emisora, un mensajero o internet por satélite',ok:R.recibir,g:'Receptor o escáner',add:{kind:'Receptor de radio',pre:{opcion:'Receptor o escáner'}}},
   {id:'enviar',t:'Enviar avisos o pedir ayuda a distancia',q:'Un móvil con SOS por satélite, un mensajero por satélite, una emisora o radioaficionado',ok:R.enviar,g:'Móvil con SOS por satélite',add:{kind:'Por satélite',pre:{opcion:'Móvil con SOS por satélite'}}});
  if(R.sosSat)P.tip.push(`${term('Móvil con SOS por satélite','Tu móvil con SOS por satélite')} te deja pedir ayuda al 112 sin cobertura: cubre «Enviar avisos o pedir ayuda». No sirve para hablar con los tuyos ni para recibir avisos. Solo emergencias, al aire libre y con batería en el móvil.${R.com.includes('Mensajero por satélite')?'':' Un mensajero por satélite solo haría falta para escribir a los tuyos sin cobertura.'}`);
  if(lv>=4&&!R.enviar&&PRESM803.includes(h.presupuesto))P.tip.push(`Con tu presupuesto al mes: ${term('Internet por satélite','internet por satélite')} es un gasto mensual (cuota y electricidad), no una inversión puntual.`)}
 else if(s==='evac'){const m=P.it.find(o=>o.id==='moch');if(m){m.q=`${n} mochila${n>1?'s':''}, una por persona (la del hogar no cuenta como de una persona)`;m.add={kind:'Mochila'}}
  if(lv>=2&&x.pets&&x.pets.length)I({id:'anim',t:'Transportín o kit para los animales',q:'Uno por animal, con comida para unos días',ok:R.mochilasAnim>0,g:'mochila',add:{kind:'Kit para animales'}});
  const rt=P.it.find(o=>o.id==='ruta');if(rt)rt.add={kind:'Ruta'};
  if(lv>=4&&!P.it.some(o=>o.id==='cuida'))I({id:'cuida',t:'Red de apoyo: quién ayuda a quién',q:x.solo?'Tu contacto de fuera y tu señal de vida':'Escríbelo en Equipo',ok:x.solo?R.puntoExt:ans(h.quienCuida),g:'red',go:x.solo?"go('g');gs('plan')":"go('e');setTimeout(()=>{const q=document.getElementById('qc');if(q){q.scrollIntoView();q.focus()}},50)"})}
 else if(s==='doc'){const c=P.it.find(o=>o.id==='cont');if(c)c.add={kind:'Contactos en papel'}}
 /* 10 · Ritmo con presupuesto al mes medio o alto (sin precios) */
 if(PRESM803.includes(h.presupuesto)&&P.it.some(o=>o.ok===false))P.tip.push('Con tu presupuesto al mes puedes ir completando cada mes lo que falta del nivel, en el orden de esta lista: va de lo más importante a lo menos.');
 return P};
const ptnHtml802=ptnHtml;ptnHtml=function(s,R){let h=ptnHtml802(s,R);
 h=h.replace('El objetivo no baja: con poco dinero, sitio o tiempo solo cambia el camino.','El objetivo no baja: con poco dinero, sitio o tiempo solo cambia el camino; y con más dinero tampoco sube: invertir solo acorta el camino.');
 return h+invHtml803(s,R)};

/* ===================== 10 · «Si quieres invertir» (tramos acumulativos; sin precios; precios solo internos) ===================== */
const NOREC803='aire acondicionado; generador o estufa de combustión dentro de casa; ósmosis; un congelador extra; medicamentos sin receta de tu médico; guardar los documentos en la nube; consejos financieros; comprar un vehículo; armas o defensa';
function invList803(s,R,x){const h=x.h||{},lv=R.lv,G=R.goal,GW=R.goalW,n=x.n||1,E=R.s.energia,L=[],A=(tr,t,why,dato,aviso)=>L.push({tr,t,why,dato,aviso}),f=fmtN;
 const casa=h.vivienda==='Casa',jardin=hasO(h.exterior,'Patio o jardín'),balcon=hasO(h.exterior,'Terraza o balcón');
 if(s==='agua'){const Lneed=x.Lday?x.Lday*GW:null,have=R.s.agua.L;
  if(Lneed&&have<Lneed){A(lv>=4?2:1,'Bidones apilables de uso alimentario con grifo','Para guardar el agua que falta en poco sitio.',`Te faltan ${f(Lneed-have)} L: ${x.Lday} L al día × ${GW} días.`);
   if(h.almacen!=='Muy poco')A(1,'Depósito de agua potable para interior','Para guardar mucha agua en un solo sitio.',`Te faltan ${f(Lneed-have)} L.`,'Cada litro pesa un kilo: mira que el suelo aguante el peso.')}
  if(lv>=3&&!R.potab)A(1,'Filtro de agua por gravedad','Potabiliza sin electricidad.','Aún no tienes una forma de potabilizar.');
  if(lv>=3&&(jardin||casa))A(2,'Recogida de agua de lluvia en superficie, con filtro','Agua para lavar y, potabilizada, para beber.',jardin?'Tienes patio o jardín.':'Vives en una casa.','El agua de lluvia hay que potabilizarla antes de beberla.');
  if(lv>=4&&casa&&jardin)A(3,'Recogida de agua de lluvia enterrada, con bomba','Mucha agua guardada sin quitar sitio.','Vives en una casa con patio o jardín.','La bomba necesita electricidad.')}
 else if(s==='higiene'){const hd=R.s.higiene.hd;
  if(hd(['Váter de emergencia y bolsas'])<G)A(1,'Inodoro portátil de emergencia','Para el váter sin agua.',`Hoy el váter de emergencia te da ${f(hd(['Váter de emergencia y bolsas']))} de ${G} días.`);
  if(x.higF==='Ducha corta')A(1,'Ducha solar o de presión de acampada','Para la ducha corta sin agua corriente.','Elegiste lavaros con ducha corta.')}
 else if(s==='comida'){const c=R.s.comida;
  if(c.kNeed&&c.kcal<c.kNeed*G)A(n<=1&&G<=7?1:2,'Comida de larga duración que encaje con vuestra dieta','Para completar los días de una vez.',`Te faltan ${f(c.kNeed*G-c.kcal)} kcal: ${f(c.kNeed)} al día × ${G} días.`,x.dietTxt?'Mira que encaje con las dietas y alergias del hogar.':null);
  if(lv>=3)A(1,'Estanterías y envases herméticos para rotar la despensa','Lo que entra primero sale primero, y nada caduca escondido.',`Despensa para ${G} días.`)}
 else if(s==='cocina'){const ck=R.s.cocina;
  if(lv>=2&&ck.d<G&&R.s.comida.dNoCook<G)A(1,'Hornillo de gas de acampada y cartuchos para los días del nivel','Cocinar sin red.',`Hoy la cocina sin red te da ${isFinite(ck.d)?f(ck.d):'cubierto'} de ${G} días.`,'Solo al aire libre o con la ventana abierta: el humo tiene monóxido de carbono.');
  if(R.stWh>0&&ck.d<G)A(1,'Placa de inducción portátil de un fuego','Cocinar con la batería grande que ya tienes.','Tienes una batería grande.','Gasta mucho: se suma al consumo de Energía.')}
 else if(s==='energia'&&E.need){const tot=E.need*G/(1-LOSS7);
  if(E.d<G){A(1,'Batería USB grande y una placa solar plegable pequeña','Para los móviles, la radio y las luces.',`Tu consumo: ${f(E.need)} Wh al día × ${G} días.`);
   if(lv>=2)A(2,'Estación de energía con placa plegable, calculada según tu consumo','Para cubrir los días del nivel.',`${f(E.need)} Wh al día × ${G} días + 15 % al cargar = ${f(tot)} Wh.`)}
  if(balcon&&!casa)A(2,'Placa solar de balcón con batería','Produce cada día en un piso.','Tienes terraza o balcón.','Sin batería no da electricidad en un apagón: para Plan B solo cuenta con batería.');
  if(lv>=4&&casa)A(3,'Instalación solar con batería y salida de respaldo','Electricidad propia todo el año.','Vives en una casa.','Pregunta al instalador si da luz en un apagón (salida de respaldo): si no, no cuenta.')}
 else if(s==='botiquin'&&lv>=2)A(1,'Bolsa organizada para el botiquín','Encontrar cada cosa rápido.','Botiquín completo de Cruz Roja.');
 else if(s==='medic'&&x.medFrio){A(1,'Bolsa isotérmica para medicinas','Mantener el frío unas horas.','Alguien toma medicación que necesita frío.');
  A(1,'Nevera portátil para medicinas (12 V y 230 V)','Mantener el frío días.','Alguien toma medicación que necesita frío.','Necesita electricidad: apunta su consumo en Energía.')}
 else if(s==='com'){
  if(!R.com.includes('Radio AM/FM'))A(1,'Receptor de radio con dinamo o solar','Oír los avisos sin pilas ni red.','Aún no tienes radio AM/FM.');
  if(lv>=3&&R.walkies<(x.adultos||1))A(1,'Walkies recargables, uno por adulto','Hablar con los tuyos sin cobertura.',`${x.adultos||1} adultos; tienes ${R.walkies}.`);
  if(lv>=4&&R.sosSat&&!R.com.includes('Mensajero por satélite'))A(2,'Mensajero por satélite','Solo para escribir a los tuyos sin cobertura: para pedir ayuda ya tienes el móvil con SOS por satélite.','Tienes móvil con SOS por satélite.','Suele tener una cuota al mes.');
  else if(lv>=4&&!R.enviar){A(2,'Mensajero por satélite','Enviar avisos, pedir ayuda y escribir a los tuyos sin cobertura.','Aún no puedes enviar avisos a distancia.','Suele tener una cuota al mes.');
   A(2,'Equipo de radioaficionado con licencia','Hablar muy lejos sin red.','Aún no puedes enviar avisos a distancia.','Necesita licencia y aprender a usarlo.')}}
 else if(s==='doc'){if(lv>=2)A(1,'Bolsa o caja ignífuga para documentos','Que el papel aguante un fuego o el agua.','Tus copias en papel.');if(lv>=3)A(1,'Pendrive con cifrado y teclado','Copias digitales sin conexión y protegidas.','Tus copias digitales.')}
 else if(s==='evac'){if(lv>=2&&R.mochilas<n)A(n>3?2:1,'Mochila resistente por persona','Para salir en minutos.',`${n} persona${n>1?'s':''}; tienes ${R.mochilas} mochila${R.mochilas===1?'':'s'}.`);
  if(x.pets&&x.pets.length&&!R.mochilasAnim)A(1,'Transportín rígido para animales','Sacar a los animales con seguridad.','Tienes animales en casa.')}
 else if(s==='otros'){if(lv>=4&&!R.reparar)A(1,'Herramientas básicas de casa en un maletín','Reparar sin depender de nadie.','Kit de reparar del nivel 4.');
  if(lv>=4)A(1,'Cilindro de seguridad para la puerta de entrada','Seguridad física del hogar.','Misión del nivel 4.');
  if(x.frioZona&&!R.has('otros','Mantas o sacos de dormir'))A(1,'Mantas o sacos de dormir por persona','Abrigo sin calefacción.',`Zona fría; ${n} persona${n>1?'s':''}.`)}
 return L}
function invHtml803(s,R){const x=X(),h=x.h||{},T=INV803.indexOf(h.inversion);if(T<1)return '';const L=invList803(s,R,x).filter(o=>o.tr<=T);if(!L.length)return '';
 return `<details class="card inv803"><summary><span class="k">Si quieres invertir · ${esc(h.inversion)}</span></summary><p class="xs mut">Ideas de una sola vez que encajan con tus datos. ${term('inversion','Invertir')} solo acorta el camino: el objetivo de tu nivel no cambia y gastar no da XP. Sin marcas ni precios.</p><ul class="ptnl">${L.map(o=>`<li><span class="st" aria-hidden="true">·</span><div class="tx"><b>${esc(o.t)}</b><span class="xs db">${esc(o.why)}</span><span class="xs mut db">${esc(o.dato)}</span>${o.aviso?`<span class="xs rev db">${esc(o.aviso)}</span>`:''}</div></li>`).join('')}</ul><p class="xs mut">Plan B no recomienda: ${NOREC803}.</p></details>`}

/* ===================== 9 · Plan para el calor sin luz ===================== */
function calorEdit803(){const c=(D.hogar&&D.hogar.calor803)||{};$('#nav').hidden=true;document.body.classList.add('nonav');
 $('#v').innerHTML=`<section class="form" aria-labelledby="ct"><div class="k">Seguridad y otros</div><h1 class="h2" id="ct">PLAN PARA EL CALOR SIN LUZ</h1><p class="sm">${esc(GL7.calorPlan[1])}</p>
 <label for="c_hab">La habitación más fresca de casa</label><input id="c_hab" value="${esc(c.hab||'')}" placeholder="Por ejemplo: el dormitorio de abajo">
 <label for="c_agua">¿Tenéis agua de más para el calor? (Plan B cuenta 6 L por persona y día con calor)</label><select id="c_agua"><option value="">— Elige —</option>${['Sí','No'].map(v=>`<option ${c.agua===v?'selected':''}>${v}</option>`).join('')}</select>
 <label for="c_aire">Para mover el aire · opcional</label><select id="c_aire"><option value="">— Nada —</option>${['Abanico de mano','Ventilador a pilas o USB','Otra cosa'].map(v=>`<option ${c.aire===v?'selected':''}>${v}</option>`).join('')}${c.aire&&!['Abanico de mano','Ventilador a pilas o USB','Otra cosa'].includes(c.aire)?`<option selected>${esc(c.aire)}</option>`:''}</select>
 <p class="xs mut">Un ventilador a pilas o USB gasta energía: apúntalo también en Energía › Dispositivos.</p>
 <div class="row end"><button type="button" class="gh" onclick="render()">Cancelar</button><button type="button" class="btn" onclick="calorSave803()">Guardar</button></div></section>`;window.scrollTo(0,0)}
function calorSave803(){const hab=$('#c_hab').value.trim();if(!hab){note('Escribe la habitación más fresca.');$('#c_hab').focus();return}
 D.hogar.calor803=Object.assign({},D.hogar.calor803||{},{hab,agua:$('#c_agua').value,aire:$('#c_aire').value,f:today()});touch(D.meta.hogar||(D.meta.hogar={}));save();checkLevel();save();sec7='otros';go('r');note('Guardado.')}

/* ===================== 17 · XP opcional por guardar y generar comprobados ===================== */
const extraXP802=extraXP;extraXP=function(){const r=extraXP802();try{if(D&&D.registro){const R=refugio(true),E=R.s.energia;if(!E.genReq&&E.hasStore&&E.hasGen){r.a.res=(r.a.res||0)+TXP;r.f.energia=(r.f.energia||0)+TXP}}}catch(e){}return r};
/* «Te falta»: guardar y generar solo si es obligatorio */
const falta7_802=falta7;falta7=function(L){const f=falta7_802(L);let E;try{E=refugio().s.energia}catch(e){return f}return E.genReq?f:f.filter(q=>!/^Energía: falta una forma de (guardarla|generarla)/.test(q[0]))};

/* ===================== 16 · D13: omitir pide y guarda el motivo (y la doble confirmación) ===================== */
omit802=async function(s,oid,label,med){D.omit=D.omit||{};const k=omitK(s,oid);
 if(D.omit[k]){delete D.omit[k];save();checkLevel();save();render();note('Deshecho: vuelve a contar.');return}
 const risk=med?`<div class="danger802"><p><b>Peligro.</b> En casa hay un aparato médico o medicación en nevera que depende de la luz. Si omites su energía y hay un apagón, la vida o la salud de esa persona puede correr peligro.</p></div><p class="sm">${esc(SUMESS_TXT802)}</p><p class="xs"><a href="${SUMESS802[1]}" target="_blank" rel="noopener">${esc(SUMESS802[0])} ↗</a></p>`
  :`<p>Si omites «${esc(label)}», Plan B deja de pedírtelo para subir de nivel. En una emergencia real tendrás menos de lo que marca el objetivo de tu nivel: es un riesgo que asumes tú.</p>`;
 if(!await ask(`<h2>${med?'▲ ':''}Omitir «${esc(label)}»</h2>${risk}<p class="xs mut">Quedará en «Sin cubrir» en el Panel y marcado en su sección del Refugio hasta que lo cubras o lo deshagas.</p>`,'Entiendo el riesgo','Cancelar'))return;
 if(!await ask(`<h2>¿Seguro que lo omites?</h2><p>${med?'<b class="rd802">Es energía para un equipo médico.</b> ':''}«${esc(label)}» dejará de contar para subir de nivel.</p><label for="om_m" class="k">¿Por qué? (queda anotado)</label><input id="om_m" placeholder="Por ejemplo: ya tengo otra cosa que hace lo mismo">`,'Sí, omitir','No'))return;
 const mEl=document.getElementById('om_m'),m=(mEl&&mEl.value||'').trim();if(m.length<3){note('Escribe el motivo: queda anotado.');return}
 D.omit[k]={m,t:label,f:today(),med:med?1:0,dc:1};save();checkLevel();save();render();note('Omitido. Queda en «Sin cubrir».')};

/* ===================== Formularios ===================== */
/* Animales en «De quién» de la mochila */
const optList802=optList;optList=function(o,r){const L=optList802(o,r);if(o==='@per'&&r&&r.kind==='Mochila')(D.mascotas||[]).forEach((m,i)=>{if(!m||m._del)return;L.push(['a:'+(m.id||i),'Animal: '+(m.nombre||m.tipo||m.especie||'animal '+(i+1))])});return L};
const fwRef803=()=>{const deps=[...document.querySelectorAll('.form .fw[data-ck]')];for(let p=0;p<3;p++)deps.forEach(el=>{const c=$('#e_'+el.dataset.ck),cw=c&&c.closest('.fw');el.hidden=!(c&&el.dataset.cv.split('|').includes(c.value)&&!(cw&&cw.hidden))})};
const NOUBI803={Efectivo:1,Ruta:1,Destino:1};
const reqLab803=(s,kind)=>(REQM803[s]||{})[kind];
const edit7_802=edit7;edit7=function(s,i,kind,mid,pre){
 const r0=i==null?Object.assign({sec:s,kind},pre||{}):D.registro[i];
 if(s==='energia'&&i==null&&(kind||r0.kind)==='Iluminación'){pre=Object.assign({tipoLuz:'Linterna'},pre||{})}
 edit7_802(s,i,kind,mid,pre);const v=$('#v');if(!v||!v.querySelector('.form'))return;
 const r=i==null?Object.assign({sec:s,kind},pre||{}):D.registro[i],kk=kind||r.kind||kindsOf(s)[0],flds=((F7[s]||F7.otros).kinds[kk])||[];
 /* D11 · Un valor guardado que no está entre las opciones se conserva y se ve */
 flds.forEach(([k,,o])=>{const el=$('#e_'+k);if(!el||el.tagName!=='SELECT')return;const val=r[k];if(val==null||val===''||Array.isArray(val))return;
  if(![...el.options].some(op=>op.value===String(val))){el.add(new Option(String(val)+' (lo que tenías apuntado)',String(val),true,true))}});
 /* Campos que dependen de otro, también en cadena */
 [...v.querySelectorAll('.form select')].forEach(x=>x.addEventListener('change',fwRef803));fwRef803();
 /* Sitio: un solo «Dónde» en Efectivo; Ruta y Destino no tienen «Dónde está» */
 const ub=$('#e_ubicacion'),lu=$('#l_ubi');if(NOUBI803[kk]&&ub){ub.hidden=true;if(lu)lu.hidden=true}
 if(kk==='Contactos en papel'&&lu){const set=()=>{lu.textContent='Dónde está la copia en papel'+($('#e_mision')&&$('#e_mision').value?' (hace falta para la misión)':'')};set();const ms=$('#e_mision');if(ms)ms.addEventListener('change',set)}
 /* Obligatorio solo desde una misión */
 const rq=reqLab803(s,kk),ms=$('#e_mision');if(rq){const lb=v.querySelector(`label[for="e_${rq}"]`);if(lb){const base=lb.textContent.replace(/ · opcional$/,'');const up=()=>{lb.textContent=ms&&ms.value?base+' (hace falta para la misión)':base+' · opcional'};if(ms)ms.addEventListener('change',up);up()}}
 /* Gas natural de red: aviso */
 const tp=$('#e_tipo');if(s==='cocina'&&tp){const p=document.createElement('p');p.className='xs rev';p.id='e_gasred';tp.insertAdjacentElement('afterend',p);const up=()=>{p.textContent=tp.value==='Gas natural de red'?'Si se corta el gas de la red no sirve: apúntalo, pero no cuenta para cocinar sin red salvo que pongas los días.':'';p.hidden=!p.textContent};tp.addEventListener('change',up);up()}
 const mt=$('#e_metodo');if(s==='agua'&&mt){const p=document.createElement('p');p.className='xs mut';mt.insertAdjacentElement('afterend',p);const up=()=>{p.textContent=mt.value==='Hervir'?'Hervir gasta cocina: Plan B lo suma en Cocina (6 minutos de fuego por litro).':'';p.hidden=!p.textContent};mt.addEventListener('change',up);up()}
 if(s==='com'){const hk=v.querySelector('.form > .k');if(hk)hk.textContent=`${SECN7.com} · ${GL7[kk]?GL7[kk][0]:kk}`}};
const sv7_802=sv7;sv7=function(s,i,kind){const v=$('#v');
 /* Obligatorio solo desde una misión */
 const ms=$('#e_mision'),mi=ms&&ms.value,rq=reqLab803(s,kind);
 if(mi&&rq){const el=$('#e_'+rq),fw=el&&el.closest('.fw');if(el&&!(fw&&fw.hidden)&&!String(el.value).trim()){const lb=v.querySelector(`label[for="e_${rq}"]`);note(`Para la misión hace falta: ${lb?lb.textContent.replace(/ \(hace falta.*$/,''):rq}.`);el.focus();return}}
 /* El sitio de Efectivo, Ruta y Destino sale de sus campos */
 const ub=$('#e_ubicacion');if(ub&&!ub.value.trim()){const g=k=>{const e=$('#e_'+k);return e?String(e.value).trim():''};
  if(kind==='Efectivo')ub.value=[g('donde'),g('dondeTxt')].filter(Boolean).join(' · ');
  if(kind==='Ruta')ub.value=g('desde')||g('hasta')?`${g('desde')||'?'} → ${g('hasta')||'?'}`:'';
  if(kind==='Destino')ub.value=g('lugar')||g('tipo')}
 /* Nadie pierde datos: los campos ocultos se leen tal como estaban (no se borran) */
 const hid=v?[...v.querySelectorAll('.form .fw[hidden]')]:[];hid.forEach(el=>el.hidden=false);
 const n0=D.registro.length,old=i==null?null:D.registro[i];
 sv7_802(s,i,kind);
 if($('#e_recurso')){hid.forEach(el=>el.hidden=true);return}
 const r=i==null?(D.registro.length>n0?D.registro[D.registro.length-1]:null):D.registro[i];if(!r||(i!=null&&r===old&&!r.id))return;
 let ch=0;
 if(kind==='Contactos en papel'){r.documento='Contactos clave en papel';r.papel='Sí';if(!r.persona)r.persona='hogar';if(!r.cantNum&&num7(r.copias))r.cantNum=String(num7(r.copias));ch=1}
 if(UNIT803.includes(kind)&&!r.cantNum&&!r.cantidad){r.cantNum='1';r.unidad803=1;ch=1}
 hid.forEach(el=>{const inp=el.querySelector('input,select');if(!inp)return;const k=inp.id.replace(/^e_/,'');if(old&&old[k]!=null&&old[k]!==''&&(r[k]===''||r[k]==null)){r[k]=old[k];ch=1}});
 if(ch){touch(r);save();checkLevel();save();render()}};

/* ===================== 13 y 14 · Misiones: sección y tipo correctos; «Lo he hecho»; nota ===================== */
const edit802=edit;edit=function(i,mid){if(i==null&&mid!=null){const m=D.misiones.find(q=>q.id===mid),d=m&&defK(m.key),t=d&&MIS2SEC[d.k];
  if(t){if(t[0]==='medic'){sec7='medic';go('r');return}return edit7(t[0],null,t[1]||null,mid,Object.assign({},t[2]||{}))}}return edit802(i,mid)};
const secOfDef803=d=>d?((MIS2SEC[d.k]||[])[0]||FR2SEC[d.f]||'otros'):'otros';
async function hecho803(id){const m=D.misiones.find(q=>q.id===id),d=m&&defK(m.key),a=d&&ACT803[d.k];if(!a)return;const R=refugio();
 if(a.c&&!a.c(R)){if(await ask(`<h2>Falta un paso</h2><p>${esc(a.m)}</p>`,'Ir','Ahora no'))Function(a.go)();return}
 const t=prompt('Lo he hecho. Cuenta en una línea qué hiciste (es la comprobación). No apuntes contraseñas ni números de cuenta.','');if(!t||t.trim().length<5){note('Hace falta una línea para que cuente.');return}
 m.nota=t.trim();m.notaF=today();
 if(!linked(id).some(validRow))D.registro.push(touch({id:uid(),recurso:d.t,frente:d.f,sec:secOfDef803(d),kind:'Lo he hecho',estado:'Hecho',est:'Declarado',ubtipo:'Casa',confirmado:today(),revision:plusM(today(),12),mision:id,misionKey:m.key,nota:m.nota,_o:D.dev}));
 save();await completar(id)}
function nota803(id){const m=D.misiones.find(q=>q.id===id);if(!m)return;const t=prompt('Nota de la misión (no apuntes contraseñas ni números de cuenta):',m.nota||'');if(t==null)return;m.nota=t.trim();m.notaF=today();save();render()}
const notaCard803=m=>{const pr=m.prueba&&m.prueba.t;return `<div class="card nota803"><div class="row sb"><span class="k">${term('notaMision','Nota de la misión')}</span><button type="button" class="gh sm" onclick="nota803(${m.id})">${m.nota?'Editar':'Escribir'}</button></div>${m.nota?`<p class="sm">${esc(m.nota)}</p>`:''}${pr&&pr!==m.nota?`<p class="xs mut">Comprobación: ${esc(pr)}${m.prueba.fecha?' · '+fmtD(m.prueba.fecha):''}</p>`:''}${!m.nota&&!pr?'<p class="xs mut">Lo que quieras recordar: qué hiciste, qué faltó o qué mejoraríais.</p>':''}</div>`};
const Vm802=V.m;V.m=function(){let h=Vm802();const d=viewKey?defK(viewKey):activeDef();if(!d)return h;const m=inst(d.k);if(!m)return h;
 /* 4 · «Apuntar algo más» como botón */
 h=h.replace(/<button type="button" class="link" onclick="edit\(null,(\d+)\)">Apuntar algo más<\/button>/,'<button type="button" class="gh wide" onclick="edit(null,$1)">Apuntar algo más</button>');
 /* Acciones o hábitos: «Lo he hecho» */
 if(d.ty==='i'&&ACT803[d.k]&&!m.hecha)h=h.replace(/<button type="button" class="btn wide" onclick="(?:completar|edit\(null,)\d+\)?\)?">[^<]*<\/button>(?:<button type="button" class="(?:link|gh wide)" onclick="edit\(null,\d+\)">Apuntar algo más<\/button>)?/,`<button type="button" class="btn wide" onclick="hecho803(${m.id})">Lo he hecho</button>`);
 /* Nota de la misión */
 const nc=notaCard803(m),at=h.indexOf('<div class="card"><div class="k">Lo que tienes</div>');
 let inv='';if(d.ty==='i'){try{inv=invHtml803(secOfDef803(d),refugio())}catch(e){}}
 if(at>-1){const e2=lastCardEnd803(h,at);return h.slice(0,e2)+inv+nc+h.slice(e2)}
 const bt=h.lastIndexOf('<button type="button" class="btn wide"');return bt>-1?h.slice(0,bt)+inv+nc+h.slice(bt):h+inv+nc};
/* Fin de la tarjeta «Lo que tienes»: cuenta los <div> abiertos */
function lastCardEnd803(h,at){let dep=0;const re=/<div\b|<\/div>/g;re.lastIndex=at;let mm;while((mm=re.exec(h))){if(mm[0]==='</div>'){dep--;if(dep===0)return mm.index+6}else dep++}return h.length}
/* Nota al cerrar un examen o un simulacro (opcional) */
const completar802=completar;completar=async function(id){const m=D.misiones.find(q=>q.id===id),d=m&&defK(m.key),was=!!(m&&m.hecha);await completar802(id);
 const mm=D.misiones.find(q=>q.id===id);if(mm&&mm.hecha&&!was&&d&&(d.ty==='x'||d.ty==='d')&&!mm.nota){const t=prompt('Nota de la misión (opcional): ¿qué mejoraríais o qué faltó?','');if(t&&t.trim()){mm.nota=t.trim();mm.notaF=today();save();render()}}};
/* Misiones en pareja y zombi: nota opcional */
if(typeof parDone==='function'){const pd=parDone;parDone=async function(k){const r=await pd(k);const p=(D.par||[]).find(q=>q.id===k&&q.hecha);if(p&&!p.nota){const t=prompt('Nota (opcional): ¿qué faltó o qué mejoraríais?','');if(t&&t.trim()){p.nota=t.trim();save();render()}}return r}}
function zm803(k){D.zm=D.zm||{};D.zmNota=D.zmNota||{};if(D.zm[k]){D.zm[k]=0;save();render();return}D.zm[k]=today();const t=prompt('Nota de la misión (opcional): lo que quieras recordar.',D.zmNota[k]||'');if(t&&t.trim())D.zmNota[k]=t.trim();save();render()}
const Vn802=V.n;V.n=function(){let h=Vn802();if(!zOn())return h;
 h=h.replace(/onclick="D\.zm\['(\w+)'\]=D\.zm\['\w+'\]\?0:'[^']*';save\(\);render\(\)"/g,(a,k)=>`onclick="zm803('${k}')"`);
 Object.entries(D.zmNota||{}).forEach(([k,t])=>{const z=ZMIS8.find(q=>q[1]===k);if(z&&t)h=h.replace(`<span class="xs mut db">N${z[0]} · ${esc(z[3])}</span>`,`<span class="xs mut db">N${z[0]} · ${esc(z[3])}</span><span class="xs db">Nota: ${esc(t)}</span>`)});return h};

/* ===================== 1 · «Ha pasado algo en casa» dentro de «Tengo un problema» ===================== */
const renderEmg802=renderEmg;renderEmg=function(){renderEmg802();if(!tree||tree.id)return;const el=$('#emg');if(!el)return;let R=null,x=null;try{R=refugio();x=X()}catch(e){}
 el.querySelectorAll('.elist .ebtn').forEach(b=>{const id=((b.getAttribute('onclick')||'').match(/tStart\('(\w+)'\)/)||[])[1];const hp=HPA8.find(q=>q[2]===id);if(!hp||!R)return;
  const hv=hpaHave(hp[0],R,x),b0=b.querySelector('b');if(!b0)return;const sp=document.createElement('span');sp.innerHTML=`${b0.outerHTML}${hv?`<span class="xs mut db">${esc(hv)}</span>`:''}${hp[0]==='agua'?'<span class="xs mut db">Si sale turbia o huele raro, no la bebas sin potabilizar.</span>':''}`;b0.replaceWith(sp)});
 const inu=el.querySelector(`.elist .ebtn[onclick="tStart('inunda')"]`);if(inu&&!el.querySelector('.ebtn.tiempo803')){const t=document.createElement('button');t.type='button';t.className='ebtn tiempo803';t.setAttribute('onclick','hpaTiempo()');t.innerHTML='<b>TEMPORAL, LLUVIA FUERTE O CALOR</b><span aria-hidden="true">›</span>';inu.insertAdjacentElement('afterend',t)}
 const p=el.querySelector('p.sm.mut');if(p)p.textContent='Elige lo que pasa, en casa o fuera. Una pregunta por pantalla. Funciona sin internet y sin perfil.'};
openHPA=function(){openEmg()};
const hpaTiempo802=hpaTiempo;hpaTiempo=function(){hpaTiempo802();const el=$('#emg');el.hidden=false;document.body.classList.add('lock');el.querySelectorAll('[onclick="openHPA()"]').forEach(b=>b.setAttribute('onclick','openEmg()'))};
const Vp802=V.p;V.p=function(){return Vp802().replace(/<button type="button" class="card tl wide hpa"[\s\S]*?<\/button>/,'')};

/* ===================== Equipo: red de apoyo para todos desde el nivel 4 ===================== */
const Ve802=V.e;V.e=function(){let h=Ve802();const x=X();if(h.includes('id="qc"')||x.solo||lvNow()<4)return h;
 const add=`<section class="card"><h2 class="k">Red de apoyo: quién ayuda a quién</h2><textarea id="qc" rows="3" aria-label="Quién ayuda a quién" placeholder="Ej.: la vecina del 2.º nos avisa; nosotros llevamos agua a Luis" onchange="D.hogar.quienCuida=this.value.trim();touch(D.meta.hogar||(D.meta.hogar={}));save()">${esc(D.hogar.quienCuida||'')}</textarea></section>`;
 const i=h.indexOf('<section class="card"><div class="k">Misiones en');return i>-1?h.slice(0,i)+add+h.slice(i):h+add};

/* ===================== Refugio: textos ===================== */
const Vr803=V.r;V.r=function(){let h=Vr803();
 if(sec7==='cocina')h=h.replace('<b>cubierto: el sol de un día nublado da más de lo que gastas</b>','<b>cubierto con el sol de un día normal</b>');
 return h.replace(/<b>∞ de (\d+) días<\/b>/,'<b>cubierto</b>')};
const cuenta803=cuenta8;cuenta8=function(s,R){let t=cuenta803(s,R);if(s!=='energia')return t;const q=R.s.energia;
 t=t.replace('al día de sol en día nublado (PVGIS)',`al día de sol en un día nublado del peor mes del año${q.sol&&q.sol.badMes!=null?' ('+['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][q.sol.badMes]+')':''} (PVGIS)`);
 if(q.pilWh)t+=`<p class="xs">Incluye ${fmtN(q.pilWh)} Wh de pilas con su capacidad apuntada.</p>`;return t};

/* ===================== G4 · Restaurar: antes, copia de lo que hay; no se pisan las copias «antes de» ===================== */
const PREMIG803=['planb-premig','planb-premig7','planb-premig8','planb-premig802',BK803];
importar=function(el){const f=el.files[0];el.value='';if(!f)return;f.text().then(async t=>{let x;try{x=JSON.parse(t)}catch(e){return note('Archivo no válido.')}const data=x&&x.app==='planb'&&x.data?x.data:x;
 if(!data||typeof data!=='object'||!(Array.isArray(data.registro)||data.hogar||data.perfil))return note('Ese archivo no es una copia de Plan B.');
 if(!await ask(`<h2>¿Sustituir todos los datos?</h2><p>Se reemplaza lo de este dispositivo por la copia${x.fecha?' del '+esc(fmtD(String(x.fecha).slice(0,10))):''}. Antes, Plan B guarda una copia de lo que hay ahora (Ajustes › Copias en este móvil).</p>`,'Sustituir','Cancelar'))return;
 try{LS.setItem(BKR803,JSON.stringify({at:new Date().toISOString(),de:APPV,app:APPV,data:D}))}catch(e){return note('No hay sitio para guardar la copia de seguridad: no se ha restaurado nada.')}
 const keep={};PREMIG803.forEach(k=>{const v=LS.getItem(k);if(v!=null)keep[k]=v});
 D=data;migrate();PREMIG803.forEach(k=>{if(keep[k]!=null)try{LS.setItem(k,keep[k])}catch(e){}});save();applyCfg();wz=null;askedFill=false;boot();note('Copia restaurada.')})};
const dlCopy802=dlCopy;dlCopy=function(key){if(key!==BK803&&key!==BKR803)return dlCopy802(key);const raw=LS.getItem(key);if(!raw)return note('No hay copia guardada.');let x;try{x=JSON.parse(raw)}catch(e){return note('La copia está dañada.')}
 shareFile({app:'planb',ver:x.de??x.ver??0,av:x.app||APPV,fecha:x.at,data:x.data},(key===BK803?'planb-copia-antes-de-8.0.3-':'planb-copia-antes-de-restaurar-')+String(x.at||today()).slice(0,10)+'.json')};
const updHtml802=updHtml;updHtml=function(){let h=updHtml802();[[BK803,'antes de la 8.0.3'],[BKR803,'antes de restaurar']].forEach(([k,l])=>{if(!LS.getItem(k))return;const b=` <button type="button" class="link" onclick="dlCopy('${k}')">${l}</button>`;
 h=/Copias en este móvil:/.test(h)?h.replace(/(Copias en este móvil:[\s\S]*?)(<\/p>)/,`$1${b}$2`):h.replace('</section>',`<p class="xs mut">Copias en este móvil:${b}</p></section>`)});return h};

/* Omisiones antiguas de puntos que se han movido: se guardan, pero ya no se muestran (se ve la copia en su sitio nuevo) */
sinCubrir802=(f=>function(){const old=new Set(OMV803.map(x=>x[0]));return f().filter(q=>!old.has(q.k))})(sinCubrir802);
boot();
