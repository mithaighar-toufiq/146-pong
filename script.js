
"use strict";
var $=function(id){return document.getElementById(id)};
var W=860,H=500,PAD_W=12,PAD_H=92,BALL_R=9,WIN=7;
var DIFF={easy:{aiSpeed:3.1,aiErr:46,ball:5.2},medium:{aiSpeed:4.6,aiErr:26,ball:6.2},
 hard:{aiSpeed:6.2,aiErr:12,ball:7.2},insane:{aiSpeed:8.2,aiErr:3,ball:8.4}};
var state=null,keys={},raf=null,audioCtx=null;
function newState(diff){return{diff:diff||"medium",playerY:H/2,aiY:H/2,scoreP:0,scoreA:0,
 ball:{x:W/2,y:H/2,vx:DIFF[diff||"medium"].ball,vy:2.6},running:false,paused:false,over:false,rally:0,bestRally:0}}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
/* Pure physics step; returns event: null | 'player' | 'ai' (who scored) | 'hit' */
function step(s,playerDir){var d=DIFF[s.diff],b=s.ball;
 s.playerY=clamp(s.playerY+playerDir*7,PAD_H/2,H-PAD_H/2);
 var target=b.y+((s.rally*37)%(d.aiErr*2+1)-d.aiErr);
 var dy=target-s.aiY;s.aiY=clamp(s.aiY+clamp(dy,-d.aiSpeed,d.aiSpeed),PAD_H/2,H-PAD_H/2);
 b.x+=b.vx;b.y+=b.vy;
 if(b.y<BALL_R){b.y=BALL_R;b.vy=Math.abs(b.vy)}
 if(b.y>H-BALL_R){b.y=H-BALL_R;b.vy=-Math.abs(b.vy)}
 if(b.vx<0&&b.x-BALL_R<=26+PAD_W&&b.x>10&&Math.abs(b.y-s.playerY)<=PAD_H/2+BALL_R){
  var off=(b.y-s.playerY)/(PAD_H/2);b.vx=Math.min(Math.abs(b.vx)*1.045+0.12,13);b.vy=off*6.4;
  b.x=26+PAD_W+BALL_R;s.rally++;s.bestRally=Math.max(s.bestRally,s.rally);return"hit"}
 if(b.vx>0&&b.x+BALL_R>=W-26-PAD_W&&b.x<W-10&&Math.abs(b.y-s.aiY)<=PAD_H/2+BALL_R){
  var off2=(b.y-s.aiY)/(PAD_H/2);b.vx=-Math.min(Math.abs(b.vx)*1.045+0.12,13);b.vy=off2*6.4;
  b.x=W-26-PAD_W-BALL_R;s.rally++;s.bestRally=Math.max(s.bestRally,s.rally);return"hit"}
 if(b.x<-20){s.scoreA++;return"ai"}
 if(b.x>W+20){s.scoreP++;return"player"}
 return null}
function serve(s,towardPlayer){var d=DIFF[s.diff];s.ball.x=W/2;s.ball.y=H/2;s.rally=0;
 s.ball.vx=(towardPlayer?-1:1)*d.ball;s.ball.vy=(Math.random()*4-2)||1.8}
function beep(freq){if(!$("sound").checked)return;
 try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();
  var o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.frequency.value=freq;g.gain.value=0.06;o.connect(g);g.connect(audioCtx.destination);
  o.start();o.stop(audioCtx.currentTime+0.07)}catch(e){}}
function draw(){var ctx=$("cv").getContext("2d"),s=state;
 ctx.fillStyle="#050805";ctx.fillRect(0,0,W,H);
 ctx.strokeStyle="#2c6e3c";ctx.lineWidth=3;ctx.setLineDash([10,12]);
 ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle="#c8f7c5";
 ctx.fillRect(26,s.playerY-PAD_H/2,PAD_W,PAD_H);
 ctx.fillRect(W-26-PAD_W,s.aiY-PAD_H/2,PAD_W,PAD_H);
 ctx.fillStyle="#39ff6a";ctx.beginPath();ctx.arc(s.ball.x,s.ball.y,BALL_R,0,Math.PI*2);ctx.fill();
 if(s.paused||!s.running){ctx.fillStyle="rgba(5,8,5,.55)";ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#c8f7c5";ctx.font="700 40px 'Courier New',monospace";ctx.textAlign="center";
  ctx.fillText(s.over?(s.scoreP>s.scoreA?"YOU WIN!":"CPU WINS"):s.paused?"PAUSED":"PONG",W/2,H/2)}}
function syncScore(){$("scoreP").textContent=state.scoreP;$("scoreA").textContent=state.scoreA}
function saveBest(){try{var b=JSON.parse(localStorage.getItem("tousi146")||"{}");
 b.diff=state.diff;b.bestRally=Math.max(b.bestRally||0,state.bestRally);
 if(state.over&&(state.scoreP>state.scoreA))b.wins=(b.wins||0)+1;
 localStorage.setItem("tousi146",JSON.stringify(b));
 $("best").textContent="Longest rally: "+b.bestRally+" · Matches won: "+(b.wins||0)+"."}catch(e){}}
function loop(){if(!state.running||state.paused)return;
 var dir=(keys.down?1:0)-(keys.up?1:0);
 var ev=step(state,dir);
 if(ev==="hit")beep(440);
 if(ev==="player"||ev==="ai"){beep(ev==="player"?880:220);syncScore();
  if(state.scoreP>=WIN||state.scoreA>=WIN){state.over=true;state.running=false;
   $("status").textContent=(state.scoreP>state.scoreA?"You win ":"CPU wins ")+state.scoreP+"–"+state.scoreA
    +"! Longest rally "+state.bestRally+". Press Reset match to play again.";
   $("startBtn").disabled=false;$("startBtn").textContent="Play again";$("pauseBtn").disabled=true;
   saveBest();draw();return}
  $("status").textContent=(ev==="player"?"Point to you! ":"Point to CPU. ")+state.scoreP+"–"+state.scoreA;
  serve(state,ev==="ai")}
 draw();raf=requestAnimationFrame(loop)}
function start(){if(state.over){state=newState($("diff").value);syncScore()}
 state.diff=$("diff").value;state.running=true;state.paused=false;
 $("startBtn").disabled=true;$("pauseBtn").disabled=false;$("pauseBtn").textContent="Pause";
 $("status").textContent="Playing — first to "+WIN+". Difficulty: "+state.diff+".";
 cancelAnimationFrame(raf);loop()}
function togglePause(){if(!state.running)return;state.paused=!state.paused;
 $("pauseBtn").textContent=state.paused?"Resume":"Pause";
 $("status").textContent=state.paused?"Paused.":"Playing…";draw();
 if(!state.paused)loop()}
$("startBtn").addEventListener("click",start);
$("pauseBtn").addEventListener("click",togglePause);
$("resetBtn").addEventListener("click",function(){cancelAnimationFrame(raf);
 state=newState($("diff").value);syncScore();draw();
 $("startBtn").disabled=false;$("startBtn").textContent="Start";$("pauseBtn").disabled=true;
 $("status").textContent="Match reset. Press Start."});
$("diff").addEventListener("change",function(){state.diff=this.value;saveBest();
 $("status").textContent="Difficulty set to "+this.value+" (applies to CPU speed and next serve)."});
document.addEventListener("keydown",function(e){var k=e.key.toLowerCase();
 if(k==="w"||k==="arrowup"){keys.up=true;e.preventDefault()}
 if(k==="s"||k==="arrowdown"){keys.down=true;e.preventDefault()}
 if(k===" "){e.preventDefault();if(state.running)togglePause();else start()}});
document.addEventListener("keyup",function(e){var k=e.key.toLowerCase();
 if(k==="w"||k==="arrowup")keys.up=false;
 if(k==="s"||k==="arrowdown")keys.down=false});
function pointerY(e){var r=$("cv").getBoundingClientRect();
 var cy=e.touches&&e.touches[0]?e.touches[0].clientY:e.clientY;
 return (cy-r.top)*(H/r.height)}
$("cv").addEventListener("mousemove",function(e){state.playerY=clamp(pointerY(e),PAD_H/2,H-PAD_H/2);if(!state.running)draw()});
$("cv").addEventListener("touchmove",function(e){e.preventDefault();
 state.playerY=clamp(pointerY(e),PAD_H/2,H-PAD_H/2);if(!state.running)draw()},{passive:false});
try{var saved=JSON.parse(localStorage.getItem("tousi146")||"{}");
 if(saved.diff&&DIFF[saved.diff])$("diff").value=saved.diff;
 $("best").textContent="Longest rally: "+(saved.bestRally||0)+" · Matches won: "+(saved.wins||0)+"."}catch(e){}
state=newState($("diff").value);syncScore();draw();
window.APP={step:step,newState:newState,serve:serve,DIFF:DIFF,clamp:clamp,
 getState:function(){return state}};
