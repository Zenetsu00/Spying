const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const HTML = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>🕵️ Шпион</title>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=IBM+Plex+Mono:wght@300;400;500&family=IBM+Plex+Sans:wght@300;400;500&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #0a0a0a; --surface: #111; --border: #222;
    --accent: #c8ff00; --accent2: #ff3b3b;
    --text: #e8e8e0; --muted: #555;
  }
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: var(--bg); color: var(--text);
    font-family: 'IBM Plex Sans', sans-serif;
    min-height: 100vh; display: flex; flex-direction: column; align-items: center;
  }
  body::before {
    content: ''; position: fixed; inset: 0;
    background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px);
    pointer-events: none; z-index: 1000;
  }
  header {
    width: 100%; padding: 20px 32px;
    border-bottom: 1px solid var(--border);
  }
  .logo {
    font-family: 'Bebas Neue', sans-serif; font-size: 1.8rem;
    letter-spacing: 0.1em; color: var(--accent);
  }
  .logo span { color: var(--text); }
  main { width: 100%; max-width: 540px; padding: 32px 16px; flex: 1; }
  .screen { display: none; }
  .screen.active { display: block; }
  .card {
    background: var(--surface); border: 1px solid var(--border);
    padding: 28px; margin-bottom: 14px;
  }
  .card-title {
    font-family: 'Bebas Neue', sans-serif; font-size: 1.1rem;
    letter-spacing: 0.15em; color: var(--muted); margin-bottom: 18px;
  }
  .field { margin-bottom: 14px; }
  .field label {
    display: block; font-family: 'IBM Plex Mono', monospace;
    font-size: 0.68rem; letter-spacing: 0.1em; color: var(--muted);
    margin-bottom: 5px; text-transform: uppercase;
  }
  input[type="text"] {
    width: 100%; background: var(--bg); border: 1px solid var(--border);
    color: var(--text); font-family: 'IBM Plex Mono', monospace;
    font-size: 0.95rem; padding: 10px 12px; outline: none;
    transition: border-color 0.15s;
  }
  input:focus { border-color: var(--accent); }
  .btn {
    display: flex; align-items: center; justify-content: center;
    width: 100%; padding: 12px 20px;
    font-family: 'IBM Plex Mono', monospace; font-size: 0.82rem;
    font-weight: 500; letter-spacing: 0.08em; border: none;
    cursor: pointer; transition: all 0.15s; text-transform: uppercase;
    margin-top: 8px;
  }
  .btn-primary { background: var(--accent); color: #000; }
  .btn-primary:hover { background: #d9ff1a; }
  .btn-danger { background: var(--accent2); color: #fff; }
  .btn-danger:hover { background: #ff5555; }
  .btn-ghost { background: transparent; color: var(--muted); border: 1px solid var(--border); }
  .btn-ghost:hover { border-color: var(--accent); color: var(--accent); }
  .btn-sm { width: auto; padding: 6px 14px; font-size: 0.72rem; margin-top: 0; }
  .divider {
    display: flex; align-items: center; gap: 10px; margin: 18px 0;
    color: var(--muted); font-family: 'IBM Plex Mono', monospace; font-size: 0.68rem;
  }
  .divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
  .room-code {
    font-family: 'Bebas Neue', sans-serif; font-size: 3.2rem;
    letter-spacing: 0.3em; color: var(--accent);
    text-align: center; padding: 16px 0; cursor: pointer;
  }
  .code-hint {
    text-align: center; font-family: 'IBM Plex Mono', monospace;
    font-size: 0.68rem; color: var(--muted); margin-top: -10px; margin-bottom: 14px;
  }
  .tabs { display: flex; border-bottom: 1px solid var(--border); margin-bottom: 18px; }
  .tab {
    flex: 1; padding: 10px; text-align: center;
    font-family: 'IBM Plex Mono', monospace; font-size: 0.72rem;
    cursor: pointer; color: var(--muted); border-bottom: 2px solid transparent; transition: all 0.15s;
  }
  .tab.active { color: var(--accent); border-bottom-color: var(--accent); }
  .players-list { list-style: none; }
  .players-list li {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 0; border-bottom: 1px solid var(--border);
    font-family: 'IBM Plex Mono', monospace; font-size: 0.82rem;
  }
  .players-list li:last-child { border-bottom: none; }
  .pdot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); flex-shrink: 0; }
  .host-badge {
    margin-left: auto; font-size: 0.62rem; color: var(--accent);
    border: 1px solid var(--accent); padding: 1px 5px;
  }
  .setting-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 11px 0; border-bottom: 1px solid var(--border);
  }
  .setting-row:last-child { border-bottom: none; }
  .setting-label { font-family: 'IBM Plex Mono', monospace; font-size: 0.78rem; color: var(--muted); }
  .setting-controls { display: flex; align-items: center; gap: 10px; }
  .setting-value {
    font-family: 'Bebas Neue', sans-serif; font-size: 1.4rem;
    color: var(--accent); min-width: 28px; text-align: center;
  }
  .step-btn {
    width: 28px; height: 28px; background: var(--bg); border: 1px solid var(--border);
    color: var(--text); font-size: 1rem; cursor: pointer;
    display: flex; align-items: center; justify-content: center; transition: border-color 0.15s;
  }
  .step-btn:hover { border-color: var(--accent); color: var(--accent); }
  .locs-grid { display: flex; flex-wrap: wrap; gap: 5px; margin: 10px 0; }
  .loc-tag {
    display: flex; align-items: center; gap: 5px;
    background: var(--bg); border: 1px solid var(--border);
    padding: 3px 9px; font-family: 'IBM Plex Mono', monospace; font-size: 0.72rem;
  }
  .loc-rm { cursor: pointer; color: var(--accent2); font-size: 0.9rem; line-height: 1; }
  .loc-add { display: flex; gap: 7px; margin-top: 8px; }
  .loc-add input { flex: 1; }
  .role-reveal { text-align: center; padding: 36px 16px; }
  .role-icon { font-size: 3.5rem; margin-bottom: 14px; }
  .role-label {
    font-family: 'Bebas Neue', sans-serif; font-size: 0.95rem;
    letter-spacing: 0.2em; color: var(--muted); margin-bottom: 6px;
  }
  .role-title { font-family: 'Bebas Neue', sans-serif; font-size: 2.8rem; letter-spacing: 0.1em; margin-bottom: 20px; }
  .role-title.spy { color: var(--accent2); }
  .role-title.civ { color: var(--accent); }
  .loc-box { background: var(--bg); border: 1px solid var(--border); padding: 18px; margin: 16px 0; }
  .loc-label { font-family: 'IBM Plex Mono', monospace; font-size: 0.68rem; color: var(--muted); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 6px; }
  .loc-name { font-family: 'Bebas Neue', sans-serif; font-size: 1.9rem; letter-spacing: 0.05em; }
  .spy-locs-grid { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
  .spy-loc { background: var(--bg); border: 1px solid var(--border); padding: 3px 9px; font-family: 'IBM Plex Mono', monospace; font-size: 0.7rem; color: var(--muted); }
  .timer-display { text-align: center; margin: 14px 0; }
  .timer-val {
    font-family: 'Bebas Neue', sans-serif; font-size: 4.5rem;
    letter-spacing: 0.1em; color: var(--accent); line-height: 1; transition: color 0.3s;
  }
  .timer-val.urgent { color: var(--accent2); animation: pulse 1s infinite; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
  .vote-players { display: flex; flex-wrap: wrap; gap: 7px; margin: 10px 0; }
  .vp-btn {
    padding: 6px 13px; background: var(--bg); border: 1px solid var(--border);
    color: var(--text); font-family: 'IBM Plex Mono', monospace; font-size: 0.78rem;
    cursor: pointer; transition: all 0.15s;
  }
  .vp-btn:hover { border-color: var(--accent2); color: var(--accent2); }
  .vp-btn.selected { background: var(--accent2); color: #fff; border-color: var(--accent2); }
  .vote-box {
    background: var(--bg); border: 1px solid var(--accent2);
    padding: 18px; margin: 14px 0; animation: si 0.3s ease;
  }
  @keyframes si { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
  .vote-title { font-family: 'Bebas Neue', sans-serif; font-size: 1.2rem; color: var(--accent2); letter-spacing: 0.1em; margin-bottom: 10px; }
  .vote-target { font-family: 'IBM Plex Mono', monospace; font-size: 0.82rem; margin-bottom: 12px; }
  .vote-btns { display: flex; gap: 7px; }
  .vote-btns .btn { flex: 1; }
  .end-reveal { text-align: center; padding: 28px 0; }
  .end-icon { font-size: 2.8rem; margin-bottom: 14px; }
  .end-title { font-family: 'Bebas Neue', sans-serif; font-size: 2.2rem; letter-spacing: 0.1em; color: var(--accent); margin-bottom: 6px; }
  .spy-reveal { font-family: 'IBM Plex Mono', monospace; font-size: 0.8rem; color: var(--muted); margin-bottom: 3px; }
  .spy-name { font-family: 'Bebas Neue', sans-serif; font-size: 1.4rem; color: var(--accent2); letter-spacing: 0.05em; }
  .notif {
    position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
    background: var(--surface); border: 1px solid var(--accent);
    padding: 10px 22px; font-family: 'IBM Plex Mono', monospace; font-size: 0.78rem;
    z-index: 9999; animation: fadeIn 0.2s ease; max-width: 90vw; text-align: center;
  }
  @keyframes fadeIn { from{opacity:0;transform:translateX(-50%) translateY(8px)} }
  .hidden { display: none !important; }
</style>
</head>
<body>
<header><div class="logo">🕵️ <span>Шпион</span></div></header>
<main>

<!-- HOME -->
<div class="screen active" id="screen-home">
  <div class="card">
    <div class="card-title">Начать игру</div>
    <div class="field">
      <label>Ваше имя</label>
      <input type="text" id="home-name" placeholder="Введите имя" maxlength="18">
    </div>
    <button class="btn btn-primary" onclick="createRoom()">Создать комнату</button>
    <div class="divider">или</div>
    <div class="field">
      <label>Код комнаты</label>
      <input type="text" id="home-code" placeholder="XXXXX" maxlength="5" style="text-transform:uppercase">
    </div>
    <button class="btn btn-ghost" onclick="joinRoom()">Войти в комнату</button>
  </div>
</div>

<!-- LOBBY -->
<div class="screen" id="screen-lobby">
  <div class="card">
    <div class="card-title">Код комнаты</div>
    <div class="room-code" id="lobby-code" onclick="copyCode()"></div>
    <div class="code-hint">нажмите чтобы скопировать</div>
    <div class="tabs">
      <div class="tab active" onclick="switchTab('players')">Игроки</div>
      <div class="tab" onclick="switchTab('settings')">Настройки</div>
      <div class="tab" onclick="switchTab('locations')">Места</div>
    </div>
    <div id="tab-players">
      <ul class="players-list" id="lobby-players"></ul>
    </div>
    <div id="tab-settings" class="hidden">
      <div class="setting-row">
        <div class="setting-label">Макс. игроков</div>
        <div class="setting-controls">
          <button class="step-btn" onclick="adj('maxPlayers',-1)">−</button>
          <div class="setting-value" id="set-maxPlayers">8</div>
          <button class="step-btn" onclick="adj('maxPlayers',1)">+</button>
        </div>
      </div>
      <div class="setting-row">
        <div class="setting-label">Шпионов</div>
        <div class="setting-controls">
          <button class="step-btn" onclick="adj('spyCount',-1)">−</button>
          <div class="setting-value" id="set-spyCount">1</div>
          <button class="step-btn" onclick="adj('spyCount',1)">+</button>
        </div>
      </div>
      <div class="setting-row">
        <div class="setting-label">Время (мин)</div>
        <div class="setting-controls">
          <button class="step-btn" onclick="adj('duration',-1)">−</button>
          <div class="setting-value" id="set-duration">8</div>
          <button class="step-btn" onclick="adj('duration',1)">+</button>
        </div>
      </div>
    </div>
    <div id="tab-locations" class="hidden">
      <div class="locs-grid" id="locs-grid"></div>
      <div class="loc-add" id="loc-add-row">
        <input type="text" id="loc-input" placeholder="Добавить место..." maxlength="30">
        <button class="btn btn-ghost btn-sm" onclick="addLoc()">+ Добавить</button>
      </div>
    </div>
    <div style="margin-top:18px">
      <button class="btn btn-primary" id="start-btn" onclick="startGame()">Начать игру</button>
      <button class="btn btn-ghost" onclick="goHome()">Выйти</button>
    </div>
  </div>
</div>

<!-- GAME -->
<div class="screen" id="screen-game">
  <div class="card">
    <div class="role-reveal">
      <div class="role-icon" id="role-icon"></div>
      <div class="role-label">Ваша роль</div>
      <div class="role-title" id="role-title"></div>
      <div class="loc-box" id="location-box">
        <div class="loc-label">📍 Место встречи</div>
        <div class="loc-name" id="location-name"></div>
      </div>
      <div class="loc-box hidden" id="spy-locs-box">
        <div class="loc-label">🗺 Возможные места</div>
        <div class="spy-locs-grid" id="spy-locs-list"></div>
      </div>
    </div>
  </div>
  <div class="card">
    <div class="timer-display">
      <div class="role-label">Оставшееся время</div>
      <div class="timer-val" id="timer-val">00:00</div>
    </div>
  </div>
  <div class="card">
    <div class="card-title">Голосование</div>
    <div class="vote-players" id="vote-players"></div>
    <button class="btn btn-danger" id="vote-btn" onclick="callVote()" disabled>Обвинить выбранного</button>
  </div>
  <div class="vote-box hidden" id="vote-box">
    <div class="vote-title">⚠ Голосование</div>
    <div class="vote-target" id="vote-target"></div>
    <div id="vote-progress" style="font-family:'IBM Plex Mono',monospace;font-size:0.72rem;color:var(--muted);margin-bottom:10px;"></div>
    <div class="vote-btns" id="vote-btns">
      <button class="btn btn-danger btn-sm" onclick="castVote('guilty')">Виновен</button>
      <button class="btn btn-ghost btn-sm" onclick="castVote('innocent')">Невиновен</button>
    </div>
  </div>
  <div class="card hidden" id="host-ctrl">
    <button class="btn btn-danger" onclick="endGame()">Завершить игру</button>
  </div>
</div>

<!-- END -->
<div class="screen" id="screen-end">
  <div class="card">
    <div class="end-reveal">
      <div class="end-icon">🔍</div>
      <div class="end-title">Игра окончена</div>
      <div class="spy-reveal">Шпион(ы):</div>
      <div class="spy-name" id="end-spies"></div>
      <div style="margin-top:10px">
        <div class="loc-label">Место было:</div>
        <div class="loc-name" id="end-location" style="margin-top:5px"></div>
      </div>
    </div>
    <button class="btn btn-primary hidden" id="restart-btn" onclick="restartGame()">Новая игра</button>
    <button class="btn btn-ghost" onclick="goHome()">На главную</button>
  </div>
</div>

</main>
<script src="/socket.io/socket.io.js"></script>
<script>
const socket = io();
let myRoom=null, myName='', isHost=false, myRole=null;
let selTarget=null, hasVoted=false;
let curSettings={maxPlayers:8,spyCount:1,duration:8};
let curLocs=[], curPlayers=[];

function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById('screen-'+id).classList.add('active');}

function switchTab(t){
  ['players','settings','locations'].forEach((n,i)=>{
    document.querySelectorAll('.tab')[i].classList.toggle('active',n===t);
    document.getElementById('tab-'+n).classList.toggle('hidden',n!==t);
  });
}

function createRoom(){
  const n=document.getElementById('home-name').value.trim();
  if(!n)return notify('Введите имя');
  myName=n; socket.emit('createRoom',{playerName:n});
}
function joinRoom(){
  const n=document.getElementById('home-name').value.trim();
  const c=document.getElementById('home-code').value.trim().toUpperCase();
  if(!n)return notify('Введите имя');
  if(!c)return notify('Введите код');
  myName=n; socket.emit('joinRoom',{code:c,playerName:n});
}
function goHome(){myRoom=null;isHost=false;myRole=null;hasVoted=false;selTarget=null;show('home');}
function copyCode(){navigator.clipboard.writeText(myRoom).then(()=>notify('Скопировано: '+myRoom));}

function renderLobby(room){
  myRoom=room.code; isHost=room.host===socket.id;
  curSettings=room.settings; curLocs=room.locations; curPlayers=room.players;
  document.getElementById('lobby-code').textContent=room.code;
  document.getElementById('lobby-players').innerHTML=room.players.map(p=>\`
    <li><div class="pdot"></div>\${esc(p.name)}\${p.id===room.host?'<span class="host-badge">HOST</span>':''}</li>
  \`).join('');
  updSettings();
  renderLocs();
  document.getElementById('start-btn').style.display=isHost?'':'none';
  document.getElementById('loc-add-row').classList.toggle('hidden',!isHost);
  show('lobby');
}
function updSettings(){
  document.getElementById('set-maxPlayers').textContent=curSettings.maxPlayers;
  document.getElementById('set-spyCount').textContent=curSettings.spyCount;
  document.getElementById('set-duration').textContent=curSettings.duration;
}
function adj(k,d){
  if(!isHost)return;
  const lim={maxPlayers:[3,15],spyCount:[1,5],duration:[1,30]};
  curSettings[k]=Math.max(lim[k][0],Math.min(lim[k][1],curSettings[k]+d));
  updSettings(); socket.emit('updateSettings',{settings:curSettings});
}
function renderLocs(){
  document.getElementById('locs-grid').innerHTML=curLocs.map((l,i)=>\`
    <div class="loc-tag">\${esc(l)}\${isHost?'<span class="loc-rm" onclick="rmLoc('+i+')">×</span>':''}</div>
  \`).join('');
}
function addLoc(){
  const inp=document.getElementById('loc-input');
  const v=inp.value.trim(); if(!v)return;
  if(curLocs.includes(v))return notify('Уже есть');
  curLocs.push(v); inp.value=''; renderLocs();
  socket.emit('updateLocations',{locations:curLocs});
}
function rmLoc(i){
  if(curLocs.length<=1)return notify('Нужно хотя бы одно место');
  curLocs.splice(i,1); renderLocs();
  socket.emit('updateLocations',{locations:curLocs});
}
document.getElementById('loc-input').addEventListener('keydown',e=>{if(e.key==='Enter')addLoc();});
function startGame(){socket.emit('startGame');}

function renderGame(data){
  myRole=data.role; const spy=data.role==='spy';
  document.getElementById('role-icon').textContent=spy?'🕵️':'🧑‍💼';
  document.getElementById('role-title').textContent=spy?'ШПИОН':'МИРНЫЙ';
  document.getElementById('role-title').className='role-title '+(spy?'spy':'civ');
  document.getElementById('location-box').classList.toggle('hidden',spy);
  document.getElementById('spy-locs-box').classList.toggle('hidden',!spy);
  if(!spy){document.getElementById('location-name').textContent=data.location;}
  else{document.getElementById('spy-locs-list').innerHTML=(data.locations||[]).map(l=>\`<div class="spy-loc">\${esc(l)}</div>\`).join('');}
  document.getElementById('vote-players').innerHTML=data.players.filter(n=>n!==myName).map(n=>\`<button class="vp-btn" onclick="selVote('\${esc(n)}',this)">\${esc(n)}</button>\`).join('');
  document.getElementById('host-ctrl').classList.toggle('hidden',!isHost);
  document.getElementById('vote-box').classList.add('hidden');
  hasVoted=false; selTarget=null;
  renderTimer(data.duration*60); show('game');
}
function renderTimer(s){
  const el=document.getElementById('timer-val');
  el.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  el.classList.toggle('urgent',s<=60);
}
function selVote(n,btn){
  selTarget=n;
  document.querySelectorAll('.vp-btn').forEach(b=>b.classList.remove('selected'));
  btn.classList.add('selected');
  document.getElementById('vote-btn').disabled=false;
}
function callVote(){if(!selTarget)return notify('Выберите игрока');socket.emit('callVote',{targetName:selTarget});}
function castVote(v){
  if(hasVoted)return; hasVoted=true;
  document.getElementById('vote-btns').innerHTML='<span style="font-family:IBM Plex Mono,monospace;font-size:0.78rem;color:var(--muted)">Ваш голос учтён</span>';
  socket.emit('castVote',{targetName:document.getElementById('vote-target').dataset.t,vote:v});
}
function endGame(){socket.emit('endGame');}
function restartGame(){socket.emit('restartGame');}

socket.on('roomCreated',({room})=>renderLobby(room));
socket.on('roomJoined',({room})=>renderLobby(room));
socket.on('playerJoined',({room})=>{curPlayers=room.players;renderLobby(room);notify(room.players[room.players.length-1].name+' присоединился');});
socket.on('playerLeft',({playerName,room})=>{curPlayers=room.players;renderLobby(room);notify(playerName+' вышел');});
socket.on('youAreHost',()=>{isHost=true;notify('Вы теперь хост');renderLobby({code:myRoom,players:curPlayers,settings:curSettings,locations:curLocs,host:socket.id,state:'lobby'});});
socket.on('settingsUpdated',({settings})=>{curSettings=settings;updSettings();});
socket.on('locationsUpdated',({locations})=>{curLocs=locations;renderLocs();});
socket.on('gameStarted',(data)=>renderGame(data));
socket.on('timerTick',({timeLeft})=>renderTimer(timeLeft));
socket.on('voteStarted',({callerName,targetName})=>{
  const vt=document.getElementById('vote-target');
  vt.textContent=callerName+' обвиняет: '+targetName; vt.dataset.t=targetName;
  document.getElementById('vote-progress').textContent='';
  hasVoted=false;
  document.getElementById('vote-btns').innerHTML='<button class="btn btn-danger btn-sm" onclick="castVote(\'guilty\')">Виновен</button><button class="btn btn-ghost btn-sm" onclick="castVote(\'innocent\')">Невиновен</button>';
  document.getElementById('vote-box').classList.remove('hidden');
  notify('⚠ Голосование началось!');
});
socket.on('voteProgress',({voted,total})=>{document.getElementById('vote-progress').textContent='Проголосовали: '+voted+' / '+total;});
socket.on('voteResult',({targetName,guilty,innocent})=>{document.getElementById('vote-box').classList.add('hidden');notify('Итог: '+targetName+' — виновен '+guilty+', невиновен '+innocent);});
socket.on('timeUp',({location,spies})=>{
  document.getElementById('end-location').textContent=location;
  document.getElementById('end-spies').textContent=spies.join(', ')||'(нет)';
  document.getElementById('restart-btn').classList.toggle('hidden',!isHost);
  show('end');
});
socket.on('gameRestarted',({room})=>{renderLobby(room);notify('Игра сброшена!');});
socket.on('error',(msg)=>notify('❌ '+msg));

function notify(msg){
  const old=document.querySelector('.notif'); if(old)old.remove();
  const el=document.createElement('div'); el.className='notif'; el.textContent=msg;
  document.body.appendChild(el); setTimeout(()=>el.remove(),3000);
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

document.getElementById('home-name').addEventListener('keydown',e=>{if(e.key==='Enter')createRoom();});
document.getElementById('home-code').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase();});
document.getElementById('home-code').addEventListener('keydown',e=>{if(e.key==='Enter')joinRoom();});
</script>
</body>
</html>`;

app.get('/', (req, res) => res.send(HTML));

const rooms = {};

const LOCATIONS = [
  'Аэропорт','Пляж','Подводная лодка','Банк','Казино',
  'Цирк','Посольство','Больница','Военная база','Музей',
  'Ночной клуб','Полицейский участок','Ресторан','Школа',
  'Космическая станция','Корабль','Поезд','Супермаркет',
  'Университет','Кинотеатр','Замок','Тюрьма','Яхта','Отель','Театр'
];

function roomCode(){return Math.random().toString(36).substring(2,7).toUpperCase();}
function shuffle(a){const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r;}
function clean(room){return{code:room.code,players:room.players,settings:room.settings,locations:room.locations,state:room.state,host:room.host};}

io.on('connection',(socket)=>{
  socket.on('createRoom',({playerName})=>{
    const code=roomCode();
    rooms[code]={code,host:socket.id,players:[{id:socket.id,name:playerName}],settings:{maxPlayers:8,spyCount:1,duration:8},locations:[...LOCATIONS],state:'lobby',timer:null,votes:{}};
    socket.join(code); socket.roomCode=code; socket.playerName=playerName;
    socket.emit('roomCreated',{code,room:clean(rooms[code])});
  });

  socket.on('joinRoom',({code,playerName})=>{
    const room=rooms[code];
    if(!room)return socket.emit('error','Комната не найдена');
    if(room.state!=='lobby')return socket.emit('error','Игра уже началась');
    if(room.players.length>=room.settings.maxPlayers)return socket.emit('error','Комната заполнена');
    if(room.players.find(p=>p.name===playerName))return socket.emit('error','Имя занято');
    room.players.push({id:socket.id,name:playerName});
    socket.join(code); socket.roomCode=code; socket.playerName=playerName;
    socket.emit('roomJoined',{code,room:clean(room)});
    socket.to(code).emit('playerJoined',{room:clean(room)});
  });

  socket.on('updateSettings',({settings})=>{
    const room=rooms[socket.roomCode];
    if(!room||room.host!==socket.id)return;
    room.settings={...room.settings,...settings};
    io.to(socket.roomCode).emit('settingsUpdated',{settings:room.settings});
  });

  socket.on('updateLocations',({locations})=>{
    const room=rooms[socket.roomCode];
    if(!room||room.host!==socket.id)return;
    room.locations=locations;
    io.to(socket.roomCode).emit('locationsUpdated',{locations});
  });

  socket.on('startGame',()=>{
    const room=rooms[socket.roomCode];
    if(!room||room.host!==socket.id)return;
    if(room.players.length<3)return socket.emit('error','Нужно минимум 3 игрока');
    const loc=room.locations[Math.floor(Math.random()*room.locations.length)];
    const sh=shuffle(room.players);
    const spyCnt=Math.min(room.settings.spyCount,Math.floor(room.players.length/2));
    const spyIds=sh.slice(0,spyCnt).map(p=>p.id);
    room.state='playing'; room.location=loc; room.spyIds=spyIds; room.votes={};
    room.players.forEach(p=>{
      const spy=spyIds.includes(p.id);
      io.to(p.id).emit('gameStarted',{role:spy?'spy':'civilian',location:spy?null:loc,spyCount:spyCnt,players:room.players.map(x=>x.name),duration:room.settings.duration,locations:spy?room.locations:null});
    });
    let t=room.settings.duration*60;
    room.timer=setInterval(()=>{
      t--; io.to(socket.roomCode).emit('timerTick',{timeLeft:t});
      if(t<=0){clearInterval(room.timer);room.state='ended';io.to(socket.roomCode).emit('timeUp',{location:room.location,spies:room.players.filter(p=>room.spyIds.includes(p.id)).map(p=>p.name)});}
    },1000);
  });

  socket.on('callVote',({targetName})=>{
    const room=rooms[socket.roomCode];
    if(!room||room.state!=='playing')return;
    room.votes={};
    io.to(socket.roomCode).emit('voteStarted',{callerName:socket.playerName,targetName,players:room.players.map(p=>p.name)});
  });

  socket.on('castVote',({targetName,vote})=>{
    const room=rooms[socket.roomCode]; if(!room)return;
    room.votes[socket.id]={targetName,vote};
    const total=Object.keys(room.votes).length;
    if(total>=room.players.length){
      const guilty=Object.values(room.votes).filter(v=>v.vote==='guilty').length;
      const innocent=Object.values(room.votes).filter(v=>v.vote==='innocent').length;
      io.to(socket.roomCode).emit('voteResult',{targetName,guilty,innocent,total});
    }else{io.to(socket.roomCode).emit('voteProgress',{voted:total,total:room.players.length});}
  });

  socket.on('endGame',()=>{
    const room=rooms[socket.roomCode];
    if(!room||room.host!==socket.id)return;
    clearInterval(room.timer); room.state='ended';
    io.to(socket.roomCode).emit('timeUp',{location:room.location,spies:room.players.filter(p=>room.spyIds.includes(p.id)).map(p=>p.name)});
  });

  socket.on('restartGame',()=>{
    const room=rooms[socket.roomCode];
    if(!room||room.host!==socket.id)return;
    clearInterval(room.timer); room.state='lobby'; room.location=null; room.spyIds=[]; room.votes={};
    io.to(socket.roomCode).emit('gameRestarted',{room:clean(room)});
  });

  socket.on('disconnect',()=>{
    const code=socket.roomCode; const room=rooms[code]; if(!room)return;
    room.players=room.players.filter(p=>p.id!==socket.id);
    if(room.players.length===0){clearInterval(room.timer);delete rooms[code];return;}
    if(room.host===socket.id){room.host=room.players[0].id;io.to(room.players[0].id).emit('youAreHost');}
    io.to(code).emit('playerLeft',{playerName:socket.playerName,room:clean(room)});
  });
});

const PORT=process.env.PORT||3000;
server.listen(PORT,()=>console.log('Spy Game: http://localhost:'+PORT));
