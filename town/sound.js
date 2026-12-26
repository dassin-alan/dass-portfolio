// A small, locally synthesized soundtrack. No audio context before the first opt-in.
export function sound(){
  let ctx,master,motor,volume,pan,wind,filter,plank=null,bird=0,beat=0,next=0,enabled=false
  function note(hz,length,level,type='sine',wait=0,detune=1){
    if(!enabled)return
    const start=ctx.currentTime+wait,o=ctx.createOscillator(),g=ctx.createGain()
    o.type=type;o.frequency.setValueAtTime(hz,start);o.frequency.exponentialRampToValueAtTime(hz*detune,start+length)
    g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(level,start+.014);g.gain.exponentialRampToValueAtTime(.0001,start+length)
    o.connect(g).connect(master);o.start(start);o.stop(start+length+.01)
  }
  function toggle(){
    if(!ctx){
      ctx=new AudioContext();master=ctx.createGain();master.gain.value=.42;master.connect(ctx.destination)
      const source=ctx.createBufferSource(),buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),samples=buf.getChannelData(0)
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
      source.buffer=buf;source.loop=true
      filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650
      wind=ctx.createGain();wind.gain.value=.09
      source.connect(filter).connect(wind).connect(master);source.start()
      volume=ctx.createGain();volume.gain.value=0;pan=ctx.createStereoPanner()
      motor=ctx.createOscillator();motor.type='triangle';motor.connect(volume).connect(pan).connect(master);motor.start()
    }
    enabled=!enabled
    if(enabled){ctx.resume();note(587,.33,.23);note(880,.57,.2,'sine',.09)}
    else ctx.suspend()
    return enabled
  }
  function level(value){if(master)master.gain.setTargetAtTime(.42*value,ctx.currentTime,.04)}
  const roots=[48,50,45,53,55,52], melody=[0,7,12,16,14,7,12,19,16,7,14,12,4,7,12,7]
  function update(speed,area,car,night){
    if(!enabled)return
    const t=ctx.currentTime
    motor.frequency.setTargetAtTime(43+speed*4.8,t,.08);volume.gain.setTargetAtTime(.022+.008*speed,t,.12)
    const board=car.surface==='wood'&&car.y===0?Math.round(car.z/.383):null
    if(board!==null&&board!==plank&&speed>1)note(118,.085,.059,'triangle',0,.55)
    plank=board
    const creek=Math.max(0,1-Math.abs(car.z-19)/7)
    wind.gain.setTargetAtTime(.053+.084*creek+.003*speed+({grass:.06,mud:.1,shore:.14}[car.surface]||0)*Math.min(1,speed*.25),t,.21)
    filter.frequency.setTargetAtTime(440+830*creek+125*Math.sin(t*.74),t,.45)
    if(t>bird){
      if(night)for(let i=0;i<4;i++)note(3600,.082,.029,'sine',i*.14,1.055)
      else{note(1530,.17,.04,'sine',0,1.48);note(1980,.215,.033,'sine',.22,.76)}
      bird=t+3+Math.random()*6
    }
    pan.pan.setTargetAtTime(Math.sin(car.yaw)*.35,t,.14)
    if(next<t){
      const root=roots[area]||48, midi=root+melody[beat%16]
      note(440*2**((midi-69)/12),1.58,.078,area===5?'triangle':'sine')
      if(beat%4===0)note(440*2**((root-81)/12),2.1,.116)
      beat++;next=t+(area===5?.24:.378)
    }
  }
  function event(kind){
    if(kind==='star')for(let i=0;i<3;i++)note([660,880,1320][i],.45,.27,'sine',i*.07)
    if(kind==='horn'){note(330,.47,.25,'sawtooth');note(415,.5,.19,'triangle')}
    if(kind==='bump')note(92,.22,.28,'triangle',0,.42)
    if(kind==='jump')note(220,.33,.18,'sine',0,2.4)
  }
  return {toggle,event,update,level,pause(hide){if(enabled)hide?ctx.suspend():ctx.resume()}}
}
