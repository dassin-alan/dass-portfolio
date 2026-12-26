import {icon} from './hud.js'
export const badges=[
  ['start','初来乍到','第一次发动小车','boost'],
  ['check','比程序细心','识别调换的材料数值','atom'],
  ['ai','等一下，我改主意了','听懂第二轮更正','cpu'],
  ['film','再看一遍','观看山谷缆车的两种剪法','film'],
  ['read','山顶的读者','读到一篇手记的末尾','book'],
  ['flip','地球引力暂时失效','转向起跳，翻滚落地','jump'],
  ['sign','不小心的','碰倒一块指路牌','pin'],
  ['night','夜猫子','入夜后抵达山顶观景台','moon'],
  ['all','山谷常客','到访全部六座建筑','home'],
  ['secret','沿河走走','找到东岸的秘密渡口','map']
]
export function journal(){
  const earned=new Set(),visited=new Set()
  function visit(i){visited.add(i);return visited.size===6}
  function win(key){
    if(earned.has(key))return ''
    const row=badges.find(b=>b[0]===key)
    if(!row)throw Error('Unknown badge '+key)
    earned.add(key)
    return row[1]
  }
  function paintCount(){return [0,2,5,9].filter(n=>earned.size>=n).length}
  function render(paint){
    return `<div class="notebook"><h3>山谷足迹 <small>${earned.size} / ${badges.length}</small></h3><p>已到访 ${visited.size} / 6 处 · 旅途中的小发现</p>
    <div class="marks">${badges.map(([id,name,hint,glyph])=>`<div class="${earned.has(id)?'earned':''}"><i>${icon(glyph)}</i><span>${name}<small>${earned.has(id)?'已获得 · ':''}${hint}</small></span></div>`).join('')}</div>
    <h3>给小车换个颜色</h3><div class="paints">${['橘红','松绿','暮紫','蜜黄'].map((name,i)=>`<button data-paint="${i}" aria-pressed="${paint===i}" ${i>=paintCount()?'disabled':''}><i style="background:${['#ff561e','#00837b','#6362ce','#e8a515'][i]}"></i>${i>=paintCount()?[0,2,5,9][i]+' 枚解锁':name}</button>`).join('')}</div></div>`
  }
  return {win,visit,earned,visited,render,paintCount}
}
export const challenge=()=>`<div class="exam">
  <p>我给材料筛选工具出过这样一道题。两条引用都在，这份回答能通过吗？</p>
  <table><thead><tr><th>带隙示例</th><th>材料甲</th><th>材料乙</th></tr></thead>
  <tbody><tr><th>来源记录</th><td>a</td><td>b</td></tr><tr><th>生成的回答</th><td>b</td><td>a</td></tr></tbody></table>
  <small>用两个不同的字母代替实测数值。</small>
  <div class="choices"><button data-verdict="yes">通过</button><button data-verdict="no">再查查</button></div>
  <output id="feedback" aria-live="polite"></output>
  <button class="park" data-park>开车选车位 ${icon('arrow')}</button></div>`
export function verdict(correct){
  return correct?'你发现了。当时的程序没有。两个数都在，写反的是它们分别属于哪种材料。':'当时的程序也让它通过了。再对照一下，材料甲的数值应该是哪一个？'
}
