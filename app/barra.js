/* Barra lateral. Tres formas según el ancho de la pantalla:
     full    completa y fija (computador)
     rail    angosta y fija, con el nombre debajo de cada icono (tableta, ventana mediana, o si la persona la angosta)
     drawer  se abre encima con el botón Menú (celular)
   La usan la barra de la app (#side) y la del editor de planos (#edS). El CSS mira data-sb en <html> */
window.Barra=(()=>{
'use strict';
const R=document.documentElement,W=matchMedia('(min-width:1100px)'),T=matchMedia('(min-width:640px)');
let slim=false,now=null;try{slim=localStorage.getItem('barra')==='angosta'}catch(e){}
function mode(){const m=W.matches?slim?'rail':'full':T.matches?'rail':'drawer';if(R.dataset.sb===m)return;const first=!R.dataset.sb;close();R.dataset.sb=m;if(!first)dispatchEvent(new Event('resize'))}
/* con la barra abierta encima, lo de atrás no recibe toques ni teclado */
function rest(a){const l=[];for(let e=a;e!==document.body;e=e.parentNode)for(const s of e.parentNode.children)if(s!==e&&!s.inert&&!s.matches('dialog,script,.veil'))l.push(s);return l}
function open(a,b){close();now={a,b,l:rest(a)};a.classList.add('on');now.l.forEach(e=>{e.inert=true});b.setAttribute('aria-expanded','true');const f=a.querySelector('[aria-current],[aria-pressed=true]')||a.querySelector('a,button');if(f)f.focus({preventScroll:true})}
function close(back){if(!now)return;const{a,b,l}=now;now=null;a.classList.remove('on');l.forEach(e=>{e.inert=false});b.setAttribute('aria-expanded','false');if(back)b.focus({preventScroll:true})}
/* en el computador: angostar o dejar completa. Se recuerda para la próxima vez */
function dock(v,a){slim=v;try{localStorage.setItem('barra',v?'angosta':'')}catch(e){}mode();const t=a.querySelector('.tg'),b=t&&t.offsetParent?t:document.querySelector(`[data-menu="${a.id}"]`);if(b)b.focus({preventScroll:true})}
/* el camino del toque se toma al inicio: hay botones que se vuelven a dibujar al tocarlos */
document.addEventListener('click',e=>{const w=e.composedPath(),t=e.target.closest('.tg'),m=e.target.closest('[data-menu]');
  if(t){const a=t.closest('.side');if(W.matches)dock(R.dataset.sb==='full',a);else if(now)close(true);else open(a,t)}
  else if(m){const a=document.getElementById(m.dataset.menu);if(W.matches)dock(false,a);else open(a,m)}
  else if(e.target.matches('.veil'))close(true);
  else if(now&&w.includes(now.a)&&w.some(n=>n.matches&&n.matches('a,button')))close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&now){e.preventDefault();e.stopPropagation();close(true)}},true);
addEventListener('hashchange',()=>close());
/* deslizar hacia la izquierda también la cierra */
let p=null;addEventListener('touchstart',e=>{const t=e.touches[0];p=now&&e.touches.length===1&&now.a.contains(e.target)?[t.clientX,t.clientY]:null},{passive:true});
addEventListener('touchend',e=>{if(!p||!now)return;const t=e.changedTouches[0],x=t.clientX-p[0],y=t.clientY-p[1];p=null;if(x<-60&&Math.abs(y)<Math.abs(x)/2)close(true)},{passive:true});
W.addEventListener('change',mode);T.addEventListener('change',mode);mode();
return{close,get on(){return!!now},get mode(){return R.dataset.sb}}})();
