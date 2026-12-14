/* Reads a Wizards of the Coast “Commander Brackets … Update” article (HTML) into the app's bracket rules
   (same shape as brackets.json / PLBR0 in play.js). Used by scripts/brackets-update.js (daily GitHub job).
   parse(html, old, {date, url, scryNames}) → {data} or {error}. Never guesses: anything it can't read
   makes it return an error, and the old rules stay in place. */
const NUM={zero:0,no:0,none:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15};
const num=w=>{w=String(w||'').toLowerCase();return /^\d+$/.test(w)?+w:(w in NUM?NUM[w]:null)};
const MONTHS=['january','february','march','april','may','june','july','august','september','october','november','december'];
const ent=s=>String(s).replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&#x27;|&rsquo;|&lsquo;|&apos;/g,"'").replace(/&quot;|&ldquo;|&rdquo;/g,'"').replace(/&ndash;/g,'–').replace(/&mdash;/g,'—').replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi,(m,n)=>String.fromCharCode(parseInt(n,16)));
const text=h=>ent(String(h).replace(/<(script|style)[\s\S]*?<\/\1>/gi,' ').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|li|div|h\d|tr)>/gi,'\n').replace(/<[^>]+>/g,' ')).replace(/[ \t ]+/g,' ').replace(/\s*\n\s*/g,'\n').trim();
const norm=s=>String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const isoOf=s=>{const m=String(s).match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),?\s+(\d{4})/i);if(!m)return '';const mo=MONTHS.indexOf(m[1].toLowerCase())+1;return `${m[3]}-${String(mo).padStart(2,'0')}-${String(+m[2]).padStart(2,'0')}`};
const COLORS=/^(white|blue|black|red|green|multicolou?r(ed)?|colou?rless)\b/i;

function headings(html){html=String(html).replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi,' ');const out=[],re=/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/gi;let m;while((m=re.exec(html)))out.push({lv:+m[1],t:text(m[2]).replace(/\n/g,' ').trim(),start:m.index,end:re.lastIndex});
  out.forEach((h,i)=>{const nx=out.slice(i+1).find(x=>x.lv<=Math.max(h.lv,3));h.body=html.slice(h.end,nx?nx.start:Math.min(html.length,h.end+20000))});return out}

function bracketLimits(body,n){const t=text(body),lo=t.toLowerCase(),r={turns:0,gc:-1,fast:-1,combo:1,xt:1,mld:1};
  let m=lo.match(/(\w+)\s+turns?\s+of\s+setup|around\s+(\w+)\s+turns?|about\s+(\w+)\s+turns?/);if(m)r.turns=num(m[1]||m[2]||m[3])||0;
  if(/no restrictions/.test(lo))return {...r,open:true};
  if(/\bno game changers\b/.test(lo))r.gc=0;else if((m=lo.match(/up to (\w+) game changers/)))r.gc=num(m[1]);
  if(/\bno fast[- ]mana\b/.test(lo))r.fast=0;else if((m=lo.match(/(?:up to )?(\w+) of (?:them|which|those) (?:can|may) be fast[- ]mana/)))r.fast=num(m[1]);
  if(r.gc===0)r.fast=0;
  if(/\bno (?:\w+ )?two-card combos?\b|\bno 2-card combos?\b/.test(lo))r.combo=0;
  if(/no (?:intent(?:ion)? to take )?(?:multiple|chained|repeated) extra turns|no (?:chaining|chained) extra turns|not? (?:take|taking) (?:multiple|more than one) (?:extra|additional) turns?/.test(lo))r.xt=0;
  if(/\bno mass land (?:denial|destruction)\b/.test(lo))r.mld=0;
  if(r.gc==null||r.fast==null)return null;return r}

function parse(html,old,o){o=o||{};old=old||{};const H=headings(html),err=e=>({error:e});
  /* brackets: h3 “Bracket N: Name” */
  const bh=H.filter(h=>/^bracket\s*\d\s*[:\-–—]\s*\S/i.test(h.t));const brackets=[];
  for(const h of bh){const m=h.t.match(/^bracket\s*(\d)\s*[:\-–—]\s*(.+)$/i),n=+m[1];if(brackets.some(b=>b.n===n))continue;const L=bracketLimits(h.body,n);if(!L)return err(`couldn't read the limits of bracket ${n}`);
    const was=(old.brackets||[]).find(b=>b.n===n),name=m[2].trim().replace(/\s*\(.*\)$/,'');
    brackets.push({n,name,turns:L.turns,gc:L.gc,fast:L.fast,combo:L.combo,xt:L.xt,mld:L.mld,about:was&&norm(was.name)===norm(name)?was.about:''})}
  brackets.sort((a,b)=>a.n-b.n);while(brackets.length&&brackets[brackets.length-1].n!==brackets.length)brackets.pop();
  if(brackets.length<3||brackets[0].n!==1)return err(`found ${brackets.length} bracket headings`);
  const inf=x=>x<0?1e9:x;for(let i=1;i<brackets.length;i++)if(inf(brackets[i].gc)<inf(brackets[i-1].gc))return err('Game Changer limits go down from one bracket to the next');
  if(brackets[0].gc!==0)return err('bracket 1 seems to allow Game Changers');
  /* Game Changers: category headings (h3) with one card per line; colour headings give the full list */
  const known=new Map();(o.scryNames||[]).forEach(n=>known.set(norm(n),n));Object.values(old.gc||{}).flat().forEach(n=>{if(!known.has(norm(n)))known.set(norm(n),n)});
  const names=body=>text(body).split('\n').map(s=>s.trim()).filter(s=>s&&s.length<60&&!/^(\d+|game changers?)$/i.test(s));
  const oldCats=old.cats||{},keyOf=label=>{const l=norm(label);for(const [k,v] of Object.entries(oldCats))if(norm(v)===l)return k;if(/fast mana/.test(l))return 'fast';if(/tutor/.test(l))return 'tut';if(/disrupt/.test(l))return 'dis';if(/resource|advantage/.test(l))return 'res';if(/combo/.test(l))return 'combo';return l.replace(/[^a-z]+/g,'').slice(0,12)};
  const colH=H.filter(h=>h.lv>=3&&COLORS.test(h.t)),lastCol=colH.length?colH[colH.length-1].start:-1;
  const catH=H.filter(h=>h.lv>=3&&h.start>lastCol&&(/disruption|tutor|resource|fast mana|combo/i.test(h.t))&&!/^bracket/i.test(h.t)&&h.t.length<40);
  const gc={},cats={},seen=new Set();
  for(const h of catH){const k=keyOf(h.t);if(gc[k])continue;cats[k]=h.t.replace(/\b(\w)(\w*)/g,(m,a,b,i)=>i?m.toLowerCase():a.toUpperCase()+b.toLowerCase());
    gc[k]=names(h.body).map(s=>known.get(norm(s))||s).filter(s=>{const k2=norm(s);if(seen.has(k2))return false;seen.add(k2);return true})}
  const colNames=new Set(colH.flatMap(h=>names(h.body)).map(norm));
  const total=Object.values(gc).flat().length;
  if(!gc.fast||!gc.fast.length)return err('no “Permanent Fast Mana” list found');
  if(total<30)return err(`only ${total} Game Changers found in the category lists`);
  if(colNames.size&&Math.abs(colNames.size-total)>2)return err(`colour lists have ${colNames.size} cards but category lists ${total}`);
  if(o.scryNames&&o.scryNames.length>20){const miss=Object.values(gc).flat().filter(n=>!known.has(norm(n)));if(miss.length>3)return err('names not known as Game Changers: '+miss.slice(0,5).join(', '))}
  /* dates */
  const date=o.date||isoOf((H.find(h=>h.lv===1)||{}).t||'');if(!date)return err('no date');
  const fu=H.find(h=>/future|next update|schedule/i.test(h.t)),fuTxt=fu?text(fu.body):'';let next='';
  (fuTxt.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}/gi)||[]).map(isoOf).sort().forEach(d=>{if(!next&&d>date)next=d});
  const art=text(H.filter(h=>h.lv<=3&&!/footer|find a store|social|company|brands/i.test(h.t)).map(h=>h.body).join('\n')).slice(0,60000);
  const banlist=/\bun-?banned\b|\bbanned\b|\bunbanning\b/i.test(art)?date:(old.banlist||'');
  /* what changed, in plain words */
  const oldN=new Set(Object.values(old.gc||{}).flat().map(norm)),newN=new Set(Object.values(gc).flat().map(norm)),added=Object.values(gc).flat().filter(n=>!oldN.has(norm(n))),removed=Object.values(old.gc||{}).flat().filter(n=>!newN.has(norm(n)));
  const renamed=brackets.filter(b=>{const w=(old.brackets||[]).find(x=>x.n===b.n);return w&&norm(w.name)!==norm(b.name)}).map(b=>`${b.n} ${b.name}`);
  const lim=brackets.filter(b=>{const w=(old.brackets||[]).find(x=>x.n===b.n);return w&&['gc','fast','combo','xt','mld','turns'].some(k=>w[k]!==b[k])}).map(b=>b.n);
  const D=new Date(date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const parts=[];if(renamed.length)parts.push('brackets renamed ('+renamed.join(', ')+')');if(lim.length)parts.push('new limits for bracket'+(lim.length>1?'s ':' ')+lim.join(', '));if(added.length)parts.push('new Game Changers: '+added.join(', '));if(removed.length)parts.push('no longer Game Changers: '+removed.join(', '));
  const data={v:1,updated:date,banlist,next:next||'',src:o.url||old.src||'',brackets,cats:{...cats},gc,notes:old.notes||[],changes:`${D}: ${parts.length?parts.join('; '):'no changes to the limits or the Game Changers list'}. Read automatically from the Wizards article.`,auto:true};
  if(Array.isArray(old.combos))data.combos=old.combos;
  return {data,added,removed}}
if(typeof module!=='undefined')module.exports={parse,text,isoOf};
