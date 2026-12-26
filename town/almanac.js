// One valley day lasts four minutes of active outdoor time. Independent fronts
// take 80 s each. Pausing does not count time spent in a reader or hidden tab.
function blend(seconds,duration,fade){
  const u=Math.max(0,Math.min(1,(seconds-duration+fade)/fade))
  return u*u*(3-2*u)
}
export function almanac(prefs,trip,save){
  let sun=0,front=0
  function sample(dt){
    const moving=!trip.quiet&&!trip.nightRun
    if(moving&&prefs.cycle)sun+=dt
    if(moving&&prefs.fronts)front+=dt
    const advance=sun>=60||front>=80
    if(sun>=60){sun-=60;prefs.period=(prefs.period+1)%4}
    if(front>=80){front-=80;prefs.weather=(prefs.weather+1)%3}
    if(advance)save()
    const a=moving&&prefs.cycle?blend(sun,60,12):0
    const b=moving&&prefs.fronts?blend(front,80,10):0
    trip.period=prefs.period;trip.weather=prefs.weather
    const weight=(id,state,max,mix)=>state===id?1-mix:(state+1)%max===id?mix:0
    trip.dawn=weight(0,trip.period,4,a)
    trip.dusk=weight(2,trip.period,4,a)
    trip.moon=weight(3,trip.period,4,a)
    trip.mist=weight(1,trip.weather,3,b)
    trip.rain=weight(2,trip.weather,3,b)
    trip.wind=.38+.57*trip.rain-.19*trip.mist
  }
  function reset(which){
    if(which==='period'||which==='cycle'||!which)sun=0
    if(which==='weather'||which==='fronts'||!which)front=0
    sample(0)
  }
  return {sample,reset}
}
