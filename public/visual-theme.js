(()=>{const root=document.documentElement;let theme='dark';try{theme=localStorage.getItem('insafin-visual-theme')==='light'?'light':'dark'}catch{}const apply=()=>{root.dataset.theme=theme;root.classList.toggle('dark',theme==='dark');const b=document.getElementById('visual-theme');if(b){b.textContent='◐';b.title=theme==='dark'?'Включить светлую тему':'Включить тёмную тему';b.setAttribute('aria-label','Переключить на '+(theme==='dark'?'светлую':'тёмную')+' тему')}document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#10161b':'#f2f4f4')};apply();document.addEventListener('DOMContentLoaded',()=>{const bar=document.createElement('div');bar.className='visual-toolbar';const b=document.createElement('button');b.id='visual-theme';b.type='button';bar.append(b);document.body.prepend(bar);
const move=()=>{const row=document.querySelector('#root header>div:first-child');if(row&&bar.parentNode!==row)row.append(bar)};
move();new MutationObserver(move).observe(document.getElementById('root'),{childList:true,subtree:true});b.addEventListener('click',()=>{theme=theme==='dark'?'light':'dark';try{localStorage.setItem('insafin-visual-theme',theme)}catch{}apply()});apply()})})();

// INSAFIN 21.12.2026 • local UI only
;(()=>{
 const init=()=>{
 const app='tp', theme=document.querySelector('#theme,#theme-toggle,#visual-theme')
 if(!theme||document.querySelector('#suite-info'))return
 const b=document.createElement('button');b.type='button';b.id='suite-info';b.innerHTML='<span aria-hidden="true">?</span>';theme.before(b)
 const panel=document.createElement('dialog');panel.id='suite-panel';panel.setAttribute('aria-labelledby','suite-title')
 panel.innerHTML='<form method="dialog"><button aria-label="Закрыть" type="submit">×</button></form><small>INSAFIN 4.4 · 22.12.2026</small><h2 id="suite-title">О приложении</h2><h3>Как работать</h3><p>Выберите подключение или строительство, заполните длины и диаметры. В «Обосновании» доступны исходные расценки, в «Сверке» — контроль по Excel.</p><h3>Связь и доступ</h3><p id="suite-state"></p><p id="suite-access"></p><p id="suite-saved"></p><button type="button" id="suite-update">Проверить обновления</button><p role="status" id="suite-message"></p><small>Разработчик · Сафин Инсаф Фидаэлевич </small>'
 document.body.append(panel)
 const guide=document.createElement('ol');guide.className='iv-guide'
 for(const txt of ["Выберите подключение или строительство.", "Внесите длины и диаметры нужных участков. Для подключения заполните точку присоединения.", "Сверьте начисления в итогах и откройте обоснование."]){const item=document.createElement('li');item.textContent=txt;guide.append(item)}
 const sub=panel.querySelector('h3')
 if(sub){sub.textContent='Три шага';if(sub.nextElementSibling?.tagName==='P')sub.nextElementSibling.remove();sub.after(guide)}else panel.append(guide)
 const el=id=>panel.querySelector('#suite-'+id)
 const status=()=>{b.dataset.online=String(navigator.onLine);b.title=b.ariaLabel='Справка и доступ · '+(navigator.onLine?'сеть подключена':'без сети');el('state').textContent=(navigator.onLine?'Сеть подключена':'Без сети')+' · '+(navigator.serviceWorker?.controller?'страницу обслуживает сервис-воркер':'автономная копия пока не подтверждена')}
 const sync=()=>{b.classList.toggle('iv-disconnected',!navigator.onLine)}
 sync();addEventListener('offline',sync);addEventListener('online',sync)
 status();navigator.serviceWorker?.addEventListener('controllerchange',status);addEventListener('online',status);addEventListener('offline',status)
 b.onclick=()=>{status();el('access').textContent=document.querySelector('#access-status,#offline-status')?.textContent?.trim()||'Вход через Cloudflare Access. Срок подписки приложению не передаётся.';el('saved').textContent=app==='gnb'?'Сохраните расчёт в Excel.':'Для переноса данных используйте экспорт. Не очищайте данные сайта.';panel.showModal()}
 const notify=()=>{b.dataset.update='yes';b.title=b.ariaLabel='Справка и доступ · доступно обновление';el('message').textContent='Версия обновляется. Сохраните работу и откройте приложение заново.'}
 navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(controlled)notify();status()})
 const controlled=!!navigator.serviceWorker?.controller
 el('update').onclick=async()=>{try{const reg=await navigator.serviceWorker?.getRegistration();if(!reg)throw Error();await reg.update();if(reg.installing||reg.waiting||b.dataset.update)notify();else el('message').textContent='Новых версий нет.'}catch{el('message').textContent='Проверка недоступна. Проверьте соединение и вход.'}}
 }
 if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',init);init()
})()
function suiteUndo(label,restore){
 document.querySelector('#suite-undo')?.remove()
 const box=document.createElement('div'),action=document.createElement('button')
 box.id='suite-undo';box.role='status';box.textContent=label;action.type='button';action.textContent='Вернуть'
 box.append(action);document.body.append(box)
 action.onclick=async()=>{action.disabled=true;try{if(await restore()===false)box.textContent='Исходные данные изменились. Возврат недоступен.';else box.remove()}catch{box.textContent='Не удалось восстановить запись'}}
 setTimeout(()=>box.remove(),20000)
}


window.addEventListener('suite-history',e=>suiteUndo('Расчёт удалён',e.detail))
window.addEventListener('suite-saved',()=>{const el=document.querySelector('#tp-save-state');if(el)el.textContent='Сохранено · '+new Date().toLocaleTimeString('ru-RU')})
window.addEventListener('suite-save-error',()=>{const el=document.querySelector('#tp-save-state');if(el)el.textContent='Не удалось сохранить черновик'})

;(()=>{
 let queued=false
 function sync(){
 queued=false
 const bar=document.querySelector('button.su-total'),value=bar?.querySelector('strong')
 if(!value)return
 const header=document.querySelector('header'),top=Math.max(0,header?.getBoundingClientRect().bottom||0)
 const target=document.querySelector('.sum42>div:last-child>div:last-child')||document.querySelector('.su-cost')
 const box=target?.getBoundingClientRect()
 const same=target&&target.textContent.replace(/\s/g,'')===value.textContent.replace(/\s/g,'')
 const compact=!!(same&&box.height&&box.top>=top&&box.bottom<innerHeight-80&&innerHeight>460)
 bar.classList.toggle('single43',compact)
 }
 function update(){if(!queued){queued=true;requestAnimationFrame(sync)}}
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update)
 new MutationObserver(update).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','open']})
 update()
})()
