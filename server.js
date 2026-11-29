'use strict';
// Stable supervisor: replace server worker on code changes, retain live state in memory.
const cluster=require('cluster');
if(cluster.isPrimary){
 const fs=require('fs'),path=require('path'),crypto=require('crypto'),file=__filename;
 let worker=null,snapshot=null,restarting=false,stopping=false;
 const hash=()=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');let revision=hash();
 function launch(){worker=cluster.fork();worker.on('message',msg=>{if(msg?.type==='world-snapshot'){snapshot=msg.data;if(restarting)worker.kill();}if(msg?.type==='world-ready'&&snapshot)worker.send({type:'restore-world',data:snapshot});});worker.on('exit',()=>{if(!stopping){restarting=false;launch();}});}
 launch();setInterval(()=>{try{const next=hash();if(next!==revision&&!restarting){revision=next;restarting=true;worker.send({type:'save-world'});setTimeout(()=>{if(restarting)worker.kill();},3000).unref();}}catch{}},500).unref();
 for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{stopping=true;worker?.kill();process.exit(0);});
}else{
// Offline page delivery, live updates, and ephemeral multiplayer presence.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
const root=__dirname,port=Number(process.env.PORT)||3000;const runningCodeHash=crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex');
// One-time removal of old game saves and the updater's old-page backup.
const migration=path.join(root,'server-base-version.json');
if(!fs.existsSync(migration)){
  for(const name of ['player-data.json','player-data.json.tmp','world-data.json','world-data.json.tmp','progress-reset-version.json','index.previous.html']){
    try{fs.unlinkSync(path.join(root,name));}catch(error){if(error.code!=='ENOENT')throw error;}
  }
  fs.writeFileSync(migration,JSON.stringify({version:1}));
}
let html='',version='',stamp=0,updateAt=0;
function load(){
  const file=path.join(root,'index.html'),raw=fs.readFileSync(file,'utf8');
  const next=crypto.createHash('sha256').update(raw).digest('hex');
  if(version&&version!==next){updateAt=Date.now();resetWorld();}
  html=raw;version=next;stamp=fs.statSync(file).mtimeMs;
}
load();
// Fast page delivery for already-installed Windows launchers (which check every 8s).
const https=require('https');let remoteRevision='',fastBusy=false;
function remoteText(url,maxBytes=6000000){return new Promise((resolve,reject)=>{const request=https.get(url,{headers:{'User-Agent':'SandboxUpdater/4','Cache-Control':'no-cache','Accept':'*/*'}},res=>{if(res.statusCode!==200){res.resume();return reject(new Error('HTTP '+res.statusCode));}let size=0,chunks=[];res.on('data',chunk=>{size+=chunk.length;if(size>maxBytes)res.destroy(new Error('Update too large'));else chunks.push(chunk);});res.on('end',()=>resolve(Buffer.concat(chunks).toString('utf8')));res.on('error',reject);});request.setTimeout(6500,()=>request.destroy(new Error('Update timeout')));request.on('error',reject);});}
async function fastUpdate(){if(fastBusy)return;fastBusy=true;try{const refs=await remoteText('https://github.com/gymsas50-lgtm/coin-clicker.git/info/refs?service=git-upload-pack',1000000),match=refs.match(/([0-9a-f]{40}) refs\/heads\/main/);if(!match||match[1]===remoteRevision)return;const rev=match[1],page=await remoteText('https://raw.githubusercontent.com/gymsas50-lgtm/coin-clicker/'+rev+'/index.html'),code=await remoteText('https://raw.githubusercontent.com/gymsas50-lgtm/coin-clicker/'+rev+'/server.js');if(!page.includes('<meta name="app-id" content="arena-coin-clicker">')||!page.includes('</html>'))return;const codePath=path.join(root,'server.js'),codeChanged=fs.readFileSync(codePath,'utf8')!==code;if(codeChanged){const tempCode=path.join(root,'server.update-check.cjs');fs.writeFileSync(tempCode,code);const check=require('child_process').spawnSync(process.execPath,['--check',tempCode],{timeout:5000});fs.unlinkSync(tempCode);if(check.status!==0)throw Error('Invalid server update');fs.writeFileSync(codePath+'.updating',code);fs.renameSync(codePath+'.updating',codePath);}const hash=crypto.createHash('sha256').update(page).digest('hex');if(hash!==version){const temp=path.join(root,'index.fast.download.html');fs.writeFileSync(temp,page,'utf8');fs.renameSync(temp,path.join(root,'index.html'));load();console.log('Page updated: '+rev.slice(0,7));}remoteRevision=rev;}catch{}finally{fastBusy=false;}}
if(process.env.DISABLE_FAST_UPDATES!=='1'){const fastTimer=setInterval(fastUpdate,1100);fastTimer.unref();}
const watcher=setInterval(()=>{try{if(fs.statSync(path.join(root,'index.html')).mtimeMs!==stamp)load();}catch(error){console.error('Page update:',error.message);}},500);watcher.unref();
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));}
// Session tokens are private; public snapshots never include them. No account persistence.
const sessions=new Map(),joinLimits=new Map(),MAX_PLAYERS=32,SESSION_TTL=20000;

function prunePlayers(){const now=Date.now();for(const [id,p] of sessions)if(now-p.seen>SESSION_TTL)sessions.delete(id);for(const [ip,rate] of joinLimits)if(now-rate.start>60000)joinLimits.delete(ip);}
const npcs=new Map();let zombieSerial=0;
function spawnZombie(now=Date.now()){const index=zombieSerial++,angle=index*2.399;const bot={id:'npc-zombie-'+(index+1),npc:true,nickname:'Zombie',seen:now,hp:100,state:{x:Math.sin(angle)*10,y:0,z:-8+Math.cos(angle)*3,yaw:0,limbs:[0,0,0,0],punchAge:1,punchArm:1,punchId:0}};npcs.set(bot.id,bot);return bot;}
function maintainZombies(now){for(const[id,bot]of npcs)if(bot.deadAt&&now>=bot.deadAt+80000)npcs.delete(id);const alive=[...npcs.values()].filter(p=>!p.deadAt).length;const pending=[...npcs.values()].some(p=>p.deadAt&&now-p.deadAt<5000);if(!pending)for(let i=alive;i<10;i++)spawnZombie(now);}
for(let i=0;i<10;i++)spawnZombie();function entities(){return [...sessions.values(),...npcs.values()];}
function resetWorld(){sessions.clear();npcs.clear();zombieSerial=0;for(let i=0;i<10;i++)spawnZombie();console.log('New version: world reset.');}
function saveWorld(){if(process.send)process.send({type:'world-snapshot',data:{pageVersion:version,codeVersion:runningCodeHash,sessions:[...sessions],npcs:[...npcs],zombieSerial}});}
process.on('message',msg=>{if(msg?.type==='save-world')saveWorld();if(msg?.type==='restore-world'&&msg.data&&msg.data.pageVersion===version&&msg.data.codeVersion===runningCodeHash){sessions.clear();npcs.clear();for(const[k,v]of msg.data.sessions||[])sessions.set(k,v);for(const[k,v]of msg.data.npcs||[])npcs.set(k,v);zombieSerial=msg.data.zombieSerial||npcs.size;}});
if(process.send)process.send({type:'world-ready'});setInterval(saveWorld,1000).unref();
const cleanupTimer=setInterval(prunePlayers,5000);cleanupTimer.unref();
function reflectArena(value){const edge=89.28,span=edge*2,u=((value+edge)%(span*2)+span*2)%(span*2);return u<=span?u-edge:span*2-u-edge;}
function knockbackPosition(hit,now){const t=Math.max(0,Math.min((now-hit.start)/1000,(hit.until-hit.start)/1000)),flight=(hit.vy+Math.sqrt(hit.vy*hit.vy+56*hit.y))/28,air=Math.min(t,flight),drag=hit.aerial?.25:2,travel=(1-Math.exp(-drag*air))/drag+(t>flight?Math.exp(-drag*flight)*(1-Math.exp(-4*(t-flight)))/4:0);let y=hit.y+hit.vy*t-14*t*t;if(t>flight){const age=t-flight,bounce=Math.sqrt(hit.vy*hit.vy+56*hit.y)*.18;y=bounce*age-14*age*age;}return{x:reflectArena(hit.x+hit.vx*travel),y:Math.max(0,y),z:reflectArena(hit.z+hit.vz*travel)};}
function fallDamage(player,speed,now,hit=null){if((player.hp??100)<=0||speed<=10)return 0;const damage=Math.min(100,Math.floor((speed-10)*2));if(damage<=0)return 0;player.hp=Math.max(0,(player.hp??100)-damage);if(player.hp===0){const killer=hit?.attackerId&&sessions.get(hit.attackerId);if(killer&&killer!==player){const key=player.npc?'zombieKills':'playerKills';killer[key]=(killer[key]||0)+1;}if(!hit){hit=player.state.ragdoll={id:crypto.randomUUID(),start:now,until:now+3000,recoverUntil:now+3320,x:player.state.x,y:0,z:player.state.z,vx:0,vy:0,vz:0,yaw:player.state.yaw,groundImpactHandled:true};}player.attackSequence=-1;player.windupAt=0;player.recoveryPending=true;if(player.npc){player.deadAt=now;hit.dead=true;}else{hit.until=Math.max(hit.until,now+3000);hit.recoverUntil=hit.until+320;player.reviveAt=hit.recoverUntil;}}return damage;}
function refreshCombat(player,now){if(player.hp===undefined)player.hp=100;if(player.reviveAt&&now>=player.reviveAt){player.hp=100;player.power=0;player.powerHits=0;player.reviveAt=0;}const hit=player.state.ragdoll;if(hit){const flight=(hit.vy+Math.sqrt(hit.vy*hit.vy+56*hit.y))/28;if(!hit.groundImpactHandled&&now>=hit.start+flight*1000){hit.groundImpactHandled=true;const vertical=Math.sqrt(hit.vy*hit.vy+56*hit.y),horizontal=Math.hypot(hit.vx,hit.vz)*Math.exp(-(hit.aerial?.25:2)*flight);fallDamage(player,Math.hypot(vertical,horizontal),now,hit);}Object.assign(player.state,knockbackPosition(hit,now));player.state.yaw=hit.yaw;player.state.punchAge=1;}}
function registerPunch(player,now){const state=player.state;if(state.punchId<=(player.lastPunchId||0))return;player.lastPunchId=state.punchId;if(player.hp===0||(state.ragdoll&&now<(state.ragdoll.recoverUntil||state.ragdoll.until+320))||state.punchAge>.4||now-(player.lastAttack||0)<410)return;player.lastAttack=now;player.attackSequence=state.punchId;const seq=state.punchId,aerial=!player.npc&&state.y>.08;
 setTimeout(()=>{if((player.npc?npcs:sessions).get(player.id)!==player||player.attackSequence!==seq)return;const at=Date.now();refreshCombat(player,at);if(player.state.ragdoll&&at<(player.state.ragdoll.recoverUntil||player.state.ragdoll.until+320))return;const a=player.state,fx=-Math.sin(a.yaw),fz=-Math.cos(a.yaw);let target=null,best=aerial?3.2:1.95;
 for(const other of entities()){if(other===player||other.deadAt||(player.npc&&other.npc)||at-other.seen>2000)continue;refreshCombat(other,at);const b=other.state;if(other.hp===0)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<best&&d>.001&&Math.abs(b.y-a.y)<(aerial?4.5:1.25)&&(dx*fx+dz*fz)/d>.35){best=d;target=other;}}
 if(target){const charge=aerial&&!player.npc?(player.power||0):0,boost=1+charge*.25,wave=aerial&&(player.powerHits||0)>=21;if(aerial&&!player.npc){player.power=0;player.powerHits=0;}const baseDamage=(player.npc?crypto.randomInt(3,7):target.npc?crypto.randomInt(5,11):0)*(aerial?2:1),damage=aerial&&baseDamage>0?Math.round(baseDamage+(100-baseDamage)*Math.min(8,charge)/8):baseDamage;const center={x:target.state.x,y:target.state.y,z:target.state.z},victims=[target];if(wave)for(const other of entities()){if(other===player||other===target||other.deadAt||other.hp===0||at-other.seen>2000)continue;refreshCombat(other,at);const b=other.state;if(Math.hypot(b.x-center.x,b.y-center.y,b.z-center.z)<=6)victims.push(other);}const primaryId=target.id;for(const target of victims){const primary=target.id===primaryId;target.hp=Math.max(0,(target.hp??100)-damage);const b=target.state,dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||1;b.ragdoll={id:crypto.randomUUID(),start:at,until:at+1600,recoverUntil:at+1920,x:b.x,y:b.y,z:b.z,vx:dx/d*(aerial?34*boost:9),vy:aerial?12.5*Math.sqrt(boost):5.4,vz:dz/d*(aerial?34*boost:9),aerial,charge,attackerId:player.id,waveRadius:primary&&wave?6:0,kick:aerial&&a.punchArm===2,blood:target.npc,damage,yaw:b.yaw};if(aerial){const flight=(b.ragdoll.vy+Math.sqrt(b.ragdoll.vy*b.ragdoll.vy+56*b.ragdoll.y))/28;b.ragdoll.until=at+Math.max(1600,Math.ceil((flight+.65)*1000));b.ragdoll.recoverUntil=b.ragdoll.until+320;}if(!aerial&&!player.npc){player.powerHits=Math.min(40,(player.powerHits||0)+1);player.power=Math.floor(player.powerHits/5);}if(target.hp===0){if(!player.npc){const key=target.npc?'zombieKills':'playerKills';player[key]=(player[key]||0)+1;}if(target.npc){target.deadAt=at;b.ragdoll.dead=true;b.ragdoll.severAll=charge>=8;b.ragdoll.severPart=['Left Arm','Right Arm','Left Leg','Right Leg','Head'][crypto.randomInt(5)];}else{b.ragdoll.until=at+3000;b.ragdoll.recoverUntil=at+3320;target.reviveAt=at+3320;}}target.recoveryPending=true;target.windupAt=0;target.attackSequence=-1;b.punchAge=1;} }
 },Math.max(0,(.18-state.punchAge)*1000)).unref();}
function roster(){const now=Date.now();return entities().map(p=>{refreshCombat(p,now);return{id:p.id,nickname:p.nickname,npc:!!p.npc,deadAt:p.deadAt||0,updatedAt:p.seen,...p.state,hp:p.hp??100,maxHp:100,power:p.power||0,powerHits:p.powerHits||0,playerKills:p.playerKills||0,zombieKills:p.zombieKills||0};});}
function separateZombies(now){const bots=[...npcs.values()].filter(p=>!p.deadAt&&!(p.state.ragdoll&&now<(p.state.ragdoll.recoverUntil||p.state.ragdoll.until+320)));for(let pass=0;pass<6;pass++)for(let i=0;i<bots.length;i++){const a=bots[i].state;for(const other of [...bots.slice(i+1),...sessions.values()]){const b=other.state;if(Math.abs(a.y-b.y)>1.4||other.hp===0)continue;let dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz);if(d>=.82)continue;if(d<.00001){dx=1;dz=0;d=.00001;}const push=(.82-d)*(other.npc?.5:1);a.x+=dx/(d<.0001?1:d)*push;a.z+=dz/(d<.0001?1:d)*push;if(other.npc){b.x-=dx/(d<.0001?1:d)*push;b.z-=dz/(d<.0001?1:d)*push;}}a.x=Math.max(-89.28,Math.min(89.28,a.x));a.z=Math.max(-89.28,Math.min(89.28,a.z));}}
// NPC decisions and movement run once on the server, shared by every client.
let npcTickAt=Date.now();const npcTimer=setInterval(()=>{const now=Date.now(),dt=Math.min(.1,(now-npcTickAt)/1000);npcTickAt=now;maintainZombies(now);for(const bot of npcs.values()){bot.seen=now;const s=bot.state;if(bot.deadAt){refreshCombat(bot,now);continue;}if(s.ragdoll){refreshCombat(bot,now);if(now<(s.ragdoll.recoverUntil||s.ragdoll.until+320))continue;delete s.ragdoll;bot.recoveryPending=false;bot.nextAttack=now+500;s.limbs=[0,0,0,0];}s.punchAge=bot.punchStart?Math.min(1,(now-bot.punchStart)/1000):1;let target=null,best=22;for(const p of sessions.values()){if(now-p.seen>2000||p.state.ragdoll&&now<(p.state.ragdoll.recoverUntil||p.state.ragdoll.until+320))continue;const d=Math.hypot(p.state.x-s.x,p.state.z-s.z);if(d<best&&Math.abs(p.state.y-s.y)<1.25){target=p;best=d;}}s.limbs=[0,0,0,0];if(bot.windupAt){if(now>=bot.windupAt+320){bot.windupAt=0;bot.punchStart=now;s.punchAge=0;s.punchId++;s.punchArm=1-s.punchArm;bot.nextAttack=now+1000;bot.freezeUntil=now+440;registerPunch(bot,now);}continue;}if(now<(bot.freezeUntil||0))continue;if(!target){let nearest=null,distance=Infinity;for(const p of sessions.values()){if(now-p.seen>2000||p.hp===0)continue;const d=Math.hypot(p.state.x-s.x,p.state.z-s.z);if(d<distance){distance=d;nearest=p;}}if(!bot.wanderUntil||now>=bot.wanderUntil){const seed=Number(bot.id.split('-').at(-1))||1;bot.wanderUntil=now+2500+(seed%4)*450;const toward=nearest?Math.atan2(nearest.state.x-s.x,nearest.state.z-s.z):seed*2.399;bot.wanderAngle=toward+Math.sin(now*.0007+seed)*.9;}const vx=Math.sin(bot.wanderAngle),vz=Math.cos(bot.wanderAngle);s.x=Math.max(-86,Math.min(86,s.x+vx*.8*dt));s.z=Math.max(-86,Math.min(86,s.z+vz*.8*dt));const desired=Math.atan2(-vx,-vz);s.yaw+=Math.atan2(Math.sin(desired-s.yaw),Math.cos(desired-s.yaw))*(1-Math.exp(-3*dt));const swing=Math.sin(now*.005)*.28;s.limbs=[swing,-swing,-swing,swing];continue;}const dx=target.state.x-s.x,dz=target.state.z-s.z;s.yaw=Math.atan2(-dx,-dz);if(best<=1.45){if(now>=(bot.nextAttack||0))bot.windupAt=now;}else{const step=Math.min(best-1.35,2.3*dt);s.x+=dx/best*step;s.z+=dz/best*step;const swing=Math.sin(now*.009)*.55;s.limbs=[swing,-swing,-swing,swing];}}separateZombies(now);},50);npcTimer.unref();
function readBody(req){return new Promise((resolve,reject)=>{let size=0,body='',failed=false;req.on('data',chunk=>{size+=chunk.length;if(size>8192){failed=true;return;}body+=chunk;});req.on('end',()=>{if(failed)return reject(new Error('Request too large'));try{resolve(JSON.parse(body));}catch{reject(new Error('Invalid JSON'));}});req.on('error',reject);});}
async function multiplayer(req,res,pathname){
 if(req.method!=='POST')return json(res,405,{error:'POST required'});
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return json(res,415,{error:'JSON required'});
 let data;try{data=await readBody(req);}catch(error){return json(res,400,{error:error.message});}
 if(!data||typeof data!=='object')return json(res,400,{error:'Invalid request'});
 prunePlayers();const now=Date.now();
 if(pathname==='/api/multiplayer/join'){
  const ip=req.socket.remoteAddress,limit=joinLimits.get(ip)||{start:now,count:0};joinLimits.set(ip,limit);if(++limit.count>20)return json(res,429,{error:'Too many join attempts. Try again in a minute.'});
  const nickname=typeof data.nickname==='string'?data.nickname.trim().normalize('NFC'):'';
  if(!/^[\p{L}\p{N}_-]{3,20}$/u.test(nickname))return json(res,400,{error:'Use 3–20 letters, numbers, _ or -.'});
  if([...sessions.values()].some(p=>p.nickname.toLowerCase()===nickname.toLowerCase()))return json(res,409,{error:'Nickname is already in use.'});
  if(sessions.size>=MAX_PLAYERS)return json(res,503,{error:'Server is full (32 players).'});
  const id=crypto.randomUUID(),token=crypto.randomBytes(32).toString('hex'),angle=sessions.size*2.399,radius=sessions.size?2.5:0;
  const player={id,token,nickname,seen:now,lastSync:0,state:{x:Math.sin(angle)*radius,y:0,z:Math.cos(angle)*radius,yaw:0,limbs:[0,0,0,0],punchAge:1,punchArm:1,punchId:0}};sessions.set(id,player);return json(res,200,{id,token,state:player.state,players:roster(),combatVersion:2});
 }
 const player=sessions.get(data.id);if(!player||typeof data.token!=='string'||!/^[a-f0-9]{64}$/.test(data.token)||!crypto.timingSafeEqual(Buffer.from(player.token),Buffer.from(data.token)))return json(res,401,{error:'Session expired. Please join again.'});
 if(pathname==='/api/multiplayer/leave'){sessions.delete(player.id);return json(res,200,{ok:true});}
 const directPunch=pathname==='/api/multiplayer/punch';if(!directPunch&&pathname!=='/api/multiplayer/sync')return json(res,404,{error:'Not found'});
 if(!directPunch&&now-player.lastSync<45)return json(res,429,{error:'Too many updates'});
 const state=data.state;if(!state||!['x','y','z','yaw'].every(k=>Number.isFinite(state[k]))||!Array.isArray(state.limbs)||state.limbs.length!==4||!state.limbs.every(Number.isFinite))return json(res,400,{error:'Invalid player state'});
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 if(directPunch&&now-(player.lastPunchRequest||0)<200)return json(res,429,{error:'Punch cooldown'});if(directPunch)player.lastPunchRequest=now;
 const hit=player.state.ragdoll;if(hit&&(now<(hit.recoverUntil||hit.until+320)||player.recoveryPending)){refreshCombat(player,now);if(now>=(hit.recoverUntil||hit.until+320))player.recoveryPending=false;player.seen=now;player.lastSync=now;return json(res,200,{players:roster(),serverTime:now,combatVersion:2});}
 const motionDt=Math.max(.02,Math.min(.5,(now-(player.motionAt||now-60))/1000)),incomingY=clamp(state.y,0,5),previousY=player.state.y,landingSpeed=incomingY<=.001&&previousY>.001?Math.max(0,-(player.fallVelocity||0)):0;if(incomingY>.001)player.fallVelocity=(incomingY-previousY)/motionDt;else player.fallVelocity=0;player.motionAt=now;
 player.state={x:clamp(state.x,-89.28,89.28),y:clamp(state.y,0,5),z:clamp(state.z,-89.28,89.28),yaw:Math.atan2(Math.sin(state.yaw),Math.cos(state.yaw)),limbs:state.limbs.map(n=>clamp(n,-1.5,1.5)),punchAge:Number.isFinite(state.punchAge)?clamp(state.punchAge,0,1):1,punchArm:state.punchArm===2&&state.y>.08?2:state.punchArm===0?0:1,punchId:Number.isSafeInteger(state.punchId)?Math.max(player.lastPunchId||0,clamp(state.punchId,0,1e9)):(player.lastPunchId||0)};player.seen=now;if(!directPunch)player.lastSync=now;if(landingSpeed>10)fallDamage(player,landingSpeed,now);registerPunch(player,now);
 return json(res,200,{players:roster(),serverTime:now,combatVersion:2});
}
const server=http.createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');
  let url;try{url=new URL(req.url,'http://local');}catch{return json(res,400,{error:'Bad URL'});}
  if(url.pathname.startsWith('/api/multiplayer/')){multiplayer(req,res,url.pathname).catch(error=>{console.error('Multiplayer:',error.message);if(!res.headersSent)json(res,500,{error:'Server error'});});return;}
  if(req.method!=='GET'&&req.method!=='HEAD')return json(res,404,{error:'Not found'});
  if(url.pathname==='/'||url.pathname==='/index.html'){
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(req.method==='HEAD'?'':html.replaceAll('__GAME_VERSION__',version));
  }
  if(url.pathname==='/health')return json(res,200,{ok:true,mode:'multiplayer',supervised:true,combatVersion:2,players:sessions.size});
  if(url.pathname==='/api/status')return json(res,200,{ok:true,mode:'multiplayer',supervised:true,combatVersion:2,players:sessions.size,serverTime:Date.now()});
  if(url.pathname==='/version'){res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8'});return res.end(version);}
  if(url.pathname==='/update-status')return json(res,200,{version,updateAt,serverTime:Date.now()});
  return json(res,404,{error:'Not found'});
});
server.listen(port,'0.0.0.0',()=>{
  console.log('Server: http://localhost:'+port);
  for(const list of Object.values(os.networkInterfaces()))for(const address of list||[])if(address.family==='IPv4'&&!address.internal)console.log('LAN: http://'+address.address+':'+port);
});
server.on('error',error=>{console.error('Server error:',error.message);process.exitCode=1;});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));

}
