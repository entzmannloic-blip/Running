

/* ===== helpers ===== */
/* Acces au stockage local TOLERANTS A L'ECHEC. Selon le navigateur et le
   mode de navigation, localStorage peut lever au lieu de renvoyer null
   (quota nul, stockage desactive, iframe restreinte). Un seul acces non
   protege suffit alors a interrompre le script qui le contient. Ces trois
   helpers absorbent l'echec : l'app perd sa persistance, jamais son
   fonctionnement. */
/* Compte a rebours AVANT UNE COURSE — source unique.
   Trois formules coexistaient : Math.round sur minuit, Math.ceil sur midi, et
   Math.ceil contre `new Date()` NON remis a minuit. Cette derniere comptait
   les heures ecoulees dans la journee comme un jour entier : l'accueil
   affichait J-80 pendant que la vue Courses affichait J-81 pour la meme
   course. On normalise les deux bornes a minuit et on arrondit au plus
   proche : un seul chiffre dans toute l'app. */
function _joursAvant(dateStr){
  var d=new Date(String(dateStr).slice(0,10)+'T00:00:00');
  var t=new Date();t.setHours(0,0,0,0);
  return Math.round((d-t)/86400000);
}
function _lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function _lsSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
function _lsDel(k){try{localStorage.removeItem(k);return true;}catch(e){return false;}}
/* Compteur global assurant l'unicite des id de degrade SVG (voir sparkline). */
let _gradSeq=0;
function rpeColor(r){return r<=3?'#16a34a':r<=5?'#F4561D':r<=6.9?'#CA8A04':r<=8?'#CA8A04':'#DC2626';}
function rpeScale(r){let h='';for(let i=1;i<=10;i++){const on=i<=Math.round(r);h+=`<div class="rpe-seg" style="background:${on?rpeColor(r):''}"></div>`;}return h;}
function catBadge(c){return c==='specifique'?'<span class="cat-badge cat-specifique">Spécifique</span>':'<span class="cat-badge cat-classique">Classique</span>';}
function stChip(st){const m={a_faire:['st-afaire','À faire'],fait:['st-fait','Fait ✓'],partiel:['st-partiel','Partiel'],manque:['st-manque','Manqué'],skipped:['st-manque','Sautée'],echec:['st-partiel','Annulée']};const x=m[st]||m.a_faire;return `<span class="st-chip ${x[0]}">${x[1]}</span>`;}
function prCelebration(o){if(!o)return'';const pr=o.pr||0,ach=o.ach||0;if(pr+ach<=0)return'';
  /* lot 5 : records de la séance, sobres, sans emoji */
  const parts=[];if(pr>0)parts.push(`<b>${pr}</b> record${pr>1?'s':''} perso`);if(ach>0)parts.push(`<b>${ach}</b> trophée${ach>1?'s':''} de segment`);
  const detail=(o.pr_detail&&o.pr_detail.length)?`<div class="prc-detail">${o.pr_detail.map(d=>`<span class="ac-puce or">${_sansEmoji(d)}</span>`).join('')}</div>`:'';
  return `<div class="prc"><span class="prc-ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="15" r="5.5"/><path d="M8.5 10.5 6 3h4l2 4 2-4h4l-2.5 7.5"/></svg></span><div class="prc-body"><p class="prc-titre">Records tombés</p><p class="prc-row">${parts.join(' · ')}</p>${detail}</div></div>`;}
function fmt(s){const m=Math.floor(s/60),x=s%60;return x?`${m} min ${String(x).padStart(2,'0')}`:`${m} min`;}
function paceFmt(s){const m=Math.floor(s/60),x=Math.round(s%60);return `${m}:${String(x).padStart(2,'0')}`;}
function isoWeek(d){d=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-day);const ys=new Date(Date.UTC(d.getUTCFullYear(),0,1));return Math.ceil((((d-ys)/86400000)+1)/7);}
/* Semaine du plan, numérotation continue : 2026-W49…W53 = S49…S53, puis 2027-W01 = S54… (ancre : lundi 9 mars 2026 = S11). */
function semPlan(d){d=d?new Date(d):new Date();var day=d.getDay()||7,m=new Date(d.getFullYear(),d.getMonth(),d.getDate()-(day-1));return 11+Math.round((m-new Date(2026,2,9))/(7*86400000));}
/* Libellé affiché : la saison 2026-2027 (S49 et suivantes) se numérote S1, S2… comme le plan (docs/saison-2027). */
/* ===== SOCLE DES KPI (audit du 31/12/2026) =====
   LA définition d'une sortie facile, d'une séance de qualité et d'une course. Tous les KPI passent par ici.
   gen.py pose realise.nature au build (même règle) ; le calcul sert aux séances saisies dans l'app. */
var _QUAL_RE=/seuil|tempo|vma|vitesse|fraction|fartlek|c[oô]tes?(?![a-zà-ÿ])|intervalle|allure marathon|sp[ée]cifique marathon|longue sp[ée]cifique|allure soutenue|neuromusculaire|(?:^|[^a-zà-ÿ])test(?![a-zà-ÿ])/;
function _nature(s){
  var r=s.realise||{};if(r.nature)return r.nature;
  var ty=String(s.type||'').toLowerCase(),ti=String(s.titre||'').toLowerCase();
  if(/^course|objectif/.test(ty))return 'course';
  var nu=ti.replace(/\([^)]*\)/g,''),t=(/\([^)]*remplac/.test(ti)||r.hors_projection)?nu:ty+' '+nu;
  if(!r.hors_projection&&_QUAL_RE.test(t))return 'qualite';
  return (r.fc_moy||0)>154?'soutenue':'facile';
}
function _estCourue(s){var r=s.realise;return !!(r&&(r.statut==='fait'||r.statut==='partiel')&&r.km>0);}
function _allureS(a){var m=/(\d):(\d\d)/.exec(a||'');return m?(+m[1])*60+(+m[2]):null;}
/* sortie facile sur route, comparable d'une semaine à l'autre : Z2 ou moins, 4:45 à 7:00/km, 3 km ou plus, moins de 15 m de D+ par km */
function _facileRoute(s){var r=s.realise||{},p=_allureS(r.allure);
  return _estCourue(s)&&_nature(s)==='facile'&&!r.fc_suspecte&&!!r.fc_moy&&p!==null&&p>=285&&p<=420&&r.km>=3&&(r.elevation_gain||0)/r.km<15&&!/trail/i.test((s.type||'')+' '+(s.titre||''));}
function semLib(n){n=+n;return n>=49?n-48:n;}
/* nom affiché partout pareil : « S5 » sur l'Accueil comme dans le Cockpit (interne : 53) */
function semNom(x){return 'S'+semLib(String(x).replace(/^S/,''));}
/* semaine nommée par la date de son lundi, sans ambiguïté d'une saison à l'autre (« S2 » désignait mars ou décembre) */
function semDate(x){var d=new Date(2026,2,9+(+String(x).replace(/^S/,'')-11)*7);return d.getDate()+'/'+(d.getMonth()+1);}
/* année affichée : la plus récente qui a au moins une sortie (SAISON_AN, calculée au build) */
function _anAff(){return (typeof SAISON_AN!=='undefined'&&SAISON_AN&&SAISON_AN.annee)||new Date().getFullYear();}
function _hmAn(){var p=_anAff()+'-',o={};Object.keys(HEATMAP).forEach(function(k){if(k.indexOf(p)===0)o[k]=HEATMAP[k];});return o;}
function _fmtFR(iso){var d=new Date(iso+'T12:00:00');return (d.getDate()===1?'1er':d.getDate())+' '+_AC_M[d.getMonth()];}

/* ===== graphes SVG ===== */
function chartLine(vals,o){o=o||{};const color=o.color||'#F4561D',h=o.h||150,fmtY=o.fmtY||(v=>v),baseline=o.baseline,todayIdx=o.todayIdx,labels=o.labels;
  const W=720,pad=30,padB=22,padT=12;const idx=vals.map((v,i)=>[i,v]).filter(p=>p[1]!=null);if(!idx.length)return'';
  const ys=idx.map(p=>p[1]);let max=Math.max(...ys),min=Math.min(...ys);if(baseline!=null){max=Math.max(max,baseline);min=Math.min(min,baseline);}
  const rng=(max-min)||1;max+=rng*0.12;min-=rng*0.12;if(min<0&&Math.min(...ys)>=0)min=0;max=Math.ceil(max);min=Math.floor(min);const n=vals.length;
  const X=i=>pad+(W-pad-12)*i/(n-1);const Y=v=>padT+(h-padT-padB)*(1-(v-min)/(max-min));
  let line='',area='',lastX=0;idx.forEach((p,k)=>{const cx=X(p[0]),cy=Y(p[1]);if(k===0){line=`M ${cx.toFixed(1)} ${cy.toFixed(1)}`;area=`M ${cx.toFixed(1)} ${(h-padB).toFixed(1)} L ${cx.toFixed(1)} ${cy.toFixed(1)}`;}else{line+=` L ${cx.toFixed(1)} ${cy.toFixed(1)}`;area+=` L ${cx.toFixed(1)} ${cy.toFixed(1)}`;}lastX=cx;});
  area+=` L ${lastX.toFixed(1)} ${(h-padB).toFixed(1)} Z`;
  let bl='';if(baseline!=null){const by=Y(baseline);bl=`<line x1="${pad}" y1="${by.toFixed(1)}" x2="${W-12}" y2="${by.toFixed(1)}" stroke="#DC2626" stroke-dasharray="4 4" stroke-width="1.2"/><text x="${W-14}" y="${(by-4).toFixed(1)}" font-size="9" fill="#DC2626" text-anchor="end">seuil 1.5</text>`;}
  let td='';if(todayIdx!=null){const tx=X(todayIdx);td=`<line x1="${tx.toFixed(1)}" y1="${padT}" x2="${tx.toFixed(1)}" y2="${h-padB}" stroke="#A1A1AA" stroke-dasharray="3 3"/><text x="${tx.toFixed(1)}" y="9" font-size="8.5" fill="#6B6B74" text-anchor="middle">aujourd'hui</text>`;}
  /* L'id du degrade etait derive de la seule couleur : deux graphiques de
     meme teinte produisaient deux <linearGradient> avec le MEME id, et
     url(#id) resolvait alors toujours vers le premier — remplissage errone
     sur le second. Un compteur global garantit l'unicite. */
  _gradSeq=(_gradSeq||0)+1;
  const gid='g'+color.replace('#','')+'_'+_gradSeq;
  const yl=`<text x="2" y="${(Y(max)+8).toFixed(1)}" font-size="9" fill="#6B6B74">${fmtY(max)}</text><text x="2" y="${(Y(min)+2).toFixed(1)}" font-size="9" fill="#6B6B74">${fmtY(min)}</text>`;
  let xl='';if(labels){xl=idx.filter((_,k)=>k%Math.ceil(idx.length/6)===0).map(p=>`<text x="${X(p[0]).toFixed(1)}" y="${h-6}" font-size="8" fill="#6B6B74" text-anchor="middle">${labels[p[0]]||''}</text>`).join('');}
  let ann='';if(o.annotate){const pp=[];for(let i=0;i<vals.length;i++){if(vals[i]==null)continue;const a=(i>0?vals[i-1]:null),b=(i<vals.length-1?vals[i+1]:null);let lab=false,up=true;if(a==null||b==null){lab=true;up=(b!=null?vals[i]>=b:(a!=null?vals[i]>=a:true));}else if(vals[i]>a&&vals[i]>=b){lab=true;up=true;}else if(vals[i]<a&&vals[i]<=b){lab=true;up=false;}if(lab)pp.push({i,up});}ann=pp.map(p=>`<text x="${X(p.i).toFixed(1)}" y="${(p.up?Y(vals[p.i])-6:Y(vals[p.i])+13).toFixed(1)}" font-size="9" font-weight="700" fill="#6B6B74" text-anchor="middle">${fmtY(vals[p.i])}</text>`).join('');}
  return `<svg viewBox="0 0 ${W} ${h}" class="chart-svg"><defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".32"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${bl}<path d="${area}" fill="url(#${gid})"/><path d="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>${td}${ann}${yl}${xl}</svg>`;
}
function svgMountain(){const wks=SEMAINES.filter(s=>s.num>=25);const W=760,h=195,padT=24,padB=26,padX=10,n=wks.length,maxKm=92;
  const X=i=>padX+(W-2*padX)*i/(n-1);const Y=km=>padT+(h-padT-padB)*(1-km/maxKm);
  const line='M '+wks.map((w,i)=>`${X(i).toFixed(1)} ${Y(w.km).toFixed(1)}`).join(' L ');
  const area=`M ${X(0).toFixed(1)} ${h-padB} `+wks.map((w,i)=>`L ${X(i).toFixed(1)} ${Y(w.km).toFixed(1)} `).join('')+`L ${X(n-1).toFixed(1)} ${h-padB} Z`;
  const mk=(num,emoji,lab,up)=>{const i=wks.findIndex(w=>w.num===num);if(i<0)return'';const cx=X(i),cy=Y(wks[i].km);return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.5" fill="#fff" stroke="#52525B" stroke-width="2"/><text x="${cx.toFixed(1)}" y="${(up?cy-8:cy+15).toFixed(1)}" font-size="12" text-anchor="middle">${emoji}</text><text x="${cx.toFixed(1)}" y="${up?(cy-21).toFixed(1):(h-7)}" font-size="8.5" fill="#6B6B74" text-anchor="middle" font-weight="700">${lab}</text>`;};
  const tpidx=[];wks.forEach((w,i)=>{const a=i>0?wks[i-1].km:null,b=i<n-1?wks[i+1].km:null;let lab=false;if(a==null||b==null)lab=true;else if((w.km>a&&w.km>=b)||(w.km<a&&w.km<=b))lab=true;if(lab&&![42,37,45,48].includes(w.num))tpidx.push(i);});
  const kmlab=tpidx.map(i=>{const w=wks[i];const up=(i>0)?(w.km>=wks[i-1].km):true;return `<text x="${X(i).toFixed(1)}" y="${(up?Y(w.km)-6:Y(w.km)+13).toFixed(1)}" font-size="8.5" font-weight="700" fill="#6B6B74" text-anchor="middle">${w.km}</text>`;}).join('');
  const cur=`<circle cx="${X(0).toFixed(1)}" cy="${Y(wks[0].km).toFixed(1)}" r="7" fill="#16a34a" opacity=".25"/><circle cx="${X(0).toFixed(1)}" cy="${Y(wks[0].km).toFixed(1)}" r="3.5" fill="#16a34a"/>`;
  const cols=wks.map((w,i)=>`<rect x="${(X(i)-(W-2*padX)/n/2).toFixed(1)}" y="0" width="${((W-2*padX)/n).toFixed(1)}" height="${h}" fill="transparent" style="cursor:pointer" onclick="ouvrirSemaine(${w.num})"><title>S${semLib(w.num)} · ${w.theme} · ${w.km} km</title></rect>`).join('');
  return `<svg viewBox="0 0 ${W} ${h}" class="chart-svg"><defs><linearGradient id="mtn" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#CA8A04" stop-opacity=".45"/><stop offset=".55" stop-color="#F4561D" stop-opacity=".2"/><stop offset="1" stop-color="#16a34a" stop-opacity="0"/></linearGradient></defs><path d="${area}" fill="url(#mtn)"/><path d="${line}" fill="none" stroke="#52525B" stroke-width="2"/>${mk(42,'','Pic 88',true)}${mk(37,'','USA',false)}${mk(45,'','Nice',true)}${mk(48,'','SaintExpress',false)}${cur}${kmlab}${cols}</svg>`;
}
function svgDonut(segs){const tot=segs.reduce((a,s)=>a+s.val,0)||1;let a=-90,paths='';const R=54,r=31,cx=64,cy=64;
  segs.forEach(s=>{const ang=s.val/tot*360,a2=a+ang;const P=(deg,rad)=>[cx+rad*Math.cos(Math.PI*deg/180),cy+rad*Math.sin(Math.PI*deg/180)];const large=ang>180?1:0;const[x1,y1]=P(a,R),[x2,y2]=P(a2,R),[x3,y3]=P(a2,r),[x4,y4]=P(a,r);paths+=`<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${r} ${r} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z" fill="${s.color}"/>`;a=a2;});
  return `<svg viewBox="0 0 128 128" width="120" height="120">${paths}</svg>`;
}

function delta(series,good){const v=series.filter(x=>x!=null);if(v.length<2)return'';const d=v[v.length-1]-v[v.length-2];if(Math.abs(d)<0.5&&good!=='down')return '<span class="delta" style="color:var(--texte-trois)">\u25aa stable</span>';const up=d>0;const isGood=good?((good==='up'&&up)||(good==='down'&&!up)):null;const col=isGood===null?'#6B6B74':(isGood?'#16a34a':'#DC2626');const a=up?'\u25b2':'\u25bc';const val=Math.abs(d)>=1?Math.round(Math.abs(d)):Math.abs(d).toFixed(1);return `<span class="delta" style="color:${col}">${a} ${val} vs S-1</span>`;}

/* ===== thème ===== */

/* ===== onglets ===== */
/* Couleurs de TEXTE : les teintes de marque nues (graphiques) sont remplacees par leurs variantes profondes (contraste AA). */
function _tc(c){return({'#dc2626':'var(--danger-deux)','#16a34a':'var(--ok-deux)','#f4561d':'var(--primary-deux)','#ca8a04':'var(--warn-deux)','#a1a1aa':'var(--texte-trois)','#65a30d':'var(--ok-deux)','#8f5a07':'var(--warn-deux)','#b91c1c':'var(--danger-deux)'})[String(c).toLowerCase()]||c;}
function showTab(t){
  const _avantT=typeof _ongletActif==='function'?_ongletActif():null;
  const _dir=Math.sign(['accueil','plan','cockpit','palmares'].indexOf(t)-['accueil','plan','cockpit','palmares'].indexOf(typeof _ongletActif==='function'?_ongletActif():t));
  if(typeof _bbHold==='function')_bbHold(1400);
  ['accueil','plan','cockpit','palmares'].forEach(id=>{
    document.getElementById('vue-'+id).style.display=t===id?'block':'none';
    document.getElementById('tab-'+id).classList.toggle('actif',t===id);
    var _tb=document.getElementById('tab-'+id);
    if(t===id)_tb.setAttribute('aria-current','page');else _tb.removeAttribute('aria-current');
  });
  if(t==='cockpit'){renderCockpit();renderDash();if(typeof _ckTabsA11y==='function')_ckTabsA11y();_ckFreshness();if(typeof _compte==='function')_compte(document.getElementById('ck-hero-num'),'ck-forme');setTimeout(()=>{if(typeof _vo2Reveal==='function')_vo2Reveal();if(typeof _effRender==='function')_effRender();if(typeof _heatRender==='function')_heatRender();if(typeof _saisonRender==='function')_saisonRender();if(typeof _decoupRender==='function')_decoupRender();if(typeof _profilRender==='function')_profilRender();},250);}
  if(t==='palmares')renderPalmares();
  /* Le saut vers la semaine en cours ne se faisait qu'a la PREMIERE ouverture
     de l'onglet : toute visite suivante repartait en haut, c'est-a-dire en
     avril, avec 1200 px a faire defiler pour retrouver la semaine du jour.
     On y revient a chaque fois. Le retour en haut reste possible en faisant
     defiler vers le haut, l'historique n'est donc pas perdu. */
  if(t==='plan'){
    window.scrollTo(0,0);
    /* Pendant une transition de vue, on arrive directement sur la semaine en cours (pas de long defilement apres). */
    if(document.documentElement.dataset.vt){var _cw=semPlan(new Date());if(document.getElementById('wk-'+_cw))jumpToWeek(_cw,true);}
    else setTimeout(function(){
      var cur=semPlan(new Date());
      if(_ongletActif()==='plan'&&document.getElementById('wk-'+cur))jumpToWeek(cur);
    },60);
  }else{
    window.scrollTo(0,0);
  }
  const _vw=document.getElementById('vue-'+t);
  if(_vw&&!document.documentElement.dataset.vt){_vw.style.setProperty('--vt-dx',(_dir*8)+'px');_vw.classList.remove('vue-in');void _vw.offsetWidth;_vw.classList.add('vue-in');}
  else if(_vw)_vw.classList.remove('vue-in');
  if(typeof _bbPill==='function'){_bbPill(true);if(_avantT&&_avantT!==t)_dessineSvg(document.querySelector('#tab-'+t+' svg'),0);}
  const _fab=document.getElementById('fab-jump-week');
  if(_fab)_fab.classList.toggle('tab-plan-active',t==='plan');
  if(t==='plan'&&typeof _initJumpFabWatch==='function')_initJumpFabWatch();
}

/* ===== header + hero ===== */
function prochaineSeance(){
  const t=new Date();t.setHours(0,0,0,0);let best=null;
  Object.entries(SEANCES_BY_WEEK).forEach(([wk,arr])=>arr.forEach(se=>{
    if(!se.date)return;
    const done=se.realise&&(se.realise.statut==='fait'||se.realise.statut==='partiel');
    if(done)return;
    const d=new Date(se.date+'T00:00:00');
    if(d>=t&&(!best||d<best.d))best={d:d,wk:+wk,se:se};
  }));
  return best;
}

/* ACWR dynamique — méthode EMA (même que PMC) recalculé à chaque ouverture */

/* ===== Recalcul dynamique des KPI depuis les séances réelles (à chaque chargement) ===== */
function _weekNumFromKey(k){var m=String(k).match(/(\d+)/);return m?+m[1]:0;}
/* FC moyenne max d'une seance « facile » = haut de la zone Z2 officielle (ZONES_FC : Z2 134-154). */
var _FC_FACILE_MAX=154;
function _reFromSeance(s){
  // 1) champ structuré (fiable, ajouté à chaque log)
  if(s.realise&&typeof s.realise.re==='number')return s.realise.re;
  // 2) repli : RE réel parsé du commentaire ("RE 106") — anciennes séances non structurées
  if(s.realise&&s.realise.commentaire){var m=s.realise.commentaire.match(/RE\s+(\d+)/);if(m)return +m[1];}
  // 3) sinon estimation depuis km + type
  if(!s.realise||!s.realise.km)return 0;
  var km=s.realise.km,t=(s.type||'').toLowerCase();
  var coef=8;
  if(/trail/.test(t))coef=25;
  else if(/seuil|tempo|specifique|spécifique|marathon/.test(t))coef=13;
  else if(/longue|long/.test(t))coef=10;
  else if(/récup|recup|recovery/.test(t))coef=6;
  else if(/ef|footing|aérobie|aerobie|technique/.test(t))coef=8;
  return Math.round(km*coef);
}
function _curWeek(){
  // Semaine du plan basée sur la date réelle (numérotation continue au-delà de 2026, voir semPlan).
  var wk=semPlan(new Date());
  return (wk>=1&&wk<=120)?wk:26; // garde-fou : plage plausible sinon fallback
}

function _ckRebuild(){
  if(typeof SEANCES_BY_WEEK==='undefined'||typeof _CK==='undefined')return;
  // Snapshot one-shot des séries d'allure par type (ef/am/se) issues des données statiques,
  // pour ne pas les perdre quand le moteur reconstruit _CK.PACE (le moteur ne les recalcule pas).
  if(_CK.PACE&&!_CK._PACE_ORIG){try{_CK._PACE_ORIG=JSON.parse(JSON.stringify(_CK.PACE));}catch(e){_CK._PACE_ORIG=null;}}
  // Sauvegarde unique des series d'origine (historique pre-plan). Sans elle, la
  // reconstruction ne garderait que les semaines effectivement loggees et les
  // fenetres 8 et 12 semaines perdraient tout l'historique anterieur au plan.
  if(!_CK._ORIG){
    try{_CK._ORIG=JSON.parse(JSON.stringify({VOL:_CK.VOL,RE:_CK.RE,ACWR:_CK.ACWR,DPLUS:_CK.DPLUS,Z2:_CK.Z2,DC:_CK.DC,CAD:_CK.CAD}));}
    catch(e){_CK._ORIG=null;}
  }
  // Reconstitue un dictionnaire semaine -> valeur depuis la plus large fenetre d'origine
  function _origMap(serie,champ){
    var m={};
    try{
      var src=_CK._ORIG&&_CK._ORIG[serie];
      if(!src)return m;
      [12,8,4,2].forEach(function(N){
        var o=src[N]; if(!o||!o.w)return;
        o.w.forEach(function(lab,i){
          var wn=parseInt(String(lab).replace('S',''),10);
          if(!isNaN(wn)&&m[wn]===undefined){var v=(o[champ]||[])[i];if(v!==undefined&&v!==null)m[wn]=v;}
        });
      });
    }catch(e){}
    return m;
  }
  // Collecter les semaines avec des séances réalisées
  var weeks=Object.keys(SEANCES_BY_WEEK).map(_weekNumFromKey).filter(function(n){return n>0;}).sort(function(a,b){return a-b;});
  // Agréger km / RE / D+ / allure / FC / cadence réels par semaine
  var agg={};
  weeks.forEach(function(wn){
    var arr=SEANCES_BY_WEEK[String(wn)]||SEANCES_BY_WEEK[wn]||[];
    var km=0,re=0,dplus=0,fcSum=0,fcN=0,cadSum=0,cadN=0,paceSum=0,paceN=0,hasReal=false;
    var efPaces=[],amPaces=[],sePaces=[],decoups=[],zoneMin={Z1:0,Z2:0,Z3:0,'Z4+':0};
    arr.forEach(function(s){
      var r=s.realise;
      if(r&&(r.statut==='fait'||r.statut==='partiel')&&r.km){
        hasReal=true;km+=r.km;re+=_reFromSeance(s);
        // D+ : champ structuré en priorité, sinon repli regex sur le commentaire
        var dp=(typeof r.elevation_gain==='number')?r.elevation_gain:null;
        if(dp===null){var dm=r.commentaire&&r.commentaire.match(/D\+\s*(\d+)/);if(dm)dp=+dm[1];}
        if(dp!==null)dplus+=dp;
        if(r.fc_moy){fcSum+=r.fc_moy;fcN++;}
        // Cadence : champ structuré en priorité, sinon repli regex
        var cv=(typeof r.cadence==='number')?r.cadence:null;
        if(cv===null){var cm=r.commentaire&&r.commentaire.match(/cadence\s+(\d+)/);if(cm)cv=+cm[1];}
        if(cv!==null){if(cv<120)cv*=2;cadSum+=cv;cadN++;}
        if(r.allure){var pm=r.allure.match(/(\d+):(\d+)/);if(pm){
          var _ps=(+pm[1])*60+(+pm[2]);paceSum+=_ps;paceN++;
          // Allure Z2 : définition unique du socle
          var _t=((s.type||'')+' '+(s.titre||'')).toLowerCase();
          var _facile=_facileRoute(s);
          /* AUDIT 15/10 : le type EF ne suffit pas. Le 12 et le 13/10, deux seances etiquetees
             « EF » ont ete courues a allure marathon (FC 161) : la mediane « allure Z2 » de S42 etait
             5:14 au lieu de 5:54. Une seance n'est facile que si sa FC moyenne reste en Z2. */
          if(_facile)efPaces.push(_ps);
          /* Allure par type : etait un instantane S15-S26 recolle sous les etiquettes S31-S42. */
          if(!/longue|course|semi-marathon/.test(_t)){
            if(/seuil|tempo/.test(_t))sePaces.push(_ps);
            else if(/allure marathon|sp[ée]cifique marathon|\bam\b/.test(_t))amPaces.push(_ps);
          }
        }}
        // Derive cardiaque : on reprend le KPI decouplage valide, calcule au log
        if(r.decouplage&&r.decouplage.qualite==='fiable'&&typeof r.decouplage.pct==='number')decoups.push(r.decouplage.pct);
        // Repartition par intensite : zones OFFICIELLES de ZONES_FC (Z1<134, Z2 134-154, Z3 154-167, Z4+ >=167)
        var _mn=(typeof _sessionMin==='function')?_sessionMin(r.temps):null;
        if(r.fc_moy&&_mn){
          var _z=r.fc_moy<134?'Z1':(r.fc_moy<=154?'Z2':(r.fc_moy<=167?'Z3':'Z4+'));
          zoneMin[_z]+=_mn;
        }
      }
    });
    var _med=function(a){if(!a.length)return null;var b=a.slice().sort(function(x,y){return x-y;}),n=b.length,h=Math.floor(n/2);return (n%2)?b[h]:(b[h-1]+b[h])/2;};
    if(hasReal)agg[wn]={km:+km.toFixed(1),re:re,dplus:dplus,fc:fcN?Math.round(fcSum/fcN):null,cad:cadN?Math.round(cadSum/cadN):null,pace:paceN?Math.round(paceSum/paceN):null,
      z2:_med(efPaces)?Math.round(_med(efPaces)):null,
      am:_med(amPaces)?Math.round(_med(amPaces)):null,
      se:_med(sePaces)?Math.round(_med(sePaces)):null,
      dc:decoups.length?Math.round(_med(decoups)*100)/100:null,
      zoneMin:zoneMin};
  });
  var realWeeks=Object.keys(agg).map(Number).sort(function(a,b){return a-b;});
  if(realWeeks.length<2)return; // pas assez de données, on garde _CK figé
  // ACWR hebdo : MEME definition que _acwrCompute() (charge 7 jours / moyenne 28 jours),
  // prise a la fin de chaque semaine ISO (ou a aujourd'hui pour la semaine en cours).
  // Avant : EMA par semaine, qui comptait la semaine en cours (incomplete) comme pleine
  // et affichait 1,00 pendant que l'alerte voisine annoncait 2,35.
  var _sessRE=[];
  Object.values(SEANCES_BY_WEEK).flat().forEach(function(s){
    var r=s.realise;if(!r||(r.statut!=='fait'&&r.statut!=='partiel')||!s.date)return;
    _sessRE.push({t:new Date(s.date+'T00:00:00').getTime(),re:_reFromSeance(s)});
  });
  var _DAYMS=86400000,_td0=new Date();_td0.setHours(0,0,0,0);
  function _weekEnd(w){
    var j4=new Date(2026,0,4),mon1=new Date(j4.getTime()-((j4.getDay()+6)%7)*_DAYMS);
    var sun=new Date(mon1.getTime()+((w-1)*7+6)*_DAYMS);
    return sun>_td0?_td0:sun;
  }
  var acwrByWeek={};
  realWeeks.forEach(function(w){
    var end=_weekEnd(w).getTime(),c7=0,c28=0;
    _sessRE.forEach(function(x){var j=Math.round((end-x.t)/_DAYMS);if(j<0)return;if(j<=6)c7+=x.re;if(j<=27)c28+=x.re;});
    acwrByWeek[w]=c28>0?+((c7/(c28/4)).toFixed(2)):1.0;
  });
  // Reconstruire les fenêtres 2/4/8/12 de _CK
  var _origVol=_origMap('VOL','a');
  var _allWeeks=Object.keys(_origVol).map(Number).concat(realWeeks)
      .filter(function(v,i,a){return a.indexOf(v)===i;}).sort(function(x,y){return x-y;});
  // CORRECTIF 03/09 puis 23/09 : lastN(n) prenait les n DERNIERES semaines
  // *avec des donnees*, sautant silencieusement toute semaine sans seance
  // loguee (ex. road trip USA, S37-S38 entierement non courues). Une fenetre
  // affichee "2 semaines" pouvait alors recouvrir 4 semaines calendaires
  // reelles sans le signaler. lastN(n) retourne desormais n semaines ISO
  // strictement consecutives se terminant a la derniere semaine reellement
  // loggee (ou la semaine calendaire si rien n'a jamais ete logue) -- une
  // semaine sans course y contribue pour 0, elle n'est jamais sautee.
  function lastN(n){
    var curRef=realWeeks.length?Math.min(_curWeek(),Math.max.apply(null,realWeeks)):_curWeek();
    var ws=[];for(var w=curRef-n+1;w<=curRef;w++)ws.push(w);
    return ws;
  }
  function _val(serie,champ,w,live){
    if(agg[w]&&live!==undefined&&live!==null)return live;
    if(agg[w])return live;
    var m=_origMap(serie,champ); return m[w]!==undefined?m[w]:null;
  }
  function wlabels(ws){return ws.map(function(w){return 'S'+w;});}
  [2,4,8,12].forEach(function(N){
    var ws=lastN(N);var lbl=wlabels(ws);
    if(_CK.VOL)_CK.VOL[N]={w:lbl,p:ws.map(function(){return null;}),a:ws.map(function(w){return _val('VOL','a',w,agg[w]&&agg[w].km);})};
    if(_CK.RE)_CK.RE[N]={w:lbl,v:ws.map(function(w){return _val('RE','v',w,agg[w]&&agg[w].re);})};
    if(_CK.ACWR)_CK.ACWR[N]={w:lbl,v:ws.map(function(w){return acwrByWeek[w]!==undefined?acwrByWeek[w]:_val('ACWR','v',w,null);})};
    if(_CK.DPLUS)_CK.DPLUS[N]={w:lbl,v:ws.map(function(w){return _val('DPLUS','v',w,agg[w]&&agg[w].dplus);})};
    // Allure Z2 (mediane des seances faciles) — etait FIGEE au build
    if(_CK.Z2)_CK.Z2[N]={w:lbl,v:ws.map(function(w){return agg[w]?agg[w].z2:null;})};
    // Derive cardiaque hebdo (mediane des decouplages valides) — etait FIGEE au build
    if(_CK.DC)_CK.DC[N]={w:lbl,v:ws.map(function(w){return agg[w]?agg[w].dc:null;})};
    // Repartition par intensite moyenne de seance — etait FIGEE et identique sur les 4 fenetres
    if(_CK.FCZ){
      var Z={Z1:0,Z2:0,Z3:0,'Z4+':0},tot=0;
      ws.forEach(function(w){var zm=(agg[w]&&agg[w].zoneMin)||{};['Z1','Z2','Z3','Z4+'].forEach(function(k){Z[k]+=(zm[k]||0);tot+=(zm[k]||0);});});
      if(tot>0)_CK.FCZ[N]=[['Z1','#FDE3D3',Math.round(Z.Z1/tot*100)],['Z2','#FBB089',Math.round(Z.Z2/tot*100)],
                           ['Z3','#F4561D',Math.round(Z.Z3/tot*100)],['Z4+','#C2410C',Math.round(Z['Z4+']/tot*100)]];
    }
    if(_CK.CAD)_CK.CAD[N]={w:lbl,v:ws.map(function(w){return _val('CAD','v',w,agg[w]&&agg[w].cad);})};
    if(_CK.PACE){var _pp=(_CK._PACE_ORIG&&_CK._PACE_ORIG[N])||{};var _L=lbl.length;var _tail=function(a){return Array.isArray(a)?a.slice(-_L):a;};_CK.PACE[N]={w:lbl,v:ws.map(function(w){return agg[w]?agg[w].pace:null;}),ef:ws.map(function(w){return agg[w]?agg[w].z2:null;}),am:ws.map(function(w){return agg[w]?agg[w].am:null;}),se:ws.map(function(w){return agg[w]?agg[w].se:null;})};}
  });
  /* Valeurs PAR SEMAINE (pour les tendances) : une semaine sans course vaut 0 (jamais sautee),
     une semaine avant le debut des donnees vaut null. _PW.ref = derniere semaine de la fenetre. */
  (function(){
    var ref=lastN(1)[0];var known=Object.keys(agg).map(Number);
    ['VOL','RE','CAD'].forEach(function(k){var mm=_origMap(k,k==='VOL'?'a':'v');Object.keys(mm).forEach(function(x){known.push(+x);});});
    var minW=known.length?Math.min.apply(null,known):ref;
    var PW={ref:ref,VOL:{},RE:{},CAD:{}};
    for(var w=ref-25;w<=ref;w++){
      if(agg[w]){PW.VOL[w]=agg[w].km;PW.RE[w]=agg[w].re;PW.CAD[w]=agg[w].cad;continue;}
      var mv=_origMap('VOL','a')[w],mr=_origMap('RE','v')[w],mc=_origMap('CAD','v')[w];
      PW.VOL[w]=mv!==undefined?mv:(w>=minW?0:null);
      PW.RE[w]=mr!==undefined?mr:(w>=minW?0:null);
      PW.CAD[w]=mc!==undefined?mc:null;
    }
    _CK._PW=PW;
  })();
  // ACWR_DATA realigne sur la SEULE definition retenue (fenetre glissante
  // 7/28 jours via _acwrCompute). Auparavant ce bloc recalculait sur les
  // 4 dernieres semaines LOGUEES, ce qui produisait un second chiffre,
  // different de celui affiche ailleurs dans l'app.
  if(typeof ACWR_DATA!=='undefined'){
    var _aw=_acwrCompute();
    if(_aw.acwr!==null){
      ACWR_DATA.acwr=_aw.acwr;
      ACWR_DATA.charge7j=_aw.c7;
      ACWR_DATA.charge28j=_aw.c28;
    }
  }
  // Reconstruire RUNS (liste "Analyse par sortie") depuis les vraies séances loggées — jamais figé.
  if(_CK.RUNS){
    var oldStreams=_CK.STREAMS||{};
    var allRuns=[];
    var joursFR=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
    var moisFR=['janv.','fév.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
    weeks.forEach(function(wn){
      var arr=SEANCES_BY_WEEK[String(wn)]||SEANCES_BY_WEEK[wn]||[];
      arr.forEach(function(s){
        var r=s.realise;
        if(!r||(r.statut!=='fait'&&r.statut!=='partiel')||!r.km||!s.date)return;
        var dt=new Date(s.date+'T12:00:00');
        var dateStr=isNaN(dt)?s.date:(joursFR[dt.getDay()]+' '+dt.getDate()+' '+moisFR[dt.getMonth()]);
        var accent=(s.accent)||'#F4561D';
        var rid=r.activity_id||('w'+wn+'s'+s.id);
        allRuns.push({id:rid,title:s.titre||s.type,date:dateStr,_sortDate:s.date,type:accent,
          km:r.km,al:r.allure?(r.allure.match(/(\d+:\d+)/)||[,r.allure])[1]:'—',
          re:_reFromSeance(s),fcm:r.fc_moy||null,fcx:r.fc_max||null,
          cad:(typeof r.cadence==='number')?r.cadence:null,
          dp:(typeof r.elevation_gain==='number')?r.elevation_gain:null,
          cal:r.kcal||r.calories||null,hasStreams:!!oldStreams[rid]});
      });
    });
    allRuns.sort(function(a,b){return a._sortDate<b._sortDate?1:-1;});
    _CK.RUNS=allRuns.slice(0,12);
  }
}

/* SOURCE UNIQUE DE VERITE pour l'ACWR cote navigateur.
   Avant, deux definitions coexistaient : _dynamicACWR() sur fenetre
   glissante 7/28 jours (definition standard) et _ckRebuild() sur les
   4 dernieres semaines LOGUEES — cette derniere sautait les semaines
   sans seance et pouvait donc couvrir bien plus de 28 jours. Les deux
   chiffres, affiches a des endroits differents, divergeaient des qu'une
   semaine etait vide ou en cours. Tout passe desormais par _acwrCompute(). */
function _acwrCompute(){
  const today=new Date();today.setHours(0,0,0,0);
  const DAY=86400000;
  let c7=0,c28=0;
  Object.values(SEANCES_BY_WEEK).flat().forEach(function(s){
    const r=s.realise;
    if(!r||(r.statut!=='fait'&&r.statut!=='partiel')||!s.date)return;
    const j=Math.round((today-new Date(s.date+'T00:00:00'))/DAY);
    if(j<0)return;
    const re=_reFromSeance(s);
    if(j<=6)c7+=re;
    if(j<=27)c28+=re;
  });
  return {c7:c7,c28:c28,acwr:c28>0?+((c7/(c28/4)).toFixed(2)):null};
}
function _dynamicACWR(){
  const w=_acwrCompute();
  if(w.acwr===null)return typeof ACWR_DATA!=='undefined'?(ACWR_DATA.acwr||1.0):1.0;
  return w.acwr;
}

/* ===== Fatigue residuelle (charge sRPE de Foster) =====
   Pourquoi : ni l'ACWR (volume) ni un simple comptage de jours de repos ne
   voient ce qu'une seance a reellement coute. Au lendemain du marathon du
   23/07 (42,5 km, RPE 7, 4h18) l'app affichait "Fraicheur 85 · 1 jour de
   repos" : exactement le meme score qu'au lendemain d'un footing de recup.
   La charge sRPE (RPE x duree) capte l'ecart : le marathon pese 1806 contre
   258 pour la VMA du 21/07, soit 7 fois plus.
   L'echelle est auto-calibree sur la mediane de l'historique reel, comme pour
   le decouplage : aucun seuil generique importe de l'exterieur. */
const _TAU_FATIGUE=3.5;   // jours - constante de decroissance de la fatigue aigue
function _sessionMin(t){
  if(!t)return null;
  var s=String(t).trim();
  /* Un temps non parsable retombait silencieusement sur une estimation par
     l'effort relatif (RE x 1.8), tres inferieure a la charge sRPE reelle.
     Exemple constate : le trail du 09/08 (3h16, RPE 6 => 1176) etait compte
     443, et la Deraille (2:52:48, RPE 8 => 1382) etait comptee 1051. La
     fatigue residuelle, donc la forme du jour, s'en trouvait surevaluee.
     On accepte desormais un complement entre parentheses et le format
     h:mm:ss en plus de h:mm et mm:ss. */
  s=s.replace(/\([^)]*\)/g,'').trim();
  var m=/^(\d+)h(\d+)?:?(\d+)?$/.exec(s);
  if(m)return (+m[1])*60+(+(m[2]||0))+(+(m[3]||0))/60;
  m=/^(\d+):(\d{2}):(\d{2})$/.exec(s);            /* 2:52:48 = 2 h 52 min 48 s */
  if(m)return (+m[1])*60+(+m[2])+(+m[3])/60;
  m=/^(\d+):(\d+)$/.exec(s);                      /* 45:30 = 45 min 30 s */
  if(m)return (+m[1])+(+m[2])/60;
  return null;
}
function _srpeSessions(){
  var out=[];
  Object.values(SEANCES_BY_WEEK).flat().forEach(function(s){
    var r=s.realise;
    if(!r||(r.statut!=='fait'&&r.statut!=='partiel')||!s.date)return;
    var mn=_sessionMin(r.temps),rpe=r.rpe_ressenti,load=0;
    if(mn&&rpe)load=rpe*mn; else load=_reFromSeance(s)*1.8;
    if(load>0)out.push({d:new Date(s.date+'T00:00:00'),load:load});
  });
  return out.sort(function(a,b){return a.d-b.d;});
}
function _fatigueResiduelle(ref){
  var sess=_srpeSessions();
  if(!sess.length)return null;
  var DAY=86400000;
  var at=function(j){return sess.reduce(function(a,x){
    var n=Math.round((j-x.d)/DAY);
    return n>=0?a+x.load*Math.exp(-n/_TAU_FATIGUE):a;},0);};
  var cur=at(ref),vals=[];
  for(var t=sess[0].d.getTime();t<=ref.getTime();t+=DAY){
    var v=at(new Date(t)); if(v>0)vals.push(v);
  }
  vals.sort(function(a,b){return a-b;});
  var med=vals.length?vals[Math.floor(vals.length/2)]:cur;
  return {cur:cur,med:med,ratio:med>0?cur/med:1,n:vals.length};
}
function _scoreFraicheur(ratio){
  var pts=[[0.5,100],[1.0,65],[1.5,40],[2.5,12],[4.0,0]];
  if(ratio<=pts[0][0])return 100;
  for(var i=0;i<pts.length-1;i++){
    var a=pts[i][0],sa=pts[i][1],b=pts[i+1][0],sb=pts[i+1][1];
    if(ratio<=b)return Math.round(sa+(sb-sa)*(ratio-a)/(b-a));
  }
  return 0;
}

/* ===== Score de forme composite (Sprint A Roadmap) ===== */
function _estimVO2(){
  // Estimation VDOT (Jack Daniels) multi-records : pondère les 3 distances,
  // affiche une valeur centrale + une fourchette de confiance + un profil.
  try{
    if(typeof RECORDS_PERF==='undefined'||!RECORDS_PERF.length)return null;
    function toMin(t){
      t=String(t).trim();let h=0,m=0,s=0;
      if(t.includes('h')){const p=t.split('h');h=+p[0];const r=p[1].split(':');m=+r[0];s=+(r[1]||0);}
      else{const r=t.split(':');m=+r[0];s=+(r[1]||0);}
      return h*60+m+s/60;
    }
    // poids : le 10 km est l'effort de référence le plus fiable ; le semi (souvent plus ancien/moins optimal) pèse moins
    const cfg={'5 km':{d:5000,w:1.0},'10 km':{d:10000,w:1.2},'Semi 21,1':{d:21097,w:0.7},'Marathon':{d:42195,w:1.0}};
    const per=[];let acc=0,wsum=0;
    RECORDS_PERF.forEach(r=>{
      const c=cfg[r.dist];if(!c)return;
      const tm=toMin(r.temps_act||r.temps_rec);if(!tm||tm<=0)return; /* forme actuelle : meilleur effort des 26 dernières semaines */
      const v=c.d/tm;
      const vo2=-4.60+0.182258*v+0.000104*v*v;
      const pct=0.8+0.1894393*Math.exp(-0.012778*tm)+0.2989558*Math.exp(-0.1932605*tm);
      const vdot=vo2/pct;
      per.push({dist:r.dist,temps:r.temps_act||r.temps_rec,vdot:vdot,w:c.w});
      acc+=vdot*c.w;wsum+=c.w;
    });
    if(!per.length)return null;
    const central=acc/wsum;
    const vals=per.map(p=>p.vdot);
    const lo=Math.min(...vals),hi=Math.max(...vals);
    // profil : si la VDOT sur courtes distances >> longues => plutôt "vitesse", sinon "endurant"
    const court=per.find(p=>p.dist==='5 km'),longg=per.find(p=>/Semi/.test(p.dist));
    let profil='équilibré';
    if(court&&longg){const ecart=court.vdot-longg.vdot;if(ecart>3)profil='plutôt vitesse';else if(ecart<-1)profil='plutôt endurance';}
    return {vo2:Math.round(central),lo:Math.round(lo),hi:Math.round(hi),profil:profil,details:per.map(p=>({dist:p.dist,temps:p.temps,vdot:Math.round(p.vdot)}))};
  }catch(e){return null;}
}
function computeFormeScore(){
  const today=new Date();today.setHours(0,0,0,0);
  const curWk=semPlan(today);
  const DAY=86400000;

  // 1. FRAICHEUR (35%) - fatigue residuelle sRPE, auto-calibree
  let freshScore=75,freshLabel='—',fat=null;
  try{fat=_fatigueResiduelle(today);}catch(e){}
  if(fat&&fat.n>=10){
    freshScore=_scoreFraicheur(fat.ratio);
    const r=fat.ratio;
    if(r<=0.6)freshLabel='Très frais';
    else if(r<=0.9)freshLabel='Frais';
    else if(r<=1.2)freshLabel='Fatigue dans ta normale';
    else if(r<=1.8)freshLabel='Fatigue élevée · récup en cours';
    else freshLabel='Fatigue très élevée · repos';
    freshLabel+=' ('+Math.round(r*100)+'% de ta médiane)';
  }else{
    const ds=Object.values(SEANCES_BY_WEEK).flat().filter(s=>s.realise&&s.realise.statut==='fait'&&s.date).sort((a,b)=>b.date<a.date?-1:1);
    if(ds.length){
      const days=Math.round((today-new Date(ds[0].date+'T00:00:00'))/DAY);
      if(days===0){freshScore=68;freshLabel='Couru aujourd\'hui';}
      else if(days===1){freshScore=85;freshLabel='1 jour de repos';}
      else if(days===2){freshScore=95;freshLabel='2 jours · frais';}
      else if(days===3){freshScore=85;freshLabel='3 jours · prêt';}
      else{freshScore=58;freshLabel=days+' jours sans courir';}
    }
  }

  // 2. ACWR (25%) - fenetre glissante 7/28 j
  let acwrScore=70,acwrVal=_dynamicACWR(),acwrLabel='—';
  if(acwrVal>=0.8&&acwrVal<=1.3){acwrScore=100;acwrLabel='Zone optimale ('+acwrVal+')';}
  else if(acwrVal>1.3&&acwrVal<=1.5){acwrScore=58;acwrLabel='Charge élevée ('+acwrVal+')';}
  else if(acwrVal>1.5){acwrScore=22;acwrLabel='Surcharge ('+acwrVal+')';}
  else if(acwrVal>=0.7){acwrScore=72;acwrLabel='Légère sous-charge ('+acwrVal+')';}
  else{acwrScore=44;acwrLabel='Sous-charge ('+acwrVal+')';}

  // 3. ADHERENCE (20%) - au prorata : seules les seances deja echues comptent
  let totalP=0,totalF=0;
  for(let w=curWk-1;w<=curWk;w++){
    (SEANCES_BY_WEEK[w]||[]).forEach(s=>{
      if(s.opt)return;
      if(s.date&&new Date(s.date+'T00:00:00')>today)return;
      totalP++;
      if(s.realise&&(s.realise.statut==='fait'||s.realise.statut==='partiel'))totalF++;
    });
  }
  const adherScore=totalP>0?Math.min(100,Math.round(totalF/totalP*104)):75;

  // 4. EFFICIENCE (20%)
  // Mesure le rapport ALLURE / FC, pas l'allure brute.
  // Pourquoi : le 28/07, une EF deliberement ralentie a 6:06/km pour tenir
  // 138 bpm par 28 C faisait chuter cette composante a 32/100 ("-18s/km"),
  // alors que le decouplage de cette meme sortie sortait a 3 % (excellent).
  // L'ancienne version comparait des allures brutes sans voir la FC : elle
  // punissait donc une bonne decision de pilotage cardiaque.
  const efSess=[];
  Object.entries(SEANCES_BY_WEEK).forEach(([wk,ss])=>ss.forEach(s=>{
    if(!_facileRoute(s))return;
    const r=s.realise,pace=_allureS(r.allure);
    // efficience = vitesse (m/s) par battement ; plus c'est haut, mieux c'est
    efSess.push({wk:+wk,eff:(1000/pace)/r.fc_moy});
  }));
  let z2Score=null,z2Label='pas de sortie facile récente';
  const rEf=efSess.filter(x=>x.wk>=curWk-1).map(x=>x.eff);
  const oEf=efSess.filter(x=>x.wk<curWk-1&&x.wk>=curWk-5).map(x=>x.eff);
  if(rEf.length&&oEf.length){
    const moy=a=>a.reduce((x,y)=>x+y,0)/a.length;
    const d=(moy(rEf)/moy(oEf)-1)*100;   // % de gain d'efficience
    const pc=(d>0?'+':'')+d.toFixed(1)+' %';
    if(d>4){z2Score=100;z2Label=pc+' ↑↑';}
    else if(d>1.5){z2Score=88;z2Label=pc+' ↑';}
    else if(d>-1.5){z2Score=75;z2Label='Stable ('+pc+')';}
    else if(d>-4){z2Score=52;z2Label=pc+' ↓';}
    else{z2Score=32;z2Label=pc+' ↓↓';}
  }

  /* sans sortie facile récente, l'efficience est inconnue : son poids est réparti sur les trois autres (avant : 72 points d'office) */
  const score=Math.round(z2Score===null?(freshScore*.35+acwrScore*.25+adherScore*.20)/.80:freshScore*.35+acwrScore*.25+adherScore*.20+z2Score*.20);
  const color=score>=82?'#F4561D':score>=68?'#16a34a':score>=52?'#CA8A04':'#DC2626';
  const trend=freshScore>=80&&acwrVal<=1.3?'↑':(freshScore<40||acwrVal>1.4?'↓':'→');
  let signal='';
  if(freshScore<25)signal='Fatigue importante · repos ou très facile uniquement';
  else if(freshScore<45)signal='Récupération en cours · pas de qualité aujourd\'hui';
  else if(acwrVal>1.4)signal='Charge élevée · éviter les intensités';
  else if(freshScore>=90&&score>=82)signal='Bien reposé · prêt pour une qualité';
  else if(score>=82)signal='Forme au top · continue sur cette lancée';
  else signal='Paramètres équilibrés · maintenir le rythme';
  return{score,trend,color,signal,components:[
    {label:'Fraîcheur',score:freshScore,detail:freshLabel},
    {label:'ACWR',score:acwrScore,detail:acwrLabel},
    {label:'Adhérence',score:adherScore,detail:totalF+'/'+totalP+' séances échues'},
    {label:'Efficience',score:z2Score,detail:z2Label}
  ]};
}

function _coachNudge(){
  // Copilote : suggestion proactive contextuelle. Retourne null si rien de pertinent (jamais intrusif).
  try{
    const cur=semPlan(new Date());
    const acwr=(typeof _dynamicACWR==='function')?_dynamicACWR():1.0;
    const forme=(typeof computeFormeScore==='function')?computeFormeScore():{score:75};
    // Toutes les séances réellement loggées, triées par date
    const done=[];
    Object.entries(SEANCES_BY_WEEK).forEach(([wk,ss])=>ss.forEach(s=>{
      if(s.realise&&s.realise.statut==='fait'&&s.date)done.push({date:s.date,q:_estCourue(s)&&/^(qualite|course)$/.test(_nature(s)),km:s.realise.km||0});
    }));
    done.sort((a,b)=>b.date.localeCompare(a.date));
    const today=new Date();today.setHours(0,0,0,0);
    // Jours depuis la dernière séance de qualité ou la dernière course (définition unique : _nature)
    let lastQ=null;
    for(const d of done){if(d.q){lastQ=d.date;break;}}
    // Prochaine séance de qualité déjà au plan dans les 7 jours : le conseil ne doit pas la doubler
    let proQ=null;
    Object.values(SEANCES_BY_WEEK).flat().forEach(s=>{if(!s.date||s.opt||(s.realise&&s.realise.statut&&s.realise.statut!=='a_faire')||_acEstPPG(s)||_nature({type:s.type,titre:s.titre})!=='qualite')return;
      const j=Math.round((new Date(s.date+'T00:00:00')-today)/86400000);if(j>=0&&j<=7&&(!proQ||j<proQ.j))proQ={j:j,s:s};});
    const daysSinceQ=lastQ?Math.floor((today-new Date(lastQ+'T12:00:00'))/86400000):999;
    const daysSinceAny=done.length?Math.floor((today-new Date(done[0].date+'T12:00:00'))/86400000):999;
    // Semaine de course : le nudge devient un message de course, jamais un rappel d'inactivité.
    if(typeof RACES!=='undefined'&&RACES.length){
      for(const rc of RACES){
        const jr=_joursAvant(rc.date);
        if(jr===0)return {tone:'ok',icon:'',mot:'jour J',txt:'Jour de course : '+rc.nom+' ! Confiance dans ta pr\u00e9pa \u2014 pars prudent, finis fort.'};
        if(jr>0&&jr<=7)return {tone:'ok',icon:'',mot:'aff\u00fbtage',txt:rc.nom+' dans '+jr+' jour'+(jr>1?'s':'')+' \u2014 priorit\u00e9 fra\u00eecheur : sorties courtes et faciles, sommeil, glucides.'};
      }
    }
    // Priorité aux signaux de risque, puis de relance
    if(acwr>1.5)
      return {tone:'warn',icon:'',mot:'r\u00e9cup',txt:'Ton ACWR est \u00e0 '+_acNb(acwr,2)+' \u2014 charge aigu\u00eb \u00e9lev\u00e9e. Priorise la r\u00e9cup ces prochains jours.'};
    // Phase "Maintien — Road trip USA" (S36-39) : le plan prévoit peu de course, on n'alarme pas sur l'inactivité.
    const _inUSA=cur>=36&&cur<=39;
    if(_inUSA&&daysSinceAny>=4&&daysSinceAny<900)
      return {tone:'info',icon:'',mot:'maintien',txt:'Phase maintien (road trip) \u2014 randos et temps de pied comptent. Cours quand c\u2019est possible, sans pression.'};
    if(daysSinceAny>=5&&daysSinceAny<900&&!_inUSA)
      return {tone:'info',icon:'',mot:'relance',txt:daysSinceAny+' jours sans sortie logg\u00e9e. Tout va bien ? Une sortie facile relancerait la machine.'};
    if(acwr<0.7&&daysSinceAny<5)
      return {tone:'info',icon:'',mot:'marge',txt:'Charge basse (ACWR '+_acNb(acwr,2)+') \u2014 de la marge pour ajouter du volume si la forme suit.'};
    if(proQ)
      return {tone:'info',icon:'',mot:'\u00e0 venir',txt:'Prochaine s\u00e9ance de qualit\u00e9 '+(proQ.j===0?'aujourd\u2019hui':proQ.j===1?'demain':_acJour(new Date(proQ.s.date+'T12:00:00'),true))+' : '+proQ.s.titre+'. '+(proQ.j===0?'Pars frais.':'D\u2019ici l\u00e0, reste facile.')};
    if(daysSinceQ>=10&&daysSinceQ<900)
      return {tone:'info',icon:'',mot:'qualit\u00e9 ?',txt:daysSinceQ+' jours sans s\u00e9ance qualit\u00e9. Un seuil ou un tempo ferait progresser ton chrono.'};
    if(forme.score>=85)
      return {tone:'ok',icon:'',mot:'qualit\u00e9 OK',txt:'Forme \u00e0 '+forme.score+'/100 \u2014 excellent moment pour une s\u00e9ance qualit\u00e9 si le plan s\u2019y pr\u00eate.'};
    return null;
  }catch(e){return null;}
}
function _computeStreak(){
  // Signature : nombre de semaines consécutives (jusqu'à la semaine en cours) avec au moins une séance faite.
  try{
    const cur=semPlan(new Date());
    let streak=0;
    for(let w=cur;w>0;w--){
      const ss=SEANCES_BY_WEEK[w];
      if(!ss)break;
      const done=ss.some(s=>s.realise&&(s.realise.statut==='fait'||s.realise.statut==='partiel'));
      if(done)streak++;
      else if(w<cur)break; // la semaine en cours peut être encore vide sans casser la série
    }
    return streak;
  }catch(e){return 0;}
}
function _whatsNew(){
  // Détecte ce qui a changé depuis la dernière visite (nouvelle séance, PR, forme, streak).
  // Ephémère : ne se montre qu'une fois par changement (signature sauvegardée immédiatement).
  try{
    const done=[];
    Object.entries(SEANCES_BY_WEEK).forEach(([wk,ss])=>ss.forEach(s=>{
      if(s.realise&&s.realise.statut==='fait'&&s.date)done.push({date:s.date,km:s.realise.km||0,pr:(parseInt(s.realise.pr,10)||0)+(parseInt(s.realise.ach,10)||0)});
    }));
    done.sort((a,b)=>b.date.localeCompare(a.date));
    const lastDate=done.length?done[0].date:'';
    const lastPr=done.length?done[0].pr:0;
    const lastKm=done.length?done[0].km:0;
    const forme=(typeof computeFormeScore==='function')?computeFormeScore().score:null;
    const streak=(typeof _computeStreak==='function')?_computeStreak():0;
    const cur={lastDate,forme,streak};
    let prev=null;try{prev=JSON.parse(localStorage.getItem('wn_seen')||'null');}catch(e){}
    // Ne consommer le snapshot que si l'Accueil est réellement visible (sinon un render
    // en arrière-plan — ex. après un log depuis l'onglet Séances — mangerait le diff sans que
    // l'utilisateur ait vu la carte).
    const _vAcc=document.getElementById('vue-accueil');
    if(_vAcc&&_vAcc.style.display==='none')return null;
    _lsSet('wn_seen',JSON.stringify(cur));
    if(!prev)return null; // première visite : rien à comparer
    let msg=null;
    if(lastDate&&lastDate>prev.lastDate){
      if(lastPr>0)msg={icon:'',txt:lastPr+' record'+(lastPr>1?'s':'')+' battu'+(lastPr>1?'s':'')+' depuis ta derni\u00e8re visite !'};
      else msg={icon:'',txt:'Nouvelle s\u00e9ance logg\u00e9e : '+String(lastKm).replace('.',',')+' km'};
    }else if(streak>(prev.streak||0)&&streak>=2){
      msg={icon:'',txt:streak+' semaines d\u2019affil\u00e9e maintenant !'};
    }else if(forme!==null&&prev.forme!==null&&Math.abs(forme-prev.forme)>=8){
      msg=forme>prev.forme?{icon:'',txt:'Ta forme a progress\u00e9 : '+prev.forme+' \u2192 '+forme}:null;
    }
    return msg;
  }catch(e){return null;}
}
function _timelineHTML(){
  // Frise "trajectoire vers l'objectif" : suit la prochaine course à venir, disparaît après la saison.
  try{
    if(typeof PHASES==='undefined'||!PHASES.length||typeof RACES==='undefined')return '';
    const _today=new Date();_today.setHours(0,0,0,0);
    const nice=RACES.filter(r=>new Date(r.date+'T23:59:00')>=_today).sort((a,b)=>a.date.localeCompare(b.date))[0];
    if(!nice)return ''; // saison terminée : plus de frise
    const niceWeek=(new Date(nice.date)).toLocaleDateString?(function(){const d=new Date(nice.date);const dd=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=dd.getUTCDay()||7;dd.setUTCDate(dd.getUTCDate()+4-day);const ys=new Date(Date.UTC(dd.getUTCFullYear(),0,1));return Math.ceil((((dd-ys)/86400000)+1)/7);})():45;
    // Parser les phases, ne garder que celles jusqu'à (et incluant) la semaine du marathon
    const parsed=PHASES.map(p=>{const m=(p.sem||'').match(/S(\d+)\s*[–-]\s*S?(\d+)?/);return {nom:p.nom,start:m?+m[1]:0,end:m?(+m[2]||+m[1]):0};}).filter(p=>p.start>0);
    const relevant=parsed.filter(p=>p.start<=niceWeek);
    if(!relevant.length)return '';
    const startWk=relevant[0].start;
    const curWk=semPlan(new Date());
    const totalSpan=Math.max(1,niceWeek-startWk);
    const prog=Math.max(0,Math.min(100,Math.round((curWk-startWk)/totalSpan*100)));
    const curPhase=relevant.find(p=>curWk>=p.start&&curWk<=p.end)||relevant[relevant.length-1];
    const jRace=Math.max(0,Math.ceil((new Date(nice.date)-new Date())/86400000));
    const cible=/nice/i.test(nice.nom)?((typeof PROFIL!=='undefined'&&PROFIL.cible_marathon)?PROFIL.cible_marathon:'3h45'):'finisher';
    const raceName=/nice/i.test(nice.nom)?'Nice':nice.nom;
    const segs=relevant.map(p=>{
      const w=((p.end-p.start+1)/totalSpan*100).toFixed(2);
      const isCur=p===curPhase;
      return `<div class="tl-seg${isCur?' tl-cur':''}" style="width:${w}%" title="${p.nom}"></div>`;
    }).join('');
    return `<div class="timeline-wrap" onclick="showTab('plan')">
      <div class="tl-head"><span class="tl-phase">${curPhase.nom}</span><span class="tl-week">S${semLib(curWk)}</span></div>
      <div class="tl-track">${segs}<div class="tl-fill" style="width:${prog}%"></div><div class="tl-you" style="left:${prog}%"></div></div>
      <div class="tl-foot"><span>Début S${startWk}</span><span class="tl-goal">${raceName} · J-${jRace} · ${cible}</span></div>
    </div>`;
  }catch(e){return '';}
}
/* ===== ACCUEIL — lot 5 « blanc et orange » (maquette validée le 28/10/2026) =====
   En-tête (semaine, date, prochaine course) · analyse du coach sur la dernière séance (RS.carte) ·
   prochaine séance · météo · forme du jour · semaine en cours · courses · année. Icônes au trait, aucun emoji. */
var _AC_I={
  rewind:'<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M10 9.5v5l4-2.5z" fill="currentColor"/>',
  play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
  son:'<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  muet:'<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 10l4 4M20 10l-4 4"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  croix:'<path d="M6 6l12 12M18 6 6 18"/>',
  halt:'<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  course:'<path d="M6 19.5c0-4.5 4.5-4.5 6-8s6-3.5 6-7"/><circle cx="6" cy="19.5" r="1.6"/><circle cx="18" cy="4.5" r="1.6"/>',
  trail:'<path d="m3 20 6.5-11 4 6.5 2.5-3.5L21 20z"/>',
  soleil:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  nuage:'<path d="M7 18h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 11.6 3.3 3.3 0 0 0 7 18z"/>',
  pluie:'<path d="M7 14h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 7.6 3.3 3.3 0 0 0 7 14z"/><path d="M9 17.5l-1 3M13 17.5l-1 3M17 17.5l-1 3"/>',
  chaud:'<path d="M12 4v10"/><circle cx="12" cy="17.5" r="3.2"/><path d="M15.5 6H18M15.5 9.5H18"/>',
  alerte:'<path d="M12 3.5 2.8 19.5h18.4z"/><path d="M12 10v4M12 16.8v.2"/>',
  montre:'<rect x="6.5" y="6.5" width="11" height="11" rx="3"/><path d="M9 6.5V3h6v3.5M9 17.5V21h6v-3.5M12 9.5V12l1.5 1.5"/>',
  fleche:'<path d="m9 6 6 6-6 6"/>',
  attention:'<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/>',
  suite:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  coach:'<path d="M4 18v-5a8 8 0 0 1 16 0v5"/><path d="M4 15h3v5H4zM17 15h3v5h-3z"/>',
  chaussure:'<path d="M3 16.5h15.5a2.5 2.5 0 0 0 2.5-2.5c0-1.2-.9-2-2-2.3l-4.5-1.2L11 6H8.5L8 8.5 5 8 3 13z"/><path d="M3 19h18"/>',
  carte:'<path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
  pause:'<path d="M7.5 5h3v14h-3zM13.5 5h3v14h-3z" fill="currentColor" stroke="none"/>'
};
function _acIco(n,t){return '<svg width="'+(t||20)+'" height="'+(t||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+_AC_I[n]+'</svg>';}
function _acEsc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function _acNb(v,d){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});}
var _AC_J=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
var _AC_M=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function _acJour(d,mois){return _AC_J[d.getDay()]+' '+(d.getDate()===1?'1er':d.getDate())+(mois?' '+_AC_M[d.getMonth()]:'');}
function _acCap(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1);}
/* chiffres de la prochaine seance : les trois premiers presents, dans cet ordre */
var _AC_MET=[['Distance','Distance'],['Durée','Durée'],['Allure','Allure'],['RPE','Effort ressenti'],['Focus','Focus'],['FC','FC']];
function _acChiffre(cle,v){v=String(v==null?'':v).trim();if(!v)return '';
  var lib=(_AC_MET.filter(function(x){return x[0]===cle;})[0]||[cle,cle])[1];
  /* « ~1h30 » : heures et minutes ensemble (avant, « 30 » était perdu : « ~1 h ») */
  if(/^[~≈]?\s?\d+\s?h(\s?\d{1,2}|(\s?\d{1,2})?\s?[-–]\s?\d+\s?h(\s?\d{1,2})?)$/.test(v))return '<div><p class="ac-lb">'+_acEsc(lib)+'</p><p class="ac-n ac-n22">'+_acEsc(v.replace(/\s/g,''))+'</p></div>';
  var m=v.match(/^([~≈]?\s?\d[\d.,:]*(?:\s?[-–]\s?\d[\d.,:]*)?)\s*(\/km|km|min|bpm|h)?(.*)$/);
  if(!m||(!m[2]&&m[3].trim().length>2))return '<div><p class="ac-lb">'+_acEsc(lib)+'</p><p class="ac-txt-v">'+_acEsc(v)+'</p></div>';
  var u=m[2]||(cle==='RPE'?'/10':cle==='FC'?'bpm':'');
  return '<div><p class="ac-lb">'+_acEsc(lib)+'</p><p class="ac-n ac-n22'+(/\d\s?[-–]\s?\d/.test(m[1])?' ac-plage':'')+'">'+_acEsc(m[1].replace(/\s/g,''))+(u?'<span class="ac-u">'+u+'</span>':'')+'</p></div>';}
function _acEstPPG(se){return /PPG|renfo|mobilit|gainage|repos/i.test((se.type||'')+' '+(se.titre||'')+' '+((se.metriques||{}).Type||''));}
function _acFait(se){var r=se.realise;return !!(r&&(r.statut==='fait'||r.statut==='partiel'));}
function _acKmPrevu(se){var m=String((se.metriques||{}).Distance||'').match(/(\d+(?:[.,]\d+)?)/);return m?parseFloat(m[1].replace(',','.')):null;}
/* prochaine sortie de course a pied apres une date (quand la prochaine seance est du renforcement) */
function _acSortieApres(d){var best=null;
  Object.keys(SEANCES_BY_WEEK).forEach(function(w){(SEANCES_BY_WEEK[w]||[]).forEach(function(se){
    if(!se.date||_acFait(se)||_acEstPPG(se)||_acKmPrevu(se)==null)return;var x=new Date(se.date+'T00:00:00');
    if(x>d&&(!best||x<best.d))best={d:x,se:se,wk:+w};});});return best;}
function _acProchaine(ps){
  if(!ps)return '';
  var se=ps.se,t=new Date();t.setHours(0,0,0,0);var diff=Math.round((ps.d-t)/864e5);
  var quand=diff===0?"aujourd'hui, "+_acJour(ps.d):diff===1?'demain, '+_acJour(ps.d):_acJour(ps.d,true);
  var m=se.metriques||{},cles=_AC_MET.map(function(x){return x[0];}).filter(function(k){return m[k];}).slice(0,3);
  var ppg=_acEstPPG(se),ico=ppg?'halt':(/trail/i.test((se.type||'')+' '+(se.titre||''))?'trail':'course');
  var suite='';
  if(ppg){var n=_acSortieApres(ps.d);
    if(n){var km=_acKmPrevu(n.se);
      suite='<div class="ac-sep"></div><div class="ac-suite"><div class="ac-min"><p class="ac-lb">Prochaine sortie · '+_acJour(n.d,true)+'</p>'
        +'<p class="ac-suite-t">'+_acEsc(n.se.titre)+'</p></div>'
        +(km!=null?'<p class="ac-n ac-n24">~'+_acNb(km,km%1?1:0)+'<span class="ac-u">km</span></p>':'')+'</div>';}}
  var fit=se.fit?'<a class="ac-fit" href="'+se.fit+'" download onclick="event.stopPropagation()">'+_acIco('montre',18)+'Télécharger la séance pour la montre</a>':'';
  return '<section class="ac-carte ac-pro" aria-labelledby="ac-pro-t" onclick="ouvrirCarte(this,'+ps.wk+','+se.id+')">'
    +'<p class="ac-lb">Prochaine séance · '+quand+'</p>'
    +'<div class="ac-pro-t"><span class="ac-pro-ico">'+_acIco(ico,24)+'</span><div class="ac-min"><h2 class="ac-h2" id="ac-pro-t">'+_acEsc(se.titre)+'</h2>'
    +(se.type?'<p class="ac-pro-s">'+_acEsc(se.type)+'</p>':'')+'</div></div>'
    +(cles.length?'<div class="ac-chiffres">'+cles.map(function(k){return _acChiffre(k,m[k]);}).join('')+'</div>':'')
    +'<div class="vdj-depart" id="vdj-depart" style="display:none"></div>'+fit+suite+'</section>';
}
function _acForme(F,nudge){
  var c=2*Math.PI*30,col=F.score<52?'var(--danger)':'var(--primary)';
  var sig=String(F.signal||'').split(/\s+·\s+/),titre=sig[0]||'',sous=[];
  if(sig[1])sous.push(_acCap(sig.slice(1).join(' · ')));
  try{var v=(typeof _dynamicACWR==='function')?_dynamicACWR():null;
    if(typeof v==='number'&&isFinite(v))sous.push('charge '+_acNb(v,2)+', '+(v<0.8?'sous-charge':v<=1.3?'zone optimale':v<=1.5?'vigilance':'surcharge'));}catch(e){}
  return '<button type="button" class="ac-carte ac-forme" aria-expanded="false" aria-controls="forme-detail" onclick="var d=document.getElementById(\'forme-detail\');var o=d.classList.toggle(\'fd-open\');this.setAttribute(\'aria-expanded\',o)">'
    +'<span class="ac-anneau"><svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30" class="ac-anneau-bg"/>'
    +'<circle cx="36" cy="36" r="30" class="ac-anneau-fg" stroke="'+col+'" transform="rotate(-90 36 36)" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-F.score/100)).toFixed(1)+'"/></svg>'
    +'<span class="ac-forme-v" aria-hidden="true">'+F.score+'</span></span>'
    +'<span class="ac-min"><span class="ac-lb">Forme du jour <span class="sr-only">: '+F.score+' sur 100</span></span>'
    +'<span class="ac-forme-s">'+_acEsc(titre)+'</span>'
    +(sous.length?'<span class="ac-forme-c">'+_acEsc(sous.join(' · '))+'</span>':'')
    +(nudge&&nudge.txt?'<span class="ac-nudge ac-nudge-'+(nudge.tone==='warn'?'warn':'info')+'"><span class="sr-only">Conseil du jour : </span>'+_acEsc(nudge.txt)+'</span>':'')+'</span></button>';
}
function _acSemaine(sc){
  var arr=(SEANCES_BY_WEEK[sc.num]||SEANCES_BY_WEEK[String(sc.num)]||[]).filter(function(s){return s.date;});
  var t=new Date();t.setHours(0,0,0,0);
  var lun=null;arr.forEach(function(s){var d=new Date(s.date+'T00:00:00');var l=new Date(d);l.setDate(d.getDate()-((d.getDay()+6)%7));if(!lun||l<lun)lun=l;});
  if(!lun){lun=new Date(t);lun.setDate(t.getDate()-((t.getDay()+6)%7));}
  var km=0,faites=0,prevues=0,jours='';
  arr.forEach(function(s){if(!_acEstPPG(s)&&_acKmPrevu(s)!=null)prevues++;if(_acFait(s)&&!_acEstPPG(s)){km+=+s.realise.km||0;faites++;}});
  for(var i=0;i<7;i++){
    var d=new Date(lun);d.setDate(lun.getDate()+i);var iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    var ses=arr.filter(function(s){return s.date===iso;}),auj=+d===+t,lj='LMMJVSD'.charAt(i)+' '+d.getDate();
    var nomJ=_acCap(_AC_J[d.getDay()]),pt='',bas='',etat='';
    if(!ses.length){pt='<span class="ac-point repos'+(auj?' auj':'')+'"></span>';bas='<p class="ac-lb bas">repos</p>';etat='repos';}
    else{var s=ses.filter(_acFait)[0]||ses[0],fait=_acFait(s),k=fait?(+s.realise.km||0):_acKmPrevu(s),ppg=_acEstPPG(s);
      if(fait){pt='<span class="ac-point fait'+(auj?' auj':'')+'">'+_acIco('check',16)+'</span>';
        bas=k?'<p class="ac-n ac-jour-v">'+_acNb(k,1)+'</p>':'<p class="ac-lb bas">'+(ppg?'PPG':'fait')+'</p>';etat=(ppg?'PPG faite':(k?_acNb(k,2)+' km faits':'séance faite'));}
      else if(d<t){pt='<span class="ac-point manque">'+_acIco('croix',14)+'</span>';bas='<p class="ac-lb bas">manquée</p>';etat=(ppg?'PPG':'sortie')+' manquée';}
      else{pt='<span class="ac-point prevu'+(auj?' auj':'')+'">'+(ppg||k==null?_acIco(ppg?'halt':'course',16):'<span class="ac-n">'+_acNb(k,0)+'</span>')+'</span>';
        var mot=ppg?'PPG':/longue/i.test(s.type+' '+s.titre)?'longue':/seuil/i.test(s.type)?'seuil':/fraction|VMA|vitesse/i.test(s.type)?'qualité':/trail/i.test(s.type)?'trail':/course|marathon/i.test(s.type)?'course':'footing';
        bas='<p class="ac-lb bas">'+mot+'</p>';etat=mot+' prévu'+(mot==='PPG'?'e':'')+(k!=null&&!ppg?', environ '+_acNb(k,0)+' km':'');}}
    jours+='<div class="ac-jour" role="listitem" aria-label="'+nomJ+(auj?" (aujourd'hui)":'')+' : '+etat+'"><p class="ac-lb'+(auj?' auj':'')+'" aria-hidden="true">'+lj+'</p><span aria-hidden="true">'+pt+'</span><span aria-hidden="true">'+bas+'</span></div>';
  }
  return '<section class="ac-carte" aria-labelledby="ac-sem-t"><div class="ac-sem-t"><h2 class="ac-h2" id="ac-sem-t">Semaine '+semLib(sc.num)+'</h2><p class="ac-lb">'+_acEsc(sc.theme||'')+'</p></div>'
    +'<p class="ac-sem-km"><span class="ac-n ac-n30">'+_acNb(km,1)+'</span><span class="ac-u ac-u15">km</span> · '+faites+' sortie'+(faites>1?'s':'')+' faite'+(faites>1?'s':'')+' sur '+Math.max(prevues,faites)+'</p>'
    +'<div class="ac-jours" role="list">'+jours+'</div></section>';
}
function _acCourseSous(r){
  var d=new Date(r.date+'T00:00:00'),s=_acCap(_acJour(d,true)),D=(typeof DOSSIERS!=='undefined'&&r.dossier)?DOSSIERS[r.dossier]:null,st=(D&&D.stats)||[];
  var obj=st.filter(function(x){return /objectif/i.test(x[1]);})[0],km=st.filter(function(x){return x[1]==='km';})[0];
  if(r.sous)return s+' · '+r.sous;
  if(obj)return s+' · objectif '+String(obj[0]).replace(/\s/g,'');
  if(km)return s+' · '+km[0]+' km'+(/nocturne|nuit/i.test((D&&D.format)||'')?' de nuit':'');
  return s;
}
function _acNomCourse(r){return /nice/i.test(r.nom)?'Marathon de Nice':(/saintex/i.test(r.nom)?'SaintExpress':r.nom);}
function _acCourtCourse(r){return /nice/i.test(r.nom)?'Nice':(/saintex/i.test(r.nom)?'SaintExpress':String(r.nom).split(' — ')[0]);}
function _acCourses(courses,pct,nb){
  if(!courses.length)return '';
  var h=courses.slice(0,3).map(function(r,i){
    var b='<button type="button" class="ac-course"'+(r.dossier?' onclick="ouvrirDossier(\''+r.dossier+'\')"':'')+' aria-label="'+_acEsc(_acNomCourse(r))+', dans '+r.dn+' jours">'
      +'<span class="ac-min"><span class="ac-course-n">'+_acEsc(_acNomCourse(r))+'</span><span class="ac-course-s">'+_acEsc(_acCourseSous(r))+'</span></span>'
      +'<span class="ac-jn'+(i?'':' prem')+'" aria-hidden="true">J-<span class="cnt">'+r.dn+'</span></span></button>';
    if(i===0)b+='<div class="ac-prog" aria-hidden="true"><i style="width:'+pct+'%"></i></div><p class="ac-lb ac-prog-l">Préparation : '+pct+' % du plan · <span class="ac-sorties"><b>'+nb+'</b> sorties du plan</span></p>';
    return (i?'<div class="ac-sep ac-sep16"></div>':'')+b;}).join('');
  return '<section class="ac-carte" aria-labelledby="ac-courses-t"><h2 class="ac-h2" id="ac-courses-t">Courses</h2>'+h+'</section>';
}
function _acAnnee(SA){
  if(!SA)return '';
  var rec=[],dp=SA.elev||0;
  if(dp>=8849)rec.push(_acNb(dp/8849,1)+' fois l’Everest');else if(dp>0)rec.push(Math.round(dp/8849*100)+' % de l’Everest');
  var j=_JALONS.filter(function(x){return SA.km>=x.km&&!x.ar;}).pop();
  if(j)rec.push((rec.length?'et déjà ':'déjà ')+'la distance de Lyon à '+j.nom);
  return '<section class="ac-carte" aria-labelledby="ac-annee-t"><h2 class="ac-h2" id="ac-annee-t">Ton année '+(SA.annee||2026)+'</h2>'
    +'<div class="ac-chiffres ac-annee">'
    +'<div><p class="ac-n ac-n28">'+_acNb(SA.km)+'</p><p class="ac-lb">km</p></div>'
    +'<div><p class="ac-n ac-n28">'+_acNb(SA.sorties)+'</p><p class="ac-lb">sorties</p></div>'
    +'<div><p class="ac-n ac-n28">'+_acNb(dp)+'</p><p class="ac-lb">m de dénivelé</p></div></div>'
    +(rec.length?'<p class="ac-annee-r">'+_acCap(rec.join(', '))+'.</p>':'')+(_anPrec()?'<p class="ac-lb ac-prec">'+_acEsc(_anPrec().trim())+'</p>':'')+'</section>';
}
function renderHeader(){
  /* Accueil (lot 5, maquette validée le 28/10/2026) : en-tête, analyse du coach (RS.carte), prochaine séance,
     météo, forme du jour et son détail, semaine en cours, courses, année. Les anciens blocs (héros, tuiles,
     capital, nouveautés, frise) ont été retirés au lot 5 avec leur code. */
  const cur=semPlan(new Date());const sc=SEMAINES.find(s=>s.num===cur)||SEMAINES[0];
  const _t=new Date();_t.setHours(0,0,0,0);
  const _ps=prochaineSeance();
  if(_ps)window._psGlobalDiff=Math.round((_ps.d-_t)/86400000);
  const _FORME_=computeFormeScore();
  const _formeDetail=`<div class="forme-detail" id="forme-detail">${_FORME_.components.map(c=>`<div class="fd-row"><div class="fd-lbl">${c.label==='ACWR'?'Charge':c.label}</div><div class="fd-track"><div class="fd-fill" style="width:${c.score||0}%;background:${c.score>=65?'var(--ok)':c.score>=50?'var(--warn)':'var(--danger)'}"></div></div><div class="fd-val">${c.detail}</div></div>`).join('')}</div>`;
  /* courses a venir uniquement, compteur via _joursAvant (meme chiffre que toutes les vues, date lue en heure locale) */
  const _COURSES_=(RACES||[]).map(r=>Object.assign({},r,{dn:_joursAvant(r.date)})).filter(r=>r.dn>=0).sort((a,b)=>a.dn-b.dn);
  const _latestBuild=(typeof CHANGELOG!=='undefined'&&CHANGELOG.length)?CHANGELOG[0].build:'—';
  const _latestDate=(typeof CHANGELOG!=='undefined'&&CHANGELOG.length&&CHANGELOG[0].date)?CHANGELOG[0].date:MAJ;
  document.getElementById('cd-strip').innerHTML='';
  const _nudge=_coachNudge();
  /* preparation : semaines ecoulees du plan jusqu'a la course cible ; sorties du plan = seances faites avec kilometrage */
  var _DEB_=24,_FIN_=45;try{var _r0=_COURSES_.filter(function(r){return r.semaine;})[0]||(RACES&&RACES[0]);if(_r0&&_r0.semaine){_FIN_=_r0.semaine;if(_r0.debut)_DEB_=_r0.debut;}}catch(e){}
  var _PCT_=Math.max(0,Math.min(100,Math.round((sc.num-_DEB_)/(_FIN_-_DEB_)*100))),_NB_=0;
  try{Object.keys(SEANCES_BY_WEEK).forEach(function(w){(SEANCES_BY_WEEK[w]||[]).forEach(function(s){var r=s.realise;if(r&&(r.statut==='fait'||r.statut==='partiel')&&r.km)_NB_++;});});}catch(e){}
  var _SA_=(typeof SAISON_AN!=='undefined')?SAISON_AN:null,_rc0_=_COURSES_[0],_ph=(PHASES||[]).filter(function(p){return p.id===sc.phase;})[0];
  document.getElementById('hero-plan').innerHTML='<div class="ac">'
    +'<header class="ac-tete"><div class="ac-tete-l"><p class="ac-date">'+_acCap(_acJour(new Date(),true))+'</p>'
    +(_rc0_?'<span class="ac-puce or">'+_acEsc(_acCourtCourse(_rc0_))+' J-'+_rc0_.dn+'</span>':'')+'</div></header>'
    +_acSemaine(sc)
    +'<section class="ac-carte ac-coach" id="ac-coach" aria-labelledby="ac-coach-titre ac-coach-h" hidden></section>'
    +_acProchaine(_ps)
    +'<div id="wdg-meteo-slot">'+_wMeteo()+'</div>'
    +_acForme(_FORME_,_nudge)+_formeDetail
    +_acCourses(_COURSES_,_PCT_,_NB_)
    +_acAnnee(_SA_)+'</div>'
    +'<div id="canicule-banner" style="display:none!important"></div>'
    +'<div id="meteo-widget" class="meteo" style="display:none"><div class="meteo-loc"></div></div>';
  renderMeteo();
  try{if(typeof RS!=='undefined'&&RS&&RS.carte)RS.carte();}catch(e){console.warn('carte du coach',e);}
  document.getElementById('maj-foot').innerHTML=`<div class="vdj-maj">Données à jour au ${_latestDate}<button id="build-badge" onclick="openVersionPanel()">Build ${_latestBuild}</button></div>`;
  {const _ae=document.getElementById('accueil-annee');if(_ae)_ae.innerHTML='';}
  const _ab=document.getElementById('appbar');if(_ab&&document.documentElement)document.documentElement.style.setProperty('--appbar-h',_ab.offsetHeight+'px');
  if(typeof _compte==='function'){
    /* Forme du jour : la jauge se remplit pendant que le chiffre compte, a la premiere apparition seulement */
    var _fv=document.querySelector('.ac-forme-v'),_rg=document.querySelector('.ac-anneau-fg');
    /* au premier rendu, l'anneau attend l'entrée de l'Accueil (_acEntree) pour se remplir avec sa carte */
    if(_fv&&_rg&&!(_comptes&&_comptes.has('forme'))&&!_reduceMotion()&&_acEntreeFaite)_rg.classList.add('vr-anim');
    _compte(_fv,'forme',450);_compte(document.querySelector('.ac-jn .cnt'),'jn',650);
  }
  _acEntree();
}
/* Ouverture de l'app (builds 286-287) : quand l'écran de démarrage s'efface (événement boot-sortie), l'en-tête
   puis les cartes de l'Accueil arrivent en cascade (24 px, 80 ms d'écart, plafonné à 480 ms), la barre d'onglets
   monte, l'anneau de forme et la barre de préparation se remplissent, les jours de la semaine apparaissent un à un.
   Une seule fois, au premier rendu ; tout est en CSS sous prefers-reduced-motion: no-preference (animations
   « backwards » : sans support, tout est visible). Les classes sont retirées ensuite pour qu'un retour sur
   l'onglet Accueil ne rejoue pas l'entrée. */
var _acEntreeFaite=false;
function _apresDemarrage(f){
  if(document.getElementById('boot-load'))document.addEventListener('boot-sortie',function(){f();},{once:true});else f();
}
function _acEntree(){
  if(_acEntreeFaite)return;_acEntreeFaite=true;
  var ac=document.querySelector('#hero-plan .ac'),v=document.getElementById('vue-accueil'),root=document.documentElement;
  if(!ac||!v||v.style.display==='none')return;
  _apresDemarrage(function(){
    if(!ac.isConnected)return;
    [].forEach.call(ac.children,function(e,i){e.style.setProperty('--i',Math.min(i,6));});
    var rg=ac.querySelector('.ac-anneau-fg');if(rg&&!_reduceMotion())rg.classList.add('vr-anim');
    ac.classList.add('ac-entree');root.classList.add('app-entree');
    setTimeout(function(){ac.classList.remove('ac-entree');root.classList.remove('app-entree');},1600);
  });
}

/* ===== Widget météo (accueil) — Open-Meteo, lieu fixé Lyon quai des Bons Enfants ===== */
const METEO_LAT=45.76,METEO_LON=4.83,METEO_TTL=30*60*1000;
function _meteoEmoji(c){
  /* lot 5 : icônes météo au trait (plus d'emoji) */
  var I={soleil:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    eclaircie:'<path d="M8 3.5v1.2M3.6 8H2.4M4.8 4.8l.9.9M11.2 4.8l-.9.9"/><path d="M5.6 9.7a3.3 3.3 0 0 1 6-2.2"/><path d="M9 20h8.5a3.5 3.5 0 0 0 .3-7A5 5 0 0 0 8.2 14 3 3 0 0 0 9 20z"/>',
    nuage:'<path d="M7 18h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 11.6 3.3 3.3 0 0 0 7 18z"/>',brume:'<path d="M4 9h16M3 13h18M5 17h14"/>',
    averse:'<path d="M7 14h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 7.6 3.3 3.3 0 0 0 7 14z"/><path d="M9 17.5l-1 3M13 17.5l-1 3M17 17.5l-1 3"/>',
    neige:'<path d="M7 14h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 7.6 3.3 3.3 0 0 0 7 14z"/><path d="M9 18h.01M13 20h.01M17 18h.01"/>',
    orage:'<path d="M7 14h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 7.6 3.3 3.3 0 0 0 7 14z"/><path d="m12 15-2 4h4l-2 3"/>',temp:'<path d="M12 4v10"/><circle cx="12" cy="17.5" r="3.2"/>'};
  var n=c===0?'soleil':(c===1||c===2)?'eclaircie':c===3?'nuage':(c===45||c===48)?'brume':(c>=51&&c<=67)||(c>=80&&c<=82)?'averse':(c>=71&&c<=77)||c===85||c===86?'neige':c>=95?'orage':'temp';
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[n]+'</svg>';
}
function _meteoPaint(d){
  const el=document.getElementById('meteo-widget');if(!el)return;
  try{var _slot=document.getElementById('wdg-meteo-slot');
    if(_slot&&typeof _wMeteo==='function')_slot.innerHTML=_wMeteo();}catch(e){}
  try{
    var _t=(d.temp!==undefined&&!isNaN(+d.temp))?d.temp:d.app;
    var _cv=document.getElementById('achip-meteo-v');
    if(_cv&&_t!==undefined&&!isNaN(+_t)){
      _cv.textContent=Math.round(_t)+'\u00b0';
      var _cc=document.getElementById('achip-meteo');
      if(_cc){_cc.classList.toggle('achip-chaud',+_t>=30);_cc.classList.toggle('achip-tiede',+_t>=25&&+_t<30);}
    }
  }catch(e){}
  const t=(d.temp!==undefined&&!isNaN(+d.temp))?d.temp:d.app;
  const tempStr=Math.round(t)+'°'+(d.app!==undefined&&Math.round(d.app)!==Math.round(t)?' <small>ressenti '+Math.round(d.app)+'°</small>':'');
  const precipStr=(d.precip!==undefined?d.precip.toFixed(1)+' mm · ':'')+Math.round(d.rain)+'%';
  const tmaxOk=d.tomorrow_max!==undefined&&!isNaN(d.tomorrow_max);
  const demainHtml=tmaxOk?
    '<div class="meteo-demain">Demain&nbsp;&nbsp;<span class="meteo-demain-t">'+d.tomorrow_max+'°</span>'+
    (d.tomorrow_max>33?'&nbsp;<span class="meteo-badge canicule">Canicule</span>':d.tomorrow_max>28?'&nbsp;<span class="meteo-badge chaud">Chaud</span>':'')+'</div>':'';
  const showChip=Math.round(t)>28||(tmaxOk&&d.tomorrow_max>28);
  const chipHtml=showChip?
    '<div class="wx-chip" onclick="openCreneaux()">'+
      '<span class="wx-chip-ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10"/><circle cx="12" cy="17.5" r="3.2"/><path d="M15.5 6H18M15.5 9.5H18"/></svg></span>'+
      '<div class="wx-chip-body"><div class="wx-chip-title">Créneaux d\'entraînement</div><div class="wx-chip-sub">Meilleures heures aujourd\'hui et demain</div></div>'+
      '<span class="wx-chip-arr">›</span></div>':'';
  el.innerHTML=
    '<div class="meteo-row">'+
      '<span class="meteo-ico">'+_meteoEmoji(d.code)+'</span>'+
      '<span class="meteo-temp">'+tempStr+'</span>'+
      '<span class="meteo-metrics">'+
        '<span class="meteo-m">vent '+Math.round(d.wind)+' km/h</span>'+
        '<span class="meteo-m">pluie '+precipStr+'</span>'+
      '</span>'+
    '</div>'+demainHtml+chipHtml;
  if(d.hourly_today||d.hourly_tomorrow)window._wxHourly={today:d.hourly_today||[],tomorrow:d.hourly_tomorrow||[]};
  // Feature 3 — bannière chaleur auto (seuils alignés sur le badge "Demain" ci-dessus : >33°C = canicule, >28°C = chaud)
  const canDays=d.canicule_days||0;
  const warmDays=d.warm_days||0;
  /* Banniere canicule desactivee sur l'accueil : le widget meteo porte deja
     l'alerte chaleur, et le comptage "Xj a plus de 33 degres" faisait un
     doublon anxiogene sans valeur d'action. L'element reste dans le DOM,
     masque, car d'autres parties du code le ciblent. */
  var _canEl=document.getElementById('canicule-banner');
  if(_canEl)_canEl.style.display='none';
  const depEl=document.getElementById('vdj-depart');
  if(depEl){
    const T=Math.round(d.tomorrow_max!==undefined?d.tomorrow_max:d.temp);
    /* Une seule ligne meteo au lieu de deux : meme temperature affichee deux
       fois, avec d'un cote l'heure de depart et de l'autre l'ajustement
       d'allure. La meteo n'appelle qu'une decision -- quand partir et a
       quelle allure -- donc une seule ligne. Le mot "demain" est retire
       quand la seance est aujourd'hui. */
    var _qd=(typeof _psGlobalDiff!=='undefined'&&_psGlobalDiff===0)?'':' demain';
    var _adj=T<26?10:T<30?20:T<34?30:40;
    if(T>=26){depEl.innerHTML=''+T+'° · <strong>avant 8h30</strong> · <strong>+'+_adj+'s/km</strong>';depEl.style.display='block';}
    else{depEl.style.display='none';}
  }
}
/* La meteo passe d une banniere pleine largeur a une puce : l essentiel
   (temperature) est visible en permanence, le detail complet et les creneaux
   d entrainement s ouvrent au tap. */
/* Feuille du conseil coach : le message complet, plus un acces au coach. */
/* ===== WIDGETS facon iOS =====
   Reference donnee par Loic : l'ecran verrouille d'iPhone. Le widget meteo y
   contient temperature, alerte, previsions horaires ET 4 jours -- beaucoup
   d'information, mais il ne parait pas charge parce qu'il est organise en
   ZONES INTERNES separees par des filets, avec un seul chiffre dominant.
   Mes puces de 65 px faisaient l'inverse : elles cachaient tout derriere un
   tap. On passe donc de 5 micro-puces a 2 widgets riches et structures. */
/* ===== WIDGET "TON CAPITAL" =====
   L'accueil affichait 30 sorties / 386 km / 8 semaines : trois chiffres bruts
   sans narration. Or les donnees contiennent une matiere emotionnelle jamais
   exploitee -- 127 records battus, 3250 m de denivele (37 % de l'Everest), et
   surtout une distance cumulee qui depasse deja Lyon-Nice a vol d'oiseau.
   Un chiffre devient motivant quand il devient une image. */
/* Jalons choisis pour RACONTER LA COURSE, pas pour aligner des villes au
   hasard : le repere central est Nice (298 km a vol d'oiseau), la destination
   du 8 novembre. Les jalons suivants prolongent le voyage vers le sud et
   l'Italie -- une progression coherente avec l'objectif, pas un annuaire. */
var _JALONS=[
  {km:94,nom:'Grenoble'},{km:112,nom:'Genève'},
  {km:278,nom:'Marseille'},{km:298,nom:'Nice',cible:true},
  {km:392,nom:'Nice aller-retour',ar:true},{km:532,nom:'Barcelone'},
  /* Audit du 15/10 : la liste s'arretait a Barcelone (532 km), franchi depuis des semaines : a 830 km
     le recit restait fige sur la meme phrase. Distances a vol d'oiseau depuis Lyon. */
  {km:575,nom:'Munich'},{km:749,nom:'Rome'},{km:912,nom:'Madrid'},{km:975,nom:'Berlin'},{km:1388,nom:'Lisbonne'},
  {km:1781,nom:'Ath\u00e8nes'},{km:2013,nom:'Istanbul'},{km:2075,nom:'Helsinki'},{km:2528,nom:'Moscou'},{km:2624,nom:'Reykjavik'},{km:2879,nom:'Le Caire'}
];
function _wMeteo(){
  /* lot 5 : carte blanche, icones au trait ; creneaux = les heures les plus fraiches de la journee restante */
  var d=null;try{d=JSON.parse(localStorage.getItem('meteo_cache')||'null');}catch(e){}
  if(!d||d.temp===undefined){
    return '<button type="button" class="ac-carte ac-meteo ac-meteo-vide" onclick="renderMeteo()"><span class="ac-lb">Météo · Lyon</span><span class="ac-meteo-msg">Indisponible · touche pour réessayer</span></button>';
  }
  var t=Math.round(d.temp), app=Math.round(d.app);
  var chaud=t>=30, tiede=t>=25&&t<30;
  var ic=chaud||tiede?'chaud':(d.rain>50?'pluie':(t>=18?'soleil':'nuage'));
  var h=new Date().getHours();
  var rest=(d.hourly_today||[]).filter(function(x){return x[0]>=h;});
  if(rest.length<3)rest=(d.hourly_tomorrow||[]).slice(0,8);
  var mini=rest.length?Math.min.apply(null,rest.map(function(x){return x[1];})):null;
  var cre=rest.slice(0,6).map(function(x){
    return '<span class="ac-heure'+(x[1]===mini?' best':'')+'"><span class="ac-lb">'+x[0]+' h</span><span class="ac-n">'+x[1]+'°</span></span>';}).join('');
  var alerte=chaud?'<span class="ac-puce wa">'+_acIco('alerte',13)+'Chaleur : pars avant 8 h, hydrate-toi</span>'
    :(tiede?'<span class="ac-puce wa">Temps chaud : surveille ta FC</span>':'');
  return '<button type="button" class="ac-carte ac-meteo" onclick="_ouvrirMeteo()" aria-label="Météo à Lyon : '+t+' degrés, détail par heure">'
    +'<span class="ac-meteo-t"><span><span class="ac-lb">Météo · Lyon</span><span class="ac-n ac-n34">'+t+'°</span></span>'
    +'<span class="ac-meteo-r"><span class="ac-meteo-ico">'+_acIco(ic,28)+'</span><span class="ac-lb">ressenti '+app+'°'+(d.tomorrow_max!==undefined?' · demain '+d.tomorrow_max+'°':'')+'</span></span></span>'
    +(alerte?'<span class="ac-meteo-al">'+alerte+'</span>':'')
    +(cre?'<span class="ac-sep"></span><span class="ac-heures">'+cre+'</span>':'')
    +'</button>';
}
/* ===== FEUILLE DES RECORDS =====
   Le chiffre "127 records" etait affiche sans etre cliquable : impressionnant
   mais abstrait, et frustrant -- on veut savoir CE QUE c'est. Cette feuille
   les met en valeur : les trois references chronometrees, puis les seances
   qui en ont produit le plus. L'animation de gerbe accompagne l'ouverture :
   un record se celebre, il ne se consulte pas comme un releve bancaire. */
function _ouvrirRecords(){
  var refs='';
  try{
    refs=(RECORDS_PERF||[]).map(function(r){
      return '<div class="rec-ref"><span class="rec-ref-d">'+r.dist+'</span>'
        +'<span class="rec-ref-t">'+r.record+'</span></div>';}).join('');
  }catch(e){}
  var S=[];
  try{
    Object.keys(SEANCES_BY_WEEK).forEach(function(w){
      (SEANCES_BY_WEEK[w]||[]).forEach(function(s){
        var r=s.realise;
        if(r&&(r.pr||0)>0&&String(s.date||'').indexOf(_anAff()+'-')===0)S.push({d:s.date,t:s.titre||s.type,pr:r.pr,km:r.km,al:r.allure});});
    });
    /* seances d'avant la prepa (1er janvier -> 14 juin), releves Strava */
    if(_anAff()===2026)((typeof SAISON_AN!=='undefined'&&SAISON_AN.pr_top_avant_plan)||[]).forEach(function(x){S.push({d:x.d,t:x.t,pr:x.pr,km:x.km,al:x.al});});
    S.sort(function(a,b){return b.pr-a.pr||(a.d<b.d?1:-1);});
  }catch(e){}
  var total=S.reduce(function(a,x){return a+x.pr;},0)+(_anAff()===2026?(SAISON_AN.pr_avant_plan||0)-(SAISON_AN.pr_top_avant_plan||[]).reduce(function(a,x){return a+x.pr;},0):0);
  var top=S.slice(0,6).map(function(x){
    var dt=x.d?new Date(x.d+'T00:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'';
    return '<div class="rec-row"><span class="rec-row-n">'+x.pr+'</span>'
      +'<span class="rec-row-t"><b>'+(x.t||'').slice(0,34)+'</b><i>'+dt
      +(x.km?' \u00b7 '+x.km+' km':'')+(x.al?' \u00b7 '+x.al:'')+'</i></span></div>';}).join('');
  topbar.innerHTML='<span></span><button class="btn-fermer" onclick="fermer()" aria-label="Fermer">✕</button>';
  contenu.innerHTML='<div class="fiche-pad rec-wrap">'
    +'<div class="rec-hero"><div class="rec-hero-n">'+total+'</div><svg class="cel-trait cel-trait-rec" id="rec-burst" viewBox="0 0 120 8" aria-hidden="true"><path d="M3 5.5C40 1.5 80 1.5 117 5.5" pathLength="1"/></svg>'
    +'<div class="rec-hero-l">records personnels</div>'
    +'<div class="rec-hero-s">battus depuis le 1er janvier '+_anAff()+'</div></div>'
    +(refs?'<div class="rec-sec">Tes r\u00e9f\u00e9rences</div><div class="rec-refs">'+refs+'</div>':'')
    +(top?'<div class="rec-sec">Tes s\u00e9ances les plus prolifiques</div>'+top:'')
    +'<p class="rec-note">Un record Strava, c\u2019est ton meilleur temps sur un segment ou une distance. '
    +'Chaque ligne ci-dessus est une s\u00e9ance o\u00f9 tu as battu tes propres marques.</p></div>';
  ouvrir();
  setTimeout(_recBurst,180);
}
function _recBurst(){
  /* Celebration sobre : un trait qui se dessine sous le total (P3, plus de confettis). */
  var z=document.getElementById('rec-burst');if(!z)return;
  requestAnimationFrame(function(){z.classList.add('go');});
}
function _ouvrirNudge(){
  var n=window._NUDGE_;if(!n)return;
  topbar.innerHTML='<span></span><button class="btn-fermer" onclick="fermer()" aria-label="Fermer">✕</button>';
  contenu.innerHTML='<div class="fiche-pad"><h2 class="fiche-h2">'+n.icon+' Conseil du jour</h2>'
    +'<p style="font-size:15px;line-height:1.6;color:var(--texte-deux);margin:0 0 18px">'+n.txt+'</p>'
    +'</div>';
  ouvrir();
}
function _ouvrirMeteo(){
  var src=document.getElementById("meteo-widget");
  var html=(src&&src.innerHTML.length>40)?src.innerHTML:"<p style=\"font-size:13px;color:var(--texte-deux)\">M\u00e9t\u00e9o en cours de chargement\u2026</p>";
  topbar.innerHTML='<span></span><button class="btn-fermer" onclick="fermer()" aria-label="Fermer">✕</button>';
  contenu.innerHTML='<div class="fiche-pad"><h2 class="fiche-h2">M\u00e9t\u00e9o \u00e0 Lyon</h2><div class="meteo meteo-sheet">'+html+'</div></div>';
  ouvrir();
}
async function renderMeteo(){
  let cached=null;
  try{cached=JSON.parse(localStorage.getItem('meteo_cache')||'null');}catch(e){}
  /* cache valide seulement si la structure inclut temp (sinon re-fetch immédiat) */
  const cacheOk=cached&&cached.temp!==undefined&&Date.now()-cached.ts<METEO_TTL;
  if(cached)_meteoPaint(cached);
  if(cacheOk)return;
  try{
    const u='https://api.open-meteo.com/v1/forecast?latitude='+METEO_LAT+'&longitude='+METEO_LON+
      '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation'+
      '&hourly=temperature_2m,precipitation_probability&daily=temperature_2m_max&forecast_days=10&timezone=Europe%2FParis';
    const r=await fetch(u);if(!r.ok)throw 0;
    const j=await r.json();
    const todayStr=new Date().toISOString().slice(0,10);
    const tomorrowStr=new Date(Date.now()+86400000).toISOString().slice(0,10);
    let rain=0;const hToday=[],hTomorrow=[];
    if(j.hourly&&j.hourly.time){
      const curH=j.current.time?j.current.time.slice(0,13):'';
      j.hourly.time.forEach((tt,i)=>{
        if(tt.slice(0,13)===curH)rain=j.hourly.precipitation_probability[i]||0;
        const h=parseInt(tt.slice(11,13)),ds=tt.slice(0,10);
        if(h>=5&&h<=22){const tp=Math.round(j.hourly.temperature_2m[i]);
          if(ds===todayStr)hToday.push([h,tp]);
          if(ds===tomorrowStr)hTomorrow.push([h,tp]);}
      });
    }
    const tMax=hTomorrow.length?Math.max(...hTomorrow.map(x=>x[1])):undefined;
    let caniculeDays=0,warmDays=0;
    if(j.daily&&j.daily.temperature_2m_max){j.daily.temperature_2m_max.forEach(t=>{if(t>33)caniculeDays++;else if(t>25)warmDays++;});}
    const d={ts:Date.now(),temp:j.current.temperature_2m,app:j.current.apparent_temperature,wind:j.current.wind_speed_10m,code:j.current.weather_code,precip:j.current.precipitation||0,rain,tomorrow_max:tMax,hourly_today:hToday,hourly_tomorrow:hTomorrow,canicule_days:caniculeDays,warm_days:warmDays};
    _lsSet('meteo_cache',JSON.stringify(d));
    _meteoPaint(d);
  }catch(e){
    /* Un etat d'erreur brut expose a l'utilisateur est une faute UX : la
       meteo est un confort, pas une information critique. Si l'appel
       echoue, le bloc disparait silencieusement et une nouvelle tentative
       a lieu une minute plus tard, au lieu d'afficher un message technique
       en permanence sur l'ecran d'accueil. */
    /* Etat vide ASSUME plutot que des points de suspension qui ne se
       resolvent jamais : la puce indique explicitement l'indisponibilite
       et reste cliquable pour relancer. */
    if(!cached){var _mw=document.getElementById('meteo-widget');
      if(_mw)_mw.style.display='none';
      var _cv2=document.getElementById('achip-meteo-v');
      if(_cv2)_cv2.textContent='n/d';
      var _ck2=document.querySelector('#achip-meteo .achip-k');
      if(_ck2)_ck2.textContent='m\u00e9t\u00e9o';
      setTimeout(function(){try{renderMeteo();}catch(e){}},60000);}
  }
}

/* ===== PLAN ===== */
function renderPlan(){const phasesEl=document.getElementById('phases');phasesEl.innerHTML='';const _cur=semPlan(new Date());
  /* lot 5 : phases sans couleur (un seul accent), semaines en cartes blanches, progression des séances en orange */
  PHASES.forEach((ph,pi)=>{const bloc=document.createElement('section');bloc.className='phase-bloc';bloc.setAttribute('aria-labelledby','ph-'+ph.id);const sems=SEMAINES.filter(s=>s.phase===ph.id);
    const cartes=sems.map(s=>{const ses=SEANCES_BY_WEEK[s.num]||[];const fait=ses.filter(x=>x.realise&&(x.realise.statut==='fait'||x.realise.statut==='partiel')).length;
      const s24=s.num===24,tot=s24?S24R.runs.length:ses.length,f=s24?S24R.runs.length:fait,pct=tot?Math.round(f/tot*100):0,cur=s.num===_cur,fini=!cur&&tot>0&&f===tot;
      const cnt=s24?`${S24R.runs.length} sorties · ${_acNb(S24R.km,1)} km réalisés`:`${f}/${tot} séance${tot>1?'s':''}`;
      return `<div class="sem-carte cliquable${cur?' sem-cur':''}" id="wk-${s.num}" onclick="ouvrirCarte(this,${s.num},null,true)">`
        +`<div class="sem-tete"><p class="sem-num">Semaine ${semLib(s.num)}</p>${cur?'<span class="ac-puce or">En cours</span>':fini?`<span class="sem-ok" role="img" aria-label="Semaine terminée">${_acIco('check',14)}</span>`:''}</div>`
        +`<h3 class="sem-theme">${s.theme}</h3><p class="sem-km"><span class="ac-n">${s.km}</span><span class="ac-u">km</span> · ${s.charge}</p>`
        +(tot?`<div class="sem-prog" aria-hidden="true"><i style="width:${pct}%"></i></div><p class="sem-cnt">${cnt}</p>`:'')+`</div>`;}).join('');
    bloc.innerHTML=`<div class="phase-entete"><p class="phase-lab">Phase ${pi+1} · ${ph.sem}</p><h2 class="phase-nom" id="ph-${ph.id}">${ph.nom}</h2></div><p class="phase-role">${ph.role}</p><div class="sem-grille">${cartes}</div>`;
    phasesEl.appendChild(bloc);});
}

/* ===== TABLEAU DE BORD ===== */
/* ===== Calendrier d'entraînement ===== */
let calMonth=null;
function calEvents(){
  const evs=[];const today=new Date();today.setHours(0,0,0,0);
  Object.entries(SEANCES_BY_WEEK).forEach(([wk,arr])=>arr.forEach(se=>{
    if(!se.date)return;
    const done=se.realise&&(se.realise.statut==='fait'||se.realise.statut==='partiel');
    const d=new Date(se.date+'T00:00:00');
    const color=done?'g':(d<today?'o':'x');
    evs.push({iso:se.date,color,titre:se.titre,open:'ouvrirSeance('+wk+','+se.id+')'});
  }));
  (typeof S24R!=='undefined'&&S24R.runs?S24R.runs:[]).forEach((r,i)=>{
    if(r.iso)evs.push({iso:r.iso,color:'g',titre:r.titre,open:'ouvrirSeanceS24('+i+')'});
  });
  return evs;
}
function calHTML(){
  if(!calMonth){calMonth=new Date();calMonth.setDate(1);calMonth.setHours(0,0,0,0);}
  const y=calMonth.getFullYear(),m=calMonth.getMonth();
  const MN=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const evs=calEvents();
  const start=(new Date(y,m,1).getDay()+6)%7;
  const ndays=new Date(y,m+1,0).getDate();
  const todayISO=new Date().toISOString().slice(0,10);
  const dow=['L','M','M','J','V','S','D'];
  let cells=dow.map(d=>'<div class="cal-dow">'+d+'</div>').join('');
  for(let i=0;i<start;i++)cells+='<div class="cal-cell cal-empty"></div>';
  let _mLogged=false;
  for(let day=1;day<=ndays;day++){
    const iso=y+'-'+String(m+1).padStart(2,'0')+'-'+String(day).padStart(2,'0');
    const de=evs.filter(e=>e.iso===iso);
    const tdy=iso===todayISO?' cal-today':'';
    if(de.length){
      const e=de[0];
      if(e.color==='g'||e.color==='o')_mLogged=true;
      const _stMap={g:'Réalisé',o:'Non réalisé',x:'À venir'};
      const _albl=day+' '+MN[m]+' — '+(_stMap[e.color]||'')+' : '+e.titre.replace(/"/g,'');
      cells+='<button type="button" class="cal-cell cal-'+e.color+tdy+'" onclick="'+e.open+'" aria-label="'+_albl+'" title="'+e.titre.replace(/"/g,'')+'"><span class="cal-num">'+day+'</span><span class="cal-dot"></span></button>';
    }else{
      cells+='<div class="cal-cell'+tdy+'"><span class="cal-num cal-muted">'+day+'</span></div>';
    }
  }
  const _emptyCal=_mLogged?'':'<div class="empty-note"><span class="en-ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></svg></span><span>Aucune séance loguée sur ce mois pour l\'instant — les jours se colorent en <strong>vert</strong> dès que tu réalises une séance. Dis-moi « j\'ai fait la séance X de la semaine Y » et le mois prend vie.</span></div>';
  return '<div class="cal-head"><button class="cal-nav" onclick="calNav(-1)" aria-label="Mois précédent">‹</button><div class="cal-title">'+MN[m]+' '+y+'</div><button class="cal-nav" onclick="calNav(1)" aria-label="Mois suivant">›</button></div>'+
    '<div class="cal-grid">'+cells+'</div>'+
    '<div class="cal-legend"><span><i class="cal-lg cal-g" aria-hidden="true"></i>Réalisé</span><span><i class="cal-lg cal-o" aria-hidden="true"></i>Non réalisé</span><span><i class="cal-lg cal-x" aria-hidden="true"></i>À venir</span><span style="opacity:.45;margin-left:auto">build '+((typeof CHANGELOG!=='undefined'&&CHANGELOG.length)?CHANGELOG[0].build:'')+'</span></div>'+_emptyCal;
}
function calNav(d){calMonth.setMonth(calMonth.getMonth()+d);const w=document.getElementById('cal-inner');if(w)w.innerHTML=calHTML();}

/* ===== Heatmap annuelle ===== */
function hmIso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function heatColor(km){if(!km)return 'h0';if(km<6)return 'h1';if(km<12)return 'h2';if(km<20)return 'h3';return 'h4';}
function hmStats(){
  const days=Object.keys(_hmAn()).sort();
  let best=0,cur=0,prev=null;
  days.forEach(iso=>{const d=new Date(iso+'T00:00:00');if(prev&&Math.round((d-prev)/86400000)===1)cur++;else cur=1;if(cur>best)best=cur;prev=d;});
  const totalKm=SAISON_AN.km; /* source unique */
  return 'Plus longue série : <strong>'+best+' jours</strong> · <strong>'+days.length+'</strong> jours courus · <strong>'+Math.round(totalKm)+' km</strong> en '+_anAff();
}
function renderHeatmap(){
  const year=_anAff(), jan1=new Date(year,0,1);
  const start=new Date(jan1); start.setDate(start.getDate()-((start.getDay()+6)%7));
  const todayISO=hmIso(new Date());
  const M=['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'];
  let grid='',months='',lastM=-1;
  for(let w=0;w<53;w++){
    const monday=new Date(start);monday.setDate(start.getDate()+w*7);
    let ml='';
    if(monday.getFullYear()===year && monday.getMonth()!==lastM){ml=M[monday.getMonth()];lastM=monday.getMonth();}
    months+='<div class="hm-mlabel">'+ml+'</div>';
    let col='';
    for(let d=0;d<7;d++){
      const c=new Date(start);c.setDate(start.getDate()+w*7+d);
      if(c.getFullYear()!==year){col+='<div class="hm-cell hm-out"></div>';continue;}
      const iso=hmIso(c), km=HEATMAP[iso]||0, tdy=iso===todayISO?' hm-today':'';
      col+='<button type="button" class="hm-cell '+heatColor(km)+tdy+'" onclick="hmPick(\''+iso+'\','+km+')"></button>';
    }
    grid+='<div class="hm-col">'+col+'</div>';
  }
  return '<div class="hm-months">'+months+'</div><div class="hm-grid">'+grid+'</div>';
}
function hmPick(iso,km){
  const el=document.getElementById('hm-cap');if(!el)return;
  const d=new Date(iso+'T00:00:00');
  const M=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  const J=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
  el.innerHTML=J[d.getDay()]+' '+d.getDate()+' '+M[d.getMonth()]+' — <strong>'+(km?String(km).replace('.',',')+' km':'repos')+'</strong>';
}

/* ===== Trophées & métaphores ===== */
function _hS(t){return String(t||'').split(':').reduce(function(a,x){return a*60+(+x);},0);}
function dashTotals(){
  const S=(typeof SAISON_AN!=='undefined')?SAISON_AN:{km:0,elev:0};
  const H=_hmAn(),vals=Object.values(H);
  const longest=vals.length?Math.max.apply(null,vals):0;
  const active=Object.keys(H).length;
  const days=Object.keys(H).sort();let best=0,cur=0,prev=null;
  days.forEach(iso=>{const d=new Date(iso+'T00:00:00');if(prev&&Math.round((d-prev)/86400000)===1)cur++;else cur=1;if(cur>best)best=cur;prev=d;});
  return {km:S.km,dplus:S.elev,longest:longest,active:active,streak:best};
}
function _anPrec(){var p=(SAISON_AN.precedentes||[]).slice(-1)[0];return p?' '+p.annee+' : '+_acNb(p.km)+' km, '+p.sorties+' sorties, '+_acNb(p.elev)+' m de D+.':'';}
function renderTrophees(){
  const t=dashTotals(),an=String(_anAff()),pal=PALMARES.filter(p=>p.date.slice(0,4)===an),mar=pal.filter(p=>p.type==='marathon').sort((a,b)=>_hS(a.temps)-_hS(b.temps))[0],nuit=pal.find(p=>p.type==='trail_nuit');
  const fmt=n=>Math.round(n).toLocaleString('fr-FR');
  const B=[
   {i:'course',n:'1 000 km',d:t.km>=1000,s:fmt(t.km)+' km'},
   {i:'trail',n:'10 000 m D+',d:t.dplus>=10000,s:fmt(t.dplus)+' m'},
   {i:'chaussure',n:'Premier 30 km',d:t.longest>=30,s:Math.round(t.longest)+' km max'},
   {i:'serie',n:'Série 7 jours',d:t.streak>=7,s:t.streak+" jours d'affilée"},
   {i:'chrono',n:'100 jours courus',d:t.active>=100,s:t.active+' jours'},
   {i:'drapeau',n:'Marathon bouclé',d:!!mar,s:mar?mar.alias||mar.nom:'à venir'},
   {i:'medaille',n:'Marathon < 3h45',d:!!mar&&_hS(mar.temps)<13500,s:mar?mar.temps+' au '+_fmtFR(mar.date):'à venir'},
   {i:'trail',n:'Trail de nuit',d:!!nuit,s:nuit?nuit.alias||nuit.nom:'à venir'}
  ];
  const cards=B.map(b=>'<div class="tr-badge'+(b.d?' tr-on':'')+'"><div class="tr-i" aria-hidden="true">'+(b.i==='chaussure'?_acIco('chaussure',26):_wrIco(b.i).replace('width="40" height="40"','width="26" height="26"'))+'</div><div class="tr-n">'+b.n+'</div><div class="tr-s">'+b.s+'</div>'+(b.d?'<div class="tr-chk">✓</div>':'<div class="tr-lock" aria-label="À venir"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>')+'</div>').join('');
  const maras=t.km/42.195, mb=t.dplus/4807, ev=t.dplus/8849;
  const meta='<strong>'+fmt(t.km)+' km</strong> en '+_anAff()+', soit <strong>'+maras.toFixed(0)+' marathons</strong> enchaînés.<br><strong>'+fmt(t.dplus)+' m</strong> de D+, soit <strong>'+mb.toFixed(1)+'× le Mont Blanc</strong> gravi ('+ev.toFixed(1)+"× l'Everest depuis la mer).";
  return '<div class="tr-grid">'+cards+'</div><div class="tr-meta">'+meta+'</div>';
}

/* ===== Item 2 — Navigation dashboard (sections repliables + sous-nav collante) ===== */
const DASH_GROUPS=[
  {id:'cal',ic:'',t:"Aujourd'hui & calendrier"},
  {id:'coach',ic:'',t:'Analyse du coach'},
  {id:'annee',ic:'',t:'Année & trophées'},
  {id:'saison',ic:'',t:'L\'année en chiffres'},
  {id:'charge',ic:'',t:'Charge & physiologie'},
  {id:'perf',ic:'',t:'Performances & objectifs'},
  {id:'profil',ic:'',t:'Profil & matériel'},
];
function dashGrpOpen(id){try{const v=localStorage.getItem('dash_grp_'+id);if(v===null)return id==='cal';return v==='1';}catch(e){return id==='cal';}}
function dashNav(){return `<div class="dash-nav" id="dash-nav">${DASH_GROUPS.map(g=>`<button class="dnav-chip" data-g="${g.id}" onclick="dashJump('${g.id}')">${g.t}</button>`).join('')}</div>`;}
function dashApplyState(){DASH_GROUPS.forEach(g=>{const s=document.getElementById('grp-'+g.id);if(s){const o=dashGrpOpen(g.id);s.classList.toggle('open',o);const b=s.querySelector('.dgrp-head');if(b)b.setAttribute('aria-expanded',o);}});}
function dashToggle(id){const s=document.getElementById('grp-'+id);if(!s)return;const open=!s.classList.contains('open');s.classList.toggle('open',open);{const b=s.querySelector('.dgrp-head');if(b)b.setAttribute('aria-expanded',open);}try{localStorage.setItem('dash_grp_'+id,open?'1':'0');}catch(e){}}
function dashJump(id){if(typeof _bbHold==='function')_bbHold(1400);const s=document.getElementById('grp-'+id);if(!s)return;if(!s.classList.contains('open')){s.classList.add('open');try{localStorage.setItem('dash_grp_'+id,'1');}catch(e){}}
  const nav=document.getElementById('dash-nav');nav&&nav.querySelectorAll('.dnav-chip').forEach(c=>c.classList.toggle('actif',c.dataset.g===id));
  const ab=document.getElementById('appbar');const abh=ab?ab.offsetHeight:0;
  const y=s.getBoundingClientRect().top+window.scrollY-(abh+(nav?nav.offsetHeight:0)+10);window.scrollTo({top:y,behavior:_reduceMotion()?'auto':'smooth'});}
var _DGRP_I={cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/>',coach:'<path d="M4 18v-5a8 8 0 0 1 16 0v5"/><path d="M4 15h3v5H4zM17 15h3v5h-3z"/>',
  annee:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',saison:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  charge:'<path d="M3 12h4l2-5 4 10 2-5h6"/>',perf:'<circle cx="12" cy="15" r="5.5"/><path d="M8.5 10.5 6 3h4l2 4 2-4h4l-2.5 7.5"/>',profil:'<path d="m3 20 6.5-11 4 6.5 2.5-3.5L21 20z"/>'};
function dgrpHead(id,ic,t){return `<section class="dgrp" id="grp-${id}"><button class="dgrp-head" onclick="dashToggle('${id}')" aria-expanded="false"><span class="dgrp-ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${_DGRP_I[id]||''}</svg></span><span class="dgrp-t">${t}</span><span class="dgrp-arr" aria-hidden="true">›</span></button><div class="dgrp-body">`;}
function _reduceMotion(){return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
function jumpToWeek(num,instant){if(typeof _bbHold==='function')_bbHold(1400);if(document.getElementById('vue-plan').style.display==='none')showTab('plan');
  const el=document.getElementById('wk-'+num);if(!el)return;
  const ab=document.getElementById('appbar');const abh=ab?ab.offsetHeight:0;
  const y=el.getBoundingClientRect().top+window.scrollY-(abh+14);window.scrollTo({top:y,behavior:(instant||_reduceMotion())?'auto':'smooth'});
  el.classList.add('wk-flash');setTimeout(()=>el.classList.remove('wk-flash'),1700);}
let _jumpFabIO=null;
function _bornesPlan(){var e=document.getElementById('plan-bornes'),n=SEMAINES.map(function(s){return s.num;}),a=Math.min.apply(null,n.concat(24)),f=SEMAINES[SEMAINES.length-1];if(!e)return;var d=function(w,j){var x=new Date(2026,2,9+(w-11)*7+j);return _AC_M[x.getMonth()]+' '+x.getFullYear();};e.textContent=_acCap(d(a,0))+' à '+d(f.num,6);}
function _initJumpFabWatch(){_bornesPlan();
  // Le bouton "En cours" est disponible en permanence sur l'onglet Séances,
  // mais seulement si la semaine courante existe dans le plan (sinon il ne mènerait nulle part).
  const fab=document.getElementById('fab-jump-week');
  if(!fab)return;
  if(_jumpFabIO){_jumpFabIO.disconnect();_jumpFabIO=null;}
  /* Le bouton flottant compensait le fait que l'onglet Seances s'ouvrait en
     haut du plan. Depuis que la vue se positionne automatiquement sur la
     semaine en cours a chaque ouverture, il ne sert plus a rien -- et il
     masquait du contenu (constate : « Bloc specifique marathon » recouvert).
     On le laisse en place dans le DOM mais jamais affiche, pour ne pas
     casser les references existantes. */
  fab.classList.remove('visible');
}
/* ===== Item 4 — Projection marathon « boule de cristal » ===== */
function _pace2s(p){if(p==null)return null;const m=String(p).match(/(\d+):(\d+)/);return m?(+m[1]*60+ +m[2]):null;}
function _s2hm(s){s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor((s%3600)/60);return h+'h'+String(m).padStart(2,'0');}
function _s2hms(s){s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),x=s%60;return h+'h'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0');}
function _riegel(km,t){return t*Math.pow(42.195/km,1.07);}
function marathonEquiv(se){
  const r=se.realise;if(!r||(r.statut!=='fait'&&r.statut!=='partiel'))return null;
  if(r.hors_projection)return null;
  /* un marathon couru est la meilleure référence : temps officiel du palmarès (Nice était ignoré) */
  if(_nature(se)==='course'){const P=(typeof PALMARES!=='undefined'?PALMARES:[]).find(p=>p.date===se.date&&p.type==='marathon');
    const q=P?String(P.temps).split(':').map(Number):null;return q&&q.length===3?{sec:q[0]*3600+q[1]*60+q[2],w:4,label:'Marathon couru',sub:P.temps}:null;}
  const t=se.type,sub=(se.metriques||{}).Type||'',pace=_pace2s(r.allure_travail||r.allure);
  if(t==='Test / recalibrage'){
    const km=parseFloat(String(r.km).replace(',','.'))||10;let tot=null;
    if(r.temps&&/^\d{1,3}:\d{2}$/.test(String(r.temps).trim()))tot=_pace2s(r.temps);else if(pace)tot=pace*km;
    if(!tot)return null;return{sec:_riegel(km,tot),w:3,label:`Test ${km} km`,sub:r.allure||r.temps};
  }
  if(!pace)return null;
  if(t==='Spécifique marathon')return{sec:pace*1.015*42.195,w:2,label:'Allure marathon',sub:r.allure};
  if(t==='Seuil (puissance aérobie)'){const f=sub==='Seuil 60'?1.06:1.12;return{sec:pace*f*42.195,w:1.5,label:sub||'Seuil',sub:r.allure};}
  return null;
}
function marathonProjection(){
  const q=[];Object.values(SEANCES_BY_WEEK).flat().forEach(se=>{const e=marathonEquiv(se);if(e){e.date=se.date;q.push(e);}});
  q.sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
  let num=PROJ.base,den=1;const trend=[PROJ.base];
  q.forEach((e,i)=>{const w=e.w*(1+i*0.4);num+=e.sec*w;den+=w;trend.push(num/den);});
  return{sec:num/den,n:q.length,sources:q,trend:trend};
}
/* Projection unique : tout ce qui est "projeté" (colonne Performances, allures de course, marathon projeté)
   dérive de marathonProjection() — plus aucune valeur recopiée dans gen.py. */
function _fmtT(t){t=Math.round(t);if(t>=3600){var h=Math.floor(t/3600),m=Math.round((t%3600)/60);if(m===60){h++;m=0;}return h+'h'+String(m).padStart(2,'0');}return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}
function _paceKm(t,km){var p=Math.round(t/km);return Math.floor(p/60)+':'+String(p%60).padStart(2,'0')+'/km';}
function _projAt(P,km){return P.sec*Math.pow(km/42.195,1.07);}
function _syncProjection(){
  try{
    if(typeof marathonProjection!=='function'||typeof PROFIL==='undefined'||typeof PROJ==='undefined')return null;
    var P=marathonProjection(),mp=P.sec;
    var rows=[['5 km',5],['10 km',10],['Semi 21,1 km',21.0975],['30 km',30]].map(function(r){var t=_projAt(P,r[1]);return{d:r[0],temps:'~'+_fmtT(t),allure:'~'+_paceKm(t,r[1])};});
    rows.push({d:'Marathon projeté',temps:'~'+_s2hm(mp),allure:'~'+_paceKm(mp,42.195)});
    return {P:P,rows:rows};
  }catch(e){return null;}
}
function renderCrystalBall(){
  const P=marathonProjection();const goal=PROJ.goal,gmin=PROJ.gmin,gmax=PROJ.gmax;
  const clamp=v=>Math.max(0,Math.min(100,v));
  const pos=clamp((P.sec-gmin)/(gmax-gmin)*100);
  const goalPos=clamp((goal-gmin)/(gmax-gmin)*100);
  const ahead=goal-P.sec;
  const ahMin=Math.round(Math.abs(ahead)/60);
  const deltaTxt=ahead>=0?`<strong style="color:var(--ok-deux)">${ahMin} min d\u2019avance</strong> sur ton marathon de Nice (3h45:26)`
    :`<strong style="color:var(--warn)">+${ahMin} min</strong> de plus qu\u2019\u00e0 Nice (3h45:26)`;
  let clarte;
  if(P.n===0)clarte=`<div class="cb-clarte"><strong>Boule encore voilée.</strong> La projection part de ta forme actuelle (${PROJ.base_label}). Elle s'affinera à chaque séance qualité loguée — le <strong>test 10 km de la S31</strong> sera le premier gros recalibrage, puis chaque seuil et chaque séance d'allure marathon.</div>`;
  else clarte=`<div class="cb-clarte"><strong>${P.n} références intégrées.</strong> La projection s'affine à chaque séance de qualité et à chaque marathon couru.</div>`;
  const sources=P.n?`<div class="cb-src"><div class="cb-src-t">Ce qui nourrit la projection</div>${P.sources.map(s=>`<div class="cb-src-l"><span>${s.label}${s.sub?` · ${s.sub}`:''}</span><span class="cb-src-v">${_s2hm(s.sec)}</span></div>`).join('')}<div class="cb-src-l cb-src-base"><span>Forme de départ (référence)</span><span class="cb-src-v">${_s2hm(PROJ.base)}</span></div></div>`:'';
  const trend=P.trend.length>=2?`<div class="cb-trend"><div class="cb-src-t">Affinage de la projection séance après séance</div>${chartLine(P.trend.map(v=>v/60),{color:'#F4561D',h:120,fmtY:v=>_s2hm(v*60),baseline:goal/60,annotate:true})}</div>`:'';
  return `<div class="kpi cb">
    <div class="cb-head"><span class="cb-orb"></span><div><div class="kpi-t" style="margin:0">Projection marathon — boule de cristal</div><div class="kpi-r" style="margin:2px 0 0">Ce que tu vaudrais sur marathon aujourd\'hui. Repère : ton temps de Nice, 3h45:26.</div></div></div>
    <div class="cb-big"><div class="cb-time">${_s2hm(P.sec)}</div><div class="cb-delta">${deltaTxt}</div></div>
    <div class="cb-gauge">
      <div class="cb-bar"><div class="cb-fill" style="width:${pos}%"></div>
        <div class="cb-goal" style="left:${goalPos}%"><span>Nice</span></div>
        <div class="cb-needle" style="left:${pos}%"><span>${_s2hm(P.sec)}</span></div></div>
      <div class="cb-scale"><span>3h30</span><span>4h00</span></div>
    </div>
    ${clarte}${trend}${sources}
    <div class="cb-method">Méthode : mélange pondéré de ta forme de départ, de ton marathon couru (poids le plus fort) et de tes séances de qualité — test 10 km via Riegel (exp. 1,07), allure marathon ×1,015, seuil 30 ×1,12 / seuil 60 ×1,06, projetés sur 42,195 km. Les séances récentes pèsent davantage.</div>
  </div>`;
}
function renderDash(){const el=document.getElementById('dash-contenu');const _SP=_syncProjection(),_PJ=_SP&&_SP.P;
  const today=new Date();const _av=RACES.filter(r=>_joursAvant(r.date)>=0).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3),_pass=PALMARES.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3);
  const allSe=Object.values(SEANCES_BY_WEEK).flat();const total=allSe.length;
  const faites=allSe.filter(s=>s.realise&&(s.realise.statut==='fait'||s.realise.statut==='partiel')).length;
  const planKm=1947;
  const realKm=allSe.reduce((a,s)=>a+((s.realise&&s.realise.km)||0),0);
  const planPct=faites>0?Math.round(faites/total*100):0;

  // Graphe mensuel (barres SVG)
  function svgMonthly(key,col,fmtV){
    const vals=MONTHLY.map(m=>m[key]);const max=Math.max(...vals)||1;
    const W=700,h=110,padL=36,padB=28,bw=60,gap=14;
    const bars=MONTHLY.map((m,i)=>{const x=padL+i*(bw+gap);const bh=(m[key]/max)*(h-padB-10);const y=h-padB-bh;
      return `<rect x="${x}" y="${y.toFixed(1)}" width="${bw}" height="${bh.toFixed(1)}" rx="5" fill="${col}" opacity=".85"/>
        <text x="${(x+bw/2).toFixed(1)}" y="${(y-4).toFixed(1)}" font-size="9.5" font-weight="700" fill="#6B6B74" text-anchor="middle">${fmtV(m[key])}</text>
        <text x="${(x+bw/2).toFixed(1)}" y="${h-10}" font-size="9" fill="#6B6B74" text-anchor="middle">${m.m}</text>`;}).join('');
    return `<svg viewBox="0 0 ${W} ${h}" class="chart-svg">${bars}</svg>`;
  }

  // Donut polarisation
  const pol=[{label:'Très facile',val:POLAR.tres_facile,color:'#bbf7d0'},{label:'EF facile',val:POLAR.ef,color:'#16a34a'},{label:'Zone grise',val:POLAR.gris,color:'#CA8A04'},{label:'Qualité',val:POLAR.qualite,color:'#DC2626'}];
  const histKm=HIST.map(h=>h.km);const histRe=HIST.map(h=>h.re);const histLab=HIST.map(h=>semDate(h.sem));

  // Couleur ACWR
  const acwr=ACWR_DATA.acwr;const acwrCol=acwr>1.5?'#DC2626':acwr<0.8?'#F4561D':'#16a34a';
  const acwrLabel=acwr>1.5?'Attention — charge élevée':acwr<0.8?'Frais / allègement':'Charge maîtrisée';

  // Chaussures
  const maxShKm=Math.max(...GEAR.map(g=>g.km));
  const shoes=GEAR.slice().sort((a,b)=>b.km-a.km).map(g=>{
    const col=g.km>900?'#DC2626':g.km>700?'#CA8A04':'#16a34a';
    const al=g.km>900?`<div class="shoe-alert">${g.km} km — remplacement à envisager</div>`:'';
    return `<div><div class="shoe-row"><div class="shoe-name">${g.marque} ${g.modele}</div><div class="shoe-track"><div class="shoe-fill" style="width:${g.km/maxShKm*100}%;background:${col}"></div></div><div class="shoe-km">${g.km} km</div></div>${al}</div>`;}).join('');

  el.innerHTML=dashNav()+dgrpHead('cal','',"Aujourd'hui & calendrier")+`
  <!-- 0. Calendrier -->
  <div class="kpi cal-block">
    <div class="kpi-t">Calendrier d'entraînement</div>
    <div class="kpi-r">Clique un jour coloré pour ouvrir la séance. Vert : réalisé · Orange : prévu non réalisé · Gris : à venir.</div>
    <div id="cal-inner">${calHTML()}</div>
  </div>
  </div></section>`+dgrpHead('coach','','Analyse du coach')+`
  <!-- 3. Analyse du coach : zone grise + consignes + journal -->
  <div class="kpi">
    <div class="kpi-t">L'analyse du coach</div>
    <div class="kpi-r">Ta répartition d'intensité réelle ${POLAR.periode||'sur les 6 derniers mois'} — le diagnostic central de ta préparation.</div>
    <div class="donut-wrap">${svgDonut(pol)}<div class="donut-leg">${pol.map(p=>`<div><i style="background:${p.color}"></i>${p.label} — <strong>${p.val}%</strong></div>`).join('')}</div></div>
    <div class="rev-coach" style="margin-top:14px">
      <strong>Le verdict :</strong> ${POLAR.gris>=25?`${POLAR.gris}% de tes km en « zone grise » — ni assez lent pour récupérer, ni assez rapide pour progresser. C'est le problème n°1 à corriger.`:`${POLAR.gris}% de tes km en « zone grise » : tes footings sont bien faciles. Garde ce dosage.`}<br>${POLAR.methode?`<span style="font-size:var(--t-data);color:var(--texte-trois)">${POLAR.methode}</span>`:''}<br><br>
      <strong>Tes 3 règles pour la prépa :</strong><br>
      ① <strong>Footings faciles : ≥ 6:00/km</strong>, sans négocier. Si tu accélères sans le vouloir, c'est le réflexe zone grise.<br>
      ② <strong>Qualité = 2 séances/semaine max</strong>, distinctes et délibérées (seuil, AM, côtes).<br>
      ③ <strong>Facile vraiment facile, dur vraiment dur</strong> — la polarisation, c'est ça.
    </div>
    <div style="margin-top:14px"><div class="kpi-t" style="font-size:.88rem;margin-bottom:10px">Journal du coach</div>
    ${JOURNAL.map(j=>`<div class="jour-item"><div class="jour-h">${semNom(j.sem)} — ${j.theme}</div><div class="jour-x">${j.texte}</div></div>`).join('')}</div>
  </div>

  </div></section>`+dgrpHead('annee','','Année & trophées')+`
  <!-- 0b. Heatmap annuelle -->
  <div class="kpi">
    <div class="kpi-t">Ton année en un coup d'oeil</div>
    <div class="kpi-r" style="margin-bottom:12px">${hmStats()}</div>
    <div class="hm-scroll">${renderHeatmap()}</div>
    <div id="hm-cap" class="hm-cap">Touche une case pour le détail du jour.</div>
    <div class="hm-legend">Moins<i class="hm-cell h1"></i><i class="hm-cell h2"></i><i class="hm-cell h3"></i><i class="hm-cell h4"></i>Plus</div>
  </div>
  <!-- 0c. Trophees -->
  <div class="kpi">
    <div class="kpi-t">Tes trophées ${_anAff()}</div>
    ${renderTrophees()}
  </div>
  </div></section>`+dgrpHead('saison','','L\'année en chiffres')+`
  <!-- 1. 2026 en chiffres (depuis le 1er janvier) -->
  <div class="kpi">
    <div class="kpi-t">Ton année ${_anAff()} en chiffres</div>
    <div class="kpi-r">Depuis le 1er janvier ${_anAff()} · <strong>Run + Trail uniquement</strong>, aligné sur Strava (${SAISON_AN.sorties} activités). Randonnées, raquettes et vélo non comptés.${_anPrec()}</div>
    <div class="dash-stats" style="margin-bottom:18px">
      <div class="dstat" style="--accent:#F4561D"><div class="dstat-l">Sorties</div><div class="dstat-v">${SAISON_AN.sorties}</div><div class="dstat-s">en ${SAISON_AN.mois} mois</div></div>
      <div class="dstat" style="--accent:#16a34a"><div class="dstat-l">Kilométrage</div><div class="dstat-v">${SAISON_AN.km}</div><div class="dstat-s">km parcourus</div></div>
      <div class="dstat" style="--accent:#CA8A04"><div class="dstat-l">Dénivelé +</div><div class="dstat-v">${SAISON_AN.elev.toLocaleString()}</div><div class="dstat-s">mètres</div></div>
      <div class="dstat" style="--accent:#F4561D"><div class="dstat-l">Prépa plan</div><div class="dstat-v">${faites}/${total}</div><div class="dstat-s">séances réalisées</div></div>
    </div>
    <div class="kpi-t" style="font-size:.88rem;margin-bottom:8px">Volume mensuel (km)</div>
    ${svgMonthly('km','#F4561D',v=>Math.round(v))}
    <div style="margin-top:14px">
    <div class="kpi-t" style="font-size:.88rem;margin-bottom:8px">Dénivelé mensuel (m)</div>
    ${svgMonthly('elev','#CA8A04',v=>v>=1000?(v/1000).toFixed(1)+'k':v)}</div>
    <div style="margin-top:14px">
    <div class="kpi-t" style="font-size:.88rem;margin-bottom:8px">Sorties par mois</div>
    ${svgMonthly('sorties','#F4561D',v=>v)}</div>
  </div>

  </div></section>`+dgrpHead('charge','','Charge & physiologie')+`
<!-- 6. Zones FC + allures -->
  <div class="kpi">
    <div class="kpi-t">Zones FC & allures correspondantes</div>
    <div class="kpi-r">Calculées sur ta FC max réelle (192 bpm). Les allures sont indicatives <strong>à plat</strong> — la FC reste le juge en côte ou par forte chaleur.</div>
    <div class="zfc">${ZONES_FC.map(z=>`<div class="zfc-row"><span class="zfc-z" style="background:${z.col}">${z.z}</span><span class="zfc-n">${z.nom}</span><span class="zfc-b">${z.bpm} bpm</span><span class="zfc-p">${z.pct}</span><span class="zfc-a">${z.allure}</span></div>`).join('')}</div>
  </div>

  
  <!-- 4. Charge & fraîcheur -->
  <div class="kpi">
    <div class="kpi-t">Charge & fraîcheur</div>
    <div class="kpi-r">Ratio aigu/chronique calculé en <strong>fenêtres glissantes réelles</strong> (charge 7 jours vs moyenne sur 28 jours). Au-dessus de 1,5 : risque de blessure. En-dessous de 0,8 : allègement.</div>
    <div class="dash-stats">
      <div class="dstat" style="--accent:${acwrCol}"><div class="dstat-l">Charge 7 jours</div><div class="dstat-v">${ACWR_DATA.charge7j}</div><div class="dstat-s">RE (Relative Effort)</div></div>
      <div class="dstat" style="--accent:#6B6B74"><div class="dstat-l">Charge 28 jours / sem.</div><div class="dstat-v">${Math.round(ACWR_DATA.charge28j/4)}</div><div class="dstat-s">RE moyen / semaine</div></div>
      <div class="dstat" style="--accent:${acwrCol}"><div class="dstat-l">Ratio ACWR</div><div class="dstat-v" style="color:${acwrCol}">${acwr.toFixed(2)}</div><div class="dstat-s">${acwrLabel}</div></div>
    </div>
    <div class="rev-coach">${ACWR_DATA.interpretation}</div>
    <div style="margin-top:14px">${delta(histRe)} ${chartLine(histRe,{color:'#F4561D',labels:histLab,annotate:true,h:140})}</div>
  </div>

  <!-- 5. Volume hebdo -->
  <div class="kpi"><div class="kpi-t">Ton volume, semaine par semaine</div><div class="kpi-r">Toutes tes semaines Strava depuis janvier 2026.</div>${delta(histKm)} ${chartLine(histKm,{color:'#F4561D',labels:histLab,fmtY:v=>Math.round(v)+'km',annotate:true,h:150})}</div>

  </div></section>`+dgrpHead('perf','','Performances & objectifs')+renderCrystalBall()+`
  <!-- 7. Allures d'entraînement -->
  <div class="kpi"><div class="kpi-t">Tes allures d'entraînement</div><div class="kpi-r">Dont le <strong>seuil 30</strong> (proche 10 km) et le <strong>seuil 60</strong> (proche semi).</div><div class="allure-grid">${ALLURES.map(a=>`<div class="allure"><div class="allure-v">${a.val}</div><div class="allure-n">${a.nom}</div><div class="allure-s">${a.sub}</div></div>`).join('')}</div></div>

  <!-- 8. Allures de course + records -->
  <div class="kpi">
    <div class="kpi-t">Performances & projections</div>
    <div class="kpi-r">Meilleurs efforts Strava, y compris pendant l'entraînement ; le marathon est ton temps officiel. « Récent » : les 26 dernières semaines. « Projeté » vient de la projection marathon en direct.</div>
    <table style="width:100%;border-collapse:collapse;font-size:.84rem">
      <thead><tr style="color:var(--texte-trois);font-size:var(--t-data);font-weight:800;text-transform:uppercase;letter-spacing:.06em">
        <th style="text-align:left;padding:8px 6px;border-bottom:1px solid var(--gris-clair)">Distance</th>
        <th style="text-align:center;padding:8px 6px;border-bottom:1px solid var(--gris-clair)">Record</th>
        <th style="text-align:center;padding:8px 6px;border-bottom:1px solid var(--gris-clair)">Récent</th>
        <th style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--gris-clair)">Projeté</th>
      </tr></thead>
      <tbody>${RECORDS_PERF.map((r,i)=>`<tr style="border-bottom:1px solid var(--gris-clair)">
        <td style="padding:8px 6px;font-weight:800">${r.dist}</td>
        <td style="padding:8px 6px;text-align:center"><div style="font-weight:700">${r.temps_rec||'—'}</div><div style="font-size:var(--t-data);color:var(--texte-trois)">${r.record_sub}</div>${r.ref_course?`<div style="font-weight:700;margin-top:4px">${r.ref_course}</div><div style="font-size:var(--t-data);color:var(--texte-trois)">${r.ref_course_sub}</div>`:''}</td>
        <td style="padding:8px 6px;text-align:center"><div style="font-weight:700;color:var(--primary-deux)">${r.temps_act}</div><div style="font-size:var(--t-data);color:var(--texte-trois)">${r.actuel_sub}</div></td>
        <td style="padding:8px 6px;text-align:right">${(function(){const km=({'5 km':5,'10 km':10,'Semi 21,1':21.0975,'Marathon':42.195})[r.dist];if(!_PJ||!km)return '<div style="font-weight:700">'+r.actuel+'</div>';const t=_projAt(_PJ,km);return '<div style="font-weight:700">'+_fmtT(t)+'</div><div style="font-size:var(--t-data);color:var(--texte-trois)">'+_paceKm(t,km)+'</div>';})()}</td>
      </tr>`).join('')}</tbody>
    </table>
    <div style="margin-top:14px"><div class="kpi-t" style="font-size:.88rem;margin-bottom:8px">Allures de course estimées (Riegel)</div>
    <div class="course-grid">${((_SP&&_SP.rows)||ALLURES_COURSE).map(a=>`<div class="course-row"><span class="course-d">${a.d}</span><span class="course-t">${a.temps}</span><span class="course-a">${a.allure}</span></div>`).join('')}</div></div>
  </div>

  <!-- 9. Objectifs course -->
  <div class="kpi">
    <div class="kpi-t">Objectifs course</div>
    <div class="kpi-r">Tes prochaines courses, puis tes derniers résultats.</div>
    <div class="dash-stats">${_av.map(r=>`<div class="dstat" style="--accent:#F4561D"><div class="dstat-l">${_acEsc(_acCourtCourse(r))}</div><div class="dstat-v">J-${_joursAvant(r.date)}</div><div class="dstat-s">${_acEsc(_acCourseSous(r))}</div></div>`).join('')}</div>
    <div class="rec-grid" style="margin-top:12px">${_pass.map(p=>`<div class="rec"><div class="rec-v">${_acEsc(p.temps)}</div><div class="rec-l">${_acEsc(p.alias||p.nom)}</div><div class="rec-s">${_fmtFR(p.date)} ${p.date.slice(0,4)}</div></div>`).join('')}</div>
  </div>

  </div></section>`+dgrpHead('profil','','Profil & matériel')+`
<!-- 2. Profil de saison -->
  <div class="kpi"><div class="kpi-t">Le profil de ta saison</div><div class="kpi-r">Ta périodisation vue comme une ascension : le pic de 88 km avant Nice, la vallée USA, la SaintExpress, puis la saison 2027 jusqu'au Pilatrail. Touche un sommet pour ouvrir la semaine.</div>${svgMountain()}</div>

  
  <!-- 10. Chaussures -->
  <div class="kpi"><div class="kpi-t">Rotation chaussures</div><div class="kpi-r">Rotation conseillée : récup/easy → Clifton & Gel Pulse (rare), longues → Novablast, qualité → Magic Speed, trail → Cascadia. Chaque séance du plan porte sa paire conseillée.</div>${shoes}</div>

  </div></section>
  <p class="note-foot">Dashboard alimenté par ta vraie donnée Strava · Mis à jour à chaque séance logée</p>`;
  dashApplyState();
}

/* ===== MODALE ===== */
/* Verrou du scroll de la page sous la modale. Le seul body.style.overflow='hidden'
   ne suffisait pas : c'est l'element <html> qui gere le defilement, donc la page
   continuait de scroller et emportait le bouton fermer hors de l'ecran, meme avec
   le sticky corrige. On memorise la position pour la restituer a la fermeture. */
let _scrollLockY=0;
/* Handle du vidage differe declenche par fermer(). Conserve pour pouvoir
   l'annuler si une nouvelle vue s'ouvre avant l'echeance : sans cela, le
   setTimeout de la fermeture precedente vidait la vue suivante (ecran blanc
   des que l'utilisateur rouvrait une fiche en moins de 300 ms). */
let _viderTimer=null;
const overlay=document.getElementById('overlay'),boite=document.getElementById('boite'),topbar=document.getElementById('topbar'),contenu=document.getElementById('contenu');
let segActif=null;
function ouvrir(){if(_viderTimer){clearTimeout(_viderTimer);_viderTimer=null;}var _dejaOuv=overlay.classList.contains('ouverte');_ovDialogue(true,_dejaOuv);overlay.classList.add('ouverte');if(!_dejaOuv)_scrollLockY=window.scrollY||document.documentElement.scrollTop||0;document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';document.body.style.position='fixed';document.body.style.top=(-_scrollLockY)+'px';document.body.style.left='0';document.body.style.right='0';overlay.scrollTop=0;boite.scrollTop=0;}
function fermer(){_ovDialogue(false);if(typeof closeCkHelp==='function')closeCkHelp();if(typeof _bbHold==='function')_bbHold(600);if(typeof ttsStop==='function')ttsStop();overlay.classList.remove('ouverte');document.documentElement.style.overflow='';document.body.style.overflow='';document.body.style.position='';document.body.style.top='';document.body.style.left='';document.body.style.right='';window.scrollTo(0,_scrollLockY||0);if(_viderTimer)clearTimeout(_viderTimer);_viderTimer=setTimeout(()=>{contenu.innerHTML='';topbar.innerHTML='';_viderTimer=null;},300);}
overlay.addEventListener('click',e=>{if(e.target===overlay)fermerAnime()});
var _ovRetour=null;
function _ovDialogue(on,deja){try{
  var m=document.getElementById('main'),b=document.getElementById('botbar');
  overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
  if(on){if(!deja)_ovRetour=document.activeElement;if(m)m.inert=true;if(b)b.inert=true;
    setTimeout(function(){var f=document.querySelector('#topbar button');if(f&&overlay.classList.contains('ouverte'))f.focus({preventScroll:true});},0);}
  else{if(m)m.inert=false;if(b)b.inert=false;var r=_ovRetour;_ovRetour=null;if(r&&r.isConnected&&typeof r.focus==='function')r.focus({preventScroll:true});}
}catch(e){}}
(function(){const to=document.getElementById('theoOverlay');if(to)to.addEventListener('click',e=>{if(e.target===to)closeTheory();});})();
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;
  // Ferme l'overlay actuellement ouvert (priorité au plus au-dessus)
  var wr=document.getElementById('wrapped-ov');
  if(wr){_wrappedClose();return;}
  var rp=document.getElementById('replay-ov');
  if(rp){_replayClose();return;}
  var rwo=document.getElementById('rwoverlay');
  if(rwo&&rwo.classList.contains('on')){if(typeof rwClose==='function')rwClose();return;}
  var help=document.getElementById('ck-help-ov');
  if(help&&help.classList.contains('open')){if(typeof closeCkHelp==='function')closeCkHelp();return;}
  var ver=document.getElementById('version-ov');
  if(ver&&ver.classList.contains('open')){if(typeof closeVersionPanel==='function')closeVersionPanel();return;}
  if(typeof fermerAnime==='function')fermerAnime();else if(typeof fermer==='function')fermer();
});
const btnFermer='<button class="btn-close-round" onclick="fermerAnime()" aria-label="Fermer la fiche">✕</button>';


function s24Chart(splits){const n=splits.length,W=720,h=190,padL=8,padR=8,padT=26,padB=30;
  const paces=splits.map(s=>s[0]),hrs=splits.map(s=>s[1]);
  const spd=paces.map(p=>1000/p);const sMin=Math.min(...spd)*0.94,sMax=Math.max(...spd)*1.03;
  const hMin=Math.min(...hrs)-6,hMax=Math.max(...hrs)+8;
  const bw=(W-padL-padR)/n;
  const bars=splits.map((s,i)=>{const sp=1000/s[0];const bh=(sp-sMin)/(sMax-sMin)*(h-padT-padB);const x=padL+i*bw,y=h-padB-bh;
    const pm=Math.floor(s[0]/60),ps=Math.round(s[0]%60);
    return `<rect x="${(x+2).toFixed(1)}" y="${y.toFixed(1)}" width="${(bw-4).toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="#F4561D" opacity=".55"/>
      <text x="${(x+bw/2).toFixed(1)}" y="${(h-padB+11).toFixed(1)}" font-size="7.6" fill="#6B6B74" text-anchor="middle">${pm}:${String(ps).padStart(2,'0')}</text>
      <text x="${(x+bw/2).toFixed(1)}" y="${(h-padB+21).toFixed(1)}" font-size="6.8" fill="#D4D4D8" text-anchor="middle">km${i+1}</text>`;}).join('');
  const HY=v=>padT+(h-padT-padB)*(1-(v-hMin)/(hMax-hMin));
  const line='M '+hrs.map((v,i)=>`${(padL+i*bw+bw/2).toFixed(1)} ${HY(v).toFixed(1)}`).join(' L ');
  const hrlab=hrs.map((v,i)=>{if(i===0||i===n-1||v===Math.max(...hrs))return `<text x="${(padL+i*bw+bw/2).toFixed(1)}" y="${(HY(v)-6).toFixed(1)}" font-size="8" font-weight="700" fill="#DC2626" text-anchor="middle">${v}</text>`;return '';}).join('');
  return `<svg viewBox="0 0 ${W} ${h}" class="chart-svg">${bars}<path d="${line}" fill="none" stroke="#DC2626" stroke-width="2" stroke-linejoin="round"/>${hrlab}
    <text x="${padL}" y="11" font-size="8.5" fill="#C2410C" font-weight="700">▮ Allure /km</text><text x="${padL+74}" y="11" font-size="8.5" fill="#DC2626" font-weight="700">— FC moyenne /km</text></svg>`;
}

/* ===== REWIND hebdo ===== */
let rwIdx=0,rwCur=null;
function rwRender(){const r=rwCur;if(!r)return;const s=r.slides[rwIdx];
  /* lot 5 : Rewind de semaine sur fond blanc, comme le Rewind de séance (le fond de chaque image est ignoré) */
  const prog=r.slides.map((_,i)=>`<div class="rw-seg ${i<=rwIdx?'done':''}"></div>`).join('');
  const card=document.getElementById('rwcard');card.style.background='';
  card.innerHTML=`<div class="rw-prog" aria-hidden="true">${prog}</div><button class="rw-close" aria-label="Fermer le Rewind" onclick="event.stopPropagation();rwClose()">✕</button>
    <div class="rw-kicker">${_sansEmoji(s.kicker)}</div><div class="rw-big">${_sansEmoji(s.big)}</div><div class="rw-txt">${s.txt}</div>
    <div class="rw-hint">Touche pour continuer · ${rwIdx+1}/${r.slides.length}</div>`;}
function rwOpen(id){rwCur=REWINDS.find(x=>x.id===id);if(!rwCur||!rwCur.slides)return;rwIdx=0;document.getElementById('rwoverlay').classList.add('on');document.body.style.overflow='hidden';rwRender();
  try{localStorage.setItem('rw_seen',id);}catch(e){}}
function rwNext(){if(!rwCur)return;if(rwIdx<rwCur.slides.length-1){rwIdx++;rwRender();}else rwClose();}
function rwClose(){const o=document.getElementById('rwoverlay');if(o)o.classList.remove('on');document.body.style.overflow='';rwCur=null;}
function rwAuto(){const last=REWINDS[REWINDS.length-1];if(!last)return;const d=new Date();if(d.getDay()!==1)return;/* 1 = lundi */const wk=semPlan(d)+'-plan';try{if(localStorage.getItem('rw_mon')===wk)return;localStorage.setItem('rw_mon',wk);}catch(e){}setTimeout(()=>rwOpen(last.id),900);}

function dosProfilSVG(D,ac){
  const pts=D.profil_pts; if(!pts||!pts.length)return '';
  const n=pts.length,dist=D.profil_dist||24.06;
  const W=620,H=196,padL=64,padR=10,padT=34,padB=32;
  const plotW=W-padL-padR,plotH=H-padT-padB;
  const mn=Math.min(...pts),mx=Math.max(...pts);
  const lo=Math.max(0,Math.floor((mn-15)/100)*100),hi=Math.ceil((mx+15)/100)*100;
  const X=i=>padL+i/(n-1)*plotW, Y=v=>padT+plotH-(v-lo)/(hi-lo)*plotH;
  let d=`M ${X(0).toFixed(1)} ${Y(pts[0]).toFixed(1)}`;
  for(let i=1;i<n;i++)d+=` L ${X(i).toFixed(1)} ${Y(pts[i]).toFixed(1)}`;
  const area=d+` L ${X(n-1).toFixed(1)} ${(padT+plotH).toFixed(1)} L ${X(0).toFixed(1)} ${(padT+plotH).toFixed(1)} Z`;
  const yl=[lo,hi].map(v=>`<line x1="${padL}" y1="${Y(v).toFixed(1)}" x2="${W-padR}" y2="${Y(v).toFixed(1)}" class="dp-grid"/><text x="${padL-8}" y="${(Y(v)-5).toFixed(1)}" class="dp-ax" text-anchor="end">${v}</text>`).join('');
  const pasKm=dist>30?10:8,kms=[];for(let k=0;k<=dist+0.01;k+=pasKm)kms.push(k);
  const xl=kms.map(km=>{const xx=padL+Math.min(km,dist)/dist*plotW;return `<text x="${xx.toFixed(1)}" y="${H-6}" class="dp-ax" text-anchor="${xx>W-padR-30?'end':'middle'}">${km}</text>`;}).join('');
  let mi=0;for(let i=0;i<n;i++)if(pts[i]>pts[mi])mi=i;
  const sx=X(mi),sy=Y(pts[mi]);
  const sum=`<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="3.4" fill="${ac}"/><text x="${sx.toFixed(1)}" y="${(sy-10).toFixed(1)}" class="dp-mk" text-anchor="middle">${pts[mi]} m</text>`;
  return `<svg class="dos-prof" viewBox="0 0 ${W} ${H}" role="img" aria-label="Profil réel du parcours"><style>.dp-ax{font:600 24px system-ui;fill:#6B6B74}.dp-grid{stroke:#E7E7EA;stroke-width:1}.dp-mk{font:700 24px system-ui;fill:${ac}}</style>${yl}<path class="dp-area" d="${area}" fill="${ac}" opacity="0.13"/><path class="dp-line" pathLength="1" d="${d}" fill="none" stroke="${ac}" stroke-width="2.4" stroke-linejoin="round"/>${sum}${xl}</svg><div class="dos-prof-cap">Profil réel (trace GPX officielle) · altitude (m) en ordonnée, distance (km) en abscisse · point le plus haut ${pts[mi]} m vers le km ${Math.round(mi/(n-1)*dist)}</div>`;
}
/* ===== Checklist J-7 par course ===== */
const CK_SECS={deraille:[
  {id:'equip',ico:'',title:'Équipement',items:[
    {id:'dossard',label:'Dossard récupéré',note:'À retirer sur place le matin dès 7h30'},
    {id:'gilet',label:'Gilet HDV5 préparé',note:'Flasques 2×500ml · sifflet · couverture de survie obligatoire'},
    {id:'cascadia',label:'Cascadia 19 vérifiées',note:'Lacets · semelles · pas de nouveauté le jour J'},
    {id:'tenue',label:'Tenue de course posée',note:'Short · t-shirt technique · casquette · crème solaire'},
    {id:'garmin',label:'Garmin chargé + contact urgence',note:'Fenix 6 Pro · ceinture cardiaque Decathlon chargée'}
  ]},
  {id:'nutrition',ico:'',title:'Nutrition & hydratation',items:[
    {id:'ta_tube',label:'TA Electrolytes — tube complet',note:'Min. 6 cpr · 2 départ + 1 ravito km 8 + 1 après'},
    {id:'gels_apto',label:'2 gels non-caféinés Aptonia',note:'Km 0 dans gilet + km 8 ravito ou gilet'},
    {id:'cherry',label:'1 Nduranz Cherry 65mg',note:'Km 13-14 — pic d\'effort montée finale'},
    {id:'amarena',label:'1 Nduranz Coffee Amarena 130mg',note:'Km 20-21 — relance pour la descente finale'},
    {id:'ptidej',label:'Petit-déjeuner J-0 planifié',note:'Pâtes la veille · toast + œuf le matin · 1 cpr TA 1h avant'}
  ]},
  {id:'logistique',ico:'',title:'Logistique',items:[
    {id:'transport',label:'Transport organisé',note:'Lac des Sapins — Valsonne 69170 · ~1h de Lyon'},
    {id:'horaire',label:'Heure de départ vague connue',note:'Consulter site officiel · départ prévu ~9h'},
    {id:'ravitos',label:'Ravitos repérés',note:'2 ravitos sur le parcours · km ~8 et ~15'},
    {id:'dropbag',label:'Sac de récupération préparé',note:'Vêtements chauds · chaussures · snack post-course'}
  ]},
  {id:'technique',ico:'',title:'Stratégie de course',items:[
    {id:'plan_relu',label:'Plan d\'exécution relu',note:'4 étapes · montée progressive · pas de départ trop vite'},
    {id:'allures',label:'Allures cibles mémorisées',note:'~9:30/km montée · flotter en descente · FC max 165'},
    {id:'electro',label:'Protocole électrolytes mémorisé',note:'2 cpr départ + 1 cpr ravito km 8 · toujours avec eau'},
    {id:'cafeine',label:'Protocole caféine mémorisé',note:'Cherry km 13 · Amarena km 20 · pas avant'}
  ]},
  {id:'recup',ico:'',title:'Récupération J+0',items:[
    {id:'ta_apres',label:'1 cpr TA immédiatement à l\'arrivée',note:'Dans la poche short · ne pas oublier même euphorique'},
    {id:'vetements',label:'Vêtements chauds accessibles',note:'Le corps refroidit vite après l\'arrivée en altitude'}
  ]}
],nice:[
  {id:'equip',ico:'',title:'Équipement',items:[
    {id:'dossard',label:'Dossard / billet TER récupéré',note:'Le dossard vaut billet de train Nice · vérifier horaire'},
    {id:'novablast',label:'Novablast 5 V (vertes) prêtes',note:'Chaussures de course fraîches · vérifier lacets et semelles'},
    {id:'tenue',label:'Tenue marathon posée',note:'Short · t-shirt · manchons si froid matinal · casquette'},
    {id:'garmin',label:'Garmin + ceinture chargés',note:'Profil marathon configuré · contact urgence · playlist'},
    {id:'gels_kit',label:'Kit nutrition du matin préparé',note:'TA + gels dans poche accessible dès le départ'}
  ]},
  {id:'nutrition',ico:'',title:'Nutrition J-0',items:[
    {id:'ta_réveil',label:'2 cpr TA au réveil (5h)',note:'Avec grand verre d\'eau · avant le petit-déjeuner'},
    {id:'ptidej',label:'Petit-déjeuner 3h avant départ',note:'Toast + banane + café · rien de nouveau · connu et testé'},
    {id:'gel0',label:'1 gel Aptonia 15min avant le départ',note:'Dans les starting blocks · déclenche les réserves'},
    {id:'gels',label:'Gels Aptonia km 8 · 16 · 24 prêts',note:'Poche droite accessible · 1 gel toutes les 8 bornes'},
    {id:'cherry',label:'Nduranz Cherry km 32',note:'Anti-mur · NE PAS OUBLIER · 65mg caféine'},
    {id:'amarena',label:'Nduranz Coffee Amarena km 38',note:'Relance finale · 130mg caféine · tout lâcher ensuite'}
  ]},
  {id:'logistique',ico:'',title:'Logistique',items:[
    {id:'ter',label:'Billet TER Nice confirmé',note:'Dossard = billet · horaire aller + retour validé'},
    {id:'hébergement',label:'Hébergement J-1 confirmé',note:'Arriver la veille · pâtes le soir · calme garanti'},
    {id:'expo',label:'Retrait dossard planifié',note:'Horaires expo à vérifier · dossard physique si nécessaire'},
    {id:'vague',label:'Numéro de vague connu',note:'Vague 3h30-3h59 · arriver 45min avant le départ'}
  ]},
  {id:'stratégie',ico:'',title:'Stratégie de course',items:[
    {id:'allure',label:'5:20/km mémorisé = objectif 3h45',note:'Ne pas partir à 5:10 · les 5 premiers km sont toujours trop rapides'},
    {id:'antibes',label:'Segment Antibes km 25-28 anticipé',note:'+35m D+ · ralentir à 5:30 · FC < 162 · ne pas paniquer'},
    {id:'mur',label:'Plan anti-mur km 30-35 validé',note:'Cherry km 32 · penser technique · rester régulier'},
    {id:'finish',label:'Relance km 38-42 mentalisée',note:'Amarena km 38 · si bien géré → donner le reste'}
  ]},
  {id:'recup',ico:'',title:'Récupération',items:[
    {id:'ta_arrivée',label:'1 cpr TA à l\'arrivée',note:'Dans la poche · avant même la médaille'},
    {id:'vêtements',label:'Vêtements chauds dans sac remis',note:'Le corps chute vite après l\'effort · couche chaude immédiate'}
  ]}
],saintexpress:[
  {id:'equip',ico:'',title:'Équipement nuit',items:[
    {id:'dossard',label:'Dossard récupéré',note:'Retrait sur site Sainte-Catherine · vérifier horaire'},
    {id:'frontale1',label:'Frontale principale chargée',note:'Obligatoire · ≥ 200 lumens · batterie 100%'},
    {id:'frontale2',label:'Frontale de secours',note:'Obligatoire · vérification batterie indépendante'},
    {id:'gilet',label:'Gilet trail nuit complet',note:'Flasques · sifflet · couverture survie · trousse secours'},
    {id:'cascadia',label:'Cascadia 19 (trail technique)',note:'Km 0-27 inconnu · trail technique nocturne'},
    {id:'tenue_nuit',label:'Tenue nuit (0-5°C au départ)',note:'Départ 23h à 757m · manches longues + coupe-vent + gants'}
  ]},
  {id:'nutrition',ico:'',title:'Nutrition (5h30–7h)',items:[
    {id:'ta_gilet',label:'TA Electrolytes dans le gilet',note:'6+ cpr · TA partenaire officiel → aussi aux ravitos'},
    {id:'gels_nuit',label:'2-3 gels Aptonia',note:'Non-caféinés · km ~5 et km ~15'},
    {id:'cherry',label:'Nduranz Cherry km ~27 (Soucieu)',note:'~1h30 du matin · début terrain connu · 65mg caféine'},
    {id:'amarena',label:'Nduranz Coffee Amarena km ~38',note:'Avant les aqueducs · dernier effort technique · 130mg'}
  ]},
  {id:'logistique',ico:'',title:'Logistique nuit',items:[
    {id:'transport',label:'Transport Sainte-Catherine organisé',note:'757m · ~1h de Lyon · partir à 22h max'},
    {id:'retour',label:'Retour Lyon planifié',note:'Arrivée ~5h-6h matin · transport ou attente organisée'},
    {id:'contact',label:'Contact urgence informé',note:'Sainte-Catherine → Lyon · heure estimée d\'arrivée communiquée'}
  ]},
  {id:'stratégie',ico:'',title:'Stratégie de course',items:[
    {id:'terrain_inconnu',label:'Km 0-27 : terrain INCONNU · très prudent',note:'FC < 160 · marcher les montées dures · ne pas s\'emballer'},
    {id:'terrain_connu',label:'Km 27-45 : terrain CONNU (relay 2022)',note:'Référence : 6:28/km · tu connais ce segment de nuit'},
    {id:'lumière',label:'Gestion lumière planifiée',note:'Frontale sur la tête 100% du parcours · vérifier à mi-course'},
    {id:'ravitos_ta',label:'Ravitos TA repérés',note:'TA partenaire officiel → électrolytes disponibles sur tout le parcours'}
  ]},
  {id:'recup',ico:'',title:'Récupération J+0',items:[
    {id:'ta_arrivée',label:'1 cpr TA immédiatement à l\'arrivée',note:'Arrivée ~5h-6h · corps épuisé · électrolytes en priorité'},
    {id:'vêtements_chauds',label:'Vêtements très chauds à l\'arrivée',note:'Nuit froide · le corps refroidit instantanément à l\'arrêt'},
    {id:'récup_j1',label:'J+1 : journée de repos complet',note:'Aucune reprise avant J+3 · protéines + sommeil'}
  ]}
]};
function _ckLoad(r){try{return JSON.parse(localStorage.getItem('ck_'+r)||'{}')}catch(e){return{};}}
function _ckSave(r,s){localStorage.setItem('ck_'+r,JSON.stringify(s));}
function ckToggle(race,id){const s=_ckLoad(race);s[id]=!s[id];_ckSave(race,s);_ckRender(race);}
function ckToggleSec(race,id){const s=_ckLoad(race);s['_o_'+id]=s['_o_'+id]===false?true:false;_ckSave(race,s);_ckRender(race);}
function ckReset(race){if(confirm('Réinitialiser la checklist ?')){_ckSave(race,{});_ckRender(race);}}
function _ckRender(race){
  const secs=CK_SECS[race];if(!secs)return;
  const st=_ckLoad(race);
  const total=secs.reduce((a,s)=>a+s.items.length,0);
  const done=secs.reduce((a,s)=>a+s.items.filter(it=>st[it.id]).length,0);
  const pb=document.getElementById('ck-pb');if(pb)pb.style.width=(done/total*100)+'%';
  const pc=document.getElementById('ck-pc');if(pc)pc.textContent=done+'/'+total;
  const ps=document.getElementById('ck-ps');if(ps)ps.textContent=done===total?'Tout est prêt ✓':(total-done)+' item'+(total-done>1?'s':'')+' restant'+(total-done>1?'s':'');
  const ad=document.getElementById('ck-ad');if(ad)ad.style.display=done===total?'block':'none';
  const el=document.getElementById('ck-secs');if(!el)return;
  el.innerHTML=secs.map(sec=>{
    const sd=sec.items.filter(it=>st[it.id]).length,all=sd===sec.items.length,open=st['_o_'+sec.id]!==false;
    return`<div class="ck-sc"><div class="ck-sh" onclick="ckToggleSec('${race}','${sec.id}')">
      <span class="ck-st">${_sansEmoji(sec.title)}</span>
      <span class="ck-sb ${all?'ck-sbd':''}">${sd}/${sec.items.length}</span>
      <span class="ck-sa ${open?'ck-sao':''}">›</span></div>
    ${open?`<div class="ck-is">${sec.items.map(it=>`<div class="ck-item" onclick="ckToggle('${race}','${it.id}')">
      <div class="ck-chk ${st[it.id]?'ck-on':''}">${st[it.id]?'✓':''}</div>
      <div class="ck-itx"><div class="ck-il ${st[it.id]?'ck-ild':''}">${_sansEmoji(it.label)}</div>
      ${it.note?`<div class="ck-in">${it.note}</div>`:''}</div></div>`).join('')}</div>`:''}
    </div>`;
  }).join('');
}
function renderChecklistHTML(race){
  if(!CK_SECS[race])return'';
  const total=CK_SECS[race].reduce((a,s)=>a+s.items.length,0);
  return`<h3 class="ac-h2">Checklist J-7</h3>
    <div class="ck-prog"><div class="ck-ph"><span class="ck-ptit">Préparation course</span><span class="ck-pc" id="ck-pc">0/${total}</span></div>
      <div class="ck-pbw"><div class="ck-pb" id="ck-pb" style="width:0%"></div></div>
      <div class="ck-ps" id="ck-ps">${total} items à valider</div></div>
    <div class="ck-done" id="ck-ad" style="display:none"><strong>Tout est prêt.</strong> Bonne course.</div>
    <div id="ck-secs"></div>
    <button class="ck-rst" onclick="ckReset('${race}')">↺ Réinitialiser</button>`;
}

function ouvrirDossier(id){
  /* lot 5 : dossier de course en sections blanches, un seul accent (orange), aucun emoji */
  const D=(typeof DOSSIERS!=='undefined')?DOSSIERS[id]:null; if(!D)return;
  const ac='#F4561D',cap=x=>{x=String(x||'');return x.charAt(0).toUpperCase()+x.slice(1);};
  const stats=D.stats.map(s=>`<div class="fs-st"><p class="ac-lb">${_acEsc(cap(_sansEmoji(s[1])))}</p><p class="ac-n">${_sansEmoji(s[0])}</p></div>`).join('');
  const segs=D.segments.map(s=>`<div class="dos-seg"><div class="dos-seg-h"><span class="dos-seg-t">${_sansEmoji(s.t)}</span><span class="dos-seg-km">${_sansEmoji(s.km)}</span></div><div class="dos-seg-f">${s.faire}</div></div>`).join('');
  const plan=D.plan.map(p=>`<div class="dos-plan"><div class="dos-plan-h"><span class="dos-plan-n">${p.n}</span><span class="dos-plan-titre">${_sansEmoji(p.titre)}</span><span class="dos-plan-tag">${_sansEmoji(p.tag)}</span></div><div class="dos-plan-txt">${p.txt}</div><div class="dos-plan-fuel"><span class="ac-lb">Carburant</span>${p.fuel}</div></div>`).join('');
  const nut=D.nutrition.items.map(i=>`<div class="dos-nut"><div class="dos-nut-n">${_sansEmoji(i[0])}</div><div class="dos-nut-d">${i[1]}</div><div class="dos-nut-r">${i[2]}</div></div>`).join('');
  const zones=D.zones.map(z=>`<div class="dos-zone"><span class="dos-zone-n">${_sansEmoji(z[0])}</span><span class="dos-zone-fc">${z[1]}</span><span class="dos-zone-o">${z[2]}</span></div>`).join('');
  const prat=D.pratique.map(p=>`<div class="dos-prat"><div class="dos-prat-l">${_sansEmoji(p[0])}</div><div class="dos-prat-v">${p[1]}</div></div>`).join('');
  const err=D.erreurs.map(e=>`<li>${e}</li>`).join('');
  contenu.innerHTML=`<div class="fs dos" style="--ac:${ac}">
     <header class="fs-sec fs-tete"><p class="ac-lb fs-quand">Dossier de course</p><h2 class="fs-titre">${D.nom}</h2><p class="fs-sous">${D.soustitre}</p><p class="dos-meta">${D.date} · ${D.format}<br>${D.depart}</p></header>
     <section class="fs-sec fs-chif" aria-label="La course en chiffres"><div class="fs-grille dos-stats">${stats}</div><div class="dos-intro">${D.intro}</div><div class="dos-phrase">${D.phrase}</div></section>
     <section class="fs-sec" aria-labelledby="dos-pr"><h3 class="ac-h2" id="dos-pr">Le profil</h3>${dosProfilSVG(D,ac)}${D.carto?`<button type="button" class="ac-btn ac-btn-2 dos-carte" onclick="CP.ouvrir('${id}',this)">${_acIco('carte',20)}<span class="dos-carte-t"><span>Explorer le parcours</span><span class="dos-carte-s">${D.carto.trace?'Carte 3D, pentes, type de sol, heures de passage':'Profil, pentes, ravitos, heures de passage'}</span></span></button>`:''}<p class="dos-p">${D.profil}</p></section>
     <section class="fs-sec" aria-labelledby="dos-de"><h3 class="ac-h2" id="dos-de">Le déroulé</h3>${segs}</section>
     <section class="fs-sec" aria-labelledby="dos-pl"><h3 class="ac-h2" id="dos-pl">Plan d’exécution</h3>${plan}</section>
     <section class="fs-sec" aria-labelledby="dos-nu"><h3 class="ac-h2" id="dos-nu">Nutrition</h3>
       ${D.nutrition.avant?`<div class="dos-bloc dos-av"><p class="fs-kick">Avant la course</p><p class="fs-para">${D.nutrition.avant}</p></div>`:''}
       <p class="dos-p">${D.nutrition.intro}</p>${nut}<p class="dos-note">${D.nutrition.note}</p><div class="dos-hydra"><p class="fs-kick">Hydratation</p><p class="fs-para">${D.hydra}</p></div>
       ${D.nutrition.apres?`<div class="dos-bloc dos-ap"><p class="fs-kick">Après la course</p><p class="fs-para">${D.nutrition.apres}</p></div>`:''}</section>
     <section class="fs-sec" aria-labelledby="dos-zo"><h3 class="ac-h2" id="dos-zo">Zones d’effort (FC)</h3>${zones}</section>
     <section class="fs-sec" aria-labelledby="dos-te"><h3 class="ac-h2" id="dos-te">Terrain et infos pratiques</h3><p class="dos-p">${D.terrain}</p>${prat}</section>
     <section class="fs-sec" aria-labelledby="dos-er"><h3 class="ac-h2" id="dos-er">Les erreurs à ne pas faire</h3><ul class="dos-err">${err}</ul><p class="dos-sources">${D.sources}</p></section>
     ${CK_SECS[id]?`<section class="fs-sec">${renderChecklistHTML(id)}</section>`:''}
   </div>`;
  topbar.innerHTML=`<span></span>${btnFermer}`;
  ouvrir();
  if(CK_SECS[id])_ckRender(id);
}
function ouvrirSeanceS24(idx){const r=S24R.runs[idx];if(!r)return;segActif=null;
  topbar.innerHTML=`<button class="btn-nav" onclick="ouvrirSemaine(24)">‹ Retour semaine 24</button>${btnFermer}`;
  const M=r.metriques||{},g=(window.GEAR||[]).filter(x=>(x.marque+' '+x.modele)===r.chaussure)[0];
  contenu.innerHTML=`<div class="fs"><header class="fs-sec fs-tete"><p class="ac-lb fs-quand">${r.date} juin 2026 · semaine 24</p><h2 class="fs-titre">${r.titre}</h2>`
    +`<div class="fs-puces"><span class="ac-puce ok">${_acIco('check',13)}Faite</span><span class="ac-puce ne">${r.tag}</span></div></header>`
    +`<section class="fs-sec fs-chif" aria-label="La séance en chiffres"><div class="fs-grille fs-grille-p">${Object.keys(M).slice(0,6).map(k=>_fsValeur(k,M[k])).join('')}</div>`
    +(r.chaussure?`<div class="fs-shoe">${_acIco('chaussure',26)}<p>${r.chaussure}</p>${g&&g.km!=null?`<p class="ac-n">${_acNb(g.km)}<span class="ac-u">km</span></p>`:''}</div>`:'')+prCelebration(r)+`</section>`
    +`<section class="fs-sec" aria-labelledby="s24-km"><h3 class="ac-h2" id="s24-km">Kilomètre par kilomètre</h3><div class="fs-s24">${s24Chart(r.splits)}</div></section>`
    +`<section class="fs-sec" aria-labelledby="s24-lec"><h3 class="ac-h2" id="s24-lec">Lecture de la séance</h3><p class="fs-para">${r.lecture}</p></section>`
    +`<section class="fs-sec" aria-labelledby="s24-rev"><div class="fs-coach-t"><span class="fs-coach-ico" aria-hidden="true">${_acIco('coach',18)}</span><h3 class="ac-h2" id="s24-rev">L’analyse du coach</h3></div><div class="rev-coach fs-revue-seule">${r.revue}</div></section></div>`;
  ouvrir();boite.scrollTop=0;
}

const S25_CAP=`<strong>Reprise &amp; déblocage.</strong> Le chantier de la semaine, c'est <strong>corriger la zone grise</strong> : footings vraiment faciles (≥ 6:00/km, FC ≤ 144), lignes droites relâchées pour réveiller la foulée, et on relance la structure tout en douceur. Tu arrives <strong>en avance sur la récupération</strong> — dos et jambes OK, aucune douleur — les conditions sont idéales pour repartir proprement. Objectif : 52 km sur 5 séances, zéro précipitation. C'est le socle du bloc de développement qui démarre juste après.`;
function ouvrirSemaine(num){const s=SEMAINES.find(x=>x.num===num);const ph=PHASES.find(p=>p.id===s.phase);segActif=null;
  if(num===24){topbar.innerHTML=`<span></span>${btnFermer}`;
    const runs=S24R.runs.map((r,i)=>`<div class="seance-carte sc-fait" onclick="ouvrirSeanceS24(${i})"><div class="sc-jour" aria-hidden="true"><span class="ac-lb">${String(r.date).split(' ')[0].toLowerCase()}</span><span class="ac-n">${String(r.date).split(' ')[1]||''}</span></div><div class="seance-info"><div class="seance-nom">${r.titre}</div><div class="seance-desc">${r.desc}</div><div class="seance-tags"><span class="st-chip st-fait">Fait ✓</span><span class="seance-tag">${r.tag}</span><span class="cat-badge cat-classique">Classique</span></div></div><div class="seance-fleche-wrap"><div class="seance-fleche sc-check" aria-hidden="true">${_acIco('check',18)}</div></div></div>`).join('');
    contenu.innerHTML=`<div class="fs fsw"><header class="fs-sec fs-tete"><p class="ac-lb fs-quand">${ph.nom}</p><h2 class="fs-titre">Semaine ${semLib(s.num)} · ${s.theme}</h2><p class="fs-sous">Semaine terminée · récupération post-Circaète</p></header>
      <section class="fs-sec fs-chif" aria-label="La semaine en chiffres"><div class="fs-grille"><div class="fs-st"><p class="ac-lb">Sorties</p><p class="ac-n">${S24R.runs.length}</p></div><div class="fs-st"><p class="ac-lb">Distance</p><p class="ac-n">${_acNb(S24R.km,1)}<span class="ac-u">km</span></p></div></div>
      <button type="button" class="ac-btn ac-btn-2 fs-revoir" onclick="rwOpen('S24')">${_acIco('play',20)}Revoir la semaine</button></section>
      <section class="fs-sec" aria-labelledby="fsw-obj"><h3 class="ac-h2" id="fsw-obj">L’objectif</h3><p class="fs-para fs-gris">${s.objectif}</p></section>
      <section class="fs-sec" aria-labelledby="fsw-ses"><h3 class="ac-h2" id="fsw-ses">Les sorties</h3><div class="seance-liste">${runs}</div></section>
      <section class="fs-sec" aria-labelledby="fsw-rev"><div class="fs-coach-t"><span class="fs-coach-ico" aria-hidden="true">${_acIco('coach',18)}</span><h3 class="ac-h2" id="fsw-rev">Le bilan du coach</h3></div><div class="rev-coach fs-revue-seule">${S24R.revue}</div>
      <p class="fs-kick or fs-cap">${_acIco('suite',16)}Cap sur la S25</p><div class="fs-suite"><p class="fs-para">${S25_CAP}</p></div>
      <p class="fs-note">La reprise structurée démarre maintenant, en S25.</p></section></div>`;ouvrir();return;}
  /* Les seances sont stockees dans l'ordre de construction du plan, qui
     n'est pas l'ordre chronologique : une seance deplacee (longue avancee,
     renfo recale) restait affichee a sa position d'origine. Sur S42 par
     exemple, la longue du 18/10 apparaissait AVANT le renfo du 15/10.
     On trie donc a l'affichage, sans toucher au stockage. */
  const seances=(SEANCES_BY_WEEK[num]||[]).slice().sort(function(a,b){
    if(!a.date)return 1; if(!b.date)return -1;
    return a.date<b.date?-1:(a.date>b.date?1:0);
  });const fait=seances.filter(x=>x.realise&&(x.realise.statut==='fait'||x.realise.statut==='partiel')).length;const realKm=seances.reduce((a,x)=>a+((x.realise&&x.realise.km)||0),0);
  topbar.innerHTML=`<span></span>${btnFermer}`;
  const liste=seances.map((se,_i)=>{
    const r=se.realise||{statut:'a_faire'};
    const isSkipped=r.statut==='skipped';
    const isDone=r.statut==='fait'||r.statut==='partiel';
    const _today=new Date();_today.setHours(0,0,0,0);
    const loggable=!isDone&&!isSkipped&&se.date&&new Date(se.date+'T00:00:00')<=_today;
    const tags=[stChip(isSkipped?'skipped':r.statut),`<span class="seance-tag">${se.type}</span>`,catBadge(se.cat),(((se.metriques||{}).RPE||se.rpe)!=null?`<span class="seance-tag">Effort ${String((se.metriques||{}).RPE||se.rpe).replace('.',',')}/10</span>`:'')].filter(Boolean);
    if(se.chaussure)tags.push(`<span class="seance-tag">${_acIco('chaussure',14)}${se.chaussure.replace("ASICS ","").replace("HOKA ","").replace("Brooks ","")}</span>`);
    if(se.fit)tags.push(`<span class="seance-tag">${_acIco('montre',14)}.fit</span>`);
    if(se.opt)tags.push('<span class="seance-tag tag-opt">Optionnelle</span>');
    if(isSkipped&&r.reason)tags.push(`<span class="seance-tag tag-skip">${_sansEmoji(r.reason)}</span>`);
    const rs=r.km?`<p class="sc-real">${_acIco('check',14)}${_acNb(+r.km,2)} km${r.allure?' · '+r.allure:''}</p>`:'';
    const menuBtn=(!isDone&&!isSkipped)?`<button class="sm-btn" onclick="event.stopPropagation();openSM(${num},'${se.id}')">···</button>`:'';
    const rightEl=isDone
      ?`<div class="seance-fleche sc-check" aria-hidden="true">${_acIco('check',18)}</div>`
      :isSkipped
        ?`<div class="seance-fleche" style="color:var(--warn-deux);font-size:20px">—</div>`
        :loggable
          ?`<div class="ql-btn" onclick="event.stopPropagation();ouvrirQuickLog(${num},${se.id})" role="button" aria-label="Enregistrer la séance" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();ouvrirQuickLog(${num},${se.id});}"><i class="ti ti-check"></i></div>${menuBtn}`
          :menuBtn;
    const cardClass=isDone?' sc-fait':isSkipped?' sc-skipped':'';
    const _d=se.date?new Date(se.date+'T12:00:00'):null,_jr=_d?`<div class="sc-jour" aria-hidden="true"><span class="ac-lb">${['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'][_d.getDay()]}</span><span class="ac-n">${_d.getDate()}</span></div>`:`<div class="sc-jour" aria-hidden="true"><span class="ac-lb">séance</span><span class="ac-n">${_i+1}</span></div>`;
    return `<div class="seance-carte${cardClass}" id="sc-${num}-${se.id}" onclick="ouvrirCarte(this,${num},${se.id})">${_jr}<div class="seance-info"><div class="seance-nom">${se.titre}</div><div class="seance-desc">${se.sous}</div>${rs}<div class="seance-tags">${tags.join('')}</div></div><div class="seance-fleche-wrap">${rightEl}</div></div>`;
  }).join('');
  const _cur=num===semPlan(new Date()),_rw=(typeof REWINDS!=='undefined'&&REWINDS.some(x=>x.id==='S'+s.num));
  contenu.innerHTML=`<div class="fs fsw"><header class="fs-sec fs-tete"><p class="ac-lb fs-quand">${ph.nom}</p><h2 class="fs-titre">Semaine ${semLib(s.num)} · ${s.theme}</h2>`
    +`<div class="fs-puces">${_cur?'<span class="ac-puce or">En cours</span>':''}${s.charge?`<span class="ac-puce ne">Charge ${String(s.charge).toLowerCase()}</span>`:''}</div></header>`
    +`<section class="fs-sec fs-chif" aria-label="La semaine en chiffres"><div class="fs-grille">`
    +`<div class="fs-st"><p class="ac-lb">Volume prévu</p><p class="ac-n">${s.km}<span class="ac-u">km</span></p></div>`
    +`<div class="fs-st"><p class="ac-lb">Réalisé</p><p class="ac-n">${_acNb(realKm,1)}<span class="ac-u">km</span></p></div>`
    +`<div class="fs-st"><p class="ac-lb">Séances faites</p><p class="ac-n">${fait}<span class="ac-u">/${seances.length}</span></p></div></div>`
    +(s.repartition&&s.repartition!=='—'?`<p class="fs-plus">Répartition : ${s.repartition}</p>`:'')
    +(_rw?`<button type="button" class="ac-btn ac-btn-2 fs-revoir" onclick="rwOpen('S${s.num}')">${_acIco('play',20)}Revoir la semaine</button>`:'')+`</section>`
    +(s.objectif?`<section class="fs-sec" aria-labelledby="fsw-obj"><h3 class="ac-h2" id="fsw-obj">L’objectif</h3><p class="fs-para fs-gris">${s.objectif}</p></section>`:'')
    +`<section class="fs-sec" aria-labelledby="fsw-ses"><h3 class="ac-h2" id="fsw-ses">Les séances</h3><div class="seance-liste">${liste}</div></section>`
    +`<section class="fs-sec" aria-labelledby="fsw-rev"><div class="fs-coach-t"><span class="fs-coach-ico" aria-hidden="true">${_acIco('coach',18)}</span><h3 class="ac-h2" id="fsw-rev">Le bilan du coach</h3></div>`
    +(s.revue?`<div class="rev-coach fs-revue-seule">${s.revue}</div>`:`<p class="fs-para fs-gris"><strong>Revue de la semaine à venir.</strong> Quand la semaine sera bouclée, tu trouveras ici mon bilan complet : volume et charge face au prévu, adhérence, signaux à surveiller, et la décision pour la semaine suivante.</p>`)
    +`</section></div>`;ouvrir();
}
/* ===== Créneaux météo — popup horaire ===== */
function _wxStatus(t){
  if(t<22)return{cls:'wx-ideal',lbl:'Idéal',c:'#16a34a'};
  if(t<27)return{cls:'wx-ok',lbl:'OK',c:'#CA8A04'};
  if(t<32)return{cls:'wx-dur',lbl:'Difficile',c:'#CA8A04'};
  return{cls:'wx-evit',lbl:'Éviter',c:'#DC2626'};
}
function _wxReco(hrs){
  const ideal=hrs.filter(([h,t])=>t<22);
  const ok=hrs.filter(([h,t])=>t>=22&&t<27);
  const mx=Math.max(...hrs.map(x=>x[1]));
  const peak=(hrs.find(([h,t])=>t===mx)||[null])[0];
  if(ideal.length)return`<strong>Fenêtre idéale :</strong> ${ideal[0][0]}h–${ideal[ideal.length-1][0]+1}h (< 22°C). Pic à ${mx}° vers ${peak}h — éviter impérativement.`;
  if(ok.length)return`<strong>Acceptable :</strong> ${ok[0][0]}h–${ok[ok.length-1][0]+1}h avec hydratation renforcée. Pic à ${mx}° vers ${peak}h.`;
  return`<strong>Journée très difficile.</strong> Pic à ${mx}°. Réduire ou reporter la séance au lendemain matin.`;
}
function _wxRenderTab(k){
  const hrs=k==='today'?(window._wxHourly&&window._wxHourly.today):( window._wxHourly&&window._wxHourly.tomorrow);
  if(!hrs||!hrs.length)return;
  const mx=Math.max(...hrs.map(x=>x[1])),mn=Math.min(...hrs.map(x=>x[1]));
  document.getElementById('wx-reco').innerHTML=_wxReco(hrs);
  document.getElementById('wx-strip').innerHTML=hrs.map(([h,t])=>`<div class="wx-strip-seg" style="background:${_wxStatus(t).c}"></div>`).join('');
  document.getElementById('wx-hours').innerHTML=hrs.map(([h,t])=>{
    const s=_wxStatus(t);const p=mx===mn?50:((t-mn)/(mx-mn)*100).toFixed(0);const hi=s.cls==='wx-ideal'?' wx-hr-hi':'';
    return`<div class="wx-hr${hi}"><span class="wx-hr-t">${h}h</span><div class="wx-hr-bw"><div class="wx-hr-b" style="width:${p}%;background:${s.c}"></div></div><span class="wx-hr-temp">${t}°</span><span class="wx-hr-tag ${s.cls}">${s.lbl}</span></div>`;
  }).join('');
}
function openCreneaux(){
  const data=window._wxHourly;if(!data)return;
  const t0max=data.today.length?Math.max(...data.today.map(x=>x[1])):null;
  const t1max=data.tomorrow.length?Math.max(...data.tomorrow.map(x=>x[1])):null;
  const el0=document.getElementById('wx-t0'),el1=document.getElementById('wx-t1');
  if(el0&&t0max)el0.textContent='Aujourd\'hui · '+t0max+'°';
  if(el1&&t1max)el1.textContent='Demain · '+t1max+'°';
  el0&&el0.classList.add('active');el1&&el1.classList.remove('active');
  document.getElementById('wx-ov').classList.add('open');
  _wxRenderTab('today');
}
function closeCreneaux(){document.getElementById('wx-ov').classList.remove('open');}
function wxTab(k){
  document.getElementById('wx-t0').classList.toggle('active',k==='today');
  document.getElementById('wx-t1').classList.toggle('active',k==='tomorrow');
  _wxRenderTab(k);
}
function initCreneaux(){
  if(!document.body||typeof document.body.insertAdjacentHTML!=='function')return;
  document.body.insertAdjacentHTML('beforeend',`
<div id="wx-ov" onclick="if(event.target===this)closeCreneaux()">
  <div id="wx-sheet">
    <div class="wx-head">
      <div class="wx-handle"></div>
      <div class="wx-sheet-title">Créneaux d'entraînement</div>
      <div class="wx-tabs"><div class="wx-tab active" id="wx-t0" onclick="wxTab('today')">Aujourd'hui</div><div class="wx-tab" id="wx-t1" onclick="wxTab('tomorrow')">Demain</div></div>
      <div class="wx-reco" id="wx-reco"></div>
      <div class="wx-strip" id="wx-strip"></div>
    </div>
    <div class="wx-hours" id="wx-hours"></div>
    <button class="wx-close" onclick="closeCreneaux()">Fermer</button>
  </div>
</div>`);}

const LOG_KEY='runlog_v1';
function loadLogs(){try{return JSON.parse(localStorage.getItem(LOG_KEY)||'{}');}catch(e){return {};}}
function saveLogs(o){try{localStorage.setItem(LOG_KEY,JSON.stringify(o));}catch(e){}}
function logId(wk,id){return wk+'-'+id;}
function findSeance(wk,id){return (SEANCES_BY_WEEK[wk]||[]).find(x=>String(x.id)===String(id));}
function hydrateLogs(){const logs=loadLogs();Object.entries(logs).forEach(([k,r])=>{const i=k.indexOf('-');const wk=k.slice(0,i),id=k.slice(i+1);const se=findSeance(wk,id);if(se)se.realise=r;});}
function _parseTime(t){if(!t)return null;const p=String(t).trim().split(':').map(x=>parseInt(x,10));if(!p.length||p.some(isNaN))return null;if(p.length===3)return p[0]*3600+p[1]*60+p[2];if(p.length===2)return p[0]*60+p[1];if(p.length===1)return p[0]*60;return null;}
function computeAllure(km,temps){const s=_parseTime(temps);if(!s||!km)return '';const sk=s/km;const m=Math.floor(sk/60),x=Math.round(sk%60);return (x===60?(m+1)+':00':m+':'+String(x).padStart(2,'0'))+'/km';}
let _pendingStatut='fait';
function lfPickStatut(st){_pendingStatut=st;document.querySelectorAll('.lf-st').forEach(b=>b.classList.toggle('actif',b.dataset.st===st));}
function lfToggle(wk,id){const f=document.getElementById('logform');if(!f)return;const open=f.style.display==='none';f.style.display=open?'block':'none';const b=document.getElementById('lf-toggle');if(b)b.textContent=open?'Masquer le formulaire':'Logger / modifier le réalisé';if(open)f.scrollIntoView({behavior:_reduceMotion()?'auto':'smooth',block:'center'});}
function _v(id){const e=document.getElementById(id);return e?e.value.trim():'';}
function _celebrateLog(realise){
  // Moment gratifiant quand une séance est loggée "faite". Respecte reduced-motion.
  if(!realise||realise.statut!=='fait')return;
  const nbPr=(parseInt(realise.pr,10)||0)+(parseInt(realise.ach,10)||0);
  const isPr=nbPr>0;
  const prev=document.getElementById('log-celeb');if(prev)prev.remove();
  const km=realise.km?(String(realise.km).replace('.',',')+' km'):'';
  const ov=document.createElement('div');ov.id='log-celeb';ov.className='log-celeb'+(isPr?' lc-pr':'');
  if(isPr){
    const label=(parseInt(realise.pr,10)||0)>0?((parseInt(realise.pr,10))+' record'+((parseInt(realise.pr,10))>1?'s':'')+' battu'+((parseInt(realise.pr,10))>1?'s':'')+' !'):(nbPr+' troph\u00e9e'+(nbPr>1?'s':'')+' !');
    ov.innerHTML='<div class="lc-card"><div class="lc-medal"></div><div class="lc-txt">'+label+'</div><svg class="cel-trait" viewBox="0 0 120 8" aria-hidden="true"><path d="M3 5.5C40 1.5 80 1.5 117 5.5" pathLength="1"/></svg>'+(km?'<div class="lc-sub">'+km+'</div>':'')+'</div>';
  }else{
    ov.innerHTML='<div class="lc-card"><div class="lc-check"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg></div><div class="lc-txt">S\u00e9ance enregistr\u00e9e</div>'+(km?'<div class="lc-sub">'+km+'</div>':'')+'</div>';
  }
  document.body.appendChild(ov);void ov.offsetWidth;
  const dur=_reduceMotion()?400:(isPr?1900:1300);
  requestAnimationFrame(()=>ov.classList.add('show'));
  setTimeout(()=>{ov.classList.remove('show');setTimeout(()=>ov.remove(),260);},dur);
}
function logSeance(wk,id){
  const se=findSeance(wk,id);if(!se)return;
  const km=parseFloat(_v('lf-km').replace(',','.'))||'';
  const temps=_v('lf-temps');
  const allure=(km&&temps)?computeAllure(km,temps):'';
  const realise={statut:_pendingStatut,km:km,temps:temps,allure:allure,
    fc_moy:parseInt(_v('lf-fcmoy'),10)||'',fc_max:parseInt(_v('lf-fcmax'),10)||'',
    rpe_ressenti:_v('lf-rpe'),commentaire:_v('lf-comm'),
    pr:parseInt(_v('lf-pr'),10)||0,ach:parseInt(_v('lf-ach'),10)||0,
    revue:(se.realise&&se.realise.revue)||''};
  const logs=loadLogs();logs[logId(wk,id)]=realise;saveLogs(logs);
  se.realise=realise;
  _celebrateLog(realise);
  _afterLog(wk,id);
}
function unlogSeance(wk,id){const se=findSeance(wk,id);if(!se)return;const logs=loadLogs();delete logs[logId(wk,id)];saveLogs(logs);se.realise={statut:'a_faire'};_afterLog(wk,id);}
/* ===== Cockpit — aides contextuelles ===== */
const _REPLAY_DATA={
  "28_6":{titre:"Petit Croisse Baulet",date:"12 juillet",dplus:530,dist:11.04,
    alt:[1910,1893,1882,1866,1859,1850,1840,1827,1815,1808,1815,1818,1820,1825,1808,1800,1789,1779,1765,1753,1740,1731,1732,1738,1748,1771,1800,1828,1845,1834,1814,1793,1780,1797,1781,1760,1746,1732,1718,1745,1758,1771,1764,1764,1750,1735,1727,1746,1768,1763,1748,1728,1731,1724,1737,1742,1757,1783,1806,1834,1864,1897,1919,1945,1973,2000,1982,1953,1918,1887,1851,1817,1788,1766,1745,1742,1727,1700,1669,1644,1622,1601,1571,1546,1520,1490,1453,1423,1388,1353,1324,1299,1290,1283,1271,1261,1251,1241,1236,1230],
    hr:[91,93,90,93,85,87,87,84,87,93,118,93,99,121,92,87,90,83,85,82,84,89,84,99,116,152,157,160,113,101,98,106,120,111,107,101,106,115,106,158,150,141,120,122,137,136,122,164,155,125,131,140,140,125,148,136,154,163,169,168,172,172,162,162,162,137,142,148,142,141,140,142,146,133,141,158,154,142,144,146,145,150,140,141,146,138,156,149,157,144,144,140,143,153,156,162,165,164,166,166],
    dist_km:[0,0.11,0.22,0.33,0.45,0.56,0.67,0.78,0.89,1,1.11,1.23,1.34,1.45,1.56,1.67,1.78,1.9,2.01,2.12,2.23,2.34,2.45,2.56,2.68,2.79,2.9,3.01,3.12,3.23,3.35,3.46,3.57,3.68,3.79,3.9,4.01,4.13,4.24,4.35,4.46,4.57,4.68,4.79,4.91,5.02,5.13,5.24,5.35,5.46,5.57,5.69,5.8,5.91,6.02,6.13,6.24,6.36,6.47,6.58,6.69,6.8,6.91,7.03,7.14,7.25,7.36,7.47,7.58,7.69,7.81,7.92,8.03,8.14,8.25,8.36,8.47,8.59,8.7,8.81,8.92,9.03,9.14,9.25,9.37,9.48,9.59,9.7,9.81,9.92,10.04,10.15,10.26,10.37,10.48,10.6,10.71,10.82,10.93,11.04]}
};
function openReplay(key){
  const d=_REPLAY_DATA[key];if(!d)return;
  const N=d.alt.length;
  const W=340,H=150,PAD=8;
  const amin=Math.min(...d.alt),amax=Math.max(...d.alt);
  const dmax=d.dist_km[N-1];
  const x=i=>PAD+(d.dist_km[i]/dmax)*(W-2*PAD);
  const y=a=>H-PAD-((a-amin)/(amax-amin||1))*(H-2*PAD);
  // Chemin complet du profil
  let path='M'+x(0)+','+y(d.alt[0]);
  for(let i=1;i<N;i++)path+=' L'+x(i)+','+y(d.alt[i]);
  const areaPath=path+' L'+x(N-1)+','+H+' L'+x(0)+','+H+' Z';
  const ov=document.createElement('div');ov.id='replay-ov';ov.className='replay-ov';
  ov.innerHTML=`
    <button class="rp-close" onclick="_replayClose()" aria-label="Fermer">✕</button>
    <div class="rp-head"><div class="rp-title">${d.titre}</div><div class="rp-date">${d.date} \u00b7 ${d.dist} km \u00b7 D+ ${d.dplus} m</div></div>
    <div class="rp-chart">
      <svg viewBox="0 0 ${W} ${H}" class="rp-svg" preserveAspectRatio="none">
        <defs><linearGradient id="rpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4561D" stop-opacity=".45"/><stop offset="1" stop-color="#F4561D" stop-opacity="0"/></linearGradient></defs>
        <path d="${areaPath}" fill="url(#rpg)" opacity=".5"/>
        <path d="${path}" fill="none" stroke="#3F3F46" stroke-width="1.5" opacity=".35"/>
        <path id="rp-trace" d="${path}" fill="none" stroke="#F4561D" stroke-width="2.5" stroke-linecap="round"/>
        <circle id="rp-dot" r="5" fill="#F4561D" stroke="#fff" stroke-width="2"/>
      </svg>
    </div>
    <div class="rp-stats">
      <div class="rp-stat"><div class="rp-sv" id="rp-alt">\u2014</div><div class="rp-sl">altitude</div></div>
      <div class="rp-stat"><div class="rp-sv" id="rp-hr" style="color:var(--danger-deux)">\u2014</div><div class="rp-sl">FC bpm</div></div>
      <div class="rp-stat"><div class="rp-sv" id="rp-dist">\u2014</div><div class="rp-sl">km</div></div>
    </div>
    <div class="rp-phase" id="rp-phase"></div>
    <button class="rp-replay" id="rp-btn" onclick="_replayRun('${key}')">\u25B6 Rejouer</button>`;
  document.body.appendChild(ov);
  requestAnimationFrame(()=>ov.classList.add('show'));
  const trace=ov.querySelector('#rp-trace');
  const len=trace.getTotalLength();
  trace.style.strokeDasharray=len;trace.style.strokeDashoffset=len;
  _replayRun(key);
}
let _replayRAF=null;
function _replayRun(key){
  const d=_REPLAY_DATA[key];if(!d)return;
  const ov=document.getElementById('replay-ov');if(!ov)return;
  const N=d.alt.length;
  const W=340,H=150,PAD=8;
  const amin=Math.min(...d.alt),amax=Math.max(...d.alt),dmax=d.dist_km[N-1];
  const x=i=>PAD+(d.dist_km[i]/dmax)*(W-2*PAD);
  const y=a=>H-PAD-((a-amin)/(amax-amin||1))*(H-2*PAD);
  const trace=ov.querySelector('#rp-trace'),dot=ov.querySelector('#rp-dot');
  const len=trace.getTotalLength();
  const altEl=ov.querySelector('#rp-alt'),hrEl=ov.querySelector('#rp-hr'),distEl=ov.querySelector('#rp-dist'),phaseEl=ov.querySelector('#rp-phase'),btn=ov.querySelector('#rp-btn');
  if(_replayRAF)cancelAnimationFrame(_replayRAF);
  btn.style.opacity='.4';btn.style.pointerEvents='none';
  const reduce=(typeof _reduceMotion==='function')&&_reduceMotion();
  const DUR=reduce?300:7000;
  const t0=performance.now();
  function frame(now){
    let p=Math.min(1,(now-t0)/DUR);
    const fi=p*(N-1);const i=Math.floor(fi),f=fi-i;
    const cur=Math.min(N-1,i+1);
    // interpolation
    const alt=Math.round(d.alt[i]+(d.alt[cur]-d.alt[i])*f);
    const hr=Math.round(d.hr[i]+(d.hr[cur]-d.hr[i])*f);
    const dk=(d.dist_km[i]+(d.dist_km[cur]-d.dist_km[i])*f);
    trace.style.strokeDashoffset=len*(1-p);
    dot.setAttribute('cx',x(i)+(x(cur)-x(i))*f);
    dot.setAttribute('cy',y(d.alt[i])+(y(d.alt[cur])-y(d.alt[i]))*f);
    altEl.textContent=alt+' m';hrEl.textContent=hr;distEl.textContent=dk.toFixed(1);
    // phase narrative
    const slope=cur>i?(d.alt[cur]-d.alt[i]):0;
    if(alt>=1980)phaseEl.textContent='Sommet du Croisse Baulet \u2014 2000 m !';
    else if(slope>8)phaseEl.textContent='\u00c7a grimpe fort \u2014 marche efficace';
    else if(slope<-8)phaseEl.textContent='Descente engag\u00e9e \u2014 on d\u00e9roule';
    else phaseEl.textContent='Terrain roulant';
    // couleur FC selon zone
    hrEl.style.color=_tc(hr>165?'#dc2626':hr>145?'#CA8A04':'#16a34a');
    if(p<1)_replayRAF=requestAnimationFrame(frame);
    else{phaseEl.textContent='Sortie termin\u00e9e \u2014 belle grimpette !';btn.style.opacity='1';btn.style.pointerEvents='auto';}
  }
  _replayRAF=requestAnimationFrame(frame);
}
function _replayClose(){if(_replayRAF)cancelAnimationFrame(_replayRAF);const ov=document.getElementById('replay-ov');if(!ov)return;ov.classList.remove('show');setTimeout(()=>ov.remove(),300);}
const _CK_HELP={
  profil:{t:'Profil de coureur',c:'#F4561D',body:`<p style="font-size:12px;color:var(--texte-trois)">Huit qualités notées sur 99, calculées uniquement sur tes séances réelles.</p>
    <p><strong>Comment lire.</strong> Plus une pointe s'éloigne du centre, plus tu es fort sur cette qualité. La forme du polygone raconte ton profil : un coureur complet a une forme régulière, un spécialiste a une forme allongée dans une direction.</p>
    <p><strong>Les huit axes</strong>, calculés sur tes 26 dernières semaines :<br>
    <strong>Vitesse</strong> — ta meilleure pointe sur 30 secondes, mesurée sur tes séances de VMA.<br>
    <strong>Seuil</strong> — la meilleure allure tenue sur un bloc de seuil.<br>
    <strong>Endurance</strong> — ta plus longue sortie et ton volume hebdomadaire moyen sur 4 semaines.<br>
    <strong>Durabilité</strong> — ta capacité à tenir un effort sans que le coût cardiaque grimpe : c'est la médiane de tes découplages mesurés.<br>
    <strong>Allure marathon</strong> — l'allure que tu produis à FC 148-162, hors séances de qualité : ta capacité à tenir cette allure sans que le cœur s'emballe.<br>
    <strong>Montagne</strong> — ta plus grosse sortie en dénivelé et ton D+ cumulé. Le 99 correspond à 2 000 m en une sortie et 15 000 m en 26 semaines.<br>
    <strong>Discipline d'allure</strong> — la part de tes km courus dans la cible prévue, à 5 secondes près, sur tes 8 dernières séances avec une allure cible.<br>
    <strong>Constance</strong> — ton assiduité (séances par semaine) et la régularité de ton volume.</p>
    <p><strong>Deux lectures du même radar.</strong> Le <strong>profil général</strong> est la moyenne simple des huit axes. L'<strong>indice trail</strong> les pondère pour le LUT, le Pilatrail et la SaintéLyon : endurance 24 %, montagne 22 %, durabilité 18 %, constance 14 %, seuil 12 %, discipline 10 %. La vitesse pure et l'allure marathon ne pèsent pas.</p>
    <p><strong>L'échelle.</strong> Les bornes sont celles d'un coureur amateur : <strong>1 correspond à un débutant, 99 à un très bon amateur</strong>. Ce n'est volontairement pas une échelle élite — l'objectif est que la note bouge visiblement quand tu progresses, pas de te comparer à des professionnels.</p>
    <p><strong>Ce que ça n'est pas.</strong> Ni une prédiction de performance, ni une note de valeur. C'est une photo de tes qualités relatives à un instant donné, utile pour voir où concentrer le travail. Les axes reposant sur peu de séances (seuil, montagne) bougeront plus brutalement : regarde la tendance sur plusieurs semaines, pas la variation d'un jour à l'autre.</p>`},
  decoup:{t:'D\u00e9couplage cardiaque',c:'#F4561D',body:`<p style="font-size:12px;color:var(--texte-trois)">Est-ce que ta sortie t'a co\u00fbt\u00e9 plus cher \u00e0 la fin qu'au d\u00e9but ?</p>
    <p><strong>L'id\u00e9e en une image.</strong> Imagine un long trajet en voiture : au d\u00e9but tu consommes 5 L/100 km, \u00e0 la fin il t'en faut 6 pour rouler \u00e0 la <strong>m\u00eame vitesse</strong>. Le moteur fatigue. En course, ton <strong>allure</strong> c'est la vitesse produite, ta <strong>FC</strong> c'est ce que \u00e7a te co\u00fbte. Le d\u00e9couplage mesure de combien ce co\u00fbt a augment\u00e9 entre la premi\u00e8re et la seconde moiti\u00e9. Le nom vient de l\u00e0 : au d\u00e9part allure et cardio sont <em>coupl\u00e9s</em> ; quand la fatigue arrive, ils se <em>d\u00e9couplent</em>.</p>
    <p><strong>Pourquoi pas juste les bpm ?</strong> Parce que les bpm seuls peuvent mentir : si tu ralentis beaucoup en fin de sortie, ta FC reste stable et tout semble parfait, alors que tu t'es d\u00e9grad\u00e9 \u2014 tu l'as juste masqu\u00e9 en levant le pied. Le d\u00e9couplage regarde les deux ensemble, donc impossible de tricher. Les bpm restent affich\u00e9s parce que c'est ce que tu lis sur ta montre, et quand les deux divergent, c'est justement l\u00e0 qu'est l'info.</p>
    <p><strong>L'\u00e9chelle</strong> \u2014 calibr\u00e9e sur tes propres sorties, pas sur une table g\u00e9n\u00e9rique :<br>
    <span style="color:var(--ok-deux);font-weight:800">&lt; 3 %</span> footing ma\u00eetris\u00e9, tu es rest\u00e9 dans ta zone de confort<br>
    <span style="color:var(--ok-deux);font-weight:800">3-6 %</span> conforme, normal sur du long ou du chaud<br>
    <span style="color:var(--warn-deux);font-weight:800">6-9 %</span> sous tension, tu as puis\u00e9 plus que pr\u00e9vu<br>
    <span style="color:var(--danger-deux);font-weight:800">&gt; 9 %</span> s\u00e9ance subie : parti trop vite, trop chaud, ou pas assez frais</p>
    <p><strong>Le trait gris sur la jauge, c'est l'attendu.</strong> Un m\u00eame chiffre ne vaut pas la m\u00eame chose selon les conditions : la tol\u00e9rance s'\u00e9largit d'environ 2 points au-del\u00e0 de 2 h, et de 2 points de plus au-dessus de 25 \u00b0C. <strong>Ce qui compte, c'est ta position par rapport \u00e0 ce rep\u00e8re</strong>, pas la valeur brute : 9 % sur 2h23 en canicule c'est bien tenu, 9 % sur un footing d'une heure au frais beaucoup moins.</p>
    <p><strong>Comment c'est calcul\u00e9.</strong> \u00c0 partir des donn\u00e9es seconde par seconde de la sortie : on \u00e9carte les 3 premi\u00e8res minutes (mont\u00e9e cardiaque), on d\u00e9tecte et on retire les lignes droites ou acc\u00e9l\u00e9rations finales, on nettoie les arr\u00eats et les d\u00e9crochages du capteur, puis on trace la pente du rapport allure/FC sur toute la fen\u00eatre restante. Quatre contr\u00f4les automatiques valident ensuite le chiffre : stabilit\u00e9 au d\u00e9calage de la fen\u00eatre, concordance entre deux m\u00e9thodes de calcul, taux de points conserv\u00e9s, plausibilit\u00e9 physiologique. <strong>Si un seul \u00e9choue, aucun chiffre n'est affich\u00e9</strong> \u2014 mieux vaut se taire que raconter n'importe quoi.</p>
    <p><strong>Sur quelles sorties ?</strong> Uniquement les footings et sorties longues sur route, d'au moins 40 minutes exploitables. Les s\u00e9ances de qualit\u00e9 (seuil, VMA, c\u00f4tes) et les trails sont exclus : leur allure varie par construction, le d\u00e9couplage n'y voudrait rien dire.</p>
    <p><strong>Ce qu'il faut regarder.</strong> Une valeur isol\u00e9e est du bruit ; c'est la <strong>tendance</strong> qui est le signal. Voir ton d\u00e9couplage baisser \u00e0 conditions comparables, c'est la preuve chiffr\u00e9e que ton endurance progresse \u2014 bien plus fiable que l'allure brute, qui d\u00e9pend de la m\u00e9t\u00e9o et de la forme du jour.</p>`},
  saison:{t:'Progression par saison',c:'#F4561D',body:`<p>Cette carte compare ton <strong>efficience aérobie d'une saison à l'autre</strong> : l'allure que tu produis à un effort cardiaque de référence (145 bpm). Plus l'allure est rapide à FC égale, plus ton moteur est efficient.</p>
    <p><strong>Pourquoi la correction chaleur est cruciale :</strong> comparer les allures brutes entre l'hiver et l'été serait trompeur — la chaleur fait grimper ton cardio de ~1 bpm par °C au-dessus de 15°C. Sans correction, tes sorties estivales paraîtraient plus lentes alors qu'elles sont en réalité tes meilleures. Chaque point été est donc corrigé de sa dérive thermique via la température réelle de la séance.</p>
    <p><strong>Comment c'est calculé :</strong> pour chaque saison, on prend plusieurs footings EF sur route (trails et séances de qualité exclus), avec leur vraie FC issue de Strava, et on ramène l'allure à 145 bpm. La médiane par saison lisse les variations d'une sortie à l'autre.</p>
    <p><strong>À savoir :</strong> les points hiver et printemps sont figés (données historiques réelles). L'été s'enrichit à mesure que de nouvelles séances sont enregistrées avec leur température. L'échantillon est de 2-3 sorties par saison : la tendance est fiable, les valeurs exactes sont à ±quelques secondes.</p>`},
  heat:{t:'Acclimatation chaleur',c:'#CA8A04',body:`<p>S'entraîner dans la chaleur déclenche de vraies adaptations : <strong>volume plasmatique augmenté, sudation plus précoce et efficace, dérive cardiaque réduite</strong>. C'est un entraînement dans l'entraînement.</p>
    <p><strong>Le modèle :</strong> la science situe l'acclimatation quasi complète autour de <strong>8-10 expositions sur 2-3 semaines</strong>. Ce score compte tes séances courues à plus de 25°C (météo réelle de Lyon) sur les 21 derniers jours : 8 expositions = 100 %.</p>
    <p><strong>Le bénéfice chiffré :</strong> bien acclimaté, ta dérive cardiaque thermique diminue d'environ un tiers — à 30°C, ton cœur compense ~10 bpm au lieu de ~15. Concrètement : les sorties chaudes qui te frustraient te coûtent de moins en moins.</p>
    <p><strong>À savoir :</strong> l'adaptation se perd en 2-3 semaines sans exposition (le score redescend naturellement). Et elle a un bonus caché : une partie des gains (volume plasmatique) persiste à la fraîche — l'été te prépare aussi pour novembre.</p>`},
  eff:{t:'Efficience aérobie',c:'#F4561D',body:`<p>L'<strong>efficience aérobie</strong> mesure la vitesse que tu produis <strong>par battement de cœur</strong>. C'est l'indicateur le plus fiable de la construction de ton moteur : quand elle monte, tu cours plus vite au même effort — même si les chronos bruts ne le montrent pas.</p>
    <p>Ici on l'exprime en <strong>allure équivalente à 145 bpm</strong> (le cœur de ta zone d'endurance), moyennée par semaine sur tes footings et sorties route (les trails et le seuil sont exclus, non comparables).</p>
    <p><strong>La correction température :</strong> ta FC de chaque séance est corrigée de la dérive thermique (~1 bpm par °C au-dessus de 15°C) grâce à la météo historique réelle de Lyon au jour et à l'heure de tes sorties (18h par défaut). Sans cette correction, la canicule ferait croire à une régression alors que ton moteur progresse.</p>
    <p><strong>Comment la lire :</strong> la tendance sur 4-8 semaines compte, pas les variations d'une semaine (sommeil, parcours, vent...). Une amélioration de 5-15 s/km par mois en phase de développement est un excellent rythme.</p>`},
  vo2:{t:'VO\u2082max estimé',c:'#F4561D',body:`<p>Le <strong>VO\u2082max</strong> est le débit maximal d'oxygène que ton corps peut consommer à l'effort, exprimé en <strong>ml/kg/min</strong>. C'est une mesure de ta <strong>cylindrée aérobie</strong> : plus il est élevé, plus ton moteur peut fournir d'énergie longtemps.</p>
    <p>Ici il est <strong>estimé</strong> (pas mesuré en labo) à partir de tes vrais chronos, via la méthode <strong>VDOT de Jack Daniels</strong> — la référence en physiologie de la course. Les efforts des 26 dernières semaines sur 5 km, 10 km, semi et marathon sont combinés, le 10 km pesant le plus.</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--gris)"></div><div><strong>35-42</strong> : coureur loisir régulier</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--primary)"></div><div><strong>42-48</strong> : bon niveau amateur confirmé</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--ok)"></div><div><strong>48-55</strong> : coureur performant (clubs, bons classements)</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>55-65+</strong> : niveau régional à élite</div></div>
    <p style="margin-top:12px"><strong>À retenir :</strong> le VO\u2082max est en partie génétique et bouge lentement. Pour ton marathon, ce qui compte le plus au quotidien c'est ton <strong>seuil</strong> et ta <strong>durabilité</strong>, qui progressent bien plus vite. Ton VO\u2082max ici sert de repère de potentiel \u2014 il montera si tu bats un chrono.</p>`},
  forme:{t:'Forme du jour',c:'#F4561D',body:`<p>La <strong>Forme du jour</strong> est un score de synthèse sur 100 qui résume ton état de préparation actuel, recalculé à chaque ouverture à partir de tes vraies séances loggées.</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--primary)"></div><div><strong>Fraîcheur (35 %)</strong> : ta fatigue restante aujourd'hui, après tes dernières séances.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--ok)"></div><div><strong>ACWR (25 %)</strong> : équilibre entre ta charge des 7 derniers jours et celle des 28 derniers.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--primary-deux)"></div><div><strong>Adhérence (20 %)</strong> : la part des séances prévues que tu as faites sur les 2 dernières semaines.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>Efficience (20 %)</strong> : ton allure par battement de cœur sur les sorties faciles. Sans sortie facile récente, son poids est réparti sur les trois autres.</div></div>
    <div class="ch-tip">Un score élevé = bon moment pour une séance qualité. Un score bas = privilégie la récup ou l'endurance facile.</div>`},
  pmc:{t:'PMC — Fitness · Fatigue · Forme',c:'#F4561D',body:`<p>Le <strong>Performance Management Chart</strong> (PMC) est le graphe fondamental du coaching de haut niveau — c'est ce qu'utilisent les entraîneurs TrainingPeaks. Il montre l'équilibre entre ta construction de forme et ta fatigue.</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--primary)"></div><div><strong>CTL — Fitness</strong> : Charge chronique sur 42 jours. Représente ta forme physique accumulée. Monte lentement avec l'entraînement, descend lentement avec le repos.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>ATL — Fatigue (orange tirets)</strong> : Charge aiguë sur 7 jours. Réagit vite aux variations de charge. Monte rapidement après une grosse semaine, descend vite avec le repos.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--ok)"></div><div><strong>TSB — Forme (barres)</strong> : CTL − ATL. Positif = tu es frais, reposé. Négatif = tu accumules de la fatigue.</div></div>
    <div class="ch-tip"><strong>Comment lire ce graphe :</strong> la CTL monte doucement pendant les blocs de charge, puis la TSB repasse en positif à l'affûtage. Le jour d'une course, vise une TSB entre +5 et +20. La valeur est calculée jour par jour depuis janvier 2026 : elle ne dépend pas du nombre de semaines affichées.</div>`},
  vol:{t:'Volume hebdomadaire',c:'#CA8A04',body:`<p>Kilomètres courus chaque semaine (barres colorées) comparés au volume planifié (barres grises en arrière-plan).</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>Barre au-dessus du gris</strong> → tu as sur-performé. Vérifie que ce n'était pas au détriment de la qualité des séances.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--gris)"></div><div><strong>Barre en dessous du gris</strong> → semaine incomplète. Normal pendant les allègements ou après une course.</div></div>
    <div class="ch-tip">Tendance à surveiller : une progression de +5–10% max par semaine. Au-delà, tu accumules une dette de récupération même sans le ressentir.</div>`},
  re:{t:'Relative Effort (RE)',c:'#CA8A04',body:`<p>Score de charge calculé par Strava à partir de la fréquence cardiaque. Il intègre à la fois la durée et l'intensité de chaque sortie.</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--ok)"></div><div><strong>EF 10 km facile</strong> ≈ 40–70 RE</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>Sortie longue 16 km</strong> ≈ 150–180 RE</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--danger)"></div><div><strong>Circaète 30 km trail</strong> ≈ 696 RE</div></div>
    <div class="ch-tip">Glisse le doigt sur le graphe pour voir la valeur semaine par semaine. La tendance sur 8 semaines est plus parlante que la valeur isolée.</div>`},
  acwr:{t:'ACWR — Risque de blessure',c:'#CA8A04',body:`<p>Ratio Charge Aiguë / Charge Chronique (Acute:Chronic Workload Ratio). Compare la charge des 7 derniers jours à la moyenne des 28 derniers jours.</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--ligne-forte)"></div><div><strong>ACWR &lt; 0,8</strong> → Sous-entraîné. Semaine légère ou récup prolongée. Faible risque mais perte de forme.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--ok)"></div><div><strong>ACWR 0,8–1,3</strong> → Zone optimale. Continue sur cette lancée.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>ACWR 1,3–1,5</strong> → Charge élevée. Pas dangereux si ponctuel, mais surveille.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--danger)"></div><div><strong>ACWR &gt; 1,5</strong> → Surcharge. Risque de blessure ×5. Réduire l'intensité immédiatement.</div></div>
    <div class="ch-tip">Objectif : rester dans la zone verte 80% du temps. Dépasser 1.3 ponctuellement (semaine de pic avant compétition) est acceptable si les semaines suivantes permettent de récupérer.</div>`},
  dp:{t:'Dénivelé positif (D+)',c:'#F4561D',body:`<p>Mètres de dénivelé positif cumulés par semaine. Indicateur clé pour la préparation aux courses de trail.</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--primary)"></div><div><strong>Semaine route pure</strong> → D+ ≈ 30–80 m (variation naturelle du terrain)</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--primary)"></div><div><strong>Semaine trail légère</strong> → D+ 200–500 m</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>Semaine spécifique trail</strong> → D+ 600–1000 m</div></div>
    <div class="ch-tip">Avant un trail, le D+ hebdo doit idéalement atteindre 500 à 800 m dans les 4 semaines précédentes. Ce graphe permet de vérifier que la spécificité trail est bien intégrée.</div>`},
  z2:{t:'Z2 pace — Allure EF',c:'#F4561D',body:`<p>Allure moyenne de tes footings faciles semaine par semaine. C'est <strong>l'indicateur fondamental</strong> du développement aérobie.</p>
    <p>La Zone 2 = effort où tu peux tenir une conversation. FC entre 134 et 154 bpm pour toi (zone Z2) ; sur un footing, vise 150 maximum.</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--primary)"></div><div><strong>Courbe descendante</strong> (allure plus rapide) = ta forme aérobie progresse. Tu vas plus vite sans travailler plus fort.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>Courbe plate</strong> = stagnation. Normal en période de maintien ou de volume élevé.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--danger)"></div><div><strong>Courbe montante</strong> = régression. Souvent liée à la fatigue, la chaleur, ou un ACWR > 1.3.</div></div>
    <div class="ch-tip">Ton objectif saison : passer de 5:56/km à ~5:40/km en Z2 d’ici octobre. Chaque dixième de seconde gagné reflète une adaptation mitochondriale réelle.</div>`},
  dc:{t:'Découplage cardiaque',c:'#F4561D',body:`<p>Mesure l'écart entre ton allure et ta FC sur une sortie longue. Un faible découplage = ton cœur reste stable alors que tu te fatigues.</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--ok)"></div><div><strong>&lt; 5%</strong> → Excellent. Ton système aérobie est solide et stable sur la durée.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>5–8%</strong> → Acceptable. Léger décrochage en fin de sortie, souvent dû à la chaleur ou à la fatigue.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--danger)"></div><div><strong>&gt; 8%</strong> → Problème. Sortie trop longue, trop chaude, ou nutrition insuffisante.</div></div>
    <div class="ch-tip">Ce graphe te dit si tes sorties longues sont vraiment "faciles" ou si ton cœur souffre en fin de sortie sans que tu le ressentes. Un découplage élevé en canicule est normal — c'est pour ça qu'on court avant 8h30.</div>`},
  pace:{t:'Progression allure par type',c:'#16a34a',body:`<p>3 courbes d'allure sur la fenêtre sélectionnée — footings faciles (EF), allure marathon (AM) et seuil. Permet de voir si tu progresses sur tous les registres.</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--ok)"></div><div><strong>EF</strong> → Allure Z2, footing facile. Doit descendre progressivement toute la saison.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--primary)"></div><div><strong>AM</strong> → Allure marathon cible. Ton repère : 5:21/km, tenus à Nice.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>Seuil</strong> → Allure séance AM ou tempo. Reflète ta capacité lactique.</div></div>
    <div class="ch-tip">Glisse le doigt sur le graphe pour voir les 3 valeurs simultanément. L'écart entre EF et seuil = ton amplitude de vitesse. Plus il est grand, meilleur est ton profil de coureur.</div>`},
  fc:{t:'Répartition par intensité',c:'#DC2626',body:`<p>Part de ton <strong>temps de course</strong> passée dans chaque zone d'intensité, sur la fenêtre sélectionnée. C'est la photo de la structure de ton entraînement.</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--z1)"></div><div><strong>Z1 Récupération (&lt; 134 bpm)</strong> → échauffement, footing très facile.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--ok)"></div><div><strong>Z2 Endurance fondamentale (134–154)</strong> → ton moteur aérobie. Doit représenter 70–80 % du total.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>Z3 Tempo / marathon (154–167)</strong> → allure spécifique marathon.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--danger)"></div><div><strong>Z4+ Seuil et au-delà (&gt; 167)</strong> → seuil, VMA. Doit rester minoritaire.</div></div>
    <div class="ch-tip">Objectif d'un entraînement polarisé : 75–80 % en Z1-Z2, une petite part en Z3, 15–20 % en Z4+. Trop de Z3 = « moyen partout », progression lente.</div>
    <p style="font-size:var(--t-data);color:var(--texte-trois);margin-top:10px"><strong>Précision de méthode :</strong> chaque séance est classée par sa <strong>FC moyenne</strong>, puis pondérée par sa durée. Ce n'est donc pas un vrai temps-passé-en-zone seconde par seconde : une séance de fractionné dont la moyenne tombe en Z3 masque les pointes réelles en Z4-Z5. La photo d'ensemble est fiable, la part des zones hautes est sous-estimée.</p>
    <p style="font-size:var(--t-data);color:var(--texte-trois)">Les bornes sont celles de ta table de zones officielle (onglet Courses), et non plus des valeurs approximatives qui la contredisaient.</p>`},
  cad:{t:'Cadence (pas/min)',c:'#F4561D',body:`<p>Nombre de pas par minute. La valeur affichée est en SPM (steps per minute = total des deux pieds). Ta cadence naturelle est d'environ 172–174 spm en route.</p>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--ok)"></div><div><strong>170–180 spm</strong> → Zone optimale. Limite l'impact au sol et réduit le risque de blessures aux genoux et hanches.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--warn)"></div><div><strong>&lt;170 spm</strong> → Foulée trop longue. Augmente les forces d'impact. Surtout visible en fatigue ou en descente trail.</div></div>
    <div class="ch-rule"><div class="ch-dot" style="background:var(--primary)"></div><div><strong>Trail &lt;155 spm</strong> → Normal en montée raide (marche) ou sur terrain très technique.</div></div>
    <div class="ch-tip">Ta cadence trail (146 spm au Circaète) inclut les passages de marche en montée — c'est tout à fait normal. L'écart route/trail que tu vois dans ce graphe est attendu et sain.</div>`}
};
function _ckCtxBlock(key){
  try{
    var D=_CK,W=8;
    var now=new Date();
    var _rd=(typeof RACES!=='undefined'&&RACES.length)?RACES.map(function(r){return _joursAvant(r.date);}).filter(function(n){return n>=0;}).sort(function(a,b){return a-b;}):[],jrace=_rd.length?_rd[0]:999;
    var race0=(typeof RACES!=='undefined'&&RACES.length)?RACES.find(function(r){return _joursAvant(r.date)>=0;}):null;
    var rname=race0?race0.nom:'la prochaine course';
    var acwr=D.ACWR&&D.ACWR[2]?D.ACWR[2].v[D.ACWR[2].v.length-1]:null;
    var canEl=document.getElementById('canicule-banner');
    var isHot=canEl&&canEl.style.display!=='none'&&canEl.textContent.trim();
    var h='<div class="ck-ctx"><div class="ck-ctx-h">Ta lecture en ce moment</div><p>';
    if(key==='pmc'){
      var pmc=typeof _pmcCompute==='function'?_pmcCompute(W):null;
      if(!pmc||!pmc.length)return '';
      var last=pmc[pmc.length-1];
      var ctl=last.ctl.toFixed(0),atl=last.atl.toFixed(0),tsb=(last.tsb>=0?'+':'')+last.tsb.toFixed(0);
      var tsbCol=last.tsb>5?'#16a34a':last.tsb>-10?'#CA8A04':'#DC2626';
      var lec='';
      if(jrace<=14){
        lec='J-'+jrace+' avant '+rname+' \u2014 ton TSB \u00e0 <strong>'+tsb+'</strong> est '+(last.tsb>5?'positif\u00a0: tu arrives frais, exactement comme voulu.':'encore l\u00e9g\u00e8rement n\u00e9gatif. Normal en aff\u00fbtage \u2014 il remontera d\u2019ici le d\u00e9part si tu restes easy.');
      }else if(jrace<=30){
        lec='\u00c0 J-'+jrace+', l\u2019aff\u00fbtage commence. Ta CTL \u00e0 <strong>'+ctl+'</strong> repr\u00e9sente la forme accumul\u00e9e \u2014 elle va descendre un peu avec la r\u00e9duction du volume, c\u2019est voulu. Objectif\u00a0: TSB \u00e0 +5/+20 le jour J.';
      }else{
        var trend=pmc.length>=4?Math.round(pmc[pmc.length-1].ctl-pmc[pmc.length-4].ctl):null;
        var trendStr=trend!==null?(trend>0?' (+'+trend+' sur 4\u00a0sem. \u2014 bonne progression)':(trend<-2?' ('+trend+' sur 4\u00a0sem. \u2014 surveille la stagnation)':' (stable)')):'';
        var tsbState=last.tsb>5?'tu es frais':last.tsb>-5?'tu es en \u00e9quilibre':'tu accumules de la fatigue\u00a0: soigne le sommeil et garde les footings vraiment faciles';
        lec='Ta CTL est \u00e0 <strong>'+ctl+'</strong>'+trendStr+'. Fatigue ATL <strong>'+atl+'</strong> \u2192 forme TSB <strong style="color:'+tsbCol+'">'+tsb+'</strong> \u2014 '+tsbState+'. Pour '+rname+', vise CTL 65\u201370 + TSB entre +5 et +20 le jour J.';
      }
      if(isHot)lec+=' En canicule\u00a0: l\u2019ATL grimpe plus vite pour la m\u00eame allure \u2014 ton TSB peut para\u00eetre plus bas qu\u2019il n\u2019est. Cours t\u00f4t, r\u00e9duis l\u2019intensit\u00e9 de 10\u201315\u00a0%, \u00e7a ne change pas ta CTL.';
      return h+lec+'</p></div>';
    }
    if(key==='acwr'){
      if(acwr===null)return '';
      var col=acwr>1.3?'#DC2626':acwr<0.8?'#F4561D':'#16a34a';
      var label=acwr>1.5?'en surcharge':acwr>1.3?'charge \u00e9lev\u00e9e':acwr<0.8?'sous-entra\u00een\u00e9':'dans la zone optimale';
      var txt='Ton ACWR est \u00e0 <strong style="color:'+col+'">'+_acNb(acwr,2)+'</strong> \u2014 tu es <strong>'+label+'</strong>.';
      if(acwr>1.3&&jrace<=21)txt+=' J-'+jrace+' avant '+rname+'\u00a0: c\u2019est le moment de lever le pied. R\u00e9duis le volume de 20\u201330\u00a0% cette semaine, garde 2\u20133 acc\u00e9l\u00e9rations courtes, dors bien. Tu arriveras plus frais que si tu pushs.';
      else if(acwr>1.3)txt+=' Surveille les signaux de fatigue (jambes lourdes, sommeil perturb\u00e9, FC matin \u00e9lev\u00e9e). Si un 2\u1d49\u1d49 indicateur clignote, all\u00e8ge la semaine.';
      else if(acwr<0.8)txt+=' Tu peux relancer le volume progressivement. Pas de rattrapage brutal \u2014 +10\u00a0% max par semaine.';
      else txt+=' Continue sur cette lanc\u00e9e.'+(jrace<=60?' Avec J-'+jrace+' avant '+rname+', c\u2019est exactement le bon rythme.':'');
      if(isHot)txt+=' Avec la canicule, l\u2019ACWR sous-estime la fatigue r\u00e9elle \u2014 ajoute un cr\u00e9dit de +0,1 \u00e0 ta lecture.';
      return h+txt+'</p></div>';
    }
    if(key==='z2'){
      var z2d=D.Z2&&D.Z2[4]?D.Z2[4].v.filter(function(x){return x;}):[];
      if(!z2d.length)return '';
      var zlast=z2d[z2d.length-1],zfirst=z2d[0],zdiff=zfirst-zlast;
      var zStr=typeof _ckSmin==='function'?_ckSmin(zlast):Math.floor(zlast/60)+':'+String(Math.round(zlast%60)).padStart(2,'0');
      var ztxt='Ton allure EF actuelle est <strong>'+zStr+'/km</strong>.';
      if(zdiff>5)ztxt+=' Tu as gagn\u00e9 '+Math.round(zdiff)+'\u00a0sec/km en Z2 sur la p\u00e9riode \u2014 vraie progression a\u00e9robie.';
      else if(zdiff<-5)ztxt+=' Allure EF l\u00e9g\u00e8rement moins bonne. Souvent li\u00e9 \u00e0 la chaleur (d\u00e9rive cardiaque) ou \u00e0 la fatigue accumul\u00e9e \u2014 pas forc\u00e9ment une r\u00e9gression r\u00e9elle.';
      else ztxt+=' Allure stable \u2014 coh\u00e9rent en phase de volume \u00e9lev\u00e9.';
      ztxt+=' Objectif saison\u00a0: ~5:40/km en Z2 d\u2019ici octobre.';
      if(isHot)ztxt+=' Par temps chaud, cours \u00e0 allure \u00ab\u00a0confort\u00a0\u00bb plut\u00f4t qu\u2019\u00e0 une allure cible.';
      return h+ztxt+'</p></div>';
    }
    if(key==='vol'){
      var vol=D.VOL&&D.VOL[4]?D.VOL[4]:null;if(!vol)return '';
      var vr=vol.a[vol.a.length-1],vp=vol.p?vol.p[vol.p.length-1]:null;
      var vtxt='Cette semaine\u00a0: <strong>'+vr+'\u00a0km</strong>'+(vp?' sur <strong>'+vp+'\u00a0km</strong> planifi\u00e9s':'')+'. ';
      if(jrace<=14)vtxt+='Normal d\u2019\u00eatre en dessous \u2014 c\u2019est l\u2019aff\u00fbtage, le volume r\u00e9duit sert \u00e0 arriver frais.';
      else if(vp&&vr<vp*0.7)vtxt+='Semaine incompl\u00e8te. Si c\u2019est voulu, pas de probl\u00e8me. Sinon, essaie de caler la s\u00e9ance manqu\u00e9e en d\u00e9but de semaine prochaine.';
      else if(vp&&vr>=vp)vtxt+='Volume dans les clous \u2014 belle semaine.';
      else vtxt+='En cours de semaine, continue comme pr\u00e9vu.';
      return h+vtxt+'</p></div>';
    }
  }catch(e){return '';}
  return '';
}
function openCkHelp(key){
  const d=_CK_HELP[key];if(!d)return;
  const o=document.getElementById('ck-help-ov');if(!o)return;
  document.getElementById('ck-help-title').textContent=d.t;
  document.getElementById('ck-help-body').innerHTML=d.body+_ckCtxBlock(key);
  o.classList.add('open');o.scrollTop=0;
}
function closeCkHelp(){const o=document.getElementById('ck-help-ov');if(o)o.classList.remove('open');}
function initCkHelp(){
  if(!document.body||typeof document.body.insertAdjacentHTML!=='function')return;
  document.body.insertAdjacentHTML('beforeend',`
<div id="ck-help-ov">
  <div class="ckh-topbar">
    <div class="ckh-title" id="ck-help-title"></div>
    <button class="ckh-close" onclick="closeCkHelp()" aria-label="Fermer l'aide">✕</button>
  </div>
  <div class="ckh-body" id="ck-help-body"></div>
</div>`);}

function _isPwa(){return(window.matchMedia&&window.matchMedia('(display-mode:standalone)').matches)||window.navigator.standalone===true;}
function _isIos(){return/iPhone|iPod|iPad/i.test(navigator.userAgent)&&!window.MSStream;}
function initInstall(){
  if(!document.body||typeof document.body.insertAdjacentHTML!=='function')return;
  if(_isPwa())return;
  if(_lsGet('install_dismissed')==='1')return;
  if(!_isIos())return;
  document.body.insertAdjacentHTML('beforeend',`
<div id="install-banner"><span class="inst-ico"></span><span class="inst-txt">Installe l'app sur l'écran d'accueil</span><button class="inst-cta" onclick="openInstall()">Voir</button><button class="inst-x" onclick="dismissInstall()">✕</button></div>
<div id="install-ov" onclick="if(event.target===this)closeInstall()">
  <div class="inst-sheet">
    <div class="inst-handle"></div>
    <div class="inst-title">Installer l'app</div>
    <div class="inst-sub">3 étapes · 10 secondes</div>
    <div class="inst-steps">
      <div class="inst-step"><span class="inst-n">1</span><div><div class="inst-sl">Tape l'icône <strong>Partage</strong></div><div class="inst-ss">Le carré avec la flèche ↑ en bas de Safari</div></div></div>
      <div class="inst-step"><span class="inst-n">2</span><div><div class="inst-sl">Sélectionne <strong>Ajouter à l'écran d'accueil</strong></div><div class="inst-ss">Fais défiler le menu si nécessaire</div></div></div>
      <div class="inst-step"><span class="inst-n">3</span><div><div class="inst-sl">Tape <strong>Ajouter</strong> en haut à droite</div><div class="inst-ss">L'app apparaît directement sur l'écran</div></div></div>
    </div>
    <button class="inst-done" onclick="closeInstall();dismissInstall()">✓ C'est fait</button>
    <button class="inst-later" onclick="closeInstall()">Plus tard</button>
  </div>
</div>`);
}
function openInstall(){const o=document.getElementById('install-ov');if(o)o.classList.add('open');}
function closeInstall(){const o=document.getElementById('install-ov');if(o)o.classList.remove('open');}
function dismissInstall(){_lsSet('install_dismissed','1');const b=document.getElementById('install-banner');if(b)b.remove();}

/* ===== Historique des versions ===== */
function _buildVersionPanel(cl){
  if(!document.body||typeof document.body.insertAdjacentHTML!=='function')return;
  const latest=cl[0]||{build:'—',date:'—'};
  document.body.insertAdjacentHTML('beforeend',`
<div id="ver-ov" onclick="if(event.target===this)closeVersionPanel()">
  <div class="ver-sheet">
    <div class="ver-handle"></div>
    <div class="ver-title">Historique des versions</div>
    <div class="ver-sub">Tap un build pour le détail · Rollback → me demander le SHA</div>
    <div class="ver-list">
    ${cl.map((b,i)=>`<div class="ver-item ${i===0?'ver-latest':''}">
      <div class="ver-hd" onclick="this.nextElementSibling.classList.toggle('ver-open')">
        <div><div class="ver-build">Build ${b.build} <span class="ver-tag">${b.tag}</span></div>
        <div class="ver-date">${b.date} · SHA ${b.sha}</div></div>
        <span class="ver-arr">›</span>
      </div>
      <div class="ver-feats">
        ${b.items.map(f=>`<div class="ver-feat">· ${f}</div>`).join('')}
        <div class="ver-sha-row">SHA : <code>${b.sha}</code></div>
      </div>
    </div>`).join('')}
    </div>
    <button class="ver-close" onclick="closeVersionPanel()">Fermer</button>
  </div>
</div>`);
}
function openFormeHelp(){
  const o=document.getElementById('forme-help-ov');
  if(o){o.classList.add('open');o.scrollTop=0;}
}
function closeFormeHelp(){const o=document.getElementById('forme-help-ov');if(o)o.classList.remove('open');}
function initFormeHelp(){
  if(!document.body||typeof document.body.insertAdjacentHTML!=='function')return;
  document.body.insertAdjacentHTML('beforeend',`
<div id="forme-help-ov">
  <div class="fh-topbar">
    <div class="fh-topbar-title">Score de forme · Comment ça marche ?</div>
    <button class="fh-close-top" onclick="closeFormeHelp()">✕</button>
  </div>
  <div class="fh-body">
    <div class="fh-intro">Un seul chiffre chaque matin pour savoir où tu en es. Il synthétise automatiquement 4 indicateurs de ton entraînement récent.</div>
    <div class="fh-sec">L'échelle de 0 à 100</div>
    <div class="fh-scale">
      <div class="fh-s-item"><div class="fh-dot" style="background:var(--primary)"></div><div><strong>82–100 · Excellent</strong> — Tu es en forme, tu peux attaquer une séance qualité sans hésiter.</div></div>
      <div class="fh-s-item"><div class="fh-dot" style="background:var(--ok)"></div><div><strong>68–81 · Bon</strong> — Paramètres dans la norme. Suis le plan tel quel.</div></div>
      <div class="fh-s-item"><div class="fh-dot" style="background:var(--warn)"></div><div><strong>52–67 · Vigilance</strong> — Quelque chose mérite attention. Tape sur la barre pour identifier le point faible.</div></div>
      <div class="fh-s-item"><div class="fh-dot" style="background:var(--danger)"></div><div><strong>0–51 · Alerte</strong> — Privilégie le repos ou un EF très léger. Ne force pas une qualité.</div></div>
    </div>
    <div class="fh-sec">Les 4 composantes</div>
    <div class="fh-comps">
      <div class="fh-comp"><div class="fh-c-head">Fraîcheur <span>35 %</span></div><div class="fh-c-txt">Ta <strong>fatigue résiduelle</strong> aujourd'hui. Chaque séance produit une charge égale à <strong>ton RPE ressenti multiplié par sa durée</strong> (méthode Foster), qui s'estompe progressivement les jours suivants : une séance dure pèse encore lourd à J+1, presque plus à J+7.<br><br>C'est la composante clé pour répondre à « est-ce que je peux forcer aujourd'hui ? ». Elle est comparée à <strong>ta propre médiane</strong> : 100 % = ta fatigue habituelle, 200 % = deux fois ta normale.<br><br><em>Avant, elle comptait seulement les jours de repos : au lendemain d'un marathon elle affichait le même score qu'au lendemain d'un footing. Le RPE corrige exactement ça.</em></div></div>
      <div class="fh-comp"><div class="fh-c-head">ACWR <span>25 %</span></div><div class="fh-c-txt">Rapport entre ta charge des <strong>7 derniers jours</strong> et ta moyenne sur <strong>28 jours</strong>, en fenêtre glissante. Zone optimale entre 0,8 et 1,3 : tu progresses sans monter trop vite.<br><br><em>Avant, le calcul se faisait par semaine calendaire : une semaine à peine commencée était comparée à des semaines complètes, ce qui faisait chuter le score chaque lundi pour le faire remonter le dimanche.</em></div></div>
      <div class="fh-comp"><div class="fh-c-head">Adhérence <span>20 %</span></div><div class="fh-c-txt">Part des séances réalisées sur les deux dernières semaines. Seules les séances <strong>déjà échues</strong> sont comptées — celles encore à venir dans la semaine en cours ne pénalisent pas.</div></div>
      <div class="fh-comp"><div class="fh-c-head">Efficience <span>20 %</span></div><div class="fh-c-txt">Tendance de ton allure sur les footings faciles. Si tu cours plus vite à effort égal, ton moteur aérobie progresse.</div></div>
    </div>
    <div class="fh-note">Le score est un <strong>composite</strong> : il répond à « comment se passe mon entraînement », pas seulement à « suis-je fatigué ». Au lendemain d'une grosse sortie, l'ACWR et l'adhérence peuvent rester excellents alors que la fraîcheur s'effondre. <strong>Regarde toujours la composante Fraîcheur et le message du jour</strong> avant de décider d'une séance de qualité.</div>
    <div class="fh-note">Tape directement sur la barre "Forme du jour" pour voir le détail de chaque composante avec tes valeurs du jour en temps réel.</div>
    <div class="fh-note" style="background:var(--ok-fond);color:var(--ok-deux)">L'objectif à long terme : maintenir le score au-dessus de 75 sur les semaines de charge, et au-dessus de 80 pendant les allègements. Le trend (↑ ↓ →) te dit si tu vas dans le bon sens.</div>
  </div>
</div>`);}

/* Le panneau de versions (200 Ko de changelog) n'est plus construit au demarrage :
   la liste est chargee et le panneau cree a la premiere ouverture. */
async function openVersionPanel(){
  if(!document.getElementById('ver-ov')){
    let cl;
    try{cl=await loadChangelog();}
    catch(e){alert('Historique indisponible hors connexion. Réessaie une fois en ligne.');return;}
    _buildVersionPanel(cl);
  }
  const o=document.getElementById('ver-ov');
  if(o)requestAnimationFrame(function(){o.classList.add('open');});
}
function closeVersionPanel(){const o=document.getElementById('ver-ov');if(o)o.classList.remove('open');}

function checkAutoSync(){
  const today=new Date();today.setHours(0,0,0,0);
  const yest=new Date(today);yest.setDate(today.getDate()-1);
  const curWk=semPlan(today);
  for(const wk of[curWk,curWk-1]){
    for(const s of(SEANCES_BY_WEEK[wk]||[])){
      if(!s.date||s.opt)continue;
      const d=new Date(s.date+'T00:00:00');
      /* Une seance loggee en PARTIEL est loggee : elle ne doit pas declencher
         l alerte. Le fractionne du 04/08, interrompu en canicule a 6 repetitions
         sur 8, etait enregistre en partiel et l accueil affichait quand meme
         "Seance hier non loggee" -- une alerte qui contredit la realite est
         ce qui casse le plus la confiance dans l outil. */
      var _st=s.realise&&s.realise.statut;
      if((+d===+today||+d===+yest)&&!(_st==='fait'||_st==='partiel')){
        const k='as_'+s.id;if(_lsGet(k))continue;
        const hero=document.getElementById('hero-plan');if(!hero)return;
        const bar=document.createElement('div');bar.className='as-bar';
        const when=+d===+today?"aujourd'hui":'hier';
        /* Barre "seance non loggee" retiree de l'accueil : elle occupait
           81 px pour redire ce que la carte du jour affiche deja juste
           au-dessus, avec le meme bouton d'action. */
        return;
        bar.innerHTML=`<div class="as-ico"></div><div class="as-txt"><strong>Séance ${when} non loggée</strong> — S${wk} ${s.titre}</div><button class="as-btn" onclick="ouvrirQuickLog(${wk},${s.id})">Logger</button><button class="as-x" onclick="_lsSet('${k}','1');this.parentElement.remove()">✕</button>`;
        hero.insertAdjacentElement('afterend',bar);return;
      }
    }
  }
}

/* ===================================================================
   PALMARÈS — Historique des courses officielles
   =================================================================== */
function _wrappedData(){
  // Chiffres de la saison, calculés depuis les vraies séances loggées.
  const done=[];
  Object.entries(SEANCES_BY_WEEK).forEach(([wk,ss])=>ss.forEach(s=>{
    if(s.realise&&(s.realise.statut==='fait'||s.realise.statut==='partiel'))done.push(s);
  }));
  const km=Math.round(done.reduce((a,s)=>a+(s.realise.km||0),0));
  const dplus=Math.round(done.reduce((a,s)=>a+(s.realise.elevation_gain||0),0));
  const longest=done.reduce((mx,s)=>(s.realise.km||0)>mx.km?{km:s.realise.km,titre:s.titre}:mx,{km:0,titre:''});
  const pr=done.reduce((a,s)=>a+(parseInt(s.realise.pr,10)||0),0);
  let min=0;done.forEach(s=>{if(s.realise.km>0)min+=_sessionMin(s.realise.temps)||0;});
  const streak=(typeof _computeStreak==='function')?_computeStreak():0;
  /* « sortie » = seance courue avec kilometrage : meme definition que le compteur de l'accueil (les seances de PPG ou de mobilite ne comptent pas) */
  return {n:done.filter(function(s){return s.realise.km>0;}).length,km:km,dplus:dplus,longest:longest,pr:pr,heures:Math.round(min/60),streak:streak};
}
function _wrIco(n){var P={course:'<path d="M3 16.5h15.5a2.5 2.5 0 0 0 2.5-2.5c0-1.2-.9-2-2-2.3l-4.5-1.2L11 6H8.5L8 8.5 5 8 3 13z"/><path d="M3 19h18"/>',
  route:'<path d="M4 20 9 4M20 20 15 4M12 6v2M12 11v2M12 16v2"/>',trail:'<path d="m3 20 6.5-11 4 6.5 2.5-3.5L21 20z"/>',chrono:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 2.5h4M18.5 6.5l1.5-1.5"/>',
  medaille:'<circle cx="12" cy="15" r="5.5"/><path d="M8.5 10.5 6 3h4l2 4 2-4h4l-2.5 7.5"/>',serie:'<path d="M12 21c4 0 6.5-2.6 6.5-6.2 0-3.4-2.4-5.3-3.5-8.3-.7 2-1.8 3-3 3.6C12.6 7.4 11.4 4.6 9 3c.4 3.5-3.5 5.6-3.5 10.2C5.5 18.1 8.2 21 12 21z"/>',
  drapeau:'<path d="M5 21V4"/><path d="M5 4h11l-2 3 2 3H5"/>'};return '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(P[n]||'')+'</svg>';}
function _wrFin(){var c=(RACES||[]).filter(function(r){return _joursAvant(r.date)>0;}).sort(function(a,b){return a.date.localeCompare(b.date);})[0];
  return {bg:'',ico:'drapeau',big:c?_acEsc(_acCourtCourse(c)):'À suivre',unit:'',sub:c?'Prochain chapitre : '+_acEsc(_acNomCourse(c))+', dans '+_joursAvant(c.date)+' jours.':'À toi de choisir le prochain chapitre.',isFinal:true};}
function openWrapped(){
  const d=_wrappedData();
  const eiffel=(d.dplus/330).toFixed(1); // Tour Eiffel = 330m
  const paris=Math.round(d.km/2.4); // longueur approx d'un tour du périph parisien ~35km... on prend un repère parlant: distance Lyon->? Simplifions: équiv. en % d'un marathon
  const marathons=(d.km/42.195).toFixed(1);
  const cards=[
    {bg:'',ico:'course',big:d.n,unit:'sorties',sub:'C\u2019est parti pour ta saison en chiffres, depuis juin 2026'},
    {bg:'',ico:'route',big:d.km,unit:'km parcourus',sub:'Soit '+marathons+' marathons bout \u00e0 bout'},
    {bg:'',ico:'trail',big:d.dplus,unit:'m\u00e8tres de D+',sub:eiffel+'\u00d7 la Tour Eiffel, grimp\u00e9s avec les jambes'},
    {bg:'',ico:'chrono',big:d.heures,unit:'heures d\u2019effort',sub:'De transpiration bien plac\u00e9e'},
    {bg:'',ico:'medaille',big:d.pr,unit:'records battus',sub:'Des segments et des perfos qui tombent'},
    {bg:'',ico:'serie',big:d.streak,unit:'semaines d\u2019affil\u00e9e',sub:'La r\u00e9gularit\u00e9, ton vrai super-pouvoir'},
    _wrFin()
  ];
  let idx=0;
  const old=document.getElementById('wrapped-ov');if(old)old.remove();
  const ov=document.createElement('div');ov.id='wrapped-ov';ov.className='wrapped-ov';
  ov.innerHTML=`<div class="wr-bars"></div><button class="wr-close" onclick="_wrappedClose()" aria-label="Fermer">✕</button><div class="wr-stage"></div><div class="wr-hint">Touche pour continuer</div>`;
  document.body.appendChild(ov);
  const bars=ov.querySelector('.wr-bars');
  bars.innerHTML=cards.map((_,i)=>`<div class="wr-bar"><div class="wr-bar-fill" data-b="${i}"></div></div>`).join('');
  const stage=ov.querySelector('.wr-stage');
  requestAnimationFrame(()=>ov.classList.add('show'));
  function render(i){
    const c=cards[i];
    stage.style.background='';
    stage.innerHTML=`<div class="wr-card ${c.isFinal?'wr-final':''}">
      <div class="wr-ico" aria-hidden="true">${_wrIco(c.ico)}</div>
      <div class="wr-big">${c.big}</div>
      ${c.unit?`<div class="wr-unit">${c.unit}</div>`:''}
      <div class="wr-sub">${c.sub}</div>
      ${c.isFinal?'<button class="wr-share" onclick="event.stopPropagation();_wrappedClose()">Terminer</button>':''}
    </div>`;
    // barres de progression
    ov.querySelectorAll('.wr-bar-fill').forEach((f,bi)=>{f.style.width=bi<i?'100%':bi===i?'100%':'0%';f.style.transition=bi===i?'width 3.4s linear':'none';});
  }
  render(0);
  let timer=setTimeout(next,3600);
  function next(){clearTimeout(timer);if(!document.body.contains(ov))return;idx++;if(idx>=cards.length){return;}render(idx);if(idx<cards.length-1)timer=setTimeout(next,3600);}
  ov._stopTimer=()=>clearTimeout(timer);
  stage.onclick=()=>{if(idx<cards.length-1){next();}};
}
function _wrappedClose(){const ov=document.getElementById('wrapped-ov');if(!ov)return;if(ov._stopTimer)ov._stopTimer();ov.classList.remove('show');setTimeout(()=>ov.remove(),300);}
function renderPalmares(){
  /* lot 5 : Courses en blanc et orange — saison en chiffres, à venir, passées ; aucun emoji, pas de liseré de couleur par course */
  const el=document.getElementById('palmares-contenu');if(!el)return;
  const P=(typeof PALMARES!=='undefined'?PALMARES:DATA.PALMARES)||[];
  const types={'trail':'Trail','trail_nuit':'Trail de nuit','route':'Route','semi':'Semi-marathon','marathon':'Marathon'};
  const totalKm=P.reduce((a,p)=>a+p.distance,0),totalDplus=P.reduce((a,p)=>a+(p.dplus||0),0);
  const _wd=(typeof _wrappedData==='function')?_wrappedData():{n:0,km:0,dplus:0};
  const _moisC=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const _up=((typeof RACES!=='undefined'?RACES:(typeof DATA!=='undefined'&&DATA.RACES))||[]).map(r=>{const d=new Date(r.date+'T12:00:00');return{r:r,nom:r.nom,dossier:r.dossier,d:d,dn:_joursAvant(r.date)};}).filter(r=>r.dn>=0).sort((a,b)=>a.dn-b.dn);
  const aVenir=_up.length?`<section class="ac-carte" aria-labelledby="crs-av"><h2 class="ac-h2" id="crs-av">À venir</h2>`+_up.map((r,i)=>(i?'<div class="ac-sep ac-sep16"></div>':'')
    +`<button type="button" class="ac-course crs-up"${r.dossier?` onclick="ouvrirDossier('${r.dossier}')"`:''} aria-label="${_acEsc(_acNomCourse(r))}, dans ${r.dn} jours${r.dossier?', ouvrir le dossier de course':''}">`
    +`<span class="ac-min"><span class="ac-course-n">${_acEsc(_acNomCourse(r))}</span><span class="ac-course-s">${_acEsc(_acCourseSous(r.r))}</span>${r.dossier?'<span class="crs-dos">Dossier de course ›</span>':''}</span>`
    +`<span class="ac-jn${i?'':' prem'}" aria-hidden="true">J-${r.dn}</span></button>`).join('')+`</section>`:'';
  const passees=P.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(p=>{
    const d=new Date(p.date+'T12:00:00'),ds=d.getDate()+' '+_moisC[d.getMonth()]+' '+d.getFullYear();
    const puces=[`${String(p.distance).replace('.',',')} km`,p.dplus!=null?`D+ ${p.dplus} m`:null,p.fc_moy?`FC ${p.fc_moy}/${p.fc_max}`:null,p.meteo?_sansEmoji(p.meteo):null].filter(Boolean).map(x=>`<span class="ac-puce ne">${_acEsc(x)}</span>`).join('')
      +(p.classement_gen?`<span class="ac-puce or">#${p.classement_gen}${p.total_finishers?' / '+p.total_finishers:''}</span>`:'')+(p.classement_cat?`<span class="ac-puce ok">#${p.classement_cat} cat.</span>`:'');
    return `<article class="crs-p"><div class="crs-p-t"><div class="ac-min"><p class="ac-lb">${types[p.type]||_acEsc(p.type)} · ${ds}</p><h3 class="crs-p-n">${_acEsc(p.nom)}</h3><p class="crs-p-l">${_acEsc(p.lieu||'')}</p></div>`
      +`<div class="crs-p-c"><p class="ac-n">${_acEsc(p.temps||'—')}</p>${p.allure?`<p class="ac-lb">${_acEsc(p.allure)}/km</p>`:''}</div></div>`
      +`<div class="fs-puces crs-p-puces">${puces}</div>${p.chaussures?`<p class="crs-p-ch">${_acIco('chaussure',16)}${_acEsc(_sansEmoji(p.chaussures))}</p>`:''}`
      +(p.bilan?`<details class="fs-revue crs-bilan"><summary>Le bilan${_acIco('fleche',18)}</summary><div class="rev-coach">${p.bilan}</div></details>`:'')+`</article>`;}).join('');
  el.innerHTML=`<div class="crs-page"><header class="vue-tete"><p class="ac-lb">À venir et passées</p><h1 class="vue-titre">Courses</h1></header>`
    +`<button type="button" class="ac-carte wr-launch" onclick="openWrapped()"><span class="wrl-ico" aria-hidden="true">${_acIco('rewind',20)}</span><span class="wrl-txt"><span class="wrl-t1">Ta saison en chiffres</span><span class="wrl-t2">${_wd.n} sorties du plan · ${_acNb(_wd.km)} km · ${_acNb(_wd.dplus)} m D+</span></span><span class="wrl-go" aria-hidden="true">›</span></button>`
    +aVenir
    +`<section class="ac-carte" aria-labelledby="crs-pa"><h2 class="ac-h2" id="crs-pa">Passées</h2><div class="ac-chiffres crs-tot">`
    +`<div><p class="ac-lb">Courses</p><p class="ac-n ac-n28">${P.length}</p></div><div><p class="ac-lb">Km courus</p><p class="ac-n ac-n28">${_acNb(totalKm)}</p></div><div><p class="ac-lb">D+ cumulé</p><p class="ac-n ac-n28">${_acNb(totalDplus)}<span class="ac-u">m</span></p></div></div>`
    +passees+`</section><p class="note-foot crs-note">Classements à compléter après chaque course.</p></div>`;
}

/* ===================================================================
   COCKPIT — Dashboard analytique complet
   =================================================================== */
const _CK={
  VOL:{
  2:{w:["S27","S28"],p:[null,null],a:[53.4,11.0]},
  4:{w:["S25","S26","S27","S28"],p:[null,null,null,null],a:[56.6,21.9,53.4,11.0]},
  8:{w:["S21","S22","S23","S24","S25","S26","S27","S28"],p:[null,null,null,null,null,null,null,null],a:[70.4,35.2,55.9,36.4,56.6,21.9,53.4,11.0]},
  12:{w:["S17","S18","S19","S20","S21","S22","S23","S24","S25","S26","S27","S28"],p:[null,null,null,null,null,null,null,null,null,null,null,null],a:[56.4,53.1,38.7,8.4,70.4,35.2,55.9,36.4,56.6,21.9,53.4,11.0]}
},
  RE:{
  2:{w:["S27","S28"],v:[889,106]},
  4:{w:["S25","S26","S27","S28"],v:[531,116,889,106]},
  8:{w:["S21","S22","S23","S24","S25","S26","S27","S28"],v:[818,365,901,255,531,116,889,106]},
  12:{w:["S17","S18","S19","S20","S21","S22","S23","S24","S25","S26","S27","S28"],v:[410,542,418,85,818,365,901,255,531,116,889,106]}
},
  ACWR:{
  2:{w:["S27","S28"],v:[1.25,0.67]},
  4:{w:["S25","S26","S27","S28"],v:[0.95,0.56,1.25,0.67]},
  8:{w:["S21","S22","S23","S24","S25","S26","S27","S28"],v:[1.13,0.9,1.3,0.84,0.95,0.56,1.25,0.67]},
  12:{w:["S17","S18","S19","S20","S21","S22","S23","S24","S25","S26","S27","S28"],v:[0.91,0.94,0.84,0.47,1.13,0.9,1.3,0.84,0.95,0.56,1.25,0.67]}
},
  DPLUS:{
  2:{w:["S25","S26"],v:[208,43]},
  4:{w:["S23","S24","S25","S26"],v:[1913,136,208,43]},
  8:{w:["S19","S20","S21","S22","S23","S24","S25","S26"],v:[1429,198,2165,799,1913,136,208,43]},
  12:{w:["S15","S16","S17","S18","S19","S20","S21","S22","S23","S24","S25","S26"],v:[600,740,366,836,1429,198,2165,799,1913,136,208,43]}
},
  Z2:{
  2:{w:["S25","S26"],v:[268,66]},
  4:{w:["S23","S24","S25","S26"],v:[71,122,268,66]},
  8:{w:["S19","S20","S21","S22","S23","S24","S25","S26"],v:[128,0,206,151,71,122,268,66]},
  12:{w:["S15","S16","S17","S18","S19","S20","S21","S22","S23","S24","S25","S26"],v:[248,344,318,61,128,0,206,151,71,122,268,66]}
},
  DC:{
  2:{w:["S25","S26"],v:[30.4,11.3]},
  4:{w:["S23","S24","S25","S26"],v:[0,20.4,30.4,11.3]},
  8:{w:["S19","S20","S21","S22","S23","S24","S25","S26"],v:[10.5,0,0,4.0,0,20.4,30.4,11.3]},
  12:{w:["S15","S16","S17","S18","S19","S20","S21","S22","S23","S24","S25","S26"],v:[12.0,0,10.3,10.7,10.5,0,0,4.0,0,20.4,30.4,11.3]}
},
  PACE:{
  2:{w:["S25","S26"],ef:[346,353],am:[321,null],se:[null,null]},
  4:{w:["S23","S24","S25","S26"],ef:[352,359,346,353],am:[343,322,321,null],se:[590,null,null,null]},
  8:{w:["S19","S20","S21","S22","S23","S24","S25","S26"],ef:[326,null,583,441,352,359,346,353],am:[811,359,409,326,343,322,321,null],se:[null,null,283,null,590,null,null,null]},
  12:{w:["S15","S16","S17","S18","S19","S20","S21","S22","S23","S24","S25","S26"],ef:[381,346,339,340,326,null,583,441,352,359,346,353],am:[331,318,null,364,811,359,409,326,343,322,321,null],se:[null,null,null,null,null,null,283,null,590,null,null,null]}
},
  FCZ:{
  2:[["Z1","#16a34a",10],["Z2","#16a34a",58],["Z3","#CA8A04",22],["Z4+","#DC2626",10]],
  4:[["Z1","#16a34a",10],["Z2","#16a34a",58],["Z3","#CA8A04",22],["Z4+","#DC2626",10]],
  8:[["Z1","#16a34a",10],["Z2","#16a34a",58],["Z3","#CA8A04",22],["Z4+","#DC2626",10]],
  12:[["Z1","#16a34a",10],["Z2","#16a34a",58],["Z3","#CA8A04",22],["Z4+","#DC2626",10]]
},
  CAD:{
  2:{w:["S25","S26"],v:[172,172]},
  4:{w:["S23","S24","S25","S26"],v:[162,172,172,172]},
  8:{w:["S19","S20","S21","S22","S23","S24","S25","S26"],v:[152,168,156,166,162,172,172,172]},
  12:{w:["S15","S16","S17","S18","S19","S20","S21","S22","S23","S24","S25","S26"],v:[167,171,172,171,152,168,156,166,162,172,172,172]}
},
  RUNS:[
    {id:"18967988695",title:"Sortie longue Saône-Rhône",date:"Jeu 18 juin",type:"#CA8A04",km:16.0,al:"5:32",re:156,fcm:151,fcx:171,cad:173,dp:52,cal:1249,hasStreams:true},
    {id:"18955432704",title:"AM marathon 10km",date:"Mar 17 juin",type:"#F4561D",km:10.1,al:"5:21",re:169,fcm:165,fcx:181,cad:169,dp:35,cal:816,hasStreams:true},
    {id:"18939731283",title:"Footing facile",date:"Lun 16 juin",type:"#16a34a",km:10.1,al:"5:56",re:58,fcm:140,fcx:167,cad:173,dp:40,cal:788,hasStreams:false},
    {id:"19018847549",title:"Footing facile + lignes droites",date:"Lun 22 juin",type:"#16a34a",km:11.3,al:"5:53",re:105,fcm:148,fcx:169,cad:172,dp:43,cal:885,hasStreams:true},
    {id:"18810734775",title:"Trail des Gypaètes (Circaète 29km)",date:"Sam 6 juin",type:"#F4561D",km:29.8,al:"9:50",re:696,fcm:152,fcx:178,cad:146,dp:1662,cal:3191,hasStreams:true}
  ],
  STREAMS:{
  "18967988695":{hr:[109,133,139,138,127,153,157,152,145,157,158,143,146,144,148,149,145,146,150,147,144,142,143,139,142,144,147,141,151,153,150,151,146,149,154,155,150,153,152,149,160,153,154,148,150,153,150,153,154,148,152,166,166,162,166,164,162,169,170,169]},
  "18955432704":{hr:[95,140,150,143,147,145,150,156,155,154,158,150,154,153,162,157,163,163,171,168,171,166,166,167,169,169,167,167,168,169,172,167,172,167,166,172,171,169,170,168,174,173,170,171,176,169,171,171,179,176,174,174,170,170,172,172,174,175,178,174]},
  "18810734775":{hr:[111,172,178,177,164,168,173,172,162,172,159,159,159,167,157,160,167,154,167,163,174,175,169,166,165,166,170,154,168,175,163,171,166,172,132,164,160,157,153,108,160,160,148,152,155,127,149,155,150,161,154,154,146,149,141,148,136,151,151,168]},
  "19018847549":{hr:[93,134,140,137,139,137,133,147,146,152,143,151,148,158,155,148,142,148,148,148,149,155,146,146,144,146,148,148,146,150,142,145,146,143,145,142,148,146,147,139,155,147,143,141,156,152,142,158,161,157,162,158,156,160,167,152,145,146,149,155]}
}
};;
let _ckWin=8;
/* PMC — Performance Management Chart (Sprint C) */
/* CTL (42 jours) et ATL (7 jours) calculées JOUR PAR JOUR depuis janvier 2026, puis lues à la fin de chaque semaine
   affichée. Avant (audit du 31/12/2026) : le calcul repartait de la première semaine de la fenêtre, et la même
   fitness valait 42, 47, 35 ou 61 selon le bouton choisi. */
function _pmcJours(){
  const J=864e5,lun0=new Date(2025,11,29),auj=new Date();auj.setHours(0,0,0,0);
  const n=Math.round((auj-lun0)/J)+1,re=new Array(Math.max(n,1)).fill(0),premSem=Math.min.apply(null,Object.keys(SEANCES_BY_WEEK).map(Number));
  (HIST||[]).forEach(h=>{const w=+String(h.sem).slice(1);if(w<premSem)for(let d=0;d<7;d++){const i=(w-1)*7+d;if(i<n)re[i]=h.re/7;}});
  Object.values(SEANCES_BY_WEEK).flat().forEach(s=>{if(!_estCourue(s)||!s.date)return;const i=Math.round((new Date(s.date+'T00:00:00')-lun0)/J);if(i>=0&&i<n)re[i]+=_reFromSeance(s);});
  let c=re.slice(0,28).reduce((a,b)=>a+b,0)/28,a=c;const out=[];
  re.forEach(x=>{c+=(x-c)/42;a+=(x-a)/7;out.push([c,a]);});
  return out;
}
function _pmcCompute(win){
  const re=_CK.RE[win];if(!re)return[];
  const j=_pmcJours();
  return re.w.map(l=>{const w=+String(l).replace('S',''),v=j[Math.max(0,Math.min(j.length-1,(w-1)*7+6))],ctl=+v[0].toFixed(1),atl=+v[1].toFixed(1);
    return{wk:l,ctl:ctl,atl:atl,tsb:+(ctl-atl).toFixed(1)};});
}
function _pmcRender(win){
  const data=_pmcCompute(win);if(!data.length)return;
  const svg=document.getElementById('ckPMC');if(!svg)return;
  const W=svg.parentElement?.offsetWidth||320,H=90;
  const pl=6,pr=28,pt=8,pb=18,cw=W-pl-pr,ch=H-pt-pb;
  const allV=[...data.map(d=>d.ctl),...data.map(d=>d.atl)];
  const yMax=Math.max(...allV)*1.15,yMin=0;
  const tMax=Math.max(10,...data.map(d=>Math.abs(d.tsb)))*1.5;
  const n=data.length;
  const xS=i=>pl+i/(n-1)*cw,yS=v=>pt+ch-(v-yMin)/(yMax-yMin)*ch,tS=v=>pt+ch/2-v/tMax*(ch/2);
  const bars=data.map((d,i)=>{const x=xS(i)-cw/(n*2.2),w=Math.max(1,cw/n*0.75);const h=Math.abs(d.tsb)/tMax*(ch/2);const y=d.tsb>=0?tS(d.tsb):pt+ch/2;return`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${d.tsb>=0?'rgba(34,197,94,.3)':'rgba(220,38,38,.2)'}" rx="1"/>`;}).join('');
  const zy=(pt+ch/2).toFixed(1);
  const cP='M'+data.map((d,i)=>`${xS(i).toFixed(1)},${yS(d.ctl).toFixed(1)}`).join('L');
  const aP='M'+data.map((d,i)=>`${xS(i).toFixed(1)},${yS(d.atl).toFixed(1)}`).join('L');
  const lbls=data.map((d,i)=>(i===0||i===n-1||i===Math.floor(n/2))?`<text x="${xS(i).toFixed(1)}" y="${H-2}" text-anchor="middle" font-size="11" fill="#6B6B74">${semDate(d.wk)}</text>`:'').join('');
  const last=data[n-1];
  const endLbls=`<text x="${(pl+cw+3).toFixed(1)}" y="${yS(last.ctl).toFixed(1)}" font-size="11" fill="#C2410C">${last.ctl.toFixed(0)}</text><text x="${(pl+cw+3).toFixed(1)}" y="${yS(last.atl).toFixed(1)}" font-size="11" fill="#8F5A07">${last.atl.toFixed(0)}</text><text x="${(pl+cw+3).toFixed(1)}" y="${tS(last.tsb).toFixed(1)}" font-size="11" fill="${last.tsb>=0?'#166534':'#B91C1C'}">${last.tsb>=0?'+':''}${last.tsb.toFixed(0)}</text>`;
  svg.innerHTML=`${bars}<line x1="${pl}" y1="${zy}" x2="${pl+cw}" y2="${zy}" stroke="rgba(107,107,116,.3)" stroke-dasharray="3,3" stroke-width="1"/><path d="${cP}" stroke="#F4561D" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="${aP}" stroke="#CA8A04" stroke-width="1.5" fill="none" stroke-linejoin="round" stroke-dasharray="4,2"/>${lbls}${endLbls}`;
  const wrap=document.getElementById('ckPMCW');if(!wrap)return;
  wrap.onpointermove=ev=>{const r=wrap.getBoundingClientRect(),idx=Math.max(0,Math.min(n-1,Math.round((ev.clientX-r.left-pl)/cw*(n-1))));const d=data[idx];const tt=document.getElementById('ckPMCT');if(tt)tt.textContent=`${d.wk} · Fitness ${d.ctl.toFixed(0)} · Fatigue ${d.atl.toFixed(0)} · Forme ${d.tsb>=0?'+':''}${d.tsb.toFixed(0)}`;};
  wrap.onpointerleave=()=>{const tt=document.getElementById('ckPMCT');if(tt)tt.textContent='glisse pour voir les valeurs';};
  const s=document.getElementById('ckPMC-sub');if(s)s.textContent=`Fitness ${last.ctl.toFixed(0)} · Fatigue ${last.atl.toFixed(0)} · Forme ${last.tsb>=0?'+':''}${last.tsb.toFixed(0)}`;
}
function _ckSmin(s){if(s==null)return'—';const m=Math.floor(s/60),x=Math.round(s%60);return m+':'+(x<10?'0':'')+x;}
function _ckXL(id,weeks){const el=document.getElementById(id);if(!el)return;el.innerHTML='';const n=weeks.length;const show=n<=4?weeks.map((_,i)=>i):[0,Math.floor(n/3),Math.floor(2*n/3),n-1];weeks.forEach((wk,i)=>{const sp=document.createElement('span');sp.textContent=show.includes(i)?(/^S\d+$/.test(wk)?semDate(wk):wk):'';el.appendChild(sp);});}
function _ckBar(svgId,wrapId,ttId,xlId,data,opt){
  opt=opt||{};const H=opt.h||90,n=data.w.length,gap=300/n,bw=gap*0.6;
  const vals=data.v||data.a;const mx=Math.max(...vals.filter(x=>x!=null),(data.p?Math.max(...data.p):0));
  let s='';data.w.forEach((wk,i)=>{const x=i*gap+gap*0.2;
    if(opt.ref&&data.p){const ph=data.p[i]/mx*(H-12);s+=`<rect class="tr-b" style="--i:${i}" x="${x}" y="${H-ph}" width="${bw}" height="${ph}" rx="2" fill="${opt.col||'#F4561D'}" opacity="0.2"/>`;}
    const v=vals[i];if(v==null)return;const h=v/mx*(H-12);
    let c=opt.col||'#F4561D';
    if(opt.thr)c=v>opt.thr[1]?'#DC2626':v>opt.thr[0]?'#CA8A04':'#16a34a';
    if(opt.ref&&data.p)c=v>=data.p[i]?'#F4561D':'#DC2626';
    s+=`<rect class="ck-bar-${svgId} tr-b" style="--i:${i}" data-i="${i}" x="${x}" y="${H-h}" width="${bw}" height="${h}" rx="2" fill="${c}"/>`;});
  const svg=document.getElementById(svgId);if(!svg)return;svg.setAttribute('viewBox',`0 0 300 ${H}`);svg.innerHTML=s;
  if(typeof _trace==='function')_trace(svg);
  _ckXL(xlId,data.w);
  const tt=document.getElementById(ttId),wrap=document.getElementById(wrapId);if(!tt||!wrap)return;
  svg.querySelectorAll('.ck-bar-'+svgId).forEach(b=>{b.addEventListener('click',()=>{
    const i=+b.dataset.i;const v=vals[i];
    tt.innerHTML=`<div style="font-size:var(--t-data);color:var(--texte-trois)">${data.w[i]}</div><div style="font-size:13px;font-weight:700">${v==null?'—':v}${opt.unit||''}</div>`+(opt.ref&&data.p?`<div style="font-size:var(--t-data);color:var(--texte-trois)">prévu ${data.p[i]}</div>`:'');
    const r=b.getBoundingClientRect(),wr=wrap.getBoundingClientRect();
    tt.style.left=Math.min(Math.max(r.left-wr.left,0),wr.width-80)+'px';tt.style.top='-4px';tt.classList.add('show');
    clearTimeout(tt._t);tt._t=setTimeout(()=>tt.classList.remove('show'),2200);
  });});
}
function _ckLine(svgId,wrapId,ttId,xlId,weeks,series,fmt,opt){
  opt=opt||{};const H=opt.h||90,n=weeks.length;
  if(!n)return;
  // garde-fou : ne garder que les series ayant un tableau .v exploitable
  series=(series||[]).filter(s=>s&&Array.isArray(s.v));
  // CORRECTIF 23/09 : quand aucune valeur n'existe sur la periode (ex. Decouplage
  // cardiaque sur une semaine sans sortie longue "fiable"), la fonction rendait
  // un retour silencieux qui laissait le SVG dans son etat precedent (souvent
  // vide) -- indiscernable d'un bug pour l'utilisateur comme pour l'audit. On
  // affiche desormais explicitement l'absence de donnee.
  const allV=series.length?series.flatMap(s=>s.v.filter(x=>x!=null)):[];
  if(!series.length||!allV.length){
    const svg=document.getElementById(svgId);
    if(svg){svg.setAttribute('viewBox',`0 0 300 ${H}`);
      svg.innerHTML=`<text x="150" y="${H/2}" text-anchor="middle" dominant-baseline="middle" font-size="11" fill="#6B6B74">Pas de donnée fiable sur cette période</text>`;}
    _ckXL(xlId,weeks);
    return;
  }
  let mn=Math.min(...allV),mx=Math.max(...allV);const pad=(mx-mn)*0.15||5;mn-=pad;mx+=pad;
  const xs=weeks.map((_,i)=>10+i*((300-20)/Math.max(1,n-1)));
  const ym=v=>H-10-((v-mn)/(mx-mn)*(H-20));
  let defs='',paths='',zones='';
  const clipId=`ck-clip-${svgId}`;defs+=`<clipPath id="${clipId}"><rect x="0" y="0" width="300" height="${H}"/></clipPath>`;
  if(opt.zones)opt.zones.forEach(z=>{const y1=ym(Math.min(z[1],mx+pad)),y2=ym(Math.max(z[0],mn-pad));zones+=`<rect x="0" y="${Math.max(0,y1).toFixed(1)}" width="300" height="${Math.max(0,y2-y1).toFixed(1)}" fill="${z[2]}" opacity="0.06" clip-path="url(#${clipId})"/>`;});
  series.forEach((s,si)=>{
    const c=s.v.map((v,i)=>v==null?null:[xs[i],ym(v)]).filter(Boolean);if(!c.length)return;
    const line=c.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
    if(opt.fill!==false){defs+=`<linearGradient id="ckG${svgId}${si}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${s.color}" stop-opacity="0.2"/><stop offset="100%" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`;paths+=`<path class="tr-a" d="${line} L${c[c.length-1][0]} ${H} L${c[0][0]} ${H} Z" fill="url(#ckG${svgId}${si})"/>`;}
    paths+=`<path class="tr-l" d="${line}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  let dots='';series.forEach((s,si)=>{dots+=`<circle id="${svgId}dt${si}" r="4" fill="${s.color}" opacity="0" stroke="#fff" stroke-width="1.5"/>`;});
  const scrub=`<line id="${svgId}sc" x1="0" y1="0" x2="0" y2="${H}" stroke="#A1A1AA" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;
  const svg=document.getElementById(svgId);if(!svg)return;svg.setAttribute('viewBox',`0 0 300 ${H}`);svg.innerHTML=`<defs>${defs}</defs><g clip-path="url(#${clipId})">${zones}${paths}</g>${scrub}${dots}`;
  if(typeof _trace==='function')_trace(svg);
  _ckXL(xlId,weeks);
  const wrap=document.getElementById(wrapId),tt=document.getElementById(ttId);if(!wrap||!tt)return;
  function doScrub(cx){try{
    const rect=svg.getBoundingClientRect();const rel=(cx-rect.left)/rect.width*300;
    let idx=Math.round((rel-10)/((300-20)/Math.max(1,n-1)));idx=Math.max(0,Math.min(n-1,idx));
    const sx=xs[idx];document.getElementById(svgId+'sc').setAttribute('x1',sx);document.getElementById(svgId+'sc').setAttribute('x2',sx);document.getElementById(svgId+'sc').setAttribute('opacity','1');
    let html=`<div style="font-size:var(--t-data);color:var(--texte-trois)">Semaine du ${semDate(weeks[idx])}</div>`;
    series.forEach((s,si)=>{const v=s.v[idx];const dot=document.getElementById(svgId+'dt'+si);
      if(v==null){dot.setAttribute('opacity','0');return;}
      dot.setAttribute('cx',sx);dot.setAttribute('cy',ym(v));dot.setAttribute('opacity','1');
      html+=`<div style="font-size:13px;font-weight:700;color:${s.color}">${fmt(v)}${s.lbl?' <span style="font-size:var(--t-data);color:var(--texte-trois)">'+s.lbl+'</span>':''}</div>`;});
    tt.innerHTML=html;const wr=wrap.getBoundingClientRect();let tx=(sx/300*wr.width)-42;tx=Math.max(0,Math.min(tx,wr.width-84));tt.style.left=tx+'px';tt.style.top='-6px';tt.classList.add('show');
  }catch(e){}}
  function end(){try{document.getElementById(svgId+'sc').setAttribute('opacity','0');series.forEach((s,si)=>{const d=document.getElementById(svgId+'dt'+si);if(d)d.setAttribute('opacity','0');});tt.classList.remove('show');}catch(e){}}
  wrap.ontouchstart=e=>{e.preventDefault();doScrub(e.touches[0].clientX);};
  wrap.ontouchmove=e=>{e.preventDefault();doScrub(e.touches[0].clientX);};
  wrap.ontouchend=end;
  wrap.onmousedown=e=>{doScrub(e.clientX);wrap.onmousemove=ev=>doScrub(ev.clientX);};
  wrap.onmouseup=()=>{wrap.onmousemove=null;end();};
  wrap.onmouseleave=()=>{wrap.onmousemove=null;end();};
}
function _ckOpenRun(i){
  const r=_CK.RUNS[i],st=r.hasStreams?_CK.STREAMS[r.id]:null;
  const el=document.getElementById('ck-modal');if(!el)return;
  el.querySelector('#ck-m-title').textContent=r.title;
  el.querySelector('#ck-m-sub').textContent=r.date+' · '+r.km+' km · '+r.al+'/km';
  el.querySelector('#ck-m-metrics').innerHTML=[['Distance',r.km+' km'],['Allure',r.al+'/km'],['Effort',r.re],['FC moy',r.fcm?r.fcm+' bpm':'—'],['FC max',r.fcx?r.fcx+' bpm':'—'],['Cadence',r.cad?r.cad+' spm':'—'],['D+',(typeof r.dp==='number')?r.dp+' m':'—'],['Calories',r.cal||'—']].map(m=>`<div style="background:var(--gris-fond);border-radius:9px;padding:8px;text-align:center"><div style="font-size:14px;font-weight:700;color:var(--texte)">${m[1]}</div><div style="font-size:var(--t-data);text-transform:uppercase;letter-spacing:.04em;color:var(--texte-deux);margin-top:4px">${m[0]}</div></div>`).join('');
  el.style.display='flex';
  const legendEl=el.querySelector('#ck-m-legend'),captionEl=el.querySelector('#ck-m-caption');
  if(legendEl)legendEl.style.display=r.hasStreams?'flex':'none';
  if(captionEl)captionEl.style.display=r.hasStreams?'block':'none';
  if(r.hasStreams){
    const H=140,n=st.km.length,xs=st.km.map(d=>10+d/st.km[n-1]*(280));
    const hrMn=Math.min(...st.hr)-5,hrMx=Math.max(...st.hr)+5;
    const altMn=Math.min(...st.alt)-2,altMx=Math.max(...st.alt)+8;
    const pace=st.v.map(v=>v>0.3?1000/v:600);const pMn=Math.min(...pace),pMx=Math.min(Math.max(...pace),600);
    const yHR=v=>H-12-((v-hrMn)/(hrMx-hrMn)*(H-24));
    const yAlt=v=>H-12-((v-altMn)/(altMx-altMn)*(H-24));
    const yP=v=>H-12-((Math.min(v,pMx)-pMn)/(pMx-pMn)*(H-24));
    const path=(arr,ym)=>arr.map((v,i)=>(i?'L':'M')+xs[i].toFixed(1)+' '+ym(v).toFixed(1)).join(' ');
    const altL=path(st.alt,yAlt),hrL=path(st.hr,yHR),pL=path(pace,yP);
    const svg=el.querySelector('#ck-m-svg');svg.setAttribute('viewBox',`0 0 300 ${H}`);
    svg.innerHTML=`<defs><linearGradient id="ckAltG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#A1A1AA" stop-opacity="0.2"/><stop offset="100%" stop-color="#A1A1AA" stop-opacity="0"/></linearGradient></defs>
      <path d="${altL} L${xs[n-1]} ${H-12} L${xs[0]} ${H-12} Z" fill="url(#ckAltG)"/>
      <path d="${altL}" fill="none" stroke="#A1A1AA" stroke-width="1" opacity="0.5"/>
      <path d="${pL}" fill="none" stroke="#F4561D" stroke-width="1.5"/>
      <path d="${hrL}" fill="none" stroke="#DC2626" stroke-width="2"/>
      <line id="ck-msc" x1="-10" y1="0" x2="-10" y2="${H}" stroke="#52525B" stroke-width="1" stroke-dasharray="3 3"/>
      <circle id="ck-mdHR" r="4" fill="#DC2626" opacity="0" stroke="#fff" stroke-width="1.5"/>
      <circle id="ck-mdP" r="4" fill="#F4561D" opacity="0" stroke="#fff" stroke-width="1.5"/>`;
    const wrap=el.querySelector('#ck-m-wrap'),tt=el.querySelector('#ck-m-tt');
    function scrubM(cx){try{
      const rect=svg.getBoundingClientRect();const rel=(cx-rect.left)/rect.width*300;
      let idx=0,best=1e9;xs.forEach((x,j)=>{const d=Math.abs(x-rel);if(d<best){best=d;idx=j;}});
      document.getElementById('ck-msc').setAttribute('x1',xs[idx]);document.getElementById('ck-msc').setAttribute('x2',xs[idx]);
      const dHR=document.getElementById('ck-mdHR');dHR.setAttribute('cx',xs[idx]);dHR.setAttribute('cy',yHR(st.hr[idx]));dHR.setAttribute('opacity','1');
      const dP=document.getElementById('ck-mdP');dP.setAttribute('cx',xs[idx]);dP.setAttribute('cy',yP(pace[idx]));dP.setAttribute('opacity','1');
      tt.innerHTML=`<div style="font-size:var(--t-data);color:var(--texte-trois)">km ${st.km[idx].toFixed(1)}</div><div style="font-size:12px;font-weight:700;color:var(--danger-deux)">${st.hr[idx]} bpm</div><div style="font-size:12px;font-weight:700;color:var(--primary-deux)">${_ckSmin(pace[idx])}/km</div><div style="font-size:var(--t-data);color:var(--texte-trois)">alt ${st.alt[idx].toFixed(0)} m</div>`;
      const wr=wrap.getBoundingClientRect();let tx=(xs[idx]/300*wr.width)-44;tx=Math.max(0,Math.min(tx,wr.width-90));tt.style.left=tx+'px';tt.style.top='-6px';tt.classList.add('show');
    }catch(e){}}
    function endM(){try{document.getElementById('ck-msc').setAttribute('x1','-10');document.getElementById('ck-mdHR').setAttribute('opacity','0');document.getElementById('ck-mdP').setAttribute('opacity','0');tt.classList.remove('show');}catch(e){}}
    wrap.ontouchstart=e=>{e.preventDefault();scrubM(e.touches[0].clientX);};
    wrap.ontouchmove=e=>{e.preventDefault();scrubM(e.touches[0].clientX);};
    wrap.ontouchend=endM;
    wrap.onmousedown=e=>{scrubM(e.clientX);wrap.onmousemove=ev=>scrubM(ev.clientX);};
    wrap.onmouseup=()=>{wrap.onmousemove=null;endM();};
    wrap.onmouseleave=()=>{wrap.onmousemove=null;endM();};
  } else {
    const svg=el.querySelector('#ck-m-svg');svg.setAttribute('viewBox','0 0 300 140');
    svg.innerHTML='<text x="150" y="62" text-anchor="middle" fill="#6B6B74" font-size="11.5">Graphique détaillé non disponible</text><text x="150" y="82" text-anchor="middle" fill="#D4D4D8" font-size="10">pour cette sortie — les chiffres ci-dessus sont fiables</text>';
  }
}
function _ckRenderAll(win){
  const D=_CK;
  /* Garde-fou : D.VOL/D.RE ne contiennent que les fenetres reellement
     precalculees (2/4/8/12). Appelee avec une autre valeur, la fonction
     levait "Cannot read properties of undefined (reading 'a')" et laissait
     le Cockpit a moitie rendu. On retombe sur la fenetre disponible la plus
     proche plutot que de casser l'ecran. */
  let W=win;
  if(!D||!D.VOL||!D.RE||!D.VOL[W]||!D.RE[W]){
    const dispo=(D&&D.VOL?Object.keys(D.VOL):[]).map(Number).filter(n=>!isNaN(n)&&D.VOL[n]&&D.RE[n]);
    if(!dispo.length)return;
    W=dispo.reduce((best,n)=>Math.abs(n-win)<Math.abs(best-win)?n:best,dispo[0]);
  }
  // KPIs dynamiques
  const totalKm=D.VOL[W].a.reduce((a,b)=>a+b,0);
  const totalRE=D.RE[W].v.reduce((a,b)=>a+b,0);
  const kmEl=document.getElementById('ck-km-val');if(kmEl){kmEl.textContent=totalKm.toFixed(0);}
  const kmLbl=document.getElementById('ck-km-lbl');if(kmLbl){kmLbl.textContent=W+' semaines';}
  const reLbl=document.getElementById('ck-re-lbl');if(reLbl){reLbl.textContent='Effort · '+W+' sem.';}
  document.getElementById('ck-re-val').textContent=totalRE;
  /* TENDANCE des KPI : un chiffre seul dit ou tu es, jamais ou tu vas.
     On compare la fenetre courante a la fenetre PRECEDENTE de meme longueur
     (ex. les 8 dernieres semaines contre les 8 d'avant) et on affiche
     l'ecart en pourcentage avec une fleche. */
  (function(){
    /* Fenetre courante = les W dernieres semaines COMPLETES ; precedente = les W d'avant.
       La semaine en cours (_curWeek) est exclue : incomplete, elle donnait -57 % un mardi.
       Une semaine sans course compte pour 0 (volume, effort) ; la cadence est la moyenne des semaines courues. */
    function fen(cle,mode){
      var PW=_CK._PW;if(!PW||!PW[cle])return null;
      var fin=PW.ref;if(fin>=_curWeek())fin=_curWeek()-1;
      var cur=[],prv=[];
      for(var w=fin-W+1;w<=fin;w++)cur.push(PW[cle][w]);
      for(var w2=fin-2*W+1;w2<=fin-W;w2++)prv.push(PW[cle][w2]);
      if(mode==='somme'&&cur.concat(prv).some(function(x){return x===null||x===undefined;}))return null;
      var f=function(a){var v=a.filter(function(x){return typeof x==='number';});if(mode==='moy'){var n=v.filter(function(x){return x>0;});return n.length?n.reduce(function(s,x){return s+x;},0)/n.length:null;}return v.reduce(function(s,x){return s+x;},0);};
      return [f(prv),f(cur)];
    }
    function pose(id,pair,inverse){
      var el=document.getElementById(id);if(!el)return;
      if(!pair||!pair[0]||pair[1]===null){el.textContent='\u2014';el.style.color=_tc('var(--texte-trois)');return;}
      var d=(pair[1]-pair[0])/pair[0]*100;
      var bon=inverse?(d<0):(d>0);
      var fl=Math.abs(d)<2?'\u2192':(d>0?'\u2191':'\u2193');
      el.textContent=fl+' '+(d>0?'+':'')+d.toFixed(0)+'%';
      el.title='vs les '+W+' semaines pr\u00e9c\u00e9dentes';
      el.style.color=_tc(Math.abs(d)<2?'var(--texte-trois)':(bon?'#16a34a':'#CA8A04'));
    }
    pose('ck-km-trend',fen('VOL','somme'),false);
    pose('ck-re-trend',fen('RE','somme'),false);
    pose('ck-cad-trend',fen('CAD','moy'),false);
  })();
  (function(){var se=document.getElementById('ck-summary');if(!se)return;try{var pts=_ckSummary();if(!pts.length){se.style.display='none';return;}se.style.display='';se.innerHTML=pts.map(function(p){var c=p.t==='warn'?'#DC2626':p.t==='ok'?'#16a34a':'#C2410C';return '<div class="cks-row"><span class="cks-dot" style="background:'+c+'"></span><span>'+p.x+'</span></div>';}).join('');}catch(e){se.style.display='none';}})();
  (function(){var cv=document.getElementById('ck-cad-kpi');if(!cv)return;try{var cs=(_CK&&_CK.CAD&&_CK.CAD[W]&&Array.isArray(_CK.CAD[W].v))?_CK.CAD[W].v.filter(x=>x!=null):[];if(cs.length){var srt=cs.slice().sort((a,b)=>a-b);var med=srt[Math.floor(srt.length/2)];cv.innerHTML=Math.round(med)+'<span class="ck-ku">spm</span>';}else{cv.innerHTML='—<span class="ck-ku">spm</span>';}}catch(e){}})();
  _pmcRender(W);
  _ckBar('ckVol','ckVolW','ckVolT','ckVolX',D.VOL[W],{ref:true,col:'#F4561D',unit:' km',h:90});
  document.getElementById('ck-vol-sub').textContent=totalKm.toFixed(0)+' km · '+W+' sem.';
  _ckBar('ckRE','ckREW','ckRET','ckREX',D.RE[W],{col:'#F4561D',h:80});
  _ckLine('ckACWR','ckACWRW','ckACWRT','ckACWRX',D.ACWR[W].w,[{v:D.ACWR[W].v,color:'#CA8A04',lbl:''}],v=>v.toFixed(2),{h:65,fill:false,zones:[[0,0.8,'#F4561D'],[0.8,1.3,'#16a34a'],[1.3,2,'#DC2626']]});
  var _av0=D.ACWR[W].v.filter(function(x){return x!=null;});/* La tuile affiche l'ACWR DU JOUR (meme source que le resume et la carte Charge) ; la serie hebdomadaire ne sert qu'au graphe. */var _alive=null;try{_alive=_acwrCompute();}catch(e){_alive=null;}const al=(_alive&&typeof _alive.acwr==='number')?_alive.acwr:(_av0.length?_av0[_av0.length-1]:1.0);
  var _av=document.getElementById('ck-acwr-val');_av.dataset.fin=al.toFixed(2);_av.textContent=al.toFixed(2).replace('.',',');if(typeof _compte==='function')_compte(_av,'ck-acwr');
  var _acol=al>1.5?'#DC2626':al>1.3?'#CA8A04':al<0.8?'#F4561D':'#16a34a';
  _av.style.color=_tc(_acol);_av.classList.remove('warn');
  var _alab=al>1.5?'surcharge':al>1.3?'\u00e9lev\u00e9':al<0.8?'frais / all\u00e8gement':'ma\u00eetris\u00e9';
  var _akd=_av.parentElement.querySelector('.ck-kd');if(_akd){_akd.textContent=_alab;_akd.style.color=_tc(_acol);_akd.classList.remove('warn');}
  var _av2=document.getElementById('ck-acwr-val2');if(_av2){_av2.textContent=_acNb(al,2);_av2.style.color=_tc(_acol);}
  _ckBar('ckDP','ckDPW','ckDPT','ckDPX',D.DPLUS[W],{col:'#A1A1AA',unit:' m',h:75});
  _ckLine('ckZ2','ckZ2W','ckZ2T','ckZ2X',D.Z2[W].w,[{v:D.Z2[W].v,color:'#F4561D',lbl:'/km'}],_ckSmin,{h:85});
  var _z2v=D.Z2[W].v.filter(function(x){return x!=null;});
  document.getElementById('ck-z2-val').textContent=_z2v.length?_ckSmin(_z2v[_z2v.length-1]):'\u2014';
  // Delta calcule sur les 1re et derniere valeurs NON NULLES : les semaines sans
  // seance facile laissent des trous, et v[0] pouvait etre null (delta = NaN).
  var _z2d=(_z2v.length>=2)?(_z2v[0]-_z2v[_z2v.length-1]):null;
  var _z2e=document.getElementById('ck-z2-delta');
  if(_z2d===null){_z2e.textContent='pas assez de donn\u00e9es';_z2e.style.color=_tc('#A1A1AA');}
  else if(_z2d>2){_z2e.textContent='\u2193 \u2212'+_ckSmin(_z2d)+'/km \u00b7 le moteur grossit';_z2e.style.color=_tc('#16a34a');}
  else if(_z2d>=-2){_z2e.textContent='stable';_z2e.style.color=_tc('#6B6B74');}
  else {_z2e.textContent='\u2191 +'+_ckSmin(-_z2d)+'/km \u00b7 \u00e0 surveiller';_z2e.style.color=_tc('#DC2626');}
  const dcLast=D.DC[W].v.filter(x=>x!=null).pop();_ckLine('ckDC','ckDCW','ckDCT','ckDCX',D.DC[W].w,[{v:D.DC[W].v,color:'#16a34a',lbl:'%'}],v=>v.toFixed(1)+'%',{h:75,zones:[[0,5,'#16a34a'],[5,8,'#CA8A04'],[8,15,'#DC2626']]});
  document.getElementById('ck-dc-val').textContent=dcLast?dcLast.toFixed(1)+'%':'—';document.getElementById('ck-dc-val').style.color=_tc(dcLast<5?'#16a34a':dcLast<8?'#CA8A04':'#DC2626');
  _ckLine('ckPACE','ckPACEW','ckPACET','ckPACEX',D.PACE[W].w,[{v:D.PACE[W].ef,color:'#16a34a',lbl:'EF'},{v:D.PACE[W].am,color:'#F4561D',lbl:'AM'},{v:D.PACE[W].se,color:'#CA8A04',lbl:'Seuil'}],_ckSmin,{h:95,fill:false});
  // Zones FC
  const z=D.FCZ[W],H=100,n=z.length,gap=300/n,bw=gap*0.5,mxz=Math.max(...z.map(x=>x[2]));
  let fcs='';z.forEach((zone,i)=>{const x=i*gap+gap*0.25,h=zone[2]/mxz*(H-22);fcs+=`<rect class="ck-fcb" data-i="${i}" x="${x}" y="${H-h-10}" width="${bw}" height="${h}" rx="3" fill="${zone[1]}"/><text x="${x+bw/2}" y="${H-h-14}" text-anchor="middle" font-size="11" font-weight="700" fill="${zone[1]}">${zone[2]}%</text><text x="${x+bw/2}" y="${H-1}" text-anchor="middle" font-size="9" fill="#6B6B74">${zone[0]}</text>`;});
  const fcSvg=document.getElementById('ckFC');fcSvg.setAttribute('viewBox',`0 0 300 ${H}`);fcSvg.innerHTML=fcs;
  document.getElementById('ck-fc-sub').textContent=z[1][2]+'% en Z2 · '+W+' sem.';
  fcSvg.querySelectorAll('.ck-fcb').forEach(b=>b.addEventListener('click',()=>{const zone=z[+b.dataset.i];const ranges={'Z1':'<134 bpm','Z2':'134-154','Z3':'154-167','Z4+':'>167 bpm'};document.getElementById('ck-fc-info').innerHTML=`<strong style="color:${zone[1]}">${zone[0]}</strong> · ${ranges[zone[0]]} · ${zone[2]}%`;}));
  _ckLine('ckCAD','ckCADW','ckCADT','ckCADX',D.CAD[W].w,[{v:D.CAD[W].v,color:'#F4561D',lbl:'spm'}],v=>v.toFixed(0)+' spm',{h:70});
  const cadLast=D.CAD[W].v.filter(x=>x!=null).pop();document.getElementById('ck-cad-val').textContent=cadLast?cadLast.toFixed(0):'—';
  // Run list
  document.getElementById('ck-runs').innerHTML=D.RUNS.map((r,i)=>`<div onclick="_ckOpenRun(${i})" style="background:var(--gris-fond);border-radius:10px;padding:10px 12px;display:flex;align-items:center;gap:10px;cursor:pointer;margin-bottom:6px"><div style="width:7px;height:7px;border-radius:50%;background:${r.type};flex:0 0 7px"></div><div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;color:var(--texte)">${r.title}${r.hasStreams?' <span style="font-size:var(--t-data);color:var(--primary-deux)">⊙ live</span>':''}</div><div style="font-size:var(--t-data);color:var(--texte-deux);margin-top:1px">${r.date} · RE ${r.re} · FC ${r.fcm}/${r.fcx}</div></div><div style="text-align:right"><div style="font-size:14px;font-weight:700;color:var(--texte)">${r.km}</div><div style="font-size:var(--t-data);color:var(--texte-deux)">${r.al}/km</div></div></div>`).join('');
}
function _ckToggleSec(el){
  const open=el.getAttribute('data-open')==='1';
  const body=el.nextElementSibling;
  const chev=el.querySelector('.ck-sec-chev');
  if(open){el.setAttribute('data-open','0');if(body)body.style.display='none';if(chev)chev.textContent='▸';}
  else{el.setAttribute('data-open','1');if(body)body.style.display='';if(chev)chev.textContent='▾';
    // relancer un rebuild léger des graphes de la section qui s'ouvre (au cas où rendus à display:none)
    try{if(typeof _ckRenderAll==='function'&&typeof _ckWin!=='undefined')_ckRenderAll(_ckWin);}catch(e){}
  }
}
function _ckSummary(){
  // Résumé exécutif : 2-3 constats clés générés depuis les vraies données.
  try{
    const acwr=(typeof _dynamicACWR==='function')?_dynamicACWR():1.0;
    const forme=(typeof computeFormeScore==='function')?computeFormeScore():{score:75,signal:''};
    const pts=[];
    if(acwr>1.5)pts.push({t:'warn',x:`Charge aiguë élevée (ACWR ${acwr.toFixed(2)}) — vigilance blessure`});
    else if(acwr<0.8)pts.push({t:'info',x:`Charge basse (ACWR ${acwr.toFixed(2)}) — de la marge pour construire`});
    else pts.push({t:'ok',x:`Charge maîtrisée (ACWR ${acwr.toFixed(2)})`});
    pts.push({t:forme.score>=80?'ok':forme.score>=65?'info':'warn',x:`Forme ${forme.score}/100${forme.signal?' · '+forme.signal:''}`});
    try{
      if(typeof _effSessions==='function'){
        var _sess=_effSessions();
        var _byw={};_sess.forEach(function(s){(_byw[s.wk]=_byw[s.wk]||[]).push((1000/s.pace)/s.fc);});
        var _wks=Object.keys(_byw).map(Number).sort(function(a,b){return a-b;});
        if(_wks.length>=2){
          var _avg=function(arr){return arr.reduce(function(a,b){return a+b;},0)/arr.length;};
          var _first=_avg(_byw[_wks[0]]),_last=_avg(_byw[_wks[_wks.length-1]]);
          var _delta=(_last/_first-1)*100;
          if(_delta>2)pts.push({t:'ok',x:'Efficience aérobie en progression — le moteur grossit'});
          else if(_delta<-3){var _ld=_sess[_sess.length-1].date,_mo=new Date(_ld+'T12:00:00').getMonth();
            /* La chaleur n'explique le recul qu'en saison chaude (juin-septembre) */
            pts.push({t:'info',x:(_mo>=5&&_mo<=8)?'Efficience en léger recul — normal en récup/chaleur non corrigée':'Efficience en léger recul — normal en semaine de récupération ou d\u2019aff\u00fbtage'});}
        }
      }
    }catch(e){}
    return pts.slice(0,3);
  }catch(e){return [];}
}
/* ===== DEBOGUEUR DU COCKPIT (console) =====
   debugCockpit()          -> recalcule a part, depuis SEANCES_BY_WEEK, chaque chiffre du Cockpit et le
                              compare a la valeur affichee ; liste aussi les donnees perimees.
   debugCockpit({verbose}) -> affiche aussi les controles reussis.
   Retourne {ok, ecarts, alertes, controles}. Aucun effet sur l'app : lecture seule.
   Ne repose PAS sur _ckRebuild/_acwrCompute : meme definitions, autre code, pour que l'ecart se voie. */
function debugCockpit(opt){
  opt=opt||{};
  var out={ok:true,controles:[],ecarts:[],alertes:[]},DAY=86400000;
  var today=new Date();today.setHours(0,0,0,0);
  function chk(nom,affiche,attendu,tol){
    var ok=(affiche==null&&attendu==null)||(typeof affiche==='number'&&typeof attendu==='number'&&Math.abs(affiche-attendu)<=(tol||0.011));
    var c={nom:nom,affiche:affiche,attendu:attendu,ok:ok};out.controles.push(c);if(!ok){out.ecarts.push(c);out.ok=false;}
  }
  function alerte(msg){out.alertes.push(msg);}
  var all=[];Object.keys(SEANCES_BY_WEEK).forEach(function(w){(SEANCES_BY_WEEK[w]||[]).forEach(function(s){all.push({wk:parseInt(String(w).replace(/\D/g,''),10),s:s});});});
  var faites=all.filter(function(x){var r=x.s.realise;return r&&(r.statut==='fait'||r.statut==='partiel')&&r.km;});
  var reOf=function(s){var r=s.realise;if(typeof r.re==='number')return r.re;var m=(r.commentaire||'').match(/RE\s+(\d+)/);return m?+m[1]:_reFromSeance(s);};
  var minOf=function(t){var m;t=String(t||'').replace(/\([^)]*\)/g,'').trim();
    if(m=/^(\d+):(\d{2}):(\d{2})$/.exec(t))return +m[1]*60+ +m[2]+ +m[3]/60;
    if(m=/^(\d+)h(\d+)?:?(\d+)?$/.exec(t))return +m[1]*60+ +(m[2]||0)+ +(m[3]||0)/60;
    if(m=/^(\d+):(\d+)$/.exec(t))return +m[1]+ +m[2]/60;return null;};
  var paceOf=function(a){var m=/(\d+):(\d+)/.exec(a||'');return m?+m[1]*60+ +m[2]:null;};
  var med=function(a){if(!a.length)return null;var b=a.slice().sort(function(x,y){return x-y;}),n=b.length,h=Math.floor(n/2);return n%2?b[h]:(b[h-1]+b[h])/2;};
  /* --- 1. ACWR du jour (7 j / moyenne 28 j) --- */
  var c7=0,c28=0;faites.forEach(function(x){if(!x.s.date)return;var j=Math.round((today-new Date(x.s.date+'T00:00:00'))/DAY);if(j<0)return;if(j<=6)c7+=reOf(x.s);if(j<=27)c28+=reOf(x.s);});
  var acwr=c28>0?+(c7/(c28/4)).toFixed(2):null;
  var live=_acwrCompute();chk('ACWR du jour',live.acwr,acwr);chk('Charge 7 j',live.c7,c7);chk('Charge 28 j',live.c28,c28);
  chk('ACWR_DATA = ACWR du jour',ACWR_DATA.acwr,acwr);
  var elA=document.getElementById('ck-acwr-val');if(elA&&elA.textContent)chk('ACWR affiche (carte)',+String(elA.dataset.fin||elA.textContent).replace(',','.'),acwr);
  /* --- 2. Series hebdo de la fenetre 12 --- */
  var W=(_CK.VOL&&_CK.VOL[12])?_CK.VOL[12].w.map(function(l){return +String(l).replace('S','');}):[];
  var j4=new Date(2026,0,4),mon1=new Date(j4.getTime()-((j4.getDay()+6)%7)*DAY);
  W.forEach(function(w,i){
    var rs=faites.filter(function(x){return x.wk===w;});
    var km=rs.reduce(function(a,x){return a+x.s.realise.km;},0),re=rs.reduce(function(a,x){return a+reOf(x.s);},0);
    var dp=rs.reduce(function(a,x){return a+(x.s.realise.elevation_gain||0);},0);
    var cad=rs.map(function(x){var c=x.s.realise.cadence;return typeof c==='number'?(c<120?c*2:c):null;}).filter(function(v){return v!=null;});
    var has=rs.length>0;
    chk('Volume S'+w,_CK.VOL[12].a[i],has?+km.toFixed(1):null,0.06);
    chk('Charge S'+w,_CK.RE[12].v[i],has?re:null);
    chk('D+ S'+w,_CK.DPLUS[12].v[i],has?dp:null);
    chk('Cadence S'+w,_CK.CAD[12].v[i],has&&cad.length?Math.round(cad.reduce(function(a,b){return a+b;},0)/cad.length):null,1);
    if(has){var end=new Date(mon1.getTime()+((w-1)*7+6)*DAY);if(end>today)end=today;var a7=0,a28=0;
      faites.forEach(function(x){if(!x.s.date)return;var j=Math.round((end-new Date(x.s.date+'T00:00:00'))/DAY);if(j<0)return;if(j<=6)a7+=reOf(x.s);if(j<=27)a28+=reOf(x.s);});
      chk('ACWR S'+w,_CK.ACWR[12].v[i],a28>0?+(a7/(a28/4)).toFixed(2):null);}
    /* allure facile : définition unique (_facileRoute) */
    var fac=rs.filter(function(x){return _facileRoute(x.s);})
      .map(function(x){return paceOf(x.s.realise.allure);});
    chk('Allure facile S'+w,_CK.Z2[12].v[i],fac.length?Math.round(med(fac)):null,1);
    chk('Allure facile (graphe type) S'+w,_CK.PACE[12].ef[i],fac.length?Math.round(med(fac)):null,1);
  });
  /* --- 3. Zones FC (fenetre 12) --- */
  var Z={Z1:0,Z2:0,Z3:0,'Z4+':0},tot=0;
  faites.forEach(function(x){if(W.indexOf(x.wk)<0)return;var r=x.s.realise,m=minOf(r.temps);if(!r.fc_moy||!m)return;
    var z=r.fc_moy<134?'Z1':r.fc_moy<=154?'Z2':r.fc_moy<=167?'Z3':'Z4+';Z[z]+=m;tot+=m;});
  if(tot&&_CK.FCZ&&_CK.FCZ[12])['Z1','Z2','Z3','Z4+'].forEach(function(k,i){chk('Zone '+k+' (12 sem.)',_CK.FCZ[12][i][2],Math.round(Z[k]/tot*100),1);});
  /* --- 4. Fraicheur (fatigue sRPE) --- */
  var ss=faites.filter(function(x){return x.s.date;}).map(function(x){var r=x.s.realise,m=minOf(r.temps);
    return {d:new Date(x.s.date+'T00:00:00'),l:(m&&r.rpe_ressenti)?r.rpe_ressenti*m:reOf(x.s)*1.8};}).sort(function(a,b){return a.d-b.d;});
  if(ss.length){var at=function(d){return ss.reduce(function(a,x){var n=Math.round((d-x.d)/DAY);return n>=0?a+x.l*Math.exp(-n/3.5):a;},0);};
    var fv=[];for(var t=ss[0].d.getTime();t<=today.getTime();t+=DAY){var v=at(new Date(t));if(v>0)fv.push(v);}fv.sort(function(a,b){return a-b;});
    var fl=_fatigueResiduelle(today);if(fl){chk('Fatigue actuelle',Math.round(fl.cur),Math.round(at(today)),1);chk('Fatigue mediane',Math.round(fl.med),Math.round(fv[Math.floor(fv.length/2)]),1);}}
  /* --- 4b. Widget « Ton capital » de l'accueil --- */
  try{var capEl=document.querySelector('.wdg-cap .cap-grid');
    if(capEl){var cb=capEl.querySelectorAll('b');
      var ckm=0,cpr=0,cdp=0,cw={};faites.forEach(function(x){var r=x.s.realise;ckm+=r.km;cw[x.wk]=1;});
      all.forEach(function(x){var r=x.s.realise;if(r&&(r.statut==='fait'||r.statut==='partiel')){cpr+=(r.pr||0);cdp+=(r.elevation_gain||0);}});
      var SA=(typeof SAISON_AN!=='undefined')?SAISON_AN:null;
      chk('Capital : km de l\'annee',+cb[0].textContent,SA?Math.round(SA.km):Math.round(ckm),0.5);
      chk('Capital : records',parseInt(cb[1].textContent,10),cpr+((SA&&SA.pr_avant_plan)||0),0);
      chk('Capital : sorties',parseInt(cb[2].textContent,10),SA?SA.sorties:Object.keys(cw).length,0);
      var ev=document.querySelector('.cap-recit-2 strong');
      if(ev&&SA){var evv=parseFloat(String(ev.textContent).replace(',','.'));chk('Capital : Everest',SA.elev>=8849?evv:evv/100,+(SA.elev/8849).toFixed(1),0.06);}}}catch(e){}
  /* --- 5. Fraicheur des donnees --- */
  var dates=faites.filter(function(x){return x.s.date;}).map(function(x){return x.s.date;}).sort();
  var derniere=dates[dates.length-1];
  if(derniere){var age=Math.round((today-new Date(derniere+'T00:00:00'))/DAY);if(age>3)alerte('Derniere seance loggee il y a '+age+' jours ('+derniere+') : donnees possiblement en retard sur Strava.');}
  all.forEach(function(x){var s=x.s,r=s.realise||{};
    if(s.date&&r.statut==='a_faire'&&new Date(s.date+'T00:00:00')<today)alerte('S'+x.wk+'-'+s.id+' ('+s.date+') toujours « a faire » alors que la date est passee.');
    if((r.statut==='fait'||r.statut==='partiel')&&r.km){
      if(!r.fc_moy)alerte('S'+x.wk+'-'+s.id+' : pas de FC moyenne.');
      if(typeof r.re!=='number')alerte('S'+x.wk+'-'+s.id+' : pas d\'effort relatif structure (repli sur estimation).');
      if(!r.rpe_ressenti)alerte('S'+x.wk+'-'+s.id+' : pas de RPE (la fatigue retombe sur RE x 1,8).');
      if(!minOf(r.temps))alerte('S'+x.wk+'-'+s.id+' : temps « '+r.temps+' » illisible (fatigue estimee).');}});
  var dc=faites.filter(function(x){return x.s.realise.decouplage&&x.s.date;}).map(function(x){return x.s.date;}).sort();
  if(dc.length){var ad=Math.round((today-new Date(dc[dc.length-1]+'T00:00:00'))/DAY);
    if(ad>14)alerte('Derive cardiaque (decouplage) : derniere valeur du '+dc[dc.length-1]+' ('+ad+' jours) — les seances plus recentes n\'ont pas ete analysees, la carte « Derniere sortie analysee » est perimee.');}
  else alerte('Aucun decouplage enregistre.');
  var nb=faites.length;var elS=document.querySelector('.acc-stat .av');
  if(typeof SAISON_AN!=='undefined')alerte('Info : SAISON_AN = '+SAISON_AN.sorties+' sorties / '+SAISON_AN.km+' km (source Strava, instantane du build) ; plan = '+nb+' sorties logguees.');
  if(typeof console!=='undefined'){
    console.log('%cdebugCockpit : '+(out.ok?'OK':out.ecarts.length+' ECART(S)')+' · '+out.controles.length+' controles · '+out.alertes.length+' alerte(s)','font-weight:bold;color:'+(out.ok?'#16a34a':'#DC2626'));
    if(out.ecarts.length&&console.table)console.table(out.ecarts);
    else if(opt.verbose&&console.table)console.table(out.controles);
    out.alertes.forEach(function(a){console.warn('• '+a);});}
  return out;
}
if(typeof window!=='undefined')window.debugCockpit=debugCockpit;
function _vo2Reveal(force){
  const v=_estimVO2();if(!v)return;
  const arc=document.getElementById('vo2-arc'),val=document.getElementById('vo2-val'),foot=document.getElementById('vo2-foot');
  if(!arc||!val)return; /* lot 5 : plus de jauge, la carte VO2max est écrite d'emblée */
  const lo=30,hi=60,frac=Math.max(0,Math.min(1,(v.vo2-lo)/(hi-lo)));
  const LEN=251;
  const reduce=(typeof _reduceMotion==='function')&&_reduceMotion();
  let qual='';
  if(v.vo2>=55)qual='niveau performant';else if(v.vo2>=48)qual='très bon niveau';else if(v.vo2>=42)qual='bon niveau amateur';else if(v.vo2>=38)qual='coureur régulier';else qual='en construction';
  let maraStr='';
  if(v.vo2>=46)maraStr='~3h20-3h35';else if(v.vo2>=42)maraStr='~3h35-3h50';else if(v.vo2>=38)maraStr='~3h50-4h10';else maraStr='~4h10+';
  const footHTML=`<div class="vo2-range">fourchette ${v.lo}\u2013${v.hi} · profil ${v.profil}</div><div class="vo2-qual">${qual}</div>`;
  if(reduce){
    arc.style.strokeDashoffset=LEN*(1-frac);val.textContent=v.vo2;foot.innerHTML=footHTML;return;
  }
  /* la valeur s'affiche d'emblee ; seul l'arc s'anime (plus de passage par 0 sur un chiffre de sante) */
  val.textContent=v.vo2;
  const DUR=1400,t0=performance.now();
  function frame(now){
    const p=Math.min(1,(now-t0)/DUR);
    const e=1-Math.pow(1-p,3);
    arc.style.strokeDashoffset=LEN*(1-frac*e);
    if(p<1)requestAnimationFrame(frame);
    else{val.textContent=v.vo2;foot.innerHTML=footHTML;}
  }
  requestAnimationFrame(frame);
}
function _effSessions(){
  // Séances aérobies route comparables (EF = vitesse / FC corrigée température)
  const out=[];
  function paceMin(p){const m=/(\d+):(\d+)\s*\/km/.exec(p||'');return m?(+m[1]+ +m[2]/60):null;}
  Object.entries(SEANCES_BY_WEEK).forEach(([wk,ss])=>ss.forEach(s=>{
    if(!_facileRoute(s)||!s.date)return; /* définition unique du socle */
    const r=s.realise,pace=paceMin(r.allure),fc=r.fc_moy;
    if(!pace)return;
    out.push({wk:+wk,date:s.date,pace:pace,fc:fc,temp:r.temp||null});
  }));
  try{(S24R.runs||[]).forEach(run=>{
    const pace=paceMin(run.allure),fc=run.fc;
    if(pace&&fc&&fc<162&&run.iso)out.push({wk:24,date:run.iso,pace:pace,fc:fc,temp:null});
  });}catch(e){}
  return out.sort((a,b)=>a.date<b.date?-1:1);
}
let _effTempsPromise=null;
async function _effTemps(sessions){
  // Température historique à 18h via Open-Meteo archive · cache localStorage · fetch partagé entre les cartes
  const need=sessions.filter(s=>s.temp===null).map(s=>s.date);
  if(!need.length)return {};
  let cache={};
  try{cache=JSON.parse(localStorage.getItem('eff_temp_cache')||'{}');}catch(e){}
  const missing=[...new Set(need)].filter(d=>cache[d]===undefined);
  if(missing.length){
    if(!_effTempsPromise){
      const lo=missing.reduce((a,b)=>a<b?a:b),hi=missing.reduce((a,b)=>a>b?a:b);
      const url=`https://archive-api.open-meteo.com/v1/archive?latitude=45.7578&longitude=4.8320&start_date=${lo}&end_date=${hi}&hourly=temperature_2m&timezone=Europe%2FParis`;
      _effTempsPromise=fetch(url).then(r=>r.json()).finally(()=>{setTimeout(()=>{_effTempsPromise=null;},100);});
    }
    const j=await _effTempsPromise;
    if(j.hourly&&j.hourly.time){
      j.hourly.time.forEach((t,i)=>{
        if(t.endsWith('T18:00')){cache[t.slice(0,10)]=j.hourly.temperature_2m[i];}
      });
    }
    // marquer null les dates demandées mais non résolues (évite le refetch en boucle)
    missing.forEach(d=>{if(cache[d]===undefined)cache[d]=null;});
    // fusion à l'écriture : ne pas écraser ce qu'une autre carte a écrit en parallèle
    try{
      const cur=JSON.parse(localStorage.getItem('eff_temp_cache')||'{}');
      cache=Object.assign(cur,cache);
      _lsSet('eff_temp_cache',JSON.stringify(cache));
    }catch(e){}
  }
  return cache;
}
async function _effRender(){
  const el=document.getElementById('eff-body');if(!el)return;
  const sessions=_effSessions();
  if(sessions.length<4){el.innerHTML='<div class="eff-loading">Pas encore assez de séances comparables.</div>';return;}
  let temps={};
  let corrected=true;
  try{temps=await _effTemps(sessions);}catch(e){corrected=false;}
  // EF par séance avec FC corrigée
  sessions.forEach(s=>{
    const t=(s.temp!==null)?s.temp:(temps[s.date]!==undefined&&temps[s.date]!==null?temps[s.date]:null);
    const derive=(t!==null&&corrected)?Math.min(15,Math.max(0,Math.round(t-15))):0;
    s.t=t;s.fca=s.fc-derive;s.ef=(1000/s.pace)/s.fca;
  });
  // moyenne par semaine
  const byw={};sessions.forEach(s=>{(byw[s.wk]=byw[s.wk]||[]).push(s.ef);});
  const weeks=Object.keys(byw).map(Number).sort((a,b)=>a-b);
  const series=weeks.map(w=>({wk:w,ef:byw[w].reduce((a,b)=>a+b,0)/byw[w].length}));
  const cur=series[series.length-1];
  const ref=series.length>=4?series[series.length-4]:series[0];
  function pace145(ef){const p=1000/(ef*145);return Math.floor(p)+':'+String(Math.round((p%1)*60)).padStart(2,'0');}
  const deltaSec=Math.round((1000/(ref.ef*145)-1000/(cur.ef*145))*60);
  const deltaTxt=deltaSec>3?`▲ ${deltaSec} s/km gagnées à effort égal depuis la semaine du ${semDate(ref.wk)}`:deltaSec<-3?`▼ ${-deltaSec} s/km perdues depuis la semaine du ${semDate(ref.wk)} (fatigue ou données bruitées)`:`stable depuis la semaine du ${semDate(ref.wk)}`;
  const deltaCol=deltaSec>3?'#16a34a':deltaSec<-3?'#CA8A04':'var(--texte-trois)';
  // sparkline
  const efs=series.map(s=>s.ef),mn=Math.min(...efs),mx=Math.max(...efs),rg=(mx-mn)||1;
  const W=280,H=44;
  const pts=series.map((s,i)=>`${(i/(series.length-1))*W},${H-4-((s.ef-mn)/rg)*(H-10)}`).join(' ');
  el.innerHTML=`
    <div class="eff-main"><span class="eff-val">${pace145(cur.ef)}<span class="eff-unit">/km</span></span><span class="eff-lbl">à 145 bpm, semaine du ${semDate(cur.wk)}</span></div>
    <svg viewBox="0 0 ${W} ${H}" class="eff-spark"><polyline points="${pts}" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round"/><circle cx="${W}" cy="${H-4-((cur.ef-mn)/rg)*(H-10)}" r="3.5" fill="var(--primary)"/></svg>
    <div class="eff-weeks">${series.length} semaines avec une sortie facile, du ${semDate(series[0].wk)} au ${semDate(cur.wk)}</div>
    <div class="eff-delta" style="color:${_tc(deltaCol)}">${deltaTxt}</div>
    ${corrected?'':'<div class="eff-warn">Météo historique indisponible — courbe non corrigée de la chaleur, à lire avec prudence.</div>'}`;
}
async function _heatRender(){
  const el=document.getElementById('heat-body');if(!el)return;
  /* Hors saison chaude (octobre a mai) et sans sortie chaude recente, la carte n'a rien a dire : on la masque. */
  const _hc=document.getElementById('heat-card');const _mo=new Date().getMonth();
  const _saison=_mo>=5&&_mo<=8;
  if(_hc)_hc.style.display=_saison?'':'none';
  if(!_saison)return;
  // Toutes les séances faites des 21 derniers jours (trails inclus — l'exposition compte quel que soit le sport)
  const today=new Date();today.setHours(0,0,0,0);
  const lim=new Date(today.getTime()-21*86400000);
  const sess=[];
  Object.values(SEANCES_BY_WEEK).forEach(ss=>ss.forEach(s=>{
    const r=s.realise||{};
    if(r.statut!=='fait'||!s.date)return;
    const d=new Date(s.date+'T12:00:00');
    if(d>=lim&&d<=new Date())sess.push({date:s.date,temp:r.temp||null});
  }));
  if(!sess.length){el.innerHTML='<div class="eff-loading">Aucune séance sur les 21 derniers jours.</div>';return;}
  let temps={};let ok=true;
  try{temps=await _effTemps(sess);}catch(e){ok=false;}
  let hot=0,total=0;
  sess.forEach(s=>{
    const t=(s.temp!==null)?s.temp:(temps[s.date]!==undefined&&temps[s.date]!==null?temps[s.date]:null);
    if(t===null)return;
    total++;if(t>=25)hot++;
  });
  if(!ok||total===0){el.innerHTML='<div class="eff-warn">Météo historique indisponible — score non calculable pour le moment.</div>';return;}
  const pct=Math.min(100,Math.round(hot/8*100));
  const deriveBase=15,deriveNow=Math.round(deriveBase*(1-0.35*pct/100));
  let msg;
  if(pct>=85)msg=`Acclimatation quasi complète — ta dérive à 30°C devrait être tombée à ~${deriveNow} bpm (au lieu de ${deriveBase}). Les sorties chaudes te coûtent nettement moins qu'en début d'été.`;
  else if(pct>=55)msg=`Bonne acclimatation en cours — dérive attendue ~${deriveNow} bpm à 30°C (au lieu de ${deriveBase}). Chaque sortie chaude consolide l'adaptation.`;
  else if(pct>=25)msg=`Acclimatation partielle — dérive attendue ~${deriveNow} bpm à 30°C. Encore quelques expositions régulières pour en tirer le plein bénéfice.`;
  else msg=`Peu d'expositions récentes — la chaleur te coûte le tarif plein (~${deriveBase} bpm à 30°C). C'est normal en début d'été ou après une coupure.`;
  el.innerHTML=`
    <div class="heat-row"><span class="heat-pct">${pct}%</span><div class="heat-bar"><div class="heat-fill" style="width:${pct}%"></div></div></div>
    <div class="heat-count">${hot} exposition${hot>1?'s':''} >25°C sur ${total} séance${total>1?'s':''} (21 j)</div>
    <div class="heat-msg">${msg}</div>`;
}
function _saisonRender(){
  const el=document.getElementById('saison-body');if(!el)return;
  if(typeof SAISON_EFF==='undefined'||!SAISON_EFF.points||!SAISON_EFF.points.length){el.innerHTML='<div class="eff-loading">Données saisonnières indisponibles.</div>';return;}
  const pts=SAISON_EFF.points;
  const paceStr=s=>{const m=Math.floor(s/60),ss=Math.round(s%60);return m+':'+String(ss).padStart(2,'0');};
  const base=pts[0],cur=pts[pts.length-1];
  const gainSec=Math.round(base.pace_s-cur.pace_s);
  const gainPct=((cur.eff/base.eff)-1)*100;
  // barres : plus l'allure est basse (rapide), plus la barre est haute → on inverse
  const paces=pts.map(p=>p.pace_s),mn=Math.min(...paces),mx=Math.max(...paces),rg=(mx-mn)||1;
  const cols=['#FCCDB0','#F9A070','#F4561D','#C2410C'];
  const bars=pts.map((p,i)=>{
    const h=30+((mx-p.pace_s)/rg)*70; // 30-100%
    return `<div class="sais-col"><div class="sais-bar-wrap"><div class="sais-pace">${paceStr(p.pace_s)}</div><div class="sais-bar" style="height:${h}%;background:${cols[i]||'#F4561D'}"></div></div><div class="sais-lbl">${p.saison}</div><div class="sais-mois">${p.mois}${p.corr?'':''}</div></div>`;
  }).join('');
  el.innerHTML=`
    <div class="sais-head"><span class="sais-gain">${gainSec>=3?'▲ '+gainSec+' s/km':gainSec<=-3?'▼ '+Math.abs(gainSec)+' s/km':'→ stable'}</span><span class="sais-gain-sub">${gainSec>=3?"plus rapide à effort égal depuis l'hiver (+"+gainPct.toFixed(1)+"%)":gainSec<=-3?"plus lent à effort égal qu'en hiver ("+gainPct.toFixed(1)+"%)":"à effort égal, comparable à l'hiver ("+(gainPct>0?'+':'')+gainPct.toFixed(1)+"%)"}</span></div>
    <div class="sais-chart">${bars}</div>
    <div class="sais-note">${SAISON_EFF.note||''} L'été est corrigé de la chaleur par estimation.</div>`;
}
function _decoupRuns(){
  // Sorties eligibles avec un KPI decouplage valide (calcule au log, jamais recalcule ici)
  var out=[];
  Object.keys(SEANCES_BY_WEEK).forEach(function(wk){
    (SEANCES_BY_WEEK[wk]||[]).forEach(function(s){
      var r=s.realise||{},d=r.decouplage;
      if(!d||d.qualite!=='fiable'||typeof d.pct!=='number'||!s.date)return;
      out.push({date:s.date,titre:s.titre||s.type,km:r.km,d:d});
    });
  });
  return out.sort(function(a,b){return a.date<b.date?-1:1;});
}
function _decoupVerdict(d){
  var ecart=d.pct-d.attendu;
  if(d.pct<3)                return {t:"Footing ma\u00eetris\u00e9",c:"#16a34a",f:"var(--ok-fond)"};
  if(ecart<=-2)              return {t:"Bien tenu",c:"#16a34a",f:"var(--ok-fond)"};
  if(d.pct<6||ecart<=0)      return {t:"Conforme",c:"#16a34a",f:"var(--ok-fond)"};
  if(d.pct<9||ecart<=1.5)    return {t:"Sous tension",c:"#8F5A07",f:"var(--warn-fond)"};
  return {t:"S\u00e9ance subie",c:"#b91c1c",f:"var(--danger-fond)"};
}
function _decoupRender(){
  var el=document.getElementById('decoup-body');if(!el)return;
  var runs=_decoupRuns();
  var src=document.getElementById('decoup-src');
  if(!runs.length){
    if(src)src.textContent='';
    el.innerHTML='<div class="eff-loading">Aucune sortie \u00e9ligible pour le moment. Le d\u00e9couplage se calcule sur les footings et sorties longues sur route.</div>';
    return;
  }
  var MAXG=14;
  var last=runs[runs.length-1],d=last.d,v=_decoupVerdict(d);
  var fdate=function(iso){var M=['janv.','f\u00e9vr.','mars','avr.','mai','juin','juil.','ao\u00fbt','sept.','oct.','nov.','d\u00e9c.'];
    var x=new Date(iso+'T12:00:00');return isNaN(x)?iso:(x.getDate()+' '+M[x.getMonth()]);};
  var num=function(n){return n.toFixed(1).replace('.',',');};
  if(src)src.innerHTML=fdate(last.date)+' \u00b7 '+_acNb(+last.km,2)+' km<br>'+d.fen_min+' min analys\u00e9es';
  var posC=Math.max(0,Math.min(100,d.pct/MAXG*100)),posA=Math.max(0,Math.min(100,d.attendu/MAXG*100));
  var sousDessus=d.pct<d.attendu?'<strong style="color:'+_tc(v.c)+'">tu es en dessous</strong>':'<strong style="color:'+_tc(v.c)+'">tu es au-dessus</strong>';
  var rows=runs.slice().reverse().slice(0,8).map(function(r){
    var vv=_decoupVerdict(r.d);
    return '<div class="dc-row"><div class="dc-dot" style="background:'+vv.c+'"></div>'+
      '<div class="dc-main"><div class="dc-t">'+r.titre+'</div>'+
      '<div class="dc-s">'+fdate(r.date)+' \u00b7 '+_acNb(+r.km,2)+' km \u00b7 '+r.d.temp+' \u00b0C \u00b7 attendu ~'+r.d.attendu+' %</div></div>'+
      '<div class="dc-track"><div class="dc-fill" style="width:'+Math.min(100,r.d.pct/MAXG*100)+'%;background:'+vv.c+'"></div></div>'+
      '<div class="dc-v" style="color:'+_tc(vv.c)+'">'+num(r.d.pct)+' %</div></div>';
  }).join('');
  el.innerHTML=
    '<div class="dc-hero"><span class="dc-val" style="color:'+_tc(v.c)+'">'+num(d.pct)+' %</span>'+
      '<span class="dc-verdict" style="color:'+_tc(v.c)+';background:'+v.f+'">'+v.t+'</span></div>'+
    '<div class="dc-sub">Attendu ~'+d.attendu+' % vu la dur\u00e9e ('+d.fen_min+' min) et la temp\u00e9rature ('+d.temp+' \u00b0C) \u2014 '+sousDessus+'.</div>'+
    '<div class="dc-gauge"><div class="dc-bar"></div>'+
      '<div class="dc-exp" style="left:calc('+posA+'% - 1px)"></div>'+
      '<div class="dc-cursor" style="left:calc('+posC+'% - 2px)"></div></div>'+
    '<div class="dc-scale"><span>0 %</span><span style="left:21.43%">3</span><span style="left:42.86%">6</span><span style="left:64.29%">9</span><span>14 %</span></div>'+
    '<div class="dc-split">'+
      '<div class="dc-cell"><b>'+d.p1+' \u00b7 '+d.fc1+'</b><span>1re moiti\u00e9</span></div>'+
      '<div class="dc-cell"><b>'+d.p2+' \u00b7 '+d.fc2+'</b><span>2e moiti\u00e9</span></div>'+
      '<div class="dc-cell"><b>'+(d.bpm>0?'+':'')+num(d.bpm)+' bpm</b><span>d\u00e9rive FC</span></div>'+
    '</div>'+
    '';
  // La liste de tendance (491 px pour 7 sorties) partait le detail utile sous
  // 5 ecrans de scroll : elle vit desormais dans la zone Progression.
  var elT=document.getElementById('decoup-trend-body');
  if(elT){
    elT.innerHTML=(runs.length>1)
      ? rows+'<div class="dc-note">Une valeur isol\u00e9e est du bruit : <strong>c\'est la tendance qui compte</strong>. Voir ce chiffre baisser \u00e0 conditions comparables, c\'est la preuve que ton endurance progresse.</div>'
      : '<div class="eff-loading">Une seule sortie \u00e9ligible pour l\'instant \u2014 la tendance se construira avec les prochaines.</div>';
  }
}
/* ===== PROFIL DE COUREUR (radar 7 axes) =====
   Chaque axe est note sur 99 avec des bornes AMATEUR (1 = debutant,
   99 = tres bon amateur), volontairement pas une echelle elite : l'objectif
   est que la note bouge visiblement quand Loic progresse.
   Deux lectures : PROFIL GENERAL (moyenne simple) et INDICE NICE (pondere
   par la pertinence marathon, la montagne y pesant zero). */
function _profilNote(v,pire,mieux){
  if(pire===mieux)return 50;
  return Math.max(1,Math.min(99,Math.round((v-pire)/(mieux-pire)*99)));
}
function _profilPaceS(a){var m=/(\d+):(\d+)/.exec(a||'');return m?(+m[1])*60+(+m[2]):null;}
function _profilAxes(){
  var S=[];
  Object.keys(SEANCES_BY_WEEK).forEach(function(wk){
    (SEANCES_BY_WEEK[wk]||[]).forEach(function(s){
      var r=s.realise;
      if(_estCourue(s)&&+wk>_curWeek()-26)S.push({w:+wk,s:s,r:r,n:_nature(s)}); /* 26 dernières semaines, séances écourtées comprises */
    });
  });
  if(S.length<5)return null;
  var CUR=_curWeek();
  var med=function(a){if(!a.length)return null;var b=a.slice().sort(function(x,y){return x-y;});
    var n=b.length,h=Math.floor(n/2);return n%2?b[h]:(b[h-1]+b[h])/2;};
  var moy=function(a){return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:0;};
  var ecart=function(a){var m=moy(a);return Math.sqrt(moy(a.map(function(x){return (x-m)*(x-m);})));};
  var fmt=function(p){p=Math.round(p);return Math.floor(p/60)+':'+String(p%60).padStart(2,'0');};

  // 1. VITESSE — meilleure pointe sur les seances de vitesse
  // On extrait TOUTES les allures du commentaire et on garde la plus rapide :
  // la premiere occurrence est souvent celle de l'echauffement, pas la pointe.
  var pointes=[];
  S.filter(function(x){return x.n==='qualite'&&/vma|vitesse/i.test((x.s.type||'')+(x.s.titre||''));})
   .forEach(function(x){
     var txt=x.r.commentaire||'',m,re=/(\d):(\d\d)\/km/g,loc=[];
     while((m=re.exec(txt))!==null){var v=(+m[1])*60+(+m[2]);if(v>=150&&v<=400)loc.push(v);}
     if(loc.length)pointes.push(Math.min.apply(null,loc));
   });
  var pointe=pointes.length?Math.min.apply(null,pointes):null;
  var vit=pointe?_profilNote(pointe,270,170):50;

  // 2. SEUIL — meilleure allure tenue sur un bloc seuil
  var seuils=S.filter(function(x){return x.n==='qualite'&&/seuil/i.test((x.s.type||'')+(x.s.titre||''));})
    .map(function(x){return _profilPaceS(x.r.allure);}).filter(Boolean);
  var seu=seuils.length?_profilNote(Math.min.apply(null,seuils),360,240):50;

  // 3. ENDURANCE — plus longue sortie + volume hebdo moyen
  // On utilise les 4 dernieres semaines COMPLETES (CUR exclue) : la semaine en
  // cours est par nature partielle et comparee telle quelle a des semaines
  // terminees, elle fait chuter artificiellement la moyenne -- exactement le
  // biais deja corrige sur les tendances des KPI (build 148, le "-57%" du
  // mardi matin). Meme cause, deux endroits differents : corrige ici aussi.
  var plusLong=Math.max.apply(null,S.map(function(x){return x.r.km;}));
  var vols=[];for(var w=CUR-4;w<=CUR-1;w++){
    vols.push(S.filter(function(x){return x.w===w;}).reduce(function(a,x){return a+x.r.km;},0));}
  var end=Math.round(_profilNote(plusLong,10,42)*0.6+_profilNote(moy(vols),25,75)*0.4);

  // 4. DURABILITE — mediane des decouplages valides
  var dcs=S.map(function(x){return x.r.decouplage;})
    .filter(function(d){return d&&d.qualite==='fiable'&&typeof d.pct==='number';})
    .map(function(d){return d.pct;});
  var dcm=dcs.length?med(dcs):null;
  var dur=dcm!==null?_profilNote(dcm,12,3):50;

  // 5. ALLURE MARATHON — allure produite a FC 148-162 hors seances de qualite.
  //    C'est l'axe le plus important pour Nice : il mesure directement
  //    la capacite a produire l'allure cible au bon cout cardiaque.
  var amc=S.filter(function(x){
      return /^(facile|soutenue)$/.test(x.n)&&x.r.fc_moy&&x.r.fc_moy>=148&&x.r.fc_moy<=162
             &&_profilPaceS(x.r.allure)&&x.w>=CUR-7;})
    .map(function(x){return _profilPaceS(x.r.allure);});
  var amp=amc.length?med(amc):null;
  var am=amp!==null?_profilNote(amp,370,300):50;

  // 6. MONTAGNE
  var dmax=Math.max.apply(null,S.map(function(x){return x.r.elevation_gain||0;}));
  var dtot=S.reduce(function(a,x){return a+(x.r.elevation_gain||0);},0);
  /* échelle portée au niveau d'un trail long (2 000 m en une sortie, 15 000 m en 26 semaines) : l'ancienne plafonnait à 99 */
  var mon=Math.round(_profilNote(dmax,50,2000)*0.6+_profilNote(dtot,1000,15000)*0.4);

  // 7. CONSTANCE — assiduite + regularite du volume (remplace l'ecart-type de
  //    cadence de la v1, qui variait legitimement selon le type de seance)
  // MEME CORRECTIF que ci-dessus : semaines completes uniquement (CUR-4..CUR-1).
  // Avant, une semaine a 2 seances sur 6 prevues (mardi de la semaine en cours)
  // faisait tomber ce score a 21/99 en lisant un simple decalage de calendrier
  // comme une irregularite d'entrainement.
  var nbs=[];for(var w2=CUR-4;w2<=CUR-1;w2++){
    nbs.push(S.filter(function(x){return x.w===w2;}).length);}
  var cv=moy(vols)>0?ecart(vols)/moy(vols)*100:40;
  var con=Math.round(_profilNote(moy(nbs),2,5.5)*0.6+_profilNote(cv,40,10)*0.4);

  /* 8. DISCIPLINE D'ALLURE — part des km courus dans leur cible, à 5 s près, sur les 8 dernières séances
     dont la cible est lisible (realise.disc, calculé au build ; même règle que « Où j'en suis »).
     Avant : note figée sur cinq séances d'août écrites en dur. */
  var dsc=S.filter(function(x){return Array.isArray(x.r.disc)&&x.r.disc[1]>0;}).sort(function(a,b){return a.s.date<b.s.date?-1:1;}).slice(-8);
  var dIn=dsc.reduce(function(a,x){return a+x.r.disc[0];},0),dTot=dsc.reduce(function(a,x){return a+x.r.disc[1];},0);
  var dPct=dTot?Math.round(dIn/dTot*100):null,dis=dPct===null?50:_profilNote(dPct,0,100);

  var axes=[
    {k:'VITESSE',v:vit,d:pointe?('pointe '+fmt(pointe)+'/km sur 30 sec'):'—'},
    {k:'SEUIL',v:seu,d:seuils.length?(fmt(Math.min.apply(null,seuils))+'/km sur bloc seuil'):'—'},
    {k:'ENDURANCE',v:end,d:Math.round(plusLong)+' km max · '+Math.round(moy(vols))+' km/sem'},
    {k:'DURABILITÉ',v:dur,d:dcm!==null?('découplage médian '+dcm.toFixed(1).replace('.',',')+' %'):'—'},
    {k:'ALLURE MARATHON',v:am,d:amp!==null?(fmt(amp)+'/km à FC 148-162 · '+amc.length+' sorties'):'—'},
    {k:'MONTAGNE',v:mon,d:dmax+' m D+ max · '+dtot+' m cumulés'},
    {k:'CONSTANCE',v:con,d:moy(nbs).toFixed(1).replace('.',',')+' séances/sem · volume ±'+Math.round(cv)+' %'},
    {k:"DISCIPLINE D'ALLURE",v:dis,d:dPct===null?'—':dPct+' % des km dans la cible · '+dsc.length+' dernières séances'}
  ];
  /* INDICE TRAIL : pondération pour les objectifs 2027 (LUT, Pilatrail, SaintéLyon). L'allure marathon et la vitesse
     pure restent affichées sans peser. L'indice Nice a été retiré une fois le marathon couru. */
  var POIDS={'ENDURANCE':.24,'MONTAGNE':.22,'DURABILITÉ':.18,'CONSTANCE':.14,'SEUIL':.12,"DISCIPLINE D'ALLURE":.10,'VITESSE':0,'ALLURE MARATHON':0};
  return {axes:axes,
          general:Math.round(moy(axes.map(function(a){return a.v;}))),
          indice:Math.round(axes.reduce(function(a,x){return a+x.v*(POIDS[x.k]||0);},0))};
}
function _profilCouleur(v){return v>=85?'#F4561D':v>=70?'#16a34a':v>=55?'#16a34a':v>=40?'#CA8A04':'#DC2626';}
/* Ouverture facon pack : l'enveloppe se dechire le long d'un trace cardiaque,
   puis le radar s'ecrit comme une trace GPS qui s'enregistre.
   Ne se declenche qu'a la PREMIERE decouverte (memorisee en localStorage),
   puis reste rejouable via le bouton du pied de carte — sinon l'animation
   deviendrait une friction a chaque ouverture du Cockpit. */
var _PROFIL_CLE='profil_ouvert_v1';
function _profilDejaOuvert(){try{return localStorage.getItem(_PROFIL_CLE)==='1';}catch(e){return true;}}
function _profilMarquerOuvert(){try{localStorage.setItem(_PROFIL_CLE,'1');}catch(e){}}
function _profilOuvrir(){
  var w=document.getElementById('profil-pack');if(!w)return;
  if(w.classList.contains('ouvert'))return;
  w.classList.add('ouvert');
  w.setAttribute('aria-label','Carte revelee');
  _profilMarquerOuvert();
  setTimeout(function(){
    document.querySelectorAll('#profil-body .pr-fill').forEach(function(f){f.style.width=f.dataset.w+'%';});
  },60);
  var el=document.getElementById('pr-score');
  if(el){var cible=+el.dataset.cible||0,t0=performance.now(),D=900;
    requestAnimationFrame(function tic(t){
      var k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);
      el.textContent=Math.round(cible*e);
      if(k<1)requestAnimationFrame(tic);});}
}
function _profilRejouer(){
  var w=document.getElementById('profil-pack');if(!w)return;
  w.classList.remove('ouvert');
  w.setAttribute('role','button');w.setAttribute('tabindex','0');
  document.querySelectorAll('#profil-body .pr-fill').forEach(function(f){f.style.width='0';});
  var el=document.getElementById('pr-score');if(el)el.textContent='0';
  w.setAttribute('aria-label','Ouvrir ta carte de profil');
}
function _profilRender(){
  var el=document.getElementById('profil-body');if(!el)return;
  var P=null;try{P=_profilAxes();}catch(e){}
  if(!P){el.innerHTML='<div class="eff-loading">Pas encore assez de séances loggées.</div>';return;}
  var A=P.axes,N=A.length,CX=150,CY=128,R=90;
  var ang=function(i){return -Math.PI/2+i*2*Math.PI/N;};
  var pt=function(i,r){return [CX+Math.cos(ang(i))*r,CY+Math.sin(ang(i))*r];};
  var svg='';
  [0.25,0.5,0.75,1].forEach(function(f){
    svg+='<polygon class="pr-grid'+(f===0.5?' mid':'')+'" points="'+
      A.map(function(_,i){return pt(i,R*f).map(function(n){return n.toFixed(1);}).join(',');}).join(' ')+'"/>';});
  A.forEach(function(_,i){var p=pt(i,R);
    svg+='<line class="pr-ax" x1="'+CX+'" y1="'+CY+'" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'"/>';});
  svg+='<polygon class="pr-shape" points="'+
    A.map(function(a,i){return pt(i,R*a.v/99).map(function(n){return n.toFixed(1);}).join(',');}).join(' ')+'"/>';
  A.forEach(function(a,i){var p=pt(i,R*a.v/99);
    svg+='<circle class="pr-pt" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3.4"/>';});
  A.forEach(function(a,i){
    var p=pt(i,R+20),an='middle';
    if(p[0]>CX+12)an='start';else if(p[0]<CX-12)an='end';
    var court=a.k==='ALLURE MARATHON'?'ALL. MARATHON':a.k==="DISCIPLINE D'ALLURE"?'DISCIPLINE':a.k;
    svg+='<text class="pr-lbl" x="'+p[0].toFixed(1)+'" y="'+p[1].toFixed(1)+'" text-anchor="'+an+'">'+court+'</text>';
    svg+='<text class="pr-val" x="'+p[0].toFixed(1)+'" y="'+(p[1]+11).toFixed(1)+'" text-anchor="'+an+'" style="fill:'+_tc(_profilCouleur(a.v))+'">'+a.v+'</text>';});
  var tri=A.slice().sort(function(x,y){return y.v-x.v;});
  var scelle=false; /* lot 5 : la carte de profil s'affiche d'emblée (plus de sceau ni d'animation en boucle) */
  var rangs=[[90,'Élite'],[80,'Compétiteur'],[65,'Affûté'],[50,'Régulier'],[0,'Coureur']];
  var rang=rangs.filter(function(r){return P.indice>=r[0];})[0][1];
  var faible=tri[N-1];

  var carte=
    '<div class="pr-glob"><div class="pr-gnum chiffre" id="pr-score" data-cible="'+P.indice+'">'+(scelle?0:P.indice)+'</div>'+
      '<div class="pr-gtxt">'+
        '<span class="pr-rang">'+rang+'</span>'+
        '<div class="pr-gt">Indice trail</div>'+
        '<div class="pr-gs">Profil général '+P.general+' · pondéré pour tes trails 2027<br>'+
        'Fort : <strong>'+tri[0].k.toLowerCase()+'</strong> · À travailler : <strong>'+faible.k.toLowerCase()+'</strong></div>'+
      '</div></div>'+
    '<svg viewBox="-45 0 390 272" class="pr-svg">'+svg+'</svg>'+
    '<div class="pr-list">'+A.map(function(a){var c=_profilCouleur(a.v);
      return '<div class="pr-row"><div class="pr-n" style="color:'+c+'">'+a.k+'</div>'+
        '<div class="pr-track"><div class="pr-fill" data-w="'+a.v+'" style="width:'+(scelle?0:a.v)+'%;background:'+c+'"></div></div>'+
        '<div class="pr-v" style="color:'+_tc(c)+'">'+a.v+'</div></div>'+
        '<div class="pr-d">'+a.d+'</div>';}).join('')+'</div>'+
    '<div class="dc-note">Échelle amateur : <strong>1 = débutant, 99 = très bon amateur</strong>. '+
    'L\'indice trail pondère les axes pour le LUT, le Pilatrail et la SaintéLyon : endurance et montagne d\'abord. '+
    '</div>';

  el.innerHTML=
    '<div class="pr-pack'+(scelle?'':' ouvert')+'" id="profil-pack"'+
      (scelle?' role="button" tabindex="0" aria-label="Ouvrir ta carte de profil"':'')+'>'+
      '<div class="pr-moitie pr-haut"></div><div class="pr-moitie pr-bas"></div>'+
      '<svg class="pr-ecg" viewBox="0 0 300 76" aria-hidden="true">'+
        '<path d="M0 38 H54 l7-19 l7 38 l6-26 l5 14 h30 l7-32 l7 52 l6-30 l5 12 h48 l7-22 l7 40 l6-26 l5 12 H300"/></svg>'+
      '<div class="pr-sceau">'+
        '<div class="pr-sigle"></div>'+
        '<div class="pr-sceau-t">Ton profil de coureur</div>'+
        '<div class="pr-sceau-s">Sept qualités, mesurées sur tes séances. Scellé jusqu\'à maintenant.</div>'+
        '<div class="pr-appui">Appuie pour déchirer</div>'+
      '</div>'+
      '<div class="pr-carte">'+carte+'</div>'+
    '</div>';

  // Ecouteurs poses SYSTEMATIQUEMENT : apres un rejeu le pack redevient scelle,
  // il doit rester ouvrable. _profilOuvrir() sort de lui-meme si deja ouvert.
  var w=document.getElementById('profil-pack');
  if(w){
    w.addEventListener('click',function(e){
      if(e.target.closest('.pr-rejouer'))return;   // le bouton rejouer garde son propre role
      _profilOuvrir();});
    w.addEventListener('keydown',function(e){
      if(e.key==='Enter'||e.key===' '){
        if(document.activeElement&&document.activeElement.closest('.pr-rejouer'))return;
        e.preventDefault();_profilOuvrir();}});
  }
}
/* Bascule des 3 zones du Cockpit.
   Principe d'organisation : la FREQUENCE DE DECISION, pas le type de donnee.
   Zone 1 "Aujourd'hui"  -> ce qui decide de la seance du jour (forme, resume,
                            charge/ACWR, verdict de la derniere sortie)
   Zone 2 "Progression"  -> ce qui se lit a la semaine ou au mois
   Zone 3 "Analyse"      -> les graphes detailles, consultes occasionnellement
   Avant ce decoupage, le Cockpit faisait 5318 px (6,3 ecrans) : tout ce qui
   se trouvait au-dela du 2e ecran n'etait jamais consulte, y compris le
   resume executif qui est pourtant l'information la plus actionnable. */
/* ===== COCKPIT — lot 5 « blanc et orange » (maquette validée le 28/10/2026) ===== */
function _vo2Qual(v){return {qual:v>=55?'niveau performant':v>=48?'très bon niveau':v>=42?'bon niveau amateur':v>=38?'coureur régulier':'en construction',
  mara:v>=46?'entre 3h20 et 3h35':v>=42?'entre 3h35 et 3h50':v>=38?'entre 3h50 et 4h10':'au-delà de 4h10'};}
/* carte Charge (ACWR du jour, même source que le reste de l'app) et barres des kilomètres par semaine */
function _ckAujourdhui(){
  var a=null;try{a=_dynamicACWR();}catch(e){}
  var v=document.getElementById('ck-acwr-val');if(v)v.style.color='';
  if(typeof a==='number'&&isFinite(a)){
    var z=a<0.8?['ne','Sous-charge','La charge récente est en dessous de ton habitude des quatre dernières semaines.']:a<=1.3?['ok','Zone optimale','La charge récente est cohérente avec ton habitude des quatre dernières semaines.']
      :a<=1.5?['wa','Vigilance','La charge récente dépasse ton habitude : surveille la récupération.']:['da','Surcharge','La charge récente dépasse nettement ton habitude : risque de blessure, allège.'];
    var pu=document.getElementById('ckc-puce');if(pu){pu.className='ac-puce '+z[0];pu.textContent=z[1];}
    var pos=Math.max(0,Math.min(100,(a-0.5)/1.5*100)),pt=document.getElementById('ckc-pt');if(pt)pt.style.left='calc('+pos.toFixed(1)+'% - 11px)';
    var b=document.getElementById('ckc-barre');if(b)b.setAttribute('aria-label','ACWR '+_acNb(a,2)+' : '+z[1].toLowerCase()+' (zone optimale de 0,8 à 1,3)');
    var ph=document.getElementById('ckc-phrase');if(ph)ph.textContent=z[2];
  }
  var box=document.getElementById('ck-sem-barres'),PW=(typeof _CK!=='undefined'&&_CK)?_CK._PW:null;if(!box||!PW||!PW.VOL)return;
  var cur=_curWeek(),ws=[];for(var w=cur-11;w<=cur;w++)ws.push({w:w,km:+(PW.VOL[w]||0)});
  var mx=Math.max(20,Math.ceil(Math.max.apply(null,ws.map(function(o){return o.km;}))/20)*20),W=358,H=170,L=30,R=4,T=12,B=22,bw=(W-L-R)/ws.length,y=function(k){return T+(H-T-B)*(1-k/mx);};
  var g='<g stroke="#ECECEF" stroke-width="1">',lab='';for(var t=0;t<=mx;t+=20){g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(t).toFixed(1)+'" y2="'+y(t).toFixed(1)+'"'+(t===0?' stroke="#D4D4D8"':'')+'/>';lab+='<text x="'+(L-6)+'" y="'+(y(t)+4).toFixed(1)+'">'+t+'</text>';}
  g+='</g>';var bars='',xl='';
  ws.forEach(function(o,i){var x=L+i*bw+bw*0.18,ww=bw*0.64,enc=o.w===cur;
    bars+=o.km>0?'<rect class="tr-b" style="--i:'+i+'" x="'+x.toFixed(1)+'" y="'+y(o.km).toFixed(1)+'" width="'+ww.toFixed(1)+'" height="'+(y(0)-y(o.km)).toFixed(1)+'" rx="3"'+(enc?' fill-opacity=".35"':'')+'/>':'<rect x="'+x.toFixed(1)+'" y="'+(y(0)-2).toFixed(1)+'" width="'+ww.toFixed(1)+'" height="2" fill="#D4D4D8"/>';
    if((cur-o.w)%2===0)xl+='<text x="'+(x+ww/2).toFixed(1)+'" y="'+(H-6)+'"'+(enc?' fill="#C2410C"':'')+'>'+semDate(o.w)+'</text>';});
  box.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="100%" class="ck-semsvg" role="img" aria-label="Kilomètres par semaine, du '+semDate(ws[0].w)+' au '+semDate(cur)+' : '+ws.map(function(o){return _acNb(o.km);}).join(', ')+' (en cours)">'+g
    +'<g class="ck-ax" text-anchor="end">'+lab+'</g><g fill="var(--primary)">'+bars+'</g><g class="ck-ax" text-anchor="middle">'+xl+'</g></svg>';
  var lg=document.getElementById('ck-sem-leg');if(lg)lg.textContent='Barre pâle : semaine en cours ('+_acNb(ws[ws.length-1].km,1)+' km).';
}
var _ckZoneActive=1;
function _ckTabsA11y(){
  var tl=document.querySelector('#vue-cockpit .ck-zones');if(!tl)return;
  tl.querySelectorAll('.ck-z').forEach(function(t){var z=t.dataset.zone;t.id='ck-tab-'+z;t.setAttribute('aria-controls','ck-zone-'+z);
    t.tabIndex=t.getAttribute('aria-selected')==='true'?0:-1;});
  document.querySelectorAll('#vue-cockpit .ck-zone').forEach(function(p){var z=p.dataset.zone;p.id='ck-zone-'+z;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby','ck-tab-'+z);});
  if(!tl._kb){tl._kb=1;tl.addEventListener('keydown',function(e){
    var ts=[].slice.call(tl.querySelectorAll('.ck-z')),i=ts.indexOf(document.activeElement);if(i<0)return;
    var j=e.key==='ArrowRight'?(i+1)%ts.length:e.key==='ArrowLeft'?(i-1+ts.length)%ts.length:e.key==='Home'?0:e.key==='End'?ts.length-1:-1;
    if(j<0)return;e.preventDefault();ts[j].focus();ts[j].click();});}
}
function _ckZone(n,el){
  _ckZoneActive=n;
  document.querySelectorAll('#vue-cockpit .ck-zone').forEach(function(z){
    z.style.display=(+z.dataset.zone===n)?'':'none';});
  document.querySelectorAll('#vue-cockpit .ck-z').forEach(function(b){b.classList.remove('ck-z-on');b.setAttribute('aria-selected','false');});
  var b=el||document.querySelector('#vue-cockpit .ck-z[data-zone="'+n+'"]');if(b){b.classList.add('ck-z-on');b.setAttribute('aria-selected','true');}
  _ckTabsA11y();
  var v=document.getElementById('vue-cockpit');if(v)v.scrollTop=0;
  window.scrollTo(0,0);
}
/* Fraicheur : chaque carte du Cockpit affiche sa source et la date de sa donnee (COCKPIT_SOURCES, genere par gen.py). */
function _ckFreshness(){
  try{
    if(typeof COCKPIT_SOURCES==='undefined')return;
    var now=new Date();now.setHours(12,0,0,0);
    var M=['janv.','f\u00e9vr.','mars','avr.','mai','juin','juil.','ao\u00fbt','sept.','oct.','nov.','d\u00e9c.'];
    var fr=function(d){var x=d.split('-');return +x[2]+' '+M[+x[1]-1];};
    document.querySelectorAll('.ck-card,#saison-card,.kpi').forEach(function(card){
      if(card.querySelector(':scope > .ck-fresh'))return;
      var te=card.querySelector('.ck-ct,.vo2-lbl,.kpi-t');if(!te)return;
      var t=te.textContent||'';
      var src=COCKPIT_SOURCES.find(function(c){return t.indexOf(c.carte)>=0;});
      if(!src)return;
      if(card.classList.contains('kpi')&&!/Performances/.test(t))return;
      var age=Math.round((now-new Date(src.date+'T12:00:00'))/86400000);
      var el=document.createElement('div');el.className='ck-fresh'+(age>14?' ck-fresh-old':'');
      el.textContent='Source : '+src.source+' \u00b7 \u00e0 jour au '+fr(src.date)+(age>14?' ('+age+' jours)':'');
      card.appendChild(el);
    });
  }catch(e){}
}
function renderCockpit(){
  const el=document.getElementById('cockpit-contenu');
  if(el.innerHTML.trim()){_ckRenderAll(_ckWin);_ckAujourdhui();return;}
  const FC_RANGE={'Z1':'<134 bpm','Z2':'134-154','Z3':'154-167','Z4+':'>167 bpm'};
  function card(id,title,sub,valId,valSuffix,chartH,extra,helpKey){
    const hb=helpKey?`<button class="ck-help" onclick="event.stopPropagation();openCkHelp('${helpKey}')">?</button>`:'';
    return`<div class="ck-card"><div class="ck-ch"><div><div class="ck-ct">${title}${hb}</div><div class="ck-cs" id="${id}-sub">${sub}</div></div>${valId?`<div style="text-align:right"><div class="ck-big" id="${valId}">—</div>${valSuffix?'<div class="ck-cs">'+valSuffix+'</div>':''}</div>`:''}</div><div class="ck-cw" id="${id}W"><svg id="${id}" height="${chartH}" style="display:block;width:100%"></svg><div class="ck-tt" id="${id}T"></div></div><div class="ck-xl" id="${id}X"></div>${extra||''}</div>`;
  }
  const _f=computeFormeScore();
  const _fcol=_f.color||'#F4561D';
  const _ftrend=_f.trend||'→';
  const _now=new Date();
  const _hh=String(_now.getHours()).padStart(2,'0'),_mm=String(_now.getMinutes()).padStart(2,'0');
  const _sig=String(_f.signal||'').split(/\s+·\s+/),_ck=(x)=>x?x.charAt(0).toUpperCase()+x.slice(1):'';
  const _ind=(_f.components||[]).map(function(c){var lab=c.label==='ACWR'?'Charge':c.label,det=String(c.detail||'').replace(/(\d+)\/(\d+) séances échues/,'$1 séances sur $2 échues').replace(/(\d)\.(\d)/g,'$1,$2').replace(/\s*[↑↓→]+\s*$/,'').replace(/^ACWR\s*/,'');
    var etat=c.score>=65?'ok':c.score>=50?'ne':'wa',ico=etat==='ok'?_acIco('check',20):etat==='ne'?'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>':'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7l12 12M17 11v8H9"/></svg>';
    return '<div class="ckf-r '+etat+'"><span class="ckf-i">'+ico+'</span><p class="ckf-l">'+lab+'</p><p class="ckf-d">'+det+'</p></div>';}).join('');
  const _v=_estimVO2(),_vq=_v?_vo2Qual(_v.vo2):null;
  el.innerHTML=`
<div class="ck-page">
<header class="vue-tete"><p class="ac-lb">Au ${_acJour(_now,true)}</p><h1 class="vue-titre">Cockpit</h1></header>
<div class="ck-zones" role="tablist" aria-label="Rubriques du Cockpit"><button class="ck-z ck-z-on" role="tab" aria-selected="true" data-zone="1" onclick="_ckZone(1,this)">Aujourd'hui</button><button class="ck-z" role="tab" aria-selected="false" data-zone="2" onclick="_ckZone(2,this)">Progression</button><button class="ck-z" role="tab" aria-selected="false" data-zone="4" onclick="_ckZone(4,this)">Records</button><button class="ck-z" role="tab" aria-selected="false" data-zone="3" onclick="_ckZone(3,this)">Analyse</button></div>
<div class="ck-zone" data-zone="1">
<section class="ck-c" aria-labelledby="ckf-h">
  <h2 class="ac-h2" id="ckf-h">Forme du jour</h2>
  <div class="ckf-t">
    <button type="button" class="ckf-anneau" onclick="openCkHelp('forme')" aria-label="Forme du jour : ${_f.score} sur 100. Comment elle est calculée">
      <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="ckf-bg"/><circle cx="60" cy="60" r="52" class="ckf-fg" stroke="${_f.score<52?'var(--danger)':'var(--primary)'}" transform="rotate(-90 60 60)" stroke-dasharray="326.7" stroke-dashoffset="${(326.7*(1-_f.score/100)).toFixed(1)}"/></svg>
      <span class="ckf-v" aria-hidden="true"><span class="ac-n" id="ck-hero-num">${_f.score}</span><span class="ac-lb">sur 100</span></span>
    </button>
    <div class="ac-min"><p class="ckf-sig">${_ck(_sig[0])}</p>${_sig[1]?`<p class="ckf-sous">${_ck(_sig.slice(1).join(' · '))}</p>`:''}<p class="ac-lb ckf-fresh">Recalculée aujourd’hui à ${_hh}:${_mm}</p></div>
  </div>
  <div class="ckf-ind">${_ind}</div>
</section>
<section class="ck-c" aria-labelledby="ckc-h">
  <div class="ck-c-t"><div><h2 class="ac-h2" id="ckc-h">Charge</h2><p class="ac-lb">Rapport aiguë / chronique (ACWR)</p></div><span class="ac-puce" id="ckc-puce"></span></div>
  <p class="ckc-v ac-n" id="ck-acwr-val">—</p>
  <div class="ckc-barre" id="ckc-barre" role="img" aria-label="ACWR"><div class="ckc-zones" aria-hidden="true"><i class="z0"></i><i class="z1"></i><i class="z2"></i><i class="z3"></i></div><span class="ckc-pt" id="ckc-pt" aria-hidden="true"></span></div>
  <div class="ckc-labs" aria-hidden="true"><span style="left:20%">0,8</span><span style="left:53.3%">1,3</span><span style="left:66.7%">1,5</span></div>
  <p class="ck-phrase" id="ckc-phrase"></p>
</section>
${_v?`<section class="ck-c" aria-labelledby="ckv-h">
  <div class="ck-c-t ck-c-b"><div><h2 class="ac-h2" id="ckv-h">VO₂max estimée <button class="vo2-help" onclick="openCkHelp('vo2')" aria-label="Qu'est-ce que la VO2max ?">?</button></h2><p class="ac-lb">Efforts des 26 dernières semaines</p></div>
  <p class="ck-vo2 ac-n"><span id="vo2-val">${_v.vo2}</span><span class="ac-u">ml/kg/min</span></p></div>
  <p class="ck-phrase" id="vo2-foot">Fourchette ${_v.lo}–${_v.hi} · ${_vq.qual}.</p>
</section>`:''}
<section class="ck-c" aria-labelledby="ck-fen-t">
  <h2 class="ac-h2" id="ck-fen-t">${_ckWin} dernières semaines</h2>
  <div class="ck-toggle ck-tgl-sync" data-tgl="1" role="group" aria-label="Nombre de semaines">
    <button class="ck-tg" onclick="ckWin(2,this)">2 sem.</button><button class="ck-tg" onclick="ckWin(4,this)">4 sem.</button><button class="ck-tg ck-on" onclick="ckWin(8,this)">8 sem.</button><button class="ck-tg" onclick="ckWin(12,this)">12 sem.</button>
  </div>
  <div class="ck-kpis3">
    <div><p class="ac-lb">Distance</p><p class="ac-n ac-n28"><span id="ck-km-val">—</span><span class="ac-u">km</span></p><p class="ck-kd" id="ck-km-trend">—</p></div>
    <div><p class="ac-lb">Effort relatif</p><p class="ac-n ac-n28" id="ck-re-val">—</p><p class="ck-kd" id="ck-re-trend">—</p></div>
    <div><p class="ac-lb">Cadence</p><p class="ac-n ac-n28" id="ck-cad-kpi">—</p><p class="ck-kd" id="ck-cad-trend">—</p></div>
  </div>
  <p class="ac-lb ck-sous-t">Kilomètres par semaine</p><div id="ck-sem-barres"></div><p class="ac-lb ck-leg" id="ck-sem-leg"></p>
</section>
<section class="ck-c eff-card" id="decoup-card" aria-labelledby="ckd-h">
  <div class="ck-c-t"><div><h2 class="ac-h2" id="ckd-h">Dernière sortie analysée <button class="vo2-help" onclick="openCkHelp('decoup')" aria-label="Comment lire le découplage ?">?</button></h2><p class="ac-lb" id="decoup-src"></p></div></div>
  <div class="eff-body" id="decoup-body"></div>
</section>
</div><div class="ck-zone" data-zone="4" style="display:none">
<section class="ck-c" aria-labelledby="ckr-h"><h2 class="ac-h2" id="ckr-h">Records</h2><div class="ckr-liste">${(typeof RECORDS_PERF!=='undefined'?RECORDS_PERF:[]).map(function(r){var sous=r.temps_act&&r.temps_act!==r.temps_rec?(r.record_sub?_ck(r.record_sub)+' · ':'')+'récent : '+r.temps_act:(r.record_sub?_ck(r.record_sub):'');
    return '<div class="ckr-r"><p class="ckr-d">'+String(r.dist).replace(/^Semi.*/,'Semi')+'</p><p class="ckr-s">'+sous+'</p><p class="ac-n ckr-t">'+(r.temps_rec||r.record)+'</p></div>';}).join('')}</div>
  <button type="button" class="ac-btn ac-btn-2 ckr-btn" onclick="_ouvrirRecords()">Les records de la saison</button></section>
</div>`+`
<div class="ck-zone" data-zone="2" style="display:none">
<section class="ck-c" id="ck-ou" aria-labelledby="ck-ou-h"><h2 class="ac-h2" id="ck-ou-h">Où j’en suis</h2><p class="ck-phrase ck-ou-s">5 courbes, un verdict calculé pour chacune.</p><div class="ck-ou-liste" id="ck-ou-liste"><p class="ac-lb">Calcul en cours…</p></div>
<button type="button" class="ac-btn ac-btn-2 ck-ou-btn" onclick="ouJenSuis()">Voir les 5 courbes en détail</button><p class="ac-lb ck-leg">Plus haut, c’est mieux : les allures et la dérive sont inversées. Point creux : estimation d’été corrigée de la chaleur.</p></section>
<div class="ck-toggle ck-tgl-sync" data-tgl="2">
  <button class="ck-tg" onclick="ckWin(2,this)">2 sem.</button>
  <button class="ck-tg" onclick="ckWin(4,this)">4 sem.</button>
  <button class="ck-tg ck-on" onclick="ckWin(8,this)">8 sem.</button>
  <button class="ck-tg" onclick="ckWin(12,this)">12 sem.</button>
</div>
<div class="eff-card" id="profil-card">
  <div class="vo2-top"><span class="vo2-lbl">Profil de coureur <button class="vo2-help" onclick="openCkHelp('profil')" aria-label="Comment lire le profil ?">?</button></span><span class="vo2-src">8 axes · notés sur 99</span></div>
  <div class="eff-body" id="profil-body"></div>
</div>
<div class="eff-card" id="eff-card">
  <div class="vo2-top"><span class="vo2-lbl">Efficience aérobie <button class="vo2-help" onclick="openCkHelp('eff')" aria-label="Qu'est-ce que l'efficience aérobie ?">?</button></span><span class="vo2-src">allure à 145 bpm · corrigée température</span></div>
  <div class="eff-body" id="eff-body"><div class="eff-loading">Analyse des conditions météo de tes séances…</div></div>
</div>
<div class="eff-card" id="heat-card">
  <div class="vo2-top"><span class="vo2-lbl">Acclimatation chaleur <button class="vo2-help" onclick="openCkHelp('heat')" aria-label="Qu'est-ce que l'acclimatation chaleur ?">?</button></span><span class="vo2-src">expositions &gt;25°C · 21 derniers jours</span></div>
  <div class="eff-body" id="heat-body"><div class="eff-loading">Calcul de tes expositions à la chaleur…</div></div>
</div>
<div class="eff-card" id="saison-card">
  <div class="vo2-top"><span class="vo2-lbl">Progression par saison <button class="vo2-help" onclick="openCkHelp('saison')" aria-label="Comment lire la progression par saison ?">?</button></span><span class="vo2-src">allure à 145 bpm · corrigée chaleur</span></div>
  <div class="eff-body" id="saison-body"></div>
</div>
<div class="eff-card" id="decoup-trend-card">
  <div class="vo2-top"><span class="vo2-lbl">Durabilité — tendance <button class="vo2-help" onclick="openCkHelp('decoup')" aria-label="Comment lire le découplage ?">?</button></span><span class="vo2-src">découplage · sorties éligibles</span></div>
  <div class="eff-body" id="decoup-trend-body"></div>
</div>
</div><div class="ck-zone" data-zone="3" style="display:none">
<div class="ck-toggle ck-tgl-sync" id="ck-tgl" data-tgl="3">
  <button class="ck-tg" onclick="ckWin(2,this)">2 sem.</button>
  <button class="ck-tg" onclick="ckWin(4,this)">4 sem.</button>
  <button class="ck-tg ck-on" onclick="ckWin(8,this)">8 sem.</button>
  <button class="ck-tg" onclick="ckWin(12,this)">12 sem.</button>
</div>

<div class="ck-sec ck-sec-tg" data-open="1" onclick="_ckToggleSec(this)">Volume &amp; charge<span class="ck-sec-chev">▾</span></div>
<div class="ck-sec-body" data-sec="1">
<div class="ck-sec">Performance Management Chart</div>
<div class="ck-card"><div class="ck-ch"><div><div class="ck-ct">CTL · ATL · TSB<button class="ck-help" onclick="event.stopPropagation();openCkHelp('pmc')">?</button></div><div class="ck-cs" id="ckPMC-sub">Fitness · Fatigue · Forme</div></div></div><div class="ck-cw" id="ckPMCW"><svg id="ckPMC" height="90" style="display:block;width:100%"></svg><div class="ck-tt" id="ckPMCT">glisse pour voir les valeurs</div></div><div style="display:flex;gap:14px;font-size:var(--t-data);color:var(--texte-deux);margin-top:6px;padding:0 2px"><span><span style="color:var(--primary-deux)">●</span> CTL fitness</span><span><span style="color:var(--warn)">●</span> ATL fatigue</span><span><span style="color:var(--ok-deux)">▌</span> TSB forme</span></div></div>
${card('ckVol','Volume hebdomadaire','',null,null,90,'<div style="font-size:var(--t-data);color:var(--texte-trois);text-align:center;margin-top:4px">touche une barre · ■ prévu</div>','vol')}
<div class="ck-cs" id="ck-vol-sub" style="margin:-4px 0 8px;padding:0 2px"></div>
${card('ckRE','Relative Effort / sem.','charge Strava réelle',null,null,80,'<div style="font-size:var(--t-data);color:var(--texte-trois);text-align:center;margin-top:4px">glisse →</div>','re')}
<div class="ck-card"><div class="ck-ch"><div><div class="ck-ct">ACWR — risque blessure<button class="ck-help" onclick="event.stopPropagation();openCkHelp('acwr')">?</button></div><div class="ck-cs">ratio charge aiguë / chronique</div></div><div style="font-size:26px;font-weight:700;line-height:1" id="ck-acwr-val2">—</div></div><div class="ck-cw" id="ckACWRW"><svg id="ckACWR" height="65" style="display:block;width:100%"></svg><div class="ck-tt" id="ckACWRT"></div></div><div class="ck-xl" id="ckACWRX"></div></div>
${card('ckDP','Dénivelé D+','',null,'m',75,'','dp')}
</div>
<div class="ck-sec ck-sec-tg" data-open="0" onclick="_ckToggleSec(this)">Moteur aérobie<span class="ck-sec-chev">▸</span></div>
<div class="ck-sec-body" data-sec="0" style="display:none">
<div class="ck-card"><div class="ck-ch"><div><div class="ck-ct">Z2 pace — allure EF (zone 134-154)<button class="ck-help" onclick="event.stopPropagation();openCkHelp('z2')">?</button></div><div class="ck-cs">indicateur n°1 du développement</div></div><div style="text-align:right"><div style="font-size:22px;font-weight:700;color:var(--primary-deux)" id="ck-z2-val">5:54</div><div class="ck-cs">/km</div></div></div><div style="font-size:var(--t-data);font-weight:600;margin:4px 0 6px" id="ck-z2-delta"></div><div class="ck-cw" id="ckZ2W"><svg id="ckZ2" height="85" style="display:block;width:100%"></svg><div class="ck-tt" id="ckZ2T"></div></div><div class="ck-xl" id="ckZ2X"></div></div>
<div class="ck-card"><div class="ck-ch"><div><div class="ck-ct">Découplage cardiaque<button class="ck-help" onclick="event.stopPropagation();openCkHelp('dc')">?</button></div><div class="ck-cs">dérive FC sortie longue · &lt;5% idéal</div></div><div style="font-size:22px;font-weight:700" id="ck-dc-val">—</div></div><div class="ck-cw" id="ckDCW"><svg id="ckDC" height="75" style="display:block;width:100%"></svg><div class="ck-tt" id="ckDCT"></div></div><div class="ck-xl" id="ckDCX"></div></div>
</div>
<div class="ck-sec ck-sec-tg" data-open="0" onclick="_ckToggleSec(this)">Allure &amp; vitesse<span class="ck-sec-chev">▸</span></div>
<div class="ck-sec-body" data-sec="0" style="display:none">
<div class="ck-card"><div class="ck-ch"><div><div class="ck-ct">Progression allure par type<button class="ck-help" onclick="event.stopPropagation();openCkHelp('pace')">?</button></div><div class="ck-cs">EF · marathon · seuil</div></div></div><div class="ck-cw" id="ckPACEW"><svg id="ckPACE" height="95" style="display:block;width:100%"></svg><div class="ck-tt" id="ckPACET"></div></div><div class="ck-xl" id="ckPACEX"></div><div style="display:flex;gap:12px;font-size:var(--t-data);color:var(--texte-deux);margin-top:8px"><span><span style="color:var(--ok-deux)">●</span> EF</span><span><span style="color:var(--primary-deux)">●</span> AM</span><span><span style="color:var(--warn)">●</span> Seuil</span></div></div>
</div>
<div class="ck-sec ck-sec-tg" data-open="0" onclick="_ckToggleSec(this)">Cardiaque &amp; cadence<span class="ck-sec-chev">▸</span></div>
<div class="ck-sec-body" data-sec="0" style="display:none">
<div class="ck-card"><div class="ck-ch"><div><div class="ck-ct">Zones FC<button class="ck-help" onclick="event.stopPropagation();openCkHelp('fc')">?</button></div><div class="ck-cs" id="ck-fc-sub"></div></div></div><div class="ck-cw" id="ckFCW"><svg id="ckFC" height="100" style="display:block;width:100%"></svg><div class="ck-tt" id="ckFCT"></div></div><div style="font-size:var(--t-data);color:var(--texte-deux);text-align:center;margin-top:6px;min-height:14px" id="ck-fc-info">touche une zone</div></div>
<div class="ck-card"><div class="ck-ch"><div><div class="ck-ct">Cadence<button class="ck-help" onclick="event.stopPropagation();openCkHelp('cad')">?</button></div><div class="ck-cs">route ~172 spm · trail ~146 spm</div></div><div><div style="font-size:22px;font-weight:700;color:var(--texte)" id="ck-cad-val">172</div><div class="ck-cs">spm</div></div></div><div class="ck-cw" id="ckCADW"><svg id="ckCAD" height="70" style="display:block;width:100%"></svg><div class="ck-tt" id="ckCADT"></div></div><div class="ck-xl" id="ckCADX"></div></div>
</div>
<div class="ck-sec ck-sec-tg" data-open="0" onclick="_ckToggleSec(this)">Analyse par sortie<span class="ck-sec-chev">▸</span></div>
<div class="ck-sec-body" data-sec="0" style="display:none">
<div id="ck-runs"></div>
</div>
</div>
<div id="ck-modal" style="display:none;position:fixed;inset:0;background:rgba(24,24,27,.6);z-index:200;align-items:flex-end">
  <div style="background:var(--bg-card);border-radius:18px 18px 0 0;width:100%;max-height:90vh;overflow-y:auto">
    <div style="position:sticky;top:0;background:var(--bg-card);padding:14px 14px 10px;border-bottom:.5px solid var(--bord-card)">
      <div style="width:36px;height:4px;background:var(--ligne-forte);border-radius:99px;margin:0 auto 12px"></div>
      <button onclick="document.getElementById('ck-modal').style.display='none'" style="position:absolute;top:14px;right:14px;width:28px;height:28px;border-radius:50%;background:var(--gris-fond);border:none;color:var(--texte-deux);font-size:15px;cursor:pointer">✕</button>
      <div style="font-size:16px;font-weight:700;color:var(--texte)" id="ck-m-title"></div>
      <div style="font-size:var(--t-data);color:var(--texte-deux);margin-top:2px" id="ck-m-sub"></div>
    </div>
    <div style="padding:12px 14px">
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px" id="ck-m-metrics"></div>
      <div style="font-size:var(--t-data);font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--texte-deux);margin-bottom:6px">FC · Allure · Altitude</div>
      <div style="position:relative;touch-action:none" id="ck-m-wrap"><svg id="ck-m-svg" height="140" style="display:block;width:100%"></svg><div class="ck-tt" id="ck-m-tt"></div></div>
      <div style="display:flex;gap:12px;font-size:var(--t-data);color:var(--texte-deux);margin-top:6px" id="ck-m-legend"><span><span style="color:var(--danger-deux)">●</span> FC</span><span><span style="color:var(--primary-deux)">●</span> Allure</span><span><span style="color:var(--texte-trois)">●</span> Altitude</span></div>
      <div style="font-size:var(--t-data);color:var(--texte-trois);text-align:center;margin-top:4px;font-style:italic" id="ck-m-caption">glisse sur le graphe seconde par seconde</div>
    </div>
  </div>
</div>
</div>
`;
  {const dz=el.querySelector('.ck-zone[data-zone="3"]'),dc=document.getElementById('dash-contenu');if(dz&&dc)dz.appendChild(dc);}
  _ckRenderAll(_ckWin);_ckAujourdhui();try{RS.ouCarte();}catch(e){console.warn('Où j\'en suis',e);}
}
/* Le selecteur de fenetre existe en 3 exemplaires, un par zone. Avant, il
   n'etait present qu'en zone Analyse mais pilotait aussi le contenu de la
   zone Progression : un effet a distance desorientant, ou un chiffre change
   sans qu'aucun controle visible ne l'explique. On synchronise desormais
   l'etat actif sur les trois selecteurs. */
function ckWin(w,el){var _ft=document.getElementById('ck-fen-t');if(_ft)_ft.textContent=w+' dernières semaines';_ckWin=w;document.querySelectorAll('.ck-tg').forEach(function(b){b.classList.remove('ck-on');});document.querySelectorAll('.ck-tgl-sync').forEach(function(t){t.querySelectorAll('.ck-tg').forEach(function(b){if(parseInt(b.textContent,10)===w)b.classList.add('ck-on');});});_ckRenderAll(w);if(typeof _effRender==='function'){try{_effRender();}catch(e){}}}
/* ===== Déplacer / Skipper séance ===== */
const SM_REASONS=['Fatigue / récupération','Contrainte agenda','Météo défavorable','Repos actif choisi'];
let _smWk=null,_smId=null,_smReason=null;
function _smOvKey(wk,id){return wk+'-'+id;}
function _smLoad(){try{return JSON.parse(localStorage.getItem('session_overrides')||'{}')}catch(e){return{};}}
function _smSave(o){localStorage.setItem('session_overrides',JSON.stringify(o));}
function hydrateOverrides(){
  const ovs=_smLoad();
  Object.entries(ovs).forEach(([k,ov])=>{
    const i=k.indexOf('-');const wk=k.slice(0,i),id=k.slice(i+1);
    const se=findSeance(wk,id);if(!se)return;
    if(ov.action==='move'&&ov.newDate)se.date=ov.newDate;
    if(ov.action==='skip')se.realise={statut:'skipped',reason:ov.reason};
  });
}
function _smFmtDate(d){
  const dt=new Date(d+'T12:00:00');
  const j=['dim','lun','mar','mer','jeu','ven','sam'];
  const m=['jan','fév','mar','avr','mai','juin','juil','août','sep','oct','nov','déc'];
  return j[dt.getDay()]+' '+dt.getDate()+' '+m[dt.getMonth()];
}
function openSM(wk,id){
  _smWk=wk;_smId=id;
  const se=findSeance(wk,id);if(!se)return;
  const ov=_smLoad();
  document.getElementById('sm-title').textContent=se.titre;
  document.getElementById('sm-sub').textContent='S'+wk+' · Séance '+se.num+(se.date?' · '+_smFmtDate(se.date):'');
  document.getElementById('sm-overlay').classList.add('open');
}
function closeSM(){document.getElementById('sm-overlay').classList.remove('open');}
function openSMMove(){
  closeSM();
  const se=findSeance(_smWk,_smId);if(!se)return;
  document.getElementById('sm-dp-sub').textContent=se.titre;
  const inp=document.getElementById('sm-dp-input');
  inp.value=se.date||'';
  if(se.date){
    const d=new Date(se.date+'T12:00:00');const dow=d.getDay()||7;
    const mon=new Date(d);mon.setDate(d.getDate()-(dow-1));
    const sun=new Date(mon);sun.setDate(mon.getDate()+6);
    inp.min=mon.toISOString().slice(0,10);inp.max=sun.toISOString().slice(0,10);
  }
  document.getElementById('sm-dp-ov').classList.add('open');
}
function closeSMDate(){document.getElementById('sm-dp-ov').classList.remove('open');}
function openSMSkip(){
  closeSM();_smReason=null;
  const se=findSeance(_smWk,_smId);if(!se)return;
  document.getElementById('sm-sk-sub').textContent=se.titre+' · S'+_smWk;
  document.getElementById('sm-sk-reasons').innerHTML=SM_REASONS.map((r,i)=>`<div class="sm-reason" id="smr${i}" onclick="selSMReason(${i},'${r}')"><div class="sm-rdot"></div><span class="sm-rlbl">${r}</span></div>`).join('');
  document.getElementById('sm-sk-ov').classList.add('open');
}
function closeSMSkip(){document.getElementById('sm-sk-ov').classList.remove('open');}
function selSMReason(i,r){_smReason=r;document.querySelectorAll('.sm-reason').forEach((el,j)=>el.classList.toggle('sm-rsel',i===j));}
function confirmSMMove(){
  const d=document.getElementById('sm-dp-input').value;if(!d)return;
  const ovs=_smLoad();const k=_smOvKey(_smWk,_smId);
  ovs[k]=Object.assign(ovs[k]||{},{action:'move',newDate:d});
  _smSave(ovs);closeSMDate();
  hydrateOverrides();renderHeader();renderPlan();
  _smToast('Séance déplacée au '+_smFmtDate(d));
}
function confirmSMSkip(){
  if(!_smReason)return;
  const ovs=_smLoad();ovs[_smOvKey(_smWk,_smId)]={action:'skip',reason:_smReason};
  _smSave(ovs);closeSMSkip();
  hydrateOverrides();renderHeader();renderPlan();
  _smToast('Séance passée — '+_smReason.toLowerCase());
}
function _smToast(msg){const t=document.getElementById('sm-toast');if(!t)return;t.textContent=msg;t.classList.remove('sm-show');void t.offsetWidth;t.classList.add('sm-show');}
function initSessionMenu(){
  if(!document.body||typeof document.body.insertAdjacentHTML!=='function')return;
  document.body.insertAdjacentHTML('beforeend',`
<div id="sm-overlay" onclick="if(event.target===this)closeSM()">
  <div class="sm-sheet">
    <div class="sm-handle"></div>
    <div class="sm-stitle" id="sm-title"></div>
    <div class="sm-ssub" id="sm-sub"></div>
    <button class="sm-action" onclick="openSMMove()"><span class="sm-aico"></span><div><div class="sm-al">Déplacer cette séance</div><div class="sm-as">Choisir une autre date</div></div><span class="sm-aarr">›</span></button>
    <button class="sm-action" onclick="openSMSkip()"><span class="sm-aico"></span><div><div class="sm-al">Passer cette séance</div><div class="sm-as">Fatigue, agenda, météo…</div></div><span class="sm-aarr">›</span></button>
    <button class="sm-cancel" onclick="closeSM()">Annuler</button>
  </div>
</div>
<div id="sm-dp-ov" onclick="if(event.target===this)closeSMDate()">
  <div class="sm-sheet">
    <div class="sm-handle"></div>
    <div class="sm-stitle">Déplacer la séance</div>
    <div class="sm-ssub" id="sm-dp-sub"></div>
    <label class="sm-label">Nouvelle date<input type="date" id="sm-dp-input"></label>
    <button class="sm-confirm" onclick="confirmSMMove()">Déplacer</button>
    <button class="sm-cancel" onclick="closeSMDate()">Annuler</button>
  </div>
</div>
<div id="sm-sk-ov" onclick="if(event.target===this)closeSMSkip()">
  <div class="sm-sheet">
    <div class="sm-handle"></div>
    <div class="sm-stitle">Passer cette séance</div>
    <div class="sm-ssub" id="sm-sk-sub"></div>
    <div id="sm-sk-reasons"></div>
    <button class="sm-confirm sm-danger" onclick="confirmSMSkip()">Confirmer — passer la séance</button>
    <button class="sm-cancel" onclick="closeSMSkip()">Annuler</button>
  </div>
</div>
<div id="sm-toast" class="sm-toast"></div>`);
}
function _afterLog(wk,id){try{_ckRebuild();}catch(e){}renderHeader();renderPlan();if(document.getElementById('vue-cockpit').style.display!=='none'){renderCockpit();renderDash();}ouvrirSeance(wk,id);setTimeout(()=>{const b=document.querySelector&&document.querySelector('.lf-save');if(b){b.textContent='Enregistré ✓';b.classList.add('lf-saved');setTimeout(()=>{if(b)b.textContent='Enregistrer';},1800);}},80);}
function logForm(wk,se){
  const r=se.realise||{statut:'a_faire'};const logged=r.statut!=='a_faire';
  _pendingStatut=logged?r.statut:'fait';
  const st=[['fait','Fait ✓'],['partiel','Partiel'],['manque','Manqué']].map(s=>`<button type="button" class="lf-st${_pendingStatut===s[0]?' actif':''}" data-st="${s[0]}" onclick="lfPickStatut('${s[0]}')">${s[1]}</button>`).join('');
  const f=(id,lbl,val,ph,extra='')=>`<label class="lf-f"><span>${lbl}</span><input id="${id}" value="${val!=null&&val!==''?String(val).replace(/"/g,'&quot;'):''}" placeholder="${ph}" ${extra}></label>`;
  return `<div class="lf-wrap">
    <button type="button" class="lf-toggle" id="lf-toggle" onclick="lfToggle(${wk},${se.id})">${logged?'Modifier le réalisé':'Logger cette séance'}</button>
    <div class="logform" id="logform" style="display:none">
      <div class="lf-statut">${st}</div>
      <div class="lf-grid">
        ${f('lf-km','Distance (km)',r.km,'10,5','type="text" inputmode="decimal"')}
        ${f('lf-temps','Temps',r.temps,'48:30 ou 1:24:30','type="text" inputmode="numeric"')}
        ${f('lf-fcmoy','FC moy',r.fc_moy,'152','type="text" inputmode="numeric"')}
        ${f('lf-fcmax','FC max',r.fc_max,'171','type="text" inputmode="numeric"')}
        ${f('lf-rpe','RPE /10',r.rpe_ressenti,'6','type="text" inputmode="numeric"')}
        ${f('lf-pr','Records perso',r.pr,'0','type="text" inputmode="numeric"')}
        ${f('lf-ach','Trophées segment',r.ach,'0','type="text" inputmode="numeric"')}
      </div>
      <label class="lf-f lf-comm"><span>Commentaire</span><textarea id="lf-comm" placeholder="Ressenti, conditions, sensations…">${r.commentaire?String(r.commentaire).replace(/</g,'&lt;'):''}</textarea></label>
      <div class="lf-hint">L'allure se calcule automatiquement depuis distance + temps. Les records/trophées déclenchent la célébration et la projection se réactualise.</div>
      <div class="lf-actions"><button type="button" class="lf-save" onclick="logSeance(${wk},${se.id})">Enregistrer</button>${logged?`<button type="button" class="lf-clear" onclick="unlogSeance(${wk},${se.id})">Réinitialiser</button>`:''}</div>
    </div></div>`;
}
/* ===== Quick Log — bottom sheet depuis la liste semaine ===== */
let _qlWk=null,_qlId=null;
function ouvrirQuickLog(wk,id){
  _qlWk=wk;_qlId=id;
  const se=findSeance(wk,id);if(!se)return;
  const r=se.realise||{};
  document.getElementById('ql-titre').textContent=se.titre;
  document.getElementById('ql-sous').textContent='S'+wk+' · Séance '+se.num;
  const distNum=se.metriques&&se.metriques.Distance?parseFloat(se.metriques.Distance.replace(/[^0-9.,]/g,'').replace(',','.'))||'':'';
  document.getElementById('ql-km').value=r.km||distNum||'';
  document.getElementById('ql-temps').value=r.temps||'';
  document.getElementById('ql-rpe').value=r.rpe_ressenti||'';
  _qlCalc();
  document.getElementById('ql-overlay').classList.add('open');
  setTimeout(()=>document.getElementById('ql-km').focus(),220);
}
function fermerQuickLog(){document.getElementById('ql-overlay').classList.remove('open');}
function _qlCalc(){
  const km=parseFloat((document.getElementById('ql-km').value||'').replace(',','.'));
  const t=document.getElementById('ql-temps').value;
  const el=document.getElementById('ql-allure');
  el.textContent=(km&&t)?computeAllure(km,t):'—';
}
function qlNutr(el){el.classList.toggle('ql-nc-on');}
function soumettreQuickLog(){
  const km=parseFloat((document.getElementById('ql-km').value||'').replace(',','.'))||0;
  if(!km)return;
  const temps=document.getElementById('ql-temps').value||'';
  const rpe=document.getElementById('ql-rpe').value||'';
  const nutr=Array.from(document.querySelectorAll('.ql-nc.ql-nc-on')).map(e=>e.dataset.n).join(', ');
  const se=findSeance(_qlWk,_qlId);if(!se)return;
  const allure=computeAllure(km,temps);
  const ex=se.realise||{};
  const realise={statut:'fait',km,temps,allure,
    fc_moy:ex.fc_moy||'',fc_max:ex.fc_max||'',rpe_ressenti:rpe,
    nutrition:nutr||ex.nutrition||'',
    commentaire:ex.commentaire||'',pr:ex.pr||0,ach:ex.ach||0,revue:ex.revue||''};
  const logs=loadLogs();logs[logId(_qlWk,_qlId)]=realise;saveLogs(logs);se.realise=realise;
  fermerQuickLog();
  // Mise à jour DOM immédiate de la carte
  const card=document.getElementById('sc-'+_qlWk+'-'+_qlId);
  if(card){
    card.classList.add('sc-fait');
    const b=card.querySelector('.ql-btn');
    if(b)b.outerHTML='<div class="seance-fleche sc-check">✓</div>';
    const nom=card.querySelector('.seance-nom');if(nom)nom.style.color=_tc('#166534');
    const info=card.querySelector('.seance-info');
    if(info&&!info.querySelector('.ql-real'))
      info.querySelector('.seance-desc').insertAdjacentHTML('afterend',
        `<div class="seance-desc ql-real" style="color:var(--ok-deux);font-weight:700;margin-top:4px">✓ ${km} km${allure?' · '+allure:''}</div>`);
  }
  renderHeader();
  const toast=document.getElementById('ql-toast');
  if(toast){toast.classList.remove('ql-show');void toast.offsetWidth;toast.classList.add('ql-show');}
}
function initQuickLog(){
  if(!document.body||typeof document.body.insertAdjacentHTML!=='function')return;
  document.body.insertAdjacentHTML('beforeend',`
<div id="ql-overlay" onclick="if(event.target===this)fermerQuickLog()">
  <div id="ql-sheet">
    <div class="ql-handle"></div>
    <div id="ql-titre" class="ql-titre"></div>
    <div id="ql-sous" class="ql-sous"></div>
    <div class="ql-fields">
      <label class="ql-label">Distance (km)<input id="ql-km" type="number" step="0.1" inputmode="decimal" oninput="_qlCalc()"></label>
      <div class="ql-row2">
        <label class="ql-label">Temps<input id="ql-temps" type="text" inputmode="numeric" placeholder="0:54:10" oninput="_qlCalc()"></label>
        <label class="ql-label">Allure<div id="ql-allure" class="ql-allure-val">—</div></label>
      </div>
      <label class="ql-label">RPE (1-10)<input id="ql-rpe" type="number" min="1" max="10" inputmode="numeric"></label>
      <div class="ql-label">Nutrition (optionnel)
        <div class="ql-nutr" id="ql-nutr">
          <div class="ql-nc" data-n="TA Electrolytes" onclick="qlNutr(this)">TA</div>
          <div class="ql-nc" data-n="Gel Aptonia" onclick="qlNutr(this)">Gel</div>
          <div class="ql-nc" data-n="Nduranz Cherry" onclick="qlNutr(this)">Cherry</div>
          <div class="ql-nc" data-n="Nduranz Amarena" onclick="qlNutr(this)">Amarena</div>
        </div>
      </div>
    </div>
    <button class="ql-submit" onclick="soumettreQuickLog()"><i class="ti ti-check"></i> Enregistrer</button>
    <button class="ql-cancel" onclick="fermerQuickLog()">Annuler</button>
  </div>
</div>
<div id="ql-toast" class="ql-toast">Séance enregistrée ✓</div>`);
}
function _decoupBloc(r){
  // Decouplage cardiaque dans la fiche de seance (calcule au log, jamais recalcule ici).
  var d=r&&r.decouplage;
  if(!d||d.qualite!=='fiable'||typeof d.pct!=='number')return '';
  var v=(typeof _decoupVerdict==='function')?_decoupVerdict(d):{t:'',c:'#F4561D',f:'#FFF1EA'};
  var num=function(n){return n.toFixed(1).replace('.',',');};
  var MAXG=14;
  var posC=Math.max(0,Math.min(100,d.pct/MAXG*100)),posA=Math.max(0,Math.min(100,d.attendu/MAXG*100));
  var sens=d.pct<d.attendu
    ? 'Tu es <strong>en dessous de l\'attendu</strong> \u2014 tu as bien tenu ton effort.'
    : 'Tu es <strong>au-dessus de l\'attendu</strong> \u2014 la fin de sortie t\'a co\u00fbt\u00e9 plus cher.';
  return '<div class="dcb">'+
    '<div class="dcb-top"><span class="dcb-t">D\u00e9couplage cardiaque '+
      '<button class="vo2-help" onclick="event.stopPropagation();openCkHelp(\'decoup\')" aria-label="Comment lire le d\u00e9couplage ?">?</button></span>'+
      '<span class="dcb-chip" style="color:'+_tc(v.c)+';background:'+v.f+'">'+v.t+'</span></div>'+
    '<div class="dcb-row"><span class="dcb-val" style="color:'+_tc(v.c)+'">'+num(d.pct)+' %</span>'+
      '<span class="dcb-att">attendu ~'+d.attendu+' % \u00b7 '+d.fen_min+' min analys\u00e9es \u00b7 '+d.temp+' \u00b0C</span></div>'+
    '<div class="dc-gauge" style="height:26px;margin:8px 0 2px"><div class="dc-bar" style="top:8px"></div>'+
      '<div class="dc-exp" style="top:3px;height:16px;left:calc('+posA+'% - 1px)"></div>'+
      '<div class="dc-cursor" style="top:1px;height:20px;left:calc('+posC+'% - 2px)"></div></div>'+
    '<div class="dc-scale" style="margin-bottom:8px"><span>0 %</span><span style="left:21.43%">3</span><span style="left:42.86%">6</span><span style="left:64.29%">9</span><span>14 %</span></div>'+
    '<div class="dcb-halves"><span>'+d.p1+' \u00b7 '+d.fc1+' bpm</span><span class="dcb-arrow">\u2192</span>'+
      '<span>'+d.p2+' \u00b7 '+d.fc2+' bpm</span><span class="dcb-bpm">'+(d.bpm>0?'+':'')+num(d.bpm)+' bpm</span></div>'+
    '<div class="dcb-note">'+sens+' Le d\u00e9couplage compare le co\u00fbt cardiaque de ton allure entre la premi\u00e8re et la seconde moiti\u00e9 de la sortie.</div>'+
  '</div>';
}
function _fcAjusteeBloc(r){
  // Indicateur "FC ajustée température" : dérive cardiaque thermique ≈ +1 bpm par °C au-dessus de 15°C (plafonné à 15 bpm).
  if(!r||!r.fc_moy||!r.temp||r.temp<=20)return '';
  const derive=Math.min(15,Math.round(r.temp-15));
  const fcAdj=r.fc_moy-derive;
  const pctReel=Math.round(r.fc_moy/192*100),pctAdj=Math.round(fcAdj/192*100);
  return `<div class="fc-adj"><div class="fc-adj-top"><span class="fc-adj-t">FC ajustée température</span><span class="fc-adj-temp">${r.temp}°C</span></div>
    <div class="fc-adj-row"><span class="fc-adj-brut">${r.fc_moy} bpm</span><span class="fc-adj-arrow">→</span><span class="fc-adj-val">~${fcAdj} bpm</span><span class="fc-adj-eq">équivalent 15°C</span></div>
    <div class="fc-adj-note">Par cette chaleur, ton cœur a compensé ~${derive} bpm pour te refroidir. Ton effort réel correspond à ${pctAdj}% FCmax (au lieu des ${pctReel}% affichés) — ta vraie forme est meilleure que ce que le cardio montre.</div></div>`;
}
function realiseBloc(num,se){const r=se.realise||{statut:'a_faire'};
  if(r.statut==='a_faire')return `<div class="sd-section">Réalisé & revue du coach</div><div class="realise-empty"><strong>Séance pas encore réalisée.</strong> Log-la ci-dessous dès que c'est fait — le calendrier, la boule de cristal et les records s'activent automatiquement.</div>${logForm(num,se)}`;
  const p=se.metriques;
  const prevu=`<div class="rvp-l"><span>Distance</span><span>${p.Distance||'—'}</span></div><div class="rvp-l"><span>Durée</span><span>${p['Durée']||p['Durée totale']||'—'}</span></div><div class="rvp-l"><span>Allure</span><span>${p.Allure||'—'}</span></div><div class="rvp-l"><span>FC</span><span>${p.FC||'—'}</span></div><div class="rvp-l"><span>RPE</span><span>${p.RPE||'—'}</span></div>`;
  const reb=`<div class="rvp-l"><span>Distance</span><span>${r.km?r.km+' km':'—'}</span></div><div class="rvp-l"><span>Temps</span><span>${r.temps||'—'}</span></div><div class="rvp-l"><span>Allure</span><span>${r.allure||'—'}</span></div><div class="rvp-l"><span>FC moy/max</span><span>${r.fc_moy?r.fc_moy+(r.fc_max?'/'+r.fc_max:''):'—'}</span></div><div class="rvp-l"><span>RPE ressenti</span><span>${r.rpe_ressenti||'—'}</span></div>`;
  return `<div class="sd-section">Réalisé vs prévu — ${stChip(r.statut)}</div><div class="rvp"><div class="rvp-col"><h5 aria-level="3">Prévu</h5>${prevu}</div><div class="rvp-col"><h5 aria-level="3">Réalisé</h5>${reb}</div></div>${_fcAjusteeBloc(r)}${_decoupBloc(r)}${prCelebration(r)}${coachDebrief(num,se)}${r.commentaire?`<div class="comm-user">« ${r.commentaire} »</div>`:''}<div class="sd-section">Revue du coach</div><div class="rev-coach">${r.revue||'—'}</div>${logForm(num,se)}`;
}
/* ===== Coach IA — contenu pédagogique par type de séance (pourquoi / comment / théorie / lecture) ===== */
const COACH_THEORY={
 ef:{nom:'Endurance fondamentale',
   pourquoi:"Construire le moteur aérobie qui porte tout le reste : densifier mitochondries et capillaires, et apprendre au corps à brûler les graisses. C'est 80 % de ton volume — sans cette base large, pas de seuil élevé ni de tenue sur marathon.",
   comment:"Allure conversationnelle, FC en zone Z2 (134-154), plafond 150 sur un footing. Si tu peux parler en phrases complètes, c'est bon. Ralentis sans ego : trop vite = zone grise, ton ennemi n°1. Foulée souple, respiration facile par le nez.",
   theorie:"<p><strong>Le principe du 80/20 (polarisation).</strong> Les coureurs qui progressent le plus courent ~80 % de leur volume très facile et ~20 % vraiment dur. Le piège, c'est la « zone grise » : ni assez lent pour récupérer et construire, ni assez rapide pour stimuler — c'est ton point faible historique.</p><p><strong>Ce qui se passe physiologiquement.</strong> À basse intensité, tu recrutes les fibres lentes (type I) et tu stimules la <em>biogenèse mitochondriale</em> : plus de « centrales énergétiques » dans tes muscles. Tu densifies aussi ton réseau capillaire (plus d'oxygène livré) et tu améliores l'<em>oxydation des lipides</em> — apprendre à brûler le gras épargne ton glycogène, la clé pour tenir sur les formats longs.</p><p><strong>Pourquoi si lent ?</strong> Ces adaptations dépendent du <em>volume</em> et de la <em>durée</em>, pas de l'intensité. Courir plus vite ne les accélère pas — ça ajoute juste de la fatigue qui t'empêche de bien faire tes séances qualité. Facile vraiment facile, dur vraiment dur.</p>",
   lecture:{fcBand:[0,150],fcLabel:"≤ 150 (78 % FCmax)"}},
 seuil:{nom:'Seuil',
   pourquoi:"Repousser ton seuil lactique — le point où le lactate s'accumule plus vite que tu ne l'élimines. Plus ton seuil est haut, plus tu cours vite longtemps sans « exploser ». C'est le déterminant n°1 de ta perf du 10 km au marathon.",
   comment:"Allure « confortablement dure » : tu pourrais lâcher 3-4 mots, pas une phrase. ~4:40/km (seuil 30) ou ~4:55 (seuil 60), FC 88-92 % FCmax (169-177). Tu dois finir en te disant « j'aurais pu tenir un bloc de plus », pas vidé.",
   theorie:"<p><strong>Qu'est-ce que le seuil ?</strong> À l'effort, tes muscles produisent du lactate. Tant que tu l'élimines (le « clearance ») aussi vite que tu le produis, tu tiens. Au-delà du seuil, il s'accumule, l'acidité monte, et tu dois ralentir. Entraîner le seuil, c'est déplacer ce plafond <em>plus haut</em>.</p><p><strong>Pourquoi « confortablement dur » et pas plus ?</strong> Le seuil se travaille <em>à</em> l'intensité du seuil, pas au-dessus. Si tu pars trop vite (FC > 180), tu bascules en VO2max : plus fatigant, moins spécifique, et tu rates la cible physiologique. Le contrôle de l'allure est toute la séance.</p><p><strong>Seuil 30 vs 60.</strong> Le « seuil 30 » (allure tenable ~30 min en course) est légèrement plus rapide et plus dur ; le « seuil 60 » (~allure semi) est un poil plus lent mais en blocs plus longs. Les deux poussent le même plafond par deux angles. C'est la séance qui fait le plus progresser ton chrono marathon par heure investie.</p>",
   lecture:{fcBand:[169,177],fcLabel:"169-177 (88-92 % FCmax)"}},
 am:{nom:'Allure marathon',
   pourquoi:"Apprendre à ton corps à tenir précisément l'allure marathon (5:20/km, soit 3h45) et à brûler efficacement à cette intensité. C'est la spécificité absolue : le geste, l'allure, le fueling, répétés à l'identique du jour J.",
   comment:"5:10-5:20/km, FC ~80-85 % FCmax (154-163). Ça doit sembler « facile-modéré » au début — si c'est dur d'entrée, tu es trop rapide. Cale respiration et foulée, et profites-en pour tester ton fueling de course. Régularité absolue.",
   theorie:"<p><strong>La spécificité.</strong> Plus tu approches de la course, plus l'entraînement doit ressembler à la course. Tenir 5:20/km en séance apprend à ton système nerveux le <em>geste exact</em> et à ton métabolisme le bon <em>mix énergétique</em> à cette intensité (un mélange de glucides et de graisses propre à l'allure marathon).</p><p><strong>Le glycogène et le mur.</strong> À allure marathon, tu puises majoritairement dans le glycogène — un stock limité (~90-120 min). Le « mur » du marathon, c'est l'épuisement de ce stock. Deux parades que cette séance entraîne : mieux oxyder les graisses (épargner le glycogène) et <em>apprendre à manger en courant</em> pour recharger.</p><p><strong>Pourquoi répéter l'allure exacte ?</strong> Le jour J, partir 10 sec/km trop vite ruine la fin de course. Répéter 5:20 jusqu'à ce que ce soit gravé dans les jambes te protège de l'erreur la plus coûteuse du marathon : partir trop vite.</p>",
   lecture:{fcBand:[154,163],fcLabel:"154-163 (80-85 % FCmax)"}},
 cotes:{nom:'Côtes',
   pourquoi:"Développer la force spécifique et l'économie de course sans le stress articulaire de la vitesse à plat. La côte recrute plus de fibres et renforce tes chaînes — utile pour le marathon, indispensable pour tes trails.",
   comment:"Effort vif et constant en montée (pas un sprint), FC qui monte haut en fin de côte. Foulée courte et active, regard 5 m devant. Descente en récup totale, jamais en force — tu protèges quadris et lombaires.",
   theorie:"<p><strong>Pourquoi la côte plutôt que la muscu ?</strong> Monter, c'est de la musculation spécifique : tu pousses contre la gravité avec exactement le geste de la course. Tu recrutes davantage de fibres rapides, tu renforces fessiers, mollets et tendons — sans charger une barre ni casser ta semaine.</p><p><strong>L'économie de course.</strong> La côte améliore la <em>raideur tendineuse</em> (stiffness) : tes tendons stockent et restituent mieux l'énergie élastique à chaque foulée, comme un ressort. Résultat : tu cours plus vite pour le même coût énergétique. C'est un gain « gratuit » de performance.</p><p><strong>Le lien trail.</strong> Pour SaintExpress (45 km de D+ nocturne), la force en côte et le geste de descente relâché sont déterminants. La descente en récup totale n'est pas une pause : c'est de la technique, et la protection de ton dos.</p>",
   lecture:{fcBand:[0,0],fcLabel:"variable (effort, pas allure)"}},
 longue:{nom:'Sortie longue',
   pourquoi:"La séance reine du marathon. Elle apprend à ton corps à <em>durer</em> : étend tes réserves de glycogène, densifie les capillaires, et entraîne la tête à tenir l'effort long. Avec finish allure marathon, elle simule la fin de course quand ça pique.",
   comment:"Corps en EF (≤ 150), finish AM si prévu. Mange et bois AVANT d'avoir faim ou soif — c'est l'entraînement du fueling autant que des jambes. Sur le finish, garde du jus : tu dois finir solide, pas cramé.",
   theorie:"<p><strong>Pourquoi c'est la séance reine.</strong> Le marathon se gagne sur l'endurance, et l'endurance se construit sur la durée. La sortie longue étend tes réserves de glycogène, multiplie les capillaires, et surtout muscle ta tête : apprendre à rester efficace quand c'est long et inconfortable.</p><p><strong>Le fueling, ta priorité n°1.</strong> C'est ton limiteur identifié — l'effondrement de La Circaète (km 21) venait d'un déficit d'eau et d'électrolytes par forte chaleur. La sortie longue est <em>l'</em>occasion de répéter ton plan : électrolytes réguliers, gels testés (4Endurance, Nduranz), boire avant la soif. Ne jamais découvrir son fueling le jour de la course.</p><p><strong>Le finish allure marathon.</strong> Courir les derniers km à 5:20 sur des jambes déjà fatiguées, c'est répéter <em>exactement</em> le 35e km de Nice. C'est dur, c’est volontaire, et c'est ce qui fait la différence entre finir fort et marcher.</p>",
   lecture:{fcBand:[0,150],fcLabel:"corps ≤ 144, finish ~155-163"}},
 test:{nom:'Test / recalibrage',
   pourquoi:"Recalibrer objectivement. Un test mesure ta forme réelle et permet d'ajuster tes zones, tes allures cibles et la projection marathon. C'est ton juge de paix périodique — la vérité du terrain.",
   comment:"Échauffement complet (à froid, le test est faussé). Pars légèrement sous ce que tu penses tenir, finis en accélérant : un négatif split révèle ton vrai potentiel. Donne tout sur les 2 derniers km.",
   theorie:"<p><strong>Pourquoi tester ?</strong> Les allures cibles dérivent quand la forme évolue. Un test recale tout : tes zones FC, tes allures de seuil et de marathon, et la boule de cristal. Sans recalibrage, tu t'entraînes sur des chiffres périmés.</p><p><strong>La prédiction de performance.</strong> Un 10 km bien couru prédit assez bien le marathon via des modèles comme Riegel (le temps grandit avec la distance selon un exposant ~1,07). C'est ce qui nourrit ta projection : un 10 km plus rapide tire la projection marathon vers le bas.</p><p><strong>Le pacing fausse tout.</strong> Parti trop vite, tu finis en marchant et le chrono <em>sous-estime</em> ta forme. En négatif split, le chrono reflète ton vrai niveau. Le test mesure autant ta forme que ta gestion d'allure — deux choses qui comptent le jour J.</p>",
   lecture:{fcBand:[0,0],fcLabel:"proche max sur la fin"}},
 trail:{nom:'Spécifique trail',
   pourquoi:"Le trail ne se court pas à l'allure mais à l'effort. Ces séances préparent le LUT, le Pilatrail et la SaintéLyon : le relief, la technique de descente, et la gestion d'effort sur la longue durée.",
   comment:"Montée en effort constant (marche rapide si ça pique, souvent plus économique), descente <strong>relâchée</strong> et cadence rapide pour protéger ton dos. Fueling et hydratation à intervalles réguliers à la montre, pas à la sensation. L'allure n'est pas un repère.",
   theorie:"<p>Le trail ajoute le relief, la technique et une gestion mentale plus longue. La montée se gère en effort (power hiking assumé), la descente est une compétence à part entière. Le fueling longue durée — ton limiteur — devient critique, surtout de nuit au froid où la soif est masquée.</p>",
   lecture:{fcBand:[0,0],fcLabel:"variable (effort / relief)"}}
};
function seanceTag(se){const t=se.type||'';
  if(t.indexOf('Seuil')>=0)return 'seuil';
  if(t.indexOf('Spécifique marathon')>=0)return 'am';
  if(t.indexOf('Côtes')>=0)return 'cotes';
  if(t.indexOf('Sortie longue')>=0)return 'longue';
  if(t.indexOf('Test')>=0)return 'test';
  if(t.indexOf('trail')>=0||t.indexOf('Trail')>=0)return 'trail';
  if(t.indexOf('EF')>=0||t.indexOf('Récup')>=0||t.indexOf('Endurance')>=0||t.indexOf('Footing')>=0)return 'ef';
  return null;}
function theoToggle(){const p=document.getElementById('theo-panel');if(!p)return;const open=p.style.display==='none';p.style.display=open?'block':'none';const b=document.getElementById('theo-btn');if(b)b.textContent=open?'▲ Replier la théorie':'La théorie pour progresser';}
function coachAvant(num,se){const c=COACH_THEORY[seanceTag(se)];if(!c)return '';
  const tag=seanceTag(se);const rich=!!RICH_THEORY[tag];
  const theoBtn=rich
    ? `<button type="button" class="theo-btn theo-btn-rich" onclick="openTheory(${num},${se.id})">La théorie de cette séance <span class="theo-btn-arr" aria-hidden="true">›</span></button>`
    : `<button type="button" class="theo-btn" id="theo-btn" onclick="theoToggle()">La théorie pour progresser <span class="theo-btn-arr" aria-hidden="true">›</span></button><div class="theo-panel" id="theo-panel" style="display:none"><div class="theo-tag">${c.nom} — la science</div>${c.theorie}</div>`;
  return `<p class="fs-kick">Comprendre cette séance</p>
    <div class="cc-block">
      <div class="cc-item"><div class="cc-h">Pourquoi cette séance ?</div><div class="cc-txt">${c.pourquoi}</div></div>
      <div class="cc-item"><div class="cc-h">Comment l'exécuter ?</div><div class="cc-txt">${c.comment}</div></div>
      ${theoBtn}
    </div>`;}
/* --- Débrief après séance, calculé depuis les données loguées --- */
function _pacesIn(str){if(!str)return[];const m=String(str).match(/\d+:\d{2}/g);return m?m.map(x=>{const[a,b]=x.split(':');return +a*60+ +b;}):[];}
function coachDebrief(num,se){
  const r=se.realise;if(!r||(r.statut==='a_faire'))return '';
  const c=COACH_THEORY[seanceTag(se)];const find=[];
  // statut
  if(r.statut==='manque'){return `<div class="sd-section">Débrief du coach</div><div class="cd-debrief"><div class="cd-line cd-warn"><span class="cd-ic"></span><span><strong>Séance manquée.</strong> Pas de drame — une séance ratée ne casse pas un bloc. Si c'est le dos ou la fatigue, c'était la bonne décision. Si c'est l'organisation, on cale la prochaine. L'important, c'est la régularité sur la durée, pas la perfection.</span></div></div>`;}
  // Allure : cible (métriques) vs réalisé
  const tgt=_pacesIn((se.metriques||{}).Allure);const real=_pacesIn(r.allure)[0];
  if(real&&tgt.length){
    const lo=Math.min(...tgt),hi=Math.max(...tgt);
    if(real<lo-4){find.push(['','warn',`<strong>Plus rapide que la cible.</strong> Tu visais ${(se.metriques||{}).Allure}, tu as tenu ${r.allure}. ${c&&seanceTag(se)==='ef'?"Sur un footing facile, c'est le piège de la zone grise : trop rapide pour récupérer. Lâche du lest la prochaine fois.":"Attention à ne pas transformer la séance en un effort plus dur que prévu — tu perds en spécificité et tu ajoutes de la fatigue."}`]);}
    else if(real>hi+6){find.push(['','warn',`<strong>Plus lent que la cible.</strong> Cible ${(se.metriques||{}).Allure}, réalisé ${r.allure}. Soit la fatigue, soit les conditions (chaleur, vent, relief), soit un objectif un peu ambitieux. À surveiller si ça se répète.`]);}
    else{find.push(['','good',`<strong>Allure dans la cible.</strong> ${r.allure} pour un objectif ${(se.metriques||{}).Allure} — exactement ce qu'il fallait. Le contrôle d'allure, c'est la moitié de la réussite d'une séance.`]);}
  }
  // FC vs bande attendue
  if(c&&r.fc_moy&&c.lecture.fcBand[1]>0){
    const[a,b]=c.lecture.fcBand;const fc=+r.fc_moy;
    if(a>0&&fc<a-5)find.push(['','warn',`<strong>FC plus basse qu'attendu</strong> (${fc}, cible ${c.lecture.fcLabel}). Tu as peut-être sous-dosé l'intensité — la séance était plus facile que son objectif.`]);
    else if(fc>b+5)find.push(['','warn',`<strong>FC élevée</strong> (${fc} pour ${c.lecture.fcLabel}). Si l'allure était bonne mais la FC haute, pense dérive cardiaque : chaleur ou hydratation — ton point de vigilance depuis La Circaète. ${r.fc_max?'Pic à '+r.fc_max+'.':''}`]);
    else find.push(['','good',`<strong>FC dans la zone</strong> (${fc}, cible ${c.lecture.fcLabel}). Intensité bien dosée, tu as travaillé la bonne filière.`]);
  }
  // RPE ressenti vs attendu
  if(r.rpe_ressenti&&se.rpe){const rr=parseInt(r.rpe_ressenti,10);if(!isNaN(rr)){
    if(rr>=se.rpe+2)find.push(['','warn',`<strong>Ressenti plus dur que prévu</strong> (RPE ${rr} vs ${se.rpe} attendu). Pour une même allure, un RPE qui grimpe = fatigue accumulée, sommeil, ou conditions. Si ça persiste sur plusieurs séances, c'est un signal pour alléger.`]);
    else if(rr<=se.rpe-2)find.push(['','good',`<strong>Plus facile que prévu</strong> (RPE ${rr} vs ${se.rpe}). Bon signe de fraîcheur et de progression — la séance commence à rentrer dans tes cordes.`]);}}
  // PR / records
  if((r.pr||0)+(r.ach||0)>0)find.push(['','good',`<strong>Des records au passage</strong> — ${r.pr?r.pr+' perso':''}${r.pr&&r.ach?', ':''}${r.ach?r.ach+' segment(s)':''}. La forme monte, c'est concret.`]);
  if(!find.length)return '';
  const lines=find.map(f=>`<div class="cd-line cd-${f[1]}"><span class="cd-ic">${f[0]}</span><span>${f[2]}</span></div>`).join('');
  return `<div class="sd-section">Débrief du coach</div><div class="cd-debrief">${lines}<div class="cd-foot">Lecture automatique de tes données. Pour une analyse fine d'une séance précise, parle-m'en — j'ajoute ma revue détaillée.</div></div>`;
}
/* ===== Schémas théoriques SVG (FCmax 192) ===== */
function svgZonesFC(hi){
  const Z=[['Z1','Récup / EF','<134','#FDE3D3'],['Z2','Endurance','134-154','#FBB089'],['Z3','Tempo / AM','154-167','#F4561D'],['Z4','Seuil','167-177','#C2410C'],['Z5','VO2max','>177','#7C2D12']];
  const w=300,bh=34,gap=4,x0=8;let bars='',labs='';const bw=(w-x0*2-gap*4)/5;
  Z.forEach((z,i)=>{const x=x0+i*(bw+gap);const on=hi===i;bars+=`<rect x="${x}" y="14" width="${bw}" height="${bh}" rx="5" fill="${z[3]}" opacity="${on?1:.3}"/>${on?`<rect x="${x}" y="14" width="${bw}" height="${bh}" rx="5" fill="none" stroke="${z[3]}" stroke-width="2.5"/>`:''}`;labs+=`<text x="${x+bw/2}" y="62" text-anchor="middle" font-size="9" font-weight="700" fill="${on?z[3]:'#A1A1AA'}">${z[0]}</text><text x="${x+bw/2}" y="73" text-anchor="middle" font-size="7.5" fill="#6B6B74">${z[2]}</text>`;});
  return `<svg viewBox="0 0 ${w} 82" class="theo-svg" role="img" aria-label="Zones de fréquence cardiaque">${bars}${labs}</svg>`;
}
function svg8020(){
  return `<svg viewBox="0 0 300 96" class="theo-svg" role="img" aria-label="Répartition polarisée 80/20">
    <rect x="8" y="14" width="200" height="30" rx="5" fill="#16a34a"/><text x="108" y="33" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">80 % FACILE</text>
    <rect x="212" y="14" width="34" height="30" rx="5" fill="#CA8A04" opacity=".35"/>
    <rect x="250" y="14" width="42" height="30" rx="5" fill="#DC2626"/><text x="271" y="33" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">20 %</text>
    <text x="229" y="58" text-anchor="middle" font-size="8" font-weight="700" fill="#CA8A04">zone grise</text>
    <text x="229" y="68" text-anchor="middle" font-size="7.5" fill="#6B6B74">le piège</text>
    <path d="M229 44 L229 50" stroke="#CA8A04" stroke-width="1.5"/>
    <text x="108" y="86" text-anchor="middle" font-size="8" fill="#6B6B74">récupération + construction du moteur</text>
    <text x="271" y="86" text-anchor="middle" font-size="8" fill="#6B6B74">stimulus</text>
  </svg>`;
}
function svgGlycogen(){
  return `<svg viewBox="0 0 300 130" class="theo-svg" role="img" aria-label="Glycogène et le mur">
    <line x1="34" y1="10" x2="34" y2="100" stroke="#D4D4D8" stroke-width="1"/><line x1="34" y1="100" x2="292" y2="100" stroke="#D4D4D8" stroke-width="1"/>
    <text x="6" y="20" font-size="8" fill="#6B6B74">100%</text><text x="14" y="103" font-size="8" fill="#6B6B74">0</text>
    <text x="150" y="122" text-anchor="middle" font-size="8.5" fill="#6B6B74">distance (km) →</text>
    <text x="18" y="60" font-size="8" fill="#6B6B74" transform="rotate(-90 18 60)">glycogène</text>
    <rect x="210" y="10" width="82" height="90" fill="#DC2626" opacity=".08"/>
    <text x="251" y="48" text-anchor="middle" font-size="9" font-weight="800" fill="#DC2626">LE MUR</text>
    <path d="M34 14 C120 30, 180 78, 215 100" fill="none" stroke="#DC2626" stroke-width="2.5"/>
    <text x="120" y="78" font-size="8" font-weight="700" fill="#DC2626">sans fueling</text>
    <path d="M34 14 C140 28, 240 52, 292 64" fill="none" stroke="#16a34a" stroke-width="2.5"/>
    <text x="200" y="44" font-size="8" font-weight="700" fill="#16a34a">avec fueling</text>
    <text x="206" y="113" font-size="7.5" fill="#6B6B74">~30-32 km</text>
  </svg>`;
}
function svgDerive(){
  return `<svg viewBox="0 0 300 120" class="theo-svg" role="img" aria-label="Dérive cardiaque">
    <line x1="30" y1="10" x2="30" y2="92" stroke="#D4D4D8" stroke-width="1"/><line x1="30" y1="92" x2="292" y2="92" stroke="#D4D4D8" stroke-width="1"/>
    <text x="150" y="112" text-anchor="middle" font-size="8.5" fill="#6B6B74">temps →</text>
    <line x1="30" y1="60" x2="292" y2="60" stroke="#F4561D" stroke-width="2.5" stroke-dasharray="0"/>
    <text x="200" y="54" font-size="8" font-weight="700" fill="#C2410C">allure (constante)</text>
    <path d="M30 50 C120 48, 200 38, 292 22" fill="none" stroke="#DC2626" stroke-width="2.5"/>
    <text x="120" y="36" font-size="8" font-weight="700" fill="#DC2626">FC (qui monte)</text>
    <text x="60" y="84" font-size="7.5" fill="#6B6B74">→ découplage = fatigue / chaleur / déshydratation</text>
  </svg>`;
}
function svgLactate(){
  return `<svg viewBox="0 0 300 120" class="theo-svg" role="img" aria-label="Courbe du lactate">
    <line x1="30" y1="10" x2="30" y2="92" stroke="#D4D4D8" stroke-width="1"/><line x1="30" y1="92" x2="292" y2="92" stroke="#D4D4D8" stroke-width="1"/>
    <text x="150" y="112" text-anchor="middle" font-size="8.5" fill="#6B6B74">intensité / allure →</text>
    <text x="12" y="50" font-size="8" fill="#6B6B74" transform="rotate(-90 12 50)">lactate</text>
    <path d="M30 86 C120 84, 170 78, 200 64 C225 52, 250 26, 285 14" fill="none" stroke="#F4561D" stroke-width="2.5"/>
    <line x1="200" y1="14" x2="200" y2="92" stroke="#CA8A04" stroke-width="1.5" stroke-dasharray="4 3"/>
    <text x="200" y="106" text-anchor="middle" font-size="8" font-weight="700" fill="#CA8A04">SEUIL</text>
    <text x="95" y="78" font-size="7.5" fill="#16a34a">éliminé = tu tiens</text>
    <text x="232" y="34" font-size="7.5" fill="#DC2626">s'accumule</text>
  </svg>`;
}
/* ===== Panneau théorie & coaching approfondi (pilote S25) ===== */
const RICH_THEORY={
 ef:{titre:'Endurance fondamentale',icone:'',sections:[
   {h:'Le moteur aérobie, ta fondation',html:`<p>L'endurance fondamentale, c'est 80 % de ton volume et la base de <strong>toute</strong> ta performance. À cette intensité, tu construis le moteur : tu multiplies les <em>mitochondries</em> (les centrales énergétiques de tes muscles), tu densifies ton réseau de <em>capillaires</em> (plus d'oxygène livré à chaque foulée), et tu renforces ton cœur. Rien de spectaculaire séance par séance — mais c'est la somme de ces footings qui fait qu'en novembre tu tiendras 42 km.</p>`+svgZonesFC(0)+`<p>Sur un EF, tu vis dans la <strong>Z1-Z2</strong> : FC en zone Z2 (134-154, soit 70 à 80 % de tes 192 de FCmax), plafond 150 sur un footing.</p>`},
   {h:'La polarisation 80/20',html:`<p>Les coureurs qui progressent le plus courent <strong>très facile la plupart du temps</strong>, et <strong>vraiment dur le reste</strong>. Le danger, c'est le milieu — la fameuse « zone grise » : ni assez lent pour récupérer et construire, ni assez rapide pour créer un vrai stimulus. Tu paies la fatigue d'un effort dur sans en récolter les bénéfices.</p>`+svg8020()+`<p class="theo-perso"><strong>Pour toi, Loïc :</strong> ton analyse historique montrait <strong>53 % de tes km en zone grise</strong>. C'est ton chantier n°1. Sur tes footings, vise <strong>≥ 6:00/km</strong> et ne négocie pas, même si tu te sens bien — surtout si tu te sens bien.</p>`},
   {h:'Apprendre à brûler les graisses',html:`<p>À basse intensité, ton corps puise majoritairement dans les <em>lipides</em> — un stock quasi illimité. Plus tu cours lentement et souvent, plus tu deviens efficace pour brûler du gras. L'enjeu : <strong>épargner ton glycogène</strong> (le carburant rapide mais limité). Un coureur qui oxyde bien les graisses tape le mur du marathon beaucoup plus tard. L'EF, c'est littéralement l'entraînement de cette filière.</p>`},
   {h:'Le test de la parole',html:`<p>La meilleure jauge ne coûte rien : <strong>si tu peux tenir une conversation en phrases complètes, l'allure est bonne</strong>. Dès que tu haches tes phrases, tu es trop vite. Respire facilement par le nez, foulée souple et relâchée. Sur un EF tu dois finir <strong>frais</strong>, capable d'en refaire autant.</p>`},
   {h:'Les 3 erreurs classiques',html:`<p><strong>1. L'ego du chrono.</strong> Courir « pas trop lent pour ne pas avoir honte » = zone grise garantie.<br><strong>2. Accélérer sur la fin.</strong> Finir vite un footing flatte, mais ajoute de la fatigue parasite.<br><strong>3. Sauter l'EF parce que « c'est juste un footing ».</strong> C'est la séance qui construit le plus, justement parce qu'elle est facile.</p>`}],
   coach:`<p>Loïc, sur tes footings, l'objectif n'est jamais la distance ni l'allure : c'est de <strong>tenir le réflexe « facile = vraiment facile »</strong>. FC plafonnée à 150, allure ≥ 6:00/km, sans négocier — c'est ton antidote à la zone grise qui te plombait. Quand un footing inclut des lignes droites, ce sont 6 accélérations courtes et <strong>relâchées</strong>, juste pour réveiller la foulée : jamais un travail de vitesse, jamais en force, pour préserver ton dos.</p>`},
 am:{titre:'Allure marathon',icone:'',sections:[
   {h:'La spécificité : t\'entraîner comme tu courses',html:`<p>Plus tu approches d'un marathon, plus l'entraînement doit <strong>ressembler à la course</strong>. Tenir précisément 5:20/km en séance apprend deux choses à ton corps : à ton <em>système nerveux</em>, le geste exact à cette allure ; à ton <em>métabolisme</em>, le bon mélange de carburants. C'est la définition de la spécificité — et c'est pour ça que ces séances montent en volume à mesure que la course approche.</p>`},
   {h:'Le métabolisme à allure marathon',html:`<p>À 5:20/km, tu brûles un <strong>mélange de glucides et de graisses</strong>. Le glycogène (sucre stocké dans les muscles et le foie) est ton carburant rapide, mais limité : ~90 à 120 minutes de stock. Au-delà, si tu n'as pas rechargé, c'est la panne.</p>`+svgGlycogen()+`<p>D'où les deux parades que cette séance entraîne : mieux <strong>oxyder les graisses</strong> (pour épargner le glycogène) et <strong>apprendre à manger en courant</strong>.</p>`},
   {h:'Le mur, expliqué',html:`<p>« Le mur » du marathon (souvent vers 30-35 km) n'est pas une faiblesse mentale : c'est <strong>l'épuisement du glycogène</strong>. Ton cerveau et tes muscles manquent brutalement de carburant rapide, l'allure s'effondre. La séance d'allure marathon, en répétant l'intensité exacte de la course, repousse ce seuil — et te force à roder ton plan nutrition.</p>`},
   {h:'Pourquoi 5:20/km, à la seconde près',html:`<p>Pour viser <strong>3h45</strong>, il faut tenir <strong>5:20/km</strong>. L'erreur la plus coûteuse du marathon, c'est de partir 10 sec/km trop vite : tu « gagnes » 2 minutes au début que tu rends au prix de 5-6 minutes à la fin. Répéter 5:20 jusqu'à ce que ce soit gravé dans tes jambes, c'est ta meilleure assurance.</p><table class="theo-tab"><tr><th>Point</th><th>Temps cible</th></tr><tr><td>5 km</td><td>26:40</td></tr><tr><td>10 km</td><td>53:20</td></tr><tr><td>Semi (21,1)</td><td>1:52:30</td></tr><tr><td>30 km</td><td>2:40:00</td></tr><tr><td>Arrivée</td><td>3:45:00</td></tr></table>`},
   {h:'La dérive cardiaque',html:`<p>Sur un effort prolongé, ta FC peut <strong>monter alors que ton allure reste constante</strong> : c'est le découplage. Plus il survient tôt, plus c'est un signal de fatigue, de chaleur ou de déshydratation.</p>`+svgDerive()+`<p class="theo-perso"><strong>Pour toi :</strong> surveille ce découplage sur tes séances AM. S'il apparaît vite, c'est ton signal hydratation/électrolytes — exactement le mécanisme de La Circaète.</p>`}],
   coach:`<p>Loïc, chaque séance d'allure marathon est un <strong>test de calibrage</strong> : est-ce que 5:20/km « coule » ou est-ce que ça force déjà ? Plus tu avances dans le bloc, plus ces séances s'allongent (1×4 km en reprise, puis 3×4, puis 2×6 km au cœur du spécifique) — c'est là que se joue 3h45. Profites-en <strong>systématiquement pour roder ton fueling de course</strong> : un gel testé (4Endurance ou Nduranz) même sur les formats courts, pour habituer l'estomac. Rien de nouveau le jour J.</p>`},
 longue:{titre:'Sortie longue',icone:'',sections:[
   {h:'La séance reine',html:`<p>Si tu ne devais garder qu'une séance par semaine, ce serait celle-ci. Le marathon se gagne sur l'endurance, et l'endurance se construit sur la <strong>durée</strong>. La sortie longue étend tes réserves de glycogène, multiplie tes capillaires, renforce tendons et articulations dans la durée, et surtout muscle ta tête : rester efficace quand c'est long et que ça devient inconfortable.</p>`},
   {h:'Glycogène, capillaires, durée',html:`<p>Passé ~90 minutes, ton corps s'adapte : il apprend à stocker plus de glycogène et à mieux brûler les graisses pour l'épargner. C'est l'adaptation clé du marathonien.</p>`+svgGlycogen()+`<p>C'est aussi pour ça que la durée compte plus que l'allure : courir lentement <strong>longtemps</strong> bat courir vite <strong>court</strong>.</p>`},
   {h:'Le fueling, ton limiteur n°1',html:`<p class="theo-perso">C'est <strong>ton</strong> point faible identifié. À La Circaète, tu t'es effondré au km 20-21 : pas par manque de jambes, mais par <strong>déficit d'eau et d'électrolytes</strong> par 26-31°C. Yannis t'a relancé avec une pastille de sodium.</p><p>La sortie longue est <em>l'</em>occasion de répéter ton plan, jamais de l'improviser le jour J :</p><p><strong>• Électrolytes :</strong> 1 pastille toutes les 45 min sur effort long ou par chaleur, sans attendre.<br><strong>• Hydratation :</strong> boire <strong>avant</strong> d'avoir soif (~500-600 ml/h).<br><strong>• Glucides :</strong> 1 gel testé toutes les 40-45 min (4Endurance Pro, Nduranz NRGY — déjà validés en training).<br><strong>• Règle d'or :</strong> rien de nouveau le jour de la course.</p>`},
   {h:'L\'endurance mentale (la durabilité)',html:`<p>Au-delà du physique, la sortie longue entraîne ta <strong>durabilité</strong> : ta capacité à garder une foulée efficace quand la fatigue s'installe. Deux coureurs avec le même VO2max ne finissent pas pareil un marathon — c'est la durabilité qui les sépare. Et ça, ça ne se travaille qu'en accumulant des kilomètres fatigués.</p>`},
   {h:'Le finish allure marathon',html:`<p>Quand la sortie longue se termine par quelques km à 5:20/km sur des jambes déjà entamées, tu répètes <strong>exactement le 35e km d'un marathon</strong>. C'est dur, c’est volontaire, et c'est ce qui fait la différence entre finir solide et marcher. Garde toujours du jus pour ce finish : tu dois le terminer en contrôle, pas cramé.</p>`}],
   coach:`<p>Loïc, sur tes sorties longues, deux non-négociables. <strong>Un : le fueling, dès le départ et même sans « besoin »</strong> — c'est l'automatisme à graver après ta défaillance de juin (pastilles d'électrolytes + gels testés, boire avant la soif). <strong>Deux : la régularité de l'allure</strong>, en EF (≤ 150) sur le corps. Quand un finish allure marathon est prévu, garde du jus pour le tenir en contrôle : c'est la répétition exacte du 35e km d'un marathon. Plus tard, ces longues iront jusqu'à 30 km avec 14 km de finish AM — la vraie séance reine de ta prépa.</p>`},
 seuil:{titre:'Seuil',icone:'',sections:[
   {h:'Qu\'est-ce que le seuil ?',html:`<p>À l'effort, tes muscles produisent du <em>lactate</em>. Tant que ton corps l'élimine (la « clairance ») aussi vite qu'il le produit, tu tiens. Au-delà d'une certaine intensité — ton <strong>seuil lactique</strong> — le lactate s'accumule, l'acidité monte, et tu dois ralentir.</p>`+svgLactate()+`<p>Entraîner le seuil, c'est déplacer ce point de bascule <strong>plus haut</strong> : courir plus vite, plus longtemps, avant de « cramer ».</p>`},
   {h:'Le déterminant n°1 de ton chrono',html:`<p>Plus que le VO2max (largement génétique), c'est ton seuil qui décide de ta performance du 10 km au marathon. C'est aussi la qualité qui répond le plus vite à l'entraînement : <strong>quelques semaines de seuil bien fait font gagner des minutes</strong>. C'est ton meilleur retour sur investissement par heure courue.</p>`},
   {h:'Confortablement dur (et pas plus)',html:`<p>L'allure de seuil, c'est « confortablement dur » : tu pourrais lâcher 3-4 mots, pas une phrase complète. FC <strong>88-92 % de FCmax (169-177)</strong>.</p>`+svgZonesFC(3)+`<p>Tu dois finir en te disant « j'aurais pu tenir un bloc de plus » — <strong>pas vidé</strong>. Si tu finis cuit, c'était trop rapide.</p>`},
   {h:'Seuil 30 vs Seuil 60',html:`<p><strong>Seuil 30</strong> ≈ l'allure que tu tiendrais 30 min en course (~4:40/km pour toi) : un poil plus rapide, blocs plus courts. <strong>Seuil 60</strong> ≈ ton allure semi (~4:55/km) : un peu plus lent, blocs plus longs. Les deux poussent le même plafond par deux angles complémentaires.</p>`},
   {h:'L\'erreur qui ruine la séance',html:`<p class="theo-perso">Partir trop vite (FC > 180) te fait <strong>basculer au-dessus du seuil</strong>, en VO2max : plus fatigant, moins spécifique, et tu rates la cible physiologique. Le contrôle de l'allure <em>est</em> la séance. Mieux vaut 4:45 tenu proprement que 4:30 qui explose au 2e bloc.</p>`}],
   coach:`<p>Loïc, le seuil est la séance qui fera le plus bouger ta projection marathon. La règle d'or pour toi : <strong>FC 169-177, allure contrôlée, et tu surveilles la dérive</strong> sur les derniers blocs. Si ta FC grimpe de +8-10 bpm à allure constante, c'est soit la fatigue, soit l'hydratation (ton point Circaète) — note-le dans ton ressenti, ça nourrit mon analyse. Deux séances qualité par semaine maximum, jamais deux jours de suite.</p>`},
 cotes:{titre:'Côtes — force & économie',icone:'',sections:[
   {h:'La force spécifique',html:`<p>Monter, c'est de la musculation <strong>avec le geste exact de la course</strong>. Tu pousses contre la gravité, tu recrutes davantage de fibres rapides, tu renforces fessiers, mollets et tendons — sans charger une barre ni casser ta semaine.</p>`+svgCote()},
   {h:'L\'économie de course (le ressort)',html:`<p>La côte améliore la <em>raideur tendineuse</em> (stiffness) : tes tendons stockent et restituent mieux l'énergie élastique à chaque foulée, comme un ressort. Résultat concret : tu cours <strong>plus vite pour le même coût énergétique</strong>. C'est un gain « gratuit » de performance qui se transfère au plat.</p>`},
   {h:'Pourquoi la côte plutôt que la muscu',html:`<p>La salle développe la force, mais la côte développe la force <em>utilisable en courant</em> — le bon angle, la bonne chaîne, le bon timing. Et sans le stress articulaire de la vitesse à plat : tu montes vite mais tu n'encaisses pas d'impacts violents. Idéal quand on a un dos à ménager.</p>`},
   {h:'La descente : récup ET technique',html:`<p class="theo-perso">La descente n'est <strong>jamais</strong> en force. Tu redescends en récupération totale, foulée souple, pour deux raisons : laisser le cœur redescendre avant la côte suivante, et <strong>protéger tes quadriceps et tes lombaires</strong> des impacts excentriques. C'est une consigne clé pour toi.</p>`},
   {h:'Le lien avec tes trails',html:`<p>Pour le Pilatrail et la SaintéLyon, la force en côte et un geste de descente relâché sont déterminants. Ces séances construisent les jambes qui encaisseront le D+ — et la technique de descente que tu rejoueras dans le Pilat.</p>`}],
   coach:`<p>Loïc, en côte : <strong>effort vif et constant en montée</strong> (pas un sprint de départ qui meurt à mi-pente), foulée courte et active, regard 5 m devant. L'idéal, c'est que ta dernière côte ressemble à la première — si elles s'effondrent, tu es parti trop fort. Et je le répète parce que c'est ton point : <strong>descente totalement relâchée</strong>, pour le cœur et pour le dos. Si tu sens une raideur lombaire après, c'est que tu as freiné en force en descente : allège.</p>`},
 test:{titre:'Test / recalibrage',icone:'',sections:[
   {h:'Pourquoi tester ?',html:`<p>Tes allures cibles dérivent quand ta forme évolue. Un test <strong>recale tout</strong> : tes zones FC, tes allures de seuil et de marathon, et ta projection. Sans recalibrage régulier, tu t'entraînes sur des chiffres périmés — trop faciles ou trop durs.</p>`},
   {h:'La prédiction de performance',html:`<p>Un 10 km bien couru prédit assez fidèlement ton marathon, via des modèles comme <strong>Riegel</strong> (le temps grandit avec la distance selon un exposant ~1,07).</p>`+svgRiegel()+`<p>C'est exactement ce qui nourrit ta <strong>boule de cristal</strong> : un 10 km plus rapide tire ta projection marathon vers le bas, automatiquement.</p>`},
   {h:'Le pacing change tout',html:`<p class="theo-perso">Parti trop vite, tu finis en marchant et le chrono <strong>sous-estime</strong> ta vraie forme. En <strong>négatif split</strong> (2e moitié plus rapide), le chrono reflète ton potentiel réel. Le test mesure autant ta forme que ta gestion d'allure — deux choses qui comptent le jour J.</p>`},
   {h:'Comment courir ton test',html:`<p>Échauffement <strong>complet</strong> (15-20 min + quelques accélérations) : un test à froid est faussé et sous-évalue tout. Pars légèrement <em>sous</em> ce que tu penses tenir, installe-toi, puis accélère progressivement. Donne tout sur les 2 derniers km.</p>`},
   {h:'Ce que le test recalibre',html:`<p>Après un test : on remonte (ou ajuste) tes zones FC, tes allures de seuil et marathon, et la projection se met à jour. C'est ton <strong>juge de paix périodique</strong> — la vérité du terrain, sans ego ni sensation trompeuse.</p>`}],
   coach:`<p>Loïc, un test, ça se respecte : échauffement sérieux, pacing maîtrisé, et tu logues bien le résultat (distance + temps) — la boule de cristal se réactualise toute seule et tes allures cibles suivent. Pars sur un négatif split : c'est le meilleur moyen d'obtenir ton <strong>vrai</strong> niveau, pas un chrono gâché par un départ trop ambitieux. Et compare au test précédent : une allure qui progresse = des zones à remonter.</p>`},
 trail:{titre:'Spécifique trail',icone:'',sections:[
   {h:'Le trail, une autre discipline',html:`<p>Le trail ne se court pas comme la route. L'allure ne veut plus rien dire (le relief commande), c'est l'<strong>effort</strong> qui se gère. On ajoute la technique (pieds, équilibre, lecture du terrain), le dénivelé, et une gestion mentale plus longue. Tes séances spécifiques trail préparent <strong>le LUT, le Pilatrail et la SaintéLyon</strong>.</p>`},
   {h:'Économie en montée et descente',html:`<p>La montée se gère en <strong>effort constant</strong>, quitte à marcher vite (power hiking) quand ça devient raide — souvent plus économique que courir. La descente, elle, est une compétence à part entière : relâchement, cadence rapide, petits pas.</p>`+svgCote()},
   {h:'La gestion d\'effort',html:`<p>Sur un long trail, partir « aux sensations » est un piège : le relief te fait surpayer le moindre excès. La règle : rester en deçà de ce que tu pourrais faire, surtout en début de course. <strong>Le trail se gagne en seconde moitié</strong>, sur ceux qui ont gardé des jambes.</p>`},
   {h:'Fueling longue durée — et de nuit',html:`<p class="theo-perso">C'est <strong>ton</strong> limiteur, et la SaintéLyon l'amplifie : 80 km, une nuit entière, au froid. Le froid masque la soif → tu bois moins → risque de défaillance comme à La Circaète. Plan : <strong>boire et manger à intervalles réguliers à la montre</strong> (pas à la sensation), électrolytes même par temps frais, et des apports solides en plus des gels sur cette durée.</p>`},
   {h:'Technique de descente & ton dos',html:`<p>En descente, <strong>ne freine pas en force</strong> : tu déroules, cadence élevée, buste légèrement en avant. Freiner avec les quadris contractés, c'est l'impact excentrique qui martèle tes lombaires — ton point de vigilance. Une descente relâchée protège ton dos <em>et</em> va plus vite.</p>`}],
   coach:`<p>Loïc, la SaintExpress t'a donné l'expérience de la nuit et du froid. Le LUT et le Pilatrail construisent la suite, jusqu'aux 80 km de la SaintéLyon. Ces séances trail construisent les jambes (force, descente) et rodent ta logistique de nuit (frontale, couches, fueling au froid). Reste prudent sur les descentes pour le dos, et traite chaque sortie comme une répétition de gestion d'effort longue durée. Le Pilat est ton terrain — profites-en.</p>`}
};
function theoryPanelHTML(tag){const T=RICH_THEORY[tag];if(!T)return '';
  const secs=T.sections.map((s,i)=>`<div class="theo-sec" id="tsec-${i}"><div class="theo-sec-h"><span class="theo-sec-n">${i+1}</span>${s.h}</div><div class="theo-sec-b">${s.html}</div></div>`).join('');
  const ttsBar=(typeof window!=='undefined'&&'speechSynthesis' in window)?`<div class="tts-bar" id="ttsBar"><button class="tts-btn tts-play" onclick="ttsPlay()"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>Écouter la leçon</button><span class="tts-hint">lecture vocale de toute la leçon</span></div>`:'';
  return `<div class="theo-sheet-head"><div><div class="theo-kicker">Théorie & coaching · ${T.icone}</div><div class="theo-sheet-titre">${T.titre}</div></div><button class="theo-close" onclick="closeTheory()" aria-label="Fermer le panneau">✕</button></div>
    ${ttsBar}
    <div class="theo-sheet-body" id="theoSheetBody">${secs}<div class="theo-coachbox" id="tsec-coach"><div class="theo-coachbox-h">Le mot du coach — personnalisé</div>${T.coach}</div><div class="theo-end">Tu sais maintenant le <em>pourquoi</em> et le <em>comment</em>. Bonne séance, Loïc.</div></div>`;
}
function openTheory(num,id){const se=findSeance(num,id);if(!se)return;const tag=seanceTag(se);if(!RICH_THEORY[tag])return;
  if(typeof ttsStop==='function')ttsStop();
  const ov=document.getElementById('theoOverlay'),sh=document.getElementById('theoSheet');
  try{window._ttsTag=tag;}catch(e){}
  sh.innerHTML=theoryPanelHTML(tag);ov.classList.add('ouverte');document.body.style.overflow='hidden';
  const b=document.getElementById('theoSheetBody');if(b)b.scrollTop=0;}
function closeTheory(){if(typeof ttsStop==='function')ttsStop();const ov=document.getElementById('theoOverlay');ov.classList.remove('ouverte');
  if(!document.getElementById('overlay').classList.contains('ouverte'))document.body.style.overflow='';}

/* ===== Lecture vocale (Web Speech API, on-device, sans serveur) ===== */
let _ttsChunks=[],_ttsI=0,_ttsOn=false,_ttsPaused=false,_ttsKeep=null,_ttsVoice=null,_ttsCtx=null,_ttsBarId='ttsBar';
function _ttsPickVoice(){try{const vs=speechSynthesis.getVoices()||[];_ttsVoice=vs.find(v=>/fr-FR/i.test(v.lang)&&/(enhanced|premium|siri|amélie|amelie|thomas|audrey|aurélie|marie)/i.test(v.name))||vs.find(v=>/fr-FR/i.test(v.lang))||vs.find(v=>/^fr/i.test(v.lang))||null;}catch(e){_ttsVoice=null;}return _ttsVoice;}
if(typeof window!=='undefined'&&'speechSynthesis' in window){try{speechSynthesis.onvoiceschanged=_ttsPickVoice;_ttsPickVoice();}catch(e){}}
function _ttsClean(html){return String(html)
  .replace(/<svg[\s\S]*?<\/svg>/gi,' ')
  .replace(/<th[^>]*>/gi,' ').replace(/<\/th>/gi,' ')
  .replace(/<td[^>]*>/gi,' ').replace(/<\/td>/gi,' : ')
  .replace(/<tr[^>]*>/gi,' ').replace(/<\/tr>/gi,'. ')
  .replace(/<br\s*\/?>/gi,'. ').replace(/<\/p>/gi,'. ').replace(/<\/div>/gi,'. ')
  .replace(/<[^>]+>/g,' ')
  .replace(/&nbsp;/gi,' ').replace(/&amp;/gi,' et ').replace(/&eacute;/gi,'é').replace(/&[a-z]+;/gi,' ')
  .replace(/(\d):(\d{2}):(\d{2})/g,'$1 heures $2 minutes $3')
  .replace(/(\d{1,2}):(\d{2})/g,'$1 minutes $2')
  .replace(/\/km/gi,' par kilomètre').replace(/FCmax/gi,'fréquence cardiaque maximale').replace(/\bFC\b/g,'fréquence cardiaque').replace(/\bD\+/g,'dénivelé positif')
  .replace(/\s+([.,:;!?])/g,'$1').replace(/\.(\s*\.)+/g,'. ').replace(/\s+/g,' ').trim();}
function _ttsSentences(t){return t.split(/(?<=[.!?…])\s+/).reduce((acc,s)=>{s=s.trim();if(!s)return acc;if(s.length<=200){acc.push(s);return acc;}let cur='';s.split(/,\s*/).forEach(p=>{if((cur+p).length>180){if(cur)acc.push(cur.trim());cur=p;}else cur+=(cur?', ':'')+p;});if(cur)acc.push(cur.trim());return acc;},[]);}
function _ttsBuildLesson(tag){const T=RICH_THEORY[tag],C=COACH_THEORY[tag],ch=[];const add=(txt,sec)=>{_ttsSentences(txt).forEach(s=>{if(s)ch.push({txt:s,sec});});};
  add('Leçon du jour. '+T.titre+'.',-1);
  if(C){add('Pourquoi cette séance. '+_ttsClean(C.pourquoi),-1);add('Comment l\u2019exécuter. '+_ttsClean(C.comment),-1);}
  T.sections.forEach((s,i)=>{add(s.h+'.',i);add(_ttsClean(s.html),i);});
  add('Le mot du coach. '+_ttsClean(T.coach),'coach');return ch;}
function _ttsBar(state){const el=document.getElementById(_ttsBarId);if(!el)return;
  if(state==='playing')el.innerHTML=`<button class="tts-btn" onclick="ttsPause()"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>Pause</button><button class="tts-btn tts-stop" onclick="ttsStop()"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>Stop</button><span class="tts-state"><span class="tts-eq"><i></i><i></i><i></i></span> Lecture en cours…</span>`;
  else if(state==='paused')el.innerHTML=`<button class="tts-btn tts-play" onclick="ttsResume()"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>Reprendre</button><button class="tts-btn tts-stop" onclick="ttsStop()"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>Stop</button>`;
  else{const sc=_ttsCtx&&_ttsCtx.t==='seance';el.innerHTML=sc?`<button class="tts-btn tts-play" onclick="ttsPlaySeance(${_ttsCtx.num},${_ttsCtx.id})"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>Écouter la séance</button><span class="tts-hint">lecture vocale de la fiche, de haut en bas</span>`:`<button class="tts-btn tts-play" onclick="ttsPlay()"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>Écouter la leçon</button><span class="tts-hint">lecture vocale de toute la leçon</span>`;}}
function _ttsHi(sec){try{document.querySelectorAll('.theo-sec,.theo-coachbox').forEach(e=>e.classList.remove('tts-reading'));}catch(e){}
  let el=null;if(sec==='coach')el=document.getElementById('tsec-coach');else if(typeof sec==='number'&&sec>=0)el=document.getElementById('tsec-'+sec);
  if(el){el.classList.add('tts-reading');try{el.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}}}
function _ttsNext(){if(!_ttsOn)return;if(_ttsI>=_ttsChunks.length){ttsStop();return;}
  const ch=_ttsChunks[_ttsI];const u=new SpeechSynthesisUtterance(ch.txt);if(_ttsVoice)u.voice=_ttsVoice;u.lang='fr-FR';u.rate=0.97;u.pitch=1;
  u.onstart=()=>_ttsHi(ch.sec);u.onend=()=>{_ttsI++;if(_ttsOn&&!_ttsPaused)_ttsNext();};u.onerror=()=>{_ttsI++;if(_ttsOn&&!_ttsPaused)_ttsNext();};
  try{speechSynthesis.speak(u);}catch(e){}}
function _ttsStart(chunks){if(typeof window==='undefined'||!('speechSynthesis' in window))return;
  try{speechSynthesis.cancel();}catch(e){}
  _ttsChunks=chunks||[];_ttsI=0;_ttsOn=true;_ttsPaused=false;if(!_ttsVoice)_ttsPickVoice();_ttsBar('playing');
  if(_ttsKeep)clearInterval(_ttsKeep);_ttsKeep=setInterval(()=>{if(_ttsOn&&!_ttsPaused){try{speechSynthesis.resume();}catch(e){}}},9000);
  _ttsNext();}
function ttsPlay(){const tag=(typeof window!=='undefined')&&window._ttsTag;if(!tag||!RICH_THEORY[tag])return;_ttsCtx={t:'lesson'};_ttsBarId='ttsBar';_ttsStart(_ttsBuildLesson(tag));}
function ttsPlaySeance(num,id){const se=findSeance(num,id);if(!se)return;_ttsCtx={t:'seance',num:num,id:id};_ttsBarId='ttsBarSeance';_ttsStart(_ttsBuildSeance(num,id));}
function _ttsBuildSeance(num,id){const se=findSeance(num,id);if(!se)return [];const ch=[];
  const add=(txt)=>{_ttsSentences(_ttsClean(txt)).forEach(s=>{if(s)ch.push({txt:s,sec:null});});};
  add('Séance. '+se.titre+'. '+(se.sous||''));
  if(se.metriques)add(Object.entries(se.metriques).map(([k,v])=>k+' '+v).join('. ')+'.');
  add('Intensité ressentie. R P E '+se.rpe+' sur 10.');
  add('Objectif. '+se.objectif);
  const C=COACH_THEORY[seanceTag(se)];if(C){add('Pourquoi cette séance. '+C.pourquoi);add('Comment l\u2019exécuter. '+C.comment);}
  if(se.struct&&se.struct.length){add('Déroulé.');se.struct.forEach(b=>add(b.nom+'. '+b.txt));}
  if(se.benefices)add('Bénéfices recherchés. '+se.benefices);
  if(se.coach&&se.coach.length){add('Conseil du coach.');se.coach.forEach(c=>add(c.titre+'. '+c.texte));}
  if(se.nutrition&&se.nutrition.items)add('Nutrition de séance. '+se.nutrition.titre+'. '+se.nutrition.items.map(i=>i[0]+', '+i[1]).join('. '));
  if(se.vigilance)add('Points de vigilance. '+se.vigilance);
  const r=se.realise;if(r&&r.statut&&r.statut!=='a_faire'){const deb=coachDebrief(num,se);if(deb)add(deb);if(r.revue)add('Revue du coach. '+r.revue);}
  return ch;}
function ttsPause(){_ttsPaused=true;try{speechSynthesis.pause();}catch(e){}_ttsBar('paused');}
function ttsResume(){_ttsPaused=false;_ttsBar('playing');try{speechSynthesis.resume();}catch(e){}try{if(!speechSynthesis.speaking)_ttsNext();}catch(e){}}
function ttsStop(){_ttsOn=false;_ttsPaused=false;if(_ttsKeep){clearInterval(_ttsKeep);_ttsKeep=null;}try{speechSynthesis.cancel();}catch(e){}_ttsHi(null);_ttsBar('idle');}
function svgCote(){
  return `<svg viewBox="0 0 300 120" class="theo-svg" role="img" aria-label="Course en côte : force et économie">
    <line x1="20" y1="100" x2="280" y2="100" stroke="#D4D4D8" stroke-width="1"/>
    <path d="M40 100 L210 30 L210 100 Z" fill="#16a34a" opacity=".12"/>
    <path d="M40 100 L210 30" stroke="#16a34a" stroke-width="2.5"/>
    <circle cx="120" cy="62" r="6" fill="#18181B"/>
    <path d="M120 62 L132 56" stroke="#18181B" stroke-width="3" stroke-linecap="round"/>
    <path d="M120 62 L112 72" stroke="#18181B" stroke-width="3" stroke-linecap="round"/>
    <path d="M126 50 L140 40" stroke="#CA8A04" stroke-width="2.5" marker-end="url(#ar)"/>
    <defs><marker id="ar" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0 L6 3.5 L0 7 Z" fill="#CA8A04"/></marker></defs>
    <text x="158" y="44" font-size="8" font-weight="700" fill="#CA8A04">pousse contre</text>
    <text x="158" y="54" font-size="8" font-weight="700" fill="#CA8A04">la gravité</text>
    <text x="60" y="115" font-size="8" fill="#6B6B74">+ de fibres recrutées · tendons = ressort · 0 stress vitesse</text>
  </svg>`;
}
function svgRiegel(){
  return `<svg viewBox="0 0 300 124" class="theo-svg" role="img" aria-label="Prédiction de performance">
    <line x1="34" y1="12" x2="34" y2="96" stroke="#D4D4D8" stroke-width="1"/><line x1="34" y1="96" x2="288" y2="96" stroke="#D4D4D8" stroke-width="1"/>
    <text x="14" y="26" font-size="8" fill="#6B6B74">temps</text>
    <path d="M50 84 C120 78, 200 60, 278 22" fill="none" stroke="#F4561D" stroke-width="2.5"/>
    <circle cx="92" cy="74" r="4.5" fill="#16a34a"/><text x="78" y="66" font-size="8" font-weight="700" fill="#16a34a">10 km</text>
    <line x1="92" y1="74" x2="250" y2="34" stroke="#A1A1AA" stroke-width="1" stroke-dasharray="3 3"/>
    <circle cx="250" cy="34" r="4.5" fill="#DC2626"/><text x="214" y="30" font-size="8" font-weight="700" fill="#DC2626">marathon prédit</text>
    <text x="58" y="110" font-size="8" fill="#6B6B74">10 km</text><text x="135" y="110" font-size="8" fill="#6B6B74">semi</text><text x="240" y="110" font-size="8" fill="#6B6B74">marathon</text>
    <text x="150" y="122" text-anchor="middle" font-size="7.5" fill="#6B6B74">un 10 km bien couru prédit ton marathon (Riegel, exp. 1,07)</text>
  </svg>`;
}
/* ===== lot 5 partie B — sans emoji dans l'interface : retire pictogrammes, sélecteurs de variante et liaisons ===== */
var _RX_EMO=/(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:️|‍\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*️?\s*/gu;
function _sansEmoji(s){return String(s==null?'':s).replace(_RX_EMO,'').replace(/^\s+/,'');}
/* une valeur du plan (« ~9 km », « 5:50-6:25/km », « EF ») en chiffre de fiche */
function _fsValeur(lib,v){v=_sansEmoji(v).trim();if(/^\d+\s?h\s?\d{2}$/.test(v))return '<div class="fs-st"><p class="ac-lb">'+_acEsc(lib)+'</p><p class="ac-n">'+_acEsc(v.replace(/\s/g,''))+'</p></div>';var m=v.match(/^([~≈]?\s?\d[\d.,:]*(?:\s?[-–+]\s?[~≈]?\d[\d.,:]*)?)\s*(\/km|km|min|bpm|h|m|°C|%)?(.*)$/);
  if(!m||(m[3].trim().length>3&&!/^tout compris$/i.test(m[3].trim())))return '<div class="fs-st"><p class="ac-lb">'+_acEsc(lib)+'</p><p class="fs-st-txt">'+_acEsc(v)+'</p></div>';
  var u=m[2]||(/^RPE|Effort/i.test(lib)?'/10':/^FC/i.test(lib)?'bpm':'');
  return '<div class="fs-st"><p class="ac-lb">'+_acEsc(lib)+'</p><p class="ac-n">'+_acEsc(m[1].replace(/\s/g,''))+(u?'<span class="ac-u">'+u+'</span>':'')+'</p>'+(m[3].trim()?'<p class="fs-st-sous">'+_acEsc(m[3].trim())+'</p>':'')+'</div>';}
/* ===== FICHE D'UNE SÉANCE À FAIRE (ou manquée) — même grammaire que la fiche faite ===== */
function fichePrevue(num,se,leg,viz,tts){
  var r=se.realise||{},st=r.statut||'a_faire',d=se.date?new Date(se.date+'T12:00:00'):null,m=se.metriques||{};
  var t=new Date();t.setHours(0,0,0,0);var passe=d&&d<t&&st==='a_faire';
  var puce={a_faire:passe?'<span class="ac-puce wa">Pas encore loggée</span>':'<span class="ac-puce or">À faire</span>',manque:'<span class="ac-puce wa">Manquée</span>',skipped:'<span class="ac-puce ne">Sautée</span>',echec:'<span class="ac-puce wa">Annulée</span>'}[st]||'<span class="ac-puce or">À faire</span>';
  var lib={RPE:'Effort ressenti','Durée totale':'Durée'};
  var chif=Object.keys(m).slice(0,6).map(function(k){return _fsValeur(lib[k]||k,m[k]);}).join('');
  var sh=se.chaussure||'',g=(window.GEAR||[]).filter(function(x){return (x.marque+' '+x.modele)===sh;})[0];
  var shoe=sh?'<div class="fs-shoe">'+_acIco('chaussure',26)+'<p>'+_acEsc(sh)+'<span class="fs-shoe-l">Chaussure conseillée</span></p>'+(g&&g.km!=null?'<p class="ac-n">'+_acNb(g.km)+'<span class="ac-u">km</span></p>':'')+'</div>':'';
  var fit=se.fit?'<a class="ac-btn ac-btn-o fs-revoir" href="'+se.fit+'" download>'+_acIco('montre',20)+'Télécharger pour la montre</a><p class="ac-lb fs-revoir-l">Fichier .fit à importer dans Garmin Connect</p>':'';
  var st2=(se.struct||[]).map(function(b){var v=(typeof RF!=='undefined'&&b.exo)?RF.vignette(b):'',lb='<p class="ac-lb">'+_acEsc(_sansEmoji(b.nom))+'</p>';
    return '<li'+(v?' class="rf-li"':'')+'>'+(v?'<div class="rf-li-c">'+lb+v+'</div>':lb)+'<p>'+b.txt+'</p></li>';}).join('');
  var co=(se.coach||[]).map(function(c){return '<div class="fs-conseil"><p class="fs-kick">'+_acEsc(_sansEmoji(c.titre))+'</p><p class="fs-para fs-gris">'+c.texte+'</p></div>';}).join('');
  var nu=se.nutrition?'<section class="fs-sec" aria-labelledby="fp-nut"><h3 class="ac-h2" id="fp-nut">'+_acEsc(_sansEmoji(se.nutrition.titre||'Nutrition'))+'</h3><ul class="fs-liste">'
    +(se.nutrition.items||[]).map(function(i){return '<li><p class="fs-liste-k">'+_acEsc(_sansEmoji(i[0]))+'</p><p class="fs-para fs-gris">'+i[1]+'</p></li>';}).join('')+'</ul></section>':'';
  var etat=st==='skipped'?'<p class="fs-para fs-gris">Séance sautée'+(r.reason?' : '+_acEsc(_sansEmoji(r.reason)):'')+'.</p>':st==='manque'?'<p class="fs-para fs-gris">Séance marquée comme manquée.</p>':st==='echec'?'<p class="fs-para fs-gris">'+_acEsc(_sansEmoji(r.commentaire||'Séance annulée.'))+'</p>':'';
  var rev=r.revue?'<section class="fs-sec" aria-labelledby="fp-rev"><div class="fs-coach-t"><span class="fs-coach-ico" aria-hidden="true">'+_acIco('coach',18)+'</span><h3 class="ac-h2" id="fp-rev">L\u2019analyse du coach</h3></div><div class="rev-coach fs-revue-seule">'+r.revue+'</div></section>':'';
  return '<div class="fs fp" data-cle="'+num+'-'+se.id+'">'
    +'<header class="fs-sec fs-tete"><p class="ac-lb fs-quand">'+(d?_acCap(_acJour(d,true))+' '+d.getFullYear():'Semaine '+semLib(num))+'</p>'
    +'<h2 class="fs-titre">'+_acEsc(se.titre)+'</h2>'+(se.sous?'<p class="fs-sous">'+se.sous+'</p>':'')
    +'<div class="fs-puces">'+puce+(se.type?'<span class="ac-puce ne">'+_acEsc(se.type)+'</span>':'')+(se.cat==='specifique'?'<span class="ac-puce ne">Spécifique</span>':'')+(se.opt?'<span class="ac-puce ne">Optionnelle</span>':'')+'</div></header>'
    +'<section class="fs-sec fs-chif" aria-label="La séance prévue en chiffres"><div class="fs-grille fs-grille-p">'+chif+'</div>'+shoe+fit+(typeof RF!=='undefined'?RF.bouton(num,se):'')+(tts||'')+'</section>'+rev
    +(se.objectif||se.benefices?'<section class="fs-sec" aria-labelledby="fp-obj"><h3 class="ac-h2" id="fp-obj">L’objectif</h3>'+(se.objectif?'<p class="fs-para">'+se.objectif+'</p>':'')
      +(se.benefices?'<p class="fs-kick ok">'+_acIco('check',16)+'Ce que tu y gagnes</p><p class="fs-para fs-gris">'+se.benefices+'</p>':'')+'</section>':'')
    +(st2||viz?'<section class="fs-sec" aria-labelledby="fp-der"><h3 class="ac-h2" id="fp-der">Le déroulé</h3>'+(st2?'<ol class="fs-struct">'+st2+'</ol>':'')+(viz||'')+(leg?'<div class="legende">'+leg+'</div>':'')+'</section>':'')
    +'<section class="fs-sec" aria-labelledby="fp-coach"><div class="fs-coach-t"><span class="fs-coach-ico" aria-hidden="true">'+_acIco('coach',18)+'</span><h3 class="ac-h2" id="fp-coach">Les conseils du coach</h3></div>'
      +co+(typeof coachAvant==='function'?coachAvant(num,se):'')
      +(se.vigilance?'<div class="fs-suite fs-vigil"><p class="fs-kick wa">'+_acIco('attention',16)+'Points de vigilance</p><p class="fs-para">'+se.vigilance+'</p></div>':'')+'</section>'
    +nu
    +'<section class="fs-sec" aria-labelledby="fp-log"><h3 class="ac-h2" id="fp-log">Le réalisé</h3>'+etat+'<div class="fs-modif" id="modifier">'+logForm(num,se)+'</div></section>'
    +'</div>';
}
/* ===== FICHE D'UNE SÉANCE FAITE — lot 5 « blanc et orange » (maquette validée le 28/10/2026) =====
   Le réalisé d'abord (chiffres en grille, chaussure, Rewind), l'analyse du coach (prévu face au réalisé,
   verdict, bien, à corriger, pour la suite, revue complète), le tracé coloré selon l'allure et les zones
   (chargés avec les données du Rewind, RS.ficheDetail), l'allure km par km sur la bande de cible, le cœur,
   puis la séance prévue. Les séances à faire gardent la fiche du plan. */
function _fsSec(m){var p=String(m||'').match(/(\d+):(\d\d)/);return p?(+p[1])*60+(+p[2]):null;}
function _fsAll(s){s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function _fsCoach(rev){var t=document.createElement('div'),o={};t.innerHTML=rev||'';
  t.querySelectorAll('[data-coach]').forEach(function(e){var h=e.innerHTML.trim();
    h=e.dataset.coach==='verdict'?h.replace(/<\/?strong>/g,''):h.replace(/^\s*<(strong|b)>[^<]*<\/\1>\s*:?\s*/,'');
    o[e.dataset.coach]=h.replace(/^([a-zà-ÿ])/,function(c){return c.toUpperCase();});});return o;}
function _fsKm(sp,c,src){
  if(!sp.length)return '';
  var T=5,ps=sp.map(function(x){return x.p;}),cr=c&&c.rapide!=null,cl=c&&c.lent!=null;
  var lo=Math.min.apply(null,ps.concat(cr?[c.rapide]:[])),hi=Math.max.apply(null,ps.concat(cl?[c.lent]:[]));
  var P0=hi+15,P1=lo-15,w=function(p){return Math.max(4,(P0-p)/(P0-P1)*100);};
  var etat=function(p){return !cr?'ok':p<c.rapide-T?'vite':(cl&&p>c.lent+T)?'lent':'ok';};
  var bande=cr&&cl?'<i class="fs-bande" style="left:'+((P0-c.lent)/(P0-P1)*100).toFixed(1)+'%;width:'+((c.lent-c.rapide)/(P0-P1)*100).toFixed(1)+'%"></i>':'';
  var rows=sp.map(function(x){var e=etat(x.p);
    return '<div class="fs-km-r" role="listitem" aria-label="Km '+x.n+' : '+_fsAll(x.p)+' par km'+(x.fc?', FC '+x.fc:'')+(e==='vite'?', trop rapide':e==='lent'?', trop lent':'')+'">'
      +'<span class="ac-n fs-km-n" aria-hidden="true">'+x.n+'</span><span class="fs-km-b" aria-hidden="true">'+bande+'<b class="'+e+'" style="width:'+w(x.p).toFixed(1)+'%"></b></span>'
      +'<span class="ac-n fs-km-p" aria-hidden="true">'+_fsAll(x.p)+'</span><span class="ac-n fs-km-fc" aria-hidden="true">'+(x.fc||'')+'</span></div>';}).join('');
  var rap=sp.reduce(function(a,b){return b.p<a.p?b:a;}),len=sp.reduce(function(a,b){return b.p>a.p?b:a;});
  var vite=sp.some(function(x){return etat(x.p)==='vite';}),lent=sp.some(function(x){return etat(x.p)==='lent';});
  return '<div class="fs-sec-t"><h3 class="ac-h2" id="fs-km-h">Allure km par km</h3><p class="ac-lb">'+src+'</p></div>'
    +'<div class="fs-km-r fs-km-h" aria-hidden="true"><span class="ac-lb">Km</span><span class="ac-lb">'+(cr&&cl?'Bande grise : cible '+_fsAll(c.rapide)+'–'+_fsAll(c.lent):'Allure de chaque kilomètre')+'</span><span class="ac-lb fs-d">Allure</span><span class="ac-lb fs-d">FC</span></div>'
    +'<div class="fs-km-l" role="list" aria-labelledby="fs-km-h">'+rows+'</div>'
    +(cr?'<div class="fs-km-leg"><p><span class="fs-km-sw ok"></span>Dans la cible</p>'+(vite?'<p><span class="fs-km-sw vite"></span>Trop rapide</p>':'')+(lent?'<p><span class="fs-km-sw lent"></span>Trop lent</p>':'')+'</div>':'')
    +'<p class="fs-note fs-note-2">Le plus rapide : km '+rap.n+' en '+_fsAll(rap.p)+'. Le plus lent : km '+len.n+' en '+_fsAll(len.p)+'. Écart de '+Math.round(len.p-rap.p)+' s/km.</p>';
}
function ficheFaite(num,se,tts){
  var r=se.realise||{},cle=num+'-'+se.id,rw=typeof RS!=='undefined'&&RS.dispo(cle),c=(typeof RS!=='undefined'&&RS.cibleFiche)?RS.cibleFiche(cle):null;
  var t0=String(se.titre||'').replace(/\s*\((non planifie|non planifié)\)\s*/i,'').trim(),mt=t0.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  var titre=mt?mt[1]:t0,note=mt?_acCap(mt[2]):'',d=se.date?new Date(se.date+'T12:00:00'):null;
  var km=+r.km,al=String(r.allure||'').match(/^(\d+:\d\d)/);
  var C=[['Distance',km>0?_acNb(km,2):null,'km'],['Allure moyenne',al?al[1]:null,'/km'],['Temps',r.temps||null,''],
    ['FC moyenne',r.fc_moy||null,'bpm'],['Dénivelé',r.elevation_gain!=null&&r.elevation_gain!==''?r.elevation_gain:null,'m'],['Météo',r.temp!=null&&r.temp!==''?r.temp:null,'°C']]
    .filter(function(x){return x[1]!=null;});
  var chif=C.map(function(x,i){var v=_acEsc(x[1]);return '<div class="fs-st'+(i>=3?' fs-st2':'')+'"><p class="ac-lb">'+x[0]+'</p><p class="ac-n">'+(/^\d+(,\d+)?$/.test(v)?'<span class="cnt">'+v+'</span>':v)+(x[2]?'<span class="ac-u">'+x[2]+'</span>':'')+'</p></div>';}).join('');
  var sh=se.chaussure_realise||'',g=(window.GEAR||[]).filter(function(x){return (x.marque+' '+x.modele)===sh;})[0];
  var shoe=sh?'<div class="fs-shoe">'+_acIco('chaussure',26)+'<p>'+_acEsc(sh)+'</p>'+(g&&g.km!=null?'<p class="ac-n">'+_acNb(g.km)+'<span class="ac-u">km</span></p>':'')+'</div>':'';
  var rev=rw?'<button type="button" class="ac-btn ac-btn-o fs-revoir" onclick="rsOuvrir(\''+cle+'\',0,this)">'+_acIco('play',20)+'Revoir ma séance</button><p class="ac-lb fs-revoir-l">Rewind animé : tracé, allure, cœur, analyse du coach</p>'
    :((typeof _REPLAY_DATA!=='undefined'&&_REPLAY_DATA[num+'_'+se.id])?'<button type="button" class="ac-btn ac-btn-2 fs-revoir" onclick="openReplay(\''+num+'_'+se.id+'\')">'+_acIco('play',20)+'Revoir cette sortie</button>':'');
  var P=(typeof RS!=='undefined'&&RS.prevuDe)?RS.prevuDe(cle).filter(function(x){return !/NaN|undefined/.test(String(x.reel)+String(x.ecart));}):[];
  var tab=P.length?'<div class="fs-pvr" role="table" aria-label="Prévu face au réalisé"><div class="fs-pvr-r fs-pvr-h" role="row"><span role="columnheader"><span class="sr-only">Mesure</span></span><span class="ac-lb" role="columnheader">Prévu</span><span class="ac-lb" role="columnheader">Réalisé</span></div>'
    +P.map(function(x){return '<div class="fs-pvr-r" role="row"><span role="rowheader" class="fs-pvr-n">'+x.nom+'</span><span role="cell" class="ac-n fs-pvr-p">'+_acEsc(x.prevu)+'</span><span role="cell"><span class="ac-n">'+_acEsc(x.reel)+'</span>'
      +(x.etat?'<span class="fs-pvr-e '+x.etat+'">'+(x.etat==='ok'?'Dans la cible':_acEsc(x.ecart||''))+'</span>':'')+'</span></div>';}).join('')+'</div>':'';
  var K=_fsCoach(r.revue),aK=K.verdict||K.bien||K.corriger||K.conseil;
  var ana=aK?(K.verdict?'<p class="fs-kick">Le verdict</p><p class="fs-verdict">'+K.verdict+'</p>':'')
      +(K.bien?'<p class="fs-kick ok">'+_acIco('check',16)+'Ce qui est bien</p><p class="fs-para">'+K.bien+'</p>':'')
      +(K.corriger?'<p class="fs-kick wa">'+_acIco('attention',16)+'À corriger</p><p class="fs-para">'+K.corriger+'</p>':'')
      +(K.conseil?'<div class="fs-suite"><p class="fs-kick or">'+_acIco('suite',16)+'Pour la suite</p><p class="fs-para">'+K.conseil+'</p></div>':'')
      +'<details class="fs-revue"><summary>Lire la revue complète'+_acIco('fleche',18)+'</summary><div class="rev-coach">'+(r.revue||'')+'</div></details>'
    :'<div class="rev-coach fs-revue-seule">'+(r.revue||'Pas encore de revue du coach pour cette séance.')+'</div>';
  if(r.commentaire&&!/^\s*R[ée]alis[ée]\s*:/i.test(r.commentaire))ana+='<p class="fs-kick">Ton commentaire</p><p class="fs-para fs-gris">« '+_acEsc(r.commentaire)+' »</p>';
  var sp=(r.splits||[]).filter(function(x){return /^\d+:\d\d$/.test(x.allure||'');}).map(function(x){return {n:x.km,p:_fsSec(x.allure),fc:x.fc};});
  var cf=c&&c.fc_max!=null?(c.fc_min!=null?c.fc_min+'–'+c.fc_max:'≤ '+c.fc_max):null;
  var H=[['Moyenne',r.fc_moy,'bpm'],['Pic',r.fc_max,'bpm'],['Cible',cf,'']].filter(function(x){return x[1];});
  var dc=r.decouplage,der=dc&&typeof dc.pct==='number'?(dc.qualite==='fiable'?'Dérive cardiaque : '+(dc.pct>0?'+':'')+_acNb(dc.pct,1)+' % (fiable, sur '+dc.fen_min+' min).'
      :'Dérive cardiaque non retenue : mesure incertaine'+(dc.fen_min?' (fenêtre de '+dc.fen_min+' min)':'')+'.'):'';
  var m=se.metriques||{},PM=[['Distance',m.Distance],['Durée',m['Durée']||m['Durée totale']],['RPE',m.RPE]].filter(function(x){return x[1];});
  var st=(se.struct||[]).map(function(b){return '<li><p class="ac-lb">'+_acEsc(b.nom)+'</p><p>'+b.txt+'</p></li>';}).join('');
  var cc=(se.coach||[])[0],bv=[se.benefices?'<p class="fs-para"><b>Bénéfices :</b> '+se.benefices+'</p>':'',se.vigilance?'<p class="fs-para"><b>Vigilance :</b> '+se.vigilance+'</p>':''].join('');
  return '<div class="fs" data-cle="'+cle+'">'
    +'<header class="fs-sec fs-tete"><p class="ac-lb fs-quand" id="fs-quand">'+(d?_acCap(_acJour(d,true))+' '+d.getFullYear():'')+'</p>'
    +'<h2 class="fs-titre">'+_acEsc(titre)+'</h2><div class="fs-puces">'
    +(r.statut==='partiel'?'<span class="ac-puce wa">Partielle</span>':'<span class="ac-puce ok">'+_acIco('check',13)+'Faite</span>')
    +(se.type?'<span class="ac-puce ne">'+_acEsc(se.type)+'</span>':'')+(note?'<span class="ac-puce wa">'+_acEsc(note)+'</span>':'')+'</div></header>'
    +'<section class="fs-sec fs-chif" aria-label="La séance en chiffres"><div class="fs-grille">'+chif+'</div>'
    +'<p class="fs-plus" id="fs-plus">'+(r.fc_max?'FC max '+r.fc_max:'')+'</p>'+shoe+prCelebration(r)+rev+'</section>'
    +'<section class="fs-sec" aria-labelledby="fs-coach-h"><div class="fs-coach-t"><span class="fs-coach-ico" aria-hidden="true">'+_acIco('coach',18)+'</span><h3 class="ac-h2" id="fs-coach-h">L’analyse du coach</h3></div>'+tab+ana+'</section>'
    +(rw?'<section class="fs-sec" id="fs-trace" aria-labelledby="fs-trace-h" hidden><h3 class="ac-h2" id="fs-trace-h">Le tracé</h3><div class="fs-trace-z"></div></section>':'')
    +'<section class="fs-sec" id="fs-km" aria-labelledby="fs-km-h"'+(sp.length?' data-ok="1">'+_fsKm(sp,c,'Tours de la montre'):' hidden>')+'</section>'
    +(H.length?'<section class="fs-sec" aria-labelledby="fs-coeur-h"><h3 class="ac-h2" id="fs-coeur-h">Le cœur</h3><div class="fs-grille">'
      +H.map(function(x){return '<div class="fs-st"><p class="ac-lb">'+x[0]+'</p><p class="ac-n">'+_acEsc(x[1])+(x[2]?'<span class="ac-u">'+x[2]+'</span>':'')+'</p></div>';}).join('')+'</div>'
      +'<div id="fs-zones" hidden></div>'+(der?'<p class="fs-note">'+der+'</p>':'')+'</section>':'')
    +'<section class="fs-sec" aria-labelledby="fs-prevu-h"><h3 class="ac-h2" id="fs-prevu-h">La séance prévue</h3>'
    +(se.objectif?'<p class="fs-para fs-gris">'+se.objectif+'</p>':'')+(st?'<ol class="fs-struct">'+st+'</ol>':'')
    +(PM.length?'<div class="ac-chiffres fs-pm">'+PM.map(function(x){return _acChiffre(x[0],x[1]);}).join('')+'</div>':'')
    +(cc?'<p class="fs-kick">Conseil : '+_acEsc(String(cc.titre||'').replace(/^./,function(x){return x.toLowerCase();}))+'</p><p class="fs-para fs-gris">'+cc.texte+'</p>':'')
    +(bv?'<details class="fs-revue"><summary>Bénéfices et vigilance'+_acIco('fleche',18)+'</summary>'+bv+'</details>':'')
    +(se.chaussure?'<p class="fs-note">Chaussure conseillée : '+_acEsc(se.chaussure)+'</p>':'')
    +(typeof RICH_THEORY!=='undefined'&&RICH_THEORY[seanceTag(se)]?'<button type="button" class="theo-btn theo-btn-rich" onclick="openTheory('+num+','+se.id+')">La théorie de cette séance <span class="theo-btn-arr" aria-hidden="true">›</span></button>':'')
    +(tts||'')
    +'<div class="fs-modif" id="modifier">'+logForm(num,se)+'</div></section>'
    +'</div>';
}
function ouvrirSeance(num,id){const se=(SEANCES_BY_WEEK[num]||[]).find(x=>x.id===id);if(!se)return;segActif=null;if(typeof ttsStop==='function')ttsStop();
  const ttsBarSeance=(typeof window!=='undefined'&&'speechSynthesis' in window)?`<div class="tts-bar tts-bar-seance" id="ttsBarSeance"><button class="tts-btn tts-play" onclick="ttsPlaySeance(${num},${se.id})"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>Écouter la séance</button><span class="tts-hint">lecture vocale de la fiche, de haut en bas</span></div>`:'';
  topbar.innerHTML=`<button class="btn-nav" onclick="ouvrirSemaine(${num})">‹ Retour semaine ${num}</button>${btnFermer}`;
  {const _r=se.realise||{};if(_r.statut==='fait'||_r.statut==='partiel'){contenu.innerHTML=ficheFaite(num,se,ttsBarSeance);_ficheEntree();ouvrir();
    try{if(typeof RS!=='undefined'&&RS.dispo(num+'-'+se.id))RS.ficheDetail(num+'-'+se.id);}catch(e){console.warn('fiche',e);}return;}}
  const metr=Object.entries(se.metriques).map(([k,v])=>`<div class="metrique"><div class="metrique-l">${k}</div><div class="metrique-v">${v}</div></div>`).join('');
  const struct=se.struct.map((b,i)=>{const c=(i===0||i===se.struct.length-1)?'#16a34a':se.accent;return `<div class="struct-ligne"><div class="struct-puce" style="background:${c}"></div><div class="struct-nom">${b.nom}</div><div class="struct-txt">${b.txt}</div></div>`;}).join('');
  const LEGMAP={vert:['#FCCDB0','Endurance / échauffement / retour au calme'],bleu:['#F4561D','Travail qualitatif / spécifique'],orange:['#D4D4D8','Récupération'],violet:['#6B6B74','Nutrition / rappel'],jaune:['#F9A070','Descente active'],rouge:['#7C2D12','Effort chrono']};
  const leg=(se.segments?[...new Set(se.segments.map(s=>s.couleur))].map(c=>LEGMAP[c]||['#A1A1AA',c]).map(x=>`<div class="legende-item"><div class="legende-puce" style="background:${x[0]}"></div>${x[1]}</div>`).join(''):se.legende.map(l=>`<div class="legende-item"><div class="legende-puce" style="background:${l.c}"></div>${l.l}</div>`).join(''));
  const coach=se.coach.map(c=>`<div class="coach-carte"><div class="coach-titre">${c.titre}</div><p class="coach-texte">${c.texte}</p></div>`).join('');
  const viz=se.segments?`<div class="sd-section">Visualisation chronologique</div><div class="viz-wrap"><div class="viz-entete"><span class="viz-label">Structure de la séance</span><span class="viz-hint">Clique un segment</span></div><div class="barre-scroll"><div class="barre-piste" id="piste"></div></div><div class="detail-panneau" id="dpan"><div class="detail-nom" id="dnom"></div><div class="detail-role" id="drole"></div><div class="detail-grille" id="dgr"></div></div></div>`:'';
  contenu.innerHTML=fichePrevue(num,se,leg,viz,ttsBarSeance);
  if(typeof RF!=='undefined')RF.monter(contenu);
  _ficheEntree();ouvrir();if(se.segments&&se.segments.length)initBarre(se);
}
function initBarre(se){const piste=document.getElementById('piste');if(!piste)return;if(!se.segments||!se.segments.length)return;const pan=document.getElementById('dpan'),dnom=document.getElementById('dnom'),drole=document.getElementById('drole'),dgr=document.getElementById('dgr');const total=se.segments[se.segments.length-1].fin;
  se.segments.forEach(seg=>{const e=document.createElement('div');e.className=`seg seg-${seg.couleur}`;e.style.width=`${(seg.duree/total)*100}%`;e.style.height=`${seg.hauteur}%`;e.title=seg.nom;
    e.addEventListener('click',()=>{if(segActif)segActif.classList.remove('actif');if(segActif===e){segActif=null;pan.classList.remove('visible');return;}segActif=e;e.classList.add('actif');dnom.textContent=seg.nom;drole.textContent=seg.role;dgr.innerHTML=`<div><div class="di-label">Durée</div><div class="di-val">${fmt(seg.duree)}</div></div><div><div class="di-label">Bloc</div><div class="di-val">${seg.bloc}</div></div><div><div class="di-label">Début</div><div class="di-val">${fmt(seg.debut)}</div></div><div><div class="di-label">Fin</div><div class="di-val">${fmt(seg.fin)}</div></div>`;pan.classList.add('visible');});
    piste.appendChild(e);});
}
/* Textes charges a la demande (revues, splits, slides des Rewinds) : data/textes.json, voir assemble.py.
   Les fonctions qui les affichent attendent le chargement (_avecTextes) ; un echec n'empeche pas d'ouvrir. */
let _textesOk=false;
function _fusionTextes(T){
  Object.entries(T.SEANCES||{}).forEach(([k,v])=>{const i=k.indexOf('-');const se=findSeance(k.slice(0,i),k.slice(i+1));
    if(!se||!se.realise)return;if(!se.realise.revue&&v.revue!=null)se.realise.revue=v.revue;if(!se.realise.splits&&v.splits)se.realise.splits=v.splits;});
  SEMAINES.forEach(s=>{const t=(T.SEMAINES||{})[s.num];if(t!=null&&!s.revue)s.revue=t;});
  REWINDS.forEach(r=>{const t=(T.REWINDS||{})[r.id];if(t&&!r.slides)r.slides=t;});
}
function textesPrets(){if(_textesOk||typeof loadTextes!=='function')return Promise.resolve();
  return loadTextes().then(T=>{_fusionTextes(T);_textesOk=true;}).catch(e=>console.warn('textes',e));}
function _avecTextes(fn){return function(...a){if(_textesOk)return fn.apply(this,a);textesPrets().then(()=>fn.apply(this,a));};}
ouvrirSeance=_avecTextes(ouvrirSeance);ouvrirSemaine=_avecTextes(ouvrirSemaine);rwOpen=_avecTextes(rwOpen);
/* ===== P3 · Système de mouvement (DESIGN.md « Mouvement ») =====
   Trois durées (120 ms pression, 240 ms changement d'état, 360 ms changement d'écran), décélération
   exponentielle, aucun rebond. Tout est coupé sous « réduire les animations » (_reduceMotion) et chaque
   effet a un repli : sans l'API du navigateur, l'app se comporte comme avant.
   L'état est en `var` : showTab ou fermer peuvent être appelés avant que ce bloc soit évalué. */
var _vtCur=null,_vtOrigine=null,_bb=null,_traceIO=null,_comptes=null;
function _ongletActif(){return ['accueil','plan','cockpit','palmares'].find(function(id){var v=document.getElementById('vue-'+id);return v&&v.style.display!=='none';})||'accueil';}
/* Pendant une transition de vue, le navigateur envoie les touchers a <html> : on rend son effet a un toucher
   sur la barre d'onglets, et tout autre toucher termine la transition pour que le suivant passe. */
document.addEventListener('click',function(e){if(!_vtCur||e.target!==document.documentElement)return;
  var b=[].find.call(document.querySelectorAll('#botbar .bi'),function(x){var r=x.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;});
  if(b)b.click();else try{_vtCur.skipTransition();}catch(_){}},true);
function _vtOk(){return typeof document.startViewTransition==='function'&&!_reduceMotion();}
/* Transition de vue. prep : poser les noms (état de départ) ; maj : changer le DOM (état d'arrivée) ;
   fin : retirer les noms. Une transition en cours est terminée avant d'en lancer une autre. */
function _vt(sens,prep,maj,fin){
  var root=document.documentElement;
  function nettoie(){try{if(fin)fin();}catch(e){}}
  if(!_vtOk()){maj();nettoie();return;}
  function lance(){
    try{if(prep)prep();}catch(e){}
    root.dataset.vt=sens;
    var t;
    try{t=document.startViewTransition(maj);}catch(e){delete root.dataset.vt;maj();nettoie();return;}
    _vtCur=t;
    t.ready.catch(function(){});
    t.updateCallbackDone.catch(function(e){console.warn('transition de vue',e);});
    t.finished.catch(function(){}).then(function(){if(_vtCur===t){_vtCur=null;delete root.dataset.vt;}nettoie();});
  }
  var prev=_vtCur;
  if(prev){try{prev.skipTransition();}catch(e){}prev.finished.catch(function(){}).then(lance);}
  else lance();
}
/* Onglets (barre du bas) : fondu + 8 px dans le sens de la barre ; la barre et l'en-tête restent immobiles. */
function goTab(t){
  var avant=_ongletActif(),ordre=['accueil','plan','cockpit','palmares'];
  if(t===avant){showTab(t);return;}
  _vt(ordre.indexOf(t)>ordre.indexOf(avant)?'fwd':'back',null,function(){showTab(t);},null);
}
/* Carte de séance ou de semaine : elle s'agrandit jusqu'à devenir sa fiche, et s'y referme au retour. */
function ouvrirCarte(el,num,id,semaine){
  function ouvre(){if(semaine)ouvrirSemaine(num);else ouvrirSeance(num,id);}
  if(!_vtOk()||!el){ouvre();return;}
  textesPrets().then(function(){
    if(!el.isConnected||!_textesOk){ouvre();return;}
    var dejaOuverte=overlay.classList.contains('ouverte');
    _vtOrigine=dejaOuverte?_vtOrigine:el;
    _vt('fiche',
      function(){el.style.viewTransitionName='fiche';if(!dejaOuverte)overlay.classList.add('vt-sans');},
      function(){el.style.viewTransitionName='';ouvre();boite.style.viewTransitionName='fiche';},
      function(){boite.style.viewTransitionName='';overlay.classList.remove('vt-sans');});
  });
}
/* Fermeture demandée par l'utilisateur (bouton, fond, Échap). fermer() reste synchrone pour le code. */
function fermerAnime(){
  var o=_vtOrigine;_vtOrigine=null;
  if(!o||!o.isConnected||!_vtOk()||!overlay.classList.contains('ouverte')){fermer();return;}
  _vt('fiche',
    function(){boite.style.viewTransitionName='fiche';overlay.classList.add('vt-sans');},
    function(){fermer();boite.style.viewTransitionName='';o.style.viewTransitionName='fiche';},
    function(){o.style.viewTransitionName='';overlay.classList.remove('vt-sans');});
}
/* Barre d'onglets : se rétracte quand on descend, revient quand on remonte, en haut et en bas de page,
   et dès qu'elle reçoit le focus. Les défilements commandés par l'app (onglet, semaine, fiche) ne la cachent pas. */
function _bbShow(){if(_bb&&_bb.cache){_bb.cache=false;_bb.el.classList.remove('bb-cache');document.documentElement.classList.remove('bb-off');}}
function _bbHide(){if(_bb&&!_bb.cache){_bb.cache=true;_bb.el.classList.add('bb-cache');document.documentElement.classList.add('bb-off');}}
function _bbHold(ms){if(!_bb)return;_bb.hold=performance.now()+(ms||600);_bb.acc=0;_bbShow();}
function _bbTick(){
  if(!_bb)return;
  var y=Math.max(0,window.scrollY||0),dy=y-_bb.y;_bb.y=y;
  if(document.body.style.position==='fixed')return;
  if(_reduceMotion()||performance.now()<_bb.hold){_bb.acc=0;_bbShow();return;}
  if(y<64||window.innerHeight+y>=document.documentElement.scrollHeight-32){_bb.acc=0;_bbShow();return;}
  if(dy>0){_bb.acc=_bb.acc>0?_bb.acc+dy:dy;if(_bb.acc>32)_bbHide();}
  else if(dy<0){_bb.acc=_bb.acc<0?_bb.acc+dy:dy;if(_bb.acc<-24)_bbShow();}
}
function _bbInit(){
  var el=document.getElementById('botbar');if(!el||_bb)return;
  _bb={el:el,y:window.scrollY||0,acc:0,hold:0,cache:false};
  var tic=false;
  window.addEventListener('scroll',function(){if(tic)return;tic=true;requestAnimationFrame(function(){tic=false;_bbTick();});},{passive:true});
  el.addEventListener('focusin',_bbShow);
  _bbPill(false);
  window.addEventListener('resize',function(){_bbPill(false);});
  try{document.fonts.ready.then(function(){_bbPill(false);});}catch(e){}
  try{window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',_bbShow);}catch(e){}
}
/* Barre d'onglets (build 286) : une pastille lavis orange se place sous l'icône de l'onglet actif et glisse
   d'un onglet à l'autre (transition CSS ; pendant une transition de vue, c'est la transition de vue qui la
   déplace, sous le nom bb-pill). anime=false : posée sans mouvement (démarrage, rotation, polices). */
function _bbPill(anime){
  var nav=document.getElementById('botbar'),p=nav&&nav.querySelector('.bb-pill'),b=nav&&nav.querySelector('.bi.actif'),s=b&&b.querySelector('svg');
  if(!p||!s)return;
  var nr=nav.getBoundingClientRect(),sr=s.getBoundingClientRect();
  if(!sr.width)return;
  var x=sr.left-nr.left+sr.width/2-p.offsetWidth/2,y=sr.top-nr.top+sr.height/2-p.offsetHeight/2;
  if(!anime)p.classList.add('bb-pill-fixe');
  p.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
  if(!anime){void p.offsetWidth;p.classList.remove('bb-pill-fixe');}
  p.classList.add('on');
}
/* Icône au trait qui se dessine (onglet choisi, coche « Faite » de la fiche). Rien sous réduire les animations. */
function _dessineSvg(svg,delai){
  if(!svg||_reduceMotion()||!svg.animate)return;
  svg.querySelectorAll('path,circle,line,polyline,rect').forEach(function(p){
    try{var L=p.getTotalLength();if(!(L>0))return;
      p.animate([{strokeDasharray:L+' '+L,strokeDashoffset:L},{strokeDasharray:L+' '+L,strokeDashoffset:0}],{duration:520,delay:delai||0,easing:'cubic-bezier(.25,1,.5,1)',fill:'backwards'});}catch(e){}
  });
}
/* Ouverture d'une séance (build 286) : pendant que la carte s'agrandit, les sections de la fiche arrivent en
   cascade, la coche « Faite » se dessine et les chiffres purs (distance, FC, dénivelé) comptent jusqu'à leur
   valeur (une fois par fiche et par session). CSS sous prefers-reduced-motion: no-preference. */
function _ficheEntree(){
  var fs=contenu&&contenu.querySelector('.fs');if(!fs)return;
  [].forEach.call(fs.children,function(e,i){e.style.setProperty('--i',Math.min(i,5));});
  fs.classList.add('fs-entree');
  setTimeout(function(){fs.classList.remove('fs-entree');},1300);
  if(_reduceMotion())return;
  var cle=fs.dataset.cle||'';
  fs.querySelectorAll('.fs-chif .cnt').forEach(function(el,i){_compte(el,'fs-'+cle+'-'+i);});
  _dessineSvg(fs.querySelector('.fs-tete .ac-puce.ok svg'),300);
}
/* Graphes du Cockpit : la courbe se trace de gauche à droite et les barres montent quand le graphe
   entre à l'écran, une seule fois par graphe. Sans IntersectionObserver ou sous réduire les animations :
   graphe affiché tel quel, jamais masqué. */
function _trace(svg){
  if(!svg||svg.dataset.trace==='fait'||_reduceMotion()||!('IntersectionObserver' in window))return;
  if(!_traceIO)_traceIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){_traceIO.unobserve(e.target);_traceGo(e.target);}});},{threshold:.35});
  svg.classList.add('tr-wait');
  _traceIO.observe(svg);
}
function _traceGo(svg){
  svg.dataset.trace='fait';
  svg.querySelectorAll('.tr-l').forEach(function(p){try{p.style.setProperty('--len',Math.ceil(p.getTotalLength())+2);}catch(e){}});
  svg.classList.add('tr-go');
  setTimeout(function(){svg.classList.remove('tr-wait','tr-go');},900);
}
/* Chiffres clés (forme, ACWR, J-N) : ils comptent jusqu'à leur valeur à leur première apparition, une fois
   par session. Le texte final est toujours celui écrit par l'app ; si l'app le change entre-temps, on s'arrête. */
function _compte(el,cle,delai){
  if(!el)return;
  if(!_comptes)_comptes=new Set();
  if(_comptes.has(cle))return;
  _comptes.add(cle);
  if(_reduceMotion()||!('IntersectionObserver' in window))return;
  var fin=el.textContent,m=fin.match(/\d+(?:[.,]\d+)?/);if(!m)return;
  var dec=(m[0].split(/[.,]/)[1]||'').length,sep=m[0].indexOf(',')>=0?',':'.',cible=parseFloat(m[0].replace(',','.'));
  if(!isFinite(cible)||cible===0)return;
  function ecrit(v){return fin.replace(m[0],v.toFixed(dec).replace('.',sep));}
  var io=new IntersectionObserver(function(es){
    if(!es.some(function(e){return e.isIntersecting;}))return;
    io.disconnect();
    if(el.textContent!==fin)return;
    var t0=performance.now(),D=700,dernier=ecrit(0);
    el.textContent=dernier;el.classList.add('cnt-on');el.dataset.fin=fin;
    function pas(now){
      if(!el.isConnected||el.textContent!==dernier){el.classList.remove('cnt-on');delete el.dataset.fin;return;}
      var k=Math.max(0,Math.min(1,(now-t0)/D));
      dernier=k>=1?fin:ecrit(cible*(1-Math.pow(2,-10*k)));
      el.textContent=dernier;
      if(k<1)requestAnimationFrame(pas);else{el.classList.remove('cnt-on');delete el.dataset.fin;}
    }
    requestAnimationFrame(pas);
  },{threshold:.5});
  /* à l'ouverture de l'app, on attend que l'écran de démarrage s'efface (puis le délai de la carte) */
  _apresDemarrage(function(){setTimeout(function(){if(el.isConnected)io.observe(el);},delai||0);});
}
_bbInit();hydrateLogs();hydrateOverrides();try{_ckRebuild();}catch(e){console.warn('_ckRebuild',e);}initQuickLog();initCreneaux();initSessionMenu();initInstall();initFormeHelp();initCkHelp();renderHeader();renderPlan();rwAuto();setTimeout(checkAutoSync,800);setTimeout(function(){if(typeof RF!=='undefined')RF.prechauffer();},6000);
/* Nouvelle version : l'app installee sur iPhone reste en memoire des jours. Au retour au premier
   plan (et 4 s apres le demarrage), on compare le build en cours a data/meta.json (jamais mis en cache). */
/* Clavier et lecteurs d'ecran : les div/span cliquables (onclick) qui ne sont pas des controles natifs
   recoivent tabindex=0 (+ role=button quand ils ne contiennent aucun autre controle) et repondent a
   Entree / Espace. Les fonds d'overlay (fermeture au clic sur le fond) sont ignores. */
(function(){
  var NATIVE=/^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/,INNER='a[href],button,input,select,textarea,[role=button]';
  function fix(root){
    if(!root||root.nodeType!==1)return;
    var list=[].slice.call(root.querySelectorAll('[onclick]'));
    if(root.hasAttribute('onclick'))list.unshift(root);
    list.forEach(function(e){
      if(NATIVE.test(e.tagName))return;
      if((e.getAttribute('onclick')||'').indexOf('event.target===this')>=0)return;
      if(!e.hasAttribute('tabindex'))e.setAttribute('tabindex','0');
      if(!e.getAttribute('role')&&!e.querySelector(INNER))e.setAttribute('role','button');
    });
  }
  var pending=false,queue=[];
  new MutationObserver(function(ms){
    ms.forEach(function(m){m.addedNodes.forEach(function(n){queue.push(n);});});
    if(!pending){pending=true;requestAnimationFrame(function(){pending=false;var q=queue;queue=[];q.forEach(fix);});}
  }).observe(document.body,{childList:true,subtree:true});
  fix(document.body);
  document.addEventListener('keydown',function(e){
    var t=e.target;
    if((e.key==='Enter'||e.key===' ')&&t&&t.hasAttribute&&t.hasAttribute('onclick')&&!NATIVE.test(t.tagName)&&t.hasAttribute('tabindex')){
      e.preventDefault();t.click();
    }
  });
})();
var _RUN_BUILD=(typeof CHANGELOG!=='undefined'&&CHANGELOG[0])?CHANGELOG[0].build:0,_updLast=0;
function _showUpdateBanner(){
  if(document.getElementById('upd-banner'))return;
  document.body.insertAdjacentHTML('beforeend','<div id="upd-banner" class="upd-banner" role="status"><span>Nouvelle version prête</span><button type="button" onclick="location.reload()">Actualiser</button></div>');
}
async function _checkNewVersion(force){
  if(!force&&Date.now()-_updLast<60000)return;
  _updLast=Date.now();
  if(document.getElementById('upd-banner'))return;
  try{
    const r=await fetch('data/meta.json?t='+Date.now(),{cache:'no-store'});
    if(!r.ok)return;
    const m=await r.json();
    const b=m&&m.CHANGELOG&&m.CHANGELOG[0]&&m.CHANGELOG[0].build;
    if(b&&b>_RUN_BUILD)_showUpdateBanner();
  }catch(e){}
}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')_checkNewVersion();});
setTimeout(_checkNewVersion,4000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});



/* ── Activation des etats :active au toucher (iOS / WebKit) ──────────
   Sur iOS, la pseudo-classe CSS :active ne se declenche PAS lors d'un
   appui tactile tant qu'aucun ecouteur touchstart n'existe sur le
   document. C'est un comportement WebKit historique. Sans cette ligne,
   toute la couche de materialite ajoutee au build 193 restait invisible
   sur telephone alors qu'elle fonctionnait au clic en navigateur.
   L'ecouteur est volontairement vide et passif : il n'intercepte rien,
   ne modifie aucun comportement, il ne fait qu'ouvrir le droit a :active. */
if(typeof document!=='undefined'){
  document.addEventListener('touchstart',function(){},{passive:true});
}
/* ===== P4 · Rewind de séance (maquette validée le 28/10/2026 : https://claude.ai/artifact/DeGZusg6KHNaEurD6gF9w8) =====
   Plein écran, 9 images calculées sur data/rewind-<sem>-<n>.json (flux Strava ~150 points, tracé, tours, trophées,
   éléments du coach tirés de la revue par assemble.py) et sur les séances loguées : rien n'est saisi à la main.
   « Où j'en suis » : 5 courbes à verdict calculé. Mouvement : DESIGN.md (120/240/360 ms, décélération, aucun rebond) ;
   les tracés durent des multiples de 360 ms ; tout est coupé sous « réduire les animations » (_reduceMotion).
   Points d'entrée : rsOuvrir(cle,image), rsBouton(num,id) (fiche), ouJenSuis() ; annonce sur l'Accueil une fois. */
var RS=(function(){
'use strict';
const AUTO=true; /* défilement automatique ; false = toucher seulement, comme les Rewinds de semaine */
const DUREES=[4500,5000,5500,4500,4500,5000,4000,0,0]; /* 0 : l'analyse du coach attend « Continuer » */
const D_PRESS=120,D_ETAT=240,D_ECRAN=360,EASE='cubic-bezier(.25,1,.5,1)',NS='http://www.w3.org/2000/svg';
const RM=()=>_reduceMotion();
const TOL=5,PART_OK=.8;
let verrous=0,sauve=null;
function verrouille(){if(verrous++===0){sauve=[document.documentElement.style.overflow,document.body.style.overflow];document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';}}
function deverrouille(){if(verrous>0&&--verrous===0&&sauve){document.documentElement.style.overflow=sauve[0];document.body.style.overflow=sauve[1];sauve=null;}}

/* ---------- utilitaires ---------- */
function pose(e,a){if(!a)return;for(const[k,v] of Object.entries(a)){if(v==null||v===false)continue;
  if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v);}}
function ajoute(e,k){k.flat(Infinity).forEach(c=>{if(c==null||c===false)return;e.append(c.nodeType?c:String(c));});return e;}
const h=(t,a,...k)=>ajoute((e=>(pose(e,a),e))(document.createElement(t)),k);
const sv=(t,a,...k)=>ajoute((e=>(pose(e,a),e))(document.createElementNS(NS,t)),k);
const ico=(d,w=16)=>{const s=sv('svg',{width:w,height:w,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':2.6,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'});s.innerHTML=d;return s;};
const I_3D='<path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',I_OK='<path d="m5 12.5 4.5 4.5L19 7.5"/>',I_X='<path d="M7 7l10 10M17 7 7 17"/>',I_FL='<path d="M5 12h14M13 6l6 6-6 6"/>',I_ATT='<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17v.5"/>',I_RW='<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>';
const pad=n=>String(n).padStart(2,'0');
const fA=s=>{s=Math.round(s);return Math.floor(s/60)+':'+pad(s%60);};
const fN=(x,d=0)=>Number(x).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
const fT=s=>{s=Math.round(s);const H=Math.floor(s/3600),M=Math.floor(s%3600/60),S=s%60;return H?`${H}:${pad(M)}:${pad(S)}`:`${M}:${pad(S)}`;};
const sec=m=>{const p=String(m||'').match(/(\d+):(\d\d)/);return p?(+p[1])*60+(+p[2]):null;};
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const jd=iso=>new Date(String(iso).slice(0,10)+'T12:00:00');
const leJour=iso=>{const d=jd(iso);return `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`;};
const leJourCourt=iso=>{const d=jd(iso),m=MOIS[d.getMonth()];return `${JOURS[d.getDay()].slice(0,3)}. ${d.getDate()} ${m.length>4?m.slice(0,3)+'.':m}`;};
const court=iso=>{const d=jd(iso);return `${d.getDate()}/${d.getMonth()+1}`;};
const isoLocal=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const moy=a=>a.reduce((s,x)=>s+x,0)/a.length;
const texte=x=>String(x||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const METEO={Clear:'ciel dégagé',Cloudy:'nuageux',Wind:'venteux',Rain:'pluie',PartlyCloudy:'éclaircies',Fog:'brouillard',Snow:'neige'};
let uid=0;const nid=p=>`${p}${++uid}`;
/* rampe d'allure (lot 5) : une seule teinte (orange), du plus lent (clair) au plus rapide (foncé) */
const RAMPE=['#FCCDB0','#F9A070','#F4561D','#C2410C','#7C2D12'].map(x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)));
function teinte(t){t=Math.max(0,Math.min(1,t));const x=t*(RAMPE.length-1),i=Math.min(RAMPE.length-2,Math.floor(x)),f=x-i;
  return 'rgb('+RAMPE[i].map((v,j)=>Math.round(v+(RAMPE[i+1][j]-v)*f)).join(',')+')';}

/* ---------- animations (neutralisées sous « réduire les animations ») ---------- */
function apparait(els,base=0,pas=D_PRESS){if(RM())return;els.filter(Boolean).forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:D_ETAT,delay:base+i*pas,easing:EASE,fill:'backwards'}));}
function compte(el,val,fmt,dur=3*D_ECRAN,delay=0){el.textContent=fmt(val);if(RM())return;
  const t0=performance.now()+delay,e=t=>t>=1?1:1-Math.pow(2,-10*t);
  const pas=now=>{if(!el.isConnected)return;const t=Math.max(0,(now-t0)/dur);el.textContent=t>=1?fmt(val):fmt(val*e(t));if(t<1)requestAnimationFrame(pas);};
  el.textContent=fmt(0);requestAnimationFrame(pas);}
function dessine(p,dur=6*D_ECRAN,delay=0){if(RM())return;p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:dur,delay,easing:EASE,fill:'backwards'});}
function devoile(r,dur=6*D_ECRAN,delay=0){if(RM())return;r.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:dur,delay,easing:EASE,fill:'backwards'});}
function monte(els,base=0){if(RM())return;els.forEach((e,i)=>e.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:D_ECRAN,delay:base+i*D_PRESS,easing:EASE,fill:'backwards'}));}

/* ---------- données de l'app ---------- */
const ZB=()=>(window.ZONES_FC||[]).map((z,i,arr)=>{const r=String(z.bpm).match(/(\d+)\s*-\s*(\d+)/),lt=String(z.bpm).match(/<\s*(\d+)/);
  return {z:z.z,nom:z.nom,lo:r?+r[1]:0,hi:i===arr.length-1?Infinity:(r?+r[2]:(lt?+lt[1]:0))};});
const facile=x=>x.facile; /* définition unique : _facileRoute */
const comparable=x=>!!(x.t&&x.km&&x.fc)&&facile(x)&&!x.trail&&x.t/x.km>=300&&x.t/x.km<=420&&x.t>=1800&&!(x.temp!=null&&x.temp>=24)&&!(x.dplus!=null&&x.dplus/x.km>15);
const p145=x=>60000/((x.km*1000/(x.t/60))/x.fc*145);
function tempsS(t){t=String(t||'').split('(')[0].trim();let m=t.match(/^(\d+)h(\d\d)(?::(\d\d))?$/);
  if(m)return (+m[1])*3600+(+m[2])*60+(+(m[3]||0));m=t.match(/^(?:(\d+):)?(\d+):(\d\d)$/);return m?(+(m[1]||0))*3600+(+m[2])*60+(+m[3]):null;}
/* cible d'allure : celle appliquée au log (séance remplacée), sinon la plage du plan « a-b/km » (rien d'autre n'est lisible) */
function cibleDe(s){const r=s.realise||{};if(r.cible)return r.cible;
  const m=String((s.metriques||{}).Allure||'').trim().match(/^(\d:\d\d)\s*[-–]\s*(\d:\d\d)\s*\/km$/);if(!m)return null;
  const a=sec(m[1]),b=sec(m[2]),c={rapide:Math.min(a,b),lent:Math.max(a,b),texte:m[0],source:'Allure prévue au plan'};
  const f=String((s.metriques||{}).FC||'').trim().match(/^(\d{3})\s*[-–]\s*(\d{3})$/);if(f){c.fc_min=+f[1];c.fc_max=+f[2];}return c;}
function histo(){const out=[];Object.entries(window.SEANCES_BY_WEEK||{}).forEach(([w,arr])=>arr.forEach(s=>{const r=s.realise||{};
  if((r.statut!=='fait'&&r.statut!=='partiel')||!r.km)return;const titre=s.titre||'';
  out.push({cle:`${w}-${s.id}`,sem:+w,date:s.date||'',type:s.type||'',titre,km:r.km,t:tempsS(r.temps),fc:r.fc_moy||null,facile:_facileRoute(s),temp:r.temp!=null?r.temp:null,
    dplus:r.elevation_gain!=null?r.elevation_gain:null,trail:/trail/i.test((s.type||'')+' '+titre),cible:cibleDe(s),
    splits:(r.splits||[]).filter(x=>/^\d:\d\d$/.test(x.allure||'')).map(x=>[sec(x.allure),x.fc]),decouplage:r.decouplage||null});}));
  return out.sort((a,b)=>(a.date+'|'+pad(a.sem)+'-'+pad(+a.cle.split('-')[1])).localeCompare(b.date+'|'+pad(b.sem)+'-'+pad(+b.cle.split('-')[1])));}
function evalSeance(x){if(!x.cible||x.cible.rapide==null||x.splits.length<3)return null;const c=x.cible,lo=c.rapide-TOL,hi=c.lent!=null?c.lent+TOL:Infinity;
  const inn=x.splits.filter(([p])=>p>=lo&&p<=hi).length;return {inn,tot:x.splits.length,ok:inn/x.splits.length>=PART_OK};}
function trouve(cle){const i=cle.indexOf('-');return ((window.SEANCES_BY_WEEK||{})[cle.slice(0,i)]||[]).find(x=>String(x.id)===cle.slice(i+1));}
function prochaine(date){let best=null;Object.entries(window.SEANCES_BY_WEEK||{}).forEach(([w,arr])=>arr.forEach(s=>{
  if((s.date||'')>date&&!/repos/i.test(s.type||'')&&(!best||s.date<best.date||(s.date===best.date&&+w<best.w)))best={w:+w,date:s.date,s};}));
  if(!best)return null;const m=best.s.metriques||{};return {titre:best.s.titre,date:best.date,allure:m.Allure,fc:m.FC,distance:m.Distance};}
function seanceDe(cle,rw){const s=trouve(cle),r=s.realise||{},m=s.metriques||{};
  const dm=String(m.Distance||'').match(/~\s*(\d+(?:[.,]\d+)?)\s*km/);
  const ch=s.chaussure_realise||s.chaussure||'',g=(window.GEAR||[]).find(x=>`${x.marque} ${x.modele}`===ch);
  return {cle,sem:+cle.split('-')[0],titre:s.titre||'',type:s.type||'',objectif:texte(s.objectif),metriques:m,cible:cibleDe(s),
    distance_prevue:dm?{km:parseFloat(dm[1].replace(',','.')),texte:m.Distance}:null,chaussure:ch,chaussure_km:g?g.km:null,
    realise:r,debut:rw.debut,lieu:rw.lieu,meteo:rw.meteo||{},resume:rw.resume,flux:rw.flux,trace:rw.trace,ancrage:rw.ancrage,trace_d:rw.trace_d,masque:rw.masque,carto3d:rw.carto3d||null,tours:rw.tours||[],prs:rw.prs||[],
    coach:rw.coach||{},revue_html:r.revue||'',splits_depot:(r.splits||[]).filter(x=>/^\d:\d\d$/.test(x.allure||'')).map(x=>[x.km,sec(x.allure),x.fc]),
    prochaine:prochaine(s.date||rw.debut.slice(0,10))};}
const titreSeance=se=>se.titre.replace(/\s*\((non planifie|non planifié)\)\s*/i,'').trim();

function analyse(se){
  const f=se.flux,n=f.t.length,dt=new Array(n).fill(0),pause=new Array(n).fill(false),sansFC=!(f.fc&&f.fc.length);let mov=0;
  for(let i=1;i<n;i++){dt[i]=f.t[i]-f.t[i-1];const dd=f.d[i]-f.d[i-1];pause[i]=dt[i]>20&&dd/dt[i]<.6;if(!pause[i])mov+=dt[i];}
  const kal=mov?se.resume.moving_time/mov:1,M=[0];for(let i=1;i<n;i++)M.push(M[i-1]+(pause[i]?0:dt[i]*kal));
  const vl=f.v.map((x,i)=>(f.v[Math.max(0,i-1)]+x+f.v[Math.min(n-1,i+1)])/3),pl=vl.map(x=>x>.5?1000/x:null);
  const ps=pl.filter(x=>x!=null).sort((a,b)=>a-b),q=p=>ps[Math.round(p*(ps.length-1))],dom={rapide:q(.05),lent:q(.95)};
  const couleurDe=p=>p==null?teinte(0):teinte((dom.lent-p)/((dom.lent-dom.rapide)||1));
  const idxD=dist=>{let lo=0,hi=n-1;while(hi-lo>1){const m=(lo+hi)>>1;if(f.d[m]<dist)lo=m;else hi=m;}return lo;};
  const Mde=dist=>{const i=idxD(dist),j=Math.min(n-1,i+1),sp=f.d[j]-f.d[i],fr=sp>0?Math.max(0,Math.min(1,(dist-f.d[i])/sp)):0;return M[i]+fr*(M[j]-M[i]);};
  let splits,src;
  if(se.splits_depot.length){splits=se.splits_depot.map(([k,p,fc])=>({n:k,lab:String(k),p,fc,dist:1}));src='tours';}
  else{splits=[];const tot=f.d[n-1];let k=1,prev=0;
    while(prev<tot-50){const fin=Math.min(k*1000,tot),dist=(fin-prev)/1000,tm=Mde(fin)-Mde(prev);let sw=0,sh=0;
      for(let i=1;i<n;i++){if(pause[i])continue;const mid=(f.d[i]+f.d[i-1])/2;if(mid>prev&&mid<=fin&&!sansFC){sw+=dt[i];sh+=dt[i]*(f.fc[i]+f.fc[i-1])/2;}}
      splits.push({n:k,lab:fin<k*1000?fN(dist,2):String(k),p:tm/dist,fc:sw?Math.round(sh/sw):null,dist});prev=fin;k++;}
    src='flux';}
  const zb=ZB(),zones=zb.map(z=>({z:z.z,nom:z.nom,t:0}));let tz=0;
  for(let i=1;i<n;i++){if(pause[i]||sansFC)continue;const v=(f.fc[i]+f.fc[i-1])/2,zi=zb.findIndex(z=>v>=z.lo&&v<z.hi);if(zi>=0){zones[zi].t+=dt[i];tz+=dt[i];}}
  zones.forEach(z=>z.part=tz?z.t/tz:0);
  const c=se.cible;let cf=null;
  if(c){let ta=0,tin=0,tv=0,tf=0,tfin=0;
    for(let i=1;i<n;i++){if(pause[i])continue;const fc=sansFC?0:(f.fc[i]+f.fc[i-1])/2;
      if(c.fc_max!=null&&!sansFC){tf+=dt[i];if(fc<=c.fc_max&&(c.fc_min==null||fc>=c.fc_min))tfin+=dt[i];}
      if(c.rapide==null||vl[i]<1)continue;const p=1000/vl[i];ta+=dt[i];
      if(p>=c.rapide-TOL&&(c.lent==null||p<=c.lent+TOL))tin+=dt[i];else if(p<c.rapide-TOL)tv+=dt[i];}
    cf={part:ta?tin/ta:0,vite:ta?tv/ta:0,fc:tf?tfin/tf:null};}
  const full=splits.filter(s=>s.dist>=.95);
  return {pl,dom,couleurDe,idxD,splits,src,zones,cf,rapide:full.reduce((a,b)=>b.p<a.p?b:a,full[0]),lent:full.reduce((a,b)=>b.p>a.p?b:a,full[0])};
}
function prevu(se){
  const r=se.realise,c=se.cible,dp=se.distance_prevue,rows=[],pr=sec(r.allure);
  const dOk=dp&&Math.abs(r.km-dp.km)<=dp.km*.1;
  rows.push({nom:'Distance',prevu:dp?dp.texte:'—',reel:fN(r.km,2)+' km',etat:dp?(dOk?'ok':'ko'):null,ecart:dp?(dOk?'dans la marge de 10 %':(r.km>dp.km?'+':'−')+fN(Math.abs(r.km-dp.km),1)+' km'):null});
  if(c&&c.rapide!=null&&pr!=null){const ok=pr>=c.rapide-TOL&&(c.lent==null||pr<=c.lent+TOL);
    rows.push({nom:'Allure',prevu:c.lent!=null?`${fA(c.rapide)}–${fA(c.lent)}`:`${fA(c.rapide)}/km ou plus lent`,reel:fA(pr)+'/km',etat:ok?'ok':'ko',
      ecart:ok?'à 5 s près':(pr<c.rapide-TOL?`${c.rapide-pr} s/km trop vite`:`${pr-c.lent} s/km trop lent`)});}
  else rows.push({nom:'Allure',prevu:'—',reel:pr!=null?fA(pr)+'/km':'—',etat:null,ecart:null});
  if(c&&c.fc_max!=null&&r.fc_moy){const fc=r.fc_moy,ok=fc<=c.fc_max&&(c.fc_min==null||fc>=c.fc_min);
    rows.push({nom:'FC',prevu:c.fc_min!=null?`${c.fc_min}–${c.fc_max}`:`≤ ${c.fc_max}`,reel:`${fc} moy`,etat:ok?'ok':'ko',ecart:ok?null:(fc>c.fc_max?`+${fc-c.fc_max} bpm`:`−${c.fc_min-fc} bpm`)});}
  else rows.push({nom:'FC',prevu:'—',reel:r.fc_moy?`${r.fc_moy} moy`:'—',etat:null,ecart:null});
  return rows;
}
function serie(cle,H){const k=H.findIndex(x=>x.cle===cle),ev=H.slice(0,k+1).map(x=>({x,e:evalSeance(x)})).filter(o=>o.e);
  let s=0;for(let i=ev.length-1;i>=0;i--){if(ev[i].e.ok)s++;else break;}
  let best=0,cur=0;ev.forEach(o=>{cur=o.e.ok?cur+1:0;best=Math.max(best,cur);});
  return {serie:s,best,derniers:ev.slice(-8),derniereOk:[...ev].reverse().find(o=>o.e.ok)};}

/* ---------- les 9 images ---------- */
let H=[],SE=null,AN=null,LECT=null;
function img1(se,a){
  const r=se.realise,m=se.meteo,km=h('span',null);
  const big=h('div',{class:'rs-big'},km,h('small',null,'km'));
  const tu=(lab,val,unite,sous)=>h('div',{class:'rs-tuile'},h('span',null,lab),h('b',null,val,unite?h('small',null,unite):null),sous?h('em',null,sous):null);
  const t=h('div',{class:'rs-tuiles'},tu('Temps',r.temps,null,'en déplacement'),tu('Allure',fA(sec(r.allure)),'/km'),
    tu('FC moyenne',String(r.fc_moy),'bpm',`max ${r.fc_max}`),tu('Dénivelé','+'+(r.elevation_gain!=null?r.elevation_gain:se.resume.elevation_gain),'m'),
    tu('Température',m.temperature!=null?fN(m.temperature,0):'—',m.temperature!=null?'°C':null,METEO[m.condition]||null),
    tu('Chaussure',se.chaussure.replace(/^(HOKA|ASICS|Brooks)\s+/,'')||'—',null,se.chaussure_km!=null?`${fN(se.chaussure_km)} km au compteur aujourd'hui`:null));
  const go=h('button',{class:'rs-raccourci',type:'button',onclick:e=>{e.stopPropagation();LECT.va(IMG.indexOf(img8));}},'Aller à l\'analyse du coach',ico(I_FL,16));
  const t0=titreSeance(se),mt=t0.match(/^(.*?)\s*\(([^)]+)\)\s*$/),note=mt?h('p',{class:'rs-note-t'},mt[2].charAt(0).toUpperCase()+mt[2].slice(1)):null;
  const kick=h('p',{class:'rs-kick'},'La séance en chiffres'),ti=h('h2',{class:'rs-titre'},mt?mt[1]:t0);
  return {el:h('div',null,kick,ti,note,big,t,go),titre:'La séance en chiffres',joue(){compte(km,r.km,v=>fN(v,2));apparait([kick,ti,note,big,...t.children,go]);}};
}
/* Fond de carte du tracé (build 284) : tuiles OpenStreetMap (tile.openstreetmap.org, 256 px) posées sous le tracé en Web Mercator
   exact (l'ancrage EPSG:3857 est dans le fichier du Rewind) ; le tracé coloré reste par-dessus. Le zoom est choisi un cran
   au-dessus de la taille d'affichage pour rester net sur écran Retina, et le fond est passé en gris clair par CSS (.rs-fond).
   Politique d'usage des tuiles OSM (operations.osmfoundation.org/policies/tiles) : seulement les tuiles de la vue, demandées
   quand l'image s'affiche (charge() depuis joue(), jamais au précalcul des 9 images), l'en-tête Referer du navigateur n'est
   jamais retiré, attribution « © OpenStreetMap contributors » en lien vers openstreetmap.org/copyright, aucun préchargement
   ni usage hors ligne.
   Réseau seulement : hors connexion, ou si une tuile échoue, le tracé reste seul, sans case vide, et l'attribution n'apparaît
   qu'une fois une tuile affichée. Les tuiles sont d'un autre domaine : le service worker ne les prend pas et le pré-cache
   n'en contient aucune. */
const CARTE_C=40075016.68557849;
function fondCarte(se,G){
  const fond=h('div',{class:'rs-fond','aria-hidden':'true'}),att=h('span',{class:'rs-attrib'},h('a',{href:'https://www.openstreetmap.org/copyright',target:'_blank',rel:'noopener'},'© OpenStreetMap contributors')),A=se.ancrage;
  let fait=false;
  const charge=()=>{
    if(fait||!A||navigator.onLine===false)return;fait=true;
    const z=Math.max(1,Math.min(19,Math.round(Math.log(G.sc*CARTE_C/128)/Math.LN2))),tm=CARTE_C/Math.pow(2,z),nz=Math.pow(2,z);
    const ax=X=>A.x+G.mnx+(X-G.ox)/G.sc,ay=Y=>A.y+G.mny+(G.Hh-G.oy-Y)/G.sc;
    const x0=Math.floor((ax(0)+CARTE_C/2)/tm),x1=Math.floor((ax(G.W)+CARTE_C/2)/tm),y0=Math.floor((CARTE_C/2-ay(0))/tm),y1=Math.floor((CARTE_C/2-ay(G.Hh))/tm);
    if((x1-x0+1)*(y1-y0+1)>30)return;
    for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
      if(tx<0||ty<0||tx>=nz||ty>=nz)continue;
      const L=(G.ox+((-CARTE_C/2+tx*tm)-A.x-G.mnx)*G.sc)/G.W*100,T=(G.Hh-G.oy-((CARTE_C/2-ty*tm)-A.y-G.mny)*G.sc)/G.Hh*100,S=tm*G.sc/G.W*100,im=new Image();
      im.alt='';im.decoding='async';im.draggable=false;im.style.cssText=`left:${L.toFixed(3)}%;top:${T.toFixed(3)}%;width:${S.toFixed(3)}%;height:${S.toFixed(3)}%`;
      /* la tuile n'entre dans la page qu'une fois chargée : une tuile en échec ne laisse rien (ni case vide ni image cassée) */
      im.onload=()=>{fond.append(im);att.classList.add('on');if(!RM())im.animate([{opacity:0},{opacity:1}],{duration:D_ETAT,easing:EASE});};
      im.src=`https://tile.openstreetmap.org/${z}/${tx}/${ty}.png`;
    }
  };
  return {fond,att,charge};
}
function img2(se,a){
  const P=se.trace,W=320,Hh=320,pd=16,xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);
  const mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
  const sc=Math.min((W-2*pd)/((mxx-mnx)||1),(Hh-2*pd)/((mxy-mny)||1)),ox=(W-(mxx-mnx)*sc)/2,oy=(Hh-(mxy-mny)*sc)/2;
  const pt=P.map(([x,y])=>[ox+(x-mnx)*sc,Hh-oy-(y-mny)*sc]),cum=[0];
  for(let i=1;i<pt.length;i++)cum.push(cum[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));
  const tot=cum[cum.length-1]||1,dTot=se.flux.d[se.flux.d.length-1],[d0,d1]=se.trace_d||[0,dTot],dPath='M'+pt.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
  const id=nid('rsmt'),mk=sv('path',{d:dPath,fill:'none',stroke:'#fff','stroke-width':12,'stroke-linecap':'round','stroke-linejoin':'round',pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':0});
  const segs=sv('g',{'stroke-width':4.5,'stroke-linecap':'round'});
  for(let i=1;i<pt.length;i++){const p=a.pl[a.idxD(d0+(cum[i]+cum[i-1])/2/tot*(d1-d0))];
    segs.append(sv('line',{x1:pt[i-1][0].toFixed(1),y1:pt[i-1][1].toFixed(1),x2:pt[i][0].toFixed(1),y2:pt[i][1].toFixed(1),stroke:a.couleurDe(p)}));}
  const[x0,y0]=pt[0],[x1,y1]=pt[pt.length-1],boucle=!se.masque&&Math.hypot(x1-x0,y1-y0)<14;
  const dep=sv('circle',{cx:x0,cy:y0,r:6,fill:'#fff',stroke:'#18181B','stroke-width':2.5}),arr=sv('circle',{cx:x1,cy:y1,r:boucle?3:6,fill:'#18181B',stroke:'#fff','stroke-width':boucle?0:2});
  const g=sv('svg',{viewBox:`0 0 ${W} ${Hh}`,class:'rs-g rs-g-trace',role:'img','aria-label':`Tracé de la sortie (${fN(se.realise.km,2)} km), coloré selon l'allure${se.masque?`, sans les ${se.masque} premiers et derniers mètres`:''}`},
    sv('defs',null,sv('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:W,height:Hh},mk)),
    sv('path',{d:dPath,fill:'none',stroke:'rgba(255,255,255,.9)','stroke-width':9,'stroke-linecap':'round','stroke-linejoin':'round'}),segs,dep,arr);
  const {fond,att,charge}=fondCarte(se,{W,Hh,sc,ox,oy,mnx,mny}),carte=h('div',{class:'rs-tracecarte'},fond,g,att);
  const leg=h('div',{class:'rs-legende'},h('span',null,`${fA(a.dom.lent)} /km`),h('i'),h('span',null,`${fA(a.dom.rapide)} /km`));
  const kick=h('p',{class:'rs-kick'},'Le tracé'),ti=h('h2',{class:'rs-titre'},String(se.lieu||'').replace(/,\s*France$/,'')||'Ton parcours');
  const cap=h('p',{class:'rs-cap'},'La couleur suit ton allure : plus le trait est foncé, plus tu allais vite. ',
    se.masque?`Les ${se.masque} premiers et les ${se.masque} derniers mètres sont masqués, pour ne pas montrer d'où tu pars.`:boucle?'Départ et arrivée au même endroit.':'Rond creux : départ ; point plein : arrivée.');
  const v3=se.carto3d&&typeof CP!=='undefined'?h('button',{class:'rs-raccourci rs-3d',type:'button',onclick:e=>{e.stopPropagation();LECT.pause(true);
    CP.seance(se.cle,e.currentTarget,()=>{if(LECT.ouvert())LECT.pause(false);});}},ico(I_3D,18),'Voir en 3D'):null;
  return {el:h('div',null,kick,ti,carte,leg,cap,v3),titre:'Le tracé',joue(){charge();apparait([kick,ti]);if(v3)apparait([v3],6*D_ECRAN+D_ETAT);if(!RM()){const L=segs.children.length;[...segs.children].forEach((l,i)=>l.animate([{opacity:0},{opacity:1}],{duration:D_PRESS,delay:D_ETAT+i/L*6*D_ECRAN,fill:'backwards'}));}apparait([arr,leg,cap],6*D_ECRAN+D_ETAT);}};
}
function img3(se,a){
  const f=se.flux,n=f.t.length,W=340,Hh=200,L=40,R=10,T=14,B=26,dTot=f.d[n-1],amin=Math.min(...f.alt),amax=Math.max(...f.alt);
  let lo=amin,hi=amax;if(hi-lo<40){const mid=(lo+hi)/2;lo=Math.max(0,mid-20);hi=lo+40;}
  const x=d=>L+d/dTot*(W-L-R),y=v=>T+(hi-v)/(hi-lo)*(Hh-T-B),base=Hh-B,pts=f.d.map((d,i)=>[x(d),y(f.alt[i])]);
  const aire='M'+pts[0][0].toFixed(1)+','+base+'L'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L')+'L'+pts[n-1][0].toFixed(1)+','+base+'Z';
  const id=nid('rsmr'),rect=sv('rect',{x:L,y:0,width:W-L-R,height:Hh,fill:'#fff',style:'transform-box:fill-box;transform-origin:0 50%'});
  const lignes=sv('g',{'stroke-width':3,'stroke-linecap':'round'});
  for(let i=1;i<n;i++)lignes.append(sv('line',{x1:pts[i-1][0].toFixed(1),y1:pts[i-1][1].toFixed(1),x2:pts[i][0].toFixed(1),y2:pts[i][1].toFixed(1),stroke:a.couleurDe(a.pl[i])}));
  const kmLab=[0,Math.round(dTot/2000),dTot/1000];
  const axes=sv('g',null,[amin,amax].map(v=>[sv('line',{x1:L,x2:W-R,y1:y(v),y2:y(v),class:'rs-grille'}),sv('text',{x:L-6,y:y(v)+4,class:'rs-ax','text-anchor':'end'},Math.round(v)+' m')]),
    kmLab.map((k,i)=>sv('text',{x:x(k*1000),y:Hh-6,class:'rs-ax','text-anchor':i===0?'start':i===2?'end':'middle'},i===2?fN(k,2)+' km':k+' km')));
  let aireP;const point=sv('g',null,sv('circle',{r:11,fill:'rgba(244,86,29,.18)'}),sv('circle',{r:5.5,fill:'#18181B'}));
  point.setAttribute('transform',`translate(${pts[n-1][0].toFixed(1)},${pts[n-1][1].toFixed(1)})`);
  const g=sv('svg',{viewBox:`0 0 ${W} ${Hh}`,class:'rs-g',role:'img','aria-label':`Profil d'altitude de ${Math.round(amin)} à ${Math.round(amax)} mètres`},
    sv('defs',null,sv('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:W,height:Hh},rect)),axes,sv('g',null,aireP=sv('path',{d:aire,fill:'rgba(244,86,29,.2)'}),lignes),point);
  const dp=se.realise.elevation_gain!=null?se.realise.elevation_gain:se.resume.elevation_gain;
  const kick=h('p',{class:'rs-kick'},'Le relief'),ti=h('h2',{class:'rs-titre'},`+${dp} m de dénivelé`);
  const cap=h('p',{class:'rs-cap'},`Entre ${Math.round(amin)} et ${Math.round(amax)} m d'altitude. Le point rejoue ta sortie à ton rythme, pauses comprises, et le profil prend la couleur de ton allure.`);
  return {el:h('div',null,kick,ti,g,cap),titre:'Le relief',joue(){apparait([kick,ti,cap]);if(RM())return;
    const K=60,t0=f.t[0],tN=f.t[n-1],kf=[],kr=[];
    for(let k=0;k<=K;k++){const tt=t0+(tN-t0)*k/K;let i=0;while(i<n-2&&f.t[i+1]<tt)i++;const fr=Math.max(0,Math.min(1,(tt-f.t[i])/((f.t[i+1]-f.t[i])||1)));
      const px=pts[i][0]+(pts[i+1][0]-pts[i][0])*fr,py=pts[i][1]+(pts[i+1][1]-pts[i][1])*fr;
      kf.push({transform:`translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`,offset:k/K});kr.push({transform:`scaleX(${((px-L)/(W-L-R)).toFixed(4)})`,offset:k/K});}
    point.removeAttribute('transform');point.style.transform=kf[K].transform;
    const o={duration:9*D_ECRAN,delay:D_ETAT,easing:'linear',fill:'both'};point.animate(kf,o);
    [...lignes.children].forEach((l,j)=>l.animate([{opacity:0},{opacity:1}],{duration:D_PRESS,delay:D_ETAT+(f.t[j+1]-t0)/((tN-t0)||1)*9*D_ECRAN,fill:'backwards'}));
    aireP.animate([{opacity:0},{opacity:1}],{duration:D_ECRAN,delay:D_ETAT+9*D_ECRAN,easing:EASE,fill:'backwards'});}};
}
function img4(se,a){
  const sp=a.splits,n=sp.length,W=340,Hh=214,L=40,R=8,T=28,B=28,c=se.cible,ps=sp.map(s=>s.p);
  let haut=Math.min(...ps)-10,bas=Math.max(...ps)+15;if(c&&c.rapide>bas-12&&c.rapide<bas+50)bas=Math.max(bas,c.rapide+12);
  const pas=(bas-haut)>150?60:(bas-haut)>75?30:15,y=p=>T+(p-haut)/(bas-haut)*(Hh-T-B),base=Hh-B,xw=(W-L-R)/n,bw=Math.min(24,xw*.6);
  const grille=sv('g',null);for(let p=Math.ceil(haut/pas)*pas;p<=bas;p+=pas)grille.append(sv('line',{x1:L,x2:W-R,y1:y(p),y2:y(p),class:'rs-grille'}),sv('text',{x:L-6,y:y(p)+4,class:'rs-ax','text-anchor':'end'},fA(p)));
  const barres=[],labs=sv('g',null);
  sp.forEach((s,i)=>{const x=L+xw*i+(xw-bw)/2,top=y(s.p),r=Math.min(4,(base-top)/2);
    barres.push(sv('path',{d:`M${x},${base}V${top+r}Q${x},${top} ${x+r},${top}H${x+bw-r}Q${x+bw},${top} ${x+bw},${top+r}V${base}Z`,fill:a.couleurDe(s.p),style:'transform-box:fill-box;transform-origin:50% 100%'}));
    labs.append(sv('text',{x:x+bw/2,y:Hh-8,class:'rs-ax','text-anchor':'middle'},s.lab));});
  const marques=sv('g',null);
  [a.rapide,a.lent].forEach(s=>{if(!s)return;const i=sp.indexOf(s),x=L+xw*i+xw/2;marques.append(sv('text',{x,y:y(s.p)-8,class:'rs-ax rs-ax-fort','text-anchor':i<1?'start':i>n-2?'end':'middle'},fA(s.p)));});
  let cl=null,legC=null;
  if(c&&c.rapide>=haut&&c.rapide<=bas){cl=sv('line',{x1:L,x2:W-R,y1:y(c.rapide),y2:y(c.rapide),class:'rs-cible'});
    legC=h('p',{class:'rs-leg'},h('i'),c.lent!=null?`Cible : ${fA(c.rapide)} à ${fA(c.lent)}/km`:`Cible : ${fA(c.rapide)}/km ou plus lent. Une barre plus haute que le trait est trop rapide.`);}
  const g=sv('svg',{viewBox:`0 0 ${W} ${Hh}`,class:'rs-g',role:'img','aria-label':'Allure kilomètre par kilomètre : '+sp.map(s=>`km ${s.lab} ${fA(s.p)}`).join(', ')},grille,...barres,labs,cl,marques);
  const kick=h('p',{class:'rs-kick'},'L\'allure km par km'),ti=h('h2',{class:'rs-titre'},a.rapide?`Le plus rapide : km ${a.rapide.lab}, en ${fA(a.rapide.p)}`:'Tes kilomètres');
  const cap=h('p',{class:'rs-cap'},a.lent?`Le plus lent : km ${a.lent.lab}, en ${fA(a.lent.p)}. Écart : ${Math.round(a.lent.p-a.rapide.p)} s/km. `:'',
    a.src==='flux'?'Allures calculées sur le flux Strava (pas de tour au kilomètre sur cette sortie).':'Allures des tours au kilomètre de la montre.');
  return {el:h('div',null,kick,ti,g,legC,cap),titre:'L\'allure km par km',joue(){apparait([kick,ti]);monte(barres,D_ETAT);apparait([cl,marques,legC,cap],D_ETAT+n*D_PRESS+D_ECRAN);}};
}
function img5(se,a){
  const f=se.flux,n=f.t.length,W=340,Hh=200,L=36,R=30,T=10,B=24,c=se.cible,zb=ZB();
  const mn=Math.min(...f.fc),mx=Math.max(...f.fc),lo=Math.floor((mn-4)/10)*10,hi=Math.max(160,Math.ceil((mx+6)/10)*10);
  const t0=f.t[0],tN=f.t[n-1],x=t=>L+(t-t0)/((tN-t0)||1)*(W-L-R),y=v=>T+(hi-v)/(hi-lo)*(Hh-T-B),bandes=sv('g',null);
  zb.forEach((z,i)=>{const a1=Math.max(lo,z.lo),b1=Math.min(hi,z.hi);if(b1<=a1)return;
    bandes.append(sv('rect',{x:L,y:y(b1),width:W-L-R,height:y(a1)-y(b1),fill:i%2?'rgba(24,24,27,.045)':'rgba(24,24,27,.015)'}));
    if(y(a1)-y(b1)>=14)bandes.append(sv('text',{x:W-R+6,y:(y(a1)+y(b1))/2+4,class:'rs-ax'},z.z));
    if(z.lo>lo&&z.lo<hi)bandes.append(sv('text',{x:L-6,y:y(z.lo)+4,class:'rs-ax','text-anchor':'end'},z.lo));});
  const sm=f.fc.map((v,i)=>(f.fc[Math.max(0,i-1)]+v+f.fc[Math.min(n-1,i+1)])/3),d='M'+sm.map((v,i)=>x(f.t[i]).toFixed(1)+','+y(v).toFixed(1)).join('L');
  const id=nid('rsmc'),rect=sv('rect',{x:L,y:0,width:W-L-R,height:Hh,fill:'#fff',style:'transform-box:fill-box;transform-origin:0 50%'});
  const fcP=sv('path',{d,fill:'none',class:'rs-fc','stroke-width':2,'stroke-linejoin':'round',pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':0}),trace=sv('g',null,fcP);let cl=null,fcA=null;
  if(c&&c.fc_max!=null&&c.fc_max>lo&&c.fc_max<hi){const idc=nid('rscc');
    trace.append(sv('clipPath',{id:idc},sv('rect',{x:L,y:0,width:W-L-R,height:y(c.fc_max)})),fcA=sv('path',{d,fill:'none',stroke:'#CA8A04','stroke-width':2.5,'stroke-linejoin':'round','clip-path':`url(#${idc})`,pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':0}));
    cl=sv('line',{x1:L,x2:W-R,y1:y(c.fc_max),y2:y(c.fc_max),class:'rs-cible'});}
  const legF=cl?h('p',{class:'rs-leg'},h('i',{class:'rs-fcl'}),'Ta FC',h('i',{class:'rs-apres'}),`Cible ≤ ${c.fc_max} bpm`,h('i',{class:'rs-ambre'}),'au-dessus'):null;
  const mi=Math.round((tN-t0)/60);
  const ax=sv('g',null,sv('text',{x:L,y:Hh-6,class:'rs-ax'},'0 min'),sv('text',{x:x(t0+(tN-t0)/2),y:Hh-6,class:'rs-ax','text-anchor':'middle'},Math.round(mi/2)+' min'),sv('text',{x:W-R,y:Hh-6,class:'rs-ax','text-anchor':'end'},mi+' min'));
  const g=sv('svg',{viewBox:`0 0 ${W} ${Hh}`,class:'rs-g',role:'img','aria-label':`Fréquence cardiaque de ${mn} à ${mx} bpm sur tes zones`},sv('defs',null,sv('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:W,height:Hh},rect)),bandes,trace,cl,ax);
  const zbar=h('div',{class:'rs-zbar',role:'img','aria-label':'Temps par zone : '+a.zones.filter(z=>z.part>0).map(z=>`${z.z} ${Math.round(z.part*100)} %`).join(', ')});
  a.zones.forEach((z,i)=>{if(z.part>0)zbar.append(h('i',{style:`width:${(z.part*100).toFixed(1)}%;background:${teinte(.12+i*.22)}`}));});
  const zleg=h('div',{class:'rs-zleg'},a.zones.filter(z=>z.part>=.02).map(z=>h('span',null,h('b',null,z.z),` ${String(z.nom).toLowerCase()} ${Math.round(z.part*100)} %`)));
  const dc=se.realise.decouplage;
  const derive=dc&&dc.qualite==='fiable'?h('p',{class:'rs-cap'},'Dérive cardiaque : ',h('b',null,(dc.pct>0?'+':'')+fN(dc.pct,1)+' %'),` (fiable, sur ${dc.fen_min} min).`)
    :h('p',{class:'rs-cap'},dc?`Dérive cardiaque non retenue : mesure ${dc.qualite==='incertain'?'incertaine':'non représentative'}${dc.fen_min?` (fenêtre de ${dc.fen_min} min)`:''}.`:'Dérive cardiaque non mesurée sur cette séance.');
  const kick=h('p',{class:'rs-kick'},'Le cœur'),ti=h('h2',{class:'rs-titre'},`FC moyenne ${se.realise.fc_moy}, pic à ${se.realise.fc_max}`);
  return {el:h('div',null,kick,ti,g,legF,zbar,zleg,derive),titre:'Le cœur',joue(){apparait([kick,ti]);dessine(fcP,6*D_ECRAN,D_ETAT);if(fcA)dessine(fcA,6*D_ECRAN,D_ETAT);apparait([cl,legF,zbar,zleg,derive],6*D_ECRAN);}};
}
function img6(se,a){
  const S=serie(se.cle,H),c=se.cible,cf=a.cf,kick=h('p',{class:'rs-kick'},'La discipline d\'allure');let haut;
  if(c&&c.rapide!=null&&cf){const pct=Math.round(cf.part*100),ok=cf.part>=PART_OK,v=h('b',null,String(pct));
    const arc=sv('circle',{cx:80,cy:80,r:62,class:'rs-arc',pathLength:100,'stroke-dasharray':100,'stroke-dashoffset':100-pct,transform:'rotate(-90 80 80)'});
    const puce=h('span',{class:'rs-puce '+(ok?'ok':'ko')},ico(ok?I_OK:I_ATT,14),ok?'Dans la cible':(cf.vite>=(1-cf.part)/2?'Hors cible : trop rapide':'Hors cible'));
    haut=h('div',{class:'rs-disc'},h('div',{class:'rs-anneau'},sv('svg',{viewBox:'0 0 160 160','aria-hidden':'true'},sv('circle',{cx:80,cy:80,r:62,class:'rs-piste'}),arc),
        h('div',{class:'rs-anneau-v'},h('div',null,v,h('small',null,' %')),h('span',null,'du temps'))),
      h('div',{class:'rs-disc-txt'},h('h2',{class:'rs-titre'},`${pct} % du temps dans la cible`),puce,
        h('p',{class:'rs-cap'},`Cible : ${c.lent!=null?`${fA(c.rapide)}–${fA(c.lent)}/km`:`${fA(c.rapide)}/km ou plus lent`}, à 5 s près. Trop rapide ${Math.round(cf.vite*100)} % du temps.`,cf.fc!=null?` FC ≤ ${c.fc_max} : ${Math.round(cf.fc*100)} % du temps.`:'')));
    haut._joue=()=>{compte(v,pct,x=>String(Math.round(x)));if(!RM())arc.animate([{strokeDashoffset:100},{strokeDashoffset:100-pct}],{duration:3*D_ECRAN,delay:D_ETAT,easing:EASE,fill:'backwards'});};
  }else haut=h('div',{class:'rs-disc-txt'},h('h2',{class:'rs-titre'},'Pas de cible d\'allure'),h('span',{class:'rs-puce neutre'},ico(I_FL,14),'Séance non planifiée'),se.objectif?h('p',{class:'rs-cap'},`Objectif : ${se.objectif}`):null);
  const pastilles=h('ol',{class:'rs-pastilles'},S.derniers.map(o=>h('li',{'aria-label':`${court(o.x.date)} : ${o.e.inn} km sur ${o.e.tot} dans la cible, ${o.e.ok?'dans la cible':'hors cible'}`},
    h('span',{class:`rs-p ${o.e.ok?'ok':'ko'}${o.x.cle===se.cle?' ici':''}`},ico(o.e.ok?I_OK:I_X,14)),h('small',null,court(o.x.date)))));
  const nb=h('b',null,String(S.serie));
  const der=S.derniereOk?`Dernière séance dans la cible : ${leJour(S.derniereOk.x.date)} (${S.derniereOk.e.inn} km sur ${S.derniereOk.e.tot}).`:'Aucune séance dans la cible pour l\'instant.';
  const bloc=h('div',{class:'rs-bloc'},h('div',{class:'rs-serie'},nb,h('span',null,(S.serie>1?'séances d\'affilée':'séance d\'affilée')+' dans la cible, ta série en cours')),pastilles,
    h('p',{class:'rs-cap'},der,` Meilleure série : ${S.best}. Une séance compte si 80 % de ses km sont dans sa cible.`));
  return {el:h('div',null,kick,haut,bloc),titre:'La discipline d\'allure',joue(){apparait([kick,haut,bloc]);haut._joue&&haut._joue();compte(nb,S.serie,x=>String(Math.round(x)),2*D_ECRAN,D_ECRAN);apparait([...pastilles.children],2*D_ECRAN);}};
}
function img7(se,a){
  const kick=h('p',{class:'rs-kick'},'Le moment fort'),best=se.prs.length?se.prs.reduce((x,y)=>y.rang<x.rang?y:x):null;let centre,titre,details;
  if(best){centre=h('div',{class:'rs-big'},best.rang===1?'Record':`${best.rang}e`);
    titre=best.rang===1?`Record personnel sur « ${best.nom} »`:`meilleur temps perso sur « ${best.nom} »`;
    details=(best.distance?`${fN(best.distance,0)} m en ${fT(best.t)}, soit ${fA(best.t/best.distance*1000)}/km`:`${fT(best.t)}`)+(best.fc?`, FC ${best.fc}.`:'.')+(se.prs.length>1?` ${se.prs.length} trophées Strava sur cette sortie.`:'');}
  else if(a.rapide){const s=a.rapide,tour=a.src==='tours'?se.tours[s.n-1]:null;centre=h('div',{class:'rs-big'},fA(s.p),h('small',null,'/km'));
    titre=`Km ${s.lab}, ton kilomètre le plus rapide`;details=s.fc?`FC ${s.fc} de moyenne sur ce kilomètre`+(tour?`, pic à ${tour[3]}.`:'.'):'';}
  else{centre=h('div',{class:'rs-big'},fN(se.realise.km,1));titre='kilomètres courus';details='';}
  const anneau=sv('circle',{cx:50,cy:50,r:47,class:'rs-med-trait',pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':0,transform:'rotate(-90 50 50)'});
  const med=h('div',{class:'rs-medaille'},sv('svg',{viewBox:'0 0 100 100','aria-hidden':'true'},sv('circle',{cx:50,cy:50,r:47,class:'rs-med-fond'}),anneau),h('div',{class:'rs-medaille-c'},centre,h('p',{class:'rs-cap'},titre)));
  const det=details?h('p',{class:'rs-cap rs-centre'},details):null;
  return {el:h('div',null,kick,med,det),titre:'Le moment fort',joue(){apparait([kick,med]);dessine(anneau,4*D_ECRAN,D_ETAT);apparait([det],3*D_ECRAN);}};
}
function img8(se,a){
  const C=se.coach,rows=prevu(se),c=se.cible,icones=[];
  const kick=h('p',{class:'rs-kick'},'L\'analyse du coach terrain'),ti=h('h2',{class:'rs-titre'},'Prévu face au réalisé');
  const tab=h('div',{class:'rs-tab','aria-label':'Prévu face au réalisé'},h('div',{class:'th'},''),h('div',{class:'th'},'Prévu'),h('div',{class:'th'},'Réalisé'),h('div',{class:'th'},''));
  rows.forEach(r=>{const ic=r.etat?h('span',{class:'rs-icone '+r.etat,role:'img','aria-label':r.etat==='ok'?'dans la cible':'hors cible'},ico(r.etat==='ok'?I_OK:I_X,15)):h('span',{class:'rs-icone'});icones.push(ic);
    tab.append(h('div',{class:'nom'},r.nom),h('div',null,r.prevu),h('div',{class:'rea'},h('span',null,r.reel,r.ecart?h('span',{class:'ecart'},r.ecart):null)),h('div',{class:'et'},ic));});
  let note=null;const m=se.metriques||{};
  if(c&&/remplacement|modifi/i.test(c.source||''))note=h('p',{class:'rs-note'},`Prévu au plan : ${[m.Type||se.type,m.Allure,m.FC?'FC '+m.FC:null].filter(Boolean).join(', ')}. Remplacé : la cible devient ${c.texte}.`);
  else if(!c)note=h('p',{class:'rs-note'},`Pas de cible d'allure lisible pour cette séance${se.objectif?`. Objectif : ${se.objectif}`:'.'}`);
  const carte=(cls,icone,label,txt,extra)=>h('section',{class:'rs-carte '+cls},h('h3',null,icone,label,extra||null),h('p',null,txt));
  const verdictTxt=C.note&&C.note_texte?C.note_texte:(C.verdict||'La revue de cette séance n\'est pas encore écrite.');
  const v=carte('verdict',null,'Le verdict',verdictTxt,C.note?h('span',{class:'lettre','aria-label':`note ${C.note}`},C.note):null);
  const ctx=C.note&&C.note_texte&&C.verdict?h('p',{class:'rs-note'},C.verdict):null;
  const bien=C.bien?carte('',h('span',{class:'ico-ok'},ico(I_OK,16)),'Ce qui est bien',C.bien):null;
  const corr=carte('',h('span',{class:'ico-ko'},ico(I_ATT,16)),'À corriger',C.corriger||'Rien de relevé dans la revue.');
  const p=se.prochaine,maj=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const cons=carte('',h('span',{class:'ico-t'},ico(I_FL,16)),'Pour la prochaine séance',C.conseil?maj(C.conseil)
    :(p?`${p.titre}, ${leJour(p.date)} : ${[p.distance,p.allure,p.fc?'FC '+p.fc:null].filter(Boolean).join(', ')}. (Séance suivante au plan : la revue ne donne pas de conseil.)`:'La revue ne donne pas de conseil.'));
  /* le texte défile seul ; Précédent et Continuer restent en bas, hors de la zone qui défile
     (sur iPhone, un toucher pendant l'élan du défilement ne déclenche pas le bouton) */
  const revue=se.revue_html?h('button',{class:'rs-raccourci',type:'button',onclick:()=>REVUE.ouvre(se)},'Lire la revue complète',ico(I_FL,16)):null;
  const corps=h('div',{class:'rs-defile'},h('div',{class:'rs-defile-in'},kick,ti,tab,note,v,ctx,bien,corr,cons,revue));
  const btns=h('div',{class:'rs-rangee rs-dock'},h('button',{class:'rs-btn second',type:'button',onclick:()=>LECT.precedente()},'Précédent'),h('button',{class:'rs-btn',type:'button',onclick:()=>LECT.suivante()},'Continuer',ico(I_FL,16)));
  return {el:h('div',{class:'rs-coach'},corps,btns),titre:'L\'analyse du coach terrain',manuel:true,defile:true,joue(){
    apparait([kick,ti]);
    if(!RM())icones.forEach((ic,i)=>{const path=ic.querySelector('path');if(!path)return;const L=path.getTotalLength();path.style.strokeDasharray=L;
      path.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:D_ECRAN,delay:4*D_PRESS+i*D_PRESS,easing:EASE,fill:'backwards'});});}};
}
function img9(se,a){
  const kick=h('p',{class:'rs-kick'},'Ta progression'),me=H.find(x=>x.cle===se.cle),W=340,Hh=200,L=40,R=14,T=18,B=26;let ti,g,cap,anim,legT=null;
  if(me&&comparable(me)){
    const comp=H.slice(0,H.indexOf(me)+1).filter(comparable).map(x=>({x,p:p145(x)})),pts=comp.slice(-11),cur=pts[pts.length-1],prev=pts.slice(0,-1);
    const tend=prev.length?moy(prev.slice(-5).map(o=>o.p)):cur.p,dlt=cur.p-tend;
    const lo=Math.floor((Math.min(...pts.map(o=>o.p),tend)-6)/10)*10,hi=Math.ceil((Math.max(...pts.map(o=>o.p),tend)+6)/10)*10;
    const x=i=>L+i/((pts.length-1)||1)*(W-L-R),y=p=>T+(p-lo)/(hi-lo)*(Hh-T-B),k=pts.length-1;
    const grille=sv('g',null);for(let p=lo;p<=hi;p+=10)grille.append(sv('line',{x1:L,x2:W-R,y1:y(p),y2:y(p),class:'rs-grille'}),sv('text',{x:L-6,y:y(p)+4,class:'rs-ax','text-anchor':'end'},fA(p)));
    const ligne=sv('path',{d:prev.length?'M'+prev.map((o,i)=>x(i).toFixed(1)+','+y(o.p).toFixed(1)).join('L'):'M0,0',fill:'none',stroke:'#FBB089','stroke-width':2,pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':0});
    const dots=prev.map((o,i)=>sv('circle',{cx:x(i),cy:y(o.p),r:4,fill:'#FCCDB0'})),tl=sv('line',{x1:L,x2:W-R,y1:y(tend),y2:y(tend),class:'rs-cible'});
    legT=h('p',{class:'rs-leg'},h('i'),`Ta tendance : ${fA(tend)}/km, moyenne de tes ${Math.min(5,prev.length)} sorties comparables précédentes`);
    const nouveau=sv('g',null,sv('circle',{cx:x(k),cy:y(cur.p),r:11,fill:'rgba(244,86,29,.16)'}),sv('circle',{cx:x(k),cy:y(cur.p),r:6.5,class:'rs-nouveau'}),sv('text',{x:x(k),y:y(cur.p)+(dlt<0?-14:24),class:'rs-ax rs-ax-fort','text-anchor':'end'},fA(cur.p)));
    const xl=sv('g',null,sv('text',{x:x(0),y:Hh-6,class:'rs-ax'},court(pts[0].x.date)),sv('text',{x:x(k),y:Hh-6,class:'rs-ax','text-anchor':'end'},court(cur.x.date)));
    g=sv('svg',{viewBox:`0 0 ${W} ${Hh}`,class:'rs-g',role:'img','aria-label':`Allure à 145 bpm de tes ${pts.length} dernières sorties faciles comparables`},grille,tl,ligne,...dots,nouveau,xl);
    const verdict=Math.abs(dlt)<=5?'dans ta tendance':dlt<0?`${Math.round(-dlt)} s/km plus efficace que ta tendance`:`${Math.round(dlt)} s/km moins efficace que ta tendance`;
    ti=h('h2',{class:'rs-titre'},`À 145 bpm, tu cours à ${fA(cur.p)}/km : ${verdict}`);
    cap=h('p',{class:'rs-cap'},'Allure équivalente à 145 bpm, calculée sur la vitesse et la FC moyennes de chaque sortie facile comparable (route, 30 min ou plus, moins de 24 °C).');
    anim=()=>{dessine(ligne,4*D_ECRAN,D_ETAT);apparait(dots,D_ETAT,60);apparait([tl,legT],4*D_ECRAN);
      if(!RM())nouveau.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:D_ECRAN,delay:5*D_ECRAN,easing:EASE,fill:'backwards'});};
  }else{
    const hist=window.HIST||[],j=hist.findIndex(w=>w.sem==='S'+se.sem),ws=j<0?[]:hist.slice(Math.max(0,j-7),j+1),k=se.realise.km,cur=ws[ws.length-1]||{sem:'S'+se.sem,km:k};
    if(!ws.length)ws.push(cur);
    const hi=Math.max(20,Math.ceil(Math.max(...ws.map(w=>w.km))/20)*20),xw=(W-L-R)/ws.length,bw=Math.min(26,xw*.6),y=v=>T+(hi-v)/hi*(Hh-T-B),base=Hh-B;
    const grille=sv('g',null);for(let v=0;v<=hi;v+=20)grille.append(sv('line',{x1:L,x2:W-R,y1:y(v),y2:y(v),class:'rs-grille'}),sv('text',{x:L-6,y:y(v)+4,class:'rs-ax','text-anchor':'end'},v));
    const bar=(x,top,bot,fill,rond)=>{const r=rond?Math.min(4,Math.max(0,(bot-top)/2)):0;return sv('path',{d:`M${x},${bot}V${top+r}Q${x},${top} ${x+r},${top}H${x+bw-r}Q${x+bw},${top} ${x+bw},${top+r}V${bot}Z`,fill,style:'transform-box:fill-box;transform-origin:50% 100%'});};
    const barres=[],labs=sv('g',null);
    ws.forEach((w,i)=>{const x=L+xw*i+(xw-bw)/2;if(i<ws.length-1)barres.push(bar(x,y(w.km),base,'#FCCDB0',true));labs.append(sv('text',{x:x+bw/2,y:Hh-6,class:'rs-ax','text-anchor':'middle'},w.sem));});
    const x=L+xw*(ws.length-1)+(xw-bw)/2,avant=Math.max(0,cur.km-k),b1=bar(x,y(avant),base,'#FCCDB0',false),b2=bar(x,y(cur.km),y(avant)-2,'#F4561D',true);
    const lab=sv('text',{x:x+bw/2,y:y(cur.km)-8,class:'rs-ax rs-ax-fort','text-anchor':'middle'},fN(cur.km,1));
    g=sv('svg',{viewBox:`0 0 ${W} ${Hh}`,class:'rs-g',role:'img','aria-label':`Volume par semaine, semaine du ${semDate(cur.sem)} : ${fN(cur.km,1)} km dont ${fN(k,2)} km pour cette sortie`},grille,...barres,b1,b2,labs,lab);
    ti=h('h2',{class:'rs-titre'},`Semaine ${semLib(se.sem)} : ${fN(cur.km,1)} km`);
    cap=h('p',{class:'rs-cap'},`Cette sortie ajoute ${fN(k,2)} km (la part claire). Elle ne se compare pas à tes sorties faciles : la courbe d'efficacité ne prend que les sorties faciles sur route, entre 5:00 et 7:00/km et de 30 min ou plus.`);
    anim=()=>{monte([...barres,b1],D_ETAT);if(!RM())b2.animate([{opacity:0,transform:'translateY(-18px)'},{opacity:1,transform:'none'}],{duration:D_ECRAN,delay:D_ETAT+barres.length*D_PRESS+D_ECRAN,easing:EASE,fill:'backwards'});apparait([lab],D_ETAT+barres.length*D_PRESS+2*D_ECRAN);};
  }
  const fin=h('div',{class:'rs-rangee'},h('button',{class:'rs-btn',type:'button',onclick:()=>{LECT.ferme();OU.ouvre();}},'Où j\'en suis',ico(I_FL,16)),h('button',{class:'rs-btn second',type:'button',onclick:()=>LECT.va(0)},'Revoir'));
  return {el:h('div',null,kick,ti,g,legT,cap,fin),titre:'Ta progression',joue(){apparait([kick,ti]);anim();apparait([cap,fin],5*D_ECRAN);}};
}
const IMAGES=[img1,img2,img3,img4,img5,img6,img7,img8,img9];let IMG=IMAGES;

/* ---------- lecteur ---------- */
const X_SVG='<path d="M6 6l12 12M18 6 6 18"/>';
LECT=(function(){
  let box=null,scene,prog,pied,dateEl,i=0,cour=null,retour=null,pressT=null,long=false,x0=0,y0=0,ovf='';
  function cree(){box=h('div',{class:'rs',role:'dialog','aria-modal':'true','aria-label':'Rewind de la séance',hidden:true});
    prog=h('div',{class:'rs-prog'});dateEl=h('p',{class:'rs-date'});scene=h('div',{class:'rs-scene'});pied=h('p',{class:'rs-pied'});
    const x=h('button',{class:'rs-x',type:'button','aria-label':'Fermer le Rewind',onclick:ferme},ico(X_SVG,18));
    box.append(h('div',{class:'rs-in'},prog,h('div',{class:'rs-tete'},dateEl,x),scene,pied));document.body.append(box);
    scene.addEventListener('pointerdown',e=>{if(e.target.closest('button,a,[data-notap]'))return;x0=e.clientX;y0=e.clientY;long=false;clearTimeout(pressT);pressT=setTimeout(()=>{long=true;pause(true);},300);});
    scene.addEventListener('pointerup',e=>{clearTimeout(pressT);if(e.target.closest('button,a,[data-notap]'))return;if(long){long=false;pause(false);return;}
      if(Math.hypot(e.clientX-x0,e.clientY-y0)>12)return;const r=scene.getBoundingClientRect();(e.clientX-r.left<r.width*.3)?precedente():suivante();});
    scene.addEventListener('pointercancel',()=>{clearTimeout(pressT);if(long){long=false;pause(false);}});
    scene.addEventListener('contextmenu',e=>e.preventDefault());
    document.addEventListener('keydown',e=>{if(!box||box.hidden||(REVUE.ouverte())||document.getElementById('cp'))return;
      if(e.key==='Escape'){e.stopPropagation();ferme();}else if(e.key==='ArrowRight')suivante();else if(e.key==='ArrowLeft')precedente();
      else if(e.key==='Tab'){const f=[...box.querySelectorAll('button')].filter(b=>b.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];
        if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});}
  function ouvre(depuis,ouvreur){if(!box)cree();retour=ouvreur||document.activeElement;dateEl.textContent=`Rewind · ${leJourCourt(SE.debut)} · ${SE.debut.slice(11,16)}`;
    prog.innerHTML='';IMG.forEach(()=>prog.append(h('div',{class:'rs-seg'},h('i'))));if(box.hidden)verrouille();box.hidden=false;
    if(!RM())box.animate([{opacity:0,transform:'scale(.98)'},{opacity:1,transform:'none'}],{duration:D_ECRAN,easing:EASE});
    cour=null;scene.innerHTML='';va(depuis||0);box.querySelector('.rs-x').focus({preventScroll:true});}
  function ferme(){if(!box||box.hidden)return;box.hidden=true;box.classList.remove('pause');scene.innerHTML='';cour=null;deverrouille();vu(SE&&SE.cle);
    if(retour&&retour.isConnected&&retour.focus)retour.focus({preventScroll:true});}
  function va(k){if(!box)return;if(k<0)k=0;if(k>=IMG.length){ferme();return;}
    const avant=cour,sens=k>=i?1:-1;i=k;box.classList.remove('pause');
    let im;try{im=IMG[k](SE,AN);}catch(err){console.warn('Rewind',k+1,err);im={el:h('p',{class:'rs-cap'},'Cette image n\'a pas pu être calculée.'),titre:'Image indisponible',joue(){}};}
    const el=h('div',{class:'rs-sl'+(im.defile?' defile':''),role:'group','aria-roledescription':'image','aria-label':`${k+1} sur ${IMG.length} : ${im.titre}`},im.el);
    if(im.defile)el.dataset.notap='1';scene.append(el);cour=el;
    if(avant){if(RM())avant.remove();else{avant.style.pointerEvents='none';avant.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-8*sens}px)`}],{duration:D_ETAT,easing:EASE,fill:'forwards'}).onfinish=()=>avant.remove();}}
    if(!RM())el.animate([{opacity:0,transform:`translateX(${8*sens}px)`},{opacity:1,transform:'none'}],{duration:D_ECRAN,easing:EASE,fill:'backwards'});
    im.joue();
    [...prog.children].forEach((sg,j)=>{sg.className='rs-seg'+(j<k?' fait':'');});
    const sg=prog.children[k],dur=DUREES[k];void sg.offsetWidth;
    if(!AUTO||!dur||im.manuel||RM())sg.classList.add('manuel');
    else{sg.style.setProperty('--dur',dur+'ms');sg.classList.add('en-cours');sg.firstChild.onanimationend=()=>{if(cour===el&&!box.hidden)suivante();};}
    pied.textContent=im.manuel?'Fais défiler pour tout lire':(RM()||!AUTO)?'Touche à droite pour avancer, à gauche pour revenir':'Touche à droite pour avancer, à gauche pour revenir · maintiens pour mettre en pause';}
  const suivante=()=>va(i+1),precedente=()=>va(i-1);
  let enPause=[];function pause(on){box.classList.toggle('pause',on);if(on){enPause=document.getAnimations().filter(an=>{const t=an.effect&&an.effect.target;return an.playState==='running'&&t&&box.contains(t);});enPause.forEach(an=>an.pause());}else{enPause.forEach(an=>{try{an.play();}catch(e){}});enPause=[];}}
  return {ouvre,ferme,va,suivante,precedente,pause:on=>{if(box&&!box.hidden)pause(on);},ouvert:()=>!!box&&!box.hidden};
})();

/* ---------- feuilles claires : revue complète, Où j'en suis ---------- */
function feuille(titreTxt){let box=null,corps,sous,retour=null,ovf='';
  function cree(){corps=h('div');sous=h('p',{class:'rs-eyebrow'});const x=h('button',{class:'rs-fx',type:'button','aria-label':'Fermer','onclick':ferme},ico(X_SVG,18));
    const t=h('h2',null,titreTxt);box=h('div',{class:'rs-feuille',role:'dialog','aria-modal':'true','aria-label':titreTxt,hidden:true},h('div',{class:'rs-feuille-in'},h('header',{class:'rs-feuille-tete'},h('div',null,sous,t),x),corps));
    document.body.append(box);document.addEventListener('keydown',e=>{if(box&&!box.hidden&&e.key==='Escape'){e.stopPropagation();ferme();}},true);}
  function ouvre(sousTxt,remplir){if(!box)cree();retour=document.activeElement;sous.textContent=sousTxt;corps.innerHTML='';remplir(corps);if(box.hidden)verrouille();box.hidden=false;box.scrollTop=0;
    if(!RM())box.animate([{transform:'translateY(24px)',opacity:0},{transform:'none',opacity:1}],{duration:D_ECRAN,easing:EASE});box.querySelector('.rs-fx').focus({preventScroll:true});}
  function ferme(){if(!box||box.hidden)return;box.hidden=true;deverrouille();if(retour&&retour.isConnected&&retour.focus)retour.focus({preventScroll:true});}
  return {ouvre,ferme,ouverte:()=>!!box&&!box.hidden};}
const REVUE=(function(){const f=feuille('Revue du coach');
  return {ouvre:se=>f.ouvre(`${titreSeance(se)} · ${leJour(se.debut)}`,c=>{c.className='rs-revue';c.innerHTML=se.revue_html;}),ouverte:f.ouverte};})();

function verdict(delta,seuil,sens){if(delta==null||isNaN(delta))return {cle:'attente',txt:'À confirmer'};if(Math.abs(delta)<seuil)return {cle:'stable',txt:'Stable'};return delta*sens>0?{cle:'progresse',txt:'Progresse'}:{cle:'recule',txt:'Recule'};}
const I_V={progresse:'<path d="M5 17 17 5M9 5h8v8"/>',stable:'<path d="M5 12h14M13 6l6 6-6 6"/>',recule:'<path d="M5 7l12 12M17 11v8H9"/>',attente:'<path d="M6 12h.01M12 12h.01M18 12h.01"/>',hausse:'<path d="M5 17 17 5M9 5h8v8"/>',baisse:'<path d="M5 7l12 12M17 11v8H9"/>'};
let _ouRec=null,_ouSer=[];
function carteOu(titre,v,lecture,svg,regle,note,replie){if(_ouRec){_ouRec.push({titre,v,lecture,s:_ouSer[0]||null});_ouSer=[];}const lect=h('p',{class:'rs-ou-lect'});lect.innerHTML=lecture;
  const el=h('section',{class:'rs-ou-carte'},h('header',null,h('h3',null,titre),h('span',{class:'rs-verd '+v.cle},ico(I_V[v.cle],14),v.txt)),lect,svg,h('p',{class:'rs-ou-regle'},regle),
    note?(replie?h('details',{class:'rs-ou-note'},h('summary',null,'Note du calcul'),h('p',null,note)):h('p',{class:'rs-ou-note'},note)):null);el._lect=lect;return el;}
function lecteur(svg,xs,textes,lect,W,T,Hb){const cur=sv('line',{class:'rs-curseur',x1:0,x2:0,y1:T,y2:Hb,visibility:'hidden'});svg.append(cur);const defaut=lect.innerHTML;
  const montre=e=>{const r=svg.getBoundingClientRect(),xx=(e.clientX-r.left)/r.width*W;let k=0;xs.forEach((x,i)=>{if(Math.abs(x-xx)<Math.abs(xs[k]-xx))k=i;});
    cur.setAttribute('x1',xs[k]);cur.setAttribute('x2',xs[k]);cur.setAttribute('visibility','visible');lect.innerHTML=textes[k];};
  svg.addEventListener('pointerdown',montre);svg.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='mouse')montre(e);});
  svg.addEventListener('pointerleave',()=>{cur.setAttribute('visibility','hidden');lect.innerHTML=defaut;});}
function courbe({vals,labs,W=340,Hh=150,L=40,R=14,T=14,B=24,inverse=false,fmt,fmtPt,pas,creux=[],anims}){if(_ouRec)_ouSer.push({t:'l',vals,inverse,creux});
  const ok=vals.map((v,i)=>[v,i]).filter(([v])=>v!=null),vs=ok.map(o=>o[0]);let lo=Math.floor(Math.min(...vs)/pas)*pas,hi=Math.ceil(Math.max(...vs)/pas)*pas;if(hi===lo)hi=lo+pas;
  const x=i=>L+i/((vals.length-1)||1)*(W-L-R),y=v=>inverse?T+(v-lo)/(hi-lo)*(Hh-T-B):T+(hi-v)/(hi-lo)*(Hh-T-B),g=sv('svg',{viewBox:`0 0 ${W} ${Hh}`,class:'rs-go'});
  for(let v=lo;v<=hi+1e-9;v+=pas)g.append(sv('line',{x1:L,x2:W-R,y1:y(v),y2:y(v),class:'rs-grille'}),sv('text',{x:L-6,y:y(v)+4,'text-anchor':'end'},fmt(v)));
  const d='M'+ok.map(([v,i])=>x(i).toFixed(1)+','+y(v).toFixed(1)).join('L'),base=inverse?y(hi):y(lo);
  const aire=sv('path',{class:'rs-aire',d:d+`L${x(ok[ok.length-1][1]).toFixed(1)},${base}L${x(ok[0][1]).toFixed(1)},${base}Z`}),ligne=sv('path',{class:'rs-ligne',d,pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':0});
  g.append(aire,ligne);ok.forEach(([v,i],k)=>g.append(sv('circle',{cx:x(i),cy:y(v),r:k===ok.length-1?5.5:3.5,class:k===ok.length-1?'rs-pt-der':creux.includes(i)?'rs-pt-creux':'rs-pt'})));
  const[vl,il]=ok[ok.length-1];g.append(sv('text',{x:x(il),y:y(vl)-10,class:'rs-fort','text-anchor':'end'},(fmtPt||fmt)(vl)));
  [0,vals.length-1].forEach(i=>g.append(sv('text',{x:x(i),y:Hh-6,'text-anchor':i?'end':'start'},labs[i])));
  anims.push(()=>{dessine(ligne,4*D_ECRAN);if(!RM())aire.animate([{opacity:0},{opacity:1}],{duration:D_ECRAN,delay:3*D_ECRAN,easing:EASE,fill:'backwards'});});
  return {g,xs:vals.map((_,i)=>x(i)),Hh,B,T,W};}
function barres({vals,labs,W=340,Hh=140,L=40,R=14,T=14,B=24,max,pas,fmt,pale=[]}){if(_ouRec)_ouSer.push({t:'b',vals,max,pale});
  const hi=max!=null?max:Math.max(pas,Math.ceil(Math.max(...vals.filter(v=>v!=null))/pas)*pas),n=vals.length,xw=(W-L-R)/n,bw=Math.min(18,xw*.62),y=v=>T+(hi-v)/hi*(Hh-T-B),base=Hh-B;
  const g=sv('svg',{viewBox:`0 0 ${W} ${Hh}`,class:'rs-go'}),bs=[];
  for(let v=0;v<=hi;v+=pas)g.append(sv('line',{x1:L,x2:W-R,y1:y(v),y2:y(v),class:'rs-grille'}),sv('text',{x:L-6,y:y(v)+4,'text-anchor':'end'},fmt(v)));
  vals.forEach((v,i)=>{if(v==null||v<=0)return;const x0=L+xw*i+(xw-bw)/2,top=y(v),r=Math.min(3,(base-top)/2);
    const b=sv('path',{class:pale.includes(i)?'rs-barre-pale':'rs-barre',d:`M${x0},${base}V${top+r}Q${x0},${top} ${x0+r},${top}H${x0+bw-r}Q${x0+bw},${top} ${x0+bw},${top+r}V${base}Z`,style:'transform-box:fill-box;transform-origin:50% 100%'});g.append(b);bs.push(b);});
  [0,Math.floor((n-1)/2),n-1].forEach((i,k)=>g.append(sv('text',{x:L+xw*i+xw/2,y:Hh-6,'text-anchor':k===0?'start':k===2?'end':'middle'},labs[i])));
  return {g,bs,xs:vals.map((_,i)=>L+xw*i+xw/2),Hh,B,T,W};}
function construitOu(liste){
  const H2=histo(),anims=[],cartes=[],auj=new Date();
  const parSem=()=>{const s=new Map();H2.forEach(x=>{if(!s.has(x.sem))s.set(x.sem,[]);s.get(x.sem).push(x);});return [...s.entries()].sort((a,b)=>a[0]-b[0]);};
  // 1. Allure facile par semaine (HIST.easy_pace n'est plus renseigné depuis S24 : recalculée sur les séances loguées)
  const sem=parSem().map(([w,xs])=>{const f=xs.filter(x=>facile(x)&&x.t&&x.km),km=f.reduce((s,x)=>s+x.km,0),t=f.reduce((s,x)=>s+x.t,0),fcs=f.filter(x=>x.fc);
    return {w,p:km?t/km:null,fc:fcs.length?fcs.reduce((s,x)=>s+x.fc*x.t,0)/fcs.reduce((s,x)=>s+x.t,0):null,n:f.length};}).filter(o=>o.p!=null);
  if(sem.length>=2){const d3=sem.slice(-3),a3=sem.slice(-6,-3),dp=a3.length?moy(d3.map(o=>o.p))-moy(a3.map(o=>o.p)):null,dfc=a3.length?moy(d3.map(o=>o.fc||0))-moy(a3.map(o=>o.fc||0)):0;
    const v=dp==null?verdict(null):Math.abs(dp)<5?{cle:'stable',txt:'Stable'}:(dp<0&&dfc<=2)?{cle:'progresse',txt:'Progresse'}:(dp>0&&dfc>=-2)?{cle:'recule',txt:'Recule'}:{cle:'stable',txt:'Stable'};
    const c=courbe({vals:sem.map(o=>o.p),labs:sem.map(o=>semDate(o.w)),inverse:true,fmt:fA,pas:15,anims}),der=sem[sem.length-1];
    const k=carteOu('Allure facile par semaine',v,`<b>${fA(der.p)}/km</b> la semaine du ${semDate(der.w)}${der.fc?`, FC ${Math.round(der.fc)}`:''} · 3 dernières semaines avec une sortie facile : ${fA(moy(d3.map(o=>o.p)))}/km`,c.g,
      `Sorties faciles sur route (FC moyenne de 154 ou moins), pondérées par la distance (semaines du ${semDate(sem[0].w)} au ${semDate(der.w)}). 3 dernières semaines face aux 3 précédentes : ${dp==null?'—':(dp<0?'':'+')+Math.round(dp)+' s/km'}, FC ${dfc<0?'':'+'}${fN(dfc,1)}. Progresse seulement si l'allure baisse d'au moins 5 s/km sans que la FC monte.`);
    lecteur(c.g,c.xs,sem.map(o=>`<b>${semDate(o.w)}</b> : ${fA(o.p)}/km${o.fc?`, FC ${Math.round(o.fc)}`:''} (${o.n} sortie${o.n>1?'s':''})`),k._lect,c.W,c.T,c.Hh-c.B);cartes.push(k);}
  // 2. Efficacité à 145 bpm (SAISON_EFF)
  const E=((window.SAISON_EFF||{}).points)||[];
  if(E.length>=2){const de=E[E.length-1],ref=E.slice(0,-1).filter(p=>!p.corr),dE=ref.length?de.pace_s-moy(ref.map(p=>p.pace_s)):null,v=verdict(dE,5,-1);
    const c=courbe({vals:E.map(p=>p.pace_s),labs:E.map(p=>p.mois),inverse:true,fmt:fA,pas:10,creux:E.map((p,i)=>p.corr?i:-1),anims});
    const k=carteOu('Efficacité à 145 bpm',v,`<b>${fA(de.pace_s)}/km</b> à 145 bpm en ${de.mois} (${de.n} sorties)`,c.g,
      `Allure équivalente à 145 bpm par saison. Dernier point face à la moyenne des précédents mesurés${ref.length?` (${fA(moy(ref.map(p=>p.pace_s)))}/km) : ${dE>0?'+':''}${Math.round(dE)} s/km`:''}. Point creux : estimation (été corrigé de la chaleur), hors verdict.`,SAISON_EFF.note,true);
    lecteur(c.g,c.xs,E.map(p=>`<b>${p.saison}</b> (${p.mois}) : ${fA(p.pace_s)}/km à 145 bpm${p.corr?', estimation':''}`),k._lect,c.W,c.T,c.Hh-c.B);cartes.push(k);}
  // 3. Dérive cardiaque des sorties longues fiables
  const SL=H2.filter(x=>x.decouplage&&x.decouplage.qualite==='fiable'&&/sortie longue/i.test(x.type));
  if(SL.length){const v=SL.length<3?{cle:'attente',txt:'À confirmer'}:verdict(SL[SL.length-1].decouplage.pct-moy(SL.slice(0,-1).map(x=>x.decouplage.pct)),1,-1);
    const c=SL.length>=2?courbe({vals:SL.map(x=>x.decouplage.pct),labs:SL.map(x=>court(x.date)),fmt:v=>fN(v,0)+' %',fmtPt:v=>fN(v,1)+' %',pas:2,anims}):null;
    const k=carteOu('Dérive cardiaque des sorties longues',v,SL.map(x=>`<b>${fN(x.decouplage.pct,1)} %</b> le ${court(x.date)} (${fN(x.km,1)} km, ${x.decouplage.temp} °C)`).join(' · '),c?c.g:null,
      `Seules les mesures jugées fiables comptent : ${SL.length} sortie${SL.length>1?'s':''} longue${SL.length>1?'s':''} sur la saison. Le verdict demande au moins 3 mesures ; plus la dérive est basse, mieux c'est. La chaleur pèse sur la dérive : comparer à température proche.`);
    if(c)lecteur(c.g,c.xs,SL.map(x=>`<b>${court(x.date)}</b> : ${fN(x.decouplage.pct,1)} % sur ${x.decouplage.fen_min} min, ${x.decouplage.temp} °C`),k._lect,c.W,c.T,c.Hh-c.B);cartes.push(k);}
  // 4. Discipline d'allure par semaine
  const ds=parSem().map(([w,xs])=>{let inn=0,tot=0;xs.forEach(x=>{const e=evalSeance(x);if(e){inn+=e.inn;tot+=e.tot;}});return {w,inn,tot};}).filter(o=>o.tot>0);
  if(ds.length){const pool=a=>a.length?a.reduce((s,o)=>s+o.inn,0)/a.reduce((s,o)=>s+o.tot,0)*100:null,d3=ds.slice(-3),a3=ds.slice(-6,-3),dd=a3.length?pool(d3)-pool(a3):null,v=verdict(dd,5,1);
    const b=barres({vals:ds.map(o=>o.inn/o.tot*100),labs:ds.map(o=>semDate(o.w)),max:100,pas:25,fmt:v=>v+' %'});
    const k=carteOu('Discipline d\'allure par semaine',v,`<b>${Math.round(pool(d3))} %</b> des km dans la cible sur les 3 dernières semaines avec une cible (semaines du ${d3.map(o=>semDate(o.w)).join(', ')})`,b.g,
      `Part des km dans leur cible, à 5 s près, sur les séances dont la cible d'allure est lisible (plage « a-b/km » du plan ou cible appliquée au log).${a3.length?` 3 dernières semaines face aux 3 précédentes (${Math.round(pool(a3))} %) : ${dd>0?'+':''}${Math.round(dd)} points.`:''}`);
    lecteur(b.g,b.xs,ds.map(o=>`<b>${semDate(o.w)}</b> : ${o.inn} km sur ${o.tot} dans la cible (${Math.round(o.inn/o.tot*100)} %)`),k._lect,b.W,b.T,b.Hh-b.B);anims.push(()=>monte(b.bs));cartes.push(k);}
  // 5. Volume et charge
  const hs0=(window.HIST||[]).slice(-14),hs=[];hs0.forEach((w,i)=>{if(i){const a=+String(hs0[i-1].sem).slice(1),b=+String(w.sem).slice(1);for(let s=a+1;s<b&&b-a<6;s++)hs.push({sem:'S'+s,km:0,re:0});}hs.push(w);});hs.splice(0,Math.max(0,hs.length-12));
  if(hs.length>=2){const courante=hs[hs.length-1],enCours=courante.sem==='S'+semPlan(auj)&&auj.getDay()!==0,completes=enCours?hs.slice(0,-1):hs;
    const dv=completes.length>=6?moy(completes.slice(-3).map(w=>w.km))/moy(completes.slice(-6,-3).map(w=>w.km))-1:null,v=dv==null||!isFinite(dv)?verdict(null):Math.abs(dv)<.1?{cle:'stable',txt:'Stable'}:{cle:dv>0?'hausse':'baisse',txt:dv>0?'En hausse':'En baisse'};
    const b5=barres({vals:hs.map(w=>w.km),labs:hs.map(w=>semDate(w.sem)),pas:20,fmt:v=>String(v),pale:enCours?[hs.length-1]:[]}),b6=barres({vals:hs.map(w=>w.re),labs:hs.map(w=>semDate(w.sem)),Hh:96,pas:500,fmt:v=>String(v),pale:enCours?[hs.length-1]:[]});
    const semN=+String(courante.sem).slice(1),ph=(SEMAINES.find(s=>s.num===semN)||{}).phase,phNom=((window.PHASES||[]).find(p=>p.id===ph)||{}).nom||'',ac=window.ACWR_DATA||{},dern=completes[completes.length-1];
    const vol=h('div',{class:'rs-ou-vol'},h('p',{class:'rs-ou-regle rs-ou-sous'},'Kilomètres par semaine'),b5.g,h('p',{class:'rs-ou-regle rs-ou-sous'},'Charge : effort relatif Strava par semaine'),b6.g);
    const k=carteOu('Volume et charge',v,`<b>${fN(dern.km,1)} km</b> la semaine du ${semDate(dern.sem)}${enCours?` · semaine en cours : ${fN(courante.km,1)} km`:''}${ac.acwr!=null?` · ACWR ${fN(ac.acwr,2)}`:''}`,vol,
      `3 dernières semaines complètes face aux 3 précédentes, semaines sans sortie comptées à 0 : ${dv==null||!isFinite(dv)?'—':(dv>0?'+':'')+Math.round(dv*100)+' %'} de km (stable sous 10 %). Une hausse ou une baisse se lit avec la phase du plan.${enCours?' Barre pâle : semaine en cours, hors verdict.':''}${phNom?` Phase actuelle : ${phNom}.`:''}`,
      ac.interpretation?String(ac.interpretation).split('. ')[0]+'.':null);
    lecteur(b5.g,b5.xs,hs.map(w=>`<b>Semaine du ${semDate(w.sem)}</b> : ${fN(w.km,1)} km, effort relatif ${w.re}`),k._lect,b5.W,b5.T,b5.Hh-b5.B);anims.push(()=>{monte(b5.bs);monte(b6.bs,4*D_PRESS);});cartes.push(k);}
  cartes.forEach(c=>liste.append(c));apparait(cartes,D_ETAT,D_PRESS);anims.forEach((f,i)=>setTimeout(f,D_ETAT+i*D_PRESS));
}
const OU=(function(){const f=feuille('Où j\'en suis');
  return {ouvre:()=>textesPrets().then(()=>f.ouvre(`Au ${leJour(isoLocal(new Date()))}`,c=>{c.className='rs-ou-liste';construitOu(c);}))};})();

/* ---------- ouverture : textes + données du Rewind ---------- */
const CACHE={};
function charge(cle){if(!CACHE[cle]){const v=(window.CHANGELOG&&CHANGELOG[0]&&CHANGELOG[0].build)||'';
  CACHE[cle]=fetch(`data/rewind-${cle}.json?v=${v}`).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).catch(e=>{delete CACHE[cle];throw e;});}return CACHE[cle];}
let ouverture=false;
function ouvrir(cle,depuis,ouvreur){if(ouverture||LECT.ouvert())return;ouverture=true;
  return Promise.all([textesPrets(),charge(cle)]).then(([,rw])=>{H=histo();SE=seanceDe(cle,rw);AN=analyse(SE);
    IMG=IMAGES.filter(f=>!(f===img2&&!(SE.trace&&SE.trace.length>1))&&!(f===img5&&!(SE.flux.fc&&SE.flux.fc.length)));
    LECT.ouvre(depuis===7?IMG.indexOf(img8):(depuis||0),ouvreur);})
    .catch(e=>{console.warn('Rewind',e);alert('Le Rewind de cette séance n\'a pas pu se charger. Vérifie ta connexion puis réessaie.');}).finally(()=>{ouverture=false;});}
function dispo(cle){return (window.REWIND_SEANCE||[]).indexOf(cle)>=0;}
function bouton(num,id){const cle=`${num}-${id}`;if(!dispo(cle))return '';
  return `<div class="rs-fiche"><button class="rp-launch rs-launch" type="button" onclick="rsOuvrir('${cle}',0,this)"><span class="rpl-ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${I_RW}<path d="M10 9.5v5l4-2.5z" fill="currentColor"/></svg></span><span class="rpl-txt"><span class="rpl-t1">Revoir ma séance</span><span class="rpl-t2">Rewind animé · tracé, allure, cœur, analyse du coach</span></span><span class="rpl-go" aria-hidden="true">▶</span></button><button class="rs-lien" type="button" onclick="rsOuvrir('${cle}',7,this)">Aller directement à l'analyse du coach</button></div>`;}
function derniere(){let best=null;(window.REWIND_SEANCE||[]).forEach(cle=>{const s=trouve(cle);if(s&&(!best||(s.date||'')>(best.s.date||'')||((s.date||'')===(best.s.date||'')&&cle>best.cle)))best={cle,s};});return best;}
/* ---------- fiche de séance (lot 5) : prévu face au réalisé et cible sans attendre, tracé et zones avec les données du Rewind ---------- */
function prevuDe(cle){const s=trouve(cle);if(!s)return [];const m=s.metriques||{},dm=String(m.Distance||'').match(/~\s*(\d+(?:[.,]\d+)?)\s*km/);
  return prevu({realise:s.realise||{},cible:cibleDe(s),distance_prevue:dm?{km:parseFloat(dm[1].replace(',','.')),texte:m.Distance}:null});}
function cibleFiche(cle){const s=trouve(cle);return s?cibleDe(s):null;}
const hms=s=>{s=Math.round(s);const hh=Math.floor(s/3600),mm=Math.floor(s%3600/60);return (hh?hh+':'+pad(mm):mm)+':'+pad(s%60);};
function traceFiche(se,a){const P=se.trace,W=220,Hh=300,pd=12,xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),f=x=>x.toFixed(1);
  const mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
  const sc=Math.min((W-2*pd)/((mxx-mnx)||1),(Hh-2*pd)/((mxy-mny)||1)),ox=(W-(mxx-mnx)*sc)/2,oy=(Hh-(mxy-mny)*sc)/2;
  const pt=P.map(([x,y])=>[ox+(x-mnx)*sc,Hh-oy-(y-mny)*sc]),cum=[0];
  for(let i=1;i<pt.length;i++)cum.push(cum[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));
  const tot=cum[cum.length-1]||1,dTot=se.flux.d[se.flux.d.length-1],[d0,d1]=se.trace_d||[0,dTot];let segs='';
  for(let i=1;i<pt.length;i++){const p=a.pl[a.idxD(d0+(cum[i]+cum[i-1])/2/tot*(d1-d0))];
    segs+=`<line x1="${f(pt[i-1][0])}" y1="${f(pt[i-1][1])}" x2="${f(pt[i][0])}" y2="${f(pt[i][1])}" stroke="${a.couleurDe(p)}"/>`;}
  const[x0,y0]=pt[0],[x1,y1]=pt[pt.length-1],boucle=Math.hypot(x1-x0,y1-y0)<14,lieu=String(se.lieu||'').split(',')[0].trim();
  return `<svg viewBox="0 0 ${W} ${Hh}" class="fs-trace-svg" role="img" aria-label="Tracé de la sortie${lieu?' à '+lieu:''}, coloré selon l'allure : plus le trait est foncé, plus tu allais vite">`
    +`<path d="M${pt.map(p=>f(p[0])+','+f(p[1])).join('L')}" fill="none" stroke="#ECECEF" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`
    +`<g stroke-width="5.5" stroke-linecap="round">${segs}</g><circle cx="${f(x0)}" cy="${f(y0)}" r="6.5" fill="#fff" stroke="#18181B" stroke-width="3"/>`
    +`<circle cx="${f(x1)}" cy="${f(y1)}" r="${boucle?3.5:6.5}" fill="#18181B"/></svg>`
    +`<div class="fs-leg"><div><p class="ac-lb">Allure</p><div class="fs-leg-r"><span class="fs-leg-b" aria-hidden="true"></span><span class="fs-leg-v">`
    +`<span class="ac-n">${fA(a.dom.rapide)}</span><span class="ac-lb">plus foncé, plus rapide</span><span class="ac-n">${fA(a.dom.lent)}</span></span></div></div>`
    +`<div class="fs-leg-p"><p><span class="fs-pt dep" aria-hidden="true"></span>Départ</p><p><span class="fs-pt arr" aria-hidden="true"></span>Arrivée</p></div></div>`;}
function zonesFiche(Z){const zf=window.ZONES_FC||[],col=['var(--z1)','var(--z2)','var(--z3)','var(--z4)','var(--z5)'],pc=x=>Math.round(x*100)+' %';
  const v=Z.map((z,i)=>({z:z.z,nom:String(z.nom||'').toLowerCase(),part:z.part,c:col[i]||col[4],b:String((zf[i]||{}).bpm||'').replace(/^<\s*/,'moins de ').replace(/^>\s*/,'plus de ').replace(/\s*-\s*/,'–')})).filter(z=>z.part>=.005);
  return `<div class="fs-zbar" role="img" aria-label="Temps par zone cardiaque : ${v.map(z=>z.z+' '+pc(z.part)).join(', ')}">${v.map(z=>`<span style="width:${(z.part*100).toFixed(1)}%;background:${z.c}"></span>`).join('')}</div>`
    +`<div class="fs-zl">${v.map(z=>`<div class="fs-zr"><span class="fs-zc" style="background:${z.c}" aria-hidden="true"></span><p>${z.z} ${z.nom}${z.b?` <span class="fs-zb">· ${z.b}</span>`:''}</p><p class="ac-n">${pc(z.part)}</p></div>`).join('')}</div>`;}
function ficheDetail(cle){return charge(cle).then(rw=>{if(!document.querySelector(`.fs[data-cle="${cle}"]`))return;
  const se=seanceDe(cle,rw),a=analyse(se),$=id=>document.getElementById(id),s=trouve(cle)||{};
  const q=$('fs-quand');if(q&&rw.debut){const dt=new Date(rw.debut),lieu=String(rw.lieu||'').split(',')[0].trim();
    q.textContent=leJour(s.date||rw.debut).replace(/^./,c=>c.toUpperCase())+` ${dt.getFullYear()} · ${dt.getHours()}:${pad(dt.getMinutes())}`+(lieu?` · ${lieu}`:'');}
  const pl=$('fs-plus');if(pl){const x=[],r=se.realise;if(r.fc_max)x.push(`FC max ${r.fc_max}`);if(se.resume&&se.resume.elapsed_time)x.push(`${hms(se.resume.elapsed_time)} écoulé`);
    const mc=METEO[(se.meteo||{}).condition];if(mc)x.push(mc);pl.textContent=x.join(' · ');}
  const tr=$('fs-trace');if(tr&&se.trace&&se.trace.length>1){tr.querySelector('.fs-trace-z').innerHTML=traceFiche(se,a);tr.hidden=false;
    if(se.carto3d&&typeof CP!=='undefined'&&!tr.querySelector('.fs-3d'))tr.insertAdjacentHTML('beforeend',`<button type="button" class="ac-btn ac-btn-2 dos-carte fs-3d" onclick="CP.seance('${cle}',this)">${_acIco('carte',20)}<span class="dos-carte-t"><span>Voir en 3D</span><span class="dos-carte-s">Carte en relief, allure, cœur, côtes et descentes, survol</span></span></button>`);}
  const km=$('fs-km');if(km&&!km.dataset.ok){const sp=a.splits.filter(x=>x.dist>=.95).map(x=>({n:x.n,p:x.p,fc:x.fc}));
    if(sp.length){km.innerHTML=_fsKm(sp,se.cible,a.src==='tours'?'Tours de la montre':'Calculé sur le tracé');km.hidden=false;km.dataset.ok='1';}}
  const z=$('fs-zones');if(z&&a.zones.some(x=>x.part>0)){z.innerHTML=zonesFiche(a.zones);z.hidden=false;}})
  .catch(e=>console.warn('fiche',e));}
function vu(cle){const d=derniere();if(!cle||!d||d.cle!==cle)return;try{localStorage.setItem('rs_vu',cle);}catch(e){}}
/* carte « Le coach a analysé ta séance » en tête de l'Accueil (lot 5) : la dernière séance qui a un Rewind,
   tant qu'elle a moins de 8 jours. Chiffres du réalisé, verdict du coach (repris de la revue), prévu face
   au réalisé calculé (allure, FC, distance), « Lire l'analyse » (la fiche) et « Revoir » (le Rewind). */
function carte(){const el=document.getElementById('ac-coach');if(!el)return;const d=derniere();
  const _age=d&&d.s.date?(Date.now()-jd(d.s.date))/864e5:null;if(_age==null||_age>7.5||_age<-1){el.hidden=true;el.innerHTML='';return;}
  const s=d.s,r=s.realise||{},[w,i]=d.cle.split('-'),t0=titreSeance(s),mt=t0.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  const titre=mt?mt[1]:t0,note=mt?mt[2].charAt(0).toUpperCase()+mt[2].slice(1):'',km=+r.km,al=String(r.allure||'').match(/^(\d+:\d\d)/);
  const ch=[['Distance',km>0?fN(km,2):null,'km'],['Allure',al?al[1]:null,'/km'],['Temps',r.temps||null,'']].filter(x=>x[1]);
  el.innerHTML=`<div class="ac-coach-t"><span class="ac-coach-ico" aria-hidden="true">${_acIco('rewind',20)}</span>`
    +`<div class="ac-min"><p class="ac-coach-h" id="ac-coach-h">Le coach a analysé ta séance</p><p class="ac-lb" id="ac-coach-quand">${_acEsc(leJour(s.date))}</p></div></div>`
    +`<h2 class="ac-coach-titre" id="ac-coach-titre">${_acEsc(titre)}</h2>${note?`<p class="ac-coach-note">${_acEsc(note)}</p>`:''}`
    +`<div class="ac-chiffres">${ch.map(x=>`<div><p class="ac-lb">${x[0]}</p><p class="ac-n ac-n28">${_acEsc(x[1])}${x[2]?`<span class="ac-u">${x[2]}</span>`:''}</p></div>`).join('')}</div>`
    +`<p class="ac-coach-verdict" id="ac-coach-verdict"></p><div class="ac-puces" id="ac-coach-puces"></div>`
    +`<div class="ac-coach-btns"><button type="button" class="ac-btn ac-btn-o" onclick="ouvrirSeance('${w}',${i})">Lire l'analyse</button>`
    +`<button type="button" class="ac-btn ac-btn-2" aria-label="Revoir ma séance en animation" onclick="rsOuvrir('${d.cle}',0,this)">${_acIco('play',18)}Revoir</button></div>`;
  el.hidden=false;
  charge(d.cle).then(rw=>{const se=seanceDe(d.cle,rw),q=document.getElementById('ac-coach-quand'),v=document.getElementById('ac-coach-verdict'),P=document.getElementById('ac-coach-puces');
    if(q&&rw.debut){const dt=new Date(rw.debut),a=new Date(),hier=new Date(a);hier.setDate(a.getDate()-1);const meme=(x,y)=>x.toDateString()===y.toDateString();
      const hm=`${dt.getHours()}:${String(dt.getMinutes()).padStart(2,'0')}`,lieu=String(rw.lieu||'').split(',')[0].trim();
      q.textContent=(meme(dt,a)?'Aujourd’hui':meme(dt,hier)?'Hier':leJour(s.date).replace(/^./,c=>c.toUpperCase()))+` à ${hm}`+(lieu?` · ${lieu}`:'');}
    if(v){const t=(rw.coach&&rw.coach.verdict)||'';if(t){v.innerHTML=t;/* build 308 : sur l'Accueil, la première phrase seulement (le texte complet est dans la fiche) */const tx=v.textContent.trim(),ph=tx.match(/^.{20,220}?[.!?](?=\s|$)/);if(ph&&ph[0].length<tx.length)v.textContent=ph[0];}else v.remove();}
    if(P){const rows=prevu(se);P.innerHTML=['Allure','FC','Distance'].map(n=>rows.find(x=>x.nom===n)).filter(x=>x&&x.etat&&!/NaN|undefined|Infinity/.test(String(x.ecart)+x.reel)).map(x=>x.etat==='ok'
      ?`<span class="ac-puce ok">${_acIco('check',13)}${x.nom} dans la cible</span>`
      :`<span class="ac-puce wa">${x.nom==='FC'&&se.realise.fc_moy?`FC ${se.realise.fc_moy} · ${x.ecart}`:`${x.nom} ${x.ecart}`}</span>`).join('');}})
  .catch(e=>{console.warn('carte du coach',e);const v=document.getElementById('ac-coach-verdict');if(v)v.remove();});}
/* « Où j'en suis » dans le Cockpit (lot 5) : les 5 courbes de la feuille, en une ligne chacune avec leur verdict et une mini-courbe */
function spark(o){if(!o||!o.vals||!o.vals.length)return '';const W=96,Hh=34,p=3,v=o.vals.map(x=>x==null?null:+x),ok=v.filter(x=>x!=null);if(!ok.length)return '';
  if(o.t==='b'){const mx=o.max||Math.max(...ok,1),n=v.length,bw=(W-2)/n;return `<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" aria-hidden="true"><g fill="var(--primary)">`
    +v.map((x,i)=>{const h=x?Math.max(1.5,x/mx*Hh):1.5,pale=(o.pale||[]).includes(i);return `<rect x="${(1+i*bw+bw*.15).toFixed(1)}" y="${(Hh-h).toFixed(1)}" width="${(bw*.7).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5"${x?'':' fill="#D4D4D8"'}${pale?' fill-opacity=".35"':''}/>`;}).join('')+'</g></svg>';}
  const mn=Math.min(...ok),mx=Math.max(...ok),pts=[];v.forEach((x,i)=>{if(x==null)return;let t=(x-mn)/((mx-mn)||1);if(o.inverse)t=1-t;pts.push([p+i*(W-2*p)/Math.max(1,v.length-1),Hh-p-t*(Hh-2*p),i]);});
  const d='M'+pts.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join('L'),der=pts[pts.length-1];
  return `<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" aria-hidden="true"><path d="${d}" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"${pts.length<3?' stroke-dasharray="3 3"':''}/>`
    +pts.filter(q=>(o.creux||[]).includes(q[2])&&q!==der).map(q=>`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3" fill="#fff" stroke="var(--primary)" stroke-width="1.6"/>`).join('')
    +`<circle cx="${der[0].toFixed(1)}" cy="${der[1].toFixed(1)}" r="3.2" fill="var(--primary)"/></svg>`;}
function ouCarte(){const box=document.getElementById('ck-ou-liste');if(!box)return Promise.resolve();
  return textesPrets().then(()=>{_ouRec=[];_ouSer=[];try{construitOu(document.createElement('div'));}catch(e){console.warn('Où j\'en suis',e);}const R=_ouRec||[];_ouRec=null;_ouSer=[];
    if(!R.length){box.innerHTML='<p class="ac-lb">Pas encore assez de séances pour un verdict.</p>';return;}
    const cl={progresse:'ok',recule:'wa'};
    box.innerHTML=R.map(o=>`<button type="button" class="ck-ou-r" onclick="ouJenSuis()"><span class="ac-min"><span class="ck-ou-t"><span class="ck-ou-n">${o.titre.replace(/ par semaine$/,'').replace(/ des sorties longues$/,'')}</span><span class="ac-puce ${cl[o.v.cle]||'ne'}">${o.v.txt}</span></span>`
      +`<span class="ck-ou-l">${o.lecture}</span></span>${spark(o.s)}</button>`).join('');});}
return {ouvrir,bouton,carte,prevuDe,cibleFiche,ficheDetail,ouCarte,ou:()=>OU.ouvre(),dispo};
})();
function rsOuvrir(cle,depuis,ouvreur){return RS.ouvrir(cle,depuis,ouvreur);}
function rsBouton(num,id){return RS?RS.bouton(num,id):'';}
function ouJenSuis(){RS.ou();}
try{RS.carte();}catch(e){console.warn('carte du coach',e);}
/* ===== LE PARCOURS (build 292) — carte 3D d'une course, profil, pentes, type de sol ==================
   Ouvert depuis le dossier de course (« Explorer le parcours » : CP.ouvrir(id, bouton)).
   Données : data/carto-<trace>.json (scripts/carto_course.py : trace tous les 25 m) quand le dossier en
   déclare une ; sinon le profil du dossier (profil_pts), sans carte. Réglages : DOSSIERS[id].carto
   (heure de départ, temps visé, ravitos en km officiels, repères en km de la trace, source du sol).
   Pente : altitude lissée sur 175 m, pente sur 200 m (les passages de 50 m ou moins prennent la classe voisine). Heures de passage : modèle km-effort des dossiers
   (1 km + 100 m de D+ = 1 km-effort), réparti sur le temps visé.
   Sol « osm » : une requête Overpass depuis le téléphone au premier affichage, gardée dans localStorage
   (cp_sol_<trace>_<n>) ; chaque point prend le chemin OpenStreetMap le plus proche et le mieux aligné
   (30 m au plus). Sol « bitume » : déclaré par le dossier.
   Carte : MapLibre GL 5 (src/vendor, chargé à la demande, hors pré-cache), relief AWS Terrain Tiles
   (terrarium), fonds OpenStreetMap, OpenTopoMap, Esri. Hors connexion : tracé sur fond uni, profil,
   pentes et points clés. Survol pas à pas sous « réduire les animations ».
   La séance en 3D (build 297) : le même écran ouvert sur une séance qui a un Rewind (CP.seance(cle, bouton,
   apres) ; boutons « Voir en 3D » de l'image « Le tracé » du Rewind et de la fiche). Données :
   data/carto-seance-<cle>.json (scripts/carto_seance.py) : le tracé du Rewind, masqué de 300 m à chaque bout,
   reconverti en coordonnées, avec l'altitude, le temps, la vitesse et la FC des flux Strava (500 points).
   Tracé coloré par pente, allure (5 classes entre les 5 % les plus rapides et les 5 % les plus lents de la
   sortie), zone de FC (ZONES_FC) ou sol ; lecture du profil avec l'allure et la FC réelles ; côtes et descentes
   avec leur temps en mouvement, leur allure et leur FC moyenne ; pas d'heures de passage. */
var CP=(function(){
  'use strict';
  var PAS=25,DEM='https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png',
      OVERPASS=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
  var M=null,ID=null,MAP=null,OUVREUR=null,MODE='pente',FOND='plan',VUE='3d',EXA=1.5,CUR=0,SURV=null,
      MK=[],KMK=[],CURMK=null,LIB=null,SOLE='',PW=0,GLISSE=false,APRES=null;
  var MODES={course:['pente','sol'],seance:['pente','allure','fc','sol']};
  var PENTES=[
    {k:'d2',max:-10,l:'Descente raide',r:'au-delà de −10 %'},
    {k:'d1',max:-3,l:'Descente',r:'−10 à −3 %'},
    {k:'p',max:3,l:'Roulant',r:'−3 à +3 %'},
    {k:'m1',max:7,l:'Montée',r:'+3 à +7 %'},
    {k:'m2',max:12,l:'Raide, à marcher',r:'+7 à +12 %'},
    {k:'m3',max:1e9,l:'Très raide',r:'au-delà de +12 %'}];
  var SOLS=[{k:'b',l:'Route, bitume',c:'Route'},{k:'c',l:'Chemin large',c:'Chemin'},{k:'s',l:'Sentier',c:'Sentier'},
            {k:'e',l:'Escaliers',c:'Escaliers'},{k:'x',l:'Non renseigné',c:'—'}];
  var VAR_SOL={b:'bitume',c:'chemin',s:'sentier',e:'escalier',x:'inconnu'};

  /* ---------- outils ---------- */
  function coul(v){var c='';try{c=getComputedStyle(document.documentElement).getPropertyValue(v).trim();}catch(e){}return c||'#A1A1AA';}
  function cPente(k){return coul('--pente-'+k);}
  function cSol(k){return coul('--sol-'+(VAR_SOL[k]||'inconnu'));}
  function classePente(s){for(var i=0;i<PENTES.length;i++)if(s<PENTES[i].max)return PENTES[i].k;return 'm3';}
  function nb(v,d){return _acNb(v,d);}
  function signe(v,d){var f=Math.pow(10,d||0),r=Math.round(v*f)/f;return (r<0?'−':r>0?'+':'')+nb(Math.abs(r),d);}
  function hm(min){min=Math.max(0,Math.round(min));var h=Math.floor(min/60),m=min%60;return h+' h '+(m<10?'0':'')+m;}
  function heure(dep,min){var p=String(dep||'0:00').split(':'),t=(+p[0])*60+(+p[1]||0)+Math.round(min);t=((t%1440)+1440)%1440;return hm(t);}
  function decode(a){var o=new Array(a.length),v=0;for(var i=0;i<a.length;i++){v+=a[i];o[i]=v;}return o;}
  function idx(m,km){return Math.max(0,Math.min(m.n-1,Math.round(km*1000/PAS)));}
  function cl(i){return MODE==='sol'?((M.sol&&M.sol[i])||'x'):MODE==='allure'?M.clsA[i]:MODE==='fc'?M.clsF[i]:M.cls[i];}
  function col(k){return MODE==='sol'?cSol(k):MODE==='allure'?coul('--allure-'+k.slice(1)):MODE==='fc'?coul('--z'+k.slice(1)):cPente(k);}
  function seance(){return !!(M&&M.k==='seance');}
  function kmDe(i){return ((M.off||0)+M.dist[i])/1000;}
  function idxReel(km){return idx(M,km-(M.off||0)/1000);}
  function mmss(s){s=Math.max(0,Math.round(s));var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+(m<10?'0':''):'')+m+':'+(x<10?'0':'')+x;}
  function fAll(p){return p==null?'—':mmss(p);}
  function solDe(k){for(var i=0;i<SOLS.length;i++)if(SOLS[i].k===k)return SOLS[i];return SOLS[4];}
  function reduit(){return typeof _reduceMotion==='function'&&_reduceMotion();}

  /* ---------- modèle : trace, pentes, D+, heures, montées, points clés ---------- */
  function charger(id){
    var D=DOSSIERS[id],C=D.carto||{};
    var p=C.trace?fetch('data/carto-'+C.trace+'.json').then(function(r){if(!r.ok)throw new Error('carto '+r.status);return r.json();}):Promise.resolve(null);
    return p.then(function(T){return construire(id,D,C,T);});
  }
  /* séance : un faux dossier (titre de la séance, sol OpenStreetMap, ni ravito ni heure de passage) */
  function chargerSeance(cle,D,C){
    var v=(window.CHANGELOG&&CHANGELOG[0]&&CHANGELOG[0].build)||'';
    return fetch('data/carto-'+C.trace+'.json?v='+v).then(function(r){if(!r.ok)throw new Error('carto '+r.status);return r.json();})
      .then(function(T){var m=construire(cle,D,C,T);flux(m,T);return m;});
  }
  /* allure, FC et temps en mouvement de chaque point ; classes d'allure et de zone de FC */
  function flux(m,T){
    var n=m.n,i,t=decode(T.t),v=decode(T.v).map(function(x){return x/100;}),fc=decode(T.fc);
    var vl=v.map(function(_,i){var s=0,c=0;for(var k=-1;k<=1;k++){var j=i+k;if(j>=0&&j<n){s+=v[j];c++;}}return s/c;});
    var pl=vl.map(function(x){return x>.5?1000/x:null;}),mov=[0];
    for(i=1;i<n;i++){var dt=t[i]-t[i-1],dd=m.dist[i]-m.dist[i-1];
      /* un arrêt (feu, pause : plus de 20 s sur le tronçon à moins de 0,6 m/s) ou un saut du GPS (plus de 7 m/s,
         sous 2:23/km : tunnel, pont) : on garde le temps qu'aurait pris le tronçon à l'allure d'à côté */
      if((dt>20&&dd/dt<.6)||dt<=0||dd/dt>7){var w=[];for(var k=Math.max(0,i-3);k<=Math.min(n-1,i+3);k++)if(v[k]>1)w.push(v[k]);w.sort(function(a,b){return a-b;});
        var vr=w.length?w[w.length>>1]:2.5;dt=dd/Math.max(1.2,Math.min(6,vr));}
      mov.push(mov[i-1]+Math.max(0,dt));}
    var ps=pl.filter(function(x){return x!=null;}).sort(function(a,b){return a-b;}),q=function(f){return ps[Math.round(f*(ps.length-1))];};
    var lo=ps.length?q(.05):300,hi=ps.length?q(.95):420;if(hi-lo<25){var mid=(lo+hi)/2;lo=mid-12.5;hi=mid+12.5;}
    var r5=function(x){return Math.round(x/5)*5;},e=[0,1,2,3,4,5].map(function(j){return r5(lo+(hi-lo)*j/5);});
    m.binsA=[0,1,2,3,4].map(function(j){return {k:'a'+(5-j),l:(j===0?'Plus vite que '+mmss(e[1]):j===4?'Plus lent que '+mmss(e[4]):mmss(e[j])+' à '+mmss(e[j+1]))+' /km',r:''};});
    m.clsA=pl.map(function(p){if(p==null)return 'a1';for(var j=1;j<5;j++)if(p<e[j])return 'a'+(6-j);return 'a1';});
    var Z=(window.ZONES_FC||[]).map(function(z,j){var b=String(z.bpm||'').match(/\d+/g)||[],lo=/^</.test(z.bpm)?0:+(b[0]||0),hi=/^</.test(z.bpm)?+(b[0]||0):+(b[1]||999);
      return {k:'z'+(j+1),l:z.z+' · '+z.nom,r:String(z.bpm||'').replace(/^<\s*/,'moins de ').replace(/\s*-\s*/,'–')+' bpm',lo:lo,hi:j===4?999:hi};});
    m.binsF=Z;m.clsF=fc.map(function(x){for(var j=0;j<Z.length;j++)if(x<Z[j].hi)return Z[j].k;return 'z5';});
    m.t=t;m.v=v;m.fc=fc;m.pl=pl;m.mov=mov;m.chrono=mov.map(function(x){return t[0]+x;});
    m.bosses.forEach(function(b){var d=m.mov[b.b]-m.mov[b.a],sh=0,sw=0;
      for(var k=b.a+1;k<=b.b;k++){var w=m.mov[k]-m.mov[k-1];sw+=w;sh+=w*(fc[k]+fc[k-1])/2;}
      b.dur=d;b.pace=b.len>0?d/(b.len/1000):null;b.fcm=sw?Math.round(sh/sw):null;});
    m.points=points(m);
  }
  function construire(id,D,C,T){
    var lat=null,lon=null,ele=[],n,L,i;
    if(T){lat=decode(T.lat).map(function(v){return v/1e5;});lon=decode(T.lon).map(function(v){return v/1e5;});
      ele=decode(T.ele).map(function(v){return v/10;});n=T.n;L=T.km*1000;}
    else{var P=D.profil_pts||[0,0];L=(D.profil_dist||1)*1000;n=Math.floor(L/PAS)+1;
      for(i=0;i<n;i++){var x=Math.min(1,i*PAS/L)*(P.length-1),j=Math.min(P.length-2,Math.floor(x)),t=x-j;ele.push(P[j]+(P[j+1]-P[j])*t);}}
    var dist=[];for(i=0;i<n;i++)dist.push(Math.min(i*PAS,L));if(T)dist[n-1]=L;else L=dist[n-1];
    var lisse=function(w){return ele.map(function(_,i){var s=0,c=0;for(var k=-w;k<=w;k++){var j=i+k;if(j>=0&&j<n){s+=ele[j];c++;}}return s/c;});};
    var es=lisse(2),e3=lisse(3);
    var pente=e3.map(function(_,i){var a=Math.max(0,i-4),b=Math.min(n-1,i+4);return dist[b]>dist[a]?(e3[b]-e3[a])/(dist[b]-dist[a])*100:0;});
    var cls=pente.map(classePente),runs=[],r0=0;
    for(i=1;i<=n;i++)if(i===n||cls[i]!==cls[r0]){runs.push([r0,i]);r0=i;}
    runs.forEach(function(R,k){if(R[1]-R[0]<=2&&k>0)for(var z=R[0];z<R[1];z++)cls[z]=cls[R[0]-1];});
    var dp=[0],dm=[0];for(i=1;i<n;i++){var d=es[i]-es[i-1];dp.push(dp[i-1]+(d>0?d:0));dm.push(dm[i-1]+(d<0?-d:0));}
    var eff=dist.map(function(x,i){return x/1000+dp[i]/100;}),cible=C.cible_min||0;
    var m={id:id,k:C.seance?'seance':'course',off:(T&&T.d0)||0,D:D,C:C,n:n,L:L,lat:lat,lon:lon,ele:es,dist:dist,pente:pente,dp:dp,dm:dm,
      tps:eff.map(function(e){return cible?cible*e/eff[n-1]:0;}),cls:cls,sol:C.terrain==='bitume'?new Array(n+1).join('b'):null,solDate:''};
    m.zmin=Math.min.apply(null,es);m.zmax=Math.max.apply(null,es);
    m.bosses=bosses(m);
    m.sections=(D.segments||[]).map(function(s,k){var r=/km\s*([\d,.]+)\s*→\s*([\d,.]+)/.exec(s.km||'');if(!r)return null;
      return {n:k+1,t:_sansEmoji(s.t).replace(/^\d+\s*·\s*/,''),a:parseFloat(r[1].replace(',','.')),b:parseFloat(r[2].replace(',','.'))};}).filter(Boolean);
    m.points=points(m);
    return m;
  }
  /* Montées et descentes : on suit l'altitude lissée depuis un creux (ou une crête) et on s'arrête quand elle
     redescend (remonte) de plus de 8 m ; on garde les montées d'au moins 40 m à 4 % de moyenne et les
     descentes d'au moins 60 m à 5 % (12 m à 1 % sur une course plate, moins de 300 m de D+). */
  function bosses(m){
    var e=m.ele,d=m.dist,n=m.n,plat=m.dp[n-1]<300,out=[];
    if(m.C.seance&&plat)return bossesPlat(m);
    function cherche(sg,seuil,pmin){var i=0;
      while(i<n-1){var s=i,pk=i,j=i;
        while(j<n-1){j++;var v=sg*e[j];if(v>sg*e[pk])pk=j;if(sg*e[pk]-v>8)break;if(v<sg*e[s]){s=j;pk=j;}}
        var g=sg*(e[pk]-e[s]),len=d[pk]-d[s];
        if(g>=seuil&&len>0&&g/len*100>=pmin){var mx=0;for(var k=s;k<=pk;k++)mx=Math.max(mx,sg*m.pente[k]);
          out.push({type:sg>0?'montee':'descente',a:s,b:pk,g:g,len:len,moy:g/len*100,max:mx});}
        if(j>=n-1)break;i=pk>i?pk:j;}}
    cherche(1,plat?12:40,plat?1:4);cherche(-1,plat?12:60,plat?1:5);
    return out.sort(function(x,y){return x.a-y.a;});
  }
  /* séance plate (moins de 300 m de D+, en ville) : la recherche par creux et crêtes avale les petites rampes dans
     de longs faux plats. On prend les passages où la pente sur 200 m dépasse 1,5 % (deux passages à moins de 75 m
     l'un de l'autre n'en font qu'un), bornés au creux et à la crête voisins : une côte (ou une descente) compte à
     partir de 3 m de dénivelé sur au moins 100 m (rampes, ponts, quais). */
  function bossesPlat(m){
    var n=m.n,e=m.ele,d=m.dist,p=m.pente,out=[];
    [1,-1].forEach(function(sg){var r=[],i=0,k;
      while(i<n){if(sg*p[i]>=1.5){var j=i;while(j+1<n&&sg*p[j+1]>=1.5)j++;
          if(r.length&&i-r[r.length-1][1]<=3)r[r.length-1][1]=j;else r.push([i,j]);i=j+1;}else i++;}
      r.forEach(function(R){var a2=Math.max(0,R[0]-2),b2=Math.min(n-1,R[1]+2),lo=a2;
        for(k=a2;k<=b2;k++)if(sg*e[k]<sg*e[lo])lo=k;var hi=lo;for(k=lo;k<=b2;k++)if(sg*e[k]>sg*e[hi])hi=k;
        var g=sg*(e[hi]-e[lo]),len=d[hi]-d[lo];
        if(g>=3&&len>=100){var mx=0;for(k=lo;k<=hi;k++)mx=Math.max(mx,sg*p[k]);
          out.push({type:sg>0?'montee':'descente',a:lo,b:hi,g:g,len:len,moy:g/len*100,max:mx});}});});
    return out.sort(function(x,y){return x.a-y.a;});
  }
  function points(m){
    var C=m.C,ech=C.km_officiel?(m.L/1000)/C.km_officiel:1,out=[],nm=0,nd=0,sc=!!C.seance;
    out.push({k:'depart',i:0,t:sc?'Début du tracé':'Départ',s:sc?'les '+(C.masque||300)+' premiers mètres sont masqués':C.depart_nom||''});
    (C.ravitos||[]).forEach(function(r){out.push({k:'ravito',i:idx(m,r[0]*ech),t:(r[1]&&r[1]!=='Ravito')?'Ravito de '+r[1]:'Ravito du km '+nb(r[0],0),
      s:(r[2]||'')+(C.km_officiel?(r[2]?' · ':'')+'km '+nb(r[0],0)+' officiel':''),nom:(r[1]&&r[1]!=='Ravito')?r[1]:'R'});});
    (C.reperes||[]).forEach(function(r){out.push({k:'repere',i:idx(m,r[0]),t:r[1],s:r[2]||'',nom:r[1]});});
    m.bosses.forEach(function(b){var mo=b.type==='montee';
      out.push({k:b.type,i:b.a,j:b.b,t:(sc?(mo?'Côte ':'Descente '):(mo?'Montée ':'Descente '))+(mo?++nm:++nd),
        s:(mo?'+':'−')+nb(b.g,0)+' m sur '+nb(b.len/1000,sc?2:1)+' km · '+nb(b.moy,1)+' % de moyenne'+(sc?'':', '+nb(b.max,0)+' % au plus fort')
          +(sc&&b.dur!=null?' · '+fAll(b.pace)+' /km'+(b.fcm?' · FC '+b.fcm:''):''),
        dur:b.dur,pace:b.pace,fcm:b.fcm});});
    out.push({k:'arrivee',i:m.n-1,t:sc?'Fin du tracé':'Arrivée',s:sc?'les '+(C.masque||300)+' derniers mètres sont masqués':C.arrivee_nom||''});
    var ordre={depart:0,ravito:1,repere:2,montee:3,descente:3,arrivee:9};
    return out.sort(function(a,b){return a.i-b.i||ordre[a.k]-ordre[b.k];});
  }

  /* ---------- sol depuis OpenStreetMap (Overpass) ---------- */
  function cleSol(m){return 'cp_sol_'+m.C.trace+'_'+m.n;}
  function solCache(m){try{var c=JSON.parse(localStorage.getItem(cleSol(m))||'null');return c&&c.codes&&c.codes.length===m.n?c:null;}catch(e){return null;}}
  function solTags(t){t=t||{};var h=t.highway||'',s=String(t.surface||'').toLowerCase();
    var dur=/^(asphalt|paved|concrete|concrete:plates|concrete:lanes|paving_stones|sett|cobblestone|unhewn_cobblestone|chipseal|metal|wood)$/.test(s),
        gravier=/^(gravel|fine_gravel|compacted|pebblestone)$/.test(s),
        meuble=gravier||/^(unpaved|ground|dirt|earth|grass|mud|sand|rock|roots|woodchips)$/.test(s);
    if(h==='steps')return 'e';
    if(h==='track')return dur?'b':'c';
    if(h==='path'||h==='bridleway')return dur?'b':gravier?'c':'s';
    if(h==='footway'||h==='cycleway'||h==='pedestrian')return meuble?(gravier?'c':'s'):'b';
    if(h)return meuble?'c':'b';
    return 'x';}
  function classer(m,ways){
    var mid=Math.floor(m.n/2),lat0=m.lat[mid],lon0=m.lon[mid],kx=Math.cos(lat0*Math.PI/180)*111320,ky=110540,T=50,G={},segs=[];
    function X(v){return (v-lon0)*kx;}function Y(v){return (v-lat0)*ky;}
    (ways||[]).forEach(function(w){var g=w&&w.geometry;if(!g||g.length<2)return;var c=solTags(w.tags);
      for(var i=1;i<g.length;i++){var a=g[i-1],b=g[i];if(!a||!b)continue;
        var s={x1:X(a.lon),y1:Y(a.lat),x2:X(b.lon),y2:Y(b.lat),c:c},k=segs.push(s)-1;
        var gx1=Math.floor((Math.min(s.x1,s.x2)-30)/T),gx2=Math.floor((Math.max(s.x1,s.x2)+30)/T),
            gy1=Math.floor((Math.min(s.y1,s.y2)-30)/T),gy2=Math.floor((Math.max(s.y1,s.y2)+30)/T);
        if((gx2-gx1)*(gy2-gy1)>4000)continue;
        for(var gx=gx1;gx<=gx2;gx++)for(var gy=gy1;gy<=gy2;gy++)(G[gx+':'+gy]||(G[gx+':'+gy]=[])).push(k);}});
    var out=[];
    for(var i=0;i<m.n;i++){var px=X(m.lon[i]),py=Y(m.lat[i]),a=Math.max(0,i-1),b=Math.min(m.n-1,i+1),
        dx=X(m.lon[b])-X(m.lon[a]),dy=Y(m.lat[b])-Y(m.lat[a]),dl=Math.sqrt(dx*dx+dy*dy)||1,
        L=G[Math.floor(px/T)+':'+Math.floor(py/T)]||[],best=null,bs=1e9;
      for(var q=0;q<L.length;q++){var s=segs[L[q]],vx=s.x2-s.x1,vy=s.y2-s.y1,v2=vx*vx+vy*vy,
          t=v2?((px-s.x1)*vx+(py-s.y1)*vy)/v2:0;t=Math.max(0,Math.min(1,t));
        var ex=px-(s.x1+t*vx),ey=py-(s.y1+t*vy),dd=Math.sqrt(ex*ex+ey*ey);if(dd>30)continue;
        var cos=v2?Math.abs(dx*vx+dy*vy)/(dl*Math.sqrt(v2)):1,sc=dd+25*(1-cos);if(sc<bs){bs=sc;best=s;}}
      out.push(best?best.c:'x');}
    /* lissage : un tronçon isolé de 50 m au plus (150 m pour « non renseigné ») entre deux tronçons du même
       sol prend ce sol ; les escaliers restent, même courts */
    var runs=[],r0=0;for(i=1;i<=out.length;i++)if(i===out.length||out[i]!==out[r0]){runs.push([r0,i,out[r0]]);r0=i;}
    for(var k=1;k<runs.length-1;k++){var R=runs[k],lg=R[1]-R[0];
      if(R[2]!=='e'&&lg<=(R[2]==='x'?6:2)&&runs[k-1][2]===runs[k+1][2]){for(var z=R[0];z<R[1];z++)out[z]=runs[k-1][2];R[2]=runs[k-1][2];}}
    return out.join('');
  }
  function solOSM(m){
    var pts=[];for(var i=0;i<m.n;i+=2)pts.push(m.lat[i].toFixed(5)+','+m.lon[i].toFixed(5));
    if((m.n-1)%2)pts.push(m.lat[m.n-1].toFixed(5)+','+m.lon[m.n-1].toFixed(5));
    var q='[out:json][timeout:90];way(around:30,'+pts.join(',')+')[highway];out tags geom;';
    function essai(k){
      var ac=(typeof AbortController!=='undefined')?new AbortController():null,to=setTimeout(function(){if(ac)ac.abort();},75000);
      return fetch(OVERPASS[k],{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ac?ac.signal:undefined})
        .then(function(r){clearTimeout(to);if(!r.ok)throw new Error('Overpass '+r.status);return r.json();})
        .catch(function(e){clearTimeout(to);if(k+1<OVERPASS.length)return essai(k+1);throw e;});}
    return essai(0).then(function(j){
      var codes=classer(m,j.elements||[]),c={codes:codes,date:new Date().toLocaleDateString('fr-FR')};
      if(codes.replace(/x/g,'').length<m.n*.2)throw new Error('trop peu de chemins trouvés');
      try{localStorage.setItem(cleSol(m),JSON.stringify(c));}catch(e){}return c;});
  }
  function chargerSol(force){
    if(!M||M.C.terrain!=='osm'||!M.lat)return;
    if(!force){var c=solCache(M);if(c){M.sol=c.codes;M.solDate=c.date;SOLE='';majSol();return;}}
    if(navigator.onLine===false){SOLE='horsligne';majSol();return;}
    SOLE='charge';majSol();var m=M;
    solOSM(m).then(function(c){if(M!==m)return;M.sol=c.codes;M.solDate=c.date;SOLE='';majSol();})
      .catch(function(e){if(M!==m)return;console.warn('Parcours : sol OSM',e);SOLE='erreur';majSol();});
  }
  function majSol(){if(!M)return;legende();lecture();if(MODE==='sol'){profil();traceCarte();}}

  /* ---------- écran ---------- */
  function squelette(D){
    var trace=!!(D.carto&&D.carto.trace),sc=!!(D.carto&&D.carto.seance),
        LM={pente:'Pente',allure:'Allure',fc:'FC',sol:'Sol'};
    return '<header class="cp-tete"><button type="button" class="cp-fermer" aria-label="'+(sc?'Fermer la séance en 3D':'Fermer le parcours')+'" onclick="CP.fermer()">'+_acIco('croix',20)+'</button>'
      +'<div class="cp-titres"><p class="ac-lb">'+(sc?_acEsc(D.quand||'La séance en 3D'):'Le parcours')+'</p><h2 id="cp-t">'+_acEsc(_sansEmoji(D.nom))+'</h2><p class="cp-chif" id="cp-chif"></p></div></header>'
      +'<div class="cp-corps">'
      +(trace?'<div class="cp-zone"><div id="cp-map" class="cp-map" role="region" aria-label="Carte du parcours"></div>'
          +'<div class="cp-vue"><div class="cp-seg" role="group" aria-label="Vue de la carte">'
          +'<button type="button" data-vue="3d" aria-pressed="true" onclick="CP.vue(\'3d\')">3D</button><button type="button" data-vue="haut" aria-pressed="false" onclick="CP.vue(\'haut\')">Dessus</button></div></div>'
          +'<p class="cp-msgc" id="cp-msgc" role="status">Chargement de la carte…</p></div>'
        :'<div class="cp-sanscarte"><p class="fs-kick">Pas encore de carte</p><p class="fs-para">La trace GPS de cette course n\'est pas dans l\'app : le profil, les pentes et les points clés viennent du dossier de course.</p></div>')
      +'<div class="cp-barre">'
      +'<div class="cp-seg" role="group" aria-label="Colorer le tracé selon">'+MODES[sc?'seance':'course'].map(function(k){
          return '<button type="button" data-mode="'+k+'" aria-pressed="'+(k==='pente')+'"'+(k==='fc'?' aria-label="Fréquence cardiaque"':'')+' onclick="CP.mode(\''+k+'\')">'+LM[k]+'</button>';}).join('')+'</div>'
      +(trace?(function(){var f='<div class="cp-seg" role="group" aria-label="Fond de carte"><button type="button" data-fond="plan" aria-pressed="true" onclick="CP.fond(\'plan\')">Plan</button><button type="button" data-fond="topo" aria-pressed="false" onclick="CP.fond(\'topo\')">Topo</button><button type="button" data-fond="sat" aria-pressed="false" onclick="CP.fond(\'sat\')">Satellite</button></div>',
          r='<label class="cp-relief"><span>Relief</span><input type="range" min="1" max="3" step="0.5" value="1.5" oninput="CP.relief(this.value)" aria-label="Exagération du relief"><output id="cp-exa">×1,5</output></label>',
          v='<button type="button" class="cp-survol" id="cp-survol" onclick="CP.survol()" aria-pressed="false">'+_acIco('play',18)+'<span>Survol</span></button>';
          /* séance : 4 couleurs ne laissent pas la place au fond sur la 1re ligne ; le survol y monte, la barre garde 2 lignes et le profil reste à l'écran */
          return sc?v+f+r:f+r+v;})():'')
      +'</div>'
      +'<div class="cp-colle"><div class="cp-lect" id="cp-lect" aria-live="off"></div>'
      +'<div class="cp-prof" id="cp-prof" role="slider" tabindex="0" aria-label="'+(sc?'Position sur la sortie':'Position sur le parcours')+' (glisse le doigt sur le profil)" aria-valuemin="0" aria-valuemax="'+(D.profil_dist||0)+'" aria-valuenow="0"></div></div>'
      +'<section class="cp-sec" aria-labelledby="cp-leg-t"><h3 class="ac-h2" id="cp-leg-t">Répartition des pentes</h3><div id="cp-leg"></div></section>'
      +'<section class="cp-sec" aria-labelledby="cp-pts-t"><h3 class="ac-h2" id="cp-pts-t">'+(sc?'Côtes et descentes':'Les points clés')+'</h3><ul class="cp-pts" id="cp-pts"></ul></section>'
      +'<p class="cp-src" id="cp-src"></p></div>';
  }
  function remplir(){
    var C=M.C,n=M.n;
    document.getElementById('cp-chif').textContent=nb(M.L/1000,1)+' km'+(seance()?' affichés':'')+' · '+(M.lat?'+'+nb(M.dp[n-1],0)+' m · −'+nb(M.dm[n-1],0)+' m · ':'')+nb(M.zmin,0)+' à '+nb(M.zmax,0)+' m d\'altitude';
    var p=document.getElementById('cp-prof');if(p){p.setAttribute('aria-valuemin',kmDe(0).toFixed(2));p.setAttribute('aria-valuemax',kmDe(n-1).toFixed(2));}
    profil();lecture();legende();liste();
    if(seance()){document.getElementById('cp-src').innerHTML='Tracé du Rewind : les '+(C.masque||300)+' premiers et les '+(C.masque||300)+' derniers mètres sont masqués, pour ne pas montrer d\'où tu pars (km '
      +nb(kmDe(0),1)+' à '+nb(kmDe(n-1),1)+'). Altitude, allure et FC : flux Strava de la sortie (500 points), un point tous les 25 m. '
      +'Altitude lissée sur 125 m, pente mesurée sur 200 m. Temps des côtes : en mouvement, arrêts retirés. Allure : 5 classes entre tes 5 % les plus rapides et tes 5 % les plus lents. '
      +'Sol : © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors (ODbL). Fonds : OpenStreetMap, OpenTopoMap, Esri ; relief : AWS Terrain Tiles.';return;}
    document.getElementById('cp-src').innerHTML=(M.lat?'Trace GPX de la course ('+nb(M.L/1000,1)+' km). ':'Profil du dossier de course, sans carte. ')
      +'Altitude lissée sur 125 m, pente mesurée sur 200 m'+(M.lat?' ; D+ et D− mesurés sur cette trace (les chiffres officiels font foi). ':'. ')
      +(C.cible_min?'Heures de passage : km-effort du dossier (1 km + 100 m de D+), réparties sur '+hm(C.cible_min)+' visées, départ à '+heure(C.depart,0)+'. ':'')
      +(C.terrain==='osm'?'Sol : © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors (ODbL). ':'Sol : dossier de course. ')
      +(M.lat?'Fonds : OpenStreetMap, OpenTopoMap, Esri ; relief : AWS Terrain Tiles.':'');
  }
  function cell(lb,v,sous){return '<div class="cp-lc"><p class="ac-lb">'+lb+'</p><p class="cp-lc-v">'+v+'</p>'+(sous?'<p class="cp-lc-s">'+sous+'</p>':'')+'</div>';}
  function lecture(){
    var z=document.getElementById('cp-lect');if(!z||!M)return;var i=CUR,s=M.pente[i];
    var sol=M.sol?solDe(M.sol[i]).c:(SOLE==='charge'?'…':'—');
    if(seance()){var pa=M.pl[i],fc=M.fc[i];
      z.innerHTML=cell('Km',nb(kmDe(i),1),'à '+mmss(M.chrono[i]))+cell('Altitude',nb(M.ele[i],0)+'<span class="ac-u">m</span>')
        +(MODE==='sol'?cell('Sol',_acEsc(sol)):cell('Pente','<span class="cp-pastille" style="background:'+cPente(M.cls[i])+'"></span>'+signe(s,1)+'<span class="ac-u">%</span>'))
        +cell('Allure','<span class="cp-pastille" style="background:'+coul('--allure-'+M.clsA[i].slice(1))+'"></span>'+fAll(pa)+'<span class="ac-u">/km</span>')
        +cell('FC','<span class="cp-pastille" style="background:'+coul('--z'+M.clsF[i].slice(1))+'"></span>'+nb(fc,0)+'<span class="ac-u">bpm</span>');
      var ps=document.getElementById('cp-prof');
      if(ps){ps.setAttribute('aria-valuenow',kmDe(i).toFixed(2));
        ps.setAttribute('aria-valuetext','km '+nb(kmDe(i),1)+', à '+mmss(M.chrono[i])+', altitude '+nb(M.ele[i],0)+' mètres, pente '+signe(s,1)+' %, allure '+(pa==null?'à l\'arrêt':fAll(pa)+' par km')+', fréquence cardiaque '+nb(fc,0)+(M.sol?', '+solDe(M.sol[i]).l:''));}
      return;}
    z.innerHTML=cell('Km',nb(M.dist[i]/1000,1))+cell('Altitude',nb(M.ele[i],0)+'<span class="ac-u">m</span>')
      +cell('Pente','<span class="cp-pastille" style="background:'+cPente(M.cls[i])+'"></span>'+signe(s,1)+'<span class="ac-u">%</span>')
      +cell('Sol',_acEsc(sol))+(M.C.cible_min?cell('Passage',heure(M.C.depart,M.tps[i]),'en '+hm(M.tps[i])):cell('D+',nb(M.dp[i],0)+'<span class="ac-u">m</span>'));
    var p=document.getElementById('cp-prof');
    if(p){p.setAttribute('aria-valuenow',(M.dist[i]/1000).toFixed(2));
      p.setAttribute('aria-valuetext','km '+nb(M.dist[i]/1000,1)+', altitude '+nb(M.ele[i],0)+' mètres, pente '+signe(s,1)+' %'+(M.sol?', '+solDe(M.sol[i]).l:''));}
  }
  /* profil : aire colorée selon la pente (ou le sol), ligne d'altitude, sections du dossier, ravitos, curseur */
  var PH=150,PL=34,PR=8,PT=20,PB=20;
  function px(i){return PL+(M.dist[i]/M.L)*(PW-PL-PR);}
  function yb(){var a=M.zmin,b=M.zmax,r=Math.max(30,b-a);return [a-r*.06,b+r*.1];}
  function py(e){var b=yb();return PT+(1-(e-b[0])/(b[1]-b[0]))*(PH-PT-PB);}
  function profil(){
    var z=document.getElementById('cp-prof');if(!z||!M)return;PW=Math.max(280,Math.round(z.clientWidth||358));
    var n=M.n,base=PH-PB,s='',a=0,i,k;
    var bornes=yb(),pasA=bornes[1]-bornes[0]>400?200:bornes[1]-bornes[0]>120?50:10;
    for(var h=Math.ceil(bornes[0]/pasA)*pasA;h<=bornes[1];h+=pasA)s+='<line x1="'+PL+'" x2="'+(PW-PR)+'" y1="'+py(h).toFixed(1)+'" y2="'+py(h).toFixed(1)+'" class="cp-g"/><text x="'+(PL-4)+'" y="'+(py(h)+3.5).toFixed(1)+'" class="cp-ax" text-anchor="end">'+nb(h,0)+'</text>';
    M.sections.forEach(function(S){var x=px(idx(M,S.a));if(S.a>0.05)s+='<line x1="'+x.toFixed(1)+'" x2="'+x.toFixed(1)+'" y1="'+(PT-4)+'" y2="'+base+'" class="cp-sep"/>';
      var xm=(x+px(idx(M,Math.min(S.b,M.L/1000))))/2;s+='<text x="'+xm.toFixed(1)+'" y="'+(PT-8)+'" class="cp-secn" text-anchor="middle">'+S.n+'</text>';});
    /* couleurs du profil : un passage plus court que 3 px prend la couleur du précédent (sinon des rayures illisibles) */
    var dc=[],mr=Math.max(1,Math.ceil(3*(M.L/(PW-PL-PR))/PAS)),r0=0;for(i=0;i<n;i++)dc.push(cl(i));
    for(i=1;i<=n;i++)if(i===n||dc[i]!==dc[r0]){if(i-r0<mr&&r0>0)for(k=r0;k<i;k++)dc[k]=dc[r0-1];r0=i;}
    for(i=1;i<=n;i++){if(i===n||dc[i]!==dc[a]){var b=Math.min(i,n-1),d='M'+px(a).toFixed(1)+' '+base;
        for(k=a;k<=b;k++)d+='L'+px(k).toFixed(1)+' '+py(M.ele[k]).toFixed(1);
        s+='<path d="'+d+'L'+px(b).toFixed(1)+' '+base+'Z" fill="'+col(dc[a])+'"/>';a=i;}}
    var ln='M'+px(0).toFixed(1)+' '+py(M.ele[0]).toFixed(1);for(k=1;k<n;k++)ln+='L'+px(k).toFixed(1)+' '+py(M.ele[k]).toFixed(1);
    s+='<path d="'+ln+'" class="cp-ln"/>';
    var pk=seance()?(M.L>14000?2:1):M.L>30000?10:5,k0=Math.ceil(kmDe(0)/pk-1e-9)*pk;
    for(k=k0;k<=kmDe(n-1)+0.01;k+=pk){var xk=px(idxReel(k));s+='<text x="'+xk.toFixed(1)+'" y="'+(PH-5)+'" class="cp-ax" text-anchor="middle">'+k+'</text>';}
    M.points.forEach(function(p){if(p.k!=='ravito')return;var x=px(p.i);s+='<line x1="'+x.toFixed(1)+'" x2="'+x.toFixed(1)+'" y1="'+py(M.ele[p.i]).toFixed(1)+'" y2="'+base+'" class="cp-rv"/><circle cx="'+x.toFixed(1)+'" cy="'+base+'" r="3.5" class="cp-rvp"/>';});
    s+='<line id="cp-pcl" x1="0" x2="0" y1="'+(PT-6)+'" y2="'+base+'" class="cp-pcl"/><circle id="cp-pcc" r="5.5" class="cp-pcc"/>';
    z.innerHTML='<svg viewBox="0 0 '+PW+' '+PH+'" width="'+PW+'" height="'+PH+'" aria-hidden="true">'+s+'</svg>';
    curseurProfil();
  }
  function curseurProfil(){var l=document.getElementById('cp-pcl'),c=document.getElementById('cp-pcc');if(!l||!M)return;
    var x=px(CUR).toFixed(1);l.setAttribute('x1',x);l.setAttribute('x2',x);c.setAttribute('cx',x);c.setAttribute('cy',py(M.ele[CUR]).toFixed(1));}
  function legende(){
    var z=document.getElementById('cp-leg');if(!z||!M)return;
    if(MODE==='sol'&&!M.sol){z.innerHTML=etatSol();return;}
    var tot={},i;for(i=1;i<M.n;i++){var k=cl(i);tot[k]=(tot[k]||0)+(M.dist[i]-M.dist[i-1]);}
    var L=MODE==='sol'?SOLS:MODE==='allure'?M.binsA:MODE==='fc'?M.binsF:PENTES;
    z.innerHTML='<ul class="cp-leg">'+L.filter(function(x){return (tot[x.k]||0)>0;}).map(function(x){var km=tot[x.k]/1000;
      return '<li><span class="cp-sw" style="background:'+col(x.k)+'"></span><span class="cp-leg-t">'+x.l+(x.r?'<span class="cp-leg-r">'+x.r+'</span>':'')+'</span>'
        +'<span class="cp-leg-v"><b>'+nb(km,1)+'</b> km<span class="cp-leg-p">'+nb(km*1000/M.L*100,0)+' %</span></span></li>';}).join('')+'</ul>'
      +(MODE==='allure'?'<p class="cp-note">Ton allure réelle (flux Strava) : plus le trait est foncé, plus tu allais vite. Classes de 5 en 5 secondes, entre tes 5 % les plus rapides et tes 5 % les plus lents.</p>'
        :MODE==='fc'?'<p class="cp-note">Ta fréquence cardiaque réelle, par zone (FCmax 192). Part de la distance affichée passée dans chaque zone.</p>'
        :MODE==='sol'?'<p class="cp-note">'+(M.C.terrain==='osm'?'D\'après OpenStreetMap'+(M.solDate?', chargé le '+M.solDate:'')+' : chaque point prend le chemin cartographié le plus proche (30 m au plus). « Non renseigné » : aucun chemin trouvé, ou chemin mal tracé. '
          +'<button type="button" class="cp-lien" onclick="CP.recharger()">Recharger</button>':'D\'après le dossier de course : route bitumée de bout en bout.')+'</p>'
        :'<p class="cp-note">Pente mesurée sur 200 m ; les passages de moins de 50 m prennent la couleur de ce qui les entoure. Au-delà de +7 %, le dossier conseille de marcher.</p>');
  }
  function etatSol(){
    if(SOLE==='horsligne')return '<p class="cp-note">Hors connexion : le type de sol sera chargé depuis OpenStreetMap au prochain affichage en ligne.</p>';
    if(SOLE==='erreur')return '<p class="cp-note">OpenStreetMap n\'a pas répondu. <button type="button" class="cp-lien" onclick="CP.recharger()">Réessayer</button></p>';
    return '<p class="cp-note cp-charge" role="status">Chargement des chemins depuis OpenStreetMap…</p>';
  }
  function liste(){
    var z=document.getElementById('cp-pts');if(!z)return;
    z.innerHTML=M.points.map(function(p,k){var km=M.dist[p.i]/1000,
        kt=p.j!=null?'km '+nb(km,1)+' → '+nb(M.dist[p.j]/1000,1):'km '+nb(km,1);
      if(seance()){km=kmDe(p.i);kt=p.j!=null?'km '+nb(km,1)+' → '+nb(kmDe(p.j),1):'km '+nb(km,1);}
      return '<li><button type="button" class="cp-pt cp-pt-'+p.k+'" onclick="CP.aller('+k+')">'
        +'<span class="cp-pt-b" aria-hidden="true"></span><span class="cp-pt-x"><span class="cp-pt-t">'+_acEsc(p.t)+'</span>'
        +'<span class="cp-pt-s">'+_acEsc(kt+(p.s?' · '+p.s:''))+'</span></span>'
        +(M.C.cible_min?'<span class="cp-pt-h"><span class="ac-lb">vers</span>'+heure(M.C.depart,M.tps[p.i])+'</span>'
          :p.dur!=null?'<span class="cp-pt-h"><span class="ac-lb">en</span>'+mmss(p.dur)+'</span>':'')+'</button></li>';}).join('')
      +(seance()&&!M.bosses.length?'<li class="cp-note">Aucune côte ni descente d\'au moins 3 m sur cette sortie.</li>':'');
  }
  function curseur(i,o){
    if(!M)return;o=o||{};i=Math.max(0,Math.min(M.n-1,Math.round(i)));var change=i!==CUR;CUR=i;
    if(change||o.force){lecture();curseurProfil();if(CURMK&&M.lat)CURMK.setLngLat([M.lon[i],M.lat[i]]);}
    if(o.voler&&MAP)MAP.easeTo({center:[M.lon[i],M.lat[i]],zoom:Math.max(MAP.getZoom(),13.5),duration:reduit()?0:700});
  }

  /* ---------- carte ---------- */
  function msgCarte(t){var m=document.getElementById('cp-msgc');if(!m)return;m.textContent=t||'';m.hidden=!t;}
  function webgl(){try{var c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){return false;}}
  function chargerLib(){
    if(window.maplibregl)return Promise.resolve(window.maplibregl);if(LIB)return LIB;
    LIB=new Promise(function(ok,ko){
      if(!document.querySelector('link[data-cp]')){var l=document.createElement('link');l.rel='stylesheet';l.href='src/vendor/maplibre-gl.css';l.setAttribute('data-cp','');document.head.appendChild(l);}
      var s=document.createElement('script');s.src='src/vendor/maplibre-gl.js';s.async=true;
      s.onload=function(){if(window.maplibregl)ok(window.maplibregl);else ko(new Error('MapLibre absent'));};
      s.onerror=function(){ko(new Error('MapLibre non chargé'));};document.head.appendChild(s);
    }).catch(function(e){LIB=null;throw e;});
    return LIB;
  }
  function geo(){var f=[],n=M.n,a=0;
    for(var i=1;i<=n;i++){if(i===n||cl(i)!==cl(a)){var co=[];for(var k=a;k<=Math.min(i,n-1);k++)co.push([M.lon[k],M.lat[k]]);
        if(co.length>1)f.push({type:'Feature',properties:{c:col(cl(a))},geometry:{type:'LineString',coordinates:co}});a=i;}}
    return {type:'FeatureCollection',features:f};}
  function traceCarte(){if(MAP&&MAP.getSource&&MAP.getSource('trace'))MAP.getSource('trace').setData(geo());}
  function bornesCarte(i0,i1){var a=i0||0,b=i1==null?M.n-1:i1,w=180,s=90,e=-180,nn=-90;
    for(var i=a;i<=b;i++){w=Math.min(w,M.lon[i]);e=Math.max(e,M.lon[i]);s=Math.min(s,M.lat[i]);nn=Math.max(nn,M.lat[i]);}
    return [[w,s],[e,nn]];}
  function azimut(i,j){var a=M.lat[i]*Math.PI/180,b=M.lat[j]*Math.PI/180,dl=(M.lon[j]-M.lon[i])*Math.PI/180;
    return (Math.atan2(Math.sin(dl)*Math.cos(b),Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(dl))*180/Math.PI+360)%360;}
  function azAt(i){return azimut(Math.max(0,Math.min(i,M.n-17)),Math.min(M.n-1,Math.max(i,0)+16));}
  function style(){
    var att='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';
    return {version:8,
      sources:{
        plan:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19,attribution:att},
        topo:{type:'raster',tiles:['a','b','c'].map(function(s){return 'https://'+s+'.tile.opentopomap.org/{z}/{x}/{y}.png';}),tileSize:256,maxzoom:17,attribution:'© <a href="https://opentopomap.org" target="_blank" rel="noopener">OpenTopoMap</a> (CC-BY-SA), '+att},
        sat:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:18,attribution:'Imagerie © Esri, Maxar, Earthstar Geographics'},
        dem:{type:'raster-dem',tiles:[DEM],encoding:'terrarium',tileSize:256,maxzoom:14,attribution:'Relief : AWS Terrain Tiles'},
        ombre:{type:'raster-dem',tiles:[DEM],encoding:'terrarium',tileSize:256,maxzoom:14},
        trace:{type:'geojson',data:geo()}},
      layers:[
        {id:'cp-fond',type:'background',paint:{'background-color':coul('--gris-fond')}},
        {id:'cp-plan',type:'raster',source:'plan',layout:{visibility:FOND==='plan'?'visible':'none'},paint:{'raster-saturation':-0.45}},
        {id:'cp-topo',type:'raster',source:'topo',layout:{visibility:FOND==='topo'?'visible':'none'}},
        {id:'cp-sat',type:'raster',source:'sat',layout:{visibility:FOND==='sat'?'visible':'none'}},
        {id:'cp-ombre',type:'hillshade',source:'ombre',paint:{'hillshade-exaggeration':FOND==='sat'?0.1:0.3,'hillshade-shadow-color':coul('--texte')}},
        {id:'cp-trace-bord',type:'line',source:'trace',layout:{'line-join':'round','line-cap':'round'},paint:{'line-color':'#ffffff','line-width':['interpolate',['linear'],['zoom'],9,4.5,15,11]}},
        {id:'cp-trace',type:'line',source:'trace',layout:{'line-join':'round','line-cap':'round'},paint:{'line-color':['get','c'],'line-width':['interpolate',['linear'],['zoom'],9,2.5,15,6.5]}}],
      terrain:{source:'dem',exaggeration:EXA}};
  }
  function carte(){
    if(!M||!M.lat||!document.getElementById('cp-map'))return;
    if(!webgl()){msgCarte('Ce navigateur n\'affiche pas la carte 3D (WebGL indisponible). Le profil et les points clés restent là.');return;}
    var m=M;
    chargerLib().then(function(gl){
      if(M!==m||!document.getElementById('cp-map'))return;
      MAP=new gl.Map({container:'cp-map',style:style(),bounds:bornesCarte(),fitBoundsOptions:{padding:30},attributionControl:false,
        maxPitch:78,dragRotate:true,touchPitch:true,pitchWithRotate:true,fadeDuration:0});
      MAP.addControl(new gl.AttributionControl({compact:true}),'bottom-right');
      marqueurs(gl);vue(VUE,true);
      var pret=function(){if(M!==m)return;msgCarte(navigator.onLine===false?'Hors connexion : pas de fond de carte, le tracé reste affiché.':'');};
      MAP.once('load',pret);setTimeout(function(){if(M===m&&MAP&&!MAP.loaded())pret();},6000);
      MAP.on('error',function(e){if(e&&e.error&&!/Failed to fetch|NetworkError|Load failed|AJAXError|404|403/.test(String(e.error.message||e.error)))console.warn('Parcours : carte',e.error);});
      MAP.on('click','cp-trace',function(e){if(e&&e.lngLat)curseur(proche(e.lngLat.lat,e.lngLat.lng));});
      ['dragstart','touchstart','wheel'].forEach(function(t){MAP.on(t,function(){if(SURV)stopSurvol();});});
      MAP.on('zoom',kmVis);
    }).catch(function(e){console.warn('Parcours : bibliothèque de carte',e);
      msgCarte(navigator.onLine===false?'Hors connexion : la carte n\'a pas encore été chargée sur ce téléphone. Le profil et les points clés restent là.':'La carte n\'a pas pu se charger. Le profil et les points clés restent là.');});
  }
  function proche(la,lo){var b=0,bd=1e18,k=Math.cos(la*Math.PI/180);for(var i=0;i<M.n;i++){var dx=(M.lon[i]-lo)*k,dy=M.lat[i]-la,d=dx*dx+dy*dy;if(d<bd){bd=d;b=i;}}return b;}
  function marqueurs(gl){
    MK.forEach(function(x){x.remove();});MK=[];KMK=[];
    /* MapLibre rend chaque marqueur focusable (tabindex 0, « Map marker ») : ici ils sont décoratifs (aria-hidden),
       la liste des points clés et le profil en donnent l'équivalent au clavier ; on les retire de l'ordre de tabulation */
    var pose=function(el,i,anc){var mk=new gl.Marker({element:el,anchor:anc||'center'}).setLngLat([M.lon[i],M.lat[i]]).addTo(MAP);MK.push(mk);
      var e=mk.getElement();e.setAttribute('tabindex','-1');e.removeAttribute('aria-label');e.removeAttribute('role');e.setAttribute('aria-hidden','true');return mk;};
    var pk=seance()?(M.L>14000?2:1):5,k0=Math.ceil((kmDe(0)+(seance()?0.2:0))/pk)*pk||pk;
    for(var k=k0;k<kmDe(M.n-1)-(seance()?0.2:1);k+=pk){var e=document.createElement('span');e.className='cp-km';e.textContent=k;e.setAttribute('aria-hidden','true');pose(e,idxReel(k));KMK.push(e);}
    /* les repères et les bornes kilométriques n'apparaissent qu'en zoomant (au-delà de 11,6), pour ne pas charger la vue d'ensemble */
    M.points.forEach(function(p){if(['depart','arrivee','ravito','repere'].indexOf(p.k)<0)return;
      var el=document.createElement('span');el.className='cp-mk cp-mk-'+p.k;el.setAttribute('aria-hidden','true');
      var nom=p.k==='depart'?(seance()?'Début':'Départ'):p.k==='arrivee'?(seance()?'Fin':'Arrivée'):p.nom;
      el.innerHTML='<span class="cp-mk-t">'+_acEsc(nom)+(M.C.cible_min&&p.k!=='repere'?' · '+heure(M.C.depart,M.tps[p.i]):'')+'</span>';
      el.addEventListener('click',function(ev){ev.stopPropagation();stopSurvol();curseur(p.i);});
      pose(el,p.i,'bottom');if(p.k==='repere')KMK.push(el);});
    var c=document.createElement('span');c.className='cp-cur';c.setAttribute('aria-hidden','true');CURMK=pose(c,CUR);
    kmVis();
  }
  function kmVis(){if(!MAP)return;var v=MAP.getZoom()>=11.6;KMK.forEach(function(e){e.classList.toggle('cp-cache',!v);});}
  function presse(sel,attr,val){document.querySelectorAll('#cp '+sel).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute(attr)===val?'true':'false');});}
  function vue(v,init){
    VUE=v==='haut'?'haut':'3d';presse('[data-vue]','data-vue',VUE);if(!MAP||!M)return;stopSurvol();
    var az=VUE==='3d'?azimut(0,M.n-1):0,cam=MAP.cameraForBounds(bornesCarte(),{padding:{top:56,bottom:30,left:24,right:24},bearing:az});
    if(!cam)return;
    MAP.easeTo({center:cam.center,zoom:cam.zoom+(VUE==='3d'?0.3:0),bearing:az,pitch:VUE==='3d'?58:0,duration:(init||reduit())?0:900});
  }
  function fond(f){FOND=f;presse('[data-fond]','data-fond',f);if(!MAP||!MAP.getLayer('cp-plan'))return;
    ['plan','topo','sat'].forEach(function(x){MAP.setLayoutProperty('cp-'+x,'visibility',x===f?'visible':'none');});
    MAP.setPaintProperty('cp-ombre','hillshade-exaggeration',f==='sat'?0.1:0.3);}
  function relief(v){EXA=Math.max(1,Math.min(3,parseFloat(v)||1.5));var o=document.getElementById('cp-exa');if(o)o.textContent='×'+nb(EXA,1);
    if(MAP&&MAP.getSource('dem'))MAP.setTerrain({source:'dem',exaggeration:EXA});}
  function mode(md){MODE=MODES[seance()?'seance':'course'].indexOf(md)>=0?md:'pente';presse('[data-mode]','data-mode',MODE);if(!M)return;profil();legende();traceCarte();lecture();
    var t=document.getElementById('cp-leg-t');if(t)t.textContent={sol:'Type de sol',allure:'Répartition des allures',fc:'Zones de fréquence cardiaque'}[MODE]||'Répartition des pentes';}

  /* survol : la caméra suit le tracé depuis le curseur ; pas à pas (un saut toutes les 1,5 s) sous « réduire les animations » */
  function majSurvol(on){var b=document.getElementById('cp-survol');if(!b)return;b.setAttribute('aria-pressed',on?'true':'false');
    b.innerHTML=_acIco(on?'pause':'play',18)+'<span>'+(on?'Pause':'Survol')+'</span>';}
  function stopSurvol(){if(!SURV)return;cancelAnimationFrame(SURV.raf);clearTimeout(SURV.t);SURV=null;majSurvol(false);}
  function survol(){
    if(SURV){stopSurvol();return;}if(!MAP||!M)return;
    if(CUR>=M.n-2)curseur(0);
    SURV={raf:0,t:0};majSurvol(true);var pitch=VUE==='3d'?62:0;
    if(reduit()){var N=24,k=Math.round(CUR/(M.n-1)*N);
      var pas=function(){if(!SURV)return;var i=Math.round(k/N*(M.n-1));curseur(i);
        MAP.jumpTo({center:[M.lon[i],M.lat[i]],zoom:13.6,pitch:pitch,bearing:VUE==='3d'?azAt(i):0});
        if(++k>N){stopSurvol();return;}SURV.t=setTimeout(pas,1500);};
      pas();return;}
    var dur=Math.max(30000,Math.min(90000,M.L/1000*1600)),t0=null,br=VUE==='3d'?azAt(CUR):0,dep=CUR;
    MAP.easeTo({center:[M.lon[CUR],M.lat[CUR]],zoom:14,pitch:pitch,bearing:br,duration:800});
    var tick=function(ts){if(!SURV)return;if(t0==null)t0=ts;var p=dep/(M.n-1)+(ts-t0)/dur;
      if(p>=1){curseur(M.n-1);stopSurvol();return;}
      var i=Math.round(p*(M.n-1));if(VUE==='3d'){var a=azAt(i),d=((a-br+540)%360)-180;br=(br+d*0.035+360)%360;}
      MAP.jumpTo({center:[M.lon[i],M.lat[i]],zoom:14,pitch:pitch,bearing:br});curseur(i);SURV.raf=requestAnimationFrame(tick);};
    SURV.t=setTimeout(function(){if(SURV)SURV.raf=requestAnimationFrame(tick);},850);
  }

  /* ---------- interactions du profil ---------- */
  function brancherProfil(){
    var z=document.getElementById('cp-prof');if(!z)return;
    var depuisX=function(ev){var r=z.getBoundingClientRect(),x=(ev.clientX-r.left)*(PW/r.width),f=(x-PL)/(PW-PL-PR);
      curseur(Math.max(0,Math.min(1,f))*M.L/PAS);};
    z.addEventListener('pointerdown',function(ev){if(!M)return;stopSurvol();GLISSE=true;try{z.setPointerCapture(ev.pointerId);}catch(e){}depuisX(ev);});
    z.addEventListener('pointermove',function(ev){if(GLISSE&&M)depuisX(ev);});
    var fin=function(){if(GLISSE&&MAP&&M)MAP.easeTo({center:[M.lon[CUR],M.lat[CUR]],duration:reduit()?0:500});GLISSE=false;};
    z.addEventListener('pointerup',fin);z.addEventListener('pointercancel',function(){GLISSE=false;});
    z.addEventListener('keydown',function(ev){if(!M)return;var p=Math.round(100/PAS),g=Math.round(1000/PAS),t={ArrowRight:p,ArrowUp:p,ArrowLeft:-p,ArrowDown:-p,PageUp:g,PageDown:-g}[ev.key];
      if(ev.key==='Home')t=-CUR;if(ev.key==='End')t=M.n-1-CUR;if(t==null)return;ev.preventDefault();stopSurvol();curseur(CUR+t,{voler:true});});
  }
  function aller(k){
    if(!M)return;var p=M.points[k];if(!p)return;stopSurvol();curseur(p.i);
    var c=document.querySelector('#cp .cp-corps');if(c&&MAP)c.scrollTo({top:0,behavior:reduit()?'auto':'smooth'});
    if(!MAP)return;
    if(p.j!=null){var cam=MAP.cameraForBounds(bornesCarte(p.i,p.j),{padding:60,bearing:MAP.getBearing()});
      if(cam)MAP.easeTo({center:cam.center,zoom:Math.min(cam.zoom,15.5),bearing:MAP.getBearing(),pitch:MAP.getPitch(),duration:reduit()?0:800});}
    else MAP.easeTo({center:[M.lon[p.i],M.lat[p.i]],zoom:Math.max(MAP.getZoom(),14),duration:reduit()?0:800});
  }

  /* ---------- ouvrir / fermer ---------- */
  function clavier(e){
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();fermer();return;} /* la fiche du dossier, dessous, reste ouverte */
    if(e.key!=='Tab')return;var el=document.getElementById('cp');if(!el)return;
    var f=[].slice.call(el.querySelectorAll('button,[href],input,[tabindex="0"]')).filter(function(x){return x.offsetParent!==null&&!x.disabled;});
    if(!f.length)return;var a=f[0],b=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus();}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus();}
  }
  function ouvrir(id,btn){
    if(!window.DOSSIERS||!DOSSIERS[id])return;
    monte(id,DOSSIERS[id],btn,null);
    return charger(id).then(pret(id)).catch(rate);
  }
  /* la séance en 3D : cle « 44-2 » (une séance qui a un Rewind et son fichier 3D) ; apres() est appelé à la fermeture */
  function seance3d(cle,btn,apres){
    var w=String(cle).split('-'),S=((window.SEANCES_BY_WEEK||{})[w[0]]||[]).filter(function(x){return String(x.id)===w[1];})[0];
    if(!S)return;
    var t0=String(S.titre||'Ta séance').replace(/\s*\((non planifie|non planifié)\)\s*/i,'').trim().replace(/\s*\([^)]*\)\s*$/,''),
        d=S.date?new Date(S.date+'T12:00:00'):null,quand=d?'En 3D · '+_acCap(_acJour(d,true)):'La séance en 3D',
        C={trace:'seance-'+cle,seance:cle,terrain:'osm',masque:300},D={nom:t0,quand:quand,carto:C,segments:[]};
    monte('seance-'+cle,D,btn,apres);
    return chargerSeance(cle,D,C).then(pret('seance-'+cle)).catch(rate);
  }
  function pret(id){return function(m){if(ID!==id)return;M=m;remplir();carte();chargerSol();};}
  function rate(e){console.warn('Parcours',e);var l=document.getElementById('cp-lect');
    if(l)l.innerHTML='<p class="cp-note">'+(ID&&/^seance-/.test(ID)?'La séance en 3D':'Le parcours')+' n\'a pas pu se charger. Vérifie ta connexion puis réessaie.</p>';}
  function monte(id,D,btn,apres){
    fermer(true);OUVREUR=btn||document.activeElement;APRES=apres||null;ID=id;MODE='pente';FOND='plan';VUE='3d';EXA=1.5;CUR=0;SOLE='';
    var el=document.createElement('div');el.id='cp';el.className='cp';
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','cp-t');
    el.innerHTML=squelette(D);document.body.appendChild(el);
    requestAnimationFrame(function(){el.classList.add('on');});
    document.addEventListener('keydown',clavier,true);
    try{el.querySelector('.cp-fermer').focus({preventScroll:true});}catch(e){}
    brancherProfil();
  }
  function fermer(sansFocus){
    stopSurvol();document.removeEventListener('keydown',clavier,true);
    if(MAP){try{MAP.remove();}catch(e){}MAP=null;}MK=[];KMK=[];CURMK=null;M=null;ID=null;
    var el=document.getElementById('cp');
    if(el){el.id='';el.classList.remove('on');if(reduit())el.remove();else setTimeout(function(){el.remove();},240);}
    if(!sansFocus&&OUVREUR&&OUVREUR.focus){try{OUVREUR.focus({preventScroll:true});}catch(e){}}
    var a=APRES;APRES=null;if(a){try{a();}catch(e){console.warn('Parcours : retour',e);}}
  }
  window.addEventListener('resize',function(){if(M&&document.getElementById('cp-prof'))profil();});
  return {ouvrir:ouvrir,seance:seance3d,fermer:function(){fermer();},vue:vue,fond:fond,relief:relief,mode:mode,survol:survol,aller:aller,
    recharger:function(){chargerSol(true);},
    /* tests : état courant, sans effet de bord */
    _etat:function(){return M?{k:M.k,n:M.n,L:M.L,off:M.off,cur:CUR,mode:MODE,fond:FOND,vue:VUE,exa:EXA,sol:M.sol,soleEtat:SOLE,dp:M.dp[M.n-1],dm:M.dm[M.n-1],
      points:M.points.map(function(p){return {k:p.k,t:p.t,i:p.i,j:p.j,h:M.C.cible_min?heure(M.C.depart,M.tps[p.i]):'',dur:p.dur,pace:p.pace,fc:p.fcm};}),carte:!!MAP,survol:!!SURV,
      clsA:M.clsA?M.clsA.join(''):'',clsF:M.clsF?M.clsF.join(''):'',pl:M.pl||null,fc:M.fc||null,mov:M.mov?M.mov[M.n-1]:null}:null;},
    _classer:function(ways){return M&&M.lat?classer(M,ways):'';},_solTags:solTags};
})();
/* ===== GUIDE DE RENFO (build 322) — animations des exercices et séance guidée =====================
   Le plan commande tout : chaque exercice porte une clé `exo` (src/saison2027.py, _RA / _RB) et la séance
   une clé `guide` {tours, recup, echauf} (seulement si chaque exercice du circuit a son animation).
   Répétitions, côté (/ jambe, / côté), tempo (« descente 3 s ») et durées (« · 40 s ») sont lus dans le
   nom de l'exercice : aucune consigne n'est écrite ici.
   - RF.vignette(b) : petite animation en boucle dans « Le déroulé » (fichePrevue), RF.monter(racine) l'anime.
   - RF.bouton(num, se) : « Lancer la séance guidée » ; RF.lancer(num, id) : plein écran (tempo du plan,
     décompte de la descente, compteur de répétitions, tenues et récup chronométrées, bip, écran allumé),
     puis « Logger la séance » pré-remplit le réalisé (fait + durée).
   Rendu (build 325) : mannequin 3D Three.js (« Rendu 3D » ci-dessous), un seul moteur WebGL partagé ; la classe Rig
   (bonhomme SVG de profil, cinématique inverse à 2 segments) reste en repli. Réduire les animations : pose fixe.
   Son : préférence `rf_son` (localStorage). */
var RF=(function(){
  var NS='http://www.w3.org/2000/svg';
  var RED=false;try{RED=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
  function mk(A,d){var o={},k;for(k in A)o[k]=A[k];for(k in d||{})o[k]=d[k];return o;}
  function el(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e;}
  function lerp(a,b,s){return Array.isArray(a)?a.map(function(v,i){return v+(b[i]-v)*s;}):a+(b-a)*s;}
  function ease(x){return (1-Math.cos(Math.PI*x))/2;}

  /* ── Bibliothèque des poses ─ cyc = [vers B, tenue B, vers A, tenue A] en secondes ; ecc = sens de la
     phase freinée (le tempo du plan la remplace) ; lab = consigne affichée pendant chaque phase. ── */
  var ST={hip:[160,140],t:0,fL:[160,230],fR:[160,230],kL:[1,0],kR:[1,0],hL:[4,56],hR:[4,56],eL:[1,0],eR:[1,0]};
  var P={},A;
  A=mk(ST,{hip:[160,138],fR:[185,185],kR:[1,-0.5],hR:[-18,48],hL:[26,38]});
  P.echauf={A:A,B:mk(A,{fL:[185,185],kL:[1,-0.5],fR:[160,230],kR:[1,0],hR:[26,38],hL:[-18,48]}),hl:['thighL','thighR'],cyc:[0.4,0,0.4,0]};
  P.squat={A:ST,B:mk(ST,{hip:[125,182],t:35,hL:[56,4],hR:[56,4]}),hl:['thighL','thighR','glute'],ecc:'AB',cyc:[3,0,1.2,0.4],lab:['Descends','Remonte']};
  A=mk(ST,{hip:[190,105],fR:[190,195],tR:[202,195],fL:[214,186]});
  P['step-down']={A:A,B:mk(A,{hip:[170,148],t:18,fL:[218,226],hL:[45,10],hR:[45,10]}),hl:['thighR','glute'],ecc:'AB',cyc:[3,0,1.2,0.4],lab:['Descends','Remonte'],prop:'marche'};
  A={hip:[190,219],t:-90,fL:[238,230],kL:[0,-1],fR:[275,188],kR:[0,-1],hLa:[183,228],hRa:[187,229],eL:[0,-1],eR:[0,-1]};
  P['pont-1j']={A:A,B:mk(A,{hip:[190,188],t:-117,fR:[270,147]}),hl:['glute','thighL'],cyc:[1,1,1.5,0.3],lab:['Monte','Redescends'],tient:'Tiens',prop:'tapis'};
  A=mk(ST,{hip:[195,124],fL:[195,214],fR:[195,214],tL:[207,210],tR:[207,210],hLa:[242,82],hRa:[242,82],eL:[0,1],eR:[0,1]});
  P.pointes={A:A,B:mk(A,{hip:[199,108],fL:[199,198],fR:[199,198]}),hl:['shinL','shinR'],ecc:'BA',cyc:[1,0.3,3,0.3],lab:['Monte','Descends'],prop:'pointes'};
  A={hip:[165,200],t:93,fL:[78,224],fR:[78,224],kL:[0,-1],kR:[0,-1],hLa:[255,226],hRa:[259,226],eL:[0,1],eR:[0,1]};
  P.planche={A:A,B:mk(A,{hip:[165,197]}),hl:['torso','glute'],tenue:1,cyc:[1.5,0.5,1.5,0.5],prop:'tapis'};
  A={hip:[182,211],t:77.6,fL:[95,228],fR:[95,228],kL:[0,-1],kR:[0,-1],hLa:[266,228],eL:[0,1],hR:[5,-55],eR:[1,0]};
  P['planche-lat']={A:A,B:mk(A,{hip:[182,207],t:80}),hl:['torso','glute'],tenue:1,cyc:[1.5,0.5,1.5,0.5],prop:'tapis'};
  A={hip:[190,219],t:-90,fL:[235,174],kL:[0,-1],fR:[235,174],kR:[0,-1],hLa:[136,163],hRa:[136,163],eL:[1,0],eR:[1,0]};
  P['dead-bug']={A:A,B:mk(A,{fL:[278,208],hRa:[82,214],eR:[0,-1]}),hl:['torso'],cyc:[1.5,0.3,1.5,0.3],lab:['Allonge','Reviens'],prop:'tapis'};
  A={hip:[190,219],t:-90,fL:[280,226],fR:[280,221],kL:[0,-1],kR:[0,-1],hLa:[122,206],eL:[0,1],hRa:[168,228],eR:[0,-1]};
  P.abduction={A:A,B:mk(A,{fR:[272,184]}),hl:['glute','thighR'],cyc:[1,0.3,1.5,0.3],lab:['Lève','Redescends'],prop:'tapis'};
  A=mk(ST,{fL:[156,222]});
  P['sdt-1j']={A:A,B:mk(A,{hip:[150,143],t:80,fL:[62,138]}),hl:['glute','thighR'],cyc:[2,0.5,1.5,0.3],lab:['Bascule','Redresse']};

  function cyc(exo,tempo){var p=P[exo],c=p.cyc.slice();if(tempo&&p.ecc==='AB')c[0]=tempo;if(tempo&&p.ecc==='BA')c[2]=tempo;return c;}
  function somme(c){return c[0]+c[1]+c[2]+c[3];}
  function etat(c,t){var T=somme(c),n=Math.floor(t/T),x=t-n*T;
    if(x<c[0])return {s:ease(x/c[0]),ph:0,el:x,u:x/c[0],n:n};x-=c[0];
    if(x<c[1])return {s:1,ph:1,el:x,u:x/c[1],n:n};x-=c[1];
    if(x<c[2])return {s:1-ease(x/c[2]),ph:2,el:x,u:x/c[2],n:n};return {s:0,ph:3,el:x-c[2],u:0,n:n};}

  /* ── Le bonhomme ── */
  function ik(a,b,l1,l2,p){var dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||0.001,ux=dx/d,uy=dy/d,dd=Math.min(d,l1+l2-0.01);
    var x=(l1*l1-l2*l2+dd*dd)/(2*dd),h=Math.sqrt(Math.max(0,l1*l1-x*x)),nx=-uy,ny=ux,s=(nx*p[0]+ny*p[1])>=0?1:-1;
    return [[a[0]+ux*x+s*h*nx,a[1]+uy*x+s*h*ny],[a[0]+ux*dd,a[1]+uy*dd]];}
  function decor(svg,prop){
    if(prop==='tapis')svg.appendChild(el('rect',{x:70,y:231,width:260,height:5,rx:2.5,'class':'rf-tapis'}));
    if(prop==='marche')svg.appendChild(el('rect',{x:110,y:195,width:95,height:37,rx:4,'class':'rf-marche'}));
    if(prop==='pointes'){svg.appendChild(el('rect',{x:200,y:210,width:44,height:22,rx:3,'class':'rf-marche'}));svg.appendChild(el('line',{x1:247,y1:40,x2:247,y2:232,'class':'rf-mur'}));}
    svg.appendChild(el('line',{x1:20,y1:232.5,x2:360,y2:232.5,'class':'rf-sol'}));}
  var ORDRE=['armL1','armL2','thighL','shinL','footL','torso','thighR','shinR','footR','armR1','armR2'];
  function Rig(svg,exo){var p=P[exo],self=this;this.svg=svg;this.exo=exo;this.s={};
    while(svg.firstChild)svg.removeChild(svg.firstChild);svg.setAttribute('viewBox',cadre(exo));decor(svg,p.prop);
    ORDRE.forEach(function(id){var l=el('line',{'stroke-width':7,'stroke-linecap':'round','class':(id.indexOf('L')>=0?'rf-f':'rf-n')+(p.hl.indexOf(id)>=0?' rf-h':'')});svg.appendChild(l);self.s[id]=l;});
    this.g=el('circle',{r:7.5,'class':'rf-hanche'});if(p.hl.indexOf('glute')<0)this.g.style.display='none';svg.appendChild(this.g);
    this.h=el('circle',{r:12,'class':'rf-tete'});svg.appendChild(this.h);}
  Rig.prototype.ligne=function(id,a,b){var e=this.s[id];e.setAttribute('x1',a[0].toFixed(1));e.setAttribute('y1',a[1].toFixed(1));e.setAttribute('x2',b[0].toFixed(1));e.setAttribute('y2',b[1].toFixed(1));};
  /* segments de la pose au temps s (0 = pose A, 1 = pose B) */
  function segments(exo,s){var p=P[exo],Q={},k,o={};for(k in p.A)Q[k]=(k in p.B)?lerp(p.A[k],p.B[k],s):p.A[k];for(k in p.B)if(!(k in p.A))Q[k]=p.B[k];
    var r=Q.t*Math.PI/180,dv=[Math.sin(r),-Math.cos(r)],hp=Q.hip,sh=[hp[0]+54*dv[0],hp[1]+54*dv[1]];
    o.torso=[hp,[hp[0]+60*dv[0],hp[1]+60*dv[1]]];o.tete=[hp[0]+70*dv[0],hp[1]+70*dv[1]];o.hanche=hp;
    ['L','R'].forEach(function(c){var kn=ik(hp,Q['f'+c],45,45,Q['k'+c]||[1,0]),k1=kn[0],an=kn[1],sd=[(an[0]-k1[0])/45,(an[1]-k1[1])/45];
      o['thigh'+c]=[hp,k1];o['shin'+c]=[k1,an];o['foot'+c]=[an,Q['t'+c]||[an[0]+12*sd[1],an[1]-12*sd[0]]];
      var rel=Q['h'+c]||[4,56],tg=Q['h'+c+'a']||[sh[0]+rel[0],sh[1]+rel[1]],ar=ik(sh,tg,30,28,Q['e'+c]||[1,0]);o['arm'+c+'1']=[sh,ar[0]];o['arm'+c+'2']=[ar[0],ar[1]];});
    return o;}
  /* cadrage 4:3 sur tout le mouvement (poses A, milieu, B), accessoires compris, sol en bas */
  function cadre(exo){var x0=1e9,x1=-1e9,y0=1e9,y1=232.5,p=P[exo];
    function pt(q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}
    [0,0.5,1].forEach(function(s){var o=segments(exo,s);ORDRE.forEach(function(id){pt(o[id][0]);pt(o[id][1]);});pt([o.tete[0]-12,o.tete[1]-12]);pt([o.tete[0]+12,o.tete[1]+12]);});
    if(p.prop==='marche'){pt([110,195]);pt([205,195]);}if(p.prop==='pointes'){pt([200,210]);pt([250,60]);}
    x0-=16;x1+=16;y0-=16;y1+=10;var w=x1-x0,h=y1-y0;if(w/h<4/3){var nw=h*4/3;x0-=(nw-w)/2;w=nw;}else{var nh=w*3/4;y0-=nh-h;h=nh;}
    return x0.toFixed(1)+' '+y0.toFixed(1)+' '+w.toFixed(1)+' '+h.toFixed(1);}
  Rig.prototype.pose=function(s){var o=segments(this.exo,s),self=this;ORDRE.forEach(function(id){self.ligne(id,o[id][0],o[id][1]);});
    this.h.setAttribute('cx',o.tete[0].toFixed(1));this.h.setAttribute('cy',o.tete[1].toFixed(1));this.g.setAttribute('cx',o.hanche[0].toFixed(1));this.g.setAttribute('cy',o.hanche[1].toFixed(1));};

  /* ── Lecture du plan : « Step-down (3 s) · 8 / jambe » → titre, 8 répétitions, par jambe, tempo 3 s ── */
  function lire(b){var nom=String(b.nom||'').replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu,'').trim(),parts=nom.split('·'),tete=parts[0].trim(),q=(parts[1]||'').trim();
    var m=q.match(/^(\d+)\s*(s\b)?\s*(?:\/\s*(jambe|côté|pied))?/),tm=tete.match(/(\d+)\s*s\b/);
    var titre=tete.replace(/\s*\([^)]*\)/g,'').replace(/,\s*descente.*$/,'').replace(/\s+\d+\s*s\b/,'').trim();
    return {exo:b.exo,titre:titre,txt:b.txt||'',n:m&&!m[2]?+m[1]:0,sec:m&&m[2]?+m[1]:0,cote:m?(m[3]||''):'',tempo:tm?+tm[1]:0};}
  function etapes(se){var g=se.guide,ex=[],out=[],ech=null;
    (se.struct||[]).forEach(function(b){if(!b.exo||!P[b.exo])return;if(b.exo==='echauf'){ech=b;return;}ex.push(lire(b));});
    if(g.echauf)out.push({k:'minuteur',exo:'echauf',titre:'Échauffement',dose:Math.round(g.echauf/60)+' minutes',txt:ech?ech.txt:'',dur:g.echauf});
    for(var t=1;t<=g.tours;t++){ex.forEach(function(x,i){(x.cote?['g','d']:['']).forEach(function(c){out.push(mk(x,{k:x.sec?'tenue':'reps',tour:t,i:i+1,nEx:ex.length,c:c}));});});
      if(t<g.tours)out.push({k:'minuteur',titre:'Récupération',dur:g.recup,tour:t,recup:1});}
    out.push({k:'fin',titre:'Séance terminée'});return out;}
  function cote(E){if(!E.c)return '';var d=E.c==='d';return E.cote==='côté'?(d?'Côté droit':'Côté gauche'):(d?'Jambe droite':'Jambe gauche');}
  function dose(E){if(E.k==='reps')return E.n+' répétitions'+(E.tempo?' · descente '+E.tempo+' s':'');if(E.k==='tenue')return 'Tenir '+E.sec+' s';return E.dose||'';}
  function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}

  /* ── Rendu 3D (build 325) : mannequin d'atelier Three.js, un seul WebGLRenderer partagé ───────────────
     Three.js r187 (src/vendor/three.module.min.js, licence MIT) chargé à la première fiche de renfo.
     Repère : mètres, y vers le haut, la figure regarde +x, +z = sa droite. Pose : b = bassin [x,y,z] ;
     o = [inclinaison avant, vrille sur l'axe du corps, lacet, roulis] (degrés) ; d = flexion du dos ;
     t = tête stabilisée (inclinaison absolue, regard à l'horizon ; absente = suit la poitrine).
     Jambes jg/jd : f = [flexion, abduction, genou, cheville] ou cible plantée a = cheville, o = avant-pied
     (+ p = inclinaison du pied, r = ouverture, g = direction du genou), résolue par cinématique inverse
     analytique à 2 segments : le pied d'appui ne glisse jamais. Bras bg/bd : f = [flexion, abduction,
     coude] ou m = poignet (c = direction du coude). Couleurs lues dans les jetons CSS, jamais en dur.
     Repli : la classe Rig (SVG) quand WebGL ou la bibliothèque manque. */
  var D2R=Math.PI/180,FOV=30,PERTES=0,T3=null,L3=null,E3=null,ECHEC3=false,MOTEURS=0,AX=null,CAD={},IO=null;
  var DM={hw:0.095,cu:0.44,ja:0.43,ch:0.075,ba:0.13,lo:0.10,ve:0.20,po:0.22,co:0.09,ep:0.19,br:0.29,ab:0.26};
  var PG={a:[0.02,0.075,-0.11],p:0,r:8},PD={a:[0.02,0.075,0.11],p:0,r:8};
  var S3={b:[0,0.93,0],o:[0,0,0,0],d:0,t:4,jg:PG,jd:PD,bg:{f:[4,8,10]},bd:{f:[4,8,10]}};
  var TAPIS={k:'tapis',x:[-1.05,0.95],z:[-0.4,0.4]},P3={};
  function surPointes(p){var c=Math.cos(p*D2R),s=Math.sin(p*D2R);return [-(DM.ba*c+DM.ch*s),0.15-(DM.ba*s-DM.ch*c)];}
  P3.echauf={A:mk(S3,{b:[0,0.95,0],jg:{a:[0.36,0.52,-0.1],p:-20},jd:{a:[0,0.075,0.1],p:0},bg:{f:[-35,12,70]},bd:{f:[45,12,70]}}),
    M:mk(S3,{b:[0,0.915,0],jg:{a:[0,0.075,-0.1],p:0},jd:{a:[0,0.075,0.1],p:0},bg:{f:[5,12,70]},bd:{f:[5,12,70]}}),
    B:mk(S3,{b:[0,0.95,0],jg:{a:[0,0.075,-0.1],p:0},jd:{a:[0.36,0.52,0.1],p:-20},bg:{f:[45,12,70]},bd:{f:[-35,12,70]}}),
    cam:[38,8],mus:['quadg','quadd'],acc:[]};
  P3.squat={A:mk(S3,{bg:{f:[8,6,12]},bd:{f:[8,6,12]}}),B:mk(S3,{b:[-0.25,0.53,0],o:[38,0,0,0],d:6,t:8,bg:{f:[128,8,4]},bd:{f:[128,8,4]}}),
    cam:[14,6],mus:['quadg','quadd','fessg','fessd'],acc:[],fl:'B'};
  P3['step-down']={A:mk(S3,{b:[-0.02,1.13,0.01],jd:{a:[-0.02,0.275,0.09],p:0,r:5},jg:{a:[0.2,0.33,-0.11],p:-10},bg:{f:[10,8,15]},bd:{f:[10,8,15]}}),
    B:mk(S3,{b:[-0.13,0.83,0],o:[22,0,0,0],t:8,jd:{a:[-0.02,0.275,0.09],p:0,r:5},jg:{a:[0.3,0.09,-0.11],p:15},bg:{f:[95,10,6]},bd:{f:[95,10,6]}}),
    cote:'d',cam:[50,10],mus:['quadd','fessd','moyfessd'],acc:[{k:'marche',x:[-0.24,0.14],z:[-0.02,0.32],h:0.2}],axe:'d',equil:1,fl:'B'};
  var PT={b:[0,0.125,0],o:[-90,0,0,0],d:0,t:-90,jd:{a:[0.4,0.085,0.12],p:0,g:[0.3,1,0]},jg:{f:[30,0,0,-10]},
    bg:{m:[0,0.035,-0.28],c:[0,0.3,-1]},bd:{m:[0,0.035,0.28],c:[0,0.3,1]}};
  P3['pont-1j']={A:PT,B:mk(PT,{b:[0,0.37,0],o:[-120,0,0,0],jg:{f:[-10,0,0,-10]}}),cote:'d',cam:[6,5],mus:['fessd','ischd'],acc:[TAPIS],fl:'B'};
  var pa=surPointes(18),pb=surPointes(-32),MUR={m:[0.31,1.3,0.25],c:[0,-1,0.4]};
  P3.pointes={A:mk(S3,{b:[pa[0],pa[1]+0.855,0],o:[3,0,0,0],jg:{o:[0,0.15,-0.1],p:18},jd:{o:[0,0.15,0.1],p:18},bg:{f:[6,8,14]},bd:MUR}),
    B:mk(S3,{b:[pb[0],pb[1]+0.855,0],o:[3,0,0,0],jg:{o:[0,0.15,-0.1],p:-32},jd:{o:[0,0.15,0.1],p:-32},bg:{f:[6,8,14]},bd:MUR}),
    cam:[-20,8],mus:['molg','mold'],acc:[{k:'marche',x:[-0.02,0.3],z:[-0.3,0.34],h:0.15},{k:'mur',x:0.33,z:[-0.7,0.32]}],fl:'B'};
  var PL={b:[0,0.27,0],o:[81,0,0,0],d:0,jg:{o:[-0.89,0.02,-0.08],p:-75,g:[0,-1,0]},jd:{o:[-0.89,0.02,0.08],p:-75,g:[0,-1,0]},
    bg:{m:[0.77,0.045,-0.11],c:[-0.2,-1,0]},bd:{m:[0.77,0.045,0.11],c:[-0.2,-1,0]}};
  P3.planche={A:PL,B:mk(PL,{b:[0,0.262,0]}),cam:[35,30],mus:['abdos','fessg','fessd'],acc:[TAPIS],souffle:1};
  var PLL={b:[-0.058,0.383,0],o:[74,-90,0,0],d:0,jg:{a:[-0.86,0.06,0],g:[0,0,1]},jd:{a:[-0.86,0.16,0],g:[0,0,1]},
    bg:{m:[0.47,0.035,0.25],c:[0,-1,-0.3]},bd:{f:[0,90,0]}};
  P3['planche-lat']={A:PLL,B:mk(PLL,{b:[-0.058,0.398,0],o:[72,-90,0,0]}),cote:'g',cam:[0,14],mus:['abdos','moyfessg'],acc:[TAPIS],souffle:1};
  var DB={b:[0,0.13,0],o:[-90,0,0,0],d:0,jg:{f:[90,6,90,0]},jd:{f:[90,6,90,0]},bg:{f:[90,10,0]},bd:{f:[90,10,0]}};
  P3['dead-bug']={A:DB,B:mk(DB,{jg:{f:[12,6,4,-10]},bd:{f:[172,10,0]}}),B2:mk(DB,{jd:{f:[12,6,4,-10]},bg:{f:[172,10,0]}}),
    cam:[30,40],mus:['abdos'],acc:[TAPIS],fl:'Pd',fl2:'Pg'};   // B2 : l'autre diagonale, une répétition sur deux
  var AB={b:[0,0.26,0],o:[90,-90,0,0],d:0,jg:{f:[12,0,25,0]},jd:{f:[0,4,0,0]},bg:{f:[172,4,0]},bd:{m:[0.4,0.04,0.22],c:[0.2,1,0.4]}};
  P3.abduction={A:AB,B:mk(AB,{jd:{f:[0,38,0,0]}}),cote:'d',cam:[0,20],mus:['moyfessd','fessd'],acc:[TAPIS],fl:'Ad'};
  P3['sdt-1j']={A:mk(S3,{b:[0,0.93,0.01],t:undefined,jd:{a:[0,0.075,0.1],p:0,r:5},jg:{f:[-12,4,35,-10]},bg:{f:[2,6,8]},bd:{f:[2,6,8]}}),
    B:mk(S3,{b:[-0.14,0.86,0.01],o:[78,0,0,0],t:undefined,jd:{a:[0,0.075,0.1],p:0,r:5},jg:{f:[0,4,5,-5]},bg:{f:[78,6,8]},bd:{f:[78,6,8]}}),
    cote:'d',cam:[32,12],mus:['fessd','ischd'],acc:[],axe:'d',equil:1,fl:'N'};

  /* Courbes de mouvement : phase freinée à vitesse quasi constante (entrée et sortie adoucies, honnête avec
     le tempo du plan) ; phase concentrique avec légère anticipation puis petit dépassement amorti (ressort). */
  function freine(u){var a=0.14,v=1/(1-a);return u<a?v*u*u/(2*a):u>1-a?1-v*(1-u)*(1-u)/(2*a):v*(u-a/2);}
  function ressort(x){var k=7,w=6.8;return 1-Math.exp(-k*x)*(Math.cos(w*x)+(k/w)*Math.sin(w*x));}
  function pousse(u){var a=0.14;if(u<a)return -0.035*Math.sin(Math.PI*u/a);return ressort((u-a)/(1-a))/ressort(1);}
  function sDe(exo,e){var p=P[exo];if(!e)return 0;if(e.ph===1)return 1;if(e.ph===3)return 0;
    var ecc=(p.ecc==='AB'&&e.ph===0)||(p.ecc==='BA'&&e.ph===2),f=ecc?freine(e.u):p.ecc?pousse(e.u):ease(e.u);return e.ph===0?f:1-f;}
  function effort(exo,e,mode){var p=P[exo];if(mode==='prep')return 0.1;if(mode==='tenue'||p.tenue)return 0.75;if(!e)return 0.5;
    return e.ph===0||e.ph===2?1:(e.ph===1&&p.tient)?0.9:0.2;}
  function mix(a,b,s){if(a==null||b==null)return a==null?b:a;if(typeof a==='number')return a+(b-a)*s;
    if(Array.isArray(a))return a.map(function(v,i){return v+(b[i]-v)*s;});
    var o={},k;for(k in a)o[k]=(k in b)?mix(a[k],b[k],s):a[k];for(k in b)if(!(k in a))o[k]=b[k];return o;}
  function alt3(exo,e){return !!(e&&P3[exo].B2&&e.n%2);}
  function pose3(exo,s,alt){var p=P3[exo];if(alt&&p.B2)return mix(p.A,p.B2,s);return p.M?(s<0.5?mix(p.A,p.M,s*2):mix(p.M,p.B,s*2-1)):mix(p.A,p.B,s);}

  /* ── Chargement et moteur ── */
  function webgl(){try{var c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){return false;}}
  function charger3D(){if(T3)return Promise.resolve(T3);if(L3)return L3;
    if(ECHEC3||!webgl()){ECHEC3=true;return Promise.reject(new Error('WebGL indisponible'));}
    L3=import(new URL('src/vendor/three.module.min.js',document.baseURI).href).then(function(m){T3=m;return m;})
      .catch(function(e){L3=null;ECHEC3=true;throw e;});
    return L3;}
  function pret3D(){if(!T3||ECHEC3)return false;try{moteur();return true;}catch(e){console.warn('renfo 3D',e);ECHEC3=true;return false;}}
  function V(x,y,z){return new T3.Vector3(x||0,y||0,z||0);}
  function rq(ax,deg){return new T3.Quaternion().setFromAxisAngle(ax,deg*D2R);}
  function base(y,xh){y=y.clone().normalize();var x=xh.clone().sub(y.clone().multiplyScalar(xh.dot(y)));
    if(x.lengthSq()<1e-8){x=Math.abs(y.x)<0.9?V(1,0,0):V(0,0,1);x.sub(y.clone().multiplyScalar(x.dot(y)));}x.normalize();
    return new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(x,y,V().crossVectors(x,y)));}
  function ik2(h,t,l1,l2,pole){var d=t.clone().sub(h),dist=d.length()||1e-4,u=d.divideScalar(dist),dd=Math.min(dist,l1+l2-0.002);
    var x=(l1*l1-l2*l2+dd*dd)/(2*dd),hh=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().sub(u.clone().multiplyScalar(pole.dot(u)));
    if(p.lengthSq()<1e-8)p.set(0,1,0);p.normalize();
    return [h.clone().add(u.clone().multiplyScalar(x)).add(p.multiplyScalar(hh)),h.clone().add(u.multiplyScalar(dd))];}
  /* squelette : positions des articulations et repères des segments pour une pose */
  function resoudre(Q,ext){var X=AX.x,Y=AX.y,Z=AX.z,o=Q.o||[0,0,0,0],R={};ext=ext||{};
    var qb=rq(Y,o[2]).multiply(rq(Z,-o[0])).multiply(rq(Y,o[1])).multiply(rq(X,o[3]+(ext.roul||0)));
    var B=V(Q.b[0],Q.b[1],Q.b[2]+(ext.dz||0)),d=Q.d||0,qL=qb.clone().multiply(rq(Z,-d*0.4)),qC=qL.clone().multiply(rq(Z,-d*0.6));
    var Ta=B.clone().add(V(0,DM.lo,0).applyQuaternion(qb)),C=Ta.clone().add(V(0,DM.ve,0).applyQuaternion(qL)),N=C.clone().add(V(0,DM.po,0).applyQuaternion(qC));
    var qT=Q.t==null?qC.clone():rq(Y,o[2]).multiply(rq(Z,-Q.t)),qM=qC.clone().slerp(qT,0.5),NT=N.clone().add(V(0,DM.co,0).applyQuaternion(qM));
    R.B=B;R.Ta=Ta;R.C=C;R.N=N;R.qb=qb;R.qL=qL;R.qC=qC;R.qM=qM;R.qT=qT;R.T=NT.add(V(0.012,0.1,0).applyQuaternion(qT));
    ['g','d'].forEach(function(c){var sg=c==='g'?-1:1,L=Q['j'+c],H=B.clone().add(V(0,0,sg*DM.hw).applyQuaternion(qb)),K,A,qF,av;
      if(L.f){var f=L.f,ql=qb.clone().multiply(rq(X,-sg*f[1])).multiply(rq(Z,f[0])),qs=ql.clone().multiply(rq(Z,-f[2]));
        K=H.clone().add(V(0,-DM.cu,0).applyQuaternion(ql));A=K.clone().add(V(0,-DM.ja,0).applyQuaternion(qs));
        qF=qs.multiply(rq(Z,f[3]||0));av=V(1,0,0).applyQuaternion(ql);}
      else{qF=rq(Y,-sg*(L.r||0)).multiply(rq(Z,L.p||0));
        var T=L.o?V(L.o[0],L.o[1],L.o[2]).sub(V(DM.ba,-DM.ch,0).applyQuaternion(qF)):V(L.a[0],L.a[1],L.a[2]);
        av=L.g?V(L.g[0],L.g[1],L.g[2]):V(1,0.15,0).applyQuaternion(rq(Y,-sg*(L.r||0)));
        var k2=ik2(H,T,DM.cu,DM.ja,av);K=k2[0];A=k2[1];if(L.p==null&&!L.o)qF=base(K.clone().sub(A),av);}
      R['H'+c]=H;R['K'+c]=K;R['A'+c]=A;R['qF'+c]=qF;R['av'+c]=av;
      var M=Q['b'+c],S=N.clone().add(V(0,-0.03,sg*DM.ep).applyQuaternion(qC)),E,Wr,ah;
      if(M.f){var qa=qC.clone().multiply(rq(X,-sg*M.f[1])).multiply(rq(Z,M.f[0])),qf=qa.clone().multiply(rq(Z,M.f[2]));
        E=S.clone().add(V(0,-DM.br,0).applyQuaternion(qa));Wr=E.clone().add(V(0,-DM.ab,0).applyQuaternion(qf));ah=V(1,0,0).applyQuaternion(qa);}
      else{var k3=ik2(S,V(M.m[0],M.m[1],M.m[2]),DM.br,DM.ab,M.c?V(M.c[0],M.c[1],M.c[2]):V(-1,-0.4,sg*0.3));E=k3[0];Wr=k3[1];ah=V(1,0,0).applyQuaternion(qC);}
      R['S'+c]=S;R['E'+c]=E;R['P'+c]=Wr;R['ah'+c]=ah;});
    return R;}
  function orteil(R,c){return R['A'+c].clone().add(V(DM.ba,-DM.ch,0).applyQuaternion(R['qF'+c]));}

  /* ── Le mannequin : capsules effilées, sphères aux articulations, satiné, sans visage ── */
  function jeton(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
  function couleur(n,m,k){var c=new T3.Color().setStyle(jeton(n));if(m)c.lerp(new T3.Color().setStyle(jeton(m)),k);return c;}
  function fuseau(r0,r1,L,bo){var V2=T3.Vector2,pts=[],i,n=6,a;
    for(i=0;i<=n;i++){a=-Math.PI/2+Math.PI/2*i/n;pts.push(new V2(r0*Math.cos(a),r0*Math.sin(a)));}
    for(i=1;i<10;i++){var u=i/10;pts.push(new V2(r0+(r1-r0)*u+(bo||0)*Math.sin(Math.PI*u),L*u));}
    for(i=0;i<=n;i++){a=Math.PI/2*i/n;pts.push(new V2(Math.max(1e-4,r1*Math.cos(a)),L+r1*Math.sin(a)));}
    return new T3.LatheGeometry(pts,22);}
  function ovo(g,sx,sy,sz,cx,cy,cz,mat){var m=new T3.Mesh(g,mat);m.scale.set(sx,sy,sz);m.position.set(cx||0,cy||0,cz||0);return m;}
  var MUS={quad:['cuisse',[0.008,0.22,0],[0.082,0.17,0.08],Math.PI,2.3],isch:['cuisse',[-0.008,0.24,0],[0.082,0.16,0.08],0,2.3],
    mol:['jambe',[-0.008,0.13,0],[0.062,0.11,0.058],0,2.5],fess:['bassin',[-0.05,0,0.072],[0.085,0.09,0.08],0,2.4],
    moyfess:['bassin',[-0.005,0.06,0.13],[0.06,0.06,0.058],Math.PI/2,2.5],abdos:['ventre',[0.012,0.09,0],[0.112,0.125,0.12],Math.PI,1.7]};
  function mannequin(){var T=T3,m={patches:[]},root=new T.Group(),sph=new T.SphereGeometry(1,24,18);
    var corps=new T.MeshStandardMaterial({color:couleur('--bg-card','--ligne-forte',0.35),roughness:0.38,metalness:0}),
      art=new T.MeshStandardMaterial({color:couleur('--gris-clair','--ligne-forte',0.5),roughness:0.45,metalness:0}),
      mus=new T.MeshStandardMaterial({color:couleur('--primary-clair','--bg-card',0.25),emissive:couleur('--primary'),emissiveIntensity:0.2,
        roughness:0.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    E3.mat={corps:corps,art:art,mus:mus};
    function seg(nom,maille){var g=new T.Group();g.name=nom;if(maille)g.add(maille);root.add(g);m[nom]=g;return g;}
    seg('bassin',ovo(sph,0.12,0.115,0.175,-0.01,0.035,0,corps));seg('ventre',ovo(sph,0.11,0.16,0.155,0.005,0.1,0,corps));
    m.torse=ovo(sph,0.125,0.17,0.185,0,0.1,0,corps);seg('poitrine',m.torse);
    var cou=new T.CapsuleGeometry(0.045,0.06,6,16);cou.translate(0,0.045,0);seg('cou',new T.Mesh(cou,corps));
    seg('tete',ovo(sph,0.1,0.118,0.082,0,0,0,corps));
    var gc=fuseau(0.083,0.056,DM.cu,0.008),gj=fuseau(0.054,0.036,DM.ja,0.012),gb=fuseau(0.05,0.04,DM.br,0.006),ga=fuseau(0.041,0.03,DM.ab,0.004);
    var gp=new T.CapsuleGeometry(0.042,0.15,6,16);gp.rotateZ(-Math.PI/2);gp.scale(1,0.68,0.95);gp.translate(0.055,-0.045,0);
    ['g','d'].forEach(function(c){seg('cuisse'+c,new T.Mesh(gc,corps));seg('jambe'+c,new T.Mesh(gj,corps));seg('pied'+c,new T.Mesh(gp,corps));
      seg('bras'+c,new T.Mesh(gb,corps));seg('avb'+c,new T.Mesh(ga,corps));seg('main'+c,ovo(sph,0.024,0.06,0.042,0,0.05,0,corps));
      [['genou',0.056],['cheville',0.04],['coude',0.043],['epaule',0.06],['poignet',0.032]].forEach(function(j){
        var s=new T.Mesh(sph,art);s.scale.setScalar(j[1]);root.add(s);m[j[0]+c]=s;});});
    /* muscles travaillés : surfaces superposées à émission orange */
    Object.keys(MUS).forEach(function(k){var d=MUS[k];(d[0]==='ventre'?['']:['g','d']).forEach(function(c){
      var sg=c==='g'?-1:1,lat=d[0]==='bassin',ph=d[3]+(lat&&c==='g'&&k==='moyfess'?Math.PI:0);
      var g=new T.SphereGeometry(1,22,14,ph-d[4]/2,d[4],0.3,Math.PI-0.6),p=new T.Mesh(g,mus);
      p.scale.set(d[2][0],d[2][1],d[2][2]);p.position.set(d[1][0],d[1][1],d[1][2]*(lat?sg:1));p.cle=k+c;p.visible=false;
      m[d[0]==='ventre'?'ventre':d[0]+(lat?'':c)].add(p);m.patches.push(p);});});
    root.traverse(function(o){if(o.isMesh){o.castShadow=true;o.receiveShadow=false;}});
    m.root=root;return m;}
  function moteur(){if(E3)return E3;var T=T3;AX={x:V(1,0,0),y:V(0,1,0),z:V(0,0,1)};
    var cv=document.createElement('canvas');cv.className='rf-3d-c';
    var r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'});
    E3={r:r,cv:cv,pr:Math.min(2,window.devicePixelRatio||1),w:0,h:0};MOTEURS++;
    r.setPixelRatio(E3.pr);r.setClearAlpha(0);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
    r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1;
    var sc=new T.Scene(),cam=new T.PerspectiveCamera(FOV,4/3,0.05,30),monde=new T.Group();sc.add(monde);E3.scene=sc;E3.cam=cam;E3.monde=monde;
    var blanc=couleur('--bg-card');
    sc.add(new T.HemisphereLight(blanc,couleur('--gris-clair','--ligne-forte',0.5),1.3));
    var key=new T.DirectionalLight(blanc,2.3);key.castShadow=true;key.shadow.mapSize.set(512,512);
    var sca=key.shadow.camera;sca.left=-1.4;sca.right=1.4;sca.top=1.4;sca.bottom=-1.4;sca.near=0.1;sca.far=9;
    key.shadow.bias=-0.0006;key.shadow.normalBias=0.02;key.shadow.radius=3;sc.add(key);sc.add(key.target);E3.key=key;
    var rim=new T.DirectionalLight(blanc,1.1);rim.position.set(-1.6,1.9,-2.3);sc.add(rim);E3.rim=rim;
    var sol=new T.Mesh(new T.PlaneGeometry(9,9),new T.ShadowMaterial({color:couleur('--texte'),opacity:0.17}));
    sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;sc.add(sol);
    var bx=new T.BoxGeometry(1,1,1);
    function acc(nom,col,ombre){var a=new T.Mesh(bx,new T.MeshStandardMaterial({color:col,roughness:0.85,metalness:0}));a.receiveShadow=true;a.castShadow=!!ombre;a.visible=false;monde.add(a);E3[nom]=a;}
    acc('tapis',couleur('--primary-fond'),0);acc('marche',couleur('--gris-clair','--ligne-forte',0.3),1);acc('mur',couleur('--gris-fond','--ligne-forte',0.35),0);
    /* repères : trajectoire du bassin, flèche de direction, axe pied-genou */
    var prim=couleur('--primary'),N=72,tg=new T.BufferGeometry();
    tg.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));tg.setAttribute('color',new T.BufferAttribute(new Float32Array(N*3),3));
    E3.trace=new T.Line(tg,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:0.95,depthTest:false}));E3.trace.renderOrder=5;E3.trace.frustumCulled=false;E3.trace.visible=false;monde.add(E3.trace);E3.nTrace=N;
    var mf=new T.MeshBasicMaterial({color:prim,transparent:true,opacity:0,depthWrite:false}),fl=new T.Group(),
      ft=new T.Mesh(new T.CylinderGeometry(0.011,0.011,0.15,10),mf),fc=new T.Mesh(new T.ConeGeometry(0.034,0.07,16),mf);
    ft.position.y=0.075;fc.position.y=0.185;fl.add(ft);fl.add(fc);fl.visible=false;monde.add(fl);E3.fleche=fl;E3.matFl=mf;
    var ax=new T.Mesh(new T.CylinderGeometry(0.006,0.006,1,8),new T.MeshBasicMaterial({color:prim,transparent:true,opacity:0.75,depthWrite:false}));
    ax.visible=false;monde.add(ax);E3.axe=ax;E3.coulTrace=[prim,couleur('--gris-fond')];
    E3.man=mannequin();monde.add(E3.man.root);
    /* liberer() perd le contexte exprès (forceContextLoss) après E3=null : ce n'est pas une panne */
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();if(E3&&E3.cv===cv)perdu3D();});
    return E3;}
  function liberer(){if(!E3)return;var e=E3;E3=null;MOTEURS--;
    try{e.scene.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});e.r.dispose();e.r.forceContextLoss();}catch(x){}
    if(e.cv.parentNode)e.cv.parentNode.removeChild(e.cv);}
  function perdu3D(){PERTES++;if(PERTES>=2)ECHEC3=true;VIG.forEach(function(v){if(v.c3){v.c3.remove();v.c3=null;}v.el.classList.remove('rf-3d','rf-att');});
    if(G&&G.rig&&G.rig.v3){var svg=q('.rf-g-svg');svg.style.display='';G.rig=new Rig(svg,G.rig.exo);G.rig.pose(0);}
    if(E3){var e=E3;E3=null;MOTEURS--;if(e.cv.parentNode)e.cv.parentNode.removeChild(e.cv);}}
  function taille(w,h){if(E3.w!==w||E3.h!==h){E3.r.setSize(w,h,false);E3.w=w;E3.h=h;}var a=w/h;if(Math.abs(E3.cam.aspect-a)>1e-3){E3.cam.aspect=a;E3.cam.updateProjectionMatrix();}}

  /* ── Mise en scène d'une image ── */
  function pl(g,p,qq){g.position.copy(p);g.quaternion.copy(qq);}
  function poserMannequin(m,R){pl(m.bassin,R.B,R.qb);pl(m.ventre,R.Ta,R.qL);pl(m.poitrine,R.C,R.qC);pl(m.cou,R.N,R.qM);pl(m.tete,R.T,R.qT);
    ['g','d'].forEach(function(c){var H=R['H'+c],K=R['K'+c],A=R['A'+c],S=R['S'+c],E=R['E'+c],W=R['P'+c];
      pl(m['cuisse'+c],H,base(K.clone().sub(H),R['av'+c]));pl(m['jambe'+c],K,base(A.clone().sub(K),R['av'+c]));pl(m['pied'+c],A,R['qF'+c]);
      pl(m['bras'+c],S,base(E.clone().sub(S),R['ah'+c]));var qa=base(W.clone().sub(E),R['ah'+c]);pl(m['avb'+c],E,qa);pl(m['main'+c],W,qa);
      m['genou'+c].position.copy(K);m['cheville'+c].position.copy(A);m['coude'+c].position.copy(E);m['epaule'+c].position.copy(S);m['poignet'+c].position.copy(W);});}
  function accessoires(exo){var l=P3[exo].acc;['tapis','marche','mur'].forEach(function(k){E3[k].visible=false;});
    l.forEach(function(a){var o=E3[a.k];o.visible=true;
      if(a.k==='tapis'){o.scale.set(a.x[1]-a.x[0],0.012,a.z[1]-a.z[0]);o.position.set((a.x[0]+a.x[1])/2,0.006,(a.z[0]+a.z[1])/2);}
      if(a.k==='marche'){o.scale.set(a.x[1]-a.x[0],a.h,a.z[1]-a.z[0]);o.position.set((a.x[0]+a.x[1])/2,a.h/2,(a.z[0]+a.z[1])/2);}
      if(a.k==='mur'){o.scale.set(0.03,1.9,a.z[1]-a.z[0]);o.position.set(a.x+0.015,0.95,(a.z[0]+a.z[1])/2);}});}
  /* cadrage : tout le mouvement (poses A, milieu, B) dans le champ pour l'angle de vue de l'exercice */
  function points(exo){var p3=P3[exo],out=[];[0,0.25,0.5,0.75,1].forEach(function(s){var R=resoudre(pose3(exo,s));
      out.push([R.B,0.14],[R.N,0.12],[R.T,0.13]);['g','d'].forEach(function(c){out.push([R['K'+c],0.07],[R['A'+c],0.06],[orteil(R,c),0.05],[R['S'+c],0.07],[R['E'+c],0.05],[R['P'+c],0.06]);});});
    p3.acc.forEach(function(a){if(a.k==='marche')[a.x[0],a.x[1]].forEach(function(x){[0,a.h].forEach(function(y){out.push([V(x,y,(a.z[0]+a.z[1])/2),0.02]);});});
      if(a.k==='mur')out.push([V(a.x,0.2,0),0.02],[V(a.x,1.55,0),0.02]);});
    return out;}
  function ajuster(exo,asp,serre){var k=exo+'|'+asp.toFixed(2)+(serre?'s':'');if(CAD[k])return CAD[k];var p3=P3[exo],pts=points(exo),bx=new T3.Box3();
    pts.forEach(function(q){bx.expandByPoint(q[0]);});var ci=bx.getCenter(V()),az=p3.cam[0]*D2R,el=p3.cam[1]*D2R;
    var dir=V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)),f=dir.clone().negate(),r=V().crossVectors(f,AX.y).normalize(),u=V().crossVectors(r,f);
    var tv=Math.tan(FOV/2*D2R)*(serre?1.02:0.94),th=tv*asp,D=0;
    pts.forEach(function(q){var w=q[0].clone().sub(ci);D=Math.max(D,(Math.abs(w.dot(r))+q[1])/th-w.dot(f),(Math.abs(w.dot(u))+q[1])/tv-w.dot(f));});
    var R0=resoudre(pose3(exo,0)),R1=resoudre(pose3(exo,1)),R2=p3.B2?resoudre(pose3(exo,1,true)):null;
    CAD[k]={ci:ci,D:D,fl:p3.fl?pt3(R1,p3.fl).sub(pt3(R0,p3.fl)):null,fl2:R2?pt3(R2,p3.fl2).sub(pt3(R0,p3.fl2)):null,va:R1.B.distanceTo(R0.B)>0.05};return CAD[k];}
  function pt3(R,k){return (k==='Pd'||k==='Pg'||k==='Ad'||k==='N'?R[k]:R.B).clone();}
  function placerCam(c){var az=c.az*D2R,el=c.el*D2R;
    E3.cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(c.D*c.k).add(c.ci);E3.cam.lookAt(c.ci);}
  function camBase(exo,asp,daz,k,mir,serre){var f=ajuster(exo,asp,serre),c=P3[exo].cam,ci=f.ci.clone();if(mir)ci.z=-ci.z;
    var az=c[0]+(daz||0);return {az:mir?180-az:az,el:c[1],ci:ci,D:f.D,k:k||1};}
  function melangeCam(a,b,s){return {az:a.az+(b.az-a.az)*s,el:a.el+(b.el-a.el)*s,ci:a.ci.clone().lerp(b.ci,s),D:a.D+(b.D-a.D)*s,k:a.k+(b.k-a.k)*s};}
  function scene3(exo,s,o){var p3=P3[exo],m=E3.man,t=o.t,ext=null;
    if(p3.equil&&!RED)ext={dz:0.006*Math.sin(t*3.46)+0.003*Math.sin(t*8.6+1.3),roul:0.9*Math.sin(t*3.46+0.5)};
    var R=resoudre(pose3(exo,s,o.alt),ext);poserMannequin(m,R);
    var b=p3.souffle&&!RED?0.5+0.5*Math.sin(t*2*Math.PI/3.4):0;m.torse.scale.set(0.125*(1+0.035*b),0.17*(1+0.012*b),0.185*(1+0.03*b));
    E3.mat.mus.emissiveIntensity=0.08+0.9*o.eff*(RED?1:0.88+0.12*Math.sin(t*2*Math.PI*1.6));
    m.patches.forEach(function(pt){pt.visible=p3.mus.indexOf(pt.cle)>=0;});accessoires(exo);
    E3.monde.scale.z=o.mir?-1:1;var ci=ajuster(exo,E3.cam.aspect).ci.clone();if(o.mir)ci.z=-ci.z;E3.key.target.position.copy(ci);E3.key.position.copy(ci).add(V(1.3,2.7,o.mir?-1.9:1.9));E3.rim.position.set(-1.6,1.9,o.mir?2.3:-2.3);
    E3.trace.visible=false;E3.fleche.visible=false;E3.axe.visible=false;return R;}
  /* repères de la séance guidée */
  function reperes(v,R,o){var p3=P3[v.exo],f=ajuster(v.exo,E3.cam.aspect),i=v.inf||{},mvt=i.ph!=null&&!i.tenue&&!i.prep;
    if(f.va&&mvt&&!RED){var h=v.hist,n=E3.nTrace,g=E3.trace.geometry,pos=g.attributes.position,col=g.attributes.color,c0=E3.coulTrace[1],c1=E3.coulTrace[0],tmp=new T3.Color();
      h.push({p:R.B.clone(),t:o.t});while(h.length>n||(h.length&&o.t-h[0].t>1.6))h.shift();
      for(var j=0;j<n;j++){var e=h[Math.min(j,h.length-1)],a=h.length>1?Math.min(j,h.length-1)/(h.length-1):1;pos.setXYZ(j,e.p.x,e.p.y,e.p.z);tmp.copy(c0).lerp(c1,a*a);col.setXYZ(j,tmp.r,tmp.g,tmp.b);}
      pos.needsUpdate=true;col.needsUpdate=true;E3.trace.visible=h.length>2;}
    else v.hist=[];
    var alt=alt3(v.exo,i),fv=alt?f.fl2:f.fl;
    if(fv&&fv.length()>0.05&&mvt&&!RED&&(i.ph===0||i.ph===2)&&i.el<0.8){var d=fv.clone().normalize();if(i.ph===2)d.negate();
      var pt=pt3(R,alt?p3.fl2:p3.fl),cr=V().crossVectors(E3.cam.getWorldDirection(V()),AX.y).normalize();if(v.mir)cr.z=-cr.z;
      E3.fleche.position.copy(pt).add(cr.multiplyScalar(-0.34)).sub(d.clone().multiplyScalar(0.12));
      E3.fleche.quaternion.setFromUnitVectors(AX.y,d);E3.matFl.opacity=0.9*Math.sin(Math.PI*Math.min(1,i.el/0.8));E3.fleche.visible=true;}
    if(p3.axe&&(mvt||i.prep)){var c=p3.axe,o1=orteil(R,c),K=R['K'+c],dd=K.clone().sub(o1),L=dd.length()+0.12;
      E3.axe.scale.set(1,L,1);E3.axe.position.copy(o1).add(dd.clone().normalize().multiplyScalar(L/2));E3.axe.quaternion.setFromUnitVectors(AX.y,dd.normalize());E3.axe.visible=true;}}
  /* vignette : rendue dans le moteur partagé puis copiée dans son canvas 2D */
  function brancher3D(v){if(!document.body.contains(v.el)||!P3[v.exo]||!pret3D()){v.el.classList.remove('rf-att');return;}
    var c=document.createElement('canvas');v.c3=c;v.ctx=c.getContext('2d');v.du=true;v.vu=!IO;v.el.appendChild(c);v.el.classList.add('rf-3d');v.el.classList.remove('rf-att');
    if(!IO&&window.IntersectionObserver)IO=new IntersectionObserver(function(es){es.forEach(function(e){var x=e.target._rf;if(x){x.vu=e.isIntersecting;if(x.vu)demarrer();}});},{rootMargin:'60px'});
    if(IO)IO.observe(v.el);}
  function rendreVig(v,now){var w=v.el.clientWidth,h=v.el.clientHeight;if(!w||!h)return;var cw=Math.round(w*E3.pr),ch=Math.round(h*E3.pr),t=now/1000;
    if(v.c3.width!==cw||v.c3.height!==ch){v.c3.width=cw;v.c3.height=ch;}taille(w,h);
    var e=RED?null:etat(v.c,t),s=RED?(P[v.exo].tenue?0:1):sDe(v.exo,e),dt=v.t3?Math.min(0.2,(now-v.t3)/1000):1;
    v.eff+=(effort(v.exo,e)-v.eff)*Math.min(1,dt*6);
    placerCam(camBase(v.exo,w/h,0,1,false,true));scene3(v.exo,s,{t:t,eff:v.eff,alt:alt3(v.exo,e)});E3.r.render(E3.scene,E3.cam);
    v.ctx.clearRect(0,0,cw,ch);v.ctx.drawImage(E3.cv,0,0,cw,ch);v.t3=now;v.du=false;}
  function vigs3D(now){VIG.filter(function(v){return v.c3&&(v.du||(v.vu&&!RED&&now-v.t3>=66));})
    .sort(function(a,b){return a.t3-b.t3;}).slice(0,3).forEach(function(v){rendreVig(v,now);});}
  /* séance guidée : même interface que Rig (pose(s, info)), rendu à 60 images/s dans la scène */
  function Vue3(exo,de,mir){this.v3=true;this.exo=exo;this.mir=!!mir;this.s=0;this.inf=null;this.t0=performance.now()/1000;this.de=de||null;this.eff=0.2;this.hist=[];}
  Vue3.prototype.pose=function(s,inf){this.s=s;this.inf=inf||null;};
  function rendreGuide(v,dt){var sc=q('.rf-g-scene'),cv=E3.cv;if(cv.parentNode!==sc)sc.appendChild(cv);cv.style.display='';
    var w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;taille(w,h);
    var t=performance.now()/1000,i=v.inf||{},s=(i.ph!=null&&!i.tenue&&!RED)?sDe(v.exo,i):v.s;
    v.eff+=(effort(v.exo,i.ph!=null?i:null,i.prep>0?'prep':i.tenue?'tenue':null)-v.eff)*Math.min(1,dt*5);
    /* caméra : tour d'orbite doux pendant la mise en place, puis posée avec une dérive lente de ±6° ;
       transition de 600 ms depuis le cadrage de l'exercice précédent */
    var daz=0,k=1;if(!RED){if(i.prep>0){daz=-70*(1-ease(1-Math.min(1,i.prep/5)));k=1.06;}else daz=6*Math.sin((t-v.t0)*2*Math.PI/16);}
    var c=camBase(v.exo,w/h,daz,k,v.mir);if(v.de&&!RED){var a=(t-v.t0)/0.6;if(a<1)c=melangeCam(v.de,c,ease(a));else v.de=null;}
    v.cam=c;G.cam3=c;placerCam(c);var R=scene3(v.exo,s,{t:t,eff:v.eff,mir:v.mir,alt:alt3(v.exo,i.ph!=null?i:null)});reperes(v,R,{t:t});E3.r.render(E3.scene,E3.cam);}

  /* ── Vignettes de « Le déroulé » ── */
  var VIG=[],raf=0,last=0,G=null;
  function demarrer(){if(!raf)raf=requestAnimationFrame(tick);}
  function tick(now){raf=0;var dt=last?Math.min((now-last)/1000,0.1):0;last=now;
    VIG=VIG.filter(function(v){var ok=document.body.contains(v.el);if(!ok&&IO)IO.unobserve(v.el);return ok;});
    VIG.forEach(function(v){if(!v.c3)v.r.pose(RED?(P[v.exo].tenue?0:1):etat(v.c,now/1000).s);});
    if(G){try{gTick(dt);if(G&&G.rig&&G.rig.v3&&E3){var pas=G.rig.inf&&G.rig.inf.tenue?50:33;
      if(now-(E3.tg||0)>=pas-4){rendreGuide(G.rig,E3.tg?Math.min(0.2,(now-E3.tg)/1000):0);E3.tg=now;}}}catch(e){console.warn('guide renfo',e);}}
    else if(E3){try{vigs3D(now);}catch(e){console.warn('renfo 3D',e);}if(!VIG.some(function(v){return v.c3;}))liberer();}
    var du=VIG.some(function(v){return v.c3&&v.du;});
    if((VIG.length&&!RED)||G||du)raf=requestAnimationFrame(tick);else last=0;}
  function vignette(b){if(!b||!b.exo||!P[b.exo])return '';var x=lire(b);
    return '<span class="rf-vig rf-att" data-exo="'+b.exo+'" data-tempo="'+(x.tempo||0)+'" aria-hidden="true"><svg preserveAspectRatio="xMidYMid meet" focusable="false"></svg></span>';}
  /* Le bonhomme SVG est monté tout de suite (repli) mais reste masqué 1,5 s le temps que la 3D arrive. */
  function monter(racine){var neufs=[];(racine||document).querySelectorAll('.rf-vig').forEach(function(sp){var exo=sp.getAttribute('data-exo');if(sp._rf||!P[exo])return;
      var v={el:sp,exo:exo,r:new Rig(sp.querySelector('svg'),exo),c:cyc(exo,+sp.getAttribute('data-tempo')||0),c3:null,t3:0,eff:0.2};sp._rf=v;VIG.push(v);neufs.push(v);});
    VIG.forEach(function(v){if(!v.c3)v.r.pose(RED?(P[v.exo].tenue?0:1):0);});
    if(neufs.length){var arme=setTimeout(function(){neufs.forEach(function(v){v.el.classList.remove('rf-att');});},1500);
      charger3D().then(function(){clearTimeout(arme);neufs.forEach(brancher3D);demarrer();},
        function(){clearTimeout(arme);neufs.forEach(function(v){v.el.classList.remove('rf-att');});});}
    demarrer();}
  function bouton(num,se){if(!se||!se.guide)return '';var g=se.guide;
    return '<button type="button" class="ac-btn ac-btn-o fs-revoir rf-lancer" onclick="RF.lancer('+num+','+JSON.stringify(se.id)+',this)">'+_acIco('play',20)+'Lancer la séance guidée</button>'
      +'<p class="ac-lb fs-revoir-l">'+g.tours+' tours · tempo du plan · récup chronométrée</p>';}

  /* ── Son et écran allumé ── */
  var AC=null,SON=true,WL=null;try{SON=localStorage.getItem('rf_son')!=='0';}catch(e){}
  function bip(f,d,v){if(!SON||!AC)return;try{var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type='sine';o.frequency.value=f;
    g.gain.setValueAtTime(v||0.2,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+0.02);}catch(e){}}
  function bip2(){bip(880,0.12);setTimeout(function(){bip(1175,0.2);},170);}
  function veille(on){try{if(on&&navigator.wakeLock&&!WL)navigator.wakeLock.request('screen').then(function(w){WL=w;w.addEventListener('release',function(){WL=null;});}).catch(function(){});
    else if(!on&&WL){WL.release();WL=null;}}catch(e){}}
  document.addEventListener('visibilitychange',function(){if(G&&document.visibilityState==='visible')veille(true);});

  /* ── Séance guidée en plein écran ── */
  function q(s){return G.dom.querySelector(s);}
  function lancer(num,id,btn){var se=(window.SEANCES_BY_WEEK&&SEANCES_BY_WEEK[num]||[]).find(function(x){return x.id===id;});if(!se||!se.guide)return;
    try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){AC=null;}
    charger3D().catch(function(){});
    var d=document.createElement('div');d.className='rf-g';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Séance guidée : '+se.titre);
    d.innerHTML='<header class="rf-g-tete"><button type="button" class="rf-ico" data-a="fermer" aria-label="Fermer la séance guidée">'+_acIco('croix',22)+'</button>'
      +'<p class="rf-g-prog" aria-live="polite"></p><button type="button" class="rf-ico" data-a="son"></button></header>'
      +'<div class="rf-g-barre" aria-hidden="true"></div>'
      +'<div class="rf-g-corps"><p class="rf-g-cote"></p><h2 class="rf-g-titre"></h2><p class="rf-g-dose"></p>'
      +'<div class="rf-g-scene" data-a="scene"><svg class="rf-g-svg" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"></svg></div>'
      +'<div class="rf-g-mesure"><p class="rf-g-phase" aria-live="polite"></p><p class="rf-g-cpt"></p></div><div class="rf-g-txt"></div></div>'
      +'<footer class="rf-g-pied"><button type="button" class="ac-btn ac-btn-2" data-a="b1"></button><button type="button" class="ac-btn ac-btn-o" data-a="b2"></button></footer>';
    document.body.appendChild(d);document.documentElement.classList.add('rf-ouvert');
    G={num:num,id:id,se:se,E:etapes(se),i:0,dom:d,debut:Date.now(),retour:btn||null};
    var nb=G.E.filter(function(E){return E.k!=='fin';}).length;q('.rf-g-barre').innerHTML=new Array(nb+1).join('<i></i>');
    d.addEventListener('click',action);d.addEventListener('keydown',function(e){if(e.key==='Escape')fermer();});
    majSon();etape(0);veille(true);requestAnimationFrame(function(){d.classList.add('on');q('[data-a="fermer"]').focus();});demarrer();}
  function majSon(){var b=q('[data-a="son"]');b.innerHTML=_acIco(SON?'son':'muet',22);b.setAttribute('aria-label',SON?'Couper le son':'Activer le son');b.setAttribute('aria-pressed',SON?'true':'false');}
  function action(e){var t=e.target.closest('[data-a]');if(!t||!G)return;var a=t.getAttribute('data-a'),E=G.E[G.i];
    if(a==='fermer')fermer();
    else if(a==='son'){SON=!SON;try{localStorage.setItem('rf_son',SON?'1':'0');}catch(x){}majSon();}
    else if(a==='scene'){if(G.prep>0)G.prep=0.001;}
    else if(a==='b1'){if(E.k==='fin')fermer();else{G.pause=!G.pause;pied();}}
    else if(a==='b2'){if(E.k==='fin')logger();else if(G.i<G.E.length-1)etape(G.i+1);}}
  function etape(i){var E=G.E[i];G.i=i;G.el=0;G.fini=false;G.pause=false;G.sec=-1;G.n=-1;G.aff='';G.prep=(E.k==='reps'||E.k==='tenue')?5:0;
    G.c=E.exo?cyc(E.exo,E.tempo):null;
    q('.rf-g-barre').querySelectorAll('i').forEach(function(b,j){b.className=j<i?'fait':j===i?'cours':'';});
    q('.rf-g-prog').textContent=E.k==='fin'?'Terminé':E.recup?'Récupération · après le tour '+E.tour:E.tour?'Tour '+E.tour+' sur '+G.se.guide.tours+' · exercice '+E.i+' sur '+E.nEx:'Échauffement';
    var c=cote(E),ce=q('.rf-g-cote');ce.textContent=c;ce.style.display=c?'':'none';
    q('.rf-g-titre').textContent=E.titre;
    var suite=G.E[i+1];q('.rf-g-dose').textContent=E.recup&&suite?'Ensuite : '+suite.titre+(cote(suite)?' · '+cote(suite).toLowerCase():''):E.k==='fin'?'Durée : '+mmss((Date.now()-G.debut)/1000):dose(E);
    q('.rf-g-txt').innerHTML=E.txt||'';
    var svg=q('.rf-g-svg');G.rig=null;G.anneau=null;while(svg.firstChild)svg.removeChild(svg.firstChild);
    var v3=!!(E.exo&&P3[E.exo]&&pret3D());svg.style.display=v3?'none':'';if(E3&&!v3&&q('.rf-g-scene').contains(E3.cv))E3.cv.style.display='none';
    if(v3){G.rig=new Vue3(E.exo,G.cam3,E.c&&P3[E.exo].cote&&E.c!==P3[E.exo].cote);q('.rf-g-scene').appendChild(E3.cv);E3.cv.style.display='';}
    else if(E.exo){G.rig=new Rig(svg,E.exo);G.rig.pose(0);}
    else if(E.k==='minuteur'){svg.setAttribute('viewBox','0 0 260 200');svg.appendChild(el('circle',{cx:130,cy:100,r:80,'class':'rf-anneau-f'}));
      G.anneau=el('circle',{cx:130,cy:100,r:80,'class':'rf-anneau',transform:'rotate(-90 130 100)','stroke-dasharray':(2*Math.PI*80).toFixed(1),'stroke-dashoffset':'0'});svg.appendChild(G.anneau);}
    else if(E.k==='fin'){svg.setAttribute('viewBox','0 0 260 200');svg.appendChild(el('circle',{cx:130,cy:100,r:70,'class':'rf-anneau-f'}));
      svg.appendChild(el('path',{d:'M98 102l22 22 44-48','class':'rf-coche'}));G.duree=(Date.now()-G.debut)/1000;bip2();veille(false);}
    q('.rf-g-phase').textContent='';q('.rf-g-cpt').innerHTML='';pied();}
  function pied(){var E=G.E[G.i],b1=q('[data-a="b1"]'),b2=q('[data-a="b2"]'),s=G.E[G.i+1];
    if(E.k==='fin'){b1.textContent='Fermer';b2.textContent='Logger la séance';b2.classList.remove('rf-attend');return;}
    b1.innerHTML=_acIco(G.pause?'play':'pause',20)+(G.pause?'Reprendre':'Pause');
    b2.textContent=G.fini&&s?'Suivant : '+s.titre:E.recup?'Passer la récup':'Suivant';b2.classList.toggle('rf-attend',!G.fini);}
  function cpt(html){if(G.aff!==html){G.aff=html;q('.rf-g-cpt').innerHTML=html;}}
  function phase(t){var p=q('.rf-g-phase');if(p.innerHTML!==t)p.innerHTML=t;}
  function gTick(dt){var E=G.E[G.i];if(E.k==='fin'||G.pause)return;
    if(G.prep>0){var av=Math.ceil(G.prep);G.prep-=dt;var ap=Math.ceil(G.prep);if(G.rig)G.rig.pose(0,{prep:G.prep});
      if(G.prep<=0){G.prep=0;bip(1175,0.3);}else{if(ap!==av)bip(740,0.08);phase('En place<b>'+ap+'</b>');
        cpt(E.k==='reps'?'0<small>/ '+E.n+'</small>':E.sec+'<small>s</small>');return;}}
    if(G.fini){if(G.rig)G.rig.pose(0,{fini:1});return;}
    G.el+=dt;
    if(E.k==='reps'){var T=somme(G.c),n=Math.floor(G.el/T);if(n>=E.n){finir();G.rig.pose(0);phase('Terminé');cpt(E.n+'<small>/ '+E.n+'</small>');return;}
      var e=etat(G.c,G.el),p=P[E.exo];G.rig.pose(RED?(e.ph===0||e.ph===1?1:0):e.s,RED?null:e);cpt(n+'<small>/ '+E.n+'</small>');
      var freine=(p.ecc==='AB'&&e.ph===0)||(p.ecc==='BA'&&e.ph===2),lab=p.lab?(e.ph===0?p.lab[0]:e.ph===1?(p.tient||p.lab[0]):e.ph===2?p.lab[1]:p.lab[1]):'';
      if(freine){var sc=Math.floor(e.el)+1;if(sc!==G.sec){G.sec=sc;bip(660,0.06,0.12);}phase(lab+'<b>'+sc+'</b>');}else{G.sec=-1;phase(lab);}
      return;}
    if(E.k==='tenue'){var rest=E.sec-G.el;if(rest<=0){finir();phase('Terminé');cpt('0<small>s</small>');return;}
      G.rig.pose(RED?0:etat(G.c,G.el).s*0.6,{tenue:1});var r=Math.ceil(rest);if(r!==G.sec){if(r<=3&&G.sec>0)bip(740,0.08);G.sec=r;}phase('Tiens');cpt(r+'<small>s</small>');return;}
    if(E.k==='minuteur'){var reste=E.dur-G.el;if(G.rig){var em=RED?null:etat(G.c,G.el);G.rig.pose(em?em.s:0,em);}
      if(G.anneau)G.anneau.setAttribute('stroke-dashoffset',(2*Math.PI*80*Math.min(1,G.el/E.dur)).toFixed(1));
      var rr=Math.ceil(reste);if(rr!==G.sec){if(rr<=3&&rr>0)bip(740,0.08);G.sec=rr;}
      phase(E.recup?'Récupère':'Mise en route');cpt(mmss(Math.max(0,reste)));
      if(reste<=0){bip(1175,0.3);if(G.i<G.E.length-1)etape(G.i+1);}}}
  function finir(){G.fini=true;bip2();pied();var b=q('[data-a="b2"]');if(b)b.focus();}
  function fermer(){if(!G)return;var d=G.dom,r=G.retour;veille(false);G=null;if(E3&&d.contains(E3.cv))d.querySelector('.rf-g-scene').removeChild(E3.cv);demarrer();d.classList.remove('on');document.documentElement.classList.remove('rf-ouvert');
    setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d);},RED?0:360);if(r&&document.body.contains(r))try{r.focus();}catch(e){}}
  function logger(){var num=G.num,id=G.id,dur=G.duree||((Date.now()-G.debut)/1000);fermer();
    var f=document.getElementById('logform');if(!f)return;if(f.style.display==='none'&&typeof lfToggle==='function')lfToggle(num,id);
    if(typeof lfPickStatut==='function')lfPickStatut('fait');var t=document.getElementById('lf-temps');if(t)t.value=mmss(dur);
    try{f.scrollIntoView({behavior:RED?'auto':'smooth',block:'center'});}catch(e){}}

  function prechauffer(sem){try{if(T3||L3||ECHEC3||navigator.onLine===false||!window.SEANCES_BY_WEEK||typeof semPlan!=='function')return;
      var n=sem||semPlan(),l=[].concat(SEANCES_BY_WEEK[n]||[],SEANCES_BY_WEEK[n+1]||[]);if(!l.some(function(x){return x&&x.guide;}))return;
      fetch(new URL('src/vendor/three.module.min.js',document.baseURI).href).catch(function(){});}catch(e){}}
  return {vignette:vignette,monter:monter,bouton:bouton,lancer:lancer,fermer:fermer,prechauffer:prechauffer,_P:P,_P3:P3,_lire:lire,_etapes:etapes,
    _image:function(exo,s,w,h,mir,alt){if(!pret3D()||!P3[exo])return '';taille(w,h);placerCam(camBase(exo,w/h,0,1,mir));scene3(exo,s,{t:0,eff:1,mir:mir,alt:alt});
      E3.r.render(E3.scene,E3.cam);return E3.cv.toDataURL();},
    _etat3d:function(){return {lib:!!T3,moteurs:MOTEURS,echec:ECHEC3,tg:E3?E3.tg:0,vignettes3d:VIG.filter(function(v){return v.c3;}).length};}};
})();
