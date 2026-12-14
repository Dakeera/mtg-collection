/* ============================================================================
   play.js — player features (shared by the website and the Android app):
   game tracker + real game record, sample hand / goldfish, mana base check + opening odds,
   tokens & extras list, Commander bracket estimate, shopping list (wishlist + missing cards),
   trade helper, value over time, card rulings and the printable deck registration sheet.
   Loaded after features.js. Saved data: D.games, D.wants, D.valHist / D.valSnap / D.valPrev
   (all inside the normal backup). The game in progress is kept on this device only (mtg_game_v1).
   ============================================================================ */

(function(){const s=document.createElement('style');s.textContent=`
#plgame{position:fixed;inset:0;z-index:120;background:var(--bg);overflow:auto;overscroll-behavior:contain;padding:calc(10px + env(safe-area-inset-top,0px)) 12px calc(20px + env(safe-area-inset-bottom,0px))}
#plgame .plinner{max-width:900px;margin:0 auto}
.plgtop{display:flex;align-items:center;gap:8px;margin-bottom:6px}.plgtop h3{flex:1;margin:0}
#plgame.plfull{padding:0;overflow:hidden;background:#07060b}
.plboard{position:absolute;inset:0;display:flex;flex-direction:column;gap:6px;padding:calc(6px + env(safe-area-inset-top,0px)) 6px calc(6px + env(safe-area-inset-bottom,0px));user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.plrow{flex:1;display:flex;gap:6px;min-height:0}
.plq{flex:1;min-width:0;position:relative;border-radius:20px;overflow:hidden;touch-action:none;container-type:size;background:radial-gradient(130% 95% at 50% 42%,var(--c1),var(--c2));box-shadow:inset 0 0 0 2px #ffffff18;transition:filter .4s,box-shadow .3s}
.plq.act{box-shadow:inset 0 0 0 3px var(--gold),0 0 22px #f1c40f55}
.plq.out{filter:grayscale(.9) brightness(.5)}
.plqin{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff}
.plqin::before{content:'';position:absolute;top:0;bottom:0;width:50%;background:#fff;opacity:0;transition:opacity .25s;pointer-events:none}
.plq.pm .plqin::before{left:0;opacity:.1}.plq.pp .plqin::before{right:0;opacity:.1}
.plrow.top .plqin{transform:rotate(180deg)}
.plqf{position:absolute;bottom:56px;left:10px;right:10px;display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none}
.plqn{max-width:100%;text-align:center;font-weight:800;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px #0009}
.plqd{max-width:100%;text-align:center;font-size:11px;color:#ffffffb8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.plqt{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-bottom:3px}.plqt span{background:#0008;border-radius:999px;padding:2px 8px;font-size:12px;font-weight:700}
.plqv{font-size:76px;font-size:min(40cqh,36cqw);font-weight:900;line-height:1;font-variant-numeric:tabular-nums;text-shadow:0 4px 18px #0007;pointer-events:none}
.plqv.up{animation:plup .38s ease-out}.plqv.dn{animation:pldn .38s ease-out}
@keyframes plup{0%{transform:scale(1.2) translateY(-5%);color:#c9ffdc}100%{transform:none}}
@keyframes pldn{0%{transform:scale(.84) translateY(5%);color:#ffcaca}100%{transform:none}}
.plqdl{position:absolute;top:calc(50% - min(20cqh,18cqw) - 38px);font-size:22px;font-weight:900;padding:2px 14px;border-radius:999px;background:#000a;opacity:0;transform:translateY(8px) scale(.9);transition:opacity .4s,transform .3s;pointer-events:none}
.plqdl.on{opacity:1;transform:none}.plqdl.g{color:#7dffae}.plqdl.l{color:#ff9d9d}
.plqm,.plqp{position:absolute;top:50%;transform:translateY(-50%);font-size:34px;font-weight:300;color:#ffffff45;pointer-events:none;transition:color .15s}
.plqm{left:12px}.plqp{right:12px}.plq.pm .plqm,.plq.pp .plqp{color:#fff}
.plqx{display:none;position:absolute;top:calc(50% + min(20cqh,18cqw) + 10px);font-weight:900;letter-spacing:1px;background:#000a;border-radius:999px;padding:3px 12px}.plq.out .plqx{display:block}
.plqmore{position:absolute;bottom:8px;right:8px;width:40px;height:40px;border-radius:50%;background:#0007;border:1px solid #fff4;color:#fff;font-size:20px;padding:0;line-height:1}
.plqturn{position:absolute;bottom:8px;left:8px;height:40px;background:#000b;border:1px solid var(--gold);color:var(--gold);border-radius:999px;padding:0 12px;font-size:13px;font-weight:800}
@container (max-width:175px){.plqturn{font-size:0;width:40px;padding:0}.plqturn::after{content:'▶';font-size:16px}.plqm,.plqp{font-size:24px;left:6px}.plqp{left:auto;right:6px}}
.plhubb{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;background:#15111f;border:2px solid var(--gold);color:var(--gold);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;z-index:3;box-shadow:0 0 0 6px #07060b,0 6px 16px #000c}
.plhubb b{font-size:21px;line-height:1}.plhubb small{font-size:10px;font-weight:800}
.plq.det{touch-action:pan-y}.plq.det .plqin{justify-content:flex-start;align-items:stretch;padding:40px 12px 12px;overflow:auto;background:#0006}
.pldh{display:flex;align-items:center;gap:8px;margin-bottom:6px}.pldh b{flex:1;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.plq.det .plc{font-size:13px;margin:4px 0}.plq.det .plc button{background:#0007;border:1px solid #fff4;color:#fff;min-width:36px;padding:6px}
.pldb{display:flex;gap:6px;margin-top:6px}.pldb button{flex:1;background:#0007;border:1px solid #fff4;color:#fff;padding:7px 4px;font-size:12px}
.pldots{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px;justify-content:center}.pldots button{width:28px;height:28px;border-radius:50%;padding:0;border:2px solid #fff3}.pldots button.on{border-color:#fff;box-shadow:0 0 0 2px #000a}
#plsheet{position:absolute;inset:0;z-index:5;background:#000b;display:flex;align-items:center;justify-content:center;padding:16px;animation:plfade .2s}
.plsbox{background:var(--card);border:1px solid var(--card2);border-radius:18px;padding:16px;width:100%;max-width:440px;max-height:88vh;overflow:auto;animation:plpop .22s ease-out}
@keyframes plfade{from{opacity:0}}@keyframes plpop{from{transform:scale(.93);opacity:0}}
.plsh{display:flex;align-items:center;gap:8px;margin-bottom:10px}.plsh span{flex:1}
.pldice{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0 4px}.pldice button{padding:10px 6px}
.plroll{font-size:24px;font-weight:900;color:var(--gold);min-height:34px;text-align:center;transition:opacity .1s}.plroll.spin{opacity:.55}
.plhist summary{cursor:pointer;padding:6px 0}.plhist>div{display:flex;gap:8px;padding:4px 0;border-bottom:1px solid var(--card2);font-size:13px}.plhist>div span:nth-child(2){flex:1}
.plhint{position:absolute;inset:0;z-index:4;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;text-align:center;padding:28px;font-size:15px;line-height:1.55;animation:plfade .3s}
.plc{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:12px;margin:3px 0}.plc span{flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.plc b{min-width:22px}
.plc button{min-width:30px;padding:3px 6px;font-weight:700}
.plbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.plbar button{padding:8px 10px}
.plhand{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px;margin:6px 0}
.plhand .plk{position:relative;border-radius:6px;overflow:hidden;aspect-ratio:488/680;background:var(--card2);cursor:pointer;border:2px solid transparent}
.plhand .plk.sel{border-color:#e74c3c}.plhand .plk img{width:100%;height:100%;object-fit:cover;display:block}
.plhand .plk .plkn{position:absolute;left:0;right:0;bottom:0;background:#000a;font-size:10px;padding:2px 3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.plhand .ph{font-size:11px}
.plok{color:#2ecc71}.plbad{color:#ff6b6b}.plmid{color:#f39c12}
.plchart{width:100%;height:130px;display:block;background:var(--card2);border-radius:10px}
.plt2 td,.plt2 th{font-size:13px}
.pltr{display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid var(--card2)}.pltr span{flex:1}.pltr button{padding:3px 8px}
`;document.head.appendChild(s)})();

/* ---------- small helpers ---------- */
const plPct=p=>p>=0.995&&p<1?'99%':p<0.005&&p>0?'<1%':Math.round(p*100)+'%';
const plCls=p=>p>=0.9?'plok':p>=0.75?'plmid':'plbad';
const PLLF=[0];for(let i=1;i<=400;i++)PLLF[i]=PLLF[i-1]+Math.log(i);
const plC=(n,k)=>k<0||k>n?-Infinity:PLLF[n]-PLLF[k]-PLLF[n-k];
/* hypergeometric: chance of exactly x hits when drawing n cards from N with K hits */
const plHg=(N,K,n,x)=>{if(x<0||x>K||x>n||n-x>N-K)return 0;return Math.exp(plC(K,x)+plC(N-K,n-x)-plC(N,n))};
const plAtLeast=(N,K,n,k)=>{if(k<=0)return 1;n=Math.min(n,N);let p=0;for(let x=k;x<=Math.min(n,K);x++)p+=plHg(N,K,n,x);return Math.min(1,p)};
const plOwn=()=>!RO&&D&&!!D.uid;
const plMe=()=>String(D.owner||'Me').replace(/[’']s collection$/i,'').trim()||'Me';
const plCardOf=n=>findCard(n)||{name:n,type:'',subtype:'',text:'',cost:'',cmc:0,colors:''};
const plIsLand=c=>/\bLand\b/.test(String(c.type||''));
const plMain=i=>fxDeckCards(i).map(e=>({e,c:plCardOf(e.name),q:fxMainQ(e)})).filter(x=>x.q>0);
const plTxt=c=>String(c.text||'').replace(/\([^)]*\)/g,' ');
function plFile(blob,name){if(isNative())return nativeSave(blob,name,true).catch(e=>toast('Could not share the file: '+String(e&&e.message||e).slice(0,80)));
  return (async()=>{try{const f=new File([blob],name,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(e){if(e&&e.name==='AbortError')return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Saved to Downloads: '+name)})()}

/* =====================================================================
   1. LIFE AND GAME TRACKER  (More → Play → 🎲 Game tracker, and from a deck)
   ===================================================================== */
const PLGK='mtg_game_v1';let PLG=null;
function plGLoad(){if(PLG)return PLG;try{PLG=JSON.parse(localStorage.getItem(PLGK)||'null')}catch(e){PLG=null}return PLG}
function plGSave(){try{PLG?localStorage.setItem(PLGK,JSON.stringify(PLG)):localStorage.removeItem(PLGK)}catch(e){}}
function plFriendDecks(){return (window.OC||[]).filter(r=>!r.sep).flatMap(r=>(r.data.decks||[]).map(d=>fxDeckTitle(d,r.name)))}
function plOppNames(){const s=new Set();(window.OC||[]).filter(r=>!r.sep).forEach(r=>s.add(r.name));(D.games||[]).forEach(g=>g.players.forEach(p=>{if(!p.me&&p.name)s.add(p.name)}));return [...s]}
/* setup screen */
async function plGameOpen(deckIdx){if(RO)return toast('Open your own collection to track a game');try{await ocLoad()}catch(e){}closeM();
  if(plGLoad())return plGDrawOpen();
  const d=deckIdx!=null?D.decks[deckIdx]:null,F=d?dfmt(d.format):null;
  window.PLSET={n:F&&F.cmd&&F.n===100?4:2,life:(F&&F.life)||20,fmt:d?d.format:'Casual',cmd:!!(F&&F.cmd),my:d?d.name:'',names:[],decks:[]};plSetDraw()}
/* the tracker has its own full screen: tapping outside can't close it; ✕ / the back button ask first while a game is running */
function plLayer(h,full){let el=$('#plgame');if(!el){el=document.createElement('div');el.id='plgame';document.body.appendChild(el)}el.classList.toggle('plfull',!!full);el.innerHTML=full?h:`<div class="plinner">${h}</div>`;return el}
function plLayerClose(){const el=$('#plgame');if(el)el.remove();plWake(false);PLDET=-1}
function plBack(){if(!$('#plgame'))return false;if($('#plsheet')){plSheetClose();return true}if(PLDET>=0&&PLG){plDetOpen(-1);return true}if(PLG)plGCancel();else plLayerClose();return true}
async function plGCancel(){if(!(await ask('Cancel this game?\n\nThe game is closed and nothing goes into your game record.\n\nOK = Cancel game\nCancel = Keep playing')))return;PLG=null;plGSave();plLayerClose();toast('Game cancelled — nothing was saved');if(V.view==='more'||V.view==='decks')render()}
function plSetDraw(){const S=PLSET,own=D.decks.map(d=>d.name),fd=plFriendDecks(),on=plOppNames();
  plLayer(`<div class="plgtop"><h3>🎲 New game</h3><button onclick="plLayerClose()">✕ Close</button></div><div class="f">
  <label>Players</label><div class="chips">${[2,3,4,5,6].map(n=>`<button class="${S.n===n?'on':''}" onclick="PLSET.n=${n};plSetKeep();plSetDraw()">${n}</button>`).join('')}</div>
  <label>Format</label><select id="plfmt" onchange="plSetFmt(this.value)">${DFMT.map(F=>`<option ${S.fmt===F.k?'selected':''}>${esc(F.k)}</option>`).join('')}</select>
  <label>Starting life</label><div class="chips">${[20,25,30,40].map(n=>`<button class="${S.life===n?'on':''}" onclick="plSetKeep();PLSET.life=${n};plSetDraw()">${n}</button>`).join('')}</div>
  <label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="checkbox" id="plcmd" ${S.cmd?'checked':''} onchange="PLSET.cmd=this.checked"> Track commander damage</label>
  <label>You (${esc(plMe())}) are playing</label><select id="plmy"><option value="">— no deck / not recorded —</option>${own.map(n=>`<option ${S.my===n?'selected':''}>${esc(n)}</option>`).join('')}</select>
  ${Array.from({length:S.n-1},(_,k)=>`<label>Opponent ${k+1}</label><input id="pln${k}" list="plnl" placeholder="Name" value="${esc(S.names[k]||'')}"><input id="pld${k}" list="pldl" placeholder="Their deck (optional)" value="${esc(S.decks[k]||'')}" style="margin-top:4px">`).join('')}
  <datalist id="plnl">${on.map(n=>`<option value="${esc(n)}">`).join('')}</datalist><datalist id="pldl">${[...fd,...own].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  </div><br><button class="pri big" onclick="plGStart()">▶ Start game</button><div class="row"><button onclick="plLayerClose()">Cancel</button></div>`)}
function plSetKeep(){const S=PLSET;if(!S)return;const m=$('#plmy');if(m)S.my=m.value;const c=$('#plcmd');if(c)S.cmd=c.checked;for(let k=0;k<5;k++){const a=$('#pln'+k),b=$('#pld'+k);if(a)S.names[k]=a.value;if(b)S.decks[k]=b.value}}
function plSetFmt(v){plSetKeep();const F=dfmt(v);PLSET.fmt=v;PLSET.life=(F&&F.life)||20;PLSET.cmd=!!(F&&F.cmd);plSetDraw()}
function plGStart(){plSetKeep();const S=PLSET,ps=[{name:plMe(),deck:S.my,me:true}];
  for(let k=0;k<S.n-1;k++)ps.push({name:(S.names[k]||'').trim()||'Opponent '+(k+1),deck:(S.decks[k]||'').trim(),me:false});
  PLG={id:'g'+Date.now().toString(36),start:Date.now(),fmt:S.fmt,cmd:S.cmd,life0:S.life,turn:1,act:0,first:0,log:[],players:ps.map(p=>Object.assign(p,{life:S.life,poison:0,cd:{},ctr:{}}))};plGSave();plGDrawOpen()}
/* table view (own design): one big colored panel per player — tap the left half for −1 and the right half for +1,
   hold to keep counting, slide up/down to change fast; a floating bubble shows the running change; players across
   the table get upside-down panels; ⋯ opens poison / commander damage / counters / color; the round centre button
   holds turn, dice, life history, end, hide and cancel. Screen stays awake while the tracker is open (where supported). */
const PLPAL=[['#7b5cf0','#2a1b66'],['#e0503f','#5e1512'],['#25b06c','#0b4a2b'],['#3388dd','#0f305a'],['#dcae20','#5a4306'],['#e8782e','#5c2a0a'],['#cc4797','#4d1238'],['#40bdb5','#0f4643'],['#8a95a8','#262c36']];
let PLDET=-1,PLPD={},PLWL=null;
function plCol(p,i){return PLPAL[(p.col!=null?p.col:i)%PLPAL.length]}
function plWake(on){try{if(on&&!PLWL&&navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{PLWL=w;w.addEventListener('release',()=>{PLWL=null})}).catch(()=>{});if(!on&&PLWL){PLWL.release().catch(()=>{});PLWL=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&$('#plgame.plfull'))plWake(true)});
function plBuzz(){try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}}
function plGDrawOpen(){closeM();PLDET=-1;plLayer(`<div id="plg" class="plboard"></div>`,true);plWake(true);plGDraw()}
function plGOut(p){return p.life<=0||p.poison>=10||Object.values(p.cd).some(v=>v>=21)||p.gone}
function plGDraw(){const g=PLG,el=$('#plg');if(!g||!el)return;const P=g.players,n=P.length,L=plLayout(g),bot=L.bot,top=L.top;
  el.className='plboard n'+n;
  el.innerHTML=(top.length?`<div class="plrow top">${top.map(plPanel).join('')}</div>`:'')+`<div class="plrow">${bot.map(plPanel).join('')}</div>
  <button class="plhubb" onclick="plHub()" aria-label="Game menu"><b>☰</b><small>Turn ${g.turn}</small></button>
  ${plTipOn()?`<div class="plhint" onclick="plTipOff()"><div style="font-size:40px">👆</div><b>How to count life</b><div>Tap the <b>right half</b> of a panel for <b>+1</b>, the <b>left half</b> for <b>−1</b>.<br>Hold to keep counting, or slide up / down to change it fast.<br>The bubble shows how much changed.</div><div>⋯ on a panel: poison, commander damage, counters and color.<br>☰ in the middle: turns, dice, history, end the game.</div><button class="pri">Got it</button></div>`:''}`;
  el.querySelectorAll('.plq').forEach(plWire)}
function plTipOn(){try{return !localStorage.getItem('mtg_gtip_v1')}catch(e){return false}}
function plTipOff(){try{localStorage.setItem('mtg_gtip_v1','1')}catch(e){}const h=$('.plhint');if(h)h.remove()}
function plDl(i){const pd=PLPD[i];return pd&&pd.d?`<div class="plqdl on ${pd.d>0?'g':'l'}" id="pldl${i}">${pd.d>0?'+':'−'}${Math.abs(pd.d)}</div>`:`<div class="plqdl" id="pldl${i}"></div>`}
function plPanel(i){const g=PLG,p=g.players[i],c=plCol(p,i),out=plGOut(p),act=i===g.act,st=`--c1:${c[0]};--c2:${c[1]}`;
  if(PLDET===i)return `<div class="plq det" data-i="${i}" style="${st}"><div class="plqin">${plDet(i)}</div></div>`;
  const cdMax=Math.max(0,...Object.values(p.cd)),tags=[p.poison?`☠ ${p.poison}`:'',g.cmd&&cdMax?`⚔ ${cdMax}`:'',...Object.keys(p.ctr).filter(k=>p.ctr[k]).map(k=>`${esc(k)} ${p.ctr[k]}`)].filter(Boolean);
  return `<div class="plq${out?' out':''}${act?' act':''}" data-i="${i}" style="${st}"><div class="plqin">
  <div class="plqf"><div class="plqt">${tags.map(t=>`<span>${t}</span>`).join('')}</div><div class="plqn">${esc(p.name)}</div>${p.deck?`<div class="plqd">${esc(p.deck)}</div>`:''}</div>
  <div class="plqm">−</div><div class="plqp">＋</div>${plDl(i)}
  <div class="plqv" id="plv${i}">${p.life}</div><div class="plqx">💀 Out</div>
  <button class="plqmore" onclick="plDetOpen(${i})" aria-label="Poison, commander damage, counters">⋯</button>
  ${act&&!out?`<button class="plqturn" onclick="plGTurn()">End turn ▶</button>`:''}</div></div>`}
/* gestures: tap / hold / slide */
function plWire(el){if(el.classList.contains('det'))return;const i=+el.dataset.i,rot=!!el.closest('.top');let hold=0,rep=0,x0=0,y0=0,acc=0,sw=false,fired=false,side=0,down=false;
  const stop=()=>{clearTimeout(hold);clearInterval(rep);hold=rep=0},end=()=>{stop();down=false;el.classList.remove('pm','pp')};
  el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}
    const r=el.getBoundingClientRect();let lx=e.clientX-r.left;if(rot)lx=r.width-lx;side=lx<r.width/2?-1:1;x0=e.clientX;y0=e.clientY;acc=0;sw=false;fired=false;down=true;
    el.classList.add(side<0?'pm':'pp');
    hold=setTimeout(()=>{fired=true;plLife(i,side);let k=0;rep=setInterval(()=>{if(!el.isConnected||!down)return stop();k++;plLife(i,side*(k>=10?5:1))},k>=10?260:130)},450)});
  el.addEventListener('pointermove',e=>{if(!down)return;const dy=(e.clientY-y0)*(rot?-1:1);
    if(!sw&&(Math.abs(dy)>16||Math.abs(e.clientX-x0)>16)){sw=true;stop();el.classList.remove('pm','pp')}
    if(sw){const s=Math.trunc(-dy/24);if(s!==acc){plLife(i,s-acc);acc=s}}});
  el.addEventListener('pointerup',()=>{if(!down)return;const tap=!sw&&!fired;end();if(tap)plLife(i,side)});
  el.addEventListener('pointercancel',end)}
function plLife(i,d){if(!d||!PLG)return;const p=PLG.players[i],was=plGOut(p);p.life+=d;plGSave();plBuzz();
  const pd=PLPD[i]=PLPD[i]||{d:0,t:0};pd.d+=d;clearTimeout(pd.t);pd.t=setTimeout(()=>plLifeDone(i),1800);
  const v=$('#plv'+i),dl=$('#pldl'+i);if(v){v.textContent=p.life;v.classList.remove('up','dn');void v.offsetWidth;v.classList.add(d>0?'up':'dn')}
  if(dl){dl.textContent=pd.d?(pd.d>0?'+':'−')+Math.abs(pd.d):'±0';dl.className='plqdl on '+(pd.d>0?'g':pd.d<0?'l':'')}
  if(plGOut(p)!==was){const q=$(`.plq[data-i="${i}"]`);if(q)q.classList.toggle('out',plGOut(p))}}
function plLifeDone(i){const pd=PLPD[i];delete PLPD[i];if(pd&&pd.d&&PLG){const g=PLG;g.log=g.log||[];g.log.push({t:g.turn,p:i,d:pd.d,l:g.players[i].life});if(g.log.length>300)g.log.shift();plGSave()}
  const dl=$('#pldl'+i);if(dl)dl.classList.remove('on')}
/* ⋯ player details (inside that player's panel, so it faces them) */
function plDetOpen(k){PLDET=k;plGDraw()}
function plColSet(i,k){PLG.players[i].col=k;plGSave();plGDraw()}
function plDet(i){const g=PLG,P=g.players,p=P[i],row=(lab,m,v,pl)=>`<div class="plc"><span>${lab}</span><button onclick="${m}">−</button><b>${v}</b><button onclick="${pl}">＋</button></div>`;
  return `<div class="pldh"><b>${esc(p.name)}</b><button class="pri" onclick="plDetOpen(-1)">✓ Done</button></div>
  ${row('❤ Life',`plL(${i},-1)`,p.life,`plL(${i},1)`)}${row('☠ Poison',`plCt(${i},'poison',-1)`,p.poison,`plCt(${i},'poison',1)`)}
  ${g.cmd?P.map((o,j)=>j===i?'':row(`⚔ <small>from</small> ${esc(o.name)}`,`plCd(${i},${j},-1)`,p.cd[j]||0,`plCd(${i},${j},1)`)).join(''):''}
  ${Object.keys(p.ctr).map(k=>{const a=esc(JSON.stringify(k));return row(esc(k),`plCt(${i},${a},-1)`,p.ctr[k],`plCt(${i},${a},1)`)}).join('')}
  <div class="pldb"><button onclick="plCtNew(${i})">＋ Counter</button><button onclick="plGone(${i})">${p.gone?'↺ Back in':'🏳 Out'}</button></div>
  <div class="pldots">${PLPAL.map((c,k)=>`<button class="${(p.col!=null?p.col:i)%PLPAL.length===k?'on':''}" style="background:linear-gradient(135deg,${c[0]},${c[1]})" onclick="plColSet(${i},${k})" aria-label="Color ${k+1}"></button>`).join('')}</div>`}
/* ☰ centre menu and other sheets (upright, over the table; tapping outside the box only closes the box) */
function plSheet(h){const L=$('#plgame');if(!L)return;let s=$('#plsheet');if(!s){s=document.createElement('div');s.id='plsheet';s.onclick=e=>{if(e.target===s)plSheetClose()};L.appendChild(s)}s.innerHTML=`<div class="plsbox">${h}</div>`}
function plSheetClose(){const s=$('#plsheet');if(s)s.remove();window.PLSWAP=null}
function plHub(){const g=PLG;if(!g)return;const P=g.players,log=(g.log||[]).slice().reverse();
  plSheet(`<div class="plsh"><span><b>Turn ${g.turn}</b> · ${esc(P[g.act].name)}’s turn</span><button onclick="plSheetClose()">✕</button></div>
  <button class="pri big" style="width:100%" onclick="plGTurn();plSheetClose()">▶ Next turn</button>
  <button style="width:100%;margin-top:8px" onclick="plSeatView()">🔀 Arrange seats</button>
  <div class="pldice"><button onclick="plRoll(6)">🎲 d6</button><button onclick="plRoll(20)">🎲 d20</button><button onclick="plRoll(0)">🪙 Coin</button><button onclick="plRoll(-1)">🎯 Who starts?</button></div>
  <div class="plroll" id="plroll">${esc(g.roll||'')}</div>
  <details class="plhist"><summary>📜 Life history (${log.length})</summary>${log.length?log.slice(0,60).map(e=>`<div><span class="mut">T${e.t}</span><span>${esc((P[e.p]||{}).name||'?')}</span><b class="${e.d>0?'plok':'plbad'}">${e.d>0?'+':'−'}${Math.abs(e.d)}</b><span class="mut">→ ${e.l}${e.cd!=null?' ⚔':''}</span></div>`).join(''):'<p class="mut">Nothing yet.</p>'}</details>
  <button style="width:100%;margin-top:10px" onclick="plGEnd()">🏁 End game & record result</button>
  <div class="row"><button onclick="plLayerClose()">Hide (keep playing later)</button><button class="danger" onclick="plGCancel()">✕ Cancel game</button></div>
  <p class="mut" style="font-size:12px;margin:8px 0 0">Out at 0 life, 10 poison or 21 commander damage from one commander. Commander damage also takes life. The game is kept on this device until you end it, even if you close the app. <a href="#" onclick="plSheetClose();try{localStorage.removeItem('mtg_gtip_v1')}catch(e){};plGDraw();return false">Show the how-to again</a></p>`)}
function plL(i,n){const p=PLG.players[i];p.life+=n;plGSave();plGDraw()}
function plCt(i,k,n){const p=PLG.players[i];if(k==='poison')p.poison=Math.max(0,p.poison+n);else{p.ctr[k]=Math.max(0,(p.ctr[k]||0)+n)}plGSave();plGDraw()}
function plCd(i,j,n){const g=PLG,p=g.players[i],o=p.cd[j]||0,v=Math.max(0,o+n);if(v!==o){p.life-=v-o;p.cd[j]=v;g.log=g.log||[];g.log.push({t:g.turn,p:i,d:o-v,l:p.life,cd:j})}plGSave();plGDraw()}
async function plCtNew(i){const k=await askText('Name the counter\n\nFor example Energy, Experience, Monarch or Storm.','Energy');if(!k||!k.trim())return;PLG.players[i].ctr[k.trim()]=PLG.players[i].ctr[k.trim()]||0;plGSave();plGDraw()}
function plGone(i){const p=PLG.players[i];p.gone=!p.gone;plGSave();plGDraw()}
/* seats (owner request): g.seat = player indices in clockwise order around the table, seat 0 = bottom-left.
   Clockwise on screen: bottom-left → up the left side → top row left to right → down the right side → bottom row right to left.
   Turns follow the seats clockwise; the turn number goes up when play passes the player who started (g.first). */
function plSeat(g){const n=g.players.length;if(!Array.isArray(g.seat)||g.seat.length!==n||new Set(g.seat).size!==n||g.seat.some(x=>!(x>=0&&x<n)))g.seat=g.players.map((p,i)=>i);return g.seat}
function plLayout(g){const S=plSeat(g),n=S.length,b=Math.ceil(n/2),t=n-b;return {bot:[S[0],...S.slice(t+1).reverse()],top:S.slice(1,t+1)}}
function plGTurn(){const g=PLG,n=g.players.length,S=plSeat(g),f=g.first!=null?g.first:0,pos=i=>(S.indexOf(i)-S.indexOf(f)+n)%n;let a=g.act;
  for(let k=0;k<n;k++){a=S[(S.indexOf(a)+1)%n];if(!plGOut(g.players[a]))break}if(pos(a)<=pos(g.act))g.turn++;g.act=a;plGSave();plGDraw()}
/* 🔀 Arrange seats: reorder the players around the table (a small map shows where each one sits) */
function plSeatView(){const g=PLG;if(!g)return;const S=plSeat(g),P=g.players,L=plLayout(g),nm=i=>esc(P[i].name),c=i=>plCol(P[i],i),sel=window.PLSWAP;
  const W=innerWidth||400,H=innerHeight||800;
  /* the map is a small copy of the game screen: same shape, same colors, players across the table upside down; tap two to swap */
  const cell=(i,rot)=>{const k=S.indexOf(i);return `<div onclick="plSeatTap(${k})" style="flex:1;min-width:0;position:relative;border-radius:10px;overflow:hidden;cursor:pointer;background:radial-gradient(130% 95% at 50% 42%,${c(i)[0]},${c(i)[1]});box-shadow:inset 0 0 0 ${sel===k?'3px var(--gold)':'1px #ffffff22'}">
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;${rot?'transform:rotate(180deg)':''}">
    <div style="font-size:26px;font-weight:900;line-height:1;text-shadow:0 2px 8px #0007">${P[i].life}</div>
    <div style="position:absolute;bottom:6px;left:4px;right:4px;text-align:center;font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${nm(i)}</div>
    <div style="position:absolute;top:5px;left:6px;font-size:11px;font-weight:800;background:#0008;border-radius:999px;padding:1px 7px">${k+1}</div></div>
    ${sel===k?'<div style="position:absolute;inset:0;background:#f1c40f22"></div>':''}</div>`};
  plSheet(`<div class="plsh"><span><b>🔀 Arrange seats</b></span><button onclick="window.PLSWAP=null;plHub()">✕</button></div>
  <p class="mut" style="margin:0 0 8px">This is how the board will look. ${sel!=null?`<b style="color:var(--gold)">Now tap where ${nm(S[sel])} should sit.</b>`:'Tap a player, then tap another player to swap their seats.'} Turns go <b>clockwise</b> in the numbered order.</p>
  <div style="width:min(100%,calc(42vh * ${(W/H).toFixed(4)}));aspect-ratio:${W}/${H};margin:0 auto 10px;display:flex;flex-direction:column;gap:4px;background:#07060b;padding:4px;border-radius:14px;position:relative">
  ${L.top.length?`<div style="flex:1;display:flex;gap:4px;min-height:0">${L.top.map(i=>cell(i,true)).join('')}</div>`:''}<div style="flex:1;display:flex;gap:4px;min-height:0">${L.bot.map(i=>cell(i,false)).join('')}</div>
  <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:26px;height:26px;border-radius:50%;background:#15111f;border:2px solid var(--gold);box-shadow:0 0 0 3px #07060b"></div></div>
  <details class="g"><summary>Move by list</summary>${S.map((i,k)=>`<div class="pltr"><b style="width:22px">${k+1}.</b><span style="display:flex;align-items:center;gap:6px"><i style="width:12px;height:12px;border-radius:50%;background:${c(i)[0]};display:inline-block"></i>${nm(i)}${i===g.act?' <span class="mut">· their turn</span>':''}</span><button ${k?'':'disabled'} onclick="plSeatMove(${k},-1)" aria-label="Move up">▲</button><button ${k<S.length-1?'':'disabled'} onclick="plSeatMove(${k},1)" aria-label="Move down">▼</button></div>`).join('')}</details>
  <div class="row"><button onclick="plSeatRev()">⇆ Reverse the order</button><button class="pri" onclick="window.PLSWAP=null;plSheetClose()">✓ Done</button></div>`)}
function plSeatTap(k){const S=plSeat(PLG);if(window.PLSWAP==null){window.PLSWAP=k}else{const j=window.PLSWAP;window.PLSWAP=null;if(j!==k){[S[k],S[j]]=[S[j],S[k]];plGSave();plGDraw()}}plSeatView()}
function plSeatMove(k,d){const S=plSeat(PLG),j=k+d;if(j<0||j>=S.length)return;[S[k],S[j]]=[S[j],S[k]];plGSave();plGDraw();plSeatView()}
function plSeatRev(){const S=plSeat(PLG);PLG.seat=[S[0],...S.slice(1).reverse()];plGSave();plGDraw();plSeatView()}

function plRoll(n){const g=PLG,P=g.players,pick=()=>n===0?(Math.random()<.5?'🪙 Heads':'🪙 Tails'):n<0?`🎯 ${P[Math.floor(Math.random()*P.length)].name}`:`🎲 ${1+Math.floor(Math.random()*n)}`;
  const el=$('#plroll');let k=0;clearInterval(window.PLROLLT);if(el)el.classList.add('spin');
  window.PLROLLT=setInterval(()=>{if(el)el.textContent=pick();if(++k<9)return;clearInterval(window.PLROLLT);
    const w=n<0?Math.floor(Math.random()*P.length):-1,r=n===0?pick():n<0?`🎯 ${P[w].name} goes first`:`🎲 d${n}: ${1+Math.floor(Math.random()*n)}`;
    if(n<0){g.act=w;g.first=w}g.roll=r;plGSave();if(el){el.textContent=r;el.classList.remove('spin')}if(n<0)plGDraw();plBuzz()},70)}
function plGEnd(){const g=PLG,alive=g.players.map((p,i)=>i).filter(i=>!plGOut(g.players[i]));
  plSheet(`<h3 style="margin-top:0">🏁 Who won?</h3>${alive.length===1?`<p class="mut">${esc(g.players[alive[0]].name)} is the only player left.</p>`:''}
  <div class="row" style="flex-direction:column">${g.players.map((p,i)=>`<button class="${alive.length===1&&alive[0]===i?'pri':''}" onclick="plGSaveRes(${i})">🏆 ${esc(p.name)}${p.deck?` <span class="mut">(${esc(p.deck)})</span>`:''}</button>`).join('')}<button onclick="plGSaveRes(-1)">🤝 Draw</button></div>
  <div class="f"><label>Notes (optional)</label><input id="plnote" placeholder="e.g. won with a big Overrun turn"></div><div class="row"><button onclick="plSheetClose()">← Back to the game</button><button class="danger" onclick="plGCancel()">End without saving</button></div>`)}
async function plGSaveRes(w){const g=PLG,note=($('#plnote')||{}).value||'',me=g.players.find(p=>p.me);
  const res=w<0?'a draw':g.players[w].me?'a win for you':`a win for ${g.players[w].name}`;
  if(!(await ask(`Save this game to your game record?\n\n${g.fmt}, ${g.turn} turns, ${res}.${me&&me.deck?`\nYour deck: ${me.deck}`:'\nYou didn’t pick a deck, so it only counts in your overall record.'}\n\nOK = Save game\nCancel = Back`)))return;
  D.games=D.games||[];D.games.push({id:g.id,date:today(),fmt:g.fmt,turns:g.turn,win:w,note:note.trim(),by:'tracker',players:g.players.map(p=>({name:p.name,deck:p.deck||'',me:!!p.me,life:p.life}))});
  PLG=null;plGSave();save();plLayerClose();toast('Game saved to your record');render()}

/* =====================================================================
   2. REAL GAME RECORD (per deck + Matchups)
   ===================================================================== */
function plRes(g){const mi=g.players.findIndex(p=>p.me);return g.win<0?'D':g.win===mi?'W':'L'}
function plRec(games){const r={W:0,L:0,D:0};games.forEach(g=>r[plRes(g)]++);r.n=games.length;r.pc=r.n?Math.round((r.W+r.D/2)/r.n*100):0;return r}
const plRecTxt=r=>`${r.W}–${r.L}${r.D?'–'+r.D:''}`;
const plDeckGames=name=>(D.games||[]).filter(g=>{const m=g.players.find(p=>p.me);return m&&norm(m.deck)===norm(name)});
/* simulator prediction for my deck vs another deck (latest simulation of that pair) */
function plSimFor(mine,opp){const S=[...(D.sims||[])].reverse(),k=s=>norm(s||''),a=k(mine),b=k(opp);
  for(const s of S){const A=k(s.a||s.adn),B=k(s.b||s.bdn),t=(s.aw||0)+(s.bw||0)+(s.dr||0);if(!t)continue;if(A===a&&B===b)return Math.round(s.aw/t*100);if(A===b&&B===a)return Math.round(s.bw/t*100)}return null}
function plGameBox(i){if(RO||!D.decks[i])return '';const d=D.decks[i],G=plDeckGames(d.name);
  if(!G.length)return '';const r=plRec(G),opp={};G.forEach(g=>g.players.filter(p=>!p.me).forEach(p=>{const k=p.deck||p.name;(opp[k]=opp[k]||[]).push(g)}));
  return `<details class="g" ${V.plGOpen?'open':''} ontoggle="V.plGOpen=this.open"><summary>🏆 Real games: <b>${plRecTxt(r)}</b> <span class="mut">(${r.pc}% · ${r.n} game${r.n>1?'s':''})</span></summary>
  ${tbl(['Against','Games','W–L–D','You won','Simulator said'],Object.entries(opp).map(([k,L])=>{const x=plRec(L),s=plSimFor(d.name,k);return [k,x.n,plRecTxt(x),x.pc+'%',s==null?{h:'<span class="mut">—</span>'}:s+'%']}))}
  <h4 style="margin:10px 0 4px">Latest games</h4>${[...G].reverse().slice(0,8).map(g=>`<div class="pltr"><span>${esc(g.date)} · <b class="${plRes(g)==='W'?'plok':plRes(g)==='L'?'plbad':''}">${{W:'Won',L:'Lost',D:'Draw'}[plRes(g)]}</b> vs ${esc(g.players.filter(p=>!p.me).map(p=>p.name+(p.deck?' ('+p.deck+')':'')).join(', '))}${g.turns?` · ${g.turns} turns`:''}${g.note?`<br><span class="mut" style="font-size:12px">${esc(g.note)}</span>`:''}</span><button class="danger" onclick="plGameDel('${esc(g.id)}')">✕</button></div>`).join('')}
  <p class="mut" style="font-size:12px">“Simulator said” is the latest battle simulation between the same two decks (More → Matchups), when there is one.</p></details>`}
async function plGameDel(id){const g=(D.games||[]).find(x=>x.id===id);if(!g)return;if(!(await ask(`Delete this game from your record?\n\n${g.date} vs ${g.players.filter(p=>!p.me).map(p=>p.name).join(', ')}`)))return;D.games=D.games.filter(x=>x!==g);save();render()}
async function plRecordOpen(i){try{await ocLoad()}catch(e){}const d=D.decks[i],fd=plFriendDecks(),on=plOppNames();
  openM(`<h3>🏆 Record a game</h3><p class="mut">For a game you played without the tracker. Your deck: <b>${esc(d.name)}</b></p><div class="f">
  <label>Result</label><select id="prr"><option value="W">I won</option><option value="L">I lost</option><option value="D">Draw</option></select>
  <label>Opponent</label><input id="pro" list="prol" placeholder="Name"><datalist id="prol">${on.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  <label>Their deck (optional)</label><input id="prd" list="prdl" placeholder="Deck name"><datalist id="prdl">${[...fd,...D.decks.map(x=>x.name)].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  <label>Date</label><input id="prdt" type="date" value="${today()}"><label>Turns (optional)</label><input id="prt" type="number" min="1" placeholder="e.g. 8">
  <label>Notes (optional)</label><input id="prn"></div><br><button class="pri big" onclick="plRecordSave(${i})">Save game</button>`)}
async function plRecordSave(i){const d=D.decks[i],r=$('#prr').value,o=$('#pro').value.trim()||'Opponent',od=$('#prd').value.trim(),dt=$('#prdt').value||today(),t=+$('#prt').value||0,n=$('#prn').value.trim();
  if(!(await ask(`Save this game?\n\n${d.name} vs ${o}${od?' ('+od+')':''}: ${{W:'you won',L:'you lost',D:'a draw'}[r]}, ${dt}.`)))return;
  D.games=D.games||[];D.games.push({id:'g'+Date.now().toString(36),date:dt,fmt:d.format,turns:t,win:r==='W'?0:r==='L'?1:-1,note:n,by:'hand',players:[{name:plMe(),deck:d.name,me:true},{name:o,deck:od,me:false}]});
  save();closeM();V.plGOpen=true;render();toast('Game saved')}
function plRealMatchups(){const G=D.games||[],cur=plGLoad();
  const head=`<h3>🏆 Real games</h3><div class="row"><button class="pri" onclick="plGameOpen()">${cur?'▶ Resume the game in progress':'🎲 Start the game tracker'}</button></div>`;
  if(!G.length)return head+'<p class="mut">Games you finish in the tracker, or record from a deck page (🏆 Record a game), are listed here next to the simulator’s predictions.</p>';
  const all=plRec(G),by={};G.forEach(g=>{const m=g.players.find(p=>p.me),k=(m&&m.deck)||'(no deck picked)';(by[k]=by[k]||[]).push(g)});
  const rows=[];Object.entries(by).forEach(([k,L])=>{const x=plRec(L);rows.push([{h:`<b>${esc(k)}</b>`},'all',x.n,plRecTxt(x),x.pc+'%','']);
    const o={};L.forEach(g=>g.players.filter(p=>!p.me).forEach(p=>{const kk=p.deck||p.name;(o[kk]=o[kk]||[]).push(g)}));
    Object.entries(o).forEach(([kk,LL])=>{const y=plRec(LL),s=plSimFor(k,kk);rows.push(['',kk,y.n,plRecTxt(y),y.pc+'%',s==null?'—':s+'%'])})});
  return head+`<p class="mut">Overall: <b>${plRecTxt(all)}</b> in ${all.n} game${all.n>1?'s':''} (${all.pc}%).</p>`+tbl(['My deck','Against','Games','W–L–D','Won','Simulator'],rows)}

/* =====================================================================
   3. SAMPLE HAND / GOLDFISH  (deck page → 🃏 Sample hand)
   ===================================================================== */
let PLH=null;
function plShuf(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function plHandOpen(i){const d=D.decks[i],cmd=norm(d.commander||''),lib=[];plMain(i).forEach(({e,q})=>{let n=q;if(cmd&&norm(e.name)===cmd)n--;for(let k=0;k<n;k++)lib.push(e.name)});
  if(lib.length<8)return toast('This deck needs at least 8 cards for a sample hand');PLH={i,all:lib,mull:0,new:true};plHandNew();openM('<div id="plhd"></div>');plHandDraw()}
function plHandNew(){const h=PLH;h.lib=plShuf([...h.all]);h.hand=h.lib.splice(0,7);h.bf=[];h.turn=0;h.bottom=0;h.sel=[];h.kept=false}
function plHandMull(){PLH.mull++;plHandNew();PLH.bottom=Math.min(PLH.mull,7);plHandDraw()}
function plHandKeep(){const h=PLH;if(h.bottom&&h.sel.length!==h.bottom)return toast(`Tap ${h.bottom} card${h.bottom>1?'s':''} to put on the bottom first`);
  h.sel.sort((a,b)=>b-a).forEach(k=>h.lib.push(h.hand.splice(k,1)[0]));h.sel=[];h.bottom=0;h.kept=true;h.turn=1;plHandDraw()}
function plHandTap(k){const h=PLH;if(!h.kept){if(!h.bottom)return zoom(h.hand[k]);const s=h.sel.indexOf(k);s>=0?h.sel.splice(s,1):h.sel.length<h.bottom&&h.sel.push(k);return plHandDraw()}
  h.bf.push(h.hand.splice(k,1)[0]);plHandDraw()}
function plHandBack(k){const h=PLH;h.hand.push(h.bf.splice(k,1)[0]);plHandDraw()}
function plHandTurn(){const h=PLH;h.turn++;if(h.lib.length)h.hand.push(h.lib.shift());plHandDraw()}
function plHandDraw1(){const h=PLH;if(h.lib.length)h.hand.push(h.lib.shift());plHandDraw()}
function plK(n,k,fn,sel){const c=plCardOf(n),u=artOf(n);return `<div class="plk${sel?' sel':''}" onclick="${fn}(${k})">${u?`<img loading="lazy" crossorigin="anonymous" src="${esc(u)}" alt="${esc(n)}" onerror="imgErr(this)">`:fxPh(c)}<div class="plkn">${esc(n)}</div></div>`}
function plHandDraw(){const h=PLH,el=$('#plhd');if(!h||!el)return;const d=D.decks[h.i],lands=h.hand.filter(n=>plIsLand(plCardOf(n))).length,bl=h.bf.filter(n=>plIsLand(plCardOf(n))).length;
  el.innerHTML=`<h3>🃏 ${esc(d.name)} — ${h.kept?`turn ${h.turn} (on the play)`:h.mull?`mulligan to ${7-h.mull}`:'opening hand'}</h3>
  <p class="mut" style="margin:0 0 4px">Hand ${h.hand.length} · ${lands} land${lands===1?'':'s'} · library ${h.lib.length}${h.bf.length?` · in play ${h.bf.length} (${bl} land${bl===1?'':'s'})`:''}</p>
  ${!h.kept&&h.bottom?`<div class="warn">London mulligan: tap ${h.bottom} card${h.bottom>1?'s':''} to put on the bottom (${h.sel.length} chosen), then Keep.</div>`:''}
  <h4 style="margin:6px 0 0">Hand</h4><div class="plhand">${h.hand.map((n,k)=>plK(n,k,'plHandTap',h.sel.includes(k))).join('')}</div>
  ${h.kept?`<p class="mut" style="font-size:12px;margin:0">Tap a card in your hand to play it. Tap a card in play to pick it back up.</p>`:`<p class="mut" style="font-size:12px;margin:0">Tap a card to see it larger.</p>`}
  ${h.bf.length?`<h4 style="margin:8px 0 0">In play</h4><div class="plhand">${h.bf.map((n,k)=>plK(n,k,'plHandBack')).join('')}</div>`:''}
  <div class="plbar">${h.kept?`<button class="pri" onclick="plHandTurn()">▶ Next turn (draw)</button><button onclick="plHandDraw1()">＋ Draw a card</button>`:`<button class="pri" onclick="plHandKeep()">✓ Keep</button>${h.mull<6?`<button onclick="plHandMull()">↻ Mulligan</button>`:''}`}<button onclick="PLH.mull=0;plHandNew();plHandDraw()">🔀 New hand</button></div>
  ${plHandStats(h)}`}
function plHandStats(h){const N=h.all.length,L=h.all.filter(n=>plIsLand(plCardOf(n))).length;let k=0;for(let x=2;x<=5;x++)k+=plHg(N,L,7,x);
  return `<p class="mut" style="font-size:12px">This deck has ${L} lands in ${N} cards. About <b>${plPct(k)}</b> of opening hands have 2–5 lands. More in “📊 Mana & odds” on the deck page.</p>`}

/* =====================================================================
   4 + 5. MANA BASE CHECK AND OPENING ODDS  (deck page → 📊 Mana & odds)
   ===================================================================== */
const PLBT={Plains:'W',Island:'U',Swamp:'B',Mountain:'R',Forest:'G',Wastes:'C'};
/* colors a land / mana card can make ('*' = any color) */
function plProd(c){const out=new Set(),t=plTxt(c),tl=String(c.type||'')+' '+String(c.subtype||'')+' '+(c.name||'');
  Object.keys(PLBT).forEach(b=>{if(new RegExp('\\b'+b+'\\b').test(tl)&&plIsLand(c))out.add(PLBT[b])});
  (t.match(/\badd[^.]*?(?:\.|$)/gi)||[]).forEach(cl=>{(cl.match(/\{([WUBRGC])\}/g)||[]).forEach(m=>out.add(m[1]));if(/any (?:one )?(?:color|type)|mana of any|chosen color|that color/i.test(cl))out.add('*')});
  const f=t.match(/search your library for (?:an? |up to (?:one|two) )?([^.]*?)card/i);if(f&&plIsLand(c)){const w=f[1];let hit=false;Object.keys(PLBT).forEach(b=>{if(new RegExp('\\b'+b+'\\b').test(w)){out.add(PLBT[b]);hit=true}});if(!hit&&/basic land|land/i.test(w))out.add('*')}
  return out}
const plIsRock=c=>!plIsLand(c)&&(+c.cmc||0)<=3&&/\{T\}[^:]*:[^.]*\badd\b/i.test(plTxt(c));
function plPipsOf(c){const o={};(String(c.cost||'').match(/\{([^}]+)\}/g)||[]).forEach(m=>{const s=m.slice(1,-1).toUpperCase();'WUBRG'.split('').forEach(k=>{if(s===k||(s.includes('/')&&s.split('/').includes(k)))o[k]=(o[k]||0)+1})});return o}
function plMana(i){const L=plMain(i),N=sum(L,x=>x.q),pips={},need={};let lands=0,rocks=0;const src={W:0,U:0,B:0,R:0,G:0};
  L.forEach(({c,q})=>{if(plIsLand(c)){lands+=q;const p=plProd(c);'WUBRG'.split('').forEach(k=>{if(p.has(k)||p.has('*'))src[k]+=q});return}
    if(plIsRock(c)){rocks+=q;const p=plProd(c);'WUBRG'.split('').forEach(k=>{if(p.has(k)||p.has('*'))src[k]+=q})}
    const pp=plPipsOf(c),t=Math.max(1,fxMVA(c));Object.keys(pp).forEach(k=>{pips[k]=(pips[k]||0)+pp[k]*q;const turn=Math.max(t,pp[k]),pr=plAtLeast(N,src[k]||0,6+turn,pp[k]);(need[k]=need[k]||[]).push({c,k:pp[k],turn})})});
  const cols='WUBRG'.split('').filter(k=>pips[k]);
  const rows=cols.map(k=>{let worst=null;(need[k]||[]).forEach(x=>{x.p=plAtLeast(N,src[k],6+x.turn,x.k);if(!worst||x.p<worst.p)worst=x});
    let goal=0;if(worst){for(let K=0;K<=N;K++){if(plAtLeast(N,K,6+worst.turn,worst.k)>=0.9){goal=K;break}}}
    return {k,src:src[k],pips:pips[k],worst,goal,t2:plAtLeast(N,src[k],8,1),t3:plAtLeast(N,src[k],9,1)}});
  return {N,lands,rocks,rows}}
const plCats=[
  ['Lands',c=>plIsLand(c)],
  ['Ramp & mana',c=>!plIsLand(c)&&(plIsRock(c)||/search your library for [^.]*land[^.]*battlefield|put (?:a|an|up to \w+) [^.]*land cards? [^.]*onto the battlefield/i.test(plTxt(c)))],
  ['Removal & answers',c=>/destroy target|exile target|deals? (?:\d+|x|that much) damage to (?:any target|target creature|each creature|target [^.]*creature)|target creature (?:an opponent controls )?gets -\d|counter target|fights? (?:target|up to)|return target (?:creature|nonland permanent|permanent)[^.]* to (?:its|their) owner'?s hand|destroy all|exile all|sacrifices? (?:a|an) creature/i.test(plTxt(c))],
  ['Card draw',c=>/\bdraws? (?:a|an|one|two|three|four|x|that many|\d+) cards?|\bdraw cards? equal/i.test(plTxt(c))],
  ['Cheap plays (mana value 1–2)',c=>!plIsLand(c)&&!fxXN(c)&&(+c.cmc||0)>=1&&(+c.cmc||0)<=2]];
function plOdds(i){const L=plMain(i),N=sum(L,x=>x.q);return plCats.map(([lab,f])=>{const K=sum(L.filter(x=>f(x.c)),x=>x.q);return {lab,K,o7:plAtLeast(N,K,7,1),t3:plAtLeast(N,K,9,1),cards:L.filter(x=>f(x.c)).map(x=>x.c.name)}})}
function plManaBox(i){const d=D.decks[i];if(!d||!fxMainN(fxDeckCards(i)))return '';const M=plMana(i),O=plOdds(i),N=M.N,lk=O[0].K;
  let lp=[0,0,0];for(let x=0;x<=7;x++){const p=plHg(N,lk,7,x);lp[x<=1?0:x<=5?1:2]+=p}
  const sym=k=>symImg(k);
  return `<details class="g" ${V.plMOpen?'open':''} ontoggle="V.plMOpen=this.open"><summary>📊 Mana & odds</summary>
  <h4 style="margin:8px 0 2px">Mana base</h4><p class="mut" style="margin:0 0 4px;font-size:13px">${M.lands} lands${M.rocks?` + ${M.rocks} mana rocks/creatures`:''} in ${N} cards. Typical for ${N} cards: ${fxLandGoal(N)} lands.</p>
  ${M.rows.length?tbl(['Color','Sources','Symbols','Hardest card','On curve','Goal'],M.rows.map(r=>[{h:sym(r.k)},r.src,r.pips,r.worst?{h:`${cl(r.worst.c.name)}<br><span class="mut" style="font-size:11px">${r.worst.k} ${r.k} by turn ${r.worst.turn}</span>`}:'—',r.worst?{h:`<b class="${plCls(r.worst.p)}">${plPct(r.worst.p)}</b>`}:'—',{h:r.src>=r.goal?`<span class="plok">✓ ${r.goal}</span>`:`<span class="plbad">${r.goal} (${r.goal-r.src} short)</span>`}])):'<p class="mut">No colored mana symbols in this deck.</p>'}
  ${M.rows.length?`<p class="mut" style="font-size:12px;margin:4px 0">“On curve” is the chance of having enough sources of that color to cast the hardest card on its turn (on the play). “Goal” is how many sources give 90%. Sources count lands that make the color (fetch lands, “any color” lands) plus cheap mana rocks and creatures.</p>
  ${tbl(['Color','At least 1 source by turn 2','by turn 3'],M.rows.map(r=>[{h:sym(r.k)},{h:`<span class="${plCls(r.t2)}">${plPct(r.t2)}</span>`},{h:`<span class="${plCls(r.t3)}">${plPct(r.t3)}</span>`}]))}`:''}
  <h4 style="margin:10px 0 2px">Opening hand odds</h4>
  ${tbl(['In the deck','Cards','In opening 7','By turn 3'],O.map(o=>[o.cards.length?{h:`<details><summary>${esc(o.lab)}</summary><span class="mut" style="font-size:11px">${o.cards.map(esc).join(', ')}</span></details>`}:o.lab,o.K,{h:`<b class="${o.lab==='Lands'?'':plCls(o.o7)}">${plPct(o.o7)}</b>`},plPct(o.t3)]))}
  <p class="mut" style="font-size:13px;margin:6px 0 2px">Lands in an opening 7: 0–1 lands <b>${plPct(lp[0])}</b> · 2–5 lands <b class="${plCls(lp[1])}">${plPct(lp[1])}</b> · 6–7 lands <b>${plPct(lp[2])}</b></p>
  <p class="mut" style="font-size:12px">“By turn 3” means 9 cards seen (on the play). Card groups are found from each card’s rules text, so a few cards may be missed or counted twice.</p></details>`}

/* =====================================================================
   6. TOKENS AND EXTRAS TO PACK  (deck page → 🪙 Tokens & extras)
   ===================================================================== */
const PLNAMED=['Treasure','Food','Clue','Blood','Map','Powerstone','Gold','Incubator','Junk','Shard','Lander','Mutagen','Walker','Role','Monk'];
function plTokens(i){const T={},C={},M={},add=(o,k,n)=>{(o[k]=o[k]||new Set()).add(n)};
  fxDeckCards(i).forEach(e=>{const c=plCardOf(e.name),t=plTxt(c);if(!t)return;
    (t.match(/creates?[^.]*?tokens?[^.]*/gi)||[]).forEach(ph=>{let hit=false;
      PLNAMED.forEach(n=>{if(new RegExp('\\b'+n+'\\b').test(ph)){add(T,n+(n==='Role'?' (Aura)':''),c.name);hit=true}});
      const m=ph.match(/(\d+|X)\/(\d+|X) ((?:(?:white|blue|black|red|green|colorless|and|,)\s*)*)((?:[A-Z][a-zA-Z'-]+\s)*)(?:artifact |enchantment )*creature tokens?((?: with [^,.]*)?)/);
      if(m){const col=(m[3]||'').replace(/,|\band\b/g,' ').trim().split(/\s+/).filter(Boolean).join('/'),ty=(m[4]||'').trim(),w=(m[5]||'').replace(/ with /,'').replace(/\band\b.*creature.*$/,'').trim();add(T,`${m[1]}/${m[2]} ${col?col+' ':''}${ty||'creature'}${w?' — '+w:''}`,c.name);hit=true}
      if(/copy of|that's a copy|token that's a copy/i.test(ph)){add(T,'Copy tokens (any card / proxy)',c.name);hit=true}
      if(!hit)add(T,'Other tokens (see card)',c.name)});
    if(/\bget an emblem\b|you get an emblem/i.test(t))add(M,'Emblem from '+c.name,c.name);
    (t.match(/(\+1\/\+1|-1\/-1|\+1\/\+0|loyalty|poison|shield|stun|lore|oil|charge|time|quest|level|age|ice|fade|flying|lifelink|deathtouch|indestructible|finality|rad|bounty|blight|corpse|depletion|divinity|egg|fungus|ki|page|slime|spore|storage|verse|wind|wish|blood|bribery|brick|dream|gem|glyph|hatchling|healing|hit|hour|incarnation|infection|influence|intel|isolation|javelin|landmark|loot|luck|mine|mining|muster|net|omen|ore|pain|paralyzation|petal|petrification|phylactery|pin|plague|polyp|pressure|prey|pupa|reprieve|rope|rust|scream|scroll|shell|silver|sleep|soot|soul|strife|study|task|theft|tide|tower|training|trap|treasure|unity|valor|vigilance|vitality|void|vortex|vow|voyage|wage|winch|aim|arrow|awakening|bore|crank|credit|cube|currency|defense|doom|flame|flood|fuse|fury|gold|growth|harmony|hone|hope|hunger|husk|knickknack|matrix|night|pod|point|quest|ribbon|shred|stash|trample|reach|menace|hexproof|first strike|double strike|vigilance) counters?/gi)||[]).forEach(m=>{const k=m.replace(/counters?$/i,'').trim().toLowerCase();if(k==='loyalty'&&/Planeswalker/.test(c.type||''))return;add(C,k+' counters',c.name)});
    if(/\{E\}/.test(c.text||''))add(C,'energy counters {E}',c.name);
    if(/experience counter/i.test(t))add(C,'experience counters',c.name);
    [['the monarch','Monarch card'],['the initiative','Initiative card + Undercity dungeon'],['venture into the dungeon','Dungeon cards'],['daybound|nightbound|it becomes (?:day|night)','Day / Night marker'],['ascend|city\'s blessing','City’s blessing card'],['the ring tempts you','The Ring emblem'],['start your engines|\\bspeed\\b','Speed tracker'],['rad counters?','Rad counters'],['\\bstorm\\b','Storm count (pen & paper)'],['roll (?:a|two|one or more) (?:d\\d+|dice|six-sided die)|roll a d','Dice'],['flip a coin','A coin'],['manifest|cloak|face[- ]down|morph|disguise','Face-down card cover (sleeve or proxy)'],['amass','Army token'],['incubate','Incubator token'],['clue','Clue token']].forEach(([re,lab])=>{if(new RegExp(re,'i').test(t)){if(/token$/.test(lab))add(T,lab.replace(/ token$/,''),c.name);else add(M,lab,c.name)}})});
  return {T,C,M}}
function plTokBox(i){const d=D.decks[i];if(!d)return '';const R=plTokens(i),n=Object.keys(R.T).length+Object.keys(R.C).length+Object.keys(R.M).length;if(!n&&!(d.tokens||[]).length)return '';
  const list=(o)=>Object.entries(o).sort((a,b)=>b[1].size-a[1].size).map(([k,s])=>`<div class="pltr"><span><b>${esc(k)}</b><br><span class="mut" style="font-size:11px">${[...s].map(esc).join(', ')}</span></span></div>`).join('');
  return `<details class="g" ${V.plTOpen?'open':''} ontoggle="V.plTOpen=this.open"><summary>🪙 Tokens & extras to pack <span class="mut">(${n})</span></summary>
  ${Object.keys(R.T).length?`<h4 style="margin:8px 0 2px">Tokens</h4>${list(R.T)}`:''}${Object.keys(R.C).length?`<h4 style="margin:8px 0 2px">Counters / dice</h4>${list(R.C)}`:''}${Object.keys(R.M).length?`<h4 style="margin:8px 0 2px">Markers, emblems & other</h4>${list(R.M)}`:''}
  <p class="mut" style="font-size:12px">Found from the rules text of every card in the deck and side deck, so check unusual cards yourself.${(d.tokens||[]).length?' Your own token list is further down the page.':''}</p></details>`}
/* =====================================================================
   7. COMMANDER BRACKETS  (owner request, Dec 14 2026: the app knows the official
   WotC Commander Brackets — each bracket's limits, the Game Changers by category —
   and keeps them up to date).
   Rules: built-in copy PLBR0 (WotC update of Dec 14, 2026) + brackets.json in the
   repo root (same shape), which a daily GitHub job (.github/workflows/brackets.yml,
   scripts/brackets-update.js + brackets-read.js) refreshes from the Wizards article;
   the app downloads it about once a day (raw.githubusercontent.com, then GitHub Pages);
   the newer `updated` wins (stored in mtg_br_v1). Game Changers also follow Scryfall's is:gamechanger list (mtg_gc_v1)
   once it was fetched 2+ days after the rules file's date (new names → category
   guessed). `banlist` = date of the latest Commander ban-list change: cards whose
   legality was checked before it are re-checked (fetchLegal).
   Used by: deck page “⚖ Commander bracket”, Game modes (Commander row), Formats
   guide (Commander), Deck Generator + Optimize (target bracket, prompt, check box,
   follow-up). Commander format only (F.leg==='commander').
   ===================================================================== */
const PLBR0={v:1,updated:'2026-12-14',banlist:'2026-12-14',next:'2027-03-08',src:'https://magic.wizards.com/en/news/announcements/commander-brackets-beta-update-december-14-2026',
 brackets:[
  {n:1,name:'Exhibition',turns:9,gc:0,fast:0,combo:0,xt:0,mld:0,about:'Theme first: decks built around an idea or a story, with rules the table agrees on. Showing off the theme matters more than winning.'},
  {n:2,name:'Battlecruiser',turns:8,gc:0,fast:0,combo:0,xt:0,mld:0,about:'Longer games that build up slowly — big spells and big creatures, everyone gets to do their thing. Most preconstructed decks sit around here.'},
  {n:3,name:'Clash',turns:7,gc:3,fast:0,combo:0,xt:0,mld:0,about:'Upgraded decks with strong synergy and a few powerful cards.'},
  {n:4,name:'High-Power',turns:5,gc:6,fast:3,combo:1,xt:1,mld:0,about:'Strong, focused decks: two-card combos and extra turns are fine.'},
  {n:5,name:'Unlimited',turns:0,gc:-1,fast:-1,combo:1,xt:1,mld:1,about:'No restrictions at all — includes competitive (cEDH) decks, but isn’t only for them.'}],
 cats:{dis:'Disruption',tut:'Tutors',res:'Resource advantage',fast:'Permanent fast mana',combo:'Combo pieces'},
 gc:{dis:['Aura Shards','Braids, Cabal Minion','Cyclonic Rift','Drannith Magistrate','Farewell','Fierce Guardianship','Force of Will','Glacial Chasm','Grand Arbiter Augustin IV','Humility','Narset, Parter of Veils','Notion Thief','Opposition Agent','Orcish Bowmasters',"Teferi's Protection",'Tergrid, God of Fright','The Tabernacle at Pendrell Vale'],
  tut:['Crop Rotation','Demonic Consultation','Demonic Tutor','Enlightened Tutor','Entomb','Gamble','Gifts Ungiven','Imperial Seal','Intuition','Mystical Tutor','Natural Order','Survival of the Fittest','Tainted Pact','Vampiric Tutor','Worldly Tutor'],
  res:["Bolas's Citadel",'Field of the Dead','Griselbrand',"Jeska's Will",'Mana Drain','Necropotence','Rhystic Study','Seedborn Muse','Smothering Tithe','Sylvan Primordial','The One Ring'],
  fast:['Ancient Tomb','Chrome Mox',"Gaea's Cradle",'Gemstone Caverns','Grim Monolith',"Lion's Eye Diamond",'Mana Vault',"Mishra's Workshop",'Mox Amber','Mox Diamond','Mox Opal',"Serra's Sanctum"],
  combo:['Ad Nauseam','Displacer Kitten',"Thassa's Oracle",'Underworld Breach']},
 notes:['Each bracket applies unless the players agree otherwise — talk about it before the game.','Every Commander deck may play a Sol Ring; it isn’t a Game Changer.','Extra turns: one extra-turn card is fine everywhere. Brackets 1–3 just shouldn’t plan to take more than one extra turn.','A two-card combo that only happens with an opponent’s card or by accident doesn’t count — but in brackets 1–3, don’t win with it.','Tutors are no longer limited on their own; only the tutors on the Game Changers list count.'],
 changes:'Dec 14, 2026: brackets renamed (2 Battlecruiser, 3 Clash, 4 High-Power, 5 Unlimited — old 4 and 5 merged); bracket 3 bans fast-mana Game Changers and all two-card combos; bracket 4 allows up to 6 Game Changers (3 fast mana). Griselbrand and Sylvan Primordial unbanned and added as Game Changers, with Entomb, Demonic Consultation, Tainted Pact, Displacer Kitten, Mana Drain, Mox Opal, Mox Amber and Gemstone Caverns. Biorhythm, Coalition Victory, Consecrated Sphinx and Panoptic Mirror are no longer Game Changers.'};
const PLBRURLS=['https://raw.githubusercontent.com/Dakeera/mtg-collection/main/brackets.json','https://dakeera.github.io/mtg-collection/brackets.json'];
const plBrOK=d=>!!d&&Array.isArray(d.brackets)&&d.brackets.length>=3&&d.brackets.every(b=>b&&b.n&&b.name)&&!!d.gc&&typeof d.updated==='string'&&/^\d{4}-\d\d-\d\d$/.test(d.updated)&&Object.values(d.gc).flat().length>20;
let PLBRX=null;
function plBR(){if(PLBRX===null){PLBRX=false;try{const j=JSON.parse(localStorage.getItem('mtg_br_v1')||'null');if(j&&plBrOK(j.data))PLBRX=j.data}catch(e){}}return PLBRX&&PLBRX.updated>=PLBR0.updated?PLBRX:PLBR0}
const plBanDate=()=>plBR().banlist||'';
const plDate=s=>{try{return new Date(String(s).slice(0,10)+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}catch(e){return s}};
const plAddDays=(s,n)=>new Date(Date.parse(s+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
const plBrOn=k=>{const F=typeof k==='string'?dfmt(k):k;return !!F&&F.leg==='commander'};
function plBrSt(){try{return JSON.parse(localStorage.getItem('mtg_br_v1')||'null')||{}}catch(e){return {}}}
/* Game Changers: Scryfall's is:gamechanger list, saved weekly (force = “Check for updates”) */
let PLGCT=0;async function plGCRefresh(force){let j=null;try{j=JSON.parse(localStorage.getItem('mtg_gc_v1')||'null')}catch(e){}if(!force&&j&&j.at&&Date.now()-j.at<7*864e5)return;if(Date.now()-PLGCT<(force?5e3:6e5)||!navigator.onLine)return;PLGCT=Date.now();
  const r=await scry('/cards/search?q='+encodeURIComponent('is:gamechanger')+'&unique=cards&order=name').catch(()=>null);
  if(r&&r.data&&r.data.length>20&&!r.has_more){const fast=r.data.filter(x=>/\b(Land|Artifact)\b/.test(x.type_line||'')&&/\badd \{|\badds? (one|two|three) mana\b|\bmana of any\b/i.test(x.oracle_text||(x.card_faces||[]).map(f=>f.oracle_text).join(' '))).map(x=>x.name);
    const list=r.data.map(x=>x.name),changed=!j||JSON.stringify(j.list)!==JSON.stringify(list);try{localStorage.setItem('mtg_gc_v1',JSON.stringify({at:Date.now(),list,fast}))}catch(e){}if(changed)plBrRe()}}
/* the rules file (brackets.json) from GitHub Pages: weekly, daily once the planned update date has passed */
let PLBRT=0;
async function plBrRefresh(force){const st=plBrSt(),R=plBR(),due=force||!st.at||Date.now()-st.at>20*36e5;
  plGCRefresh(force);if(!due||!navigator.onLine||Date.now()-PLBRT<(force?3e3:6e5))return null;PLBRT=Date.now();
  let j=null;const H=typeof isNative==='function'&&isNative()&&window.Capacitor?.Plugins?.CapacitorHttp;
  for(const base of PLBRURLS){if(plBrOK(j))break;j=null;const u=base+'?t='+Date.now();
    if(H){try{const r=await H.get({url:u,responseType:'json'});if(r&&r.status===200)j=typeof r.data==='string'?JSON.parse(r.data):r.data}catch(e){}}
    if(!plBrOK(j)){j=null;try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),20000),r=await fetch(u,{signal:ctl.signal,cache:'no-store'});clearTimeout(t);if(r.ok)j=await r.json()}catch(e){}}}
  if(!plBrOK(j))return false;const old=R.updated,oldBan=R.banlist||'';
  try{localStorage.setItem('mtg_br_v1',JSON.stringify({at:Date.now(),data:j}))}catch(e){}PLBRX=j;const N=plBR();
  if(N.updated>old){toast(`Commander bracket rules updated (${plDate(N.updated)})`);if((N.banlist||'')>oldBan&&typeof fetchLegal==='function')fetchLegal().then(()=>plBrRe());plBrRe()}return true}
function plBrRe(){if(!$('#modal')||$('#modal').classList.contains('open'))return;if(V.view==='decks'&&V.deck!=null&&!V.dedit&&V.opt==null)render();else if(V.view==='more'&&V.sub==='formats')render()}
/* every Game Changer → {name, cat, guess}; add = names only Scryfall has (newer than the rules file), drop = names Scryfall no longer lists */
function plGCInfo(){const R=plBR(),cat={};Object.entries(R.gc).forEach(([k,a])=>(a||[]).forEach(n=>cat[norm(n)]={name:n,cat:k}));const add=[],drop=[];
  let sc=null;try{sc=JSON.parse(localStorage.getItem('mtg_gc_v1')||'null')}catch(e){}
  if(sc&&sc.list&&sc.list.length>20&&sc.at&&new Date(sc.at).toISOString().slice(0,10)>=plAddDays(R.updated,2)){const sn=new Set(sc.list.map(norm));
    sc.list.forEach(n=>{if(!cat[norm(n)]){cat[norm(n)]={name:n,cat:(sc.fast||[]).includes(n)?'fast':'new',guess:true};add.push(n)}});
    Object.keys(cat).forEach(k=>{if(!sn.has(k)){drop.push(cat[k].name);delete cat[k]}})}
  return {R,cat,add,drop}}
const plGC=()=>Object.values(plGCInfo().cat).map(x=>x.name);
function plGCTag(n){const x=plGCInfo().cat[norm(n)];return x?' | GAME CHANGER'+(x.cat==='fast'?' (fast mana)':''):''}
/* well-known two-card combos (not a complete list); brackets.json may carry its own `combos` */
const PLCOMBO=[["Thassa's Oracle","Demonic Consultation"],["Thassa's Oracle","Tainted Pact"],["Laboratory Maniac","Demonic Consultation"],["Jace, Wielder of Mysteries","Demonic Consultation"],["Isochron Scepter","Dramatic Reversal"],["Heliod, Sun-Crowned","Walking Ballista"],["Kiki-Jiki, Mirror Breaker","Zealous Conscripts"],["Kiki-Jiki, Mirror Breaker","Pestermite"],["Kiki-Jiki, Mirror Breaker","Deceiver Exarch"],["Kiki-Jiki, Mirror Breaker","Felidar Guardian"],["Splinter Twin","Pestermite"],["Splinter Twin","Deceiver Exarch"],["Exquisite Blood","Sanguine Bond"],["Exquisite Blood","Vito, Thorn of the Dusk Rose"],["Mikaeus, the Unhallowed","Triskelion"],["Devoted Druid","Vizier of Remedies"],["Food Chain","Squee, the Immortal"],["Food Chain","Eternal Scourge"],["Niv-Mizzet, Parun","Curiosity"],["Niv-Mizzet, the Firemind","Curiosity"],["Grim Monolith","Power Artifact"],["Basalt Monolith","Power Artifact"],["Basalt Monolith","Rings of Brighthearth"],["Kinnan, Bonder Prodigy","Basalt Monolith"],["Dualcaster Mage","Twinflame"],["Dualcaster Mage","Heat Shimmer"],["Peregrine Drake","Deadeye Navigator"],["Palinchron","Deadeye Navigator"],["Worldgorger Dragon","Animate Dead"],["Sword of the Meek","Thopter Foundry"],["Professor Onyx","Chain of Smog"],["Bloom Tender","Freed from the Real"],["Ashaya, Soul of the Wild","Quirion Ranger"],["Earthcraft","Squirrel Nest"],["Painter's Servant","Grindstone"],["Bloodchief Ascension","Mindcrank"],["Duskmantle Guildmage","Mindcrank"],["Saheeli Rai","Felidar Guardian"],["Godo, Bandit Warlord","Helm of the Host"],["Auriok Salvagers","Lion's Eye Diamond"],["Aggravated Assault","Sword of Feast and Famine"],["Underworld Breach","Lion's Eye Diamond"]];
const PLMLD=['Armageddon','Ravages of War','Jokulhaups','Obliterate','Ruination','Sunder','Winter Orb','Static Orb','Back to Basics','Blood Moon','Magus of the Moon','Epicenter','Catastrophe','Decree of Annihilation','Worldfire','Rising Waters','Boom // Bust','Tectonic Break','Global Ruin','Wildfire','Burning of Xinye','Destructive Force','Impending Disaster','Numot, the Devastator'];
/* cards = card objects of the main deck (commander included or given as cmd) → which brackets the list fits and why not */
function plBrEval(cards,cmd){const I=plGCInfo(),R=I.R,L=[...cards];if(cmd&&!L.some(c=>norm(c.name)===norm(cmd)))L.push(plCardOf(cmd));
  const names=new Set(L.map(c=>norm(c.name))),has=n=>names.has(norm(n)),seen=new Set(),gc=[];
  L.forEach(c=>{const k=norm(c.name),x=I.cat[k];if(x&&!seen.has(k)){seen.add(k);gc.push(x)}});
  const fast=gc.filter(x=>x.cat==='fast'),combos=(Array.isArray(R.combos)?R.combos:PLCOMBO).filter(([a,b])=>has(a)&&has(b)),
    tut=L.filter(c=>{const t=plTxt(c);return /search your library for (?:a|an|up to \w+) (?!basic)(?![^.]*\bland\b)[^.]*cards?/i.test(t)&&!plIsLand(c)}).map(c=>c.name),
    mld=L.filter(c=>/destroy all lands|destroy all (?:non-?basic )?lands|each player sacrifices (?:all|\w+) lands|lands don't untap|exile all lands|return all lands/i.test(plTxt(c))||PLMLD.includes(c.name)).map(c=>c.name),
    ext=L.filter(c=>/take an extra turn|takes? an additional turn|extra turns? after this one/i.test(plTxt(c))).map(c=>c.name);
  const fits=R.brackets.map(B=>{const why=[];
    if(B.gc>=0&&gc.length>B.gc)why.push(B.gc?`${gc.length} Game Changers (max ${B.gc})`:`${fxPl(gc.length,'Game Changer')} (none allowed)`);
    if(B.gc!==0&&B.fast>=0&&fast.length>B.fast)why.push(B.fast?`${fast.length} fast-mana Game Changers (max ${B.fast})`:`fast-mana Game Changer${fast.length>1?'s':''} (none allowed): ${fast.map(x=>x.name).join(', ')}`);
    if(!B.combo&&combos.length)why.push(`${fxPl(combos.length,'two-card combo')}: ${combos.map(([a,b])=>a+' + '+b).join('; ')}`);
    if(!B.xt&&ext.length>1)why.push(`${ext.length} extra-turn cards (plans more than one extra turn)`);
    if(!B.mld&&mld.length)why.push(`mass land denial: ${mld.join(', ')}`);
    return {B,why}});
  const fit=fits.find(f=>!f.why.length&&f.B.n>=2)||fits.find(f=>!f.why.length)||fits[fits.length-1];
  return {b:fit.B.n,B:fit.B,fits,gc,fast,combos,tut,mld,ext,I}}
function plBracket(i){const d=D.decks[i];return plBrEval(plMain(i).map(x=>x.c),d&&d.commander)}
const plBrName=n=>{const B=plBR().brackets.find(x=>x.n===+n);return B?`${B.n} · ${B.name}`:String(n)};
const plBrLow=E=>{const B=E.B,R=E.I.R,lo=R.brackets.find(x=>x.n===B.n-1),hi=R.brackets.find(x=>x.n===B.n+1);
  return B.n===2&&lo&&!E.fits[0].why.length?` — or ${plBrName(1)} if it’s a theme deck built for fun`:B.n===4&&hi?` — or ${plBrName(5)} if it’s tuned for competitive play`:''};
/* limits of one bracket in plain words */
function plBrRules(B){if(B.gc<0&&B.combo&&B.xt&&B.mld)return ['No restrictions'];
  return [B.gc<0?'Any number of Game Changers':B.gc?`Up to ${B.gc} Game Changers${B.fast===0?', none of them fast mana':B.fast>0?` (up to ${B.fast} fast mana)`:''}`:'No Game Changers',
    B.combo?'Two-card combos allowed':'No two-card combos',B.xt?'Extra turns allowed':'No plans for more than one extra turn',B.mld?'Mass land denial allowed':'No mass land denial']}
/* rules version line + Check for updates + warnings (shared by the deck box and the Formats guide) */
function plBrFoot(){const I=plGCInfo(),R=I.R,st=plBrSt(),late=R.next&&today()>plAddDays(R.next,10);
  return `<p class="mut" style="font-size:12px;margin:8px 0 4px">Rules: official WotC Commander Brackets, update of <b>${esc(plDate(R.updated))}</b>${R.next?` · next planned update ${esc(plDate(R.next))}`:''}${st.at?` · last checked ${esc(plDate(new Date(st.at).toISOString()))}`:''}. Wizards’ site is checked for new bracket articles every day, and the app picks up new rules on its own (it looks once a day) — no app update needed. The Game Changers list also follows Scryfall.${R.auto?' These rules were read automatically from the Wizards article.':''}</p>
  ${late?`<p style="font-size:12px;margin:4px 0;color:#f39c12">⚠ WotC planned an update for ${esc(plDate(R.next))}; the app hasn’t received new rules yet. The Game Changers list still follows Scryfall.</p>`:''}
  ${I.add.length?`<p style="font-size:12px;margin:4px 0;color:#f39c12">New on Scryfall’s Game Changers list (category guessed): ${I.add.map(n=>cl(n)).join(', ')}</p>`:''}${I.drop.length?`<p class="mut" style="font-size:12px;margin:4px 0">No longer Game Changers on Scryfall: ${esc(I.drop.join(', '))}</p>`:''}
  <div class="row" style="margin:4px 0"><button style="flex:0 0 auto" onclick="plBrCheckNow()">↻ Check for updates</button><a href="${esc(R.src)}" target="_blank" rel="noopener" style="align-self:center;font-size:13px">WotC article ↗</a></div>`}
async function plBrCheckNow(){if(!navigator.onLine)return toast('No internet connection — try again later');toast('Checking for new bracket rules…');const old=plBR().updated,ok=await plBrRefresh(true);await new Promise(r=>setTimeout(r,1500));
  if(plBR().updated===old)toast(ok===false?'Couldn’t reach the rules file — using the rules from '+plDate(old):'Up to date — rules from '+plDate(old));render()}
/* Game Changers grouped by category; mark = names in the deck */
function plGCList(mark){const I=plGCInfo(),R=I.R,by={};Object.values(I.cat).forEach(x=>(by[x.cat]=by[x.cat]||[]).push(x));const cats={...R.cats,new:'New (category not known yet)'};
  return Object.keys(cats).filter(k=>by[k]).map(k=>`<div class="kv"><span>${esc(cats[k])} (${by[k].length})</span><b style="font-weight:400;text-align:right">${by[k].sort((a,b)=>a.name.localeCompare(b.name)).map(x=>mark&&mark.has(norm(x.name))?`<b>${cl(x.name)}</b>`:cl(x.name)).join(', ')}</b></div>`).join('')}
/* one row per bracket: ✓ fits / ✗ why not (E = plBrEval result, or null for the plain rules) */
function plBrTable(E){const R=plBR();return R.brackets.map(B=>{const f=E&&E.fits.find(x=>x.B.n===B.n),me=E&&E.b===B.n;
  return `<div class="kv" style="align-items:flex-start;${me?'border-left:3px solid var(--gold);padding-left:8px':''}"><span><b>${B.n} · ${esc(B.name)}</b>${B.turns?`<br><span class="mut" style="font-size:12px">about ${B.turns}+ turns before anyone expects to lose</span>`:''}${E?'':`<br><span class="mut" style="font-size:12px">${esc(B.about||'')}</span>`}</span><span style="text-align:right;font-size:13px;max-width:60%">${E?(f.why.length?`<span style="color:#f39c12">✗ ${f.why.map(esc).join('<br>✗ ')}</span>`:'<span style="color:#2ecc71">✓ fits</span>'):plBrRules(B).map(esc).join('<br>')}</span></div>`}).join('')}
function plBracketBox(i){const d=D.decks[i];if(!d||!plBrOn(d.format))return '';if(V.plBOpen)plBrRefresh();const E=plBracket(i),R=E.I.R,mark=new Set(E.gc.map(x=>norm(x.name))),li=a=>a.length?a.map(n=>cl(n)).join(', '):'<span class="mut">none</span>';
  return `<details class="g" ${V.plBOpen?'open':''} ontoggle="V.plBOpen=this.open;if(this.open)plBrRefresh()"><summary>⚖ Commander bracket: <b>${esc(plBrName(E.b))}</b></summary>
  <p style="margin:6px 0">This deck fits <b>bracket ${esc(plBrName(E.b))}</b>${esc(plBrLow(E))}. ${E.b>2?`It can’t go lower because of: ${esc(E.fits.find(f=>f.B.n===E.b-1).why.join('; '))}.`:'No Game Changers, two-card combos, mass land denial or multiple extra turns found.'}</p>
  ${plBrTable(E)}
  <h4 style="margin:10px 0 2px">What the app found</h4>
  <div class="kv"><span>Game Changers (${E.gc.length})</span><b style="font-weight:400;text-align:right">${E.gc.length?E.gc.map(x=>cl(x.name)+`<span class="mut" style="font-size:11px"> ${esc((R.cats||{})[x.cat]||'new')}${x.guess?' (guessed)':''}</span>`).join('<br>'):'<span class="mut">none</span>'}</b></div>
  <div class="kv"><span>Fast mana Game Changers</span><b style="font-weight:400;text-align:right">${li(E.fast.map(x=>x.name))}</b></div>
  <div class="kv"><span>Two-card combos</span><b style="font-weight:400;text-align:right">${E.combos.length?E.combos.map(([a,b])=>cl(a)+' + '+cl(b)).join('<br>'):'<span class="mut">none found</span>'}</b></div>
  <div class="kv"><span>Extra-turn cards</span><b style="font-weight:400;text-align:right">${li(E.ext)}</b></div>
  <div class="kv"><span>Mass land denial</span><b style="font-weight:400;text-align:right">${li(E.mld)}</b></div>
  <div class="kv"><span>Tutors <span class="mut" style="font-size:11px">(info only)</span></span><b style="font-weight:400;text-align:right">${li(E.tut)}</b></div>
  <details style="margin-top:6px"><summary class="mut">All Game Changers (${Object.keys(E.I.cat).length}) — the ones in this deck in bold</summary>${plGCList(mark)}</details>
  <p class="mut" style="font-size:12px">Bracket 1 vs 2 and 4 vs 5 depend on what the deck is built for, so the app shows the lower one. The combo list holds well-known two-card combos only — check unusual ones yourself.</p>${plBrFoot()}</details>`}
/* Formats guide → Commander: the whole bracket breakdown */
function plBrGuide(){plBrRefresh();const R=plBR();
  return `<div class="sec fmt"><h3 style="margin:4px 0 6px">⚖ Commander brackets</h3><p style="margin:0 0 8px">Wizards of the Coast sorts Commander decks into 5 brackets so a table can agree on how strong decks should be before playing. Every Commander deck page shows which bracket it fits.</p>
  ${plBrTable(null)}
  <h4 style="margin:12px 0 2px">Game Changers</h4><p class="mut" style="margin:0 0 4px;font-size:13px">Cards that swing games so much that they’re limited by bracket. “Permanent fast mana” Game Changers count separately in brackets 3 and 4.</p>${plGCList()}
  <h4 style="margin:12px 0 2px">Good to know</h4><ul style="margin:4px 0 0;padding-left:18px">${(R.notes||[]).map(n=>`<li>${esc(n)}</li>`).join('')}</ul>
  ${R.changes?`<p class="mut" style="font-size:12px;margin:8px 0 0"><b>Latest changes</b> — ${esc(R.changes)}</p>`:''}${plBrFoot()}</div>`}
/* Deck Generator / Optimize: target bracket picker, prompt block, check box and follow-up text (v = 'G' | 'OPT') */
function plBrPick(v,cur){const S=v==='G'?G:OPT,R=plBR(),val=S.br||'';
  return `<label>Commander bracket</label><select onchange="${v}.br=+this.value||'';${v==='G'?'fxGenKeep();G.res=null;':'OPT.res=null;'}render()"><option value="" ${val?'':'selected'}>${v==='G'?'Any — let the AI choose (it says which one)':`Keep its current bracket (${esc(plBrName(cur))})`}</option>${R.brackets.map(B=>`<option value="${B.n}" ${+val===B.n?'selected':''}>${esc(plBrName(B.n))} — ${esc(plBrRules(B).join(', ').toLowerCase())}</option>`).join('')}</select>
  <p class="mut" style="font-size:12px;margin:4px 0 0">The AI gets the official bracket rules and the Game Changers list; the app checks its answer. <button style="padding:2px 8px" onclick="openM(plBrGuide()+'<button onclick=&quot;closeM()&quot;>Close</button>')">What are brackets?</button></p>`}
const plBrTarget=v=>v==='G'?(+G.br||0):(+OPT.br||(OPT.res&&OPT.res.br0)||OPT.br0||0);
function plBrAIText(t,cur){const R=plBR(),I=plGCInfo(),B=t?R.brackets.find(x=>x.n===t):null,by={};Object.values(I.cat).forEach(x=>(by[x.cat]=by[x.cat]||[]).push(x.name));const cats={...R.cats,new:'Other'};
  return `\n\nCOMMANDER BRACKET (official Wizards of the Coast Commander Brackets, update of ${plDate(R.updated)}):
${R.brackets.map(b=>`- Bracket ${b.n} ${b.name}${b.turns?` (players expect about ${b.turns}+ turns before anyone loses)`:''}: ${plBrRules(b).join('; ')}.`).join('\n')}
- Game Changers (marked GAME CHANGER in my card lists): ${Object.keys(cats).filter(k=>by[k]).map(k=>`${cats[k]}: ${by[k].join(', ')}`).join(' | ')}.
- “Fast mana” = the Permanent fast mana Game Changers. Sol Ring is fine in every bracket. A two-card combo = two cards that together win the game or make an infinite loop.
${B?`BUILD FOR BRACKET ${B.n} (${B.name}) and follow its limits exactly${cur&&cur!==t?` — the deck is bracket ${cur} now, so ${cur>t?'take out what breaks bracket '+t+' and replace it with cards that fit':'you may add stronger cards up to bracket '+t+'’s limits'}`:''}. Don’t use cards that would push the deck into a higher bracket, even if they’re stronger.`:'No target bracket was chosen: build what fits the theme.'}
In the explanation after ---, say which bracket the deck fits and list the Game Changers it uses.`}
function plBrCheckBox(v){const S=v==='G'?G:OPT,r=S.res,E=r&&r.br;if(!E)return '';const t=plBrTarget(v),over=t&&E.b>t,f=t?E.fits.find(x=>x.B.n===t):null;
  return `<div class="sec" style="margin:10px 0;${over?'border-color:#f39c12':''}"><h4 style="margin:0 0 4px">⚖ Bracket check</h4>
  <p style="margin:0 0 4px">${v==='G'?'This list':'After these changes the deck'} fits <b>bracket ${esc(plBrName(E.b))}</b>${t?` — you asked for <b>${esc(plBrName(t))}</b>`:''}.</p>
  ${over?`<div class="warn" style="margin:4px 0">Too strong for bracket ${t}: ${esc(f.why.join('; '))}. The follow-up below asks the AI to fix it — tap “✨ Ask the AI again” (or “📋 Copy follow-up”).</div>`:t&&E.b<t?`<p class="mut" style="font-size:13px;margin:0">That’s below your target, which is fine — brackets are limits, not goals.</p>`:t?'<p style="color:#2ecc71;margin:0;font-size:13px">✓ Within your bracket.</p>':''}
  <p class="mut" style="font-size:12px;margin:4px 0 0">Game Changers: ${E.gc.length?E.gc.map(x=>esc(x.name)+(x.cat==='fast'?' (fast mana)':'')).join(', '):'none'}${E.combos.length?` · two-card combos: ${esc(E.combos.map(([a,b])=>a+' + '+b).join('; '))}`:''}</p></div>`}
function plBrFuText(v){const S=v==='G'?G:OPT,E=S.res&&S.res.br;if(!E)return '';const t=plBrTarget(v),f=t?E.fits.find(x=>x.B.n===t):null;
  if(t&&E.b>t)return `\nBRACKET CHECK (by the app): I want bracket ${plBrName(t)}, but the list is bracket ${plBrName(E.b)} because of: ${f.why.join('; ')}. Replace those cards with cards that fit bracket ${t} and the plan.`;
  return `\nBRACKET CHECK (by the app): the list fits bracket ${plBrName(E.b)}${t?` — keep it within bracket ${t}`:''}. Game Changers in it: ${E.gc.map(x=>x.name).join(', ')||'none'}.`}
setTimeout(()=>{try{plBrRefresh()}catch(e){}},12000);

/* =====================================================================
   8. SHOPPING LIST: wishlist + missing cards in one cart  (More → 🛒 Shopping list)
   ===================================================================== */
const plWants=()=>D.wants||(D.wants=[]);
function plMissAll(){const o={};D.decks.forEach(d=>(d.miss||[]).forEach(m=>{const k=norm(m.name),x=o[k]=o[k]||{name:m.name,qty:0,ord:0,decks:new Set(),usd:0};if(m.st==='ordered')x.ord+=m.qty;else x.qty+=m.qty;x.decks.add(d.name);if(!x.usd&&m.usd)x.usd=+m.usd||0}));
  Object.values(o).forEach(x=>{if(!x.usd){const c=findCard(x.name);if(c)x.usd=fxUnit(c).Normal||0}});return Object.values(o)}
function plWantBtn(c){if(!plOwn()||!c||!c.name||c.custom)return '';const w=plWants().find(x=>norm(x.name)===norm(c.name));
  return `<div class="row"><button data-n="${esc(c.name)}" onclick="plWantAdd(this.dataset.n)">${w?`☆ On your wishlist (${w.qty}) — add 1 more`:'☆ Add to my wishlist'}</button></div>`}
async function plWantAdd(name,quiet){if(!plOwn())return;const W=plWants(),w=W.find(x=>norm(x.name)===norm(name));
  if(!(await ask(`${w?'Add 1 more':'Add'} “${name}” to your wishlist?${w?`\n\nYou already want ${w.qty}.`:''}\n\nThe wishlist is in More → 🛒 Shopping list.`)))return;
  if(w)w.qty++;else W.push({name,qty:1,added:today()});save();toast('Added to your wishlist');plWantPrice(name);if($('#modal').classList.contains('open')&&findCard(name)&&!quiet)showCard(name,true);else render()}
async function plWantPrice(name){const w=plWants().find(x=>norm(x.name)===norm(name));if(!w)return;const j=await scry('/cards/named?exact='+encodeURIComponent(name)).catch(()=>null);
  if(j&&j.prices){w.usd=+(j.prices.usd||j.prices.usd_foil||0)||0;w.at=today();if(j.name)w.name=j.name;persist();if(V.sub==='shop')plShopDraw()}}
function plWantQ(k,n){const W=plWants();if(!W[k])return;const v=W[k].qty+n;if(v<1)return plWantDel(k);W[k].qty=v;save();plShopDraw()}
async function plWantDel(k){const W=plWants(),w=W[k];if(!w)return;if(!(await ask(`Remove “${w.name}” from your wishlist?`)))return;W.splice(k,1);save();plShopDraw()}
let PLSHOPX={};
function plShopView(){if(!plOwn())return '<p class="mut">Open your own collection to use the shopping list.</p>';
  setTimeout(()=>{plShopDraw();plWants().filter(w=>!w.at||(Date.now()-new Date(w.at))>7*864e5).slice(0,25).forEach(w=>plWantPrice(w.name))},0);
  return `<p class="mut">One cart for everything you still need: cards marked 🛒 missing in your decks and your own wishlist. Untick anything you don’t want to buy now, then send it all to TCGplayer in one go.</p>
  <div class="f"><label>Add a card to your wishlist</label><div class="row" style="margin:0"><input id="plwq" placeholder="Card name" style="flex:3" onkeydown="if(event.key==='Enter')plWantFind()"><button onclick="plWantFind()" style="flex:1">Find</button></div></div><div id="plwr"></div><div id="plshop"><p class="mut">Loading…</p></div>`}
async function plWantFind(){const q=($('#plwq')||{}).value||'',el=$('#plwr');if(q.trim().length<2||!el)return;el.innerHTML='<p class="mut">Searching…</p>';
  const j=await scry('/cards/autocomplete?q='+encodeURIComponent(q.trim())).catch(()=>null),L=(j&&j.data)||[];
  el.innerHTML=L.length?L.slice(0,10).map(n=>`<div class="pltr"><span>${esc(n)}${findCard(n)?` <span class="mut" style="font-size:12px">· you own ${findCard(n).qty}</span>`:''}</span><button data-n="${esc(n)}" onclick="plWantAdd(this.dataset.n);$('#plwr').innerHTML='';$('#plwq').value=''">＋ Wishlist</button></div>`).join(''):`<p class="mut">${navigator.onLine?'No cards match.':'You’re offline — searching needs the internet (or the offline card database).'}</p>`}
function plShopDraw(){const el=$('#plshop');if(!el)return;const M=plMissAll(),W=plWants(),x=PLSHOPX;
  const miss=M.filter(m=>m.qty>0),ord=M.filter(m=>m.ord>0),line=(k,on,name,qty,usd,sub,ctl)=>`<div class="pltr"><input type="checkbox" ${on?'checked':''} onchange="PLSHOPX['${k}']=!this.checked;plShopDraw()"><span>${qty}× ${cl(name)}${sub?`<br><span class="mut" style="font-size:11px">${sub}</span>`:''}</span><b style="font-size:13px">${usd?fxMoney(usd*qty):'<span class="mut">?</span>'}</b>${ctl||''}</div>`;
  const cart=[];miss.forEach(m=>{if(!x['m'+norm(m.name)])cart.push({name:m.name,qty:m.qty,usd:m.usd})});W.forEach(w=>{if(!x['w'+norm(w.name)]){const e=cart.find(c=>norm(c.name)===norm(w.name));if(e)e.qty+=w.qty;else cart.push({name:w.name,qty:w.qty,usd:w.usd||0})}});
  const tot=sum(cart,c=>(c.usd||0)*c.qty),unk=cart.filter(c=>!c.usd).length;
  el.innerHTML=`<div class="sec"><div class="kv"><span><b>In the cart</b></span><b>${sum(cart)} card${sum(cart)===1?'':'s'} · about ${fxMoney(tot)}${unk?` <span class="mut" style="font-weight:400">+ ${unk} without a price</span>`:''}</b></div>
  <div class="row"><button class="pri" ${cart.length?'':'disabled'} onclick="window.open(fxTcgMass(plShopCart()),'_blank')">🛒 Buy all on TCGplayer ↗</button><button ${cart.length?'':'disabled'} onclick="navigator.clipboard.writeText(plShopCart().map(c=>c.qty+' '+c.name).join('\\n')).then(()=>toast('List copied'))">📋 Copy list</button></div>
  <p class="mut" style="font-size:12px;margin:0">Prices are Scryfall’s market estimates (US $). TCGplayer opens with every card filled in; you choose sellers there. Nothing in the app changes — use “Card received” on the deck page when cards arrive.</p></div>
  <h4>🛒 Missing from your decks (${sum(miss)})</h4>${miss.length?miss.map(m=>line('m'+norm(m.name),!x['m'+norm(m.name)],m.name,m.qty,m.usd,'for '+[...m.decks].map(esc).join(', '))).join(''):'<p class="mut">No missing cards. 🎉</p>'}
  <h4>☆ My wishlist (${sum(W)})</h4>${W.length?W.map((w,k)=>line('w'+norm(w.name),!x['w'+norm(w.name)],w.name,w.qty,w.usd,findCard(w.name)?`you own ${findCard(w.name).qty}`:'',`<button onclick="plWantQ(${k},-1)">−</button><button onclick="plWantQ(${k},1)">＋</button>`)).join(''):'<p class="mut">Nothing yet. Add cards with the search above, or with “☆ Add to my wishlist” on any card page.</p>'}
  ${ord.length?`<h4>📦 Already ordered (${sum(ord,m=>m.ord)})</h4>${ord.map(m=>`<div class="pltr"><span>${m.ord}× ${cl(m.name)} <span class="mut" style="font-size:11px">for ${[...m.decks].map(esc).join(', ')}</span></span></div>`).join('')}`:''}`}
function plShopCart(){const M=plMissAll(),W=plWants(),x=PLSHOPX,cart=[];M.filter(m=>m.qty>0).forEach(m=>{if(!x['m'+norm(m.name)])cart.push({name:m.name,qty:m.qty})});W.forEach(w=>{if(!x['w'+norm(w.name)]){const e=cart.find(c=>norm(c.name)===norm(w.name));if(e)e.qty+=w.qty;else cart.push({name:w.name,qty:w.qty})}});return cart}

/* =====================================================================
   9. TRADE HELPER  (More → Other people → 🤝 Trade helper) — a planner only, changes nothing
   ===================================================================== */
let PLTR={fid:'',give:{},get:{},q1:'',q2:''};
function plSpareMine(){return D.cards.filter(c=>isReal(c)&&!c.custom&&!fxBasic(c)).map(c=>({c,n:freeCopies(c)})).filter(x=>x.n>0)}
function plSpareTheirs(r){const inD={};(r.data.decks||[]).forEach(d=>(d.cards||[]).forEach(e=>{inD[norm(e.name)]=(inD[norm(e.name)]||0)+(+e.qty||0)}));
  return (r.data.cards||[]).filter(c=>!c.custom&&!/^Basic/.test(c.type||'')&&c.type!=='Token').map(c=>({c,n:Math.max(0,(+c.qty||0)-(inD[norm(c.name)]||0))})).filter(x=>x.n>0)}
const plPx=c=>c&&c.price?fxUnit(c).Normal||0:0;
function plTradeView(){if(!plOwn())return '<p class="mut">Open your own collection to plan a trade.</p>';setTimeout(plTradeDraw,0);
  return `<p class="mut">Plan a trade with a friend from Other collections. The app suggests swaps from your wishlists and missing cards and keeps a running value for each side. It’s a planner: nothing in either collection changes.</p><div id="pltrade"><p class="mut">Loading…</p></div>`}
async function plTradeDraw(){await ocLoad();const el=$('#pltrade');if(!el)return;const F=(OC||[]).filter(r=>!r.sep);
  if(!F.length){el.innerHTML='<p class="mut">No friends yet. Ask a friend for their share file (More → My profile → Share my collection) and open it in More → Other collections.</p>';return}
  if(!F.some(r=>r.id===PLTR.fid))PLTR.fid=F[0].id;const r=F.find(x=>x.id===PLTR.fid),mine=plSpareMine(),theirs=plSpareTheirs(r);
  const myWant=new Set([...plWants().map(w=>norm(w.name)),...plMissAll().filter(m=>m.qty>0).map(m=>norm(m.name))]),theyWant=new Set([...(r.data.wants||[]).map(w=>norm(w.name)),...(r.data.decks||[]).flatMap(d=>(d.miss||[]).map(m=>norm(m.name)))]);
  const sugGet=theirs.filter(x=>myWant.has(norm(x.c.name))),sugGive=mine.filter(x=>theyWant.has(norm(x.c.name)));
  const q1=PLTR.q1.toLowerCase(),q2=PLTR.q2.toLowerCase(),fGive=q1?mine.filter(x=>x.c.name.toLowerCase().includes(q1)).slice(0,20):[],fGet=q2?theirs.filter(x=>x.c.name.toLowerCase().includes(q2)).slice(0,20):[];
  const gv=Object.entries(PLTR.give).map(([n,q])=>({n,q,v:plPx(findCard(n))*q})),tv=Object.entries(PLTR.get).map(([n,q])=>({n,q,v:plPx((r.data.cards||[]).find(c=>c.name===n))*q})),G=sum(gv,x=>x.v),T=sum(tv,x=>x.v);
  const row=(x,side,lim,tag)=>{const cur=PLTR[side][x.c.name]||0;return `<div class="pltr"><span>${esc(x.c.name)} <span class="mut" style="font-size:11px">${x.n} spare${tag?' · '+tag:''}${plPx(x.c)?' · '+fxMoney(plPx(x.c)):''}</span></span>${cur?`<button data-n="${esc(x.c.name)}" onclick="plTrQ('${side}',this.dataset.n,-1,${lim})">−</button><b>${cur}</b>`:''}<button data-n="${esc(x.c.name)}" onclick="plTrQ('${side}',this.dataset.n,1,${lim})" ${cur>=lim?'disabled':''}>＋</button></div>`};
  el.innerHTML=`<div class="f"><label>Trade with</label><select onchange="PLTR={fid:this.value,give:{},get:{},q1:'',q2:''};plTradeDraw()">${F.map(x=>`<option value="${esc(x.id)}" ${x.id===r.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
  <div class="sec"><div class="kv"><span><b>You give</b></span><b>${fxMoney(G)}</b></div>${gv.map(x=>`<div class="kv" style="padding-left:8px"><span style="font-weight:400">${x.q}× ${esc(x.n)}</span><b style="font-weight:400">${x.v?fxMoney(x.v):'?'}</b></div>`).join('')||'<span class="mut" style="font-size:13px">nothing yet</span>'}
  <div class="kv" style="margin-top:6px"><span><b>You get</b></span><b>${fxMoney(T)}</b></div>${tv.map(x=>`<div class="kv" style="padding-left:8px"><span style="font-weight:400">${x.q}× ${esc(x.n)}</span><b style="font-weight:400">${x.v?fxMoney(x.v):'?'}</b></div>`).join('')||'<span class="mut" style="font-size:13px">nothing yet</span>'}
  <div class="kv" style="border-top:1px solid var(--card2);margin-top:6px;padding-top:6px"><span><b>Difference</b></span><b class="${Math.abs(G-T)<1?'plok':''}">${Math.abs(G-T)<0.005?'even':G>T?`you give ${fxMoney(G-T)} more`:`you get ${fxMoney(T-G)} more`}</b></div>
  <div class="row"><button ${gv.length||tv.length?'':'disabled'} onclick="plTrCopy()">📋 Copy the trade</button><button ${gv.length||tv.length?'':'disabled'} onclick="PLTR.give={};PLTR.get={};plTradeDraw()">Clear</button></div></div>
  <h4>They have, you want (${sugGet.length})</h4>${sugGet.map(x=>row(x,'get',x.n,'on your list')).join('')||'<p class="mut" style="font-size:13px">None of their spare cards are on your wishlist or missing from your decks.</p>'}
  <h4>You have, they want (${sugGive.length})</h4>${sugGive.map(x=>row(x,'give',x.n,'they want it')).join('')||`<p class="mut" style="font-size:13px">${(r.data.wants||[]).length?'None of your spare cards are on their wishlist.':'Their share file has no wishlist. Once they update the app and send a new share file, their wishlist shows here.'}</p>`}
  <h4>Search your spare cards</h4><input id="pltq1" placeholder="Card name" value="${esc(PLTR.q1)}" oninput="PLTR.q1=this.value;plTrRe('pltq1')" style="width:100%">${fGive.map(x=>row(x,'give',x.n)).join('')}
  <h4>Search their spare cards</h4><input id="pltq2" placeholder="Card name" value="${esc(PLTR.q2)}" oninput="PLTR.q2=this.value;plTrRe('pltq2')" style="width:100%">${fGet.map(x=>row(x,'get',x.n)).join('')}
  <p class="mut" style="font-size:12px">“Spare” means copies that aren’t in one of that person’s decks. Values are Scryfall market prices for each person’s own printing when known.</p>`}
function plTrRe(id){const p=$('#'+id)?.selectionStart;plTradeDraw().then(()=>{const x=$('#'+id);if(x){x.focus();try{x.setSelectionRange(p,p)}catch(e){}}})}
function plTrQ(side,n,dl,lim){const o=PLTR[side],v=Math.max(0,Math.min(lim,(o[n]||0)+dl));if(v)o[n]=v;else delete o[n];plTradeDraw()}
function plTrCopy(){const r=(OC||[]).find(x=>x.id===PLTR.fid),g=Object.entries(PLTR.give),t=Object.entries(PLTR.get);
  navigator.clipboard.writeText(`Trade: ${plMe()} ⇄ ${r?r.name:''}\n\n${plMe()} gives:\n${g.map(([n,q])=>`${q} ${n}`).join('\n')||'—'}\n\n${r?r.name:'They'} give${r?'s':''}:\n${t.map(([n,q])=>`${q} ${n}`).join('\n')||'—'}`).then(()=>toast('Trade copied'))}

/* =====================================================================
   10. VALUE OVER TIME  (More → My profile) — a snapshot after each weekly price update
   ===================================================================== */
function plValSnap(){if(RO||!D||!D.uid||!D.cards.length)return;const H=D.valHist||(D.valHist=[]),last=H[H.length-1];if(last&&(Date.now()-new Date(last.d))<6*864e5)return;
  const priced=D.cards.filter(c=>c.price);if(!priced.length)return;const p={};priced.forEach(c=>{const u=fxUnit(c),f=(String(c.finish||'Normal').split(/,\s*/)[0].replace(/\s*\d+$/,'')||'Normal');const v=u[f]??u.Normal;if(v)p[c.name]=Math.round(v*100)/100});
  const r2=v=>Math.round(v*100)/100;H.push({d:today(),v:r2(sum(D.cards,fxVal)),a:r2(sum(D.cards,fxValAll)),n:sum(D.cards)});if(H.length>104)H.splice(0,H.length-104);
  if(D.valSnap)D.valPrev=D.valSnap;D.valSnap={d:today(),p};persist()}
function plValBox(){if(!plOwn())return '';const H=D.valHist||[];
  if(!H.length)return `<div class="sec"><h4>📈 Value over time</h4><p class="mut" style="margin:0">The first value is recorded after the next price update, then once a week. Come back next week to see the trend.</p></div>`;
  const pts=H.slice(-26),lo=Math.min(...pts.map(x=>x.v)),hi=Math.max(...pts.map(x=>x.v)),rg=Math.max(1,hi-lo),W=300,Hh=110,
    xy=pts.map((x,k)=>[pts.length>1?10+k*(W-20)/(pts.length-1):W/2,Hh-10-(x.v-lo)/rg*(Hh-30)]),last=pts[pts.length-1],prev=pts[pts.length-2],ch=prev?last.v-prev.v:0;
  let mv='';if(D.valPrev&&D.valSnap){const a=D.valPrev.p,b=D.valSnap.p,L=Object.keys(b).filter(n=>a[n]!=null&&findCard(n)).map(n=>({n,d:(b[n]-a[n])*findCard(n).qty,u:b[n]-a[n]})).filter(x=>Math.abs(x.u)>=0.01);
    const up=[...L].sort((x,y)=>y.d-x.d).filter(x=>x.d>0).slice(0,5),dn=[...L].sort((x,y)=>x.d-y.d).filter(x=>x.d<0).slice(0,5),f=x=>`<div class="kv"><span style="font-weight:400">${cl(x.n)}</span><b class="${x.d>0?'plok':'plbad'}">${x.d>0?'+':'−'}${fxMoney(Math.abs(x.d))}</b></div>`;
    mv=`<h4 style="margin:10px 0 2px">Biggest changes since ${esc(D.valPrev.d)}</h4>${up.length||dn.length?up.map(f).join('')+dn.map(f).join(''):'<p class="mut" style="margin:0">No price changes.</p>'}`}
  return `<div class="sec"><h4>📈 Value over time</h4><div class="kv"><span>${esc(last.d)}</span><b>${fxMoney(last.v)}${prev?` <span class="${ch>=0?'plok':'plbad'}" style="font-size:13px">${ch>=0?'+':'−'}${fxMoney(Math.abs(ch))}</span>`:''}</b></div>
  <svg class="plchart" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none"><polyline fill="none" stroke="var(--gold)" stroke-width="2.5" vector-effect="non-scaling-stroke" points="${xy.map(p=>p.join(',')).join(' ')}"/>${xy.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="var(--gold)"/>`).join('')}</svg>
  <p class="mut" style="font-size:12px;margin:4px 0">${pts.length>1?`${esc(pts[0].d)} → ${esc(last.d)} · low ${fxMoney(lo)} · high ${fxMoney(hi)}`:'One value so far. The line appears after next week’s price update.'} Counted the same way as your collection value (verified artwork only).</p>${mv}</div>`}

/* =====================================================================
   11. RULINGS ON THE CARD PAGE
   ===================================================================== */
function plRulingsBox(c){if(!c||!c.name||c.custom||!isReal(c))return '';return `<details class="g" ontoggle="if(this.open)plRulings(this,this.dataset.n,this.dataset.id)" data-n="${esc(c.name)}" data-id="${esc(c.scryId||'')}"><summary>📜 Official rulings</summary><div class="plrul mut">Loading…</div></details>`}
async function plRulings(el,name,id){const box=el.querySelector('.plrul');if(!box||box.dataset.done)return;let r=null;
  if(id)r=await scry('/cards/'+id+'/rulings').catch(()=>null);
  if(!r||!r.data){const j=await scry('/cards/named?exact='+encodeURIComponent(name)).catch(()=>null);if(j&&j.rulings_uri)r=await scry(j.rulings_uri).catch(()=>null);else if(j&&j.id)r=await scry('/cards/'+j.id+'/rulings').catch(()=>null)}
  if(!r||!r.data){box.textContent=navigator.onLine?'Couldn’t load the rulings right now. Close and open this again to retry.':'Rulings need the internet the first time. After that they’re saved on this device for a week.';return}
  box.dataset.done=1;box.classList.remove('mut');box.innerHTML=r.data.length?r.data.map(x=>`<p style="margin:6px 0"><span class="mut" style="font-size:11px">${esc(x.published_at||'')}${x.source==='wotc'?' · Wizards':''}</span><br>${symHtml(x.comment)}</p>`).join(''):'<p class="mut">This card has no official rulings.</p>'}

/* =====================================================================
   12. TOURNAMENT DECK REGISTRATION SHEET (PDF)
   ===================================================================== */
function plSheetOpen(i){const d=D.decks[i];openM(`<h3>🖨 Deck registration sheet</h3><p class="mut">Makes a printable PDF with your main deck and side deck, like the sheet you hand in at a tournament.</p><div class="f">
  <label>Player name</label><input id="psn" value="${esc(RO?'':plMe())}"><label>Event</label><input id="pse" placeholder="e.g. Friday Night Magic"><label>Date</label><input id="psd" type="date" value="${today()}">
  <label>Deck name</label><input id="psk" value="${esc(d.name)}"><label>Deck designer (optional)</label><input id="psg"></div><br><button class="pri big" onclick="plSheetMake(${i})">Make the PDF</button>`)}
const plLat=s=>String(s??'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/…/g,'...').normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^\x20-\x7e]/g,'');
function plPdf(pages){const objs=[],font=['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
  objs[1]='<< /Type /Catalog /Pages 2 0 R >>';objs[3]=font[0];objs[4]=font[1];const kids=[];
  pages.forEach((ops,k)=>{const pn=5+k*2,cn=pn+1,st=ops.join('\n');kids.push(pn+' 0 R');objs[pn]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cn} 0 R >>`;objs[cn]=`<< /Length ${st.length} >>\nstream\n${st}\nendstream`});
  objs[2]=`<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`;let out='%PDF-1.4\n';const off=[];
  for(let n=1;n<objs.length;n++){off[n]=out.length;out+=`${n} 0 obj\n${objs[n]}\nendobj\n`}const xr=out.length;
  out+=`xref\n0 ${objs.length}\n0000000000 65535 f \n`+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
  const b=new Uint8Array(out.length);for(let k=0;k<out.length;k++)b[k]=out.charCodeAt(k)&255;return new Blob([b],{type:'application/pdf'})}
function plSheetMake(i){const d=D.decks[i],v=id=>plLat(($('#'+id)||{}).value||''),pe=s=>plLat(s).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
  const T=(x,y,s,sz,b)=>`BT /${b?'F2':'F1'} ${sz} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${pe(s)}) Tj ET`,Ln=(x1,y1,x2,y2)=>`${x1} ${y1} m ${x2} ${y2} l S`;
  const E=d.cards.map(e=>({e,c:plCardOf(e.name),m:fxMainQ(e),s:e.side||0})),grp=[['Creatures',x=>/Creature/.test(x.c.type||'')&&!plIsLand(x.c)],['Other spells',x=>!/Creature/.test(x.c.type||'')&&!plIsLand(x.c)],['Lands',x=>plIsLand(x.c)]];
  const items=[];if(d.commander)items.push({h:'Commander'},{q:1,n:d.commander});
  grp.forEach(([g,f])=>{const L=E.filter(x=>x.m>0&&f(x)&&!(d.commander&&norm(x.e.name)===norm(d.commander))).sort((a,b)=>a.e.name.localeCompare(b.e.name));if(L.length)items.push({h:`${g} (${sum(L,x=>x.m)})`},...L.map(x=>({q:x.m,n:x.e.name})))});
  const side=E.filter(x=>x.s>0).sort((a,b)=>a.e.name.localeCompare(b.e.name));if(side.length)items.push({sp:1},{h:`Side deck (${sum(side,x=>x.s)})`},...side.map(x=>({q:x.s,n:x.e.name})));
  const head=(ops,pg)=>{ops.push('0.6 w');ops.push(T(40,752,'DECK REGISTRATION SHEET',16,1));ops.push(T(430,752,dfmt(d.format)?d.format:d.format||'',11,1));
    const F=[['Name',v('psn'),40,722,250],['Event',v('pse'),310,722,262],['Date',v('psd'),40,700,120],['Deck',v('psk'),180,700,210],['Designer',v('psg'),410,700,162]];
    F.forEach(([l,val,x,y,w])=>{ops.push(T(x,y,l+':',9,1));ops.push(T(x+(l.length*5.4+6),y,val,10));ops.push(Ln(x+(l.length*5.4+4),y-3,x+w,y-3))});
    ops.push(T(40,676,`Main deck: ${fxMainN(d.cards)} cards     Side deck: ${fxSideN(d.cards)} cards${pg?'     (page '+(pg+1)+')':''}`,10,1));ops.push(Ln(40,668,572,668))};
  const rowsPer=Math.floor((660-60)/12.5),cols=items.length>rowsPer*2?3:2,cw=(532-(cols-1)*14)/cols,pages=[];let ops=null,col=0,row=0;
  const next=()=>{if(!ops||col>=cols){ops=[];pages.push(ops);head(ops,pages.length-1);col=0}row=0};next();
  items.forEach(it=>{if(row>=rowsPer){col++;next()}if(it.sp){if(row)row++;return}if(it.h&&row>=rowsPer-1){col++;next()}const x=40+col*(cw+14),y=650-row*12.5;
    if(it.h)ops.push(T(x,y,it.h,9.5,1));else{ops.push(T(x,y,String(it.q),9.5));ops.push(T(x+18,y,it.n.length>(cw/4.6)?it.n.slice(0,Math.floor(cw/4.6)-1)+'.':it.n,9.5));ops.push('0.85 G');ops.push(Ln(x,y-3,x+cw,y-3));ops.push('0 G')}row++});
  pages.forEach(o=>o.push(T(40,40,'Made with MtG DeckMaster. Check your event\'s official sheet if it requires one.',8)));
  const blob=plPdf(pages),nm=`${fxPrefix()}deck-sheet_${fxSlug(d.name).replace(/-$/,'')||'deck'}.pdf`;closeM();plFile(blob,nm)}

/* =====================================================================
   HOOKS used by index.html / features.js
   ===================================================================== */
function plDeckBtns(i){const d=D.decks[i];if(!d)return '';return `<div class="row"><button onclick="plHandOpen(${i})">🃏 Sample hand</button>${RO?'':`<button onclick="plGameOpen(${i})">🎲 Play a game</button><button onclick="plRecordOpen(${i})">🏆 Record a game</button>`}<button onclick="plSheetOpen(${i})">🖨 Deck sheet</button></div>`}
function plDeckBoxes(i){try{return plGameBox(i)+plManaBox(i)+plBracketBox(i)+plTokBox(i)}catch(e){console.error(e);return ''}}
function plMoreBody(k){if(k==='shop')return plShopView();if(k==='games')return plGamesView();if(k==='trade')return plTradeView();return ''}
function plGamesView(){const cur=plGLoad();return `<p class="mut">Life totals for 2–6 players, poison, commander damage and any other counters, a turn counter and dice. When the game ends, the result goes into your game record (deck pages and More → Matchups).</p>
  <div class="row"><button class="pri big" onclick="plGameOpen()">${cur?`▶ Resume game (turn ${cur.turn}, ${cur.players.length} players)`:'🎲 Start a new game'}</button></div>${plRealMatchups().replace(/^<h3>🏆 Real games<\/h3><div class="row">.*?<\/div>/,'<h3>🏆 Your record</h3>')}`}
/* value snapshot after every price update, and once at start */
if(typeof fetchPrices==='function'){const _fp=fetchPrices;fetchPrices=async function(f){const r=await _fp(f);try{plValSnap()}catch(e){}return r}}
setTimeout(()=>{try{plValSnap()}catch(e){}},8000);
