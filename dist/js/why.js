import {PEERS,digits,row,col,allCandidates} from './engine.js';
export const coord=i=>'с'+(row(i)+1)+'к'+(col(i)+1);
export function reasonLines(values,s){
 const lines=[],at=s.index,n=s.value;
 const blocker=(i,d)=>{
  const j=PEERS[i].find(k=>values[k]===d);
  if(j==null)return 'исключено на предыдущем логическом шаге';
  return d+' уже стоит в '+coord(j)+' ('+(row(i)===row(j)?'общая строка':col(i)===col(j)?'общий столбец':'общий блок')+')';
 };
 if(s.kind==='place'){
  if(s.rank===2){
   for(const i of s.cells)if(i!==at&&!values[i])lines.push(coord(i)+' — '+blocker(i,n));
   if(!lines.length)lines.push('Все остальные клетки этой области заполнены.');
   lines.push('В этой области обязательно нужна цифра '+n+'. Единственное свободное место для нее — '+coord(at)+'.');
  }else{
   for(let d=1;d<=9;d++)if(d!==n)lines.push(d+' — '+blocker(at,d));
   lines.push('В '+coord(at)+' из девяти цифр подходит только '+n+'.');
  }
  return lines;
 }
 const m=s.masks||allCandidates(values);
 lines.push('Опорные клетки — '+s.cells.map(i=>coord(i)+' ('+digits(m[i]).join(', ')+')').join(' · ')+'.');
 if(s.type==='XY-Wing'){
  const [p,a,b]=s.cells,z=digits(m[a]&m[b])[0];
  for(const d of digits(m[p]))lines.push('Если в '+coord(p)+' поставить '+d+', то в '+coord(m[a]&(1<<d)?a:b)+' останется '+z+'.');
  lines.push('Клетки на пересечении видят оба крыла. При любом выборе цифра '+z+' в них даст повтор.');
 }else if(s.rank===7)lines.push(s.trace.at(-1)+' Значит, исходное предположение невозможно. Последовательность шагов приведена ниже.');
 else if(s.rank===3)lines.push('Если поставить эту цифру за пределами пересечения в той же области, она закроет все места в исходной области.');
 else if(s.rank===4)lines.push('Для группы нужно ровно столько мест, сколько в ней цифр. Если отдать хотя бы одно место другой цифре, места для всей группы не хватит.');
 else lines.push('Каждой исходной линии нужна своя позиция. Если занять одну из пересекающих линий снаружи, двум позициям придется делить одну линию.');
 for(const c of s.changes)lines.push(coord(c.index)+' — убираем '+digits(c.remove).join(', ')+'.');
 return lines;
}
export function reasoning(g,step){
 return '<section class="reason"><strong>Почему именно так</strong><small>с — строка, к — столбец</small><ul>'+reasonLines(g.values,step).map(t=>'<li>'+t+'</li>').join('')+'</ul></section>';
}
export function trends(stats,format){
 if(!stats.length)return '';
 const dated=stats.filter(g=>Number.isFinite(Date.parse(g.at))).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
 const streak=dated.reduce((s,g)=>g.hints===0&&g.mistakes===0?s+1:0,0);
 const now=Date.now();
 const periods=[7,30,365].map(days=>{
  const rows=dated.filter(g=>Date.parse(g.at)>=now-days*86400000);
  const mean=rows.length?format(Math.round(rows.reduce((a,g)=>a+g.elapsedMs,0)/rows.length)):'—';
  return '<li>'+days+' дн. · решено '+rows.length+' · в среднем '+mean+'</li>';
 });
 const known=stats.filter(g=>Number.isInteger(g.views));
 const themes=new Map();
 const labels=new Map([['graphite','Графит'],['forest','Лес'],['midnight','Полночь'],['paper','Бумага'],['atelier','Ателье'],['focus-dark','Фокус темный'],['focus-light','Фокус светлый']]);
 const slots=['Ночь','Утро','День','Вечер'].map((name,i)=>{
  const games=dated.filter(g=>Math.floor(new Date(g.at).getHours()/6)===i);
  return games.length?name+' · '+games.length+' · '+format(Math.round(games.reduce((sum,g)=>sum+g.elapsedMs,0)/games.length)):'';
 }).filter(Boolean);
 for(const g of stats)if(g.theme?.resolved)themes.set(g.theme.resolved,(themes.get(g.theme.resolved)||0)+1);
 return '<section class="reason"><strong>Мой прогресс</strong><ul>'+periods.join('')+'</ul>Серия без ошибок и примененных подсказок · '+streak+
 (known.length?'<p>С учетом просмотров · '+known.length+' партий</p>Без помощи · '+known.filter(g=>!g.views&&!g.hints).length+'<br>Только смотрел · '+known.filter(g=>g.views&&!g.hints).length+'<br>Применял · '+known.filter(g=>g.hints).length:'')+
 (themes.size?'<p>Темы на финише</p>'+Array.from(themes,([k,v])=>(labels.get(k)||'Другая')+' · '+v).join(' / '):'')+'<details><summary>По времени финиша · партии и среднее</summary>'+slots.join('<br>')+'</details></section>';
}
