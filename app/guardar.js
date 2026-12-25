/* Guardado en el navegador, para cuando la app se abre fuera de claude.ai (por ejemplo en GitHub Pages).
   Ofrece lo mismo que usa la app en claude.ai: documentos (db) y archivos (assets), sobre IndexedDB. */
(()=>{const h=location.hostname;
if(window.claude||!window.indexedDB||(!window.__guardar&&(!h||/claude|localhost$|^127\./.test(h))))return;
const urls=new Map(),subs=new Set(),ask=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const done=t=>new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onabort=()=>no(t.error&&t.error.name==='QuotaExceededError'?Object.assign(Error('sin espacio'),{code:'quota_exceeded'}):t.error||Error('no se guardó'))});
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),merge=(a,b)=>{const r={...a};for(const k in b)r[k]=obj(b[k])&&obj(r[k])?merge(r[k],b[k]):b[k];return r};
const open=new Promise((ok,no)=>{const r=indexedDB.open('trazo-de-obra',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('files')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
open.catch(()=>{});
const up=p=>p.slice(0,p.lastIndexOf('/')),link=(id,b)=>{if(!urls.has(id))urls.set(id,URL.createObjectURL(b))};
async function col(c){const s=(await open).transaction('docs').objectStore('docs'),g=IDBKeyRange.bound(c+'/',c+'/\uffff'),[k,v]=await Promise.all([ask(s.getAllKeys(g)),ask(s.getAll(g))]);
  const docs=[];k.forEach((p,i)=>{if(up(p)===c)docs.push({id:p.slice(c.length+1),exists:true,data:()=>v[i]})});return{docs,size:docs.length,empty:!docs.length}}
/* avisa a las otras pestañas abiertas */
const bc=window.BroadcastChannel&&new BroadcastChannel('trazo-de-obra'),tell=c=>subs.forEach(s=>{if(s.c===c)s.go()});
if(bc)bc.onmessage=async e=>{const{c,id}=e.data;if(id){const b=await ask((await open).transaction('files').objectStore('files').get(id));if(b)link(id,b)}else tell(c)};
async function write(p,f){const t=(await open).transaction('docs','readwrite'),e=done(t);f(t.objectStore('docs'));await e;tell(up(p));if(bc)bc.postMessage({c:up(p)})}
const db={doc:p=>({set:d=>write(p,s=>s.put(JSON.parse(JSON.stringify(d)),p)),delete:()=>write(p,s=>s.delete(p)),
    update:d=>{let miss=false;return write(p,s=>{const r=s.get(p);r.onsuccess=()=>{if(r.result===undefined)miss=true;else s.put(merge(r.result,JSON.parse(JSON.stringify(d))),p)}}).then(()=>{if(miss)throw Object.assign(Error('no existe'),{code:'not_found'})})}}),
  collection:c=>({get:()=>col(c),onSnapshot(f,no){let n=0;const s={c,go(){const k=++n;col(c).then(q=>{if(subs.has(s)&&k===n)f(q)},e=>no&&no(e))}};subs.add(s);s.go();return()=>subs.delete(s)}})};
const assets={async upload(b,o){const id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),type=o&&o.type||b.type,f=new Blob([b],{type}),t=(await open).transaction('files','readwrite'),e=done(t);t.objectStore('files').put(f,id);await e;link(id,f);if(bc)bc.postMessage({id});return{id,url:urls.get(id),sizeBytes:f.size,contentType:type}},
  async delete(id){const t=(await open).transaction('files','readwrite'),e=done(t);t.objectStore('files').delete(id);await e;const u=urls.get(id);if(u){URL.revokeObjectURL(u);urls.delete(id)}}};
const listo=(async()=>{const s=(await open).transaction('files').objectStore('files'),[k,v]=await Promise.all([ask(s.getAllKeys()),ask(s.getAll())]);k.forEach((id,i)=>link(id,v[i]));navigator.storage?.persist?.().catch(()=>{})})();
window.Guardar={url:id=>urls.get(id)};
listo.catch(()=>{});
window.claude={use:async n=>{if(n!=='db'&&n!=='assets')return null;await listo;return n==='db'?db:assets}}})();
