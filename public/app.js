(()=>{function r(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function f(t,e=1){let s=Number(t);return Number.isFinite(s)?`${(s*100).toFixed(e)}%`:"—"}function j(t,e=1){let s=Number(t);if(!Number.isFinite(s))return"—";let n=(s*100).toFixed(e);return`${s>0?"+":""}${n}%`}function k(t,e=2){let s=Number(t);return!Number.isFinite(s)||s<=0?"—":s.toFixed(e)}function D(t){let e=Number(t);if(!Number.isFinite(e))return"—";if(e>=1e8)return`${(e/1e8).toFixed(2)}亿`;if(e>=1e4){let s=e/1e4;return`${s>=100?s.toFixed(0):s>=10?s.toFixed(1):s.toFixed(2)}万`}return Math.round(e).toLocaleString("zh-CN")}function Q(t,e=2){let s=Number(t);return Number.isFinite(s)?`${s>0?"+":""}${s.toFixed(e)}`:"—"}function B(t){let e=Number(t);if(!Number.isFinite(e)||e<=0)return"—";try{return new Intl.DateTimeFormat("zh-CN",{hour:"2-digit",minute:"2-digit",hour12:!1}).format(new Date(e))}catch{return"—"}}var z={completed:"成装",special:"特殊",emblem:"纹章",component:"散件"};var Zt={1:"1 费",2:"2 费",3:"3 费",4:"4 费",5:"5 费"};function P(t,e,s){return Math.min(s,Math.max(e,t))}function dt(t,e=null){try{let s=localStorage.getItem(t);return s==null?e:JSON.parse(s)}catch{return e}}function pt(t,e){try{return localStorage.setItem(t,JSON.stringify(e)),!0}catch{return!1}}function M(t=8){try{typeof navigator<"u"&&typeof navigator.vibrate=="function"&&navigator.vibrate(t)}catch{}}var yt="yishi:v1:",G={prefs:`${yt}prefs`,favorites:`${yt}favorites`,compare:`${yt}compare`,catalog:`${yt}catalog`,metaCache:`${yt}meta-cache`},Xt={days:3,rank:"platinum",autoRefresh:!0,haptics:!0,heroSort:"score"};function jt(t){let e=t&&typeof t=="object"?t:{};return{days:[1,3,7].includes(Number(e.days))?Number(e.days):Xt.days,rank:["all","platinum","diamond","master"].includes(e.rank)?e.rank:Xt.rank,autoRefresh:e.autoRefresh!==!1,haptics:e.haptics!==!1,heroSort:["score","win","top4","pick","avg","rising"].includes(e.heroSort)?e.heroSort:"score"}}function ia(){let t=dt(G.favorites,null);return{units:Array.isArray(t?.units)?[...new Set(t.units.filter(e=>typeof e=="string"))]:[],comps:Array.isArray(t?.comps)?[...new Set(t.comps.filter(e=>typeof e=="string"))]:[]}}function ra(){let t=dt(G.compare,[]);return Array.isArray(t)?[...new Set(t.filter(e=>typeof e=="string"))].slice(0,3):[]}var a={catalog:null,championById:new Map,itemById:new Map,traitById:new Map,traitByName:new Map,championsByTrait:new Map,filters:null,status:null,defaults:{days:3,rank:"platinum"},filter:{days:3,rank:"platinum"},snapshot:null,metaByKey:new Map,metaAccess:new Map,metaLoading:!1,metaError:null,route:{name:"home",path:"/home",params:{},key:"home"},favorites:ia(),compare:ra(),prefs:jt(dt(G.prefs,{})),online:typeof navigator>"u"?!0:navigator.onLine!==!1,sseConnected:!1,installPrompt:null,pendingUpdate:!1,swReady:!1,standalone:!1,catalogSource:"network",ui:{heroQuery:"",heroCost:0,heroSort:"score",heroLimit:15,compQuery:"",compSort:"score",compLimit:10,itemTab:"items",itemQuery:"",itemCategory:"completed",itemSort:"score",itemLimit:12,traitQuery:"",traitKind:"regular",traitSort:"score",traitLimit:12,meFavTab:"units",comparePickerQuery:"",lastListRefresh:0}};a.filter={days:a.prefs.days,rank:a.prefs.rank};a.ui.heroSort=a.prefs.heroSort;function et(t={}){return a.prefs=jt({...a.prefs,...t}),t.days!=null&&(a.filter.days=a.prefs.days),t.rank!=null&&(a.filter.rank=a.prefs.rank),pt(G.prefs,a.prefs),a.prefs}function T(t=a.filter.days,e=a.filter.rank){return`${t}-${e}`}function Mt(t){a.catalog=t,a.championById=new Map,a.itemById=new Map,a.traitById=new Map,a.traitByName=new Map,a.championsByTrait=new Map;for(let e of t.champions||[]){a.championById.set(e.id,e);for(let s of e.traitIds||[])a.championsByTrait.has(s)||a.championsByTrait.set(s,[]),a.championsByTrait.get(s).push(e.id)}for(let e of t.items||[])a.itemById.set(e.id,e);for(let e of t.traits||[])a.traitById.set(e.id,e),a.traitByName.set(e.name,e);a.favorites.units=a.favorites.units.filter(e=>a.championById.has(e)),a.favorites.comps=a.favorites.comps.filter(e=>typeof e=="string"),a.compare=a.compare.filter(e=>a.championById.has(e)),te(),Ct()}function Jt(){let t=dt(G.catalog,null);return t&&Array.isArray(t.champions)?t:null}function Ut(t){pt(G.catalog,t)}function te(){pt(G.favorites,a.favorites)}function Ct(){pt(G.compare,a.compare)}function mt(t,e){return!!a.favorites[t]?.includes(e)}function Et(t,e){if(!Array.isArray(a.favorites[t]))return!1;let s=a.favorites[t],n=s.indexOf(e),i;return n>=0?(s.splice(n,1),i=!1):(s.unshift(e),i=!0),te(),i}function wt(t){if(!a.championById.has(t))return{added:!1,reason:"missing"};let e=a.compare.indexOf(t);return e>=0?(a.compare.splice(e,1),Ct(),{added:!1,removed:!0,count:a.compare.length}):a.compare.length>=3?{added:!1,reason:"full",count:a.compare.length}:(a.compare.push(t),Ct(),{added:!0,count:a.compare.length})}function It(t){a.compare=a.compare.filter(e=>e!==t),Ct()}function oa(){let t=[...a.metaByKey.entries()];t.sort((e,s)=>(a.metaAccess.get(s[0])||0)-(a.metaAccess.get(e[0])||0));for(let[e]of t.slice(3))a.metaByKey.delete(e),a.metaAccess.delete(e);return Object.fromEntries(t.slice(0,3))}function ee(){let t=dt(G.metaCache,null);if(!t||typeof t!="object")return;let e=Date.now();for(let[s,n]of Object.entries(t))n&&Array.isArray(n.units)&&n.filter?.key===s&&(a.metaByKey.set(s,{...n,stale:!!n.stale,offlineCache:!0}),a.metaAccess.set(s,e-1))}function la(t){a.metaAccess.set(t,Date.now())}function ut(t){let e=a.metaByKey.get(t)||null;return e&&la(t),e}function rt(t,{persist:e=!0}={}){if(!t?.filter?.key)return;let s=t.filter.key;if(a.metaByKey.set(s,t),a.metaAccess.set(s,Date.now()),e){let n=oa();pt(G.metaCache,n)}}function ae(){try{for(let t of Object.keys(localStorage))(t.startsWith("yishi:")||t.startsWith("tft-live"))&&localStorage.removeItem(t)}catch{}a.favorites={units:[],comps:[]},a.compare=[],a.metaByKey.clear(),a.metaAccess.clear(),a.prefs=jt({}),a.filter={days:a.prefs.days,rank:a.prefs.rank},a.ui.heroSort=a.prefs.heroSort}function ht(){let t=a.snapshot;if(t?.filter&&t.filter.days===a.filter.days&&t.filter.rank===a.filter.rank)return{days:t.filter.daysLabel,rank:t.filter.rankLabel,text:`${t.filter.rankLabel} · ${t.filter.daysLabel}`};let e=a.filters?.days?.find(n=>n.id===a.filter.days),s=a.filters?.ranks?.find(n=>n.id===a.filter.rank);return{days:e?.label||`近 ${a.filter.days} 天`,rank:s?.label||a.filter.rank,text:`${s?.label||a.filter.rank} · ${e?.label||`近 ${a.filter.days} 天`}`}}function se(){let t={"":"home",home:"home",heroes:"heroes",comps:"comps",items:"items",me:"me",compare:"compare"},e=a.route.path.split("/").filter(Boolean),s=e[0]||"",n=t[s]||"home",i={},o=n;return s==="hero"&&e[1]?(n="hero",i={id:decodeURIComponent(e[1])},o=`hero:${i.id}`):s==="comp"&&e[1]?(n="comp",i={id:decodeURIComponent(e[1])},o=`comp:${i.id}`):t[s]||(n="home",o="home"),{name:n,params:i,key:o}}var ft=class extends Error{constructor(e,{status:s=0,retryable:n=!0,detail:i=""}={}){super(e),this.name="ApiError",this.status=s,this.retryable=n,this.detail=i}};async function ot(t,{method:e="GET",timeoutMs:s=3e4,retries:n=0}={}){let i;for(let o=0;o<=n;o+=1){let c=new AbortController,d=setTimeout(()=>c.abort(),s);try{let p=await fetch(t,{method:e,cache:"no-store",signal:c.signal,headers:{Accept:"application/json"}});clearTimeout(d);let m=await p.text(),u=null;try{u=m?JSON.parse(m):null}catch{u=null}if(!p.ok)throw new ft(u?.error||`请求失败（${p.status}）`,{status:p.status,retryable:p.status>=500||p.status===429,detail:u?.detail||""});return u}catch(p){if(clearTimeout(d),p instanceof ft){if(i=p,!p.retryable||o===n)throw p}else{let m=p?.name==="AbortError";if(i=new ft(m?"请求超时，请检查网络后重试":"网络连接异常，请检查网络后重试",{status:0,retryable:!0,detail:String(p?.message||p)}),o===n)throw i}await new Promise(m=>setTimeout(m,500+o*500))}}throw i||new ft("请求失败")}var Tt=t=>{let e=new URLSearchParams;for(let[s,n]of Object.entries(t))n!=null&&e.set(s,String(n));return e.toString()};function ne(){return ot("/api/catalog",{timeoutMs:2e4,retries:1})}function Ot(){return ot("/api/status",{timeoutMs:8e3})}function ie(t,e){return ot(`/api/bootstrap?${Tt({days:t,rank:e})}`,{timeoutMs:3e4})}function kt(t,e){return ot(`/api/meta?${Tt({days:t,rank:e})}`,{timeoutMs:45e3})}function re(t,e){return ot(`/api/refresh?${Tt({days:t,rank:e})}`,{method:"POST",timeoutMs:45e3})}function oe(t,e,s){return ot(`/api/unit-detail?${Tt({days:t,rank:e,unit:s})}`,{timeoutMs:3e4,retries:1})}function le(){return ot("/api/network",{timeoutMs:12e3})}var At={home:'<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9.3V20h13V9.3"/><path d="M9.8 20v-6.2h4.4V20"/>',heroes:'<path d="M12 3.2 14.8 8l5.5 1.1-3.8 4 .7 5.6L12 16.2l-5.2 2.5.7-5.6-3.8-4L9.2 8 12 3.2Z"/>',comps:'<rect x="3.2" y="3.2" width="7.2" height="7.2" rx="2"/><rect x="13.6" y="3.2" width="7.2" height="7.2" rx="2"/><rect x="3.2" y="13.6" width="7.2" height="7.2" rx="2"/><rect x="13.6" y="13.6" width="7.2" height="7.2" rx="2"/>',items:'<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z"/><path d="m4.4 7.6 7.6 4.3 7.6-4.3"/><path d="M12 11.9v9"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4.2 20.2c.7-4 3.6-6.3 7.8-6.3s7.1 2.3 7.8 6.3"/>',search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.4 4.4"/>',refresh:'<path d="M20 7v5h-5"/><path d="M18.4 16.8A8.2 8.2 0 1 1 19.7 9"/>',chevronDown:'<path d="m6 9 6 6 6-6"/>',chevronRight:'<path d="m9 6 6 6-6 6"/>',chevronLeft:'<path d="m15 6-6 6 6 6"/>',arrowRight:'<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',arrowUpRight:'<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',close:'<path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',check:'<path d="m4.5 12.5 5 5L19.5 7"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 10.8v5.4"/><path d="M12 7.3h.01"/>',sliders:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',flame:'<path d="M13.2 2.8c.7 3.4-1.2 4.6-2.3 6.6-1.1 2-.5 3.9.6 4.8-.1-2 1-3.1 1.9-3.9 2.5 2.2 4 4.7 3.2 7.3-.8 2.8-3.1 4.3-5.7 4.3-3.4 0-5.9-2.4-5.9-5.8 0-2.7 1.7-4.9 3.3-6.8 1.6-2 3.6-3.7 4.9-6.5Z"/>',crown:'<path d="M3.5 7.5 7 11l5-6.5L17 11l3.5-3.5-1.5 11h-14L3.5 7.5Z"/><path d="M6 20h12"/>',shield:'<path d="M12 2.8 20 6v6c0 4.6-3.1 7.8-8 9.4C7.1 19.8 4 16.6 4 12V6l8-3.2Z"/><path d="m8.5 12 2.4 2.4 4.7-4.9"/>',share:'<circle cx="18" cy="5" r="2.3"/><circle cx="6" cy="12" r="2.3"/><circle cx="18" cy="19" r="2.3"/><path d="m8 10.9 7.8-4.5M8 13.1l7.8 4.5"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2 7.5 14 3 9.6l6.2-.9L12 3Z"/>',compare:'<path d="M8 4 4 8l4 4"/><path d="M4 8h13"/><path d="m16 12 4 4-4 4"/><path d="M20 16H7"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11"/><path d="M12 13v4M8.5 20h7M10 17h4"/>',bolt:'<path d="M13 2.5 4.8 13h6.4l-1.2 8.5L18.8 11h-6.3l.5-8.5Z"/>',target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',trash:'<path d="M4 7h16M9 7V4.5h6V7M6.3 7l.8 12.5h9.8L17.7 7M10 11v5M14 11v5"/>',download:'<path d="M12 3v12"/><path d="m7 10.5 5 5 5-5"/><path d="M4.5 20h15"/>',qr:'<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18 14h2.5M14 18v2.5h2.5M18 18h2.5v2.5H18z"/>',wifiOff:'<path d="m3 3 18 18"/><path d="M8.5 14.6a5 5 0 0 1 7 0M5 11.2a10 10 0 0 1 3.5-2.2M19 11.2a10 10 0 0 0-8.4-2.6M2.5 7.7A14.3 14.3 0 0 1 6 5.5M21.5 7.7a14.3 14.3 0 0 0-11-3.3"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/>',layers:'<path d="m12 3 9 4.7-9 4.7-9-4.7L12 3Z"/><path d="m3 12 9 4.7 9-4.7M3 16.5l9 4.7 9-4.7"/>',sparkles:'<path d="m12 3 1.7 5.2L19 10l-5.3 1.8L12 17l-1.7-5.2L5 10l5.3-1.8L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',filter:'<path d="M3.5 5h17l-6.4 7.6v5.1l-4.2 2v-7.1L3.5 5Z"/>',sort:'<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',users:'<circle cx="9" cy="8" r="3.2"/><path d="M2.8 19.5c.5-3.5 2.7-5.5 6.2-5.5s5.7 2 6.2 5.5"/><path d="M16 5.4a3 3 0 0 1 0 5.7M17 14c2.4.4 3.8 2.1 4.2 4.8"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',external:'<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13.5V20H4V6h6.5"/>',eye:'<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',trendUp:'<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',trendDown:'<path d="m3 7 6 6 4-4 8 9"/><path d="M15 18h6v-6"/>',book:'<path d="M4 5.5c2.8-.9 5.6-.6 8 1 2.4-1.6 5.2-1.9 8-1V19c-2.8-.9-5.6-.6-8 1-2.4-1.6-5.2-1.9-8-1V5.5Z"/><path d="M12 6.5V20"/>'};function l(t,e=22,s=""){let n=At[t]||At.info;return`<svg class="ico ${s}" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${n}</svg>`}function Z(t,e=22,s=""){return`<svg class="ico ${s}" width="${e}" height="${e}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${At[t]||At.star}</svg>`}function vt(t=34){return`<svg class="brand-mark-svg" width="${t}" height="${t}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="46" height="46" rx="14" fill="#0D1627"/>
    <rect x="1" y="1" width="46" height="46" rx="14" stroke="rgba(255,255,255,.14)"/>
    <rect x="10.5" y="28" width="5.2" height="10" rx="2.6" fill="#A4EC3F" opacity=".55"/>
    <rect x="19.5" y="22" width="5.2" height="16" rx="2.6" fill="#B9F248" opacity=".8"/>
    <rect x="28.5" y="15" width="5.2" height="23" rx="2.6" fill="#D5FF52"/>
    <path d="M9.5 26.5 16 21l5.4 3.2L36 11" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M29.5 11H36v6.5" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`}var Bt=null,ca=0,ce=null;function de(t){return[...t.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(e=>e.offsetParent!==null||e===document.activeElement)}function pe(t){document.documentElement.classList.toggle("sheet-open",t),document.body.classList.toggle("sheet-open",t)}function W(){if(!Bt)return;let{backdrop:t,cleanup:e}=Bt;e?.(),t.remove(),Bt=null,pe(!1)}function q({title:t,subtitle:e="",html:s,onMount:n,dismissible:i=!0,className:o=""}){W();let c=document.getElementById("sheet-root")||document.body,d=`sheet-title-${++ca}`,p=document.createElement("div");p.className="sheet-backdrop",p.innerHTML=`
    <section class="sheet ${r(o)}" role="dialog" aria-modal="true" aria-labelledby="${d}" tabindex="-1">
      <div class="sheet-grab" aria-hidden="true"></div>
      <header class="sheet-head">
        <div class="sheet-head-text">
          <h2 id="${d}">${r(t)}</h2>
          ${e?`<p>${r(e)}</p>`:""}
        </div>
        <button class="icon-btn sheet-close" type="button" aria-label="关闭" data-sheet-close>${l("close",20)}</button>
      </header>
      <div class="sheet-body">${s}</div>
    </section>`;let m=p.querySelector(".sheet"),u=document.activeElement,h=!1,v=g=>{if(g.key==="Escape"&&i){g.preventDefault(),W();return}if(g.key!=="Tab")return;let R=de(m);if(!R.length){g.preventDefault(),m.focus();return}let b=R[0],w=R[R.length-1];g.shiftKey&&(document.activeElement===b||document.activeElement===m)?(g.preventDefault(),w.focus()):!g.shiftKey&&document.activeElement===w&&(g.preventDefault(),b.focus())},$=g=>{i&&(g.target===p||g.target.closest?.("[data-sheet-close]"))&&(g.preventDefault(),W())};return p.addEventListener("click",$),document.addEventListener("keydown",v),Bt={backdrop:p,cleanup:()=>{if(!h&&(h=!0,document.removeEventListener("keydown",v),u&&typeof u.focus=="function"))try{u.focus({preventScroll:!0})}catch{}}},c.appendChild(p),pe(!0),n?.({sheet:m,close:W,body:m.querySelector(".sheet-body")}),requestAnimationFrame(()=>{if(!m.isConnected)return;let g=m.querySelector("[data-autofocus]")||de(m)[0]||m;try{g.focus({preventScroll:!0})}catch{}}),W}function S(t,{tone:e="default",duration:s=2600,iconName:n=null}={}){let i=document.getElementById("toast-root")||document.body;clearTimeout(ce),i.querySelectorAll(".toast").forEach(d=>d.remove());let o=document.createElement("div");o.className=`toast toast-${e}`,o.setAttribute("role","status");let c=n||(e==="error"||e==="warn"?"info":"check");o.innerHTML=`<span class="toast-ico">${l(c,17)}</span><span>${r(t)}</span>`,i.appendChild(o),requestAnimationFrame(()=>o.classList.add("show")),ce=setTimeout(()=>{o.classList.remove("show"),setTimeout(()=>o.remove(),240)},s)}function me({title:t,message:e,confirmLabel:s="确认",cancelLabel:n="取消",danger:i=!1}){return new Promise(o=>{let c=!1,d=m=>{c||(c=!0,W(),o(m))};q({title:t,html:`
        <p class="confirm-text">${r(e)}</p>
        <div class="confirm-actions">
          <button type="button" class="btn btn-ghost" data-confirm-cancel>${r(n)}</button>
          <button type="button" class="btn ${i?"btn-danger":"btn-primary"}" data-confirm-ok>${r(s)}</button>
        </div>`,onMount({body:m}){m.querySelector("[data-confirm-cancel]")?.addEventListener("click",()=>d(!1)),m.querySelector("[data-confirm-ok]")?.addEventListener("click",()=>d(!0)),m.querySelector("[data-confirm-ok]")?.setAttribute("data-autofocus","")}});let p=new MutationObserver(()=>{!document.querySelector("#sheet-root .sheet")&&!c&&(c=!0,p.disconnect(),o(!1))});p.observe(document.getElementById("sheet-root")||document.body,{childList:!0})})}async function Ft(t){try{if(navigator.clipboard?.writeText)return await navigator.clipboard.writeText(t),!0}catch{}try{let e=document.createElement("textarea");e.value=t,e.setAttribute("readonly",""),e.style.position="fixed",e.style.left="-9999px",document.body.appendChild(e),e.select();let s=document.execCommand("copy");return e.remove(),s}catch{return!1}}function X(t=a.snapshot){let e=t?.updatedAt?B(t.updatedAt):"—",s=!a.online,n=!!t?.stale,i=s?"离线快照":n?t?.refreshing?"同步中":"缓存数据":"实时",o=s?"当前处于离线状态，展示最近一次缓存":n?"实时源暂时不可用，展示最近一次快照":`数据更新于 ${e}`;return`<span class="live-indicator ${s?"is-offline":n?"is-stale":"is-live"}" data-live-state title="${r(o)}"><i class="live-dot" aria-hidden="true"></i><span data-live-text>${i}</span></span>`}function U({refresh:t=!0,search:e=!0}={}){return`
  <header class="topbar">
    <a class="brand" href="#/home" aria-label="弈势 · 首页">
      ${vt(36)}
      <span class="brand-type"><b>弈势</b><small>TFT LIVE</small></span>
    </a>
    <div class="top-actions">
      ${e?`<button class="icon-btn" type="button" data-action="open-search" aria-label="搜索英雄、阵容与装备">${l("search",20)}</button>`:""}
      ${t?`<button class="icon-btn refresh-btn" type="button" data-action="refresh" aria-label="立即刷新实时数据">${l("refresh",20)}</button>`:""}
    </div>
  </header>`}function at({eyebrow:t,title:e,lead:s,actions:n=""}){return`
  <div class="page-heading">
    <div class="page-heading-copy">
      <div class="eyebrow">${r(t)}</div>
      <h1>${r(e)}</h1>
      ${s?`<p>${r(s)}</p>`:""}
    </div>
    ${n?`<div class="page-heading-actions">${n}</div>`:""}
  </div>`}function Y(){let t=ht(),e=a.snapshot,s=e?.updatedAt?B(e.updatedAt):"—";return`
  <div class="context-row">
    <button class="filter-trigger" type="button" data-action="open-filter" aria-label="切换段位与时间范围，当前 ${r(t.text)}">
      ${l("sliders",16)}
      <span>${r(t.rank)} · ${r(t.days)}</span>
      ${l("chevronDown",14,"muted-ico")}
    </button>
    <button class="update-pill" type="button" data-action="open-info" aria-label="查看数据更新时间和口径">
      ${X(e)}
      <span class="update-time">${r(s)} 更新</span>
      ${l("info",14)}
    </button>
  </div>`}function F(t=a.snapshot){return t?a.online?t.stale?`<div class="notice notice-loading">${l("clock",16)}<div><b>${t.refreshing?"正在同步最新数据":"实时数据暂时不可用"}</b><span>${t.refreshing?"先为你展示最近一次快照，稍后会自动更新。":`当前展示 ${r(B(t.updatedAt))} 的快照，可稍后下拉刷新。`}</span></div></div>`:"":`<div class="notice notice-warn">${l("wifiOff",16)}<div><b>当前处于离线状态</b><span>展示的是最近一次缓存的快照（${r(B(t.updatedAt))} 更新）。恢复网络后会自动尝试同步。</span></div></div>`:""}function C(t,e="md"){let s=String(t||"C").toUpperCase();return`<span class="tier-badge tier-${s.toLowerCase()} ${e==="sm"?"tier-sm":e==="lg"?"tier-lg":""}" aria-label="综合评级 ${s} 级">${s}</span>`}function da(t,{avgPlaceDelta:e=null,compact:s=!1}={}){if(e!=null&&Math.abs(e)>=.01){let i=e<0;return`<span class="trend-chip ${i?"up":"down"}" title="近 1 日平均名次较近 3 日 ${Q(e,2)}（越低越好）">${l(i?"trendUp":"trendDown",12)} ${s?"":"均名 "}${Q(e,2)}</span>`}if(!Number.isFinite(Number(t))||Math.abs(t)<.001)return"";let n=t>0;return`<span class="trend-chip ${n?"up":"down"}" title="近 1 日登顶率较近 3 日 ${j(t,1)}">${l(n?"trendUp":"trendDown",12)} ${j(t,1)}</span>`}function pa(t){return`<span class="cost-badge cost-${Number(t)||1}" aria-label="${Number(t)||1} 费">${Number(t)||1}</span>`}function lt(t,{showCount:e=!0,size:s="sm"}={}){let n=a.traitById.get(t.id),i=e&&t.units?`<b>${Number(t.units)}</b>`:"";return`<span class="trait-pill trait-${s}">${n?`<img src="${r(n.icon)}" width="18" height="18" alt="" loading="lazy" decoding="async">`:""}<span>${r(t.name||n?.name||t.id)}</span>${i}</span>`}function Vt(t,{max:e=6,size:s="sm",label:n=!0}={}){let i=(t||[]).filter(d=>a.championById.has(d)),o=i.slice(0,e),c=i.length-o.length;return`<span class="unit-stack unit-stack-${s}">${o.map(d=>{let p=a.championById.get(d);return`<span class="stack-avatar cost-ring-${p.cost}" title="${r(p.name)}"><img src="${r(p.asset)}" width="36" height="36" alt="${n?r(p.name):""}" loading="lazy" decoding="async"></span>`}).join("")}${c>0?`<span class="stack-more">+${c}</span>`:""}</span>`}function he(t,e,{className:s="",size:n=18,stop:i=!0}={}){let o=mt(t,e),c=o?"取消收藏":"收藏";return`<button class="icon-btn fav-btn ${s} ${o?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="${r(t)}" data-fav-id="${r(e)}" aria-label="${c}" aria-pressed="${o}">${o?Z("star",n):l("star",n)}</button>`}function fe(t,{rank:e=t.rank}={}){let s=a.championById.get(t.id);if(!s)return"";let n=s.traits.slice(0,2).map(i=>r(i)).join('<span class="dot-sep">·</span>');return`
  <article class="hero-row tier-row-${String(t.tier||"c").toLowerCase()}" data-unit-id="${r(t.id)}">
    <a class="hero-row-link" href="#/hero/${encodeURIComponent(t.id)}" aria-label="${r(s.name)}，${r(s.roleLabel)}，${(t.winRate*100).toFixed(1)}% 登顶率，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="row-avatar cost-ring-${s.cost}">
        <img src="${r(s.asset)}" width="58" height="58" alt="${r(s.name)}" loading="lazy" decoding="async">
        ${pa(s.cost)}
      </span>
      <span class="hero-row-body">
        <span class="hero-row-title">
          <span class="hero-name">${r(s.name)}</span>
          ${C(t.tier,"sm")}
          ${da(t.momentum?.winRateDelta)}
          <span class="row-spark">${l("chevronRight",16,"muted-ico")}</span>
        </span>
        <span class="hero-traits">${n}</span>
        <span class="hero-metrics">
          <span class="metric metric-primary"><span class="metric-label">登顶</span><b class="num">${f(t.winRate,1)}</b></span>
          <span class="metric"><span class="metric-label">前四</span><b class="num">${f(t.top4Rate,1)}</b></span>
          <span class="metric"><span class="metric-label">登场</span><b class="num">${f(t.pickRate,1)}</b></span>
          <span class="metric"><span class="metric-label">均名</span><b class="num">${k(t.avgPlace,2)}</b></span>
        </span>
      </span>
    </a>
    ${he("units",t.id,{className:"row-fav"})}
  </article>`}function ve(t,{rank:e=t.rank}={}){let s=a.championById.get(t.id);return s?`
  <a class="star-card tier-card-${String(t.tier||"c").toLowerCase()}" href="#/hero/${encodeURIComponent(t.id)}" style="--card-art:url('${r(s.splash)}')">
    <span class="star-card-shade"></span>
    <span class="star-top"><span class="star-rank num">${String(e).padStart(2,"0")}</span>${C(t.tier,"sm")}</span>
    <span class="star-bottom">
      <span class="star-name">${r(s.name)}</span>
      <span class="star-traits">${s.traits.slice(0,2).map(r).join(" · ")}</span>
      <span class="star-stats"><b class="num">${f(t.winRate,1)}</b><span>登顶率</span><i></i><span>前四 <b class="num">${f(t.top4Rate,1)}</b></span></span>
    </span>
  </a>`:""}function Pt(t,{rank:e=t.rank,compact:s=!1}={}){let n=(t.traits||[]).slice(0,3).map(i=>lt(i)).join("");return`
  <article class="comp-card ${s?"comp-compact":""}" data-comp-id="${r(t.id)}">
    <a class="comp-card-link" href="#/comp/${encodeURIComponent(t.id)}" aria-label="${r(t.title)}，${(t.top4Rate*100).toFixed(1)}% 前四率，查看阵容详情">
      <div class="comp-card-head">
        <span class="row-rank num">${String(e).padStart(2,"0")}</span>
        <span class="comp-card-title-wrap">
          <span class="comp-card-title"><span>${r(t.title)}</span>${C(t.tier,"sm")}</span>
          <span class="comp-card-sub">${r(t.featured?.length?`核心 ${t.featured.join(" · ")}`:`${t.units.length} 人阵容`)}</span>
        </span>
      </div>
      <div class="comp-card-units">${Vt(t.units,{max:6,size:"sm"})}</div>
      <div class="comp-card-metrics">
        <div><span>前四率</span><b class="num">${f(t.top4Rate,1)}</b></div>
        <div><span>登顶率</span><b class="num">${f(t.winRate,1)}</b></div>
        <div><span>登场率</span><b class="num">${f(t.pickRate,2)}</b></div>
        <div><span>平均名次</span><b class="num">${k(t.avgPlace,2)}</b></div>
      </div>
      <div class="comp-card-foot">
        <span class="comp-traits">${n}</span>
        <span class="level-tag">${l("target",12)} ${r(t.leveling)}</span>
      </div>
    </a>
    ${he("comps",t.id,{className:"comp-fav"})}
  </article>`}function N(t,{size:e=28,className:s=""}={}){let n=a.itemById.get(t);return n?`<img class="item-icon ${r(s)}" src="${r(n.icon)}" width="${e}" height="${e}" alt="${r(n.name)}" loading="lazy" decoding="async">`:""}function St(t,{link:e="",linkText:s="查看全部",sub:n=""}={}){return`
  <div class="section-head">
    <div><h2>${r(t)}</h2>${n?`<p>${r(n)}</p>`:""}</div>
    ${e?`<a class="section-link" href="${e}">${r(s)}${l("arrowRight",14)}</a>`:""}
  </div>`}function H({iconName:t="search",title:e,text:s="",actionHtml:n=""}){return`<div class="empty-state">${l(t,30)}<h3>${r(e)}</h3>${s?`<p>${r(s)}</p>`:""}${n}</div>`}function be(t=5,e="hero"){return`<div class="skeleton-list" aria-hidden="true">${Array.from({length:t}).map(()=>`
    <div class="skeleton-row skeleton-${e}">
      <span class="sk sk-rank"></span><span class="sk sk-avatar"></span>
      <span class="sk-lines"><span class="sk sk-line w60"></span><span class="sk sk-line w40"></span><span class="sk sk-line w80"></span></span>
    </div>`).join("")}</div>`}function st(t=a.snapshot){return`
  <footer class="source-foot">
    <span class="source-mark">${l("layers",14)}</span>
    <p>数据来自 MetaTFT 公开聚合结果${t?.patch?.label?` · 版本 ${r(t.patch.label)}`:""} · 每 5 分钟更新<br>非 Riot 官方产品，统计仅供参考。云顶之弈是 Riot Games 的商标。</p>
  </footer>`}function $e(t){let e=(t||[]).filter(y=>Number.isFinite(y.t)&&Number.isFinite(y.avgPlace));if(e.length<2)return"";let s=340,n=112,i=12,o=14,c=e.map(y=>y.avgPlace),d=Math.min(...c),p=Math.max(...c),m=Math.max(.12,p-d);d-=m*.18,p+=m*.18;let u=(s-i*2)/(e.length-1),h=e.map((y,E)=>[i+E*u,o+(y.avgPlace-d)/(p-d)*(n-o*2)]),v=h.map((y,E)=>`${E?"L":"M"}${y[0].toFixed(1)} ${y[1].toFixed(1)}`).join(" "),$=`${v} L${h[h.length-1][0].toFixed(1)} ${n-6} L${h[0][0].toFixed(1)} ${n-6} Z`,g=`trend-${String(Math.round(e[0].t/1e3))}-${e.length}`,R=e[0].avgPlace,b=e[e.length-1].avgPlace,w=b<=R;return`
  <div class="trend-chart-wrap">
    <svg class="trend-chart" viewBox="0 0 ${s} ${n}" role="img" aria-label="近 ${e.length} 个统计日平均名次走势，从 ${R.toFixed(2)} 到 ${b.toFixed(2)}，${w?"走强":"走弱"}">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5FF52" stop-opacity=".24"/><stop offset="1" stop-color="#D5FF52" stop-opacity="0"/></linearGradient></defs>
      <line x1="${i}" y1="${n-6}" x2="${s-i}" y2="${n-6}" stroke="rgba(255,255,255,.08)" stroke-dasharray="2 4"/>
      <path d="${$}" fill="url(#${g})"/>
      <path d="${v}" fill="none" stroke="${w?"#D5FF52":"#FF8C9E"}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${h.map((y,E)=>`<circle cx="${y[0].toFixed(1)}" cy="${y[1].toFixed(1)}" r="${E===h.length-1?3.6:2.4}" fill="${E===h.length-1?"#D5FF52":"#0D1420"}" stroke="${w?"#D5FF52":"#FF8C9E"}" stroke-width="1.6"/>`).join("")}
    </svg>
    <div class="trend-axis"><span>${r(ue(e[0].t))} · ${R.toFixed(2)}</span><span>${r(ue(e[e.length-1].t))} · ${b.toFixed(2)}</span></div>
  </div>`}function ue(t){try{let e=new Date(t);return`${e.getMonth()+1}/${e.getDate()}`}catch{return""}}function ge(t=a.snapshot){return t?`<span class="meta-chip">${l("clock",12)} ${r(D(t.sample))} 场样本</span><span class="meta-chip">${l("layers",12)} ${r(t.patch?.label||"当前版本")}</span>`:""}function ye(t=0){return[0,1,2,3,4,5].map(s=>`<button type="button" class="cost-chip ${Number(t)===s?"is-active":""} ${s?`cost-chip-${s}`:""}" data-cost="${s}" aria-pressed="${Number(t)===s}">${s===0?"全部":`${Zt[s]}`}</button>`).join("")}function ma(t){let e=[...t.units].sort((h,v)=>v.winRate-h.winRate||v.score-h.score)[0],s=[...t.units].sort((h,v)=>v.pickRate-h.pickRate||v.score-h.score)[0],n=[...t.comps].sort((h,v)=>v.pickRate-h.pickRate||v.score-h.score)[0],i=s?a.championById.get(s.id):null,o=t.items.find(h=>h.category==="completed")||t.items[0],c=e?a.championById.get(e.id):null,d=t.comps[0],p=o?a.itemById.get(o.id):null,m=n.featured?.[0]||n.title.split("·").pop().trim()||n.title,u=n.traits?.[0]?.name||n.leveling;return`
  <div class="quick-grid">
    <a class="quick-tile quick-tile-hero" href="#/hero/${encodeURIComponent(e.id)}" aria-label="登顶王 ${r(c?.name||"")}，${f(e.winRate,1)} 登顶率">
      <div class="quick-top"><span class="quick-ico">${l("crown",14)}</span><span>登顶王</span>${C(e.tier,"sm")}</div>
      <div class="quick-main"><img src="${r(c.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"><span><b>${r(c.name)}</b><small>${r(c.traits[0]||"")}</small></span></div>
      <div class="quick-value"><b class="num">${f(e.winRate,1)}</b><small>登顶率</small></div>
    </a>
    <a class="quick-tile quick-tile-comp" href="#/comp/${encodeURIComponent(n.id)}" aria-label="最热阵容 ${r(n.title)}，登场率 ${f(n.pickRate,2)}">
      <div class="quick-top"><span class="quick-ico">${l("flame",14)}</span><span>最热阵容</span></div>
      <div class="quick-main"><img src="${r(a.championById.get(n.units[0])?.asset||"")}" width="42" height="42" alt="" loading="lazy" decoding="async"><span><b>${r(m)}</b><small>${r(u)}</small></span></div>
      <div class="quick-value"><b class="num">${f(n.pickRate,2)}</b><small>登场率</small></div>
    </a>
    <a class="quick-tile quick-tile-item" href="#/items" aria-label="最强成装 ${r(p?.name||"")}，前四率 ${f(o.top4Rate,1)}">
      <div class="quick-top"><span class="quick-ico">${l("shield",14)}</span><span>最强成装</span>${C(o.tier,"sm")}</div>
      <div class="quick-main">${N(o.id,{size:42})}<span><b>${r(p?.name||"")}</b><small>登场 ${f(o.pickRate,1)}</small></span></div>
      <div class="quick-value"><b class="num">${f(o.top4Rate,1)}</b><small>前四率</small></div>
    </a>
  </div>`}function ua(t){let e=[...t.units].sort((i,o)=>{let c=i.momentum?.winRateDelta||0;return(o.momentum?.winRateDelta||0)-c||o.score-i.score}),s=e.filter(i=>(i.momentum?.winRateDelta||0)>2e-4).slice(0,3),n=s.length?s:e.slice(0,3);return n.length?`
  <div class="riser-list">
    ${n.map((i,o)=>{let c=a.championById.get(i.id),d=i.windows?.[1]?.winRate,p=i.windows?.[3]?.winRate,m=i.momentum?.winRateDelta||0;return`
        <a class="riser-row" href="#/hero/${encodeURIComponent(i.id)}" aria-label="${r(c.name)}，近一日登顶率 ${f(d)}，较前三日 ${j(m,2)}">
          <span class="row-rank num">${String(o+1).padStart(2,"0")}</span>
          <span class="riser-avatar cost-ring-${c.cost}"><img src="${r(c.asset)}" width="44" height="44" alt="" loading="lazy" decoding="async"></span>
          <span class="riser-info"><b>${r(c.name)}</b><small>${c.traits.slice(0,2).map(r).join(" · ")}</small></span>
          <span class="riser-values"><span><b class="num">${f(d,1)}</b><small>近 1 日</small></span><span class="riser-vs"><b class="num">${f(p,1)}</b><small>近 3 日</small></span></span>
          ${m>=0?`<span class="trend-chip up">${l("trendUp",12)} ${j(m,2)}</span>`:`<span class="trend-chip down">${l("trendDown",12)} ${j(m,2)}</span>`}
        </a>`}).join("")}
  </div>`:""}function we(){let t=a.snapshot,e=[...t.units].sort((c,d)=>d.score-c.score)[0]||t.units[0],s=a.championById.get(e.id),n=[...t.comps].slice(0,3),i=[...t.units].slice(0,5),o=B(t.updatedAt);return`
  ${U()}
  <div class="view view-enter home-view">
    <section class="hero-panel" style="--hero-art:url('${r(s.splash)}')" aria-labelledby="home-hero-title">
      <div class="hero-panel-art" aria-hidden="true"></div>
      <div class="hero-panel-glow" aria-hidden="true"></div>
      <div class="hero-panel-top">
        <span class="hero-live">${X(t)}<span>LIVE</span></span>
        <span class="hero-edition">SET ${r(a.catalog.setNumber)} <i></i> ${r(t.patch.label)}</span>
      </div>
      <div class="hero-copy">
        <div class="hero-kicker">云顶之弈 · 实时数据</div>
        <h1 id="home-hero-title">把版本，<br><span>握在手里。</span></h1>
        <p>${t.units.length} 位英雄、${t.comps.length} 套阵容与实时装备数据。<br>今天该玩谁，一屏就有答案。</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="#/heroes">查看英雄榜 ${l("arrowRight",16)}</a>
          <a class="btn btn-glass" href="#/comps">上分阵容</a>
        </div>
      </div>
      <div class="hero-panel-foot">
        <span class="hero-foot-item">${l("clock",13)} ${r(o)} 更新</span>
        <span class="hero-foot-dot"></span>
        <span class="hero-foot-item">${D(t.sample)} 场对局样本</span>
      </div>
      <div class="hero-watermark num" aria-hidden="true">${r(t.patch.label)}</div>
    </section>

    ${F(t)}
    ${Y()}

    <div class="home-meta-row">${ge(t)}<span class="home-meta-note">显示范围与下方所有榜单联动</span></div>

    <section class="home-section" aria-labelledby="quick-title">
      ${St("版本风向",{sub:"当前范围下最值得先看的三个答案"})}
      <h2 id="quick-title" class="sr-only">版本风向</h2>
      ${ma(t)}
    </section>

    <section class="home-section" aria-labelledby="star-title">
      ${St("版本之子",{link:"#/heroes",linkText:"全部英雄",sub:"综合评级前五 · 登顶率 / 前四率 / 登场率综合计算"})}
      <h2 id="star-title" class="sr-only">版本之子</h2>
      <div class="star-scroller" role="list">${i.map((c,d)=>`<div role="listitem">${ve(c,{rank:d+1})}</div>`).join("")}</div>
    </section>

    <section class="home-section" aria-labelledby="comps-title">
      ${St("上分阵容",{link:"#/comps",linkText:"全部阵容",sub:"按综合强度排序 · 点击查看成员、装备与运营节奏"})}
      <h2 id="comps-title" class="sr-only">上分阵容</h2>
      <div class="comp-list">${n.map(c=>Pt(c)).join("")}</div>
    </section>

    <section class="home-section" aria-labelledby="risers-title">
      ${St("正在升温",{link:"#/heroes",linkText:"完整榜单",sub:"近 1 日登顶率 − 近 3 日登顶率 · 捕捉短期动量"})}
      <h2 id="risers-title" class="sr-only">正在升温</h2>
      ${ua(t)}
    </section>

    <a class="install-inline" href="#/me" aria-label="前往我的页面安装应用到手机">
      <span class="install-inline-ico">${l("download",20)}</span>
      <span><b>把弈势装进手机</b><small>添加到主屏幕 · 全屏启动 · 离线也能查看最近快照</small></span>
      ${l("chevronRight",18)}
    </a>
    ${st(t)}
  </div>`}function ke(){}var fa=[["score","综合评级"],["win","登顶率最高"],["top4","前四率最高"],["pick","登场率最高"],["avg","平均名次最好"],["rising","短期升温最快"]];function va(t=a.snapshot,e=a.ui,s=a.championById){let i=String(e.heroQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),o=Number(e.heroCost)||0,c=(t?.units||[]).filter(m=>{let u=s.get(m.id);if(!u||o&&u.cost!==o)return!1;if(!i.length)return!0;let h=`${u.name} ${u.traits.join(" ")} ${u.roleLabel} ${u.id} ${u.cost}费`.toLowerCase();return i.every(v=>h.includes(v))});c=[...c];let d=e.heroSort||"score",p=(m,u)=>String(m.id).localeCompare(String(u.id));switch(d){case"win":c.sort((m,u)=>u.winRate-m.winRate||u.score-m.score||p(m,u));break;case"top4":c.sort((m,u)=>u.top4Rate-m.top4Rate||u.score-m.score||p(m,u));break;case"pick":c.sort((m,u)=>u.pickRate-m.pickRate||u.score-m.score||p(m,u));break;case"avg":c.sort((m,u)=>m.avgPlace-u.avgPlace||u.score-m.score||p(m,u));break;case"rising":c.sort((m,u)=>(u.momentum?.winRateDelta||0)-(m.momentum?.winRateDelta||0)||u.score-m.score||p(m,u));break;default:c.sort((m,u)=>u.score-m.score||p(m,u));break}return c}function ba(t,e){if(!t.length)return`${l("info",15)}<span>换个关键词，或者放宽筛选试试。</span>`;let s=[...t].sort((c,d)=>d.winRate-c.winRate||d.score-c.score)[0],n=a.championById.get(s.id),i=t.filter(c=>c.tier==="S").length,o=Number(e.heroCost)?`${e.heroCost} 费中`:"当前范围";return`${l("bolt",15)}<span>${r(o)}登顶率最高：<b>${r(n?.name||"")}</b> <em class="num">${f(s.winRate,1)}</em><span class="insight-sub">前四 ${f(s.top4Rate,1)} · 共 ${t.length} 位${i?` · ${i} 位 S 级`:""}</span></span>`}function $a(t,e){if(!t.length)return H({iconName:"search",title:"没有找到符合条件的英雄",text:"试试更短的关键词，或清空费用与搜索条件。",actionHtml:'<button class="btn btn-soft" type="button" data-hero-reset>重置筛选</button>'});let s=t.slice(0,e),n=t.length-s.length;return`
    <div class="hero-list">${s.map((i,o)=>fe(i,{rank:o+1})).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${s.length} / ${t.length} 位</span>
      ${n>0?`<button class="btn btn-soft load-more-btn" type="button" data-hero-more>显示更多英雄 ${l("chevronDown",16)}</button>`:`<span class="list-complete">${l("check",14)} 已到底部</span>`}
    </div>`}function Se(){let t=a.snapshot,e=a.ui;return`
  ${U()}
  <div class="view view-enter heroes-view">
    ${at({eyebrow:`CHAMPIONS · SET ${a.catalog.setNumber} · ${t.patch.label}`,title:"英雄强度榜",lead:"谁在赢，数据说话。登顶率、前四率与登场率实时更新。"})}
    ${Y()}
    ${F(t)}
    <div class="search-row">
      <label class="search-box" for="hero-search">
        ${l("search",18)}
        <input id="hero-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄或羁绊" value="${r(e.heroQuery)}" aria-label="搜索英雄或羁绊">
        <button class="search-clear" type="button" data-search-clear aria-label="清空搜索" ${e.heroQuery?"":"hidden"}>${l("close",15)}</button>
      </label>
      <label class="select-wrap" for="hero-sort">
        <span class="sr-only">排序方式</span>
        <select id="hero-sort" class="sort-select" aria-label="排序方式">
          ${fa.map(([s,n])=>`<option value="${s}" ${e.heroSort===s?"selected":""}>${n}</option>`).join("")}
        </select>
        ${l("chevronDown",14)}
      </label>
    </div>
    <div class="cost-row" role="group" aria-label="按费用筛选">${ye(e.heroCost)}</div>
    <div class="insight-strip" id="hero-insight"></div>
    <div class="list-summary"><span id="hero-list-count"></span><span class="list-summary-note">评级为相对分位 · 非绝对胜率</span></div>
    <div id="hero-list" aria-live="polite"></div>
    ${st(t)}
  </div>`}function xe(t){let e=a.snapshot,s=a.ui,n=t.querySelector("#hero-search"),i=t.querySelector("[data-search-clear]"),o=t.querySelector("#hero-sort"),c=t.querySelector("#hero-list"),d=t.querySelector("#hero-list-count"),p=t.querySelector("#hero-insight"),m=t.querySelector(".cost-row"),u=()=>{let h=va(e,a.ui,a.championById);c.innerHTML=$a(h,a.ui.heroLimit),d.textContent=`${h.length} 位英雄`,p.innerHTML=ba(h,a.ui),i.hidden=!a.ui.heroQuery};n?.addEventListener("input",()=>{a.ui.heroQuery=n.value,a.ui.heroLimit=15,u()}),n?.addEventListener("search",()=>{a.ui.heroQuery=n.value,a.ui.heroLimit=15,u()}),i?.addEventListener("click",()=>{a.ui.heroQuery="",a.ui.heroLimit=15,n&&(n.value="",n.focus({preventScroll:!0})),u()}),o?.addEventListener("change",()=>{a.ui.heroSort=o.value,a.ui.heroLimit=15,et({heroSort:o.value}),a.prefs.haptics&&M(6),u()}),m?.addEventListener("click",h=>{let v=h.target.closest("[data-cost]");v&&(a.ui.heroCost=Number(v.dataset.cost)||0,a.ui.heroLimit=15,m.querySelectorAll("[data-cost]").forEach($=>{let g=Number($.dataset.cost)===a.ui.heroCost;$.classList.toggle("is-active",g),$.setAttribute("aria-pressed",String(g))}),a.prefs.haptics&&M(6),u())}),c?.addEventListener("click",h=>{h.target.closest("[data-hero-more]")?(a.ui.heroLimit+=15,u()):h.target.closest("[data-hero-reset]")&&(a.ui.heroQuery="",a.ui.heroCost=0,a.ui.heroLimit=15,n&&(n.value=""),m?.querySelectorAll("[data-cost]").forEach(v=>{let $=Number(v.dataset.cost)===0;v.classList.toggle("is-active",$),v.setAttribute("aria-pressed",String($))}),u())}),u()}function ya(t){return(t.traits||[]).map(e=>{let s=a.traitByName.get(e);return s?{id:s.id,name:s.name}:null}).filter(Boolean)}function wa(t){return[{label:"登顶率",value:f(t.winRate,1),hint:"第 1 名占比",color:"lime",width:P(t.winRate*100*2.2,4,100),aria:`登顶率 ${f(t.winRate,1)}`,featured:!0},{label:"前四率",value:f(t.top4Rate,1),hint:"进入前四 · 吃分率",color:"cyan",width:P(t.top4Rate*100,4,100),aria:`前四率 ${f(t.top4Rate,1)}`},{label:"登场率",value:f(t.pickRate,1),hint:"该范围每局出现",color:"violet",width:P(t.pickRate*100*5,4,100),aria:`登场率 ${f(t.pickRate,1)}`},{label:"平均名次",value:k(t.avgPlace,2),hint:"数值越低越好",color:"amber",width:P((8-t.avgPlace)/7*100,4,100),aria:`平均名次 ${k(t.avgPlace,2)}`}].map(s=>`
    <div class="kpi-card kpi-${s.color} ${s.featured?"kpi-featured":""}">
      <div class="kpi-head"><span>${s.label}</span><i class="kpi-dot"></i></div>
      <b class="kpi-value num">${s.value}</b>
      <small>${s.hint}</small>
      <span class="signal-bar" role="img" aria-label="${r(s.aria)}"><i style="width:${s.width.toFixed(1)}%"></i></span>
    </div>`).join("")}function ka(t,e){let s=[1,3,7].map(m=>({d:m,label:m===1?"近 1 天":`近 ${m} 天`,selected:Number(e.filter.days)===m,data:t.windows?.[m]||null})),n=Math.max(...s.map(m=>m.data?.winRate||0),.01),i=t.momentum?.winRateDelta||0,o=t.momentum?.top4RateDelta||0,c=t.momentum?.avgPlaceDelta||0,d=i>.002?"短期升温":i<-.002?"短期降温":"保持稳定";return`
  <section class="panel performance-panel" aria-labelledby="perf-heading">
    <div class="panel-head">
      <div><h2 id="perf-heading">近期表现</h2><p>不同时间窗口的登顶率，看清短期势头</p></div>
      <span class="mood-chip mood-${i>.002?"up":i<-.002?"down":"flat"}">${d}</span>
    </div>
    <div class="window-grid">
      ${s.map(m=>{let u=m.data?.winRate??null,h=m.data?.top4Rate,v=m.data?.avgPlace;return`
          <div class="window-col ${m.selected?"is-selected":""}">
            <span class="window-label">${m.label}${m.selected?"<i>当前</i>":""}</span>
            <b class="window-value num">${u!=null?f(u,1):"—"}</b>
            <span class="window-bar"><i style="width:${u!=null?P(u/n*100,4,100).toFixed(1):0}%"></i></span>
            <span class="window-sub">前四 ${h!=null?f(h,1):"—"} · 均名 ${v!=null?k(v,2):"—"}</span>
          </div>`}).join("")}
    </div>
    <div class="momentum-card">
      <div class="momentum-main">
        <span class="momentum-title">${l("bolt",14)} 短期动量</span>
        <span class="momentum-desc">近 1 日对比近 3 日</span>
      </div>
      <div class="momentum-values">
        <span><small>登顶率</small><b class="num ${Math.abs(i)<5e-5?"":i>=0?"positive":"negative"}">${Math.abs(i)<5e-5?"0.00%":j(i,2)}</b></span>
        <span><small>前四率</small><b class="num ${Math.abs(o)<5e-5?"":o>=0?"positive":"negative"}">${Math.abs(o)<5e-5?"0.00%":j(o,2)}</b></span>
        <span><small>平均名次</small><b class="num ${Math.abs(c)<.005?"":c<=0?"positive":"negative"}">${Math.abs(c)<.005?"0.00":Q(c,2)}</b></span>
      </div>
    </div>
    <div id="unit-history-wrap" class="history-wrap" aria-live="polite"><div class="history-empty"><span class="spinner small"></span><span>正在读取近 7 日平均名次走势…</span></div></div>
  </section>`}function Sa(t,e){let s=e.hotItems?.[t]||[];if(!s.length)return'<section class="panel"><h2 class="panel-title">推荐出装</h2><p class="panel-empty">当前数据源暂未提供这位英雄的热门装备。</p></section>';let n=s.slice(0,6);return`
  <section class="panel items-panel" aria-labelledby="items-heading">
    <div class="panel-head">
      <div><h2 id="items-heading">推荐出装</h2><p>${e.filter?.rank==="platinum"&&Number(e.filter?.days)===3?"按玩家携带率排序的热门装备，点击查看装备详情":"全站默认口径（铂金+ · 近 3 天）的热门装备，点击查看详情"}</p></div>
      <span class="panel-note">TOP ${n.length}</span>
    </div>
    <div class="hot-items-grid">
      ${n.map((o,c)=>{let d=a.itemById.get(o);return d?`<button class="hot-item" type="button" data-action="open-item" data-item-id="${r(o)}" aria-label="查看装备 ${r(d.name)} 的详情">
            <span class="hot-item-rank num">${String(c+1).padStart(2,"0")}</span>
            ${N(o,{size:44})}
            <span class="hot-item-name">${r(d.name)}</span>
          </button>`:""}).join("")}
    </div>
    <div id="unit-builds-wrap" class="unit-builds-wrap" aria-live="polite"><div class="history-empty"><span class="spinner small"></span><span>正在读取热门三件套组合…</span></div></div>
    <p class="panel-footnote">数据口径：热门单件为全站默认口径（铂金+ · 近 3 天）；三件套与近 7 日走势来自单英雄详情管线，跟随当前段位与时间筛选。装备选择请结合来牌与对手阵容灵活调整。</p>
  </section>`}function xa(t){return`
  <a class="unit-comp-row" href="#/comp/${encodeURIComponent(t.id)}" aria-label="${r(t.title)}，前四率 ${f(t.top4Rate,1)}">
    <span class="unit-comp-main">
      <span class="unit-comp-title">${C(t.tier,"sm")}<b>${r(t.title)}</b></span>
      <small>${r(t.leveling)} · ${t.units.length} 人成型</small>
    </span>
    <span class="unit-comp-stats"><span><small>前四</small><b class="num">${f(t.top4Rate,1)}</b></span><span><small>均名</small><b class="num">${k(t.avgPlace,2)}</b></span></span>
    ${l("chevronRight",16,"muted-ico")}
  </a>`}function La(t){let e=t.stats||{},s=(i,o=0)=>i==null?"—":Number(i).toFixed(o);return`<div class="stats-grid">${[["生命值",s(e.hp)],["法力值",e.mana!=null?`${s(e.initialMana)} / ${s(e.mana)}`:"—"],["护甲",s(e.armor)],["魔抗",s(e.magicResist)],["攻击力",s(e.attackDamage)],["攻速",s(e.attackSpeed,2)],["攻击距离",e.range!=null?`${s(e.range)} 格`:"—"],["定位",t.roleLabel||"—"]].map(([i,o])=>`<div><span>${r(i)}</span><b class="num">${r(o)}</b></div>`).join("")}</div>`}function Le(t){let e=new Date(t);return`${e.getMonth()+1}/${e.getDate()}`}function Ra(t){let e=(t||[]).filter(A=>Number.isFinite(A.avgPlace)&&A.avgPlace>0),s=e.slice(-7);if(s.length<2)return`<div class="history-empty">${l("clock",14)}<span>数据源暂时只返回了 ${e.length} 个历史数据点，不足以绘制走势图；上方滚动窗口仍然有效。</span></div>`;let n=340,i=104,o=10,c=14,d=s.map(A=>A.avgPlace),p=Math.min(...d),m=Math.max(...d),u=Math.max(.12,m-p);p-=u*.18,m+=u*.18;let h=(n-o*2)/(s.length-1),v=s.map((A,tt)=>[o+tt*h,c+(A.avgPlace-p)/(m-p)*(i-c*2)]),$=v.map((A,tt)=>`${tt?"L":"M"}${A[0].toFixed(1)} ${A[1].toFixed(1)}`).join(" "),g=`${$} L${v[v.length-1][0].toFixed(1)} ${i-4} L${v[0][0].toFixed(1)} ${i-4} Z`,R=s[0].avgPlace,b=s[s.length-1].avgPlace,w=b-R,y=w<=0,E=y?"#D5FF52":"#FF8C9E";return`
  <div class="history-chart">
    <div class="history-chart-head">
      <div><b>${l("trendUp",13)} 近 ${s.length} 日平均名次</b><span>按当前段位筛选 · 曲线向上 = 名次变好</span></div>
      <span class="mood-chip ${y?"mood-up":"mood-down"}">${k(R,2)} → ${k(b,2)}（${Q(w,2)}）</span>
    </div>
    <svg viewBox="0 0 ${n} ${i}" role="img" aria-label="近 ${s.length} 日平均名次走势，从 ${k(R,2)} 到 ${k(b,2)}">
      <defs><linearGradient id="unitHistoryFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${E}" stop-opacity=".22"/><stop offset="1" stop-color="${E}" stop-opacity="0"/></linearGradient></defs>
      <line x1="${o}" y1="${i-4}" x2="${n-o}" y2="${i-4}" stroke="rgba(255,255,255,.08)" stroke-dasharray="2 4"/>
      <path d="${g}" fill="url(#unitHistoryFill)"/>
      <path d="${$}" fill="none" stroke="${E}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${v.map((A,tt)=>`<circle cx="${A[0].toFixed(1)}" cy="${A[1].toFixed(1)}" r="${tt===v.length-1?3.4:2.2}" fill="${tt===v.length-1?E:"#0D1420"}" stroke="${E}" stroke-width="1.6"/>`).join("")}
    </svg>
    <div class="trend-axis"><span>${r(Le(s[0].t))} · ${k(s[0].avgPlace,2)}</span><span>${r(Le(s[s.length-1].t))} · ${k(s[s.length-1].avgPlace,2)}</span></div>
    <p class="chart-note">数据来自 MetaTFT unit_trends 每日数据；该接口仅响应段位筛选，时间窗口固定看最近 ${s.length} 个自然日。</p>
  </div>`}function Ca(t){let e=t.builds||[];return e.length?`
  <div class="combo-panel">
    <div class="combo-head"><b>${l("layers",14)} 热门三件套</b><span>单英雄管线 · 按出现场次排序 · 样本 ≥ ${D(t.minBuildCount)} 场</span></div>
    <div class="combo-list">
      ${e.slice(0,4).map(s=>`<div class="combo-row">
            <div class="combo-icons">${s.itemIds.map(n=>`<button type="button" class="combo-icon" data-action="open-item" data-item-id="${r(n)}" aria-label="查看装备 ${r(a.itemById.get(n)?.name||"")}">${N(n,{size:32})}</button>`).join("")}</div>
            <div class="combo-info"><b>${s.itemIds.map(n=>r(a.itemById.get(n)?.name||"")).join(" + ")}</b><small>${D(s.total)} 场 · 前四 ${f(s.top4Rate,1)} · 登场 ${f(s.pickRate,1)}</small></div>
            <div class="combo-avg"><b class="num">${k(s.avgPlace,2)}</b><small>均名</small></div>
          </div>`).join("")}
    </div>
  </div>`:`<div class="history-empty">${l("info",14)}<span>这个筛选范围下三件套样本不足，暂不展示组合排名；可参考上方热门单件。</span></div>`}function Ma(t,e){let s=e.id,n=mt("units",s),i=a.compare.includes(s),o=`data-action="share" data-share-path="/hero/${encodeURIComponent(s)}" data-share-title="${r(`${t.name} · 英雄强度`)}" data-share-text="${r(`${t.name}：登顶率 ${f(e.winRate,1)}，前四率 ${f(e.top4Rate,1)}，平均名次 ${k(e.avgPlace,2)}。来自弈势的实时云顶数据。`)}"`;return`
  <div class="detail-action-bar">
    <button class="bar-btn ${n?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="units" data-fav-id="${r(s)}" aria-label="${n?"取消收藏英雄":"收藏英雄"}" aria-pressed="${n}">
      ${n?Z("star",20):l("star",20)}<span>${n?"已收藏":"收藏"}</span>
    </button>
    ${i?`<a class="btn btn-primary bar-main" href="#/compare">${l("compare",18)} 查看对比 <span class="num">(${a.compare.length})</span></a>`:`<button class="btn btn-primary bar-main" type="button" data-action="toggle-compare" data-unit-id="${r(s)}">${l("plus",18)} 加入对比</button>`}
    <button class="bar-btn" type="button" ${o} aria-label="分享这位英雄的数据">${l("share",20)}<span>分享</span></button>
  </div>`}function Re(t){let e=t.params.id,s=a.championById.get(e),n=a.snapshot?.units.find(p=>p.id===e);if(!s||!n)return`
      
      <div class="view detail-missing">
        <div class="detail-topbar detail-topbar-plain"><a class="icon-btn glass" href="#/heroes" aria-label="返回英雄榜">${l("chevronLeft",20)}</a></div>
        ${H({iconName:"search",title:"没有找到这位英雄",text:"数据版本可能已更新，去英雄榜看看当前赛季的英雄。",actionHtml:'<a class="btn btn-primary" href="#/heroes">返回英雄榜</a>'})}
      </div>`;let i=a.snapshot,o=ya(s),c=i.comps.filter(p=>p.units.includes(e)).sort((p,m)=>m.score-p.score).slice(0,3),d=i.comps.filter(p=>p.units.includes(e)).length;return`
  <div class="view detail-page hero-detail">
    <section class="unit-hero" aria-labelledby="unit-name">
      <img class="unit-hero-art" src="${r(s.splash)}" width="720" height="405" alt="" fetchpriority="high" decoding="async">
      <div class="unit-hero-shade"></div>
      <div class="detail-topbar">
        <a class="icon-btn glass" href="#/heroes" aria-label="返回英雄榜">${l("chevronLeft",20)}</a>
        <button class="icon-btn glass" type="button" data-action="share" data-share-path="/hero/${encodeURIComponent(e)}" data-share-title="${r(`${s.name} · 英雄强度`)}" data-share-text="${r(`${s.name}：登顶率 ${f(n.winRate,1)}，前四率 ${f(n.top4Rate,1)}。来自弈势的实时云顶数据。`)}" aria-label="分享">${l("share",19)}</button>
      </div>
      <div class="unit-hero-content">
        <div class="unit-kicker"><span class="cost-text cost-text-${s.cost}">${s.cost} 费</span><span>${r(s.roleLabel)}</span><span class="unit-kicker-sep"></span><span>${r(i.patch.label)} · ${r(i.filter.rankLabel)}</span></div>
        <div class="unit-title-line"><h1 id="unit-name">${r(s.name)}</h1>${C(n.tier,"lg")}</div>
        <div class="unit-traits">${o.map(p=>lt(p,{showCount:!1})).join("")}</div>
      </div>
    </section>

    <div class="detail-body">
      ${F(i)}
      <div class="detail-context">
        <button class="filter-trigger" type="button" data-action="open-filter">${l("sliders",15)}<span>${r(i.filter.rankLabel)} · ${r(i.filter.daysLabel)}</span>${l("chevronDown",13)}</button>
        <button class="update-pill" type="button" data-action="open-info">${X(i)}<span class="update-time">${r(B(i.updatedAt))} 更新</span>${l("info",13)}</button>
      </div>

      <section class="kpi-grid" aria-label="核心指标">
        ${wa(n)}
      </section>
      <div class="rank-line">
        <span class="rank-line-block">${l("trophy",14)} 综合评级 <b>${n.tier}</b> 级</span>
        <span>全英雄 <b class="num">#${n.rank}</b> / ${i.units.length}</span>
        <button class="text-link" type="button" data-action="open-info">评级说明</button>
      </div>

      ${ka(n,i)}
      ${Sa(e,i)}

      <section class="panel adapt-panel" aria-labelledby="adapt-heading">
        <div class="panel-head">
          <div><h2 id="adapt-heading">适配阵容</h2><p>${d?`当前范围共有 ${d} 套高胜率阵容携带 ${r(s.name)}`:`当前范围暂无携带 ${r(s.name)} 的成型阵容`}</p></div>
        </div>
        ${c.length?`<div class="unit-comp-list">${c.map(xa).join("")}</div>`:'<p class="panel-empty">当前范围的成型阵容聚类里没有固定携带这位英雄的配方。高费英雄常作为后期拼图灵活上场，可以先参考上方出装，或调整段位 / 时间范围再看看。</p>'}
      </section>

      <section class="panel ability-panel" aria-labelledby="ability-heading">
        <div class="panel-head">
          <div><h2 id="ability-heading">英雄技能</h2><p>${r(s.ability.name||"技能详情")} · 基础属性一览</p></div>
        </div>
        ${s.ability.desc?`<p class="ability-desc">${r(s.ability.desc)}</p><p class="panel-footnote">技能文案为数据源的中文简介，具体数值与加成以游戏内为准。</p>`:""}
        ${La(s)}
      </section>

      <p class="detail-footnote">评级与强度分为弈势对当前范围数据的二次计算，不代表绝对胜率；数据每 5 分钟从 MetaTFT 公开接口同步。</p>
    </div>
    ${Ma(s,n)}
  </div>`}function Ce(t,e){let s=e.params.id,n=t.querySelector("#unit-history-wrap"),i=t.querySelector("#unit-builds-wrap");if(!n&&!i)return;let o=!1,c=new MutationObserver(()=>{(!n||!n.isConnected)&&(!i||!i.isConnected)&&(o=!0,c.disconnect())});c.observe(t,{childList:!0,subtree:!0}),oe(a.filter.days,a.filter.rank,s).then(d=>{o||(n?.isConnected&&(n.innerHTML=Ra(d.history||[])),i?.isConnected&&(i.innerHTML=Ca(d)))}).catch(d=>{console.warn("[unit-detail]",d?.message||d),!o&&(n?.isConnected&&(n.innerHTML=`<div class="history-empty">${l("clock",14)}<span>近 7 日走势暂时不可用，不影响上方实时数据。</span></div>`),i?.isConnected&&(i.innerHTML=`<div class="history-empty">${l("info",14)}<span>三件套组合暂时不可用，可参考上方热门单件。</span></div>`))})}var Ia=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]];function Ta(t=a.snapshot,e=a.ui,s=a.championById,n=a.traitById){let i=String(e.compQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),o=(t?.comps||[]).filter(p=>{if(!i.length)return!0;let m=(p.units||[]).map($=>s.get($)?.name||"").join(" "),u=(p.featured||[]).join(" "),h=(p.traits||[]).map($=>`${$.name} ${n.get($.id)?.name||""}`).join(" "),v=`${p.title} ${u} ${m} ${h}`.toLowerCase();return i.every($=>v.includes($))});o=[...o];let c=e.compSort||"score",d=(p,m)=>m.score-p.score||String(p.id).localeCompare(String(m.id));switch(c){case"top4":o.sort((p,m)=>m.top4Rate-p.top4Rate||d(p,m));break;case"win":o.sort((p,m)=>m.winRate-p.winRate||d(p,m));break;case"pick":o.sort((p,m)=>m.pickRate-p.pickRate||d(p,m));break;case"avg":o.sort((p,m)=>p.avgPlace-m.avgPlace||d(p,m));break;default:o.sort(d);break}return o}function Aa(t){let e=t.builds?.[0]?.unitId||t.units[0],s=a.championById.get(e)||a.championById.get(t.units[0]),n=(t.traits||[]).slice(0,3).map(i=>lt(i)).join("");return`
  <a class="featured-comp" href="#/comp/${encodeURIComponent(t.id)}" style="--comp-art:url('${r(s?.splash||"")}')" aria-label="本期首选阵容 ${r(t.title)}，前四率 ${f(t.top4Rate,1)}，查看详情">
    <span class="featured-art" aria-hidden="true"></span>
    <span class="featured-shade" aria-hidden="true"></span>
    <span class="featured-top">
      <span class="featured-label">${l("sparkles",14)} 本期首选</span>
      <span class="featured-rank">${C(t.tier,"sm")} <span class="num">#${String(t.rank).padStart(2,"0")}</span></span>
    </span>
    <span class="featured-body">
      <span class="featured-title">${r(t.title)}</span>
      <span class="featured-sub">${r(t.featured?.length?`核心 ${t.featured.join(" · ")}`:`${t.units.length} 人成型`)} · ${r(t.leveling)}</span>
      <span class="featured-comps">
        <span><small>前四率</small><b class="num">${f(t.top4Rate,1)}</b></span>
        <span><small>登顶率</small><b class="num">${f(t.winRate,1)}</b></span>
        <span><small>登场率</small><b class="num">${f(t.pickRate,2)}</b></span>
        <span><small>平均名次</small><b class="num">${k(t.avgPlace,2)}</b></span>
      </span>
    </span>
    <span class="featured-bottom">
      <span class="featured-units">${Vt(t.units,{max:6,size:"sm"})}</span>
      <span class="featured-go">查看运营细节 ${l("arrowRight",14)}</span>
    </span>
  </a>`}function Ba(t,e){if(!t.length)return`${l("info",15)}<span>暂时没有这类阵容，换个英雄或羁绊试试。</span>`;let s=[...t].sort((i,o)=>o.top4Rate-i.top4Rate||o.score-i.score)[0],n=[...t].sort((i,o)=>i.avgPlace-o.avgPlace||o.score-i.score)[0];return e?`${l("search",15)}<span>找到 <b>${t.length}</b> 套相关阵容<span class="insight-sub">前四率最高：${r(s.title)} ${f(s.top4Rate,1)}</span></span>`:`${l("bolt",15)}<span>${t.length} 套成型阵容 · 平均名次最好 <b>${r(n.title)}</b> <em class="num">${k(n.avgPlace,2)}</em><span class="insight-sub">前四率最高：${r(s.title)} ${f(s.top4Rate,1)}</span></span>`}function Fa(t,e){if(!t.length)return H({iconName:"search",title:"没有找到匹配的阵容",text:"可以搜索主 C 英雄名或羁绊名，比如“德莱文”“花式射手”。",actionHtml:'<button class="btn btn-soft" type="button" data-comp-reset>清空搜索</button>'});let s=t.slice(0,e),n=t.length-s.length;return`
    <div class="comp-list">${s.map((i,o)=>Pt(i,{rank:o+1})).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${s.length} / ${t.length} 套</span>
      ${n>0?`<button class="btn btn-soft load-more-btn" type="button" data-comp-more>显示更多阵容 ${l("chevronDown",16)}</button>`:`<span class="list-complete">${l("check",14)} 已到底部</span>`}
    </div>`}function Me(){let t=a.snapshot,e=a.ui,s=[...t.comps].sort((n,i)=>i.score-n.score)[0];return`
  ${U()}
  <div class="view view-enter comps-view">
    ${at({eyebrow:`COMPS · SET ${a.catalog.setNumber} · ${t.patch.label}`,title:"阵容雷达",lead:"从成型羁绊到核心出装，照着抄也能稳稳上分。"})}
    ${Y()}
    ${F(t)}
    <div id="comps-featured-wrap">
      ${s?Aa(s):""}
      <div class="featured-note">${l("users",13)} 从 ${D(t.sample)} 场对局中识别出的高胜率成型阵容</div>
    </div>
    <div class="search-row search-row-single">
      <label class="search-box" for="comp-search">
        ${l("search",18)}
        <input id="comp-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄或羁绊" value="${r(e.compQuery)}" aria-label="搜索阵容、英雄或羁绊">
        <button class="search-clear" type="button" data-comp-clear aria-label="清空搜索" ${e.compQuery?"":"hidden"}>${l("close",15)}</button>
      </label>
      <label class="select-wrap" for="comp-sort">
        <span class="sr-only">排序方式</span>
        <select id="comp-sort" class="sort-select" aria-label="阵容排序方式">
          ${Ia.map(([n,i])=>`<option value="${n}" ${e.compSort===n?"selected":""}>${i}</option>`).join("")}
        </select>
        ${l("chevronDown",14)}
      </label>
    </div>
    <div class="insight-strip" id="comp-insight"></div>
    <div class="list-heading-row"><h2 id="comps-list-heading">完整排行</h2><span class="list-summary-note" id="comp-count"></span></div>
    <div id="comp-list" aria-live="polite"></div>
    ${st(t)}
  </div>`}function Ee(t){let e=a.snapshot,s=a.ui,n=t.querySelector("#comp-search"),i=t.querySelector("[data-comp-clear]"),o=t.querySelector("#comp-sort"),c=t.querySelector("#comp-list"),d=t.querySelector("#comp-count"),p=t.querySelector("#comp-insight"),m=t.querySelector("#comps-featured-wrap"),u=t.querySelector("#comps-list-heading"),h=({fromInput:v=!1}={})=>{let $=String(a.ui.compQuery||"").trim(),g=Ta(e,a.ui,a.championById,a.traitById);c.innerHTML=Fa(g,a.ui.compLimit),d.textContent=`${g.length} 套阵容`,p.innerHTML=Ba(g,$),i&&(i.hidden=!a.ui.compQuery),m&&(m.hidden=!!$),u&&(u.textContent=$?"搜索结果":"完整排行"),v&&n&&n.setAttribute("aria-describedby","comp-insight")};n?.addEventListener("input",()=>{a.ui.compQuery=n.value,a.ui.compLimit=10,h({fromInput:!0})}),n?.addEventListener("search",()=>{a.ui.compQuery=n.value,a.ui.compLimit=10,h()}),i?.addEventListener("click",()=>{a.ui.compQuery="",a.ui.compLimit=10,n&&(n.value="",n.focus({preventScroll:!0})),h()}),o?.addEventListener("change",()=>{a.ui.compSort=o.value,a.ui.compLimit=10,a.prefs.haptics&&M(6),h()}),c?.addEventListener("click",v=>{v.target.closest("[data-comp-more]")?(a.ui.compLimit+=10,h()):v.target.closest("[data-comp-reset]")&&(a.ui.compQuery="",a.ui.compLimit=10,n&&(n.value=""),h())}),h()}function qa(t){return[{label:"前四率",value:f(t.top4Rate,1),hint:"稳定吃分能力",color:"cyan",width:P(t.top4Rate*100,4,100),featured:!0},{label:"登顶率",value:f(t.winRate,1),hint:"第 1 名占比",color:"lime",width:P(t.winRate*100*2.4,4,100)},{label:"登场率",value:f(t.pickRate,2),hint:"占全部统计对局",color:"violet",width:P(t.pickRate*100*10,4,100)},{label:"平均名次",value:k(t.avgPlace,2),hint:"数值越低越好",color:"amber",width:P((8-t.avgPlace)/7*100,4,100)}].map(s=>`
    <div class="kpi-card kpi-${s.color} ${s.featured?"kpi-featured":""}">
      <div class="kpi-head"><span>${s.label}</span><i class="kpi-dot"></i></div>
      <b class="kpi-value num">${s.value}</b><small>${s.hint}</small>
      <span class="signal-bar"><i style="width:${s.width.toFixed(1)}%"></i></span>
    </div>`).join("")}function Na(t){return`<div class="member-grid">${t.units.map(e=>{let s=a.championById.get(e);if(!s)return"";let n=t.builds?.some(i=>i.unitId===e);return`<a class="member-card ${n?"is-core":""}" href="#/hero/${encodeURIComponent(e)}" aria-label="${r(s.name)}，${s.cost} 费${n?"，核心携带":""}">
        <span class="member-avatar cost-ring-${s.cost}"><img src="${r(s.asset)}" width="54" height="54" alt="" loading="lazy" decoding="async">${n?'<i class="core-dot" title="核心携带"></i>':""}</span>
        <b>${r(s.name)}</b><small class="num">${s.cost} 费</small>
      </a>`}).join("")}</div>`}function Ha(t){return t.builds?.length?`<div class="build-list">${t.builds.slice(0,4).map(e=>{let s=a.championById.get(e.unitId);return s?`
      <div class="build-card">
        <div class="build-head">
          <a class="build-unit" href="#/hero/${encodeURIComponent(s.id)}">
            <span class="build-avatar cost-ring-${s.cost}"><img src="${r(s.asset)}" width="44" height="44" alt="${r(s.name)}" loading="lazy" decoding="async"></span>
            <span><b>${r(s.name)}</b><small>${D(e.count)} 场 · 平均名次 <em class="num">${k(e.avgPlace,2)}</em></small></span>
          </a>
          ${e.placeChange<-.02?`<span class="build-delta up">${Q(e.placeChange,2)} 名次</span>`:""}
        </div>
        <div class="build-items">
          ${e.itemIds.map(n=>{let i=a.itemById.get(n);return`<button class="build-item" type="button" data-action="open-item" data-item-id="${r(n)}" aria-label="查看装备 ${r(i?.name||"")}">
                ${N(n,{size:34})}<span>${r(i?.name||"")}</span>
              </button>`}).join("")}
        </div>
      </div>`:""}).join("")}</div>`:'<p class="panel-empty">这套阵容暂无稳定的三件套样本，可以按主 C 定位灵活分配装备。</p>'}function Da(t){let e=t.topItems||[];return e.length?`<div class="top-items-list">${e.slice(0,5).map(s=>`
    <button class="top-item-row" type="button" data-action="open-item" data-item-id="${r(s.id)}" aria-label="查看装备 ${r(a.itemById.get(s.id)?.name||"")}">
      ${N(s.id,{size:32})}
      <span class="top-item-name">${r(a.itemById.get(s.id)?.name||"")}</span>
      <span class="top-item-stat"><small>均名</small><b class="num">${k(s.avgPlace,2)}</b></span>
      ${l("chevronRight",14,"muted-ico")}
    </button>`).join("")}</div>`:'<p class="panel-empty">暂无热门装备数据。</p>'}function _a(t){return`<div class="trait-grid">${t.traits.map(e=>{let s=a.traitById.get(e.id);return s?`<div class="trait-row-card ${e.isUnique?"is-unique":""}">
        <span class="trait-row-icon"><img src="${r(s.icon)}" width="28" height="28" alt="" loading="lazy" decoding="async"></span>
        <span class="trait-row-text"><b>${r(s.name)}</b><small>${e.isUnique?"独特羁绊":e.units?`${e.units} 人激活`:"已激活"}</small></span>
        ${e.units?`<span class="trait-count-badge num">${e.units}</span>`:""}
      </div>`:""}).join("")}</div>`}function ja(t){let e=t.builds?.[0]?.unitId||t.units[0],s=a.championById.get(e),n=t.builds?.find(c=>c.unitId===e)||t.builds?.[0],i=n?n.itemIds.map(c=>a.itemById.get(c)?.name).filter(Boolean).join(" + "):"",o=t.traits.find(c=>!c.isUnique&&c.units)||t.traits[0];return`
  <div class="summary-card">
    <div class="summary-card-title">${l("book",15)} 一眼看懂这套阵容</div>
    <ul>
      <li>${l("target",14)}<span><b>核心：</b>${r(s?.name||"主 C")}${i?`，热门三件套为 ${r(i)}`:"，按对局装备灵活选择"}。</span></li>
      <li>${l("users",14)}<span><b>成型：</b>${t.units.length} 人口${o?`，核心羁绊 ${r(o.name)}${o.units?`（${o.units} 人）`:""}`:""}，平均名次 <b class="num">${k(t.avgPlace,2)}</b>。</span></li>
      <li>${l("clock",14)}<span><b>节奏：</b>${r(t.leveling)}；当前范围登场率 <b class="num">${f(t.pickRate,2)}</b>，前四率 <b class="num">${f(t.top4Rate,1)}</b>。</span></li>
    </ul>
  </div>`}function Ua(t){let e=mt("comps",t.id),s=`data-action="share" data-share-path="/comp/${encodeURIComponent(t.id)}" data-share-title="${r(t.title)}" data-share-text="${r(`${t.title}：前四率 ${f(t.top4Rate,1)}，登顶率 ${f(t.winRate,1)}，平均名次 ${k(t.avgPlace,2)}。来自弈势的云顶阵容雷达。`)}"`;return`
  <div class="detail-action-bar">
    <button class="bar-btn ${e?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="comps" data-fav-id="${r(t.id)}" aria-label="${e?"取消收藏阵容":"收藏阵容"}" aria-pressed="${e}">
      ${e?Z("star",20):l("star",20)}<span>${e?"已收藏":"收藏"}</span>
    </button>
    <a class="btn btn-primary bar-main" href="#/comps">${l("comps",18)} 全部阵容</a>
    <button class="bar-btn" type="button" ${s} aria-label="分享这套阵容">${l("share",20)}<span>分享</span></button>
  </div>`}function Ie(t){let e=a.snapshot?.comps.find(m=>m.id===t.params.id);if(!e)return`
      <div class="view detail-missing">
        <div class="detail-topbar detail-topbar-plain"><a class="icon-btn glass" href="#/comps" aria-label="返回阵容雷达">${l("chevronLeft",20)}</a></div>
        ${H({iconName:"comps",title:"没有找到这套阵容",text:"阵容聚类会随版本和筛选范围变化，去阵容雷达看看当前的成型阵容。",actionHtml:'<a class="btn btn-primary" href="#/comps">返回阵容雷达</a>'})}
      </div>`;let s=a.snapshot,n=e.builds?.[0]?.unitId||e.units[0],i=a.championById.get(n)||a.championById.get(e.units[0]),o=e.trends?.[0]?.avgPlace,c=e.trends?.[e.trends.length-1]?.avgPlace,d=o!=null&&c!=null?`${k(o,2)} → ${k(c,2)}`:"",p=o!=null&&c!=null&&c<=o;return`
  <div class="view detail-page comp-detail">
    <section class="comp-hero" style="--comp-art:url('${r(i?.splash||"")}')" aria-labelledby="comp-title">
      <span class="comp-hero-art" aria-hidden="true"></span>
      <span class="comp-hero-shade" aria-hidden="true"></span>
      <div class="detail-topbar">
        <a class="icon-btn glass" href="#/comps" aria-label="返回阵容雷达">${l("chevronLeft",20)}</a>
        <button class="icon-btn glass" type="button" data-action="share" data-share-path="/comp/${encodeURIComponent(e.id)}" data-share-title="${r(e.title)}" data-share-text="${r(`${e.title}：前四率 ${f(e.top4Rate,1)}，登顶率 ${f(e.winRate,1)}。`)}" aria-label="分享阵容">${l("share",19)}</button>
      </div>
      <div class="comp-hero-content">
        <div class="unit-kicker"><span>阵容雷达</span><span class="unit-kicker-sep"></span><span>第 ${e.rank} 名 / ${s.comps.length} 套</span><span class="unit-kicker-sep"></span><span>${r(s.patch.label)}</span></div>
        <div class="comp-title-line"><h1 id="comp-title">${r(e.title)}</h1>${C(e.tier,"lg")}</div>
        <div class="comp-subline">${r(e.featured?.length?`核心 ${e.featured.join(" · ")}`:"成型阵容")}<span>·</span>${e.units.length} 人口<span>·</span>${r(e.leveling)}</div>
        <div class="unit-traits">${e.traits.slice(0,4).map(m=>lt(m)).join("")}</div>
      </div>
    </section>

    <div class="detail-body">
      ${F(s)}
      <div class="detail-context">
        <button class="filter-trigger" type="button" data-action="open-filter">${l("sliders",15)}<span>${r(s.filter.rankLabel)} · ${r(s.filter.daysLabel)}</span>${l("chevronDown",13)}</button>
        <button class="update-pill" type="button" data-action="open-info">${X(s)}<span class="update-time">${r(B(s.updatedAt))} 更新</span>${l("info",13)}</button>
      </div>

      <section class="kpi-grid" aria-label="阵容核心指标">${qa(e)}</section>
      ${ja(e)}

      <section class="panel members-panel" aria-labelledby="members-heading">
        <div class="panel-head">
          <div><h2 id="members-heading">阵容成员</h2><p>${e.units.length} 人成型 · 带光点的为核心装备携带者，点击可查看英雄</p></div>
        </div>
        ${Na(e)}
      </section>

      <section class="panel builds-panel" aria-labelledby="builds-heading">
        <div class="panel-head">
          <div><h2 id="builds-heading">核心出装</h2><p>这套阵容中实际出现最多的三件套</p></div>
          <span class="panel-note">按场次排序</span>
        </div>
        ${Ha(e)}
      </section>

      <div class="comp-detail-grid">
        <section class="panel top-items-panel" aria-labelledby="top-items-heading">
          <div class="panel-head"><div><h2 id="top-items-heading">热门装备</h2><p>阵容内携带最多的装备</p></div></div>
          ${Da(e)}
        </section>
        <section class="panel traits-panel" aria-labelledby="comp-traits-heading">
          <div class="panel-head"><div><h2 id="comp-traits-heading">羁绊构成</h2><p>已激活的羁绊与独特羁绊</p></div></div>
          ${_a(e)}
        </section>
      </div>

      ${e.trends?.length>=2?`<section class="panel trend-panel" aria-labelledby="comp-trend-heading">
        <div class="panel-head">
          <div><h2 id="comp-trend-heading">近 ${e.trends.length} 日走势</h2><p>平均名次 · 数值越低越好，曲线向上代表走强</p></div>
          <span class="mood-chip ${p?"mood-up":"mood-down"}">${d}</span>
        </div>
        ${$e(e.trends)}
      </section>`:""}

      <p class="detail-footnote">阵容由 MetaTFT 对真实对局进行聚类得到，成员、装备和羁绊均可能在实战中灵活调整；平均名次与胜率仅反映当前筛选范围内的历史表现。</p>
    </div>
    ${Ua(e)}
  </div>`}function Te(){}var Va=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]],Ka=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]],Qa=[["all","全部"],["regular","常规羁绊"],["unique","独特羁绊"]],za=[["completed","成装"],["special","特殊"],["emblem","纹章"],["component","散件"]];function Ae(t,e,s="score"){let n=[...t],i=(o,c)=>c.score-o.score||String(o.id).localeCompare(String(c.id));switch(e){case"top4":n.sort((o,c)=>c.top4Rate-o.top4Rate||i(o,c));break;case"win":n.sort((o,c)=>c.winRate-o.winRate||i(o,c));break;case"pick":n.sort((o,c)=>c.pickRate-o.pickRate||i(o,c));break;case"avg":n.sort((o,c)=>o.avgPlace-c.avgPlace||i(o,c));break;default:n.sort((o,c)=>c[s]-o[s]||i(o,c))}return n}function Ga(t=a.snapshot,e=a.ui,s=a.itemById){let n=String(e.itemQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),i=(t?.items||[]).filter(o=>{let c=s.get(o.id);if(e.itemCategory&&e.itemCategory!=="all"&&o.category!==e.itemCategory)return!1;if(!n.length)return!0;let d=`${c?.name||""} ${z[o.category]||""} ${o.id}`.toLowerCase();return n.every(p=>d.includes(p))});return Ae(i,e.itemSort)}function Wa(t=a.snapshot,e=a.ui,s=a.traitById){let n=String(e.traitQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),i=e.traitKind||"regular",o=(t?.traitSummary||[]).filter(c=>{let d=s.get(c.id);if(i==="regular"&&c.isUnique||i==="unique"&&!c.isUnique)return!1;if(!n.length)return!0;let p=`${d?.name||""} ${c.id} ${c.isUnique?"独特":"常规"}`.toLowerCase();return n.every(m=>p.includes(m))});return Ae(o,e.traitSort||"score")}function Ya(t,e){let s=a.itemById.get(t.id);return s?`
  <article class="item-row data-row tier-row-${String(t.tier).toLowerCase()}">
    <button class="data-row-link" type="button" data-action="open-item" data-item-id="${r(t.id)}" aria-label="${r(s.name)}，${z[t.category]||""}，前四率 ${f(t.top4Rate,1)}，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="item-art">${N(t.id,{size:46})}</span>
      <span class="data-row-body">
        <span class="data-row-title"><b>${r(s.name)}</b>${C(t.tier,"sm")}<span class="cat-tag">${r(z[t.category]||"")}</span></span>
        <span class="data-row-sub">登场 ${f(t.pickRate,1)}<span class="dot-sep">·</span>均名 ${k(t.avgPlace,2)}</span>
      </span>
      <span class="data-row-metrics">
        <span><small>前四</small><b class="num">${f(t.top4Rate,1)}</b></span>
        <span><small>登顶</small><b class="num">${f(t.winRate,1)}</b></span>
      </span>
      <span class="row-chev">${l("chevronRight",16)}</span>
    </button>
  </article>`:""}function Za(t,e){let s=a.traitById.get(t.id);return s?`
  <article class="trait-row data-row tier-row-${String(t.tier).toLowerCase()}">
    <button class="data-row-link" type="button" data-action="open-trait" data-trait-id="${r(t.id)}" aria-label="${r(s.name)}，最佳 ${t.units||"—"} 人档位，前四率 ${f(t.top4Rate,1)}，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="trait-art"><img src="${r(s.icon)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
      <span class="data-row-body">
        <span class="data-row-title"><b>${r(s.name)}</b>${C(t.tier,"sm")}<span class="cat-tag">${t.isUnique?"独特":`${t.units||"—"} 人`}</span></span>
        <span class="data-row-sub">登场 ${f(t.pickRate,1)}<span class="dot-sep">·</span>均名 ${k(t.avgPlace,2)}</span>
      </span>
      <span class="data-row-metrics">
        <span><small>前四</small><b class="num">${f(t.top4Rate,1)}</b></span>
        <span><small>登顶</small><b class="num">${f(t.winRate,1)}</b></span>
      </span>
      <span class="row-chev">${l("chevronRight",16)}</span>
    </button>
  </article>`:""}function Xa(t,e){if(!t.length)return`${l("info",15)}<span>这个分类下暂时没有符合条件的装备。</span>`;let s=[...t].sort((o,c)=>c.top4Rate-o.top4Rate||c.score-o.score)[0],n=a.itemById.get(s.id),i=e==="all"?"全部装备":`${z[e]||""}榜`;return`${l("bolt",15)}<span>${i}前四率最高：<b>${r(n?.name||"")}</b> <em class="num">${f(s.top4Rate,1)}</em><span class="insight-sub">共 ${t.length} 件 · 登场率 ${f(s.pickRate,1)} · 均名 ${k(s.avgPlace,2)}</span></span>`}function Ja(t,e){if(!t.length)return`${l("info",15)}<span>没有找到符合条件的羁绊。</span>`;let s=[...t].sort((o,c)=>c.top4Rate-o.top4Rate||c.score-o.score)[0],n=a.traitById.get(s.id),i=e==="unique"?"独特羁绊":e==="regular"?"常规羁绊":"羁绊";return`${l("bolt",15)}<span>${i}前四率最高：<b>${r(n?.name||"")}</b> <em class="num">${f(s.top4Rate,1)}</em><span class="insight-sub">${s.units?`最佳 ${s.units} 人档位`:"最佳档位"} · 共 ${t.length} 个 · 已过滤低样本档位</span></span>`}function ts(t,e){if(!t.length)return H({iconName:"search",title:"没有找到匹配的装备",text:"试试“无尽”“水银”等装备名，或者切回全部分类。",actionHtml:'<button class="btn btn-soft" type="button" data-item-reset>重置装备筛选</button>'});let s=t.slice(0,e);return`
    <div class="data-list">${s.map((n,i)=>Ya(n,i+1)).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${s.length} / ${t.length} 件</span>
      ${t.length>s.length?`<button class="btn btn-soft load-more-btn" type="button" data-item-more>显示更多装备 ${l("chevronDown",16)}</button>`:`<span class="list-complete">${l("check",14)} 已到底部</span>`}
    </div>`}function es(t,e){if(!t.length)return H({iconName:"search",title:"没有找到匹配的羁绊",text:"试试“法师”“护卫”等羁绊名，或者切换羁绊类型。",actionHtml:'<button class="btn btn-soft" type="button" data-trait-reset>重置羁绊筛选</button>'});let s=t.slice(0,e);return`
    <div class="data-list">${s.map((n,i)=>Za(n,i+1)).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${s.length} / ${t.length} 个</span>
      ${t.length>s.length?`<button class="btn btn-soft load-more-btn" type="button" data-trait-more>显示更多羁绊 ${l("chevronDown",16)}</button>`:`<span class="list-complete">${l("check",14)} 已到底部</span>`}
    </div>`}function Be(){let t=a.snapshot,e=a.ui,s=e.itemTab==="traits"?"traits":"items",n={all:t.items.length};for(let i of t.items)n[i.category]=(n[i.category]||0)+1;return`
  ${U()}
  <div class="view view-enter items-view">
    ${at({eyebrow:`LIBRARY · SET ${a.catalog.setNumber} · ${t.patch.label}`,title:"装备与羁绊",lead:"装备决定上限，羁绊决定体系。找到真正的版本答案。"})}
    ${Y()}
    ${F(t)}
    <div class="segmented-tabs" role="tablist" aria-label="资料类型">
      <button id="items-tab" class="seg-tab ${s==="items"?"is-active":""}" type="button" role="tab" aria-selected="${s==="items"}" aria-controls="items-panel" tabindex="${s==="items"?0:-1}" data-data-tab="items">${l("items",17)} 装备强度 <small>${t.items.length}</small></button>
      <button id="traits-tab" class="seg-tab ${s==="traits"?"is-active":""}" type="button" role="tab" aria-selected="${s==="traits"}" aria-controls="traits-panel" tabindex="${s==="traits"?0:-1}" data-data-tab="traits">${l("layers",17)} 羁绊强度 <small>${t.traitSummary.length}</small></button>
    </div>

    <section id="items-panel" role="tabpanel" aria-labelledby="items-tab" ${s==="items"?"":"hidden"}>
      <div class="search-row">
        <label class="search-box" for="item-search">
          ${l("search",18)}
          <input id="item-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索装备，如：无尽、水银" value="${r(e.itemQuery)}" aria-label="搜索装备">
          <button class="search-clear" type="button" data-item-clear aria-label="清空装备搜索" ${e.itemQuery?"":"hidden"}>${l("close",15)}</button>
        </label>
        <label class="select-wrap" for="item-sort">
          <span class="sr-only">装备排序方式</span>
          <select id="item-sort" class="sort-select" aria-label="装备排序方式">
            ${Va.map(([i,o])=>`<option value="${i}" ${e.itemSort===i?"selected":""}>${o}</option>`).join("")}
          </select>
          ${l("chevronDown",14)}
        </label>
      </div>
      <div class="cost-row category-row" role="group" aria-label="按装备类型筛选">
        <button class="cost-chip ${e.itemCategory==="all"?"is-active":""}" type="button" data-item-category="all" aria-pressed="${e.itemCategory==="all"}">全部 <small>${n.all}</small></button>
        ${za.map(([i,o])=>`<button class="cost-chip ${e.itemCategory===i?"is-active":""}" type="button" data-item-category="${i}" aria-pressed="${e.itemCategory===i}">${r(o)} <small>${n[i]||0}</small></button>`).join("")}
      </div>
      <div class="insight-strip" id="item-insight"></div>
      <div class="list-summary"><span id="item-count"></span><span class="list-summary-note">点击装备查看热门携带英雄</span></div>
      <div id="item-list" aria-live="polite"></div>
    </section>

    <section id="traits-panel" role="tabpanel" aria-labelledby="traits-tab" ${s==="traits"?"":"hidden"}>
      <div class="search-row">
        <label class="search-box" for="trait-search">
          ${l("search",18)}
          <input id="trait-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索羁绊，如：护卫、法师" value="${r(e.traitQuery)}" aria-label="搜索羁绊">
          <button class="search-clear" type="button" data-trait-clear aria-label="清空羁绊搜索" ${e.traitQuery?"":"hidden"}>${l("close",15)}</button>
        </label>
        <label class="select-wrap" for="trait-sort">
          <span class="sr-only">羁绊排序方式</span>
          <select id="trait-sort" class="sort-select" aria-label="羁绊排序方式">
            ${Ka.map(([i,o])=>`<option value="${i}" ${(e.traitSort||"score")===i?"selected":""}>${o}</option>`).join("")}
          </select>
          ${l("chevronDown",14)}
        </label>
      </div>
      <div class="cost-row category-row" role="group" aria-label="按羁绊类型筛选">
        ${Qa.map(([i,o])=>`<button class="cost-chip ${(e.traitKind||"regular")===i?"is-active":""}" type="button" data-trait-kind="${i}" aria-pressed="${(e.traitKind||"regular")===i}">${r(o)}</button>`).join("")}
      </div>
      <div class="insight-strip" id="trait-insight"></div>
      <div class="list-summary"><span id="trait-count"></span><span class="list-summary-note">展示各羁绊的最佳档位</span></div>
      <div id="trait-list" aria-live="polite"></div>
    </section>

    ${st(t)}
  </div>`}function Fe(t){let e=a.snapshot,s=a.ui,n=[...t.querySelectorAll("[data-data-tab]")],i={items:t.querySelector("#items-panel"),traits:t.querySelector("#traits-panel")},o=(x,{focus:I=!1}={})=>{let O=x==="traits"?"traits":"items";a.ui.itemTab=O;for(let V of n){let Rt=V.dataset.dataTab===O;V.classList.toggle("is-active",Rt),V.setAttribute("aria-selected",String(Rt)),V.tabIndex=Rt?0:-1,Rt&&I&&V.focus({preventScroll:!0})}for(let V of Object.keys(i))i[V]&&(i[V].hidden=V!==O)},c=t.querySelector(".segmented-tabs");c?.addEventListener("click",x=>{let I=x.target.closest("[data-data-tab]");I&&(o(I.dataset.dataTab),a.prefs.haptics&&M(6))}),c?.addEventListener("keydown",x=>{if(x.key!=="ArrowLeft"&&x.key!=="ArrowRight")return;x.preventDefault();let I=n.findIndex(V=>V.dataset.dataTab===a.ui.itemTab),O=n[(I+(x.key==="ArrowRight"?1:n.length-1))%n.length];o(O.dataset.dataTab,{focus:!0})}),o(s.itemTab);let d=t.querySelector("#item-search"),p=t.querySelector("#item-sort"),m=t.querySelector("[data-item-clear]"),u=t.querySelector('[aria-label="按装备类型筛选"]'),h=t.querySelector("#item-list"),v=t.querySelector("#item-count"),$=t.querySelector("#item-insight"),g=()=>{let x=Ga(e,a.ui,a.itemById);h.innerHTML=ts(x,a.ui.itemLimit),v.textContent=`${x.length} 件装备`,$.innerHTML=Xa(x,a.ui.itemCategory),m&&(m.hidden=!a.ui.itemQuery),d&&(d.value=a.ui.itemQuery),p&&(p.value=a.ui.itemSort),u?.querySelectorAll("[data-item-category]").forEach(I=>{let O=I.dataset.itemCategory===a.ui.itemCategory;I.classList.toggle("is-active",O),I.setAttribute("aria-pressed",String(O))})};d?.addEventListener("input",()=>{a.ui.itemQuery=d.value,a.ui.itemLimit=12,g()}),m?.addEventListener("click",()=>{a.ui.itemQuery="",a.ui.itemLimit=12,g(),d?.focus({preventScroll:!0})}),p?.addEventListener("change",()=>{a.ui.itemSort=p.value,a.ui.itemLimit=12,a.prefs.haptics&&M(6),g()}),u?.addEventListener("click",x=>{let I=x.target.closest("[data-item-category]");I&&(a.ui.itemCategory=I.dataset.itemCategory,a.ui.itemLimit=12,a.prefs.haptics&&M(6),g())}),h?.addEventListener("click",x=>{x.target.closest("[data-item-more]")?(a.ui.itemLimit+=12,g()):x.target.closest("[data-item-reset]")&&(a.ui.itemCategory="all",a.ui.itemQuery="",a.ui.itemLimit=12,g())});let R=t.querySelector("#trait-search"),b=t.querySelector("#trait-sort"),w=t.querySelector("[data-trait-clear]"),y=t.querySelector('[aria-label="按羁绊类型筛选"]'),E=t.querySelector("#trait-list"),A=t.querySelector("#trait-count"),tt=t.querySelector("#trait-insight"),it=()=>{let x=Wa(e,a.ui,a.traitById);E.innerHTML=es(x,a.ui.traitLimit),A.textContent=`${x.length} 个羁绊`,tt.innerHTML=Ja(x,a.ui.traitKind||"regular"),w&&(w.hidden=!a.ui.traitQuery),R&&(R.value=a.ui.traitQuery),b&&(b.value=a.ui.traitSort||"score"),y?.querySelectorAll("[data-trait-kind]").forEach(I=>{let O=I.dataset.traitKind===(a.ui.traitKind||"regular");I.classList.toggle("is-active",O),I.setAttribute("aria-pressed",String(O))})};R?.addEventListener("input",()=>{a.ui.traitQuery=R.value,a.ui.traitLimit=12,it()}),w?.addEventListener("click",()=>{a.ui.traitQuery="",a.ui.traitLimit=12,it(),R?.focus({preventScroll:!0})}),b?.addEventListener("change",()=>{a.ui.traitSort=b.value,a.ui.traitLimit=12,a.prefs.haptics&&M(6),it()}),y?.addEventListener("click",x=>{let I=x.target.closest("[data-trait-kind]");I&&(a.ui.traitKind=I.dataset.traitKind,a.ui.traitLimit=12,a.prefs.haptics&&M(6),it())}),E?.addEventListener("click",x=>{x.target.closest("[data-trait-more]")?(a.ui.traitLimit+=12,it()):x.target.closest("[data-trait-reset]")&&(a.ui.traitKind="regular",a.ui.traitQuery="",a.ui.traitLimit=12,it())}),g(),it()}function Pe(t){let e=a.itemById.get(t),s=a.snapshot,n=s?.items?.find(u=>u.id===t)||null;if(!e){S("未找到这件装备的信息",{tone:"warn"});return}let i=new Map((s?.units||[]).map(u=>[u.id,u])),o=(s?.itemHolders?.[t]||[]).map(u=>a.championById.get(u)).filter(Boolean).slice(0,6),c=(e.composition||[]).filter(Boolean),d=c.map(u=>a.catalog.items.find(h=>h.name===u)).filter(Boolean),p=n?.tier?`综合评级 ${n.tier} 级`:"当前范围样本较少",m=`
    <div class="item-sheet-top">
      <div class="item-sheet-icon">${N(t,{size:76})}</div>
      <div class="item-sheet-info">
        <div class="sheet-tag-row"><span class="cat-tag">${r(z[n?.category||e.category]||"装备")}</span>${n?C(n.tier):""}</div>
        <p>${r(p)}</p>
        ${n?`<span class="item-sheet-rank">${f(n.pickRate,1)} 登场率 <i></i> 均名 ${k(n.avgPlace,2)}</span>`:""}
      </div>
    </div>
    ${n?`<div class="sheet-kpis">
      <div><span>登顶率</span><b class="num">${f(n.winRate,1)}</b><small>第 1 名占比</small></div>
      <div><span>前四率</span><b class="num">${f(n.top4Rate,1)}</b><small>吃分率</small></div>
      <div><span>登场率</span><b class="num">${f(n.pickRate,1)}</b><small>携带频率</small></div>
      <div><span>平均名次</span><b class="num">${k(n.avgPlace,2)}</b><small>越低越好</small></div>
    </div>`:'<p class="panel-empty">当前筛选范围内这件装备的登场率过低，未纳入排行榜。</p>'}
    ${c.length?`<section class="sheet-section"><h4>合成路径</h4><div class="recipe-row">${c.map((u,h)=>{let v=d.find($=>$.name===u);return`${h?'<span class="recipe-plus">+</span>':""}<span class="recipe-part">${v?N(v.id,{size:26}):""}<span>${r(u)}</span></span>`}).join("")}</div></section>`:""}
    ${e.desc?`<section class="sheet-section"><h4>装备效果</h4><p class="sheet-desc">${r(e.desc)}</p></section>`:""}
    <section class="sheet-section">
      <h4>热门携带英雄</h4>
      ${o.length?`<div class="holder-list">${o.map(u=>{let h=i.get(u.id);return`<a class="holder-row" href="#/hero/${encodeURIComponent(u.id)}">
                  <span class="holder-avatar cost-ring-${u.cost}"><img src="${r(u.asset)}" width="40" height="40" alt="" loading="lazy" decoding="async"></span>
                  <span class="holder-info"><b>${r(u.name)}</b><small>${u.traits.slice(0,2).map(r).join(" · ")}</small></span>
                  <span class="holder-stats">${h?`<b class="num">${f(h.top4Rate,1)}</b><small>前四率</small>`:`<small>${u.cost} 费</small>`}</span>
                  ${l("chevronRight",15,"muted-ico")}
                </a>`}).join("")}</div>`:'<p class="panel-empty">暂无热门携带英雄数据。</p>'}
    </section>
    <p class="sheet-note">${l("info",13)} 数据基于 MetaTFT 公开聚合结果；装备强度与英雄、阵容搭配相关，请结合实战阵容选择。</p>`;q({title:e.name,subtitle:`${z[n?.category||e.category]||"装备"} · ${s?.filter?.rankLabel||""} ${s?.filter?.daysLabel||""}`,html:m,className:"item-sheet",onMount({body:u,close:h}){u.addEventListener("click",v=>{v.target.closest("a[href]")&&h()})}})}function qe(t){let e=a.traitById.get(t),s=a.snapshot;if(!e){S("未找到这个羁绊的信息",{tone:"warn"});return}let n=(s?.traits||[]).filter(p=>p.id===t).sort((p,m)=>p.tierIndex-m.tierIndex),i=(s?.traitSummary||[]).find(p=>p.id===t),o=a.championsByTrait.get(t)||[],c=n.length?`<div class="tier-table" role="table" aria-label="各激活档位的表现">
        <div class="tier-row tier-row-head" role="row"><span>档位</span><span>前四率</span><span>登顶率</span><span>均名</span><span>登场率</span></div>
        ${n.map(p=>`<div class="tier-row ${i?.tierKey===p.tierKey?"is-best":""} ${p.reliable===!1?"is-low-sample":""}" role="row">
            <span><b>${p.isUnique?"独特":`${p.units||"—"} 人`}</b>${i?.tierKey===p.tierKey?"<small>最佳</small>":p.reliable===!1?"<small>样本少</small>":""}</span>
            <span class="num">${f(p.top4Rate,1)}</span>
            <span class="num">${f(p.winRate,1)}</span>
            <span class="num">${k(p.avgPlace,2)}</span>
            <span class="num">${f(p.pickRate,1)}</span>
          </div>`).join("")}
      </div>
      <p class="sheet-note sheet-note-inline">${l("info",13)} 仅将登场率不低于 0.1% 的档位纳入“最佳档位”评选，避免极小样本造成误判；样本少的档位仍列在上表中供参考。</p>`:'<p class="panel-empty">当前数据源暂未提供这个羁绊的档位统计。</p>',d=`
    <div class="trait-sheet-top">
      <div class="trait-sheet-icon"><img src="${r(e.icon)}" width="54" height="54" alt="" loading="lazy" decoding="async"></div>
      <div class="trait-sheet-info">
        <div class="sheet-tag-row">${i?C(i.tier):""}<span class="cat-tag">${i?.isUnique?"独特羁绊":i?`最佳 ${i.units||"—"} 人档位`:"羁绊"}</span></div>
        <p>${i?`前四率 ${f(i.top4Rate,1)} · 登顶率 ${f(i.winRate,1)}`:"查看羁绊效果与可选英雄"}</p>
      </div>
    </div>
    ${e.desc?`<section class="sheet-section"><h4>羁绊效果</h4><p class="sheet-desc">${r(e.desc)}</p><p class="sheet-note sheet-note-inline">${l("info",13)} 文案为数据源中文简介中的效果描述，具体数值与档位加成以游戏内为准。</p></section>`:""}
    <section class="sheet-section"><h4>各档位表现</h4>${c}</section>
    <section class="sheet-section">
      <h4>可入选英雄 <small>${o.length} 位</small></h4>
      ${o.length?`<div class="holder-grid">${o.map(p=>{let m=a.championById.get(p);return`<a class="holder-chip" href="#/hero/${encodeURIComponent(p)}"><img src="${r(m.asset)}" width="36" height="36" alt="" loading="lazy" decoding="async"><span>${r(m.name)}</span><small class="num">${m.cost} 费</small></a>`}).join("")}</div>`:'<p class="panel-empty">当前赛季没有找到属于这个羁绊的英雄。</p>'}
    </section>
    <p class="sheet-note">${l("info",13)} “最佳档位”是各激活档位中综合强度最高的一档，并不代表每局都应强追高人口羁绊。</p>`;q({title:e.name,subtitle:i?i.isUnique?`独特羁绊 · 综合评级 ${i.tier} 级`:`最佳 ${i.units||"—"} 人档位 · 综合评级 ${i.tier} 级`:"羁绊详情",html:d,className:"trait-sheet",onMount({body:p,close:m}){p.addEventListener("click",u=>{u.target.closest("a[href]")&&m()})}})}var nt="1.0.4",Kt="yishi-live/yishi-tft-live",ss=`https://api.github.com/repos/${Kt}/releases/latest`,je=`https://github.com/${Kt}/releases`;function Ne(t){return String(t||"0").trim().replace(/^v/i,"").split(/[.\-+]/).map(e=>parseInt(e,10)||0)}function He(t,e){let s=Ne(t),n=Ne(e),i=Math.max(s.length,n.length);for(let o=0;o<i;o+=1)if((s[o]||0)!==(n[o]||0))return(s[o]||0)>(n[o]||0);return!1}function De(t){let e=String(t||"");return/^https:\/\/github\.com\//.test(e)?e:je}function ns(t){return String(t||"").replace(/```[\s\S]*?```/g," ").replace(/[#>*_`\[\]()!-]+/g," ").replace(/\s+/g," ").trim().slice(0,420)}function is(){return`
  <section class="me-card update-card" aria-labelledby="update-heading">
    <div class="me-card-head">
      <div><div class="eyebrow">APP UPDATE</div><h2 id="update-heading">应用更新</h2></div>
      <span class="cat-tag">v${r(nt)}</span>
    </div>
    <button class="setting-row setting-button" type="button" data-me-update>
      <span class="setting-ico">${l("refresh",18)}</span>
      <span class="setting-text"><b>检查更新</b><small>从 GitHub Releases 检查最新版本并获取新 APK</small></span>
      <span class="setting-value">检查 ${l("chevronRight",14)}</span>
    </button>
  </section>`}function rs(){let t=a.snapshot,e=a.favorites.units.length+a.favorites.comps.length,s=a.standalone;return`
  <section class="profile-card" aria-label="本地档案">
    <div class="profile-main">
      <div class="profile-avatar">${vt(46)}</div>
      <div class="profile-info">
        <div class="eyebrow">LOCAL PROFILE</div>
        <h2>本地弈士</h2>
        <p>${s?"已作为应用运行 · 数据仅保存在本机":"无需登录 · 收藏与偏好只保存在这台设备"}</p>
      </div>
      <span class="profile-live">${X(t)}</span>
    </div>
    <div class="profile-stats">
      <div><b class="num">${e}</b><span>收藏</span></div>
      <div><b class="num">${a.compare.length}</b><span>待对比</span></div>
      <div><b class="num">${a.favorites.units.length}</b><span>收藏英雄</span></div>
      <div><b class="num">${a.favorites.comps.length}</b><span>收藏阵容</span></div>
    </div>
  </section>`}function os(){let t=a.compare.map(e=>a.championById.get(e)).filter(Boolean);return t.length?`
  <section class="me-card compare-card">
    <div class="me-card-head"><div><div class="eyebrow">VERSUS</div><h2>英雄对比 <small>${t.length} / 3</small></h2></div><a class="text-link" href="#/compare">详情 ${l("arrowRight",13)}</a></div>
    <div class="compare-strip">
      ${t.map(e=>`<div class="compare-chip">
          <a href="#/hero/${encodeURIComponent(e.id)}" aria-label="查看 ${r(e.name)}"><img src="${r(e.asset)}" width="46" height="46" alt="" loading="lazy" decoding="async"><span>${r(e.name)}</span></a>
          <button type="button" class="chip-x" data-me-remove-compare="${r(e.id)}" aria-label="从对比中移除 ${r(e.name)}">${l("close",13)}</button>
        </div>`).join("")}
      ${t.length<3?`<a class="compare-add" href="#/compare">${l("plus",18)}<span>添加英雄</span></a>`:""}
    </div>
    <a class="btn btn-primary full-btn" href="#/compare">${l("compare",17)} ${t.length>=2?"查看并排对比":"继续添加英雄并对比"}</a>
  </section>`:`
    <section class="me-card compare-card">
      <div class="me-card-head"><div><div class="eyebrow">VERSUS</div><h2>英雄对比</h2></div>${l("compare",20,"muted-ico")}</div>
      <p class="me-card-desc">把 2–3 位英雄放在一起，对比登顶率、前四率、登场率与出装。选人不再凭感觉。</p>
      <a class="btn btn-soft full-btn" href="#/compare">${l("plus",16)} 选择英雄开始对比</a>
    </section>`}function Ue(){let t=a.ui.meFavTab==="comps"?"comps":"units",e=a.snapshot;if(t==="units"){let n=a.favorites.units.filter(i=>a.championById.has(i));return n.length?`<div class="fav-list">${n.map(i=>{let o=a.championById.get(i),c=e.units.find(d=>d.id===i);return`<article class="fav-row">
          <a class="fav-row-main" href="#/hero/${encodeURIComponent(i)}">
            <span class="fav-avatar cost-ring-${o.cost}"><img src="${r(o.asset)}" width="46" height="46" alt="" loading="lazy" decoding="async"></span>
            <span class="fav-info"><b>${r(o.name)}</b><small>${o.traits.slice(0,2).map(r).join(" · ")} · ${o.cost} 费</small></span>
            <span class="fav-stat">${c?`<b class="num">${f(c.winRate,1)}</b><small>登顶率</small>`:"<small>当前范围暂无</small>"}</span>
          </a>
          <button class="icon-btn fav-row-remove" type="button" data-me-remove-fav="units" data-id="${r(i)}" aria-label="取消收藏 ${r(o.name)}">${Z("star",18)}</button>
        </article>`}).join("")}</div>`:H({iconName:"star",title:"还没有收藏英雄",text:"在英雄榜或英雄详情页点星标，常看的英雄就会出现在这里。",actionHtml:'<a class="btn btn-soft" href="#/heroes">去英雄榜看看</a>'})}let s=a.favorites.comps;return s.length?`<div class="fav-list">${s.map(n=>{let i=e.comps.find(c=>c.id===n),o=i?`${i.leveling} · ${i.units.length} 人`:"当前筛选范围暂无该阵容";return`<article class="fav-row">
        <a class="fav-row-main" href="${i?`#/comp/${encodeURIComponent(n)}`:"#/comps"}">
          <span class="fav-avatar fav-avatar-comp">${i?C(i.tier):l("comps",20)}</span>
          <span class="fav-info"><b>${r(i?.title||`收藏的阵容 #${n}`)}</b><small>${r(o)}</small></span>
          <span class="fav-stat">${i?`<b class="num">${f(i.top4Rate,1)}</b><small>前四率</small>`:"<small>—</small>"}</span>
        </a>
        <button class="icon-btn fav-row-remove" type="button" data-me-remove-fav="comps" data-id="${r(n)}" aria-label="取消收藏阵容">${Z("star",18)}</button>
      </article>`}).join("")}</div>`:H({iconName:"star",title:"还没有收藏阵容",text:"在阵容详情页点星标，看到想试的阵容先存起来。",actionHtml:'<a class="btn btn-soft" href="#/comps">去阵容雷达</a>'})}function ls(){let t=a.standalone;return`
  <section class="me-card install-card" id="install-card">
    <div class="install-card-top">
      <div class="install-card-icon">${l("download",22)}</div>
      <div><div class="eyebrow">APP MODE</div><h2>${t?"已安装为应用":"把弈势装进手机"}</h2><p class="me-card-desc">${t?"当前正以全屏独立窗口运行，桌面启动更顺手。":"添加到主屏幕，像原生 App 一样全屏启动，支持离线缓存最近快照。"}</p></div>
    </div>
    <div class="install-card-actions">
      <button class="btn btn-primary full-btn" type="button" data-me-install>${l(t?"check":"download",17)} ${t?"正在应用模式运行":a.installPrompt?"立即安装到手机":"查看安装方法"}</button>
      <button class="btn btn-soft full-btn" type="button" data-me-share>${l("qr",17)} 扫码在手机上打开 / 分享给好友</button>
    </div>
  </section>`}function cs(){let t=ht();return`
  <section class="me-card prefs-card">
    <div class="me-card-head"><div><div class="eyebrow">PREFERENCES</div><h2>偏好设置</h2></div></div>
    <button class="setting-row setting-button" type="button" data-action="open-filter">
      <span class="setting-ico">${l("sliders",18)}</span>
      <span class="setting-text"><b>默认数据范围</b><small>段位与时间窗口，全站榜单联动</small></span>
      <span class="setting-value">${r(t.rank)} · ${r(t.days)} ${l("chevronRight",14)}</span>
    </button>
    <label class="setting-row">
      <span class="setting-ico">${l("bolt",18)}</span>
      <span class="setting-text"><b>自动同步实时更新</b><small>服务端数据更新后自动刷新当前页面</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="autoRefresh" ${a.prefs.autoRefresh?"checked":""}>
      <span class="switch" aria-hidden="true"></span>
    </label>
    <label class="setting-row">
      <span class="setting-ico">${l("target",18)}</span>
      <span class="setting-text"><b>触感反馈</b><small>在支持的手机上，切换筛选时给出轻微振动</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="haptics" ${a.prefs.haptics?"checked":""}>
      <span class="switch" aria-hidden="true"></span>
    </label>
  </section>`}function ds(){let t=a.snapshot;return`
  <section class="me-card about-card">
    <div class="me-card-head"><div><div class="eyebrow">ABOUT THE DATA</div><h2>数据与关于</h2></div></div>
    <div class="about-grid">
      <div><span>数据来源</span><b>MetaTFT 公开聚合</b><small>非 Riot 官方 API</small></div>
      <div><span>当前版本</span><b>${r(t.patch.label)} · ${r(t.set.name)}</b><small>SET ${r(t.set.number)}</small></div>
      <div><span>更新频率</span><b>约每 5 分钟</b><small>最近同步 ${r(B(t.fetchedAt))}</small></div>
      <div><span>覆盖范围</span><b>${t.units.length} 英雄 · ${t.comps.length} 阵容</b><small>${t.items.length} 件装备 · ${t.traitSummary.length} 个羁绊</small></div>
    </div>
    <div class="about-actions">
      <button class="btn btn-soft btn-sm" type="button" data-action="open-info">${l("book",15)} 查看数据口径</button>
      <button class="btn btn-soft btn-sm" type="button" data-me-install-guide>${l("info",15)} PWA 安装说明</button>
      <button class="btn btn-ghost-danger btn-sm" type="button" data-me-clear>${l("trash",15)} 清除本地数据</button>
    </div>
    <p class="about-disclaimer">弈势是独立开发的第三方数据工具，与 Riot Games、MetaTFT 无隶属或背书关系。云顶之弈及相关素材版权归 Riot Games 所有。统计结果受样本、段位与时间范围影响，仅供上分参考。</p>
        <p class="about-version">弈势 v${r(nt)} · PWA · 为手机而作</p>
  </section>`}function Oe(){return`
  ${U({refresh:!0,search:!0})}
  <div class="view view-enter me-view">
    ${at({eyebrow:`PROFILE · SET ${a.catalog.setNumber}`,title:"我的",lead:"收藏、对比与偏好，都只留在这台设备上。"})}
    ${F(a.snapshot)}
    ${rs()}
    ${os()}
    <section class="me-card favorites-card" aria-labelledby="favorites-heading">
      <div class="me-card-head">
        <div><div class="eyebrow">BOOKMARKS</div><h2 id="favorites-heading">我的收藏</h2></div>
        <div class="mini-seg" role="tablist" aria-label="收藏类型">
          <button type="button" role="tab" class="${a.ui.meFavTab!=="comps"?"is-active":""}" aria-selected="${a.ui.meFavTab!=="comps"}" data-fav-tab="units">英雄 <small>${a.favorites.units.length}</small></button>
          <button type="button" role="tab" class="${a.ui.meFavTab==="comps"?"is-active":""}" aria-selected="${a.ui.meFavTab==="comps"}" data-fav-tab="comps">阵容 <small>${a.favorites.comps.length}</small></button>
        </div>
      </div>
      <div id="me-favorites-list">${Ue()}</div>
    </section>
    ${ls()}
    ${is()}
    ${cs()}
    ${ds()}
  </div>`}function Ve(){let t=a.snapshot,e=`
    <div class="info-sheet">
      ${window.__YISHI_LOCAL_MODE__?`<div class="notice notice-loading">${l("download",16)}<div><b>Android 独立安装版</b><span>当前页面运行在 APK 内：实时数据由手机直接向 MetaTFT 获取，再复用与网页版完全相同的归一化、阈值与缓存规则。不经过弈势服务器，所以不需要电脑或隧道；离线时自动回退到最近一次结果或内置种子。</span></div></div>`:""}
      <div class="info-block">
        <h3>${l("layers",16)} 数据从哪里来？</h3>
        <p>${window.__YISHI_LOCAL_MODE__?"所有统计来自 MetaTFT 的公开聚合接口。Android 安装版由 APK 内的数据层直接请求聚合接口，并在手机上完成统一口径、阈值过滤与本地缓存；页面本身仍然不直接跨域访问第三方，实时请求由 Android 原生拦截器转发。":"所有统计来自 MetaTFT 的公开聚合接口。弈势在服务端完成抓取、统一口径与缓存，浏览器只访问弈势自己的接口，不直接请求第三方，也不会触发跨域问题。"} MetaTFT 不是 Riot 官方 API，数据与口径以其实际返回为准。</p>
      </div>
      <div class="info-block">
        <h3>${l("target",16)} 四个核心指标</h3>
        <dl class="def-list">
          <div><dt>登顶率</dt><dd>第 1 名次数 ÷ 该英雄在统计范围内出现的总次数。例如 40.7% 意味着每次出现约有 40.7% 的概率拿到第一。</dd></div>
          <div><dt>前四率</dt><dd>第 1–4 名次数 ÷ 总出现次数，也就是常说的“吃分率”。</dd></div>
          <div><dt>登场率</dt><dd>该英雄出现次数 ÷ 统计范围对局数；装备、羁绊同理，使用各自的统计分母。</dd></div>
          <div><dt>平均名次</dt><dd>按第 1–8 名出现的频率加权平均。数值越低越好，例如 4.12 优于 4.50。</dd></div>
        </dl>
      </div>
      <div class="info-block">
        <h3>${l("sparkles",16)} 评级与强度分</h3>
        <p>综合分 = <b>45% 登顶率 + 35% 前四率 + 20% 平均名次分</b>（平均名次分 = (8 − 均名) ÷ 7）。按综合分从高到低排序后，S / A / B / C / D 分别对应前 10% / 30% / 60% / 85% / 其余。评级是<b>同组相对分位</b>，不是绝对胜率；筛选费用或类型后仍沿用全组评级，方便横向比较。</p>
      </div>
      <div class="info-block">
        <h3>${l("shield",16)} 样本与防误判</h3>
        <p>默认范围是铂金及以上、近 3 天，当前快照约 ${(t.sample/1e4).toFixed(0)} 万场对局。装备登场率低于 0.05% 时不纳入装备榜；羁绊各档位只有登场率不低于 0.1% 时才参与“最佳档位”评选，避免 21 人口羁绊、冷门纹章等极小样本造成虚高胜率。阵容仅保留样本量足够的聚类，低样本结果会随数据源刷新而变化。</p>
        <p>英雄详情中的“热门三件套”与“近 7 日平均名次走势”按需从单英雄详情接口加载：三件套跟随段位与时间范围，走势只有段位筛选生效（上游固定返回最近自然日）。单英雄详情管线的样本口径与列表页略有差异，胜率与名次请以列表快照为准，详情管线只用于观察趋势与出装组合。</p>
      </div>
      <div class="info-block">
        <h3>${l("clock",16)} 实时更新</h3>
        <p>${window.__YISHI_LOCAL_MODE__?"快照超过 5 分钟时，安装版会在后台由手机直接向 MetaTFT 获取最新数据，成功后通过本地事件立即刷新当前页面；也可以随时点右上角刷新按钮手动同步。上游暂时不可用或离线时，会继续展示最近一次结果/内置种子，并明确标记为缓存或离线快照。":"服务端每 5 分钟向 MetaTFT 请求最新快照，并通过 SSE 把更新推送到已打开的页面。浏览器每分钟也会轻量校对一次状态。上游暂时不可用时，会继续展示最近一次快照并明确标记。"}页面顶部时间“${r(B(t.updatedAt))} 更新”是数据源更新时间，不是打开页面的时间。</p>
      </div>
      <div class="info-block">
        <h3>${l("info",16)} 如何正确使用</h3>
        <p>高胜率英雄不等于每局都要硬玩：还要看装备、羁绊、来牌与对手。建议先用英雄榜找到版本强势棋子，再到英雄详情看适配阵容与核心出装，最后在阵容页核对成型人口与运营节奏。</p>
      </div>
    </div>`;q({title:"数据口径与说明",subtitle:`SET ${a.catalog.setNumber} · ${t.patch.label}`,html:e,className:"info-sheet-wrap"})}function _e(){let t=`
    <div class="guide-steps">
      <div class="guide-step"><span class="step-num">1</span><div><b>Android：用 Chrome 或 Edge 打开</b><p>点击浏览器右上角菜单（⋮），选择 <b>“安装应用”</b> 或 <b>“添加到主屏幕”</b>，确认后桌面上会出现“弈势”图标。红米 K40 的 MIUI / HyperOS 也可在系统浏览器中寻找“添加到桌面”。</p></div></div>
      <div class="guide-step"><span class="step-num">2</span><div><b>iPhone：用 Safari 打开</b><p>点击底部 <b>分享</b> 按钮，向下选择 <b>“添加到主屏幕”</b>，再点右上角“添加”。</p></div></div>
      <div class="guide-step"><span class="step-num">3</span><div><b>为什么有时看不到“安装”？</b><p>完整的 PWA 安装与离线能力需要 <b>HTTPS</b>（或 localhost）。通过局域网 <code>http://192.168.x.x</code> 打开时可以正常查看实时数据，但浏览器不会把它当作可安装应用。请使用公网 HTTPS 地址，或在电脑上运行项目附带的隧道脚本后扫码打开。</p></div></div>
      <div class="guide-step"><span class="step-num">4</span><div><b>安装之后</b><p>从桌面“弈势”启动会以全屏独立窗口运行，界面适配了刘海 / 挖孔安全区。最近一次快照会缓存到本地，网络暂时中断时仍可查看，恢复后会自动更新。</p></div></div>
    </div>
    <p class="sheet-note">${l("info",13)} 安装入口由浏览器决定；若当前页面没有出现安装提示，按上面的手动路径操作即可。</p>`;q({title:"把弈势安装到手机",subtitle:"PWA · 全屏启动 · 离线快照",html:t,className:"guide-sheet"})}async function ps(){if(window.__YISHI_LOCAL_MODE__){q({title:"分享弈势",subtitle:"Android 独立安装版",className:"share-sheet share-local",html:`
        <div class="apk-share-card">
          <div class="apk-share-hero">
            <span class="apk-share-ico">${l("download",28)}</span>
            <div><h3>已经装在手机里了</h3><p>当前是独立 APK：页面、数据规则与 12 个范围的离线种子都内置在安装包中，不需要电脑，也不需要保持公网隧道。</p></div>
          </div>
          <div class="apk-share-row"><span class="setting-ico">${l("share",18)}</span><div><b>把应用分享给好友</b><small>把安装包 APK 发给对方，允许“安装未知应用”后即可安装；在「我的 → 检查更新」可查看最新版；数据会由对方的手机直接更新。</small></div></div>
          <div class="apk-share-row"><span class="setting-ico">${l("bolt",18)}</span><div><b>实时更新</b><small>打开应用后会自动从手机网络获取最新 MetaTFT 数据；离线或网络不稳时使用最近一次结果或内置种子。</small></div></div>
          <div class="apk-share-row"><span class="setting-ico">${l("share",18)}</span><div><b>分享单页数据</b><small>在英雄、阵容详情底部点「分享」，即可复制当前数据文案发给好友。</small></div></div>
        </div>`});return}q({title:"扫码在手机上打开",subtitle:"同一 Wi‑Fi 可直接访问；公网 HTTPS 地址可安装为应用",html:'<div class="share-loading"><span class="spinner"></span>正在生成二维码…</div>',className:"share-sheet"});let t;try{t=await le()}catch{t=null}let e=document.querySelector("#sheet-root .share-sheet .sheet-body");if(!e)return;let s=location.hostname,n=s==="localhost"||s==="127.0.0.1"||s==="::1"||s==="[::1]",i=t?.lanUrls?.find(h=>h.recommended)||t?.lanUrls?.[0]||null,o=location.origin+"/",c=t?.currentQrSvg||null,d="任何网络下扫这个二维码都能打开（由当前访问地址生成）。";t?.publicUrl?(o=t.publicUrl,c=t.publicQrSvg||null,d="公网 HTTPS 临时地址：手机在任何网络下都能打开，可直接安装为应用；电脑上的隧道窗口保持开启时有效。"):n&&i&&(o=i.url,c=i.qrSvg,d=`手机与电脑连接同一个 Wi‑Fi，扫码或输入地址。当前接口识别到 ${i.interface} 网卡。`);let p=(t?.lanUrls||[]).filter(h=>h.url!==o&&(n||!!t?.publicUrl||h.address===s)),m=o.startsWith("https://"),u=/^http:\/\/(localhost|127\.0\.0\.1)/.test(o);e.innerHTML=`
    <div class="share-primary">
      <div class="qr-box">${c||`<div class="qr-missing">${l("qr",48)}<span>二维码暂不可用</span></div>`}</div>
      <div class="share-primary-text">
        <span class="cat-tag">${o.startsWith("https://")?"HTTPS · 可安装 PWA":"手机访问地址"}</span>
        <code class="share-url">${r(o)}</code>
        <button class="btn btn-primary btn-sm" type="button" data-share-copy="${r(o)}">${l("share",15)} 复制链接</button>
      </div>
    </div>
    <p class="share-hint">${r(d)}</p>
    ${!m&&!u?`<div class="notice notice-warn">${l("info",16)}<div><b>当前是 HTTP 局域网地址</b><span>实时查看没问题，但浏览器不会提供 PWA 安装与离线能力。要安装成应用，请使用 HTTPS 公网地址（可运行项目里的隧道脚本），或在电脑本机的 localhost 上安装。</span></div></div>`:""}
    ${p.length?`<section class="sheet-section share-other"><h4>其他可用地址</h4>${p.map(h=>`<div class="share-other-row"><span><b>${r(h.url)}</b><small>${r(h.interface)}${h.virtual?" · 虚拟网卡":""}</small></span><button class="icon-btn" type="button" data-share-copy="${r(h.url)}" aria-label="复制 ${r(h.url)}">${l("share",16)}</button></div>`).join("")}</section>`:""}
    <p class="sheet-note">${l("info",13)} 局域网地址无法访问时，请检查电脑防火墙是否允许端口，并确认手机没有使用流量或访客 Wi‑Fi。需要公网访问时，可运行项目附带的 <code>start-tunnel.cmd</code> 获取临时 HTTPS 地址。</p>`,e.onclick=async h=>{let v=h.target.closest("[data-share-copy]");if(!v)return;let $=await Ft(v.dataset.shareCopy);S($?"链接已复制":"复制失败，请长按链接手动复制",$?{iconName:"check"}:{tone:"warn"})}}async function ms(){q({title:"检查更新",subtitle:`GitHub Releases · ${Kt}`,className:"update-sheet",html:'<div class="share-loading"><span class="spinner"></span>正在检查最新版本…</div>'});let t=new AbortController,e=setTimeout(()=>t.abort(),12e3),s=null,n="";try{let y=await fetch(ss,{headers:{Accept:"application/vnd.github+json"},cache:"no-store",signal:t.signal});y.ok?s=await y.json():n=y.status===403?"GitHub API 暂时限流，请稍后再试，或直接打开 Releases 页面查看。":`GitHub 返回了 HTTP ${y.status}。`}catch(y){n=y?.name==="AbortError"?"检查更新超时，请确认网络连接后重试。":"无法连接 GitHub Releases，请检查网络后重试。"}finally{clearTimeout(e)}let i=document.querySelector("#sheet-root .update-sheet .sheet-body");if(!i)return;let o=!!window.__YISHI_LOCAL_MODE__,c=o?"":' target="_blank" rel="noopener noreferrer"';if(!s){i.innerHTML=`
      <div class="update-state is-error">
        <span class="update-state-ico">${l("wifiOff",22)}</span>
        <div><span class="cat-tag">CHECK FAILED</span><h3>暂时无法检查更新</h3><p>${r(n||"网络暂时不可用。")}</p></div>
      </div>
      <div class="update-actions">
        <a class="btn btn-soft full-btn" href="${r(je)}"${c}>${l("external",15)} 打开 GitHub Releases</a>
      </div>
      <p class="sheet-note">${l("info",13)} 检查更新只在你点击时访问 GitHub；不会上传任何设备信息。当前版本 v${r(nt)} 仍可正常使用。</p>`;return}let d=String(s.tag_name||"").replace(/^v/i,""),p=d?He(d,nt):!1,m=Array.isArray(s.assets)?s.assets:[],u=m.find(y=>/^yishi-tft-android-v.*\.apk$/i.test(y.name||""))||m.find(y=>/\.apk$/i.test(y.name||"")),h=De(u?.browser_download_url||s.html_url),v=De(s.html_url),$=ns(s.body),g=s.published_at?new Date(s.published_at).toLocaleDateString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit"}):"",R=u&&Number(u.size)>0?`${(Number(u.size)/1048576).toFixed(2)} MB`:"",b=o&&He("1.0.3",nt),w=o?b?`数据影响：你当前是 v${nt}，升级到 v1.0.3 及之后会更换本地存储源（从 appassets 或随机端口改为 127.0.0.1:47870），旧收藏、对比与偏好不会迁移。请先记录重要收藏，再安装新版；不要先卸载旧版。`:"APK 下载会交给系统浏览器打开。从 v1.0.3 起使用固定回环端口 127.0.0.1:47870，后续同签名覆盖升级会保留本机收藏与偏好；若端口 47870 被其他应用占用而回退随机端口，该次会话的本地状态可能无法保留。安装包不需要电脑或隧道。":"网页 / PWA 版本由电脑上的弈势服务提供；如需脱离电脑使用，请下载 Android APK。检查更新只会在你点击时访问 GitHub。";i.innerHTML=`
    <div class="update-state ${p?"is-new":""}">
      <span class="update-state-ico">${l(p?"bolt":"check",22)}</span>
      <div>
        <span class="cat-tag">${p?"发现新版本":"当前已是最新"}</span>
        <h3>v${r(d||"—")}${p?` <small>当前 v${r(nt)}</small>`:""}</h3>
        <p>${p?"新版本已发布到 GitHub Releases。":`你正在使用最新的 v${r(nt)}。`}</p>
      </div>
    </div>
    ${p&&$?`<div class="update-notes"><h4>更新内容</h4><p>${r($)}${String(s.body||"").length>420?"…":""}</p></div>`:""}
    <div class="update-meta">
      ${u?`<span>APK ${r(R)}</span>`:"<span>Release 资产</span>"}
      ${g?`<span>${r(g)}</span>`:""}
      <span>${o?"Android 安装版":"Web / PWA"}</span>
    </div>
    <div class="update-actions">
      ${p?`<a class="btn btn-primary full-btn" href="${r(h)}"${c}>${l("download",17)} 下载新版本 v${r(d)}</a>`:""}
      <a class="btn btn-soft full-btn" href="${r(v)}"${c}>${l("external",15)} 查看 Release 详情</a>
    </div>
    <p class="sheet-note">${l("info",13)} ${w}</p>`}function Ke(t){let e=t.querySelector("#me-favorites-list");t.querySelector(".favorites-card .mini-seg")?.addEventListener("click",s=>{let n=s.target.closest("[data-fav-tab]");n&&(a.ui.meFavTab=n.dataset.favTab==="comps"?"comps":"units",t.querySelectorAll("[data-fav-tab]").forEach(i=>{let o=i.dataset.favTab===a.ui.meFavTab;i.classList.toggle("is-active",o),i.setAttribute("aria-selected",String(o))}),e&&(e.innerHTML=Ue()),a.prefs.haptics&&M(6))}),t.querySelector(".compare-card")?.addEventListener("click",s=>{let n=s.target.closest("[data-me-remove-compare]");n&&(It(n.dataset.meRemoveCompare),s.preventDefault(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})))}),t.querySelector(".favorites-card")?.addEventListener("click",s=>{let n=s.target.closest("[data-me-remove-fav]");if(!n)return;let i=n.dataset.meRemoveFav;(i==="units"||i==="comps")&&(Et(i,n.dataset.id),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})),S("已取消收藏"))}),t.querySelectorAll("[data-pref-toggle]").forEach(s=>{s.addEventListener("change",()=>{let n=s.dataset.prefToggle;(n==="autoRefresh"||n==="haptics")&&(et({[n]:s.checked}),S(n==="autoRefresh"?s.checked?"已开启自动同步":"已关闭自动同步，仍可手动刷新":s.checked?"已开启触感反馈":"已关闭触感反馈"),n==="haptics"&&s.checked&&M(8),n==="autoRefresh"&&s.checked&&window.dispatchEvent(new CustomEvent("yishi:check-updates")))})}),t.querySelector("[data-me-install]")?.addEventListener("click",async()=>{if(a.standalone){S("当前已经在应用模式中运行");return}if(a.installPrompt){let s=a.installPrompt;a.installPrompt=null,s.prompt();try{(await s.userChoice)?.outcome==="accepted"?S("安装请求已发送，请按系统提示完成"):S("已取消安装，可随时再试")}catch{S("安装没有完成，可查看安装说明手动添加",{tone:"warn"})}}else _e()}),t.querySelectorAll("[data-me-install-guide]").forEach(s=>s.addEventListener("click",_e)),t.querySelector("[data-me-share]")?.addEventListener("click",ps),t.querySelector("[data-me-update]")?.addEventListener("click",ms),t.querySelector("[data-me-clear]")?.addEventListener("click",async()=>{if(await me({title:"清除本地数据？",message:"会清空这台设备上的收藏、对比、偏好与离线快照。不会影响实时数据源，也不会删除其他设备的数据。",confirmLabel:"清除并刷新",danger:!0})){ae();try{if("caches"in window){let n=await caches.keys();await Promise.all(n.map(i=>caches.delete(i)))}}catch{}S("本地数据已清除，正在重新加载…"),setTimeout(()=>location.reload(),500)}})}function bt(t,e,s="max"){let n=t.map(i=>e(i)).filter(i=>Number.isFinite(i));return n.length?s==="max"?Math.max(...n):Math.min(...n):null}function hs(t,e){return[...e.comps||[]].filter(s=>s.units.includes(t)).sort((s,n)=>n.score-s.score)[0]||null}function fs(t,e,s=!0){if(!t)return`<button class="compare-slot compare-slot-empty" type="button" data-action="open-compare-picker" aria-label="添加第 ${e+1} 位对比英雄">${l("plus",22)}<span>添加英雄</span></button>`;let n=a.championById.get(t.id);return`<div class="compare-slot compare-slot-filled cost-ring-${n.cost}">
    <a href="#/hero/${encodeURIComponent(t.id)}" aria-label="查看 ${r(n.name)} 详情">
      <img src="${r(n.asset)}" width="62" height="62" alt="${r(n.name)}" loading="lazy" decoding="async">
      <b>${r(n.name)}</b>
      <small>${r(n.traits[0]||"")} · ${n.cost} 费</small>
    </a>
    ${s?`<button class="slot-x" type="button" data-compare-remove="${r(t.id)}" aria-label="移除 ${r(n.name)}">${l("close",13)}</button>`:""}
  </div>`}function vs(t){return`<div class="compare-slots" aria-label="已选对比英雄">
    ${[0,1,2].map(e=>fs(t[e],e)).join("")}
  </div>`}function bs(t){let e=a.favorites.units.filter(i=>a.championById.has(i)&&!a.compare.includes(i)).slice(0,3),s=Math.max(0,2-t.length),n=e.map(i=>{let o=a.championById.get(i);return`<button class="quick-fav-chip" type="button" data-compare-quick="${r(i)}"><img src="${r(o.asset)}" width="26" height="26" alt="" loading="lazy" decoding="async">${r(o.name)}${l("plus",12)}</button>`}).join("");return`
  <div class="compare-prompt">
    <div class="compare-prompt-art">${l("compare",34)}</div>
    <h2>${t.length?"还差一位，就能开比":"选两位英雄，数据见高下"}</h2>
    <p>${t.length?`再选择 ${s} 位英雄，就能并排看到登顶率、前四率、平均名次和推荐出装。`:"最多同时对比 3 位英雄，所有指标都跟随当前段位与时间范围。"}</p>
    <div class="compare-prompt-actions">
      <button class="btn btn-primary" type="button" data-action="open-compare-picker">${l("plus",17)} 选择英雄</button>
      <a class="btn btn-soft" href="#/heroes">先逛逛英雄榜</a>
    </div>
    ${e.length?`<div class="compare-quick-favs"><span>从收藏快速添加</span><div>${n}</div></div>`:""}
  </div>`}function K(t,e,s=""){return`<div class="compare-row" ${s?`data-row="${s}"`:""}><div class="compare-label">${r(t)}</div>${e.join("")}</div>`}function Qt(t,e,s,n,i){return t.map(o=>{let c=o[e],d=n!=null&&Number(c)===Number(n),p=Math.max(...t.map(m=>Number(m[e])||0),1e-4);return`<div class="compare-cell ${d?"is-best":""}">
      <b class="num">${f(c,s)}</b>
      <span class="compare-bar compare-bar-${i}"><i style="width:${P(c/(p*1.08)*100,4,100).toFixed(1)}%"></i></span>
    </div>`})}function $s(t){if(t.length<2)return"";let e=[["登顶率",n=>n.winRate,"max",n=>f(n,1)],["前四率",n=>n.top4Rate,"max",n=>f(n,1)],["平均名次",n=>n.avgPlace,"min",n=>k(n,2)]],s=[];for(let[n,i,o,c]of e){let d=bt(t,i,o),p=t.filter(m=>Number(i(m))===Number(d)).map(m=>a.championById.get(m.id)?.name).filter(Boolean);p.length&&s.push(`${n} <b>${r(p.join(" / "))}</b> <em class="num">${c(d)}</em>`)}return s.join('<span class="insight-divider"></span>')}function gs(t,e){let s=t.map(b=>a.championById.get(b.id)),n=bt(t,b=>b.winRate,"max"),i=bt(t,b=>b.top4Rate,"max"),o=bt(t,b=>b.pickRate,"max"),c=bt(t,b=>b.avgPlace,"min"),d=bt(t,b=>b.score,"max"),p=t.map((b,w)=>{let y=s[w];return`<div class="compare-cell compare-hero-head">
      <span class="compare-head-avatar cost-ring-${y.cost}"><img src="${r(y.asset)}" width="58" height="58" alt="${r(y.name)}" loading="lazy" decoding="async"></span>
      <b>${r(y.name)}</b>
      <small>${y.cost} 费 · ${r(y.roleLabel)}</small>
    </div>`}),m=t.map(b=>`<div class="compare-cell ${Number(b.score)===Number(d)?"is-best":""}"><span class="compare-tier">${C(b.tier)}<small class="num">#${b.rank}</small></span></div>`),u=t.map(b=>`<div class="compare-cell ${Number(b.avgPlace)===Number(c)?"is-best":""}"><b class="num">${k(b.avgPlace,2)}</b><span class="compare-bar compare-bar-amber"><i style="width:${P((8-b.avgPlace)/7*100,4,100).toFixed(1)}%"></i></span></div>`),h=t.map(b=>{let w=b.momentum?.winRateDelta||0,y=b.momentum?.avgPlaceDelta||0,E=Math.abs(w)<5e-5,A=Math.abs(y)<.005;return`<div class="compare-cell"><b class="num ${E?"":w>=0?"positive":"negative"}">${E?"0.00%":j(w,2)}</b><small>登顶动量</small><span class="compare-sub ${A?"":y<=0?"positive":"negative"}">均名 ${A?"0.00":Q(y,2)}</span></div>`}),v=t.map(b=>`<div class="compare-cell compare-rolling">${[1,3,7].map(w=>`<span><small>${w} 日</small><b class="num">${b.windows?.[w]?f(b.windows[w].winRate,1):"—"}</b></span>`).join("")}</div>`),$=s.map(b=>`<div class="compare-cell compare-traits">${b.traits.map(w=>`<span>${r(w)}</span>`).join("")}</div>`),g=t.map(b=>{let w=(e.hotItems?.[b.id]||[]).slice(0,3);return w.length?`<div class="compare-cell compare-items">${w.map(y=>`<button type="button" class="compare-item-btn" data-action="open-item" data-item-id="${r(y)}" aria-label="查看 ${r(a.itemById.get(y)?.name||"")}">${N(y,{size:34})}</button>`).join("")}</div>`:'<div class="compare-cell"><small>暂无数据</small></div>'}),R=t.map(b=>{let w=hs(b.id,e);return w?`<div class="compare-cell compare-comp"><a href="#/comp/${encodeURIComponent(w.id)}"><span>${C(w.tier,"sm")}${r(w.title)}</span><small>前四 ${f(w.top4Rate,1)}</small></a></div>`:'<div class="compare-cell"><small>暂无</small></div>'});return`
  <div class="insight-strip compare-insight">${l("sparkles",15)}<span>${$s(t)}</span></div>
  <div class="compare-table-wrap">
    <div class="compare-table" style="--compare-cols:${t.length}">
      ${K("",p,"head")}
      ${K("综合评级",m,"tier")}
      ${K("登顶率",Qt(t,"winRate",1,n,"lime"),"win")}
      ${K("前四率",Qt(t,"top4Rate",1,i,"cyan"),"top4")}
      ${K("登场率",Qt(t,"pickRate",1,o,"violet"),"pick")}
      ${K("平均名次",u,"avg")}
      ${K("近期动量",h,"momentum")}
      ${K("滚动登顶",v,"rolling")}
      ${K("羁绊",$,"traits")}
      ${K("推荐装备",g,"items")}
      ${K("适配阵容",R,"comps")}
    </div>
  </div>
  <p class="compare-note">${l("info",13)} 绿色高亮代表在已选英雄中该项数据最佳；“滚动登顶”为近 1 / 3 / 7 天窗口的登顶率，“推荐装备”为当前段位范围的热门携带。</p>`}function Qe(){let t=a.snapshot,e=a.compare.map(s=>t.units.find(n=>n.id===s)).filter(Boolean);return`
  <div class="view view-enter compare-view detail-page">
    <header class="compare-topbar">
      <button class="icon-btn" type="button" data-action="go-back" aria-label="返回上一页">${l("chevronLeft",21)}</button>
      <div class="compare-topbar-title"><b>英雄对比</b><small>VERSUS · SET ${r(a.catalog.setNumber)} · ${r(t.patch.label)}</small></div>
      <button class="icon-btn" type="button" data-action="open-compare-picker" aria-label="选择对比英雄">${l("plus",21)}</button>
    </header>
    <div class="compare-intro">
      <div class="eyebrow">SIDE BY SIDE</div>
      <h1>数据摆在一起，<br><span>强弱一眼看清。</span></h1>
      <p>最多选择 3 位英雄，所有指标跟随下方数据范围同步变化。</p>
    </div>
    ${Y()}
    ${F(t)}
    <div class="compare-board">
      ${vs(e)}
      ${e.length>=2?gs(e,t):bs(e)}
    </div>
  </div>`}function ze(t){t.addEventListener("click",e=>{let s=e.target.closest("[data-compare-remove]");if(s){It(s.dataset.compareRemove),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}));return}let n=e.target.closest("[data-compare-quick]");n&&(wt(n.dataset.compareQuick).reason==="full"?S("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"}):window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})))})}function Ge(){let t="",e=()=>new Set(a.compare),s=a.snapshot,n=[...a.catalog.champions].sort((d,p)=>d.cost-p.cost||d.name.localeCompare(p.name,"zh-CN")),i=d=>{let p=s.units.find(u=>u.id===d.id),m=e().has(d.id);return`<button class="picker-row ${m?"is-selected":""}" type="button" data-picker-toggle="${r(d.id)}" aria-pressed="${m}">
      <span class="picker-avatar cost-ring-${d.cost}"><img src="${r(d.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
      <span class="picker-info"><b>${r(d.name)}</b><small>${d.cost} 费 · ${d.traits.slice(0,2).map(r).join(" · ")}</small></span>
      ${p?`<span class="picker-stat"><b class="num">${f(p.winRate,1)}</b><small>登顶</small></span>`:""}
      <span class="picker-check">${m?l("check",16):l("plus",16)}</span>
    </button>`},o=()=>{let d=t.trim().toLowerCase(),p=n.filter(m=>!d||`${m.name} ${m.traits.join(" ")} ${m.id} ${m.cost}费`.toLowerCase().includes(d));return p.length?p.map(i).join(""):`<div class="picker-empty">${l("search",24)}<p>没有找到“${r(t)}”相关的英雄</p></div>`},c=a.favorites.units.filter(d=>a.championById.has(d));q({title:"选择对比英雄",subtitle:"最多同时对比 3 位 · 点击切换选中状态",className:"compare-picker-sheet",html:`
      <div class="picker-top">
        <label class="search-box" for="picker-search">${l("search",18)}<input id="picker-search" type="search" placeholder="搜索英雄 / 羁绊" autocomplete="off" aria-label="搜索对比英雄"><button class="search-clear" type="button" data-picker-clear aria-label="清空搜索" hidden>${l("close",15)}</button></label>
        ${c.length?`<div class="picker-quick"><span>收藏快速添加</span><div>${c.map(d=>{let p=a.championById.get(d);return`<button type="button" class="quick-fav-chip ${e().has(d)?"is-selected":""}" data-picker-toggle="${r(d)}"><img src="${r(p.asset)}" width="24" height="24" alt="" loading="lazy" decoding="async">${r(p.name)}${e().has(d)?l("check",12):l("plus",12)}</button>`}).join("")}</div></div>`:""}
        <div class="picker-status"><span id="picker-count"></span><button class="text-link" type="button" data-picker-clear-all>清空已选</button></div>
      </div>
      <div class="picker-list" id="picker-list" aria-live="polite">${o()}</div>
      <div class="picker-footer"><button class="btn btn-primary full-btn" type="button" data-picker-done>完成选择</button></div>`,onMount({body:d,close:p}){let m=d.querySelector("#picker-list"),u=d.querySelector("#picker-count"),h=d.querySelector("#picker-search"),v=d.querySelector("[data-picker-clear]"),$=()=>{let b=a.compare.length;u.textContent=`已选 ${b} / 3 位`,d.querySelectorAll(".picker-row").forEach(w=>{let y=e().has(w.dataset.pickerToggle);w.classList.toggle("is-selected",y),w.setAttribute("aria-pressed",String(y));let E=w.querySelector(".picker-check");E&&(E.innerHTML=y?l("check",16):l("plus",16))}),d.querySelectorAll(".picker-quick [data-picker-toggle]").forEach(w=>{let y=e().has(w.dataset.pickerToggle);w.classList.toggle("is-selected",y)})},g=()=>{m.innerHTML=o(),v&&(v.hidden=!t),$()},R=b=>{if(wt(b).reason==="full"){S("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"});return}a.prefs.haptics&&M(6),g(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}))};h?.addEventListener("input",()=>{t=h.value,m.innerHTML=o(),v&&(v.hidden=!t)}),v?.addEventListener("click",()=>{t="",h&&(h.value="",h.focus({preventScroll:!0})),g()}),d.addEventListener("click",b=>{let w=b.target.closest("[data-picker-toggle]");if(w){R(w.dataset.pickerToggle);return}if(b.target.closest("[data-picker-clear-all]")){a.compare=[],g(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}));return}b.target.closest("[data-picker-done]")&&p()}),$()}})}var We={home:{render:we,mount:ke},heroes:{render:Se,mount:xe},hero:{render:Re,mount:Ce},comps:{render:Me,mount:Ee},comp:{render:Ie,mount:Te},items:{render:Be,mount:Fe},me:{render:Oe,mount:Ke},compare:{render:Qe,mount:ze}},ta={days:[{id:1,label:"近 1 天",short:"1天"},{id:3,label:"近 3 天",short:"3天"},{id:7,label:"近 7 天",short:"7天"}],ranks:[{id:"all",label:"全段位",hint:"黑铁至王者"},{id:"platinum",label:"铂金+",hint:"铂金及以上 · 推荐"},{id:"diamond",label:"钻石+",hint:"钻石及以上"},{id:"master",label:"大师+",hint:"大师及以上 · 高分局"}]},ws={IRON:"黑铁",BRONZE:"青铜",SILVER:"白银",GOLD:"黄金",PLATINUM:"铂金",EMERALD:"翡翠",DIAMOND:"钻石",MASTER:"大师",GRANDMASTER:"宗师",CHALLENGER:"王者"},ks=[{id:"home",href:"#/home",label:"首页",icon:"home"},{id:"heroes",href:"#/heroes",label:"英雄",icon:"heroes"},{id:"comps",href:"#/comps",label:"阵容",icon:"comps"},{id:"items",href:"#/items",label:"装备",icon:"items"},{id:"me",href:"#/me",label:"我的",icon:"me"}],qt={home:"弈势 · 云顶之弈实时数据",heroes:"英雄强度榜 · 弈势",comps:"阵容雷达 · 弈势",items:"装备与羁绊 · 弈势",me:"我的 · 弈势",compare:"英雄对比 · 弈势"},$t="",ea="",J=null,Ye=null,_=!0,zt=!1,Ht=!1,ct=(t,e=document)=>e.querySelector(t);function Dt(){let s=`/${(location.hash||"#/home").replace(/^#\/?/,"").split("?")[0].replace(/\/+$/,"")||"home"}`;return a.route.path=s,{...se(),path:s}}function aa(t){a.route={...t}}function Ss(){window.history.length>1?window.history.back():location.hash="#/me"}function Gt(t){let e=ct("#tabbar");if(!e)return;let s=["hero","comp","compare"].includes(t.name);e.hidden=s,document.body.classList.toggle("is-detail-route",s),document.body.classList.toggle("is-tab-route",!s);let n=t.name==="hero"?"heroes":t.name==="comp"?"comps":t.name==="compare"?"":t.name;e.querySelectorAll(".tab-item").forEach(i=>{let o=i.dataset.tab===n;i.classList.toggle("is-active",o),o?i.setAttribute("aria-current","page"):i.removeAttribute("aria-current")})}function xs(){let t=ct("#tabbar");t&&(t.innerHTML=ks.map(e=>`<a class="tab-item" href="${e.href}" data-tab="${e.id}"><span class="tab-ico">${l(e.icon,22)}</span><span class="tab-label">${e.label}</span></a>`).join(""))}function xt(){return ta}function Nt(t){if(!t)return;a.status=t,t.filters?.days&&t.filters?.ranks&&(a.filters=t.filters),t.defaults&&(a.defaults=t.defaults);let e=a.filters?.days?.some(n=>n.id===a.filter.days),s=a.filters?.ranks?.some(n=>n.id===a.filter.rank);if(!e||!s){let n=a.defaults||{days:3,rank:"platinum"};et({days:n.days,rank:n.rank}),a.filter={days:n.days,rank:n.rank},et({})}}function _t(t,e){let s=ct("#view");if(!s)return;let n=ct("#tabbar");n&&(n.hidden=!0),s.innerHTML=`
    <div class="boot-screen">
      <div class="boot-brand">${vt(52)}<div><b>弈势</b><small>TFT LIVE</small></div></div>
      <div class="boot-error-card">
        <div class="boot-error-ico">${l("wifiOff",28)}</div>
        <h1>${r(t)}</h1>
        <p>${r(e||"请确认网络连接后重试。")}</p>
        <div class="boot-error-actions">
          <button class="btn btn-primary" type="button" data-action="retry-boot">${l("refresh",17)} 重新加载</button>
        </div>
        <small>如果是在手机上访问，请确认服务器正在运行、手机与电脑在同一网络；或稍后再试。</small>
      </div>
    </div>`,window.__YISHI_BOOTED__=!0}function sa(){let t=ct("#view");if(!t)return;let e=ht(),s=!a.metaLoading&&a.metaError,n=a.metaError||"正在获取最新的英雄、阵容与装备数据…";t.innerHTML=`
    ${U({refresh:!0,search:!1})}
    <div class="view blocking-view">
      <div class="page-heading">
        <div class="page-heading-copy">
          <div class="eyebrow">${s?"CONNECTION ISSUE":"LOADING LIVE DATA"}</div>
          <h1>${s?"数据暂时没有赶上":"正在读取版本数据"}</h1>
          <p>${r(s?"实时源暂时不可用，已保留你的操作与网络设置。":`正在加载 ${e.rank} · ${e.days} 的快照。`)}</p>
        </div>
      </div>
      <div class="context-row">
        <button class="filter-trigger" type="button" data-action="open-filter">${l("sliders",16)}<span>${r(e.rank)} · ${r(e.days)}</span>${l("chevronDown",14)}</button>
        <span class="update-pill"><span class="live-indicator is-stale"><i class="live-dot"></i><span>${s?"暂不可用":"加载中"}</span></span></span>
      </div>
      ${s?`<div class="notice notice-warn">${l("wifiOff",16)}<div><b>无法获取该范围的数据</b><span>${r(n)}</span></div></div><div class="blocking-actions"><button class="btn btn-primary" type="button" data-action="retry-meta">${l("refresh",17)} 再试一次</button><button class="btn btn-soft" type="button" data-action="open-filter">换个数据范围</button></div>`:`<div class="loading-line"><span class="spinner"></span>${r(n)}</div>${be(5,"hero")}`}
    </div>`,Gt(a.route)}async function Ls(){let t=T(),e=ut(t);e?(a.snapshot=e,a.metaLoading=!1):(a.metaLoading=!0,a.snapshot=null),e&&L({preserveScroll:!1,animation:!1,initial:!0});try{let s=await kt(a.filter.days,a.filter.rank);if(T()!==t)return;rt(s),a.snapshot=s,a.metaLoading=!1,a.metaError=null,e?(s.updatedAt!==e.updatedAt||s.stale!==e.stale||s.fetchedAt!==e.fetchedAt)&&L({preserveScroll:!0,animation:!1}):L({preserveScroll:!1,animation:!0,initial:!0})}catch(s){if(T()!==t)return;a.metaLoading=!1,a.metaError=s?.message||"加载失败",e?(L({preserveScroll:!0,animation:!1}),a.online&&S("实时更新失败，当前展示最近一次缓存",{tone:"warn"})):L({preserveScroll:!1,animation:!1})}}async function gt(t,e=null){if(Ht)return;let s=T();if(!(e?.key&&e.key!==s)&&!(t==="sse"&&e?.updatedAt&&a.snapshot?.filter?.key===s&&e.updatedAt===a.snapshot.updatedAt)){Ht=!0;try{let n=await kt(a.filter.days,a.filter.rank);if(T()!==s)return;let i=!a.snapshot||a.snapshot.filter?.key!==s||n.updatedAt!==a.snapshot.updatedAt||n.fetchedAt!==a.snapshot.fetchedAt||n.stale!==a.snapshot.stale;rt(n),a.snapshot=n,a.pendingUpdate=!1,Yt(),i&&(L({preserveScroll:!0,animation:!1}),t!=="poll"&&S(`已同步最新数据 · ${B(n.updatedAt)}`,{iconName:"refresh",duration:2200})),a.sseConnected=!!(J&&J.readyState===1)}catch{}finally{Ht=!1}}}async function Lt(){if(a.online&&!(Ht||a.metaLoading))try{let t=await Ot();a.status=t,t.filters?.days&&t.filters?.ranks&&(a.filters=t.filters);let e=T(),s=t.snapshots?.find(n=>n.key===e);s&&a.snapshot&&(Number(s.fetchedAt)>Number(a.snapshot.fetchedAt||0)||s.updatedAt!==a.snapshot.updatedAt||s.stale===!1&&a.snapshot.stale===!0)&&(a.prefs.autoRefresh?await gt("poll"):Wt())}catch{}}async function Rs(){if(!zt){zt=!0,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.add("is-spinning")),a.prefs.haptics&&M(8);try{let t=await re(a.filter.days,a.filter.rank);rt(t),(a.snapshot?.filter?.key===t.filter?.key||!a.snapshot)&&(a.snapshot=t,a.metaError=null,a.metaLoading=!1),a.pendingUpdate=!1,Yt(),L({preserveScroll:!0,animation:!1}),t.throttled?S("刚刚已同步过，稍后再试"):t.refreshFailed?S("上游暂时繁忙，继续展示最近一次快照",{tone:"warn"}):S(`已同步最新数据 · ${B(t.updatedAt)}`,{iconName:"refresh"})}catch(t){S(t?.message||"刷新失败，请稍后重试",{tone:"error",iconName:"info"})}finally{zt=!1,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.remove("is-spinning"))}}}function Wt(){a.pendingUpdate=!0,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.add("has-update"))}function Yt(){document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.remove("has-update"))}async function Cs(t,e){if(t===a.filter.days&&e===a.filter.rank){W();return}et({days:t,rank:e}),a.filter={days:t,rank:e},a.ui.heroLimit=15,a.ui.compLimit=10,a.ui.itemLimit=12,a.ui.traitLimit=12,a.pendingUpdate=!1,Yt();let s=T(),n=ut(s);a.metaError=null,a.metaLoading=!0,a.snapshot=n||null,L({preserveScroll:!1,animation:!1,scrollTop:!0});try{let i=await kt(t,e);if(T()!==s)return;rt(i),a.snapshot=i,a.metaLoading=!1,a.metaError=null,L({preserveScroll:!!n,animation:!1})}catch(i){if(T()!==s)return;a.metaLoading=!1,a.metaError=i?.message||"加载失败",L({preserveScroll:!!n,animation:!1}),n&&S("实时更新失败，当前展示本地缓存",{tone:"warn"})}}function Ze(t){if(t.name==="hero"){let e=a.championById.get(t.params.id);return e?`${e.name} · 英雄数据 · 弈势`:qt.heroes}if(t.name==="comp"){let e=a.snapshot?.comps?.find(s=>s.id===t.params.id);return e?`${e.title} · 阵容详情 · 弈势`:qt.comps}return qt[t.name]||qt.home}function L({preserveScroll:t=!1,animation:e=!0,scrollTop:s=!1,initial:n=!1,route:i=null}={}){i?aa(i):a.route=Dt();let o=a.route,c=ct("#view");if(!c)return;let d=o.key!==$t;d&&($t=o.key);let p=window.scrollY||0;if(c.classList.toggle("no-enter",!e),!a.catalog){_t("基础数据还没有准备好","无法加载本地或线上的游戏目录数据。");return}if(!a.snapshot){sa(),Gt(o),document.title=Ze(o),(s||d||n)&&requestAnimationFrame(()=>window.scrollTo(0,0));return}let m=We[o.name]||We.home,u;try{u=m.render(o)}catch(v){console.error("[render]",v),u=`<div class="view"><div class="empty-state">${l("info",30)}<h3>页面渲染遇到问题</h3><p>${r(v?.message||"未知错误")}</p><button class="btn btn-primary" type="button" data-action="reload-page">重新加载</button></div></div>`}let h=p;c.innerHTML=u;try{m.mount?.(c,o)}catch(v){console.error("[mount]",v)}Gt(o),document.title=Ze(o),ea=o.name,document.body.classList.toggle("is-home",o.name==="home"),e||requestAnimationFrame(()=>c.classList.remove("no-enter")),s||d&&!t||n?requestAnimationFrame(()=>window.scrollTo(0,0)):t&&requestAnimationFrame(()=>window.scrollTo(0,h))}async function Ms(t){let e=t.dataset.sharePath||"/home",s=t.dataset.shareTitle||"弈势 · 云顶之弈实时数据",n=t.dataset.shareText||"实时查看云顶之弈英雄胜率、阵容与装备数据。",i=!!window.__YISHI_LOCAL_MODE__,o=`${location.origin}${location.pathname}#${e}`;if(navigator.share)try{await navigator.share(i?{title:s,text:n}:{title:s,text:n,url:o});return}catch(d){if(d?.name==="AbortError")return}await Ft(i?n:`${n}
${o}`)?S(i?"数据文案已复制，去粘贴分享吧":"链接与文案已复制，去粘贴分享吧"):S("复制失败，请手动复制地址栏链接",{tone:"warn"})}function Es(t){let e=t.target.closest("[data-action]");if(!e)return;switch(e.dataset.action){case"open-search":t.preventDefault(),na();break;case"refresh":t.preventDefault(),Rs();break;case"retry-boot":t.preventDefault(),location.reload();break;case"open-filter":t.preventDefault(),Ts();break;case"open-info":t.preventDefault(),Ve();break;case"open-item":t.preventDefault(),Pe(e.dataset.itemId);break;case"open-trait":t.preventDefault(),qe(e.dataset.traitId);break;case"open-compare-picker":t.preventDefault(),Ge();break;case"toggle-fav":{t.preventDefault();let n=e.dataset.favType,i=e.dataset.favId;if(n!=="units"&&n!=="comps")break;let o=Et(n,i);a.prefs.haptics&&M(6),S(o?n==="units"?"已收藏英雄":"已收藏阵容":"已取消收藏"),L({preserveScroll:!0,animation:!1});break}case"toggle-compare":{t.preventDefault();let n=e.dataset.unitId,i=wt(n);if(i.reason==="full"){S("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"});break}a.prefs.haptics&&M(6),i.added?S(`已加入对比（${i.count}/3）${i.count>=2?" · 点击按钮进入对比":""}`):S("已从对比中移除"),L({preserveScroll:!0,animation:!1});break}case"share":t.preventDefault(),Ms(e);break;case"go-back":t.preventDefault(),Ss();break;case"skip-main":t.preventDefault(),ct("#view")?.focus();break;case"retry-meta":t.preventDefault(),a.filter&&Is();break;case"reload-page":location.reload();break;default:break}}async function Is(){let{days:t,rank:e}=a.filter;a.metaLoading=!0,a.metaError=null,L({preserveScroll:!1,animation:!1});try{let s=await kt(t,e);if(T()!==T(t,e))return;rt(s),a.snapshot=s,a.metaLoading=!1,L({preserveScroll:!1,animation:!1})}catch(s){a.metaLoading=!1,a.metaError=s?.message||"加载失败",L({preserveScroll:!1,animation:!1})}}function Xe(t){let e=(a.filters?.ranks||ta.ranks).find(s=>s.id===t);return e?Array.isArray(e.tiers)&&e.tiers.length?`${e.hint||""}（${e.tiers.map(s=>ws[s]||s).join(" / ")}）`.trim():e.hint||"":""}function Ts(){let t=a.filters||xt(),e={days:a.filter.days,rank:a.filter.rank},s=T(e.days,e.rank),n=a.snapshot?.filter?.key===s?a.snapshot:null,i=`
    <div class="filter-sheet">
      <p class="filter-intro">${l("info",15)}<span>数据范围同时作用于首页、英雄、阵容、装备与对比。切换后会读取对应快照，通常只需几秒。</span></p>
      <section class="filter-group" aria-labelledby="filter-rank-label">
        <h3 id="filter-rank-label">段位范围</h3>
        <div class="filter-options filter-ranks" role="radiogroup" aria-labelledby="filter-rank-label">
          ${t.ranks.map(o=>`<button class="filter-option ${e.rank===o.id?"is-selected":""}" type="button" role="radio" aria-checked="${e.rank===o.id}" data-filter-rank="${r(o.id)}">
              <span class="filter-radio" aria-hidden="true"><i></i></span>
              <span class="filter-option-text"><b>${r(o.label)}</b><small>${r(o.hint||"")}</small></span>
            </button>`).join("")}
        </div>
        <p class="filter-help" id="filter-rank-help">${r(Xe(e.rank))}</p>
      </section>
      <section class="filter-group" aria-labelledby="filter-days-label">
        <h3 id="filter-days-label">统计时间窗口</h3>
        <div class="filter-options filter-days" role="radiogroup" aria-labelledby="filter-days-label">
          ${t.days.map(o=>`<button class="filter-day ${e.days===o.id?"is-selected":""}" type="button" role="radio" aria-checked="${e.days===o.id}" data-filter-days="${o.id}"><b>${r(o.label)}</b><small>${o.id===1?"最新手感":o.id===3?"版本主流":"更长周期"}</small></button>`).join("")}
        </div>
        <p class="filter-help">时间窗口越短越贴近当下手感，越长样本越稳；榜单默认使用近 3 天。</p>
      </section>
      <div class="filter-sample" id="filter-sample"></div>
      <div class="filter-actions">
        <button class="btn btn-ghost" type="button" data-filter-cancel>取消</button>
        <button class="btn btn-primary" type="button" data-filter-apply>${l("check",17)} 应用并刷新</button>
      </div>
    </div>`;q({title:"选择数据范围",subtitle:"段位 × 时间窗口",html:i,className:"filter-sheet-wrap",onMount({body:o,close:c}){let d=o.querySelector("#filter-rank-help"),p=o.querySelector("#filter-sample"),m=()=>{o.querySelectorAll("[data-filter-rank]").forEach(v=>{let $=v.dataset.filterRank===e.rank;v.classList.toggle("is-selected",$),v.setAttribute("aria-checked",String($))}),o.querySelectorAll("[data-filter-days]").forEach(v=>{let $=Number(v.dataset.filterDays)===Number(e.days);v.classList.toggle("is-selected",$),v.setAttribute("aria-checked",String($))}),d.textContent=Xe(e.rank);let u=T(e.days,e.rank),h=u===s?n:ut(u);if(h){let v=t.days.find(g=>g.id===e.days)?.label||`近 ${e.days} 天`,$=t.ranks.find(g=>g.id===e.rank)?.label||e.rank;p.innerHTML=`<span class="sample-dot"></span><span>${r($)} · ${r(v)} 约有 <b class="num">${D(h.sample)}</b> 场样本${u===s?"（当前）":"（已缓存，切换更快）"}</span>`}else p.innerHTML='<span class="sample-dot"></span><span>该范围尚未缓存，应用后将从实时数据源抓取。</span>'};o.addEventListener("click",u=>{let h=u.target.closest("[data-filter-rank]"),v=u.target.closest("[data-filter-days]");h?(e.rank=h.dataset.filterRank,a.prefs.haptics&&M(5),m()):v?(e.days=Number(v.dataset.filterDays),a.prefs.haptics&&M(5),m()):u.target.closest("[data-filter-cancel]")?c():u.target.closest("[data-filter-apply]")&&(c(),Cs(e.days,e.rank))}),m()}})}function As(t){let e=t.trim().toLowerCase();if(!e)return null;let s=e.split(/\s+/).filter(Boolean),n=a.snapshot,i=u=>s.every(h=>u.toLowerCase().includes(h)),o=new Map((n?.units||[]).map(u=>[u.id,u])),c=a.catalog.champions.filter(u=>i(`${u.name} ${u.traits.join(" ")} ${u.roleLabel} ${u.id}`)).sort((u,h)=>(o.get(h.id)?.rank||99)-(o.get(u.id)?.rank||99)).slice(0,4),d=(n?.comps||[]).filter(u=>i(`${u.title} ${u.featured.join(" ")} ${u.units.map(h=>a.championById.get(h)?.name||"").join(" ")} ${u.traits.map(h=>h.name).join(" ")}`)).slice(0,3),p=(n?.items||[]).filter(u=>i(`${a.itemById.get(u.id)?.name||""} ${z[u.category]||""}`)).slice(0,4),m=(n?.traitSummary||[]).filter(u=>i(`${a.traitById.get(u.id)?.name||""}`)).slice(0,3);return{heroes:c,comps:d,items:p,traits:m,unitMap:o,total:c.length+d.length+p.length+m.length}}function Bs(t){if(!t)return"";if(!t.total)return`<div class="search-empty">${l("search",28)}<h3>没有找到“${r(t.query||"")}”</h3><p>试试英雄名、羁绊名或装备名，例如“洛”“法师”“水银”。</p></div>`;let{heroes:e,comps:s,items:n,traits:i,unitMap:o}=t,c=[];return e.length&&c.push(`<section class="search-group"><h4>英雄 <small>${e.length}</small></h4>${e.map(d=>{let p=o.get(d.id);return`<a class="search-result-row" href="#/hero/${encodeURIComponent(d.id)}"><img src="${r(d.asset)}" width="40" height="40" alt="" loading="lazy" decoding="async"><span><b>${r(d.name)}</b><small>${d.cost} 费 · ${d.traits.slice(0,2).map(r).join(" · ")}</small></span><em>${p?`登顶 ${f(p.winRate,1)}`:""}</em>${l("chevronRight",14)}</a>`}).join("")}</section>`),s.length&&c.push(`<section class="search-group"><h4>阵容 <small>${s.length}</small></h4>${s.map(d=>`<a class="search-result-row" href="#/comp/${encodeURIComponent(d.id)}"><img src="${r(a.championById.get(d.units[0])?.asset||"")}" width="40" height="40" alt="" loading="lazy" decoding="async"><span><b>${r(d.title)}</b><small>${r(d.leveling)} · ${d.units.length} 人成型</small></span><em>前四 ${f(d.top4Rate,1)}</em>${l("chevronRight",14)}</a>`).join("")}</section>`),n.length&&c.push(`<section class="search-group"><h4>装备 <small>${n.length}</small></h4>${n.map(d=>`<button class="search-result-row" type="button" data-action="open-item" data-item-id="${r(d.id)}"><span class="search-item-ico">${(()=>{let p=a.itemById.get(d.id);return p?`<img src="${r(p.icon)}" width="40" height="40" alt="" loading="lazy" decoding="async">`:""})()}</span><span><b>${r(a.itemById.get(d.id)?.name||"")}</b><small>${r(z[d.category]||"装备")}</small></span><em>前四 ${f(d.top4Rate,1)}</em>${l("chevronRight",14)}</button>`).join("")}</section>`),i.length&&c.push(`<section class="search-group"><h4>羁绊 <small>${i.length}</small></h4>${i.map(d=>{let p=a.traitById.get(d.id);return`<button class="search-result-row" type="button" data-action="open-trait" data-trait-id="${r(d.id)}"><span class="search-item-ico"><img src="${r(p?.icon||"")}" width="40" height="40" alt="" loading="lazy" decoding="async"></span><span><b>${r(p?.name||"")}</b><small>${d.isUnique?"独特羁绊":`最佳 ${d.units||"—"} 人档位`}</small></span><em>前四 ${f(d.top4Rate,1)}</em>${l("chevronRight",14)}</button>`}).join("")}</section>`),c.join("")}function na(){let t=a.snapshot,e=t?.units?.[0]?a.championById.get(t.units[0].id):null,s=t?.comps?.[0],n=t?.items?.find(d=>d.category==="completed"),i=[e?.name,s?.featured?.[0]||s?.title?.split("·")[1]?.trim(),a.itemById.get(n?.id)?.name,"法师","护卫"].filter(Boolean).slice(0,5),o=null,c=`
    <div class="search-overlay">
      <label class="search-box search-sheet-box" for="global-search">${l("search",19)}<input id="global-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄、阵容、装备、羁绊…" aria-label="全局搜索"><button class="search-clear" type="button" data-global-clear aria-label="清空搜索" hidden>${l("close",15)}</button></label>
      <div class="search-suggest" id="global-suggest"><span>试试搜索</span>${i.map(d=>`<button type="button" class="search-chip" data-search-suggest="${r(d)}">${r(d)}</button>`).join("")}</div>
      <div class="search-results" id="global-results" aria-live="polite">
        <div class="search-start">
          <div class="search-start-art">${l("search",28)}</div>
          <h3>搜点什么？</h3>
          <p>输入英雄、羁绊或装备名称；当前快照中的 ${t?.units?.length||0} 位英雄、${t?.comps?.length||0} 套阵容都能查到。</p>
        </div>
      </div>
    </div>`;q({title:"全局搜索",subtitle:`SET ${a.catalog.setNumber} · ${t?.patch?.label||""} · 当前数据范围`,html:c,className:"search-sheet",onMount({body:d,close:p}){let m=d.querySelector("#global-search"),u=d.querySelector("#global-results"),h=d.querySelector("[data-global-clear]"),v=()=>{let $=m.value;if(h&&(h.hidden=!$),!$.trim()){o=null,u.innerHTML=`<div class="search-start"><div class="search-start-art">${l("search",28)}</div><h3>搜点什么？</h3><p>输入英雄、羁绊或装备名称；当前快照中的 ${t?.units?.length||0} 位英雄、${t?.comps?.length||0} 套阵容都能查到。</p></div>`;return}o=As($),o.query=$,u.innerHTML=Bs(o)};m?.addEventListener("input",v),m?.addEventListener("search",v),h?.addEventListener("click",()=>{m.value="",m.focus({preventScroll:!0}),v()}),d.addEventListener("click",$=>{let g=$.target.closest("[data-search-suggest]");if(g){m.value=g.dataset.searchSuggest,m.focus({preventScroll:!0}),v();return}$.target.closest("a[href]")&&p()}),requestAnimationFrame(()=>m?.focus({preventScroll:!0}))}})}function Fs(){if(!window.__YISHI_LOCAL_MODE__&&!(!("EventSource"in window)||J)){try{J=new EventSource("/api/events")}catch{J=null;return}J.onopen=()=>{a.sseConnected=!0,a.pendingUpdate&&a.prefs.autoRefresh&&gt("reconnect"),document.querySelectorAll(".live-indicator.is-offline").forEach(t=>t.classList.remove("is-offline"))},J.addEventListener("hello",()=>{a.sseConnected=!0}),J.addEventListener("meta",t=>{let e=null;try{e=JSON.parse(t.data||"{}")}catch{return}if(e.key===T()){if(!a.prefs.autoRefresh){Wt();return}if(document.visibilityState==="hidden"){a.pendingUpdate=!0;return}gt("sse",e)}}),J.onerror=()=>{a.sseConnected=!1}}}function Ps(){clearInterval(Ye),Ye=setInterval(()=>{document.visibilityState==="visible"&&a.online&&Lt()},60*1e3)}function qs(){document.visibilityState==="visible"&&(a.pendingUpdate&&a.prefs.autoRefresh?gt("visibility"):Lt())}function Ns(){window.__YISHI_LOCAL_MODE__||"serviceWorker"in navigator&&window.isSecureContext&&navigator.serviceWorker.register("/sw.js",{scope:"/"}).then(t=>{a.swReady=!0,t.waiting&&t.waiting.postMessage({type:"SKIP_WAITING"}),t.addEventListener("updatefound",()=>{let e=t.installing;e&&e.addEventListener("statechange",()=>{e.state==="installed"&&navigator.serviceWorker.controller&&S("新版本已就绪，重新打开应用后生效",{iconName:"refresh",duration:3200})})}),(location.hostname==="localhost"||location.hostname==="127.0.0.1")&&navigator.serviceWorker.ready.then(e=>{setTimeout(()=>e.active?.postMessage({type:"PRECACHE_ART"}),6e3)}).catch(()=>{})}).catch(()=>{a.swReady=!1})}var Je=!1;function Hs(){Je||(Je=!0,document.addEventListener("click",Es),window.addEventListener("hashchange",()=>{let t=Dt();if(_){a.catalog&&a.snapshot?(W(),L({route:t,preserveScroll:!1,animation:!0,scrollTop:!0})):(aa(t),$t=t.key);return}W();let e=t.key!==$t;L({route:t,preserveScroll:!1,animation:!0,scrollTop:e})}),window.addEventListener("yishi:rerender",t=>{_||L({preserveScroll:t.detail?.preserveScroll!==!1,animation:!1})}),window.addEventListener("yishi:check-updates",()=>Lt()),window.addEventListener("yishi-local-updated",t=>{if(_)return;let e=t.detail?.key;if(!(!e||e!==T())){if(!a.prefs.autoRefresh){Wt();return}document.visibilityState==="visible"?gt("local",{key:e}):a.pendingUpdate=!0}}),window.addEventListener("online",()=>{a.online=!0,_||L({preserveScroll:!0,animation:!1}),a.pendingUpdate&&a.prefs.autoRefresh?gt("online"):Lt()}),window.addEventListener("offline",()=>{a.online=!1,_||L({preserveScroll:!0,animation:!1})}),document.addEventListener("visibilitychange",()=>{_||qs()}),window.addEventListener("beforeinstallprompt",t=>{t.preventDefault(),a.installPrompt=t,!_&&a.route.name==="me"&&L({preserveScroll:!0,animation:!1})}),window.addEventListener("appinstalled",()=>{a.installPrompt=null,a.standalone=!0,S("弈势已安装到你的设备"),!_&&a.route.name==="me"&&L({preserveScroll:!0,animation:!1})}),window.addEventListener("keydown",t=>{(t.ctrlKey||t.metaKey)&&t.key.toLowerCase()==="k"&&(t.preventDefault(),na())}))}async function Ds(){_=!0,xs(),Hs(),a.standalone=!!window.__YISHI_LOCAL_MODE__||window.matchMedia?.("(display-mode: standalone)")?.matches||window.navigator.standalone===!0,a.online=navigator.onLine!==!1,ee();let t=Jt();t&&(Mt(t),a.catalogSource="cache"),a.route=Dt(),$t=a.route.key,window.scrollTo(0,0);let e=!1,s=a.catalog?ut(T()):null;a.catalog&&s&&(a.filters=xt(),Nt({filters:a.filters,defaults:{days:3,rank:"platinum"}}),a.snapshot=s,a.metaLoading=!1,e=!0,L({route:a.route,preserveScroll:!1,animation:!0,initial:!0}));let n=!1;if(a.online)try{let i=await ie(a.prefs.days,a.prefs.rank);if(i?.catalog&&i?.meta&&(Mt(i.catalog),Ut(i.catalog),a.catalogSource="network",a.filters=i.status?.filters||xt(),a.status=i.status||null,Nt(i.status||{filters:a.filters,defaults:a.defaults}),i.meta.filter?.key===T())){let o=a.snapshot,c=!o||o.filter?.key!==i.meta.filter.key||o.updatedAt!==i.meta.updatedAt||o.fetchedAt!==i.meta.fetchedAt||o.stale!==i.meta.stale;rt(i.meta),a.snapshot=i.meta,a.metaLoading=!1,a.metaError=null,n=!0,e?c&&L({route:a.route,preserveScroll:!0,animation:!1}):L({route:a.route,preserveScroll:!1,animation:!0,initial:!0})}}catch(i){console.info("[boot] bootstrap fast path unavailable:",i?.message||i)}if(!n&&!e){let i=null;try{let[o,c]=await Promise.all([ne(),Ot().catch(()=>null)]);Mt(o),Ut(o),a.catalogSource="network",i=c,i&&Nt(i)}catch(o){if(!a.catalog){_=!1,_t("暂时连不上弈势服务",o?.message||"无法加载基础目录数据");return}a.filters=xt()}if(!a.catalog){_=!1,_t("暂时连不上弈势服务","无法加载基础目录数据");return}a.filters||(a.filters=xt()),Nt(i||{filters:a.filters,defaults:{days:3,rank:"platinum"}}),a.route=Dt(),$t=a.route.key,ut(T())||sa(),await Ls(),(!ea||!a.snapshot)&&L({route:a.route,preserveScroll:!0,animation:!1,initial:!0})}_=!1,Fs(),Ps(),Ns(),Lt(),window.__YISHI_BOOTED__=!0}Ds().catch(t=>{console.error("[boot]",t),_=!1,_t("弈势启动时遇到问题",t?.message||"请刷新页面重试"),window.__YISHI_BOOTED__=!0});})();
