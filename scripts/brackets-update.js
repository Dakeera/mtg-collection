/* Daily GitHub job (.github/workflows/brackets.yml): looks for a new Wizards of the Coast
   “Commander Brackets … Update – <date>” article and, when there is one, reads it into brackets.json
   (the rules file every copy of the app downloads). Nothing is written when no new article exists
   or when the article can't be read safely — then the job fails so GitHub sends an e-mail, and the
   app keeps the rules it has. Run by hand: node scripts/brackets-update.js [--full] [--file page.html --date 2026-12-14] */
const fs=require('fs'),path=require('path'),{parse}=require('./brackets-read.js');
const FILE=path.join(__dirname,'..','brackets.json'),MONTHS=['january','february','march','april','may','june','july','august','september','october','november','december'];
const arg=k=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:null},full=process.argv.includes('--full')||process.env.FULL==='1';
const iso=d=>d.toISOString().slice(0,10),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const UA={'User-Agent':'MtG-DeckMaster-bracket-check (github.com/Dakeera/mtg-collection)','Accept':'text/html,application/json'};
async function get(u){try{const r=await fetch(u,{headers:UA,redirect:'follow'});return {ok:r.ok,status:r.status,url:r.url,text:r.ok?await r.text():''}}catch(e){return {ok:false,status:0,err:String(e)}}}
async function scryNames(){const out=[];let u='https://api.scryfall.com/cards/search?q=is%3Agamechanger&unique=cards&order=name';
  while(u){const r=await fetch(u,{headers:{'User-Agent':UA['User-Agent'],Accept:'application/json'}}).catch(()=>null);if(!r||!r.ok)return [];const j=await r.json();(j.data||[]).forEach(c=>out.push(c.name));u=j.has_more?j.next_page:null;await sleep(150)}return out}
const slugs=d=>{const t=new Date(d+'T12:00:00Z'),m=MONTHS[t.getUTCMonth()],s=`${m}-${t.getUTCDate()}-${t.getUTCFullYear()}`;
  return ['commander-brackets-beta-update-','commander-brackets-update-','commander-bracket-update-','commander-brackets-beta-update-and-game-changers-'].map(p=>`https://magic.wizards.com/en/news/announcements/${p}${s}`)};
(async()=>{const old=JSON.parse(fs.readFileSync(FILE,'utf8')),today=iso(new Date());let html='',url='',date='';
  if(arg('--file')){html=fs.readFileSync(arg('--file'),'utf8');date=arg('--date')||'';url=arg('--url')||''}
  else{/* dates to try: the last 21 days (whole time since the last update with --full) plus the planned date */
    const from=new Date(Math.max(Date.parse(old.updated+'T12:00:00Z')+864e5,full?0:Date.now()-21*864e5)),days=[];
    for(let t=new Date(today+'T12:00:00Z');t>=from;t=new Date(t-864e5))days.push(iso(t));if(old.next&&old.next<=today&&old.next>old.updated&&!days.includes(old.next))days.push(old.next);
    console.log(`Rules file: Wizards update of ${old.updated}. Looking for a newer article on ${days.length} dates…`);
    outer:for(const d of days)for(const u of slugs(d)){const r=await get(u);await sleep(250);if(r.ok&&/commander bracket/i.test(r.text)){html=r.text;url=r.url||u;date=d;break outer}}
    if(!html){console.log('No newer Wizards bracket article found. Nothing to do.');if(old.next&&today>old.next)console.log(`Note: Wizards planned an update for ${old.next}; it hasn't been found yet.`);return}}
  console.log(`Found: ${url} (${date})`);
  const names=await scryNames();console.log(`Scryfall lists ${names.length} Game Changers.`);
  const R=parse(html,old,{date,url,scryNames:names});
  if(R.error){console.error(`::error::Found the Wizards article ${url} but couldn't read it safely: ${R.error}. brackets.json was NOT changed — update it by hand (see CLAUDE.md, “Commander brackets”).`);process.exit(1)}
  if(R.data.updated<=old.updated&&!arg('--file')){console.log('Article is not newer than the rules file.');return}
  fs.writeFileSync(FILE,JSON.stringify(R.data,null,1)+'\n');
  console.log(`brackets.json updated to the Wizards update of ${R.data.updated}: ${R.data.brackets.map(b=>b.n+' '+b.name).join(', ')}; ${Object.values(R.data.gc).flat().length} Game Changers.`);
  console.log(R.data.changes)})();
