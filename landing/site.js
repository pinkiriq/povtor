'use strict';
const one = selector => document.querySelector(selector);
const menu = one('#menu');
const burger = one('.burger');

function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  if (open) menu.querySelector('a').focus({preventScroll:true});
}
burger.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    burger.focus();
  }
});
document.addEventListener('click', e => {
  if (!burger.contains(e.target)) setMenu(false);
  if (e.target.closest('a[href="#progress"]')) one('#progress').open = true;
});
document.addEventListener('focusin', e => {
  if (!one('header').contains(e.target)) setMenu(false);
});
if (location.hash === '#progress') one('#progress').open = true;

const historyRows=[
  [1,12,8,7],[4,12,9,9],[7,12,9,8],[10,14,9,9],
  [13,14,10,9],[16,16,8,7],[19,16,9,9],[22,16,10,9],
  [25,18,8,8],[27,18,10,9]
];
function updateChart(){
  const data = [...historyRows,[29,20,...reps]];
  const volumes = data.map(([,kg,l,r])=>kg*(l+r));
  const last = volumes.at(-1), change=last-volumes.at(-2);
  one('output').textContent=last+' кг';
  one('#delta').textContent=(change>0?'↗ +':change<0?'↘ ':'')+change+' кг';
  const low=Math.min(...volumes), high=Math.max(...volumes);
  const pts=data.map(([day],i)=>[8+(day-1)/28*484,128-111*(volumes[i]-low)/(high-low)]);
  let path='M'+pts[0].join(' ');
  for(let i=1;i<pts.length;i++){
    const [x0,y0]=pts[i-1],[x1,y1]=pts[i],w=(x1-x0)*.39;
    path+=' C'+[x0+w,y0,x1-w,y1,x1,y1].join(' ');
  }
  one('#line').setAttribute('d',path);
  one('#area').setAttribute('d',path+' L492 145 H8Z');
  one('#point').setAttribute('cy',pts.at(-1)[1]);
  one('#trend').setAttribute('aria-label','Объём подхода с 1 по 29 декабря, кг. '+volumes.join(', '));
  const result=(kg,n)=>kg+' кг × '+n;
  const rows=data.slice(-5).reverse().map(([day,kg,left,right])=>{
    const row=element('div','');
    row.className='recap';
    for (const text of [day+' дек', result(kg,left),result(kg,right)])row.append(element('span',text));
    return row;
  });
  one('#sessions').replaceChildren(...rows);
  one('#bestL').textContent=result(20,reps[0]);
  one('#bestR').textContent=result(20,reps[1]);
}
const views=document.querySelectorAll('.switch button');
for (const tab of views) tab.onclick=()=>{
  for (const item of views){
    const active=item===tab;
    item.setAttribute('aria-pressed',String(active));
    one('#'+item.dataset.view).hidden=!active;
  }
};
const zoom=one('#zoom'), enlarge=one('#enlarge'), dashboard=one('.dashboard');
function showMode(full) {
  const title=full?'Свернуть пример':'Развернуть пример';
  enlarge.title=title;
  enlarge.setAttribute('aria-label',title);
  enlarge.querySelector('use').setAttribute('href',full?'#fold':'#expand');
}
enlarge.onclick=()=>{
  if(zoom.open) return zoom.close();
  zoom.append(dashboard);
  showMode(true);
  zoom.showModal();
  enlarge.focus({preventScroll:true});
};
zoom.onclose=()=>{
  one('#features').append(dashboard);
  showMode(false);
  enlarge.focus({preventScroll:true});
};
zoom.onclick=e=>{if(e.target===zoom)zoom.close()};
const counters = document.querySelectorAll('.counter');
const reps = [10,8];
let separate = true;
function updateSet() {
  one('#same').setAttribute('aria-pressed',String(!separate));
  one('#separate').setAttribute('aria-pressed',String(separate));
  one('#right').hidden = !separate;
  one('#side').textContent = separate ? 'Левая' : 'Каждая';
  counters.forEach((counter,i) => {
    const [minus,plus] = counter.querySelectorAll('button');
    const which = i ? 'справа' : separate ? 'слева' : 'для обеих рук';
    minus.setAttribute('aria-label','Уменьшить число повторов ' + which);
    plus.setAttribute('aria-label','Добавить повтор ' + which);
    minus.disabled = reps[i] <= 1;
    plus.disabled = reps[i] >= 99;
    counter.querySelector('span').textContent = reps[i];
  });
  updateChart();
}
counters.forEach((counter,i) => {
  counter.querySelectorAll('button').forEach((button,j) => {
    button.onclick = () => {
      reps[i] += j ? 1 : -1;
      if (!separate) reps[1] = reps[0];
      updateSet();
    };
  });
});
one('#same').onclick = () => {separate = false; reps[1] = reps[0]; updateSet()};
one('#separate').onclick = () => {separate = true; updateSet()};
updateSet();

const sports = {
  bodybuilding:'Бодибилдинг', calisthenics:'Воркаут', crossfit:'Кроссфит', armwrestling:'Армрестлинг',
  gripsport:'Силовой хват', strongman:'Стронгмен', powerlifting:'Пауэрлифтинг',
  weightlifting:'Тяжёлая атлетика', streetlifting:'Стритлифтинг', kettlebell:'Гиревой спорт'
};
const select = one('#sport'), query = one('#query'), results = one('#results'), more = one('#more');
for (const [key,label] of Object.entries(sports)) select.add(new Option(label,key));
const normalize = value => value.toLowerCase().replaceAll('ё','е');
let filtered;
function element(tag,text) {
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
}
function appendResults(moveFocus) {
  const start = results.childElementCount;
  for (const [name,muscle,gear,tags,,note] of filtered.slice(start,start+5)) {
    const row = element('details','');
    const title = element('summary',name);
    title.append(element('span',muscle),element('span',gear));
    row.append(title,element('p',tags.map(key => sports[key]).join(' · ')+' — '+note));
    results.append(row);
  }
  more.hidden = results.childElementCount >= filtered.length;
  one('.count').textContent = filtered.length
     ? 'Показано ' + results.childElementCount + ' из ' + filtered.length
     : 'Ничего не нашли. Попробуй другое название или выбери все дисциплины.';
  if (moveFocus) results.children[start]?.querySelector('summary').focus();
}
function filterResults() {
  const words = normalize(query.value.trim()).split(/\s+/);
  filtered = catalog.filter(([name,muscle,gear,tags,aliases]) => {
    const text = normalize([name,muscle,gear,aliases].join(' '));
    return (!select.value || tags.includes(select.value)) && words.every(word => text.includes(word));
  });
  results.replaceChildren();
  appendResults(false);
}
query.oninput = select.onchange = filterResults;
more.onclick = () => appendResults(true);
filterResults();

const app=one('#app');
const embedded=one('#demo-source');
if(embedded) {
  const frame=app.querySelector('iframe');
  let destination = '';
  function selectSection(){
    if(destination && frame.contentWindow.openSection) frame.contentWindow.openSection(destination);
  }
  frame.addEventListener('load',selectSection);
  for(const a of document.querySelectorAll('a[href^="Повтор.html"]')){
    const section=a.hash.slice(1);
    a.setAttribute('href','#demo'+(section?'-'+section:''));
    a.onclick=e=>{
      e.preventDefault();
      destination=section;
      if(!frame.srcdoc){
        const bytes=Uint8Array.from(atob(embedded.textContent),c=>c.charCodeAt(0));
        frame.srcdoc=new TextDecoder().decode(bytes);
      }else selectSection();
      app.showModal();
    };
  }
  app.querySelector('button').onclick=()=>app.close();
}
