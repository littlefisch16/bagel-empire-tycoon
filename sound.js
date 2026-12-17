// A small synthesized cafe soundtrack and game cues. No audio files or network requests.
let ctx,fx,bgm,beat=0,timer
export const audio={music:.18,sound:.49,mute:false}
export function levels(){
 if(!ctx)return
 for(let [bus,key] of [[fx,'sound'],[bgm,'music']])bus.gain.setTargetAtTime(audio.mute||document.hidden?0:audio[key],ctx.currentTime,.03)
}
function tone(f,delay,len,amp,type='sine',bus=fx,end=0){
 let os=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+delay
 os.type=type;os.frequency.value=f
 if(end)os.frequency.exponentialRampToValueAtTime(end,t+len)
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(amp,t+.013);v.gain.exponentialRampToValueAtTime(.0001,t+len)
 os.connect(v);v.connect(bus);os.start(t);os.stop(t+len+.05)
}
function score(){
 if(document.hidden||!ctx||ctx.state!=='running')return
 let a=[[146.83,220,277.18,369.99],[123.47,185,220,293.66],[98,146.83,185,246.94],[110,164.81,220,277.18]][Math.floor(beat/8)%4]
 if(beat%4===0)tone(a[0],0,1,.23,'triangle',bgm)
 if(beat%4===2)a.slice(1).forEach((n,j)=>tone(n,j*.029,.593,.096,'sine',bgm))
 if(beat%8!==7)tone(a[[2,1,3,2,1,3,2,1][beat%8]]*2,beat%2?.04:0,.48,.08,'sine',bgm)
 if(beat%32===12){tone(90,0,2.2,.047,'triangle',fx,49);tone(356,0,.32,.028)}
 if(beat%24===2)for(let n=0;n<6;n++)tone(150+70*Math.random(),n*.128,.195,.025,'triangle',fx,120+130*Math.random())
 beat++
}
export function startAudio(){
 try{
 if(!ctx){ctx=new AudioContext();fx=ctx.createGain();bgm=ctx.createGain();fx.connect(ctx.destination);bgm.connect(ctx.destination);levels();timer=setInterval(score,315)}
 if(ctx.state==='suspended')ctx.resume()
 }catch{}
}
export function sound(name){
 if(!ctx||audio.mute)return
 let notes={cash:[1174,1661],bake:[520,520,780],buy:[392,523,659,784],win:[523,659,784,1046,1318],jump:[270],no:[220,164],tap:[590]}[name]||[620]
 notes.forEach((f,j)=>tone(f,j*.088,name==='tap'?.096:.302,.185,name==='no'?'triangle':'sine',fx,name==='jump'?720:0))
 if(name==='cash')tone(138,0,.07,.22,'triangle',fx,54)
 if(name==='bake')tone(78,0,.74,.12,'triangle',fx,175)
}
