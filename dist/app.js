const plans = [
  { name: 'Votos', kind: 'Recepção intimista', description: 'Um percurso de cinco tempos, com uma escolha em cada etapa do jantar.', limits: [1, 1, 1, 1, 1], image: 'ravioli' },
  { name: 'Celebração', kind: 'Festa completa', description: 'Uma entrada abre o jantar. Da recepção à mesa de doces, os convidados encontram mais de uma opção.', limits: [2, 1, 2, 2, 2], image: 'file' }
];
const routes = ['inicio', 'menu', 'pratos', 'extras', 'resumo'];
const labels = ['Menu', 'Pratos', 'Extras', 'Resumo'];
const app = document.querySelector('#app');
let saved = {};
try { saved = JSON.parse(sessionStorage.getItem('casa-amora-menu') || '{}') || {}; } catch {}
let plan = plans.find(p => p.name === saved.plan) || plans[0];
function restore(value, catalog) {
  return new Set(Array.isArray(value) ? value.filter(id => catalog.some(item => item.id === id)) : []);
}
const dishes = restore(saved.dishes, courses.flatMap(c => c.items));
const extras = restore(saved.extras, additions);
let course = 0;
let step = 0;
function save() {
  try { sessionStorage.setItem('casa-amora-menu', JSON.stringify({plan:plan.name,dishes:[...dishes],extras:[...extras]})); } catch {}
}
const chosen = (items, set) => items.filter(item => set.has(item.id));
const count = i => chosen(courses[i].items, dishes).length;
const complete = () => courses.every((c,i) => count(i) === plan.limits[i]);
const photo = (id,alt='',lazy=true) => `<img src="assets/${id}.webp" alt="${alt}" decoding="async" ${lazy?'loading="lazy"':''}>`;
const go = i => { location.hash = routes[i]; };
function home() {
  return `<div class="cover wrap"><section class="invitation"><div class="kicker flourish">Gastronomia de casamento</div>
    <h1 tabindex="-1"><img src="assets/casa-amora-horizontal.webp" width="1152" height="256" alt="Casa Amora"></h1><p class="signature">O menu do seu grande dia.</p>
    <p class="lede">Dos primeiros bocados à última sobremesa, escolha o que vai à mesa no seu casamento.</p>
    <button class="primary start" data-go="1">Começar minha seleção</button></section>
    <figure class="portrait"><div class="picture"><img src="assets/mesa.webp" srcset="assets/mesa-660.webp 660w, assets/mesa.webp 1280w" sizes="(max-width:720px) 95vw, 550px" width="1280" height="960" alt="Mesa de casamento com pavlova de amora, flores e taças rosé" fetchpriority="high"></div>
    <figcaption><span><small>Sobremesa da casa</small><i>Pavlova de amora</i></span>${photo('monograma','',false)}</figcaption></figure></div>
    <section class="journey wrap" aria-label="Etapas da seleção"><span class="kicker">Sua seleção</span><ol>${labels.map((l,i)=>`<li><b>0${i+1}</b>${l}</li>`).join('')}</ol></section>`;
}
function navigation() {
  return `<nav class="steps" aria-label="Etapas da seleção"><div class="wrap">${labels.map((l,i)=>`<button data-go="${i+1}" ${i+1>step?'disabled':''} ${i+1===step?'aria-current="step"':''}><b>${i+1<step?'✓':'0'+(i+1)}</b>${l}</button>`).join('')}</div></nav>`;
}
function title(name,description) {
  return `<div class="intro"><span class="kicker flourish">${step===4?'Sua seleção':'Passo '+step+' de 3'}</span><h1 tabindex="-1">${name}</h1><p>${description}</p></div>`;
}
function menus() {
  return title('Como será o jantar?', 'Escolha o formato que combina com a sua celebração.')+`<div class="plans">${plans.map(p=>`<label class="plan-card">
    <input type="radio" name="plan" value="${p.name}" aria-label="Menu ${p.name}" ${plan===p?'checked':''}>
    <span class="art">${photo(p.image,'',false)}</span><span class="plan-body"><span class="kicker">${p.kind}</span><strong>Menu <i>${p.name}</i></strong>
    <span>${p.description}</span><span class="limits">${courses.map((c,i)=>`<span>${c.name}<b>${p.limits[i]}</b></span>`).join('')}</span></span></label>`).join('')}</div>`;
}
function card(item, set, full) {
  return `<label class="card"><input type="checkbox" data-item="${item.id}" aria-label="${item.name}" ${set.has(item.id)?'checked':''} ${full&&!set.has(item.id)?'disabled':''}>
    <span class="art">${photo(item.id)}</span><span class="card-body"><strong>${item.name}</strong><span>${item.desc}</span></span></label>`;
}
function dishesPage() {
  return title('À mesa, do seu jeito.', 'Monte seu Menu '+plan.name+' escolhendo os pratos de cada etapa.')+
    '<div id="dish-content">'+courseContent()+'</div>';
}
function courseContent() {
  const group=courses[course], target=plan.limits[course], n=count(course);
  const hint=n>target?`Retire ${n-target} para ajustar ao Menu ${plan.name}.`:`Escolha ${target===1?'uma opção':'duas opções'}.`;
  return `<div class="tabs" role="group" aria-label="Etapas do jantar">${courses.map((c,i)=>`<button data-course="${i}" aria-pressed="${course===i}">${c.name}<span>${count(i)}/${plan.limits[i]}</span></button>`).join('')}</div>
    <div class="group-head"><h2>${group.name}</h2><span>${hint}</span></div><div class="cards">${group.items.map(it=>card(it,dishes,n>=target)).join('')}</div>`;
}
function extrasPage() {
  return title('Um toque a mais.', 'Inclua os detalhes que quiser para a sua festa. Esta etapa é opcional.')+
    `<div class="cards">${additions.map(it=>card(it,extras,false)).join('')}</div>`;
}
function message() {
  return ['Casa Amora · Menu de casamento','Menu '+plan.name,'',...courses.map(c=>c.name+' — '+chosen(c.items,dishes).map(d=>d.name).join(' e ')),
    'Extras — '+(chosen(additions,extras).map(d=>d.name).join(', ')||'Nenhum extra selecionado')].join('\n');
}
function summary() {
  return title('Seu menu de casamento', 'Confira as escolhas antes de compartilhar.')+
    `<article class="receipt"><div class="receipt-title">${photo('monograma')}<span class="kicker">Casa Amora</span><h2>Menu <i>${plan.name}</i></h2><button class="edit" data-go="1">Alterar menu</button></div>
    ${courses.map((c,i)=>`<section><div><h3>${c.name}</h3><button class="edit" data-edit="${i}">Alterar</button></div><p>${chosen(c.items,dishes).map(it=>it.name).join(' · ')}</p></section>`).join('')}
    <section><div><h3>Extras</h3><button class="edit" data-go="3">Alterar</button></div><p>${chosen(additions,extras).map(it=>it.name).join(' · ')||'Nenhum extra selecionado'}</p></section>
    <a class="primary" href="https://wa.me/?text=${encodeURIComponent(message())}" target="_blank" rel="noopener">Compartilhar no WhatsApp</a><button class="secondary" data-copy>Copiar meu menu</button></article>`;
}
function actions() {
  const nextCourse=step===2 && !complete();
  const blocked=nextCourse && count(course)!==plan.limits[course];
  const nextLabel=step===1?'Escolher pratos':step===3?'Ver meu menu':nextCourse?'Próxima categoria':'Escolher extras';
  return `<button class="secondary" data-go="${step-1}">Voltar</button>${step===2?`<span class="total" aria-live="polite">${dishes.size}/${plan.limits.reduce((a,b)=>a+b,0)} pratos</span>`:''}${step===4?'':`<button class="primary" data-next ${blocked?'disabled':''}>${nextLabel}</button>`}`;
}
function render(focus=false) {
  step=Math.max(0,routes.indexOf(location.hash.slice(1)));
  if(step>2&&!complete()){step=2;history.replaceState(null,'','#pratos');}
  document.body.classList.toggle('inside',step>0);
  document.title=(step?labels[step-1]:'Menu de casamento')+' · Casa Amora';
  app.innerHTML=step?navigation()+'<div class="wrap page">'+[null,menus,dishesPage,extrasPage,summary][step]()+'</div><div class="bar"><div class="wrap">'+actions()+'</div></div>':home();
  if(focus){window.scrollTo(0,0);app.querySelector('h1').focus({preventScroll:true});}
}
function updateCourse(focusSelector) {
  document.getElementById('dish-content').innerHTML=courseContent();
  document.querySelector('.bar .wrap').innerHTML=actions();
  const target=app.querySelector(focusSelector);
  target?.focus({preventScroll:true});
}
app.addEventListener('change',e=>{
  const input=e.target;
  if(input.name==='plan') {plan=plans.find(p=>p.name===input.value);}
  if(input.dataset.item) {
    const set=step===2?dishes:extras;
    if(input.checked)set.add(input.dataset.item); else set.delete(input.dataset.item);
    if(step===2)updateCourse('[data-item="'+input.dataset.item+'"]');
  }
  save();
});
app.addEventListener('click',async e=>{
  const button=e.target.closest('button');
  if(!button||button.disabled)return;
  if(button.hasAttribute('data-go'))go(Number(button.dataset.go));
  if(button.hasAttribute('data-course')){course=Number(button.dataset.course);updateCourse('[data-course="'+course+'"]');}
  if(button.hasAttribute('data-edit')){course=Number(button.dataset.edit);go(2);}
  if(button.hasAttribute('data-next')){
    if(step===2&&!complete()){
      course=courses.findIndex((c,i)=>count(i)!==plan.limits[i]);
      updateCourse('[data-course="'+course+'"]');
      document.querySelector('.group-head').scrollIntoView({block:'center'});
    }else go(step+1);
  }
  if(button.hasAttribute('data-copy')){
    try{await navigator.clipboard.writeText(message());button.textContent='Menu copiado';}
    catch{let text=app.querySelector('textarea');if(!text){text=document.createElement('textarea');text.setAttribute('aria-label','Texto do menu para copiar');button.after(text);}text.value=message();text.select();}
  }
});
window.addEventListener('hashchange',()=>render(true));
render();
