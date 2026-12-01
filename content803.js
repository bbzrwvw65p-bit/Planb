/* Plan B 8.0.3 · Contenido: Comunicaciones en 4 formularios (receptor, para hablar, por satélite, señales), luz con batería propia,
   eficiencia reportada, plan para el calor sin luz, inversión puntual, misiones con su sección y su tipo, «Nota de la misión».
   Sin marcas ni modelos. Lo que es regla propia va marcado como Plan B. Lista aprobada por Joel el 1 dic 2026. */
'use strict';
/* ---------- 15 · Comunicaciones: un formulario por tipo de equipo, todos con «Cuántos» ---------- */
const RAD803=['Radio AM/FM','Receptor o escáner'];
const HAB803=['Walkie PMR446','Walkie de doble banda','Emisora CB 27 MHz','Estación de radioaficionado','Nodo de malla (radio de largo alcance)'];
const SAT803=['Móvil con SOS por satélite','Mensajero por satélite','Internet por satélite'];
const SEN803=['Silbato de señales','Espejo de señales','Antena externa','Otro'];
const ALIM803=['Pilas','Batería recargable','Dinamo o manivela','Solar','Red eléctrica','Varias de estas'];
const CANAL803=['Walkie PMR446','Walkie de doble banda','Emisora CB 27 MHz','Estación de radioaficionado'];
const WCOM803=['Emisora CB 27 MHz','Estación de radioaficionado','Nodo de malla (radio de largo alcance)','Internet por satélite'];
/* Quién cubre qué (8 y 11): recibir avisos, enviar avisos o pedir ayuda, hablar con los tuyos */
const RECIBIR803=['Receptor o escáner','Estación de radioaficionado','Mensajero por satélite','Internet por satélite','Emisora CB 27 MHz','Nodo de malla (radio de largo alcance)'];
const ENVIAR803=['Estación de radioaficionado','Mensajero por satélite','Internet por satélite','Emisora CB 27 MHz','Nodo de malla (radio de largo alcance)','Móvil con SOS por satélite'];
const KCOM803={'Receptor de radio':RAD803,'Para hablar':HAB803,'Por satélite':SAT803,'Señales y accesorios':SEN803};
const kindOfCom803=o=>Object.keys(KCOM803).find(k=>KCOM803[k].includes(o))||'Señales y accesorios';
F7.com.kinds={
 'Receptor de radio':[['opcion','Qué es',RAD803,'@com'],['n','Cuántos','num',null,1],['alim','Con qué funciona',ALIM803,'alimCom',1],['sinInternet','¿Funciona sin internet?',['Sí','No'],'sinInternet',1],['canal','Emisora local (frecuencia), si la sabes','text','emisoraLocal',1]],
 'Para hablar':[['opcion','Qué es',HAB803,'@com'],['n','Cuántos','num',null,1],['alim','Con qué funciona',ALIM803,'alimCom',1],
  ['canal','Canal, subtono o frecuencia acordada','text',null,1,['opcion',CANAL803.join('|')]],
  ['w','Potencia (W) si va enchufado','num','w',1,['opcion',WCOM803.join('|')]],['enc','Encendido todo el día','chk','encendido',1,['opcion',WCOM803.join('|')]]],
 'Por satélite':[['opcion','Qué es',SAT803,'@com'],['n','Cuántos','num',null,1],
  ['w','Potencia (W) si va enchufado','num','w',1,['opcion','Internet por satélite']],['enc','Encendido todo el día','chk','encendido',1,['opcion','Internet por satélite']]],
 'Señales y accesorios':[['opcion','Qué es',SEN803,'@com'],['n','Cuántos','num',null,1]]};
/* «Batería para móviles» sale de Comunicaciones (sus filas pasan a Energía › Batería portátil USB sin perder nada) */
{const i=COM7.indexOf('Batería para móviles');if(i>-1)COM7.splice(i,1)}
if(!COM7.includes('Móvil con SOS por satélite'))COM7.splice(COM7.indexOf('Mensajero por satélite'),0,'Móvil con SOS por satélite');
/* Silbato y espejo son señales: no cuentan como «pedir ayuda a distancia» */
Object.assign(COMG7,{'Silbato de señales':'señal','Espejo de señales':'señal','Antena externa':'señal','Móvil con SOS por satélite':'ayuda'});
/* SOS por satélite: verificado el 1 dic 2026 en el soporte oficial (Emergencia SOS vía satélite, disponible en España con Baleares y Canarias;
   los mensajes normales por satélite no están disponibles en España). En la app no se nombra ninguna marca. */
const SOSSAT803=['Soporte oficial del fabricante · SOS por satélite (España)','https://support.apple.com/es-es/101573'];
const SOSSAT_TXT803='Algunos móviles recientes pueden escribir al 112 por satélite cuando no hay cobertura móvil ni wifi. En España funciona, también en Baleares y Canarias, en los modelos que lo traen: míralo en los ajustes de tu móvil. Solo sirve para emergencias: no sirve para hablar o escribir a los tuyos ni para recibir avisos. Hay que estar al aire libre, con el cielo y el horizonte despejados, y depende de la batería del móvil.';
/* ---------- 5 · Luz con batería propia ---------- */
{const IL=F7.energia.kinds['Iluminación'],LE=LUZ_E802.join('|'),cx=IL.find(f=>f[0]==='conex');
 if(cx){cx[2]=CONEX7.slice()}
 const at=IL.findIndex(f=>f[0]==='horasDia');
 IL.splice(at,0,['bpWh','Capacidad de su batería (Wh)','num','bateriaPropia',1,['conex','Batería propia']],['bpMah','O capacidad en mAh','num','mah',1,['conex','Batería propia']],
  ['bpCarga','Carga ahora (%)','num',null,1,['conex','Batería propia']],['horasBat','O horas que dura con la carga llena (etiqueta)','num','horasLuz',1,['conex','Batería propia']]);
 IL.forEach(f=>{if(f[0]==='w'&&!f[5])f[5]=['tipoLuz',LE]})}
/* ---------- 6 · Eficiencia reportada en placas y generadores ---------- */
const EFK803=['Placa solar','Generador','Aerogenerador pequeño','Manivela o dinamo','Otro generador'];
EFK803.forEach(k=>{const f=F7.energia.kinds[k];if(!f||f.some(x=>x[0]==='eficSabe'))return;
 f.push(['eficSabe','Eficiencia reportada',['No la conozco','La conozco'],'eficiencia',1],['efic','Eficiencia (%)','num','eficiencia',1,['eficSabe','La conozco']])});
/* Generador: a qué carga es el consumo de la etiqueta (M12) */
{const G=F7.energia.kinds['Generador'];if(G&&!G.some(f=>f[0]==='cargaCons')){const i=G.findIndex(f=>f[0]==='consumoLh');G.splice(i+1,0,['cargaCons','¿A qué carga es ese consumo? (etiqueta)',['100 %','75 %','50 %','25 %','No lo sé'],'combustibleGen',1])}}
/* Pilas: capacidad de la etiqueta para que sumen Wh (M7) */
{const P=F7.energia.kinds['Pilas'];if(P&&!P.some(f=>f[0]==='mahPila'))P.splice(2,0,['mahPila','mAh de cada pila (etiqueta), si lo sabes','num','mah',1])}
/* Batería USB: fecha de carga (misión movil) */
{const U=F7.energia.kinds['Batería portátil USB'];if(U&&!U.some(f=>f[0]==='fechaCarga'))U.push(['fechaCarga','Fecha en que la cargaste','date',null,1])}
/* ---------- 15 · Campos según el tipo ---------- */
/* Cocina: bombonas y gas solo para gas; consumo para casi todo; días declarados para lo que no tiene datos */
{const C=F7.cocina.kinds['Forma de cocinar'],set=(k,cond,lab)=>{const f=C.find(x=>x[0]===k);if(f){if(cond)f[5]=['tipo',cond];if(lab)f[1]=lab}};
 const GAS='Bombona de butano|Bombona de propano|Cartucho de camping',NOEL='Bombona de butano|Bombona de propano|Cartucho de camping|Gas natural de red|Barbacoa|Hornillo de alcohol|Otra';
 set('n',GAS,'Cuántas (bombonas o cartuchos)');set('peso',GAS);set('consumo',COC7.filter(t=>t!=='Gas natural de red').join('|'),'Consumo de la etiqueta (g/h si es gas, W si es eléctrica)');set('diasDecl',NOEL)}
/* Agua › Potabilizar: con «Hervir» no hay litros ni caducidad (lo gasta Cocina) */
{const P=F7.agua.kinds['Potabilizar'];P.forEach(f=>{if(f[0]==='litrosTrat'||f[0]==='caduca')f[5]=['metodo','Filtro|Pastillas|Lejía apta para agua de bebida']})}
/* Botiquín: las opciones (lista larga) se separan de los requisitos de Cruz Roja (G1); caducidad solo en lo que caduca */
const BOT_OPC803=[...BOT_C7.filter(e=>e!=='Otro'),'Manual de primeros auxilios en papel','Otro'];
BOT_C7.splice(0,BOT_C7.length,...BOT_CR8,'Vendas hemostáticas');
const CADB803=['Guantes de látex o vinilo','Toallitas de alcohol (para las manos)','Suero fisiológico','Antiséptico','Gasas','Esparadrapo','Tiritas','Vendas de diferentes tamaños','Vendas hemostáticas','Suero oral','Otro'];
{const E=F7.botiquin.kinds['Elemento'];E[0][2]=BOT_OPC803;const c=E.find(f=>f[0]==='caduca');if(c)c[5]=['elemento',CADB803.join('|')]}
/* Seguridad: caducidad solo en lo que caduca o se revisa; herramientas con «Qué incluye» */
{const S=F7.otros.kinds['Seguridad'],c=S.find(f=>f[0]==='caduca');if(c){c[1]='Caducidad o próxima revisión';c[5]=['articulo','Mascarilla de protección facial|Extintor|Detector de humo|Otro']}
 if(!S.some(f=>f[0]==='incluye'))S.push(['incluye','Qué incluye','text',null,1,['articulo','Herramientas para reparar']])}
/* Dinero › Efectivo: un solo «Dónde» */
F7.dinero.kinds['Efectivo']=[['importe','Importe (€)','num','efectivo'],['donde','Dónde',['Casa','Mochila de evacuación','Vehículo','Otro sitio']],['dondeTxt','Sitio exacto','text',null,1]];
/* Documentos: formulario propio para los contactos en papel */
F7.doc.kinds['Contactos en papel']=[['copias','Cuántas copias en papel','num'],['actualizado','Última vez que la pusiste al día','date','contactosPapel'],['digital','Copia digital sin conexión',['Sí','No'],'digitalOff',1]];
/* Evacuación: mochila revisada, ruta con desde y hasta, destino con lugar y contacto, kit para animales */
F7.evac.kinds['Mochila']=[['persona','De quién','@per'],['pesoKg','Peso (kg)','num',null,1],['basico','¿Lleva lo básico?',['Sí','No'],'mochila',1],['revisada','Revisada el','date',null,1]];
F7.evac.kinds['Ruta']=[['desde','Desde','text'],['hasta','Hasta','text'],['modo','Cómo',['A pie','En vehículo','En transporte público']],['probada','Fecha en que la recorristeis','date','rutaProbada',1]];
F7.evac.kinds['Destino']=[['tipo','Destino',['Fuera de la zona','Punto que indique Protección Civil']],['lugar','Qué lugar es','text'],['contacto','Contacto allí','text',null,1],['comoLlegar','Cómo llegar (ruta)','text',null,1]];
F7.evac.kinds['Kit para animales']=[['animal','Para qué animal','text'],['transportin','Transportín o correa',['Sí','No']],['diasComida','Días de comida que lleva','num',null,1]];
/* Seguridad y otros: plan para el calor sin luz (9) no es un objeto: va con su propio formulario (Plan B), no en el Refugio */
/* ---------- Explicaciones nuevas ---------- */
Object.assign(GL7,{
 'Receptor de radio':['Receptor de radio (solo escuchar)','Una radio que solo recibe: noticias y avisos oficiales sin internet. No sirve para hablar. Mejor con pilas, dinamo o solar.'],
 'Para hablar':['Para hablar','Walkies, emisoras o un nodo de malla: hablas o escribes con otros equipos iguales sin cobertura. Acordad canal y subtono.'],
 'Por satélite':['Por satélite','Equipos que usan satélites en vez de la red móvil: un móvil con SOS por satélite, un mensajero por satélite o internet por satélite. Cada uno sirve para cosas distintas: toca «?».'],
 'Señales y accesorios':['Señales y accesorios','Silbato, espejo de señales o antena externa. Ayudan a que te encuentren o a oír mejor, pero no envían avisos a distancia.'],
 'Receptor o escáner':['Receptor o escáner','Una radio que solo escucha y recibe más bandas que la AM/FM, por ejemplo onda corta, que llega muy lejos. Sirve para recibir avisos a distancia, no para enviarlos.'],
 'Móvil con SOS por satélite':['Móvil con SOS por satélite',SOSSAT_TXT803,SOSSAT803],
 'Mensajero por satélite':['Mensajero por satélite','Un aparato pequeño que envía y recibe mensajes de texto por satélite, sin cobertura. Sirve para escribir a los tuyos y para pedir ayuda. Suele necesitar una cuota al mes.'],
 'Internet por satélite':['Internet por satélite','Una antena que da internet por satélite. Necesita electricidad y una cuota al mes: en Plan B es un gasto mensual, no una inversión puntual.'],
 alimCom:['Con qué funciona','Pilas, batería recargable, dinamo o manivela, solar o enchufe. Sin red eléctrica, lo mejor es que funcione con pilas, dinamo o solar.'],
 sinInternet:['¿Funciona sin internet?','Una radio de verdad (AM/FM u onda corta) funciona sin internet. Una «radio por internet» o una app no sirven si se cae la red.'],
 emisoraLocal:['Emisora local','La frecuencia de la emisora que da los avisos de tu zona. Si la apuntas, la tienes a mano sin internet.'],
 eficiencia:['Eficiencia reportada','Qué parte de su potencia nominal da de verdad, según el fabricante o una prueba tuya (%). No es la eficiencia del panel que sale en la ficha (unos 20 %): esa ya está dentro de los vatios. Si no la conoces, Plan B usa para la placa un 86 % (las pérdidas habituales de una instalación, 14 %, que usa PVGIS) y para los generadores la potencia de la etiqueta.'],
 contactosPapel:['Contactos en papel','Teléfonos de la familia, el médico, el contacto de fuera y los servicios de emergencia, escritos en papel. Ponlos al día cuando cambie alguno.'],
 mochila:['Mochila de evacuación','Una por persona, preparada para salir en minutos: agua, comida, linterna, botiquín, documentos, efectivo, medicación y ropa (Comisión Europea, Protección Civil).'],
 calorPlan:['Plan para el calor sin luz','Sin luz no hay aire acondicionado ni ventilador de enchufe. El plan: saber qué habitación de casa se queda más fresca, tener agua de más para beber y, si quieres, algo para mover el aire (abanico de mano o ventilador a pilas o USB). Plan B no recomienda comprar aire acondicionado para esto.'],
 inversion:['Inversión puntual','Un gasto de una sola vez, aparte de tu presupuesto al mes. Solo acorta el camino: el objetivo de tu nivel no sube ni baja y gastar no da XP. Plan B no muestra precios.'],
 genInteres:['Guardar y generar electricidad','Si en casa hay un aparato médico o una nevera de medicinas, o si dices que te interesa, tener una forma de guardar y otra de generar electricidad pasa a ser un requisito. Si no, es opcional y da XP al comprobarlo (regla de Plan B).'],
 notaMision:['Nota de la misión','Lo que quieras recordar de la misión: qué hiciste, qué faltó, qué mejoraríais. Se guarda solo en este móvil. Nunca apuntes contraseñas ni números de cuenta.']});
/* ---------- 10 y 17 · Preguntas nuevas en «Tus preferencias» (sin tocar las respuestas que ya hay) ---------- */
const INV803=['No','Hasta 300 €','De 300 a 1.500 €','Más de 1.500 €'];
(function(){const pref=HQ.find(s=>s.id==='pref');if(!pref)return;const i=pref.q.findIndex(q=>q.k==='presupuesto');
 if(!pref.q.some(q=>q.k==='inversion'))pref.q.splice(i+1,0,{k:'inversion',l:'¿Quieres hacer una inversión puntual?',ty:'one',o:INV803,hint:'Aparte del presupuesto al mes. Sirve para sugerirte cosas que acortan el camino; el objetivo de tu nivel no cambia y gastar no da XP. Plan B no muestra precios.',f:'doc'});
 if(!pref.q.some(q=>q.k==='genInteres'))pref.q.push({k:'genInteres',l:'¿Te interesa poder guardar y generar electricidad en casa?',ty:'one',o:['No','Sí'],hint:'Si dices que sí, o si hay un aparato médico o una nevera de medicinas, Plan B lo pide para subir. Si no, es opcional y da XP al comprobarlo.',f:'energia'})})();
/* ---------- 14 · Misión → sección y tipo (si no está aquí, se usa FR2SEC) ---------- */
const MIS2SEC={luz:['energia','Iluminación',{tipoLuz:'Linterna'}],movil:['energia','Batería portátil USB'],radio:['com','Receptor de radio',{opcion:'Radio AM/FM'}],
 energia2:['energia','Estación o batería grande'],energia3:['energia','Estación o batería grande'],energia4:['energia','Placa solar'],
 medelec:['energia','Aparato',{grupo:'Aparato médico',enc:'Sí'}],sanea:['higiene','Artículo',{articulo:'Váter de emergencia y bolsas'}],higiene:['higiene','Artículo'],
 termico:['otros','Seguridad',{articulo:'Mantas o sacos de dormir'}],efectivo:['dinero','Efectivo'],finanzas:['dinero','Efectivo'],cocinar:['cocina','Forma de cocinar'],
 reubicacion:['evac','Destino'],medicacion:['medic'],medcronica:['medic'],botiquin:['botiquin','Elemento'],botiquin2:['botiquin','Elemento'],
 agua:['agua','Envases'],agua14:['agua','Envases'],lluvia:['agua','Depósito o aljibe'],comida:['comida','Alimento',{cocinar:'No'}],despensa14:['comida','Alimento'],inventario:['comida','Alimento'],despensa3:['comida','Alimento'],
 walkies:['com','Para hablar',{opcion:'Walkie PMR446'}],mochila:['evac','Mochila'],mascotas:['evac','Kit para animales'],vehiculo:['evac'],
 documentos:['doc','Documento'],digital:['doc','Documento'],seghogar:['otros','Seguridad']};
/* Misiones que son acciones o hábitos: se cierran con «Lo he hecho» y una nota (arreglo 5). c: lo que tiene que estar apuntado antes */
const ACT803={seghogar:{},vehiculo:{},finanzas:{},
 medelec:{c:R=>R.S('energia').some(r=>r.grupo==='Aparato médico'&&num7(r.w)>0),m:'Antes, apunta el aparato médico con su potencia en Energía › Dispositivos.',go:"sec7='energia';go('r')"},
 medicacion:{c:R=>!R.s.medic.needMed||R.s.medic.meds.length>0,m:'Antes, apunta la medicación de cada persona en Medicación.',go:"sec7='medic';go('r')"},
 medcronica:{c:R=>!R.s.medic.needMed||R.s.medic.meds.length>0,m:'Antes, apunta la medicación de cada persona en Medicación.',go:"sec7='medic';go('r')"}};
/* Obligatorio solo al apuntar desde una misión */
const REQM803={botiquin:{Elemento:'cant'},com:{'Receptor de radio':'n','Para hablar':'n','Por satélite':'n','Señales y accesorios':'n'},cocina:{'Forma de cocinar':'n'},evac:{Ruta:'probada'}};
/* ---------- 13 · Textos de las misiones ---------- */
const MTXT803={luz:[[/Anota modelo,/,'Anota el tipo,']],
 medelec:[[/al menos 24 h \(72 h en el nivel 2\), y avisa a tu compañía eléctrica/,'al menos 24 h en el nivel 1 y 72 h en el nivel 2, y avisa a tu empresa distribuidora (la de las averías en tu factura)'],[/Anótalo\.$/,'Ciérrala con «Lo he hecho» y una nota.']],
 efectivo:[[/ \(la cantidad es opcional\)/,'']],
 evacuacion:[[/Apúntalas en el plan del hogar\./,'Apúntalas en Evacuación › Ruta, con la fecha en que las recorristeis.']],
 agua:[[/\(FEMA: 1 galón\)/,'(FEMA)']],
 digital:[[/$/,' La contraseña, no la apuntes en la app.']],
 seghogar:[[/$/,' Ciérrala con «Lo he hecho» y una nota de lo que hiciste.']],vehiculo:[[/$/,' Ciérrala con «Lo he hecho» y una nota.']],finanzas:[[/$/,' Ciérrala con «Lo he hecho»: apunta que existe y dónde, sin números de cuenta.']]};
CUR.forEach(d=>{const fx=MTXT803[d.k];if(!fx||d.w803)return;const o=d.o;d.o=typeof o==='function'?(x=>{let t=o(x);fx.forEach(([a,b])=>{t=t.replace(a,b)});return t}):o;d.w803=1});
{const z=ZMIS8.find(q=>q[1]==='z9');if(z)z[3]=z[3].replace('contada como diario de supervivencia','y apunta cada día en la nota de la misión qué ha pasado')}
