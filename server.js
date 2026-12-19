const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { WebSocketServer, WebSocket } = require('ws');

const PORT = Number(process.env.PORT || 3000);
const PAGE = path.join(__dirname, 'Bite Point Multiplayer.html');
const clients = new Map();
const rooms = new Map();
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeId = n => Array.from({ length: n }, () => alphabet[Math.random() * alphabet.length | 0]).join('');

function send(ws, data) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); }
function publicPlayer(c) { return { id:c.id, name:c.name, room:c.room, rid:c.rid, z:c.z, x:c.x, p:c.p, lap:c.lap, laps:c.laps, car:c.car, res:c.res }; }
function snapshot() {
  const players = [...clients.values()].map(publicPlayer);
  for (const ws of clients.keys()) send(ws, { type:'snapshot', self:clients.get(ws).id, players });
}
function detach(c) {
  if (!c.room) return;
  const room = rooms.get(c.room);
  if (room) {
    room.members.delete(c.ws);
    if (room.host === c.ws) {
      room.host = room.members.values().next().value || null;
      if (room.host) send(room.host, { type:'host' });
    }
    if (!room.members.size) rooms.delete(c.room);
  }
  c.room=null; c.rid=null; c.z=0; c.x=0; c.p=0; c.res=null;
}
function fail(ws, message) { send(ws, { type:'error', message }); }
function handle(ws, raw) {
  const c=clients.get(ws); if(!c) return;
  let m; try { m=JSON.parse(raw); } catch { return; }
  if (!m || typeof m.type!=='string') return;
  if (m.type==='hello') { snapshot(); return; }
  if (m.type==='create') {
    detach(c);
    let code=String(m.code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
    if(code.length!==6||rooms.has(code)) code=makeId(6);
    const room={code,host:ws,members:new Set([ws]),rid:null,lv:null};rooms.set(code,room);
    c.room=code;c.name=cleanName(m.name);send(ws,{type:'joined',code,host:true});snapshot();return;
  }
  if (m.type==='join') {
    const code=String(m.code||'').toUpperCase();const room=rooms.get(code);
    if(!room||room.rid){fail(ws,'That room is unavailable or already racing.');return;}
    if(room.members.size>=8){fail(ws,'That room is full (8 player limit).');return;}
    detach(c);c.room=code;c.name=cleanName(m.name);room.members.add(ws);
    send(ws,{type:'joined',code,host:false});snapshot();return;
  }
  if (m.type==='leave') { detach(c);snapshot();return; }
  const room=c.room&&rooms.get(c.room);if(!room)return;
  if (m.type==='start') {
    if(room.host!==ws){fail(ws,'Only the room host can start the race.');return;}
    const lv=Number(m.lv),laps=Number(m.laps);if(!Number.isInteger(lv)||lv<0||lv>23){fail(ws,'Choose a valid track.');return;}
    if(![1,3,5,10].includes(laps)){fail(ws,'Choose 1, 3, 5, or 10 laps.');return;}
    room.rid=makeId(8);room.lv=lv;room.laps=laps;
    for(const member of room.members){const player=clients.get(member);if(player){player.rid=room.rid;player.res=null;player.p=0;player.z=0;player.x=0;player.lap=1;player.laps=laps;}send(member,{type:'start',code:room.code,rid:room.rid,lv,laps});}
    snapshot();return;
  }
  if (m.type==='state' && c.rid===room.rid) {
    c.z=finite(m.z,0,-100000,100000);c.x=finite(m.x,0,-20,20);c.p=finite(m.p,0,0,100);c.lap=finite(m.lap,1,1,100);c.laps=finite(m.laps,1,1,10);c.car=['stock','super','gt','formula','mercedes','bmw','tata'].includes(m.car)?m.car:'stock';c.res=m.res===null?null:finite(m.res,null,-1,100000);snapshot();
  }
}
function finite(v, fallback, min, max) { const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback; }
function cleanName(v) { return String(v||'Driver').replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,18)||'Driver'; }

const server=http.createServer((req,res)=>{
  if(req.url==='/'||req.url==='/index.html'){
    fs.createReadStream(PAGE).on('error',()=>{res.writeHead(500);res.end('Game file missing');}).pipe(res);
  } else {res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}
});
const wss=new WebSocketServer({noServer:true,maxPayload:4096});
server.on('upgrade',(req,socket,head)=>{
  if(req.url!=='/ws'){socket.destroy();return;}
  wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req));
});
wss.on('connection',ws=>{
  const c={ws,id:makeId(10),name:'Driver',room:null,rid:null,z:0,x:0,p:0,lap:1,laps:1,car:'stock',res:null};clients.set(ws,c);send(ws,{type:'hello',id:c.id});
  ws.on('message',raw=>handle(ws,raw));
  ws.on('close',()=>{detach(c);clients.delete(ws);snapshot();});
  ws.on('error',()=>{});
});
server.listen(PORT,'0.0.0.0',()=>console.log(`Bite Point server listening on ${PORT}`));
