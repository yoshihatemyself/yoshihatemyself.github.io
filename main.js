const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],motion=matchMedia('(prefers-reduced-motion: reduce)')
const data=[
[1,'MAREA','Ресторан у моря. Меню с фильтрами, избранное и демонстрация бронирования.','A seaside restaurant with a filterable menu, favourites and a booking demo.','marea-sea'],
[2,'VELARO','Прокат автомобилей. Выбор дат, сравнение моделей и расчёт стоимости поездки.','Car rental with date selection, model comparisons and a trip calculator.','velaro-drive'],
[5,'SOLSTICE','Парфюмерный дом. Короткий тест помогает выбрать ароматы для набора пробников.','A fragrance house with a short quiz to curate a personal discovery set.'],
[3,'FORM/27','Архитектурная выставка. Прокрутка ведёт вдоль фасада от крыши ко входу.','An architecture exhibition. Scrolling takes visitors down the façade from roof to entrance.'],
[6,'ABYSS','Симулятор погружения с интерактивным сонаром и бортовым журналом.','A dive simulator with an interactive sonar display and a dive log.'],
[4,'PLASTIC ANGEL','Виртуальная витрина украшений с объёмными моделями и подбором размера.','A digital jewellery showcase with interactive 3D pieces and ring sizing.']]
$('#projects').innerHTML=data.map(([id,n,r,e,url],i)=>'<article><div class="shots">'+['d','m'].map(k=>'<img loading="lazy" width="'+(k=='d'?1265:390)+'" height="'+(k=='d'?720:844)+'" src="a/'+id+k+'.jpg" alt="'+n+' '+(k=='d'?'Desktop':'Mobile')+'">').join('')+'</div><div class="caption"><div><small data-en="Concept / 0'+(i+1)+'">Концепт / 0'+(i+1)+'</small><h3>'+n+'</h3></div><p data-en="'+e+'">'+r+'</p>'+(url?'<a target="_blank" rel="noopener" href="https://'+url+'.netlify.app/" data-en="Live demo ↗">Открыть сайт ↗</a>':'')+'</div></article>').join('')
$('#list').innerHTML=[
['Веб-дизайн','Web design','Проектирую структуру, подбираю типографику и показываю, как страницы будут выглядеть на телефоне и компьютере.','I plan content, select type and design layouts for phones and desktops.'],
['Разработка сайтов','Website development','Собираю лендинги, сайты услуг и каталоги. Настраиваю формы и проверяю каждый шаг до отправки заявки.','I build landing pages, service websites and catalogues, then test the enquiry flow.'],
['Интерактивные интерфейсы','Interactive experiences','Добавляю анимацию, калькуляторы и объёмные сцены, которыми можно управлять мышью или касанием.','I create motion, calculators and 3D scenes that respond to touch and pointer movement.'],
['Telegram-боты','Telegram bots','Проектирую сценарии для записи, ответов на частые вопросы и передачи заявок менеджеру.','I design flows for bookings, common questions and routing enquiries to your team.'],
['Автоматизация','Automation','Соединяю форму на сайте с таблицей или уведомлениями в Telegram, чтобы не переносить заявки вручную.','I connect website forms to spreadsheets or Telegram notifications to reduce manual entry.']
].map(([r,e,a,b])=>'<details><summary data-en="'+e+'">'+r+'</summary><p data-en="'+b+'">'+a+'</p></details>').join('')
let en=location.search.includes('en')
function language(){
 $('h1').innerHTML=(en?['Web design','& development']:['Веб-дизайн','и разработка']).map((row,j)=>'<b>'+[...row].map((l,i)=>'<span style="animation-delay:'+(j*.13+i*.023)+'s">'+(l==' '?'&nbsp;':l)+'</span>').join('')+'</b>').join('')

 document.documentElement.lang=en?'en':'ru'
 all('[data-en]').forEach(x=>{x.dataset.ru??=x.textContent;x.textContent=en?x.dataset.en:x.dataset.ru})
 all('.pdf').forEach(x=>x.href='a/Arseniy-Portfolio-'+(en?'EN':'RU')+'.pdf')
 $('#lang').textContent=en?'RU':'EN';$('#lang').ariaLabel=en?'Русский':'English'
 $('#orb').ariaLabel=en?$('#orb').dataset.label:'3D • Вращение стрелками'
}
language();$('#lang').onclick=()=>{en=!en;language();window.syncPause?.()}
const cards=all('article')
function layout(){cards.forEach(c=>c.style.position=c.offsetHeight>innerHeight*.93?'relative':'sticky')}
addEventListener('resize',layout);document.fonts.ready.then(layout);new ResizeObserver(layout).observe($('#projects'))
function scrollCards(){cards.slice(0,-1).forEach((c,i)=>{const f=motion.matches?0:Math.min(1,Math.max(0,1-(cards[i+1].getBoundingClientRect().top-innerHeight*.04)/c.offsetHeight));c.style.transform='scale('+(1-f*.055)+')';c.style.opacity=1-f*.65})}
addEventListener('scroll',scrollCards,{passive:true});motion.onchange=scrollCards