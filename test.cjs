const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let src=fs.readFileSync(require('node:path').join(__dirname,'Повтор.html'),'utf8').split('<script>')[1].split('</script>')[0];
let nodes={},store={};
function el(s){return nodes[s]??={value:'',checked:false,children:Array(30).fill({scrollIntoView(){}}),close(){},showModal(){}}}
let ctx=vm.createContext({document:{documentElement:{dataset:{}},querySelector:el,querySelectorAll:()=>[{value:"3"},{value:"7"}]},window:{scrollTo(){}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},clearTimeout(){},setTimeout(){},console});
let run=s=>vm.runInContext(s,ctx);
run(src);
console.log(el('#page').innerHTML.slice(0,320));
run('toggle(0,0,0)');assert.equal(run('volume(db.active)'),560);
run('split(0,0);toggle(0,0,1); edit(0,0,1,"r",{value:"8"});toggle(0,0,1)');
assert.equal(run('volume(db.active)'),504);
run('finish()');el('#share').checked=true;run('complete()');assert.equal(run('db.history.length'),4);
run('go(0);like(0);comments(0);copyPlan(0);go(2);card(3);addEx(3);edit(0,0,0,"w",{value:"20"});edit(0,0,0,"r",{value:"15"});toggle(0,0,0)');
assert.equal(run('volume(db.active)'),0);
run('complete();go(3)');assert.match(run('recordText(3)'),/20 кг × 15 с/);
run('createEx()');for(const [k,v] of Object.entries({ename:'<Новая версия>',muscle:'X',mode:'3',sport:'2',tip:'Example'}))el('#'+k).value=v;
run('storeEx(-1);go(2)');assert(el('#results').innerHTML.includes('&lt;Новая версия&gt;'));
assert.equal(run('db.ex[160].tags.join(",")'),'3,7');
run('addEx(160);split(0,0);edit(0,0,0,"r",{value:"3"});toggle(0,0,0);finish()');assert.match(el('#toast').textContent,/отметки/);
run('clean();go(3);go(0);begin(1);go(2);go(1);makePlan();metrics()');

assert.equal(run('base.length'),160);
assert.equal(run('base.filter(e=>e.uni).length'),63);
run('go(2);filter=1;sided=true;list()');assert.match(el('#found').textContent,/27 из 160/);
run("filter=-1;sided=false;query='гантели одной';list()");assert.match(el('#results').innerHTML,/Тяга гантели одной рукой/);
run('setPalette(2);render()');assert.equal(ctx.document.documentElement.dataset.tone,2);
run('go(3);method();metrics()');
for(const [k,v] of Object.entries({mass:80,cm:180,years:25,sex:0,steps:10000,eaten:2500,overlap:1000,manualmin:60,manualkind:0}))el('#'+k).value=String(v);
run('saveMetrics()');
assert.equal(run('energy(reading(day()),sessions(day(),reading(day()))).total'),2245);
assert.equal(run('energy(sampleDay(),[{minutes:60,kind:0}]).total'),2272);
assert.equal(run('energy(sampleDay(),[]).gym'),0);
assert.equal(run('energy(sampleDay(),[{}]).total'),null);
assert.equal(run('energy({...sampleDay(),steps:""},[]).total'),null);
assert.equal(run('energy({...sampleDay(),steps:0},[]).total'),1805);
assert.equal(run('energy({...sampleDay(),sex:1},[]).rest'),1639);
assert.equal(run('energy({...sampleDay(),sex:2},[]).total'),null);
assert.equal(run('energy(sampleDay(),[{minutes:60,kind:0},{minutes:30,kind:1}]).gym'),400);
el('#overlap').value='10001';run('saveMetrics()');assert.match(el('#err').textContent,/больше/);
run('beforeDay();afterDay();resetDemo();clean();go(3)');
assert.equal(run('db.ex.length'),160);
const data=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'Данные','exercises.json')));
assert.equal(new Set(data.map(e=>e.id)).size,160);
assert.equal(data.filter(e=>e.unilateral).length,63);
for(let i=0;i<160;i++){assert.equal(run('base['+i+'].code'),data[i].id);run('card('+i+')')}
console.log('Passed: exercise data, logging, sides, energy, catalog, palettes and navigation.');

run('go(2);sportMenu()');
for(let i=0;i<10;i++){run('chooseSport('+i+')');assert.equal(parseInt(el('#found').textContent.split(' ')[1]),data.filter(e=>e.disciplines.includes(run('eng['+i+']'))).length)}
run("chooseSport(7);query='трастер';list()");assert.match(el('#results').innerHTML,/Трастер/);
run("chooseSport(2);query='подтягивания с отягощением';list()");const previousPage=el('#results').innerHTML;
run("chooseSport(5);query='подтягивания с отягощением';list()");assert.equal(previousPage,el('#results').innerHTML);assert.match(previousPage,/Подтягивания/);
console.log("Passed: shared IDs, disciplines, multiselect and counts.");
