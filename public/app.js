(()=>{function o(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function v(t,e=1){let a=Number(t);return Number.isFinite(a)?`${(a*100).toFixed(e)}%`:"—"}function K(t,e=1){let a=Number(t);if(!Number.isFinite(a))return"—";let n=(a*100).toFixed(e);return`${a>0?"+":""}${n}%`}function L(t,e=2){let a=Number(t);return!Number.isFinite(a)||a<=0?"—":a.toFixed(e)}function j(t){let e=Number(t);if(!Number.isFinite(e))return"—";if(e>=1e8)return`${(e/1e8).toFixed(2)}亿`;if(e>=1e4){let a=e/1e4;return`${a>=100?a.toFixed(0):a>=10?a.toFixed(1):a.toFixed(2)}万`}return Math.round(e).toLocaleString("zh-CN")}function J(t,e=2){let a=Number(t);return Number.isFinite(a)?`${a>0?"+":""}${a.toFixed(e)}`:"—"}function _(t){let e=Number(t);if(!Number.isFinite(e)||e<=0)return"—";try{return new Intl.DateTimeFormat("zh-CN",{hour:"2-digit",minute:"2-digit",hour12:!1}).format(new Date(e))}catch{return"—"}}var Q={completed:"成装",special:"特殊",emblem:"纹章",component:"散件"},Te=["completed","special","emblem","component"],Ne={1:"1 费",2:"2 费",3:"3 费",4:"4 费",5:"5 费"};function D(t,e,a){return Math.min(a,Math.max(e,t))}function kt(t,e=null){try{let a=localStorage.getItem(t);return a==null?e:JSON.parse(a)}catch{return e}}function St(t,e){try{return localStorage.setItem(t,JSON.stringify(e)),!0}catch{return!1}}function E(t=8){try{typeof navigator<"u"&&typeof navigator.vibrate=="function"&&navigator.vibrate(t)}catch{}}var qt="yishi:v1:",tt={prefs:`${qt}prefs`,favorites:`${qt}favorites`,compare:`${qt}compare`,catalog:`${qt}catalog`,metaCache:`${qt}meta-cache`},Pe={days:3,rank:"platinum",autoRefresh:!0,haptics:!0,heroSort:"score"};function me(t){let e=t&&typeof t=="object"?t:{};return{days:[1,3,7].includes(Number(e.days))?Number(e.days):Pe.days,rank:["all","platinum","diamond","master"].includes(e.rank)?e.rank:Pe.rank,autoRefresh:e.autoRefresh!==!1,haptics:e.haptics!==!1,heroSort:["score","win","top4","pick","avg","rising"].includes(e.heroSort)?e.heroSort:"score"}}function ls(){let t=kt(tt.favorites,null);return{units:Array.isArray(t?.units)?[...new Set(t.units.filter(e=>typeof e=="string"))]:[],comps:Array.isArray(t?.comps)?[...new Set(t.comps.filter(e=>typeof e=="string"))]:[]}}function cs(){let t=kt(tt.compare,[]);return Array.isArray(t)?[...new Set(t.filter(e=>typeof e=="string"))].slice(0,3):[]}var s={catalog:null,championById:new Map,itemById:new Map,traitById:new Map,traitByName:new Map,championsByTrait:new Map,filters:null,status:null,defaults:{days:3,rank:"platinum"},filter:{days:3,rank:"platinum"},snapshot:null,metaByKey:new Map,metaAccess:new Map,metaLoading:!1,metaError:null,route:{name:"home",path:"/home",params:{},key:"home"},favorites:ls(),compare:cs(),prefs:me(kt(tt.prefs,{})),online:typeof navigator>"u"?!0:navigator.onLine!==!1,sseConnected:!1,installPrompt:null,pendingUpdate:!1,swReady:!1,standalone:!1,catalogSource:"network",ui:{heroQuery:"",heroCost:0,heroSort:"score",heroLimit:15,compQuery:"",compSort:"score",compLimit:10,itemTab:"items",itemQuery:"",itemCategory:"completed",itemSort:"score",itemLimit:12,traitQuery:"",traitKind:"regular",traitSort:"score",traitLimit:12,meFavTab:"units",comparePickerQuery:"",lastListRefresh:0}};s.filter={days:s.prefs.days,rank:s.prefs.rank};s.ui.heroSort=s.prefs.heroSort;function dt(t={}){return s.prefs=me({...s.prefs,...t}),t.days!=null&&(s.filter.days=s.prefs.days),t.rank!=null&&(s.filter.rank=s.prefs.rank),St(tt.prefs,s.prefs),s.prefs}function P(t=s.filter.days,e=s.filter.rank){return`${t}-${e}`}function Wt(t){s.catalog=t,s.championById=new Map,s.itemById=new Map,s.traitById=new Map,s.traitByName=new Map,s.championsByTrait=new Map;for(let e of t.champions||[]){s.championById.set(e.id,e);for(let a of e.traitIds||[])s.championsByTrait.has(a)||s.championsByTrait.set(a,[]),s.championsByTrait.get(a).push(e.id)}for(let e of t.items||[])s.itemById.set(e.id,e);for(let e of t.traits||[])s.traitById.set(e.id,e),s.traitByName.set(e.name,e);s.favorites.units=s.favorites.units.filter(e=>s.championById.has(e)),s.favorites.comps=s.favorites.comps.filter(e=>typeof e=="string"),s.compare=s.compare.filter(e=>s.championById.has(e)),qe(),Gt()}function Fe(){let t=kt(tt.catalog,null);return t&&Array.isArray(t.champions)?t:null}function ue(t){St(tt.catalog,t)}function qe(){St(tt.favorites,s.favorites)}function Gt(){St(tt.compare,s.compare)}function xt(t,e){return!!s.favorites[t]?.includes(e)}function Yt(t,e){if(!Array.isArray(s.favorites[t]))return!1;let a=s.favorites[t],n=a.indexOf(e),i;return n>=0?(a.splice(n,1),i=!1):(a.unshift(e),i=!0),qe(),i}function _t(t){if(!s.championById.has(t))return{added:!1,reason:"missing"};let e=s.compare.indexOf(t);return e>=0?(s.compare.splice(e,1),Gt(),{added:!1,removed:!0,count:s.compare.length}):s.compare.length>=3?{added:!1,reason:"full",count:s.compare.length}:(s.compare.push(t),Gt(),{added:!0,count:s.compare.length})}function Zt(t){s.compare=s.compare.filter(e=>e!==t),Gt()}function ds(){let t=[...s.metaByKey.entries()];t.sort((e,a)=>(s.metaAccess.get(a[0])||0)-(s.metaAccess.get(e[0])||0));for(let[e]of t.slice(3))s.metaByKey.delete(e),s.metaAccess.delete(e);return Object.fromEntries(t.slice(0,3))}function _e(){let t=kt(tt.metaCache,null);if(!t||typeof t!="object")return;let e=Date.now();for(let[a,n]of Object.entries(t))n&&Array.isArray(n.units)&&n.filter?.key===a&&(s.metaByKey.set(a,{...n,stale:!!n.stale,offlineCache:!0}),s.metaAccess.set(a,e-1))}function ps(t){s.metaAccess.set(t,Date.now())}function Lt(t){let e=s.metaByKey.get(t)||null;return e&&ps(t),e}function vt(t,{persist:e=!0}={}){if(!t?.filter?.key)return;let a=t.filter.key;if(s.metaByKey.set(a,t),s.metaAccess.set(a,Date.now()),e){let n=ds();St(tt.metaCache,n)}}function De(){try{for(let t of Object.keys(localStorage))(t.startsWith("yishi:")||t.startsWith("tft-live"))&&localStorage.removeItem(t)}catch{}s.favorites={units:[],comps:[]},s.compare=[],s.metaByKey.clear(),s.metaAccess.clear(),s.prefs=me({}),s.filter={days:s.prefs.days,rank:s.prefs.rank},s.ui.heroSort=s.prefs.heroSort}function Ct(){let t=s.snapshot;if(t?.filter&&t.filter.days===s.filter.days&&t.filter.rank===s.filter.rank)return{days:t.filter.daysLabel,rank:t.filter.rankLabel,text:`${t.filter.rankLabel} · ${t.filter.daysLabel}`};let e=s.filters?.days?.find(n=>n.id===s.filter.days),a=s.filters?.ranks?.find(n=>n.id===s.filter.rank);return{days:e?.label||`近 ${s.filter.days} 天`,rank:a?.label||s.filter.rank,text:`${a?.label||s.filter.rank} · ${e?.label||`近 ${s.filter.days} 天`}`}}function He(){let t={"":"home",home:"home",heroes:"heroes",comps:"comps",items:"items",me:"me",compare:"compare",planner:"planner"},e=s.route.path.split("/").filter(Boolean),a=e[0]||"",n=t[a]||"home",i={},r=n;return a==="hero"&&e[1]?(n="hero",i={id:decodeURIComponent(e[1])},r=`hero:${i.id}`):a==="comp"&&e[1]?(n="comp",i={id:decodeURIComponent(e[1])},r=`comp:${i.id}`):a==="planner"&&e[1]==="comp"&&e[2]?(n="planner",i={compId:decodeURIComponent(e[2])},r=`planner:comp:${i.compId}`):a==="planner"&&e[1]==="code"&&e[2]?(n="planner",i={code:decodeURIComponent(e.slice(2).join("/"))},r=`planner:code:${i.code.slice(0,64)}`):t[a]||(n="home",r="home"),{name:n,params:i,key:r}}var Rt=class extends Error{constructor(e,{status:a=0,retryable:n=!0,detail:i=""}={}){super(e),this.name="ApiError",this.status=a,this.retryable=n,this.detail=i}};async function $t(t,{method:e="GET",timeoutMs:a=3e4,retries:n=0}={}){let i;for(let r=0;r<=n;r+=1){let l=new AbortController,p=setTimeout(()=>l.abort(),a);try{let d=await fetch(t,{method:e,cache:"no-store",signal:l.signal,headers:{Accept:"application/json"}});clearTimeout(p);let c=await d.text(),u=null;try{u=c?JSON.parse(c):null}catch{u=null}if(!d.ok)throw new Rt(u?.error||`请求失败（${d.status}）`,{status:d.status,retryable:d.status>=500||d.status===429,detail:u?.detail||""});return u}catch(d){if(clearTimeout(p),d instanceof Rt){if(i=d,!d.retryable||r===n)throw d}else{let c=d?.name==="AbortError";if(i=new Rt(c?"请求超时，请检查网络后重试":"网络连接异常，请检查网络后重试",{status:0,retryable:!0,detail:String(d?.message||d)}),r===n)throw i}await new Promise(c=>setTimeout(c,500+r*500))}}throw i||new Rt("请求失败")}var Xt=t=>{let e=new URLSearchParams;for(let[a,n]of Object.entries(t))n!=null&&e.set(a,String(n));return e.toString()};function Oe(){return $t("/api/catalog",{timeoutMs:2e4,retries:1})}function he(){return $t("/api/status",{timeoutMs:8e3})}function je(t,e){return $t(`/api/bootstrap?${Xt({days:t,rank:e})}`,{timeoutMs:3e4})}function Dt(t,e){return $t(`/api/meta?${Xt({days:t,rank:e})}`,{timeoutMs:45e3})}function Ue(t,e){return $t(`/api/refresh?${Xt({days:t,rank:e})}`,{method:"POST",timeoutMs:45e3})}function ze(t,e,a){return $t(`/api/unit-detail?${Xt({days:t,rank:e,unit:a})}`,{timeoutMs:3e4,retries:1})}function Ve(){return $t("/api/network",{timeoutMs:12e3})}var Jt={home:'<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9.3V20h13V9.3"/><path d="M9.8 20v-6.2h4.4V20"/>',heroes:'<path d="M12 3.2 14.8 8l5.5 1.1-3.8 4 .7 5.6L12 16.2l-5.2 2.5.7-5.6-3.8-4L9.2 8 12 3.2Z"/>',comps:'<rect x="3.2" y="3.2" width="7.2" height="7.2" rx="2"/><rect x="13.6" y="3.2" width="7.2" height="7.2" rx="2"/><rect x="3.2" y="13.6" width="7.2" height="7.2" rx="2"/><rect x="13.6" y="13.6" width="7.2" height="7.2" rx="2"/>',items:'<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z"/><path d="m4.4 7.6 7.6 4.3 7.6-4.3"/><path d="M12 11.9v9"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4.2 20.2c.7-4 3.6-6.3 7.8-6.3s7.1 2.3 7.8 6.3"/>',search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.4 4.4"/>',refresh:'<path d="M20 7v5h-5"/><path d="M18.4 16.8A8.2 8.2 0 1 1 19.7 9"/>',chevronDown:'<path d="m6 9 6 6 6-6"/>',chevronRight:'<path d="m9 6 6 6-6 6"/>',chevronLeft:'<path d="m15 6-6 6 6 6"/>',arrowRight:'<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',arrowUpRight:'<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',close:'<path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',check:'<path d="m4.5 12.5 5 5L19.5 7"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 10.8v5.4"/><path d="M12 7.3h.01"/>',sliders:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',flame:'<path d="M13.2 2.8c.7 3.4-1.2 4.6-2.3 6.6-1.1 2-.5 3.9.6 4.8-.1-2 1-3.1 1.9-3.9 2.5 2.2 4 4.7 3.2 7.3-.8 2.8-3.1 4.3-5.7 4.3-3.4 0-5.9-2.4-5.9-5.8 0-2.7 1.7-4.9 3.3-6.8 1.6-2 3.6-3.7 4.9-6.5Z"/>',crown:'<path d="M3.5 7.5 7 11l5-6.5L17 11l3.5-3.5-1.5 11h-14L3.5 7.5Z"/><path d="M6 20h12"/>',shield:'<path d="M12 2.8 20 6v6c0 4.6-3.1 7.8-8 9.4C7.1 19.8 4 16.6 4 12V6l8-3.2Z"/><path d="m8.5 12 2.4 2.4 4.7-4.9"/>',share:'<circle cx="18" cy="5" r="2.3"/><circle cx="6" cy="12" r="2.3"/><circle cx="18" cy="19" r="2.3"/><path d="m8 10.9 7.8-4.5M8 13.1l7.8 4.5"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2 7.5 14 3 9.6l6.2-.9L12 3Z"/>',compare:'<path d="M8 4 4 8l4 4"/><path d="M4 8h13"/><path d="m16 12 4 4-4 4"/><path d="M20 16H7"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11"/><path d="M12 13v4M8.5 20h7M10 17h4"/>',bolt:'<path d="M13 2.5 4.8 13h6.4l-1.2 8.5L18.8 11h-6.3l.5-8.5Z"/>',target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',trash:'<path d="M4 7h16M9 7V4.5h6V7M6.3 7l.8 12.5h9.8L17.7 7M10 11v5M14 11v5"/>',download:'<path d="M12 3v12"/><path d="m7 10.5 5 5 5-5"/><path d="M4.5 20h15"/>',qr:'<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18 14h2.5M14 18v2.5h2.5M18 18h2.5v2.5H18z"/>',wifiOff:'<path d="m3 3 18 18"/><path d="M8.5 14.6a5 5 0 0 1 7 0M5 11.2a10 10 0 0 1 3.5-2.2M19 11.2a10 10 0 0 0-8.4-2.6M2.5 7.7A14.3 14.3 0 0 1 6 5.5M21.5 7.7a14.3 14.3 0 0 0-11-3.3"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/>',layers:'<path d="m12 3 9 4.7-9 4.7-9-4.7L12 3Z"/><path d="m3 12 9 4.7 9-4.7M3 16.5l9 4.7 9-4.7"/>',sparkles:'<path d="m12 3 1.7 5.2L19 10l-5.3 1.8L12 17l-1.7-5.2L5 10l5.3-1.8L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',filter:'<path d="M3.5 5h17l-6.4 7.6v5.1l-4.2 2v-7.1L3.5 5Z"/>',sort:'<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',users:'<circle cx="9" cy="8" r="3.2"/><path d="M2.8 19.5c.5-3.5 2.7-5.5 6.2-5.5s5.7 2 6.2 5.5"/><path d="M16 5.4a3 3 0 0 1 0 5.7M17 14c2.4.4 3.8 2.1 4.2 4.8"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',external:'<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13.5V20H4V6h6.5"/>',eye:'<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',trendUp:'<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',trendDown:'<path d="m3 7 6 6 4-4 8 9"/><path d="M15 18h6v-6"/>',book:'<path d="M4 5.5c2.8-.9 5.6-.6 8 1 2.4-1.6 5.2-1.9 8-1V19c-2.8-.9-5.6-.6-8 1-2.4-1.6-5.2-1.9-8-1V5.5Z"/><path d="M12 6.5V20"/>'};function m(t,e=22,a=""){let n=Jt[t]||Jt.info;return`<svg class="ico ${a}" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${n}</svg>`}function it(t,e=22,a=""){return`<svg class="ico ${a}" width="${e}" height="${e}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${Jt[t]||Jt.star}</svg>`}function It(t=34){return`<svg class="brand-mark-svg" width="${t}" height="${t}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="46" height="46" rx="14" fill="#0D1627"/>
    <rect x="1" y="1" width="46" height="46" rx="14" stroke="rgba(255,255,255,.14)"/>
    <rect x="10.5" y="28" width="5.2" height="10" rx="2.6" fill="#A4EC3F" opacity=".55"/>
    <rect x="19.5" y="22" width="5.2" height="16" rx="2.6" fill="#B9F248" opacity=".8"/>
    <rect x="28.5" y="15" width="5.2" height="23" rx="2.6" fill="#D5FF52"/>
    <path d="M9.5 26.5 16 21l5.4 3.2L36 11" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M29.5 11H36v6.5" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`}var te=null,ms=0,Ke=null;function Qe(t){return[...t.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(e=>e.offsetParent!==null||e===document.activeElement)}function Ge(t){document.documentElement.classList.toggle("sheet-open",t),document.body.classList.toggle("sheet-open",t)}function et(){if(!te)return;let{backdrop:t,cleanup:e}=te;e?.(),t.remove(),te=null,Ge(!1)}function A({title:t,subtitle:e="",html:a,onMount:n,dismissible:i=!0,className:r=""}){et();let l=document.getElementById("sheet-root")||document.body,p=`sheet-title-${++ms}`,d=document.createElement("div");d.className="sheet-backdrop",d.innerHTML=`
    <section class="sheet ${o(r)}" role="dialog" aria-modal="true" aria-labelledby="${p}" tabindex="-1">
      <div class="sheet-grab" aria-hidden="true"></div>
      <header class="sheet-head">
        <div class="sheet-head-text">
          <h2 id="${p}">${o(t)}</h2>
          ${e?`<p>${o(e)}</p>`:""}
        </div>
        <button class="icon-btn sheet-close" type="button" aria-label="关闭" data-sheet-close>${m("close",20)}</button>
      </header>
      <div class="sheet-body">${a}</div>
    </section>`;let c=d.querySelector(".sheet"),u=document.activeElement,h=!1,f=g=>{if(g.key==="Escape"&&i){g.preventDefault(),et();return}if(g.key!=="Tab")return;let x=Qe(c);if(!x.length){g.preventDefault(),c.focus();return}let b=x[0],y=x[x.length-1];g.shiftKey&&(document.activeElement===b||document.activeElement===c)?(g.preventDefault(),y.focus()):!g.shiftKey&&document.activeElement===y&&(g.preventDefault(),b.focus())},$=g=>{i&&(g.target===d||g.target.closest?.("[data-sheet-close]"))&&(g.preventDefault(),et())};return d.addEventListener("click",$),document.addEventListener("keydown",f),te={backdrop:d,cleanup:()=>{if(!h&&(h=!0,document.removeEventListener("keydown",f),u&&typeof u.focus=="function"))try{u.focus({preventScroll:!0})}catch{}}},l.appendChild(d),Ge(!0),n?.({sheet:c,close:et,body:c.querySelector(".sheet-body")}),requestAnimationFrame(()=>{if(!c.isConnected)return;let g=c.querySelector("[data-autofocus]")||Qe(c)[0]||c;try{g.focus({preventScroll:!0})}catch{}}),et}function S(t,{tone:e="default",duration:a=2600,iconName:n=null}={}){let i=document.getElementById("toast-root")||document.body;clearTimeout(Ke),i.querySelectorAll(".toast").forEach(p=>p.remove());let r=document.createElement("div");r.className=`toast toast-${e}`,r.setAttribute("role","status");let l=n||(e==="error"||e==="warn"?"info":"check");r.innerHTML=`<span class="toast-ico">${m(l,17)}</span><span>${o(t)}</span>`,i.appendChild(r),requestAnimationFrame(()=>r.classList.add("show")),Ke=setTimeout(()=>{r.classList.remove("show"),setTimeout(()=>r.remove(),240)},a)}function gt({title:t,message:e,confirmLabel:a="确认",cancelLabel:n="取消",danger:i=!1}){return new Promise(r=>{let l=!1,p=c=>{l||(l=!0,et(),r(c))};A({title:t,html:`
        <p class="confirm-text">${o(e)}</p>
        <div class="confirm-actions">
          <button type="button" class="btn btn-ghost" data-confirm-cancel>${o(n)}</button>
          <button type="button" class="btn ${i?"btn-danger":"btn-primary"}" data-confirm-ok>${o(a)}</button>
        </div>`,onMount({body:c}){c.querySelector("[data-confirm-cancel]")?.addEventListener("click",()=>p(!1)),c.querySelector("[data-confirm-ok]")?.addEventListener("click",()=>p(!0)),c.querySelector("[data-confirm-ok]")?.setAttribute("data-autofocus","")}});let d=new MutationObserver(()=>{!document.querySelector("#sheet-root .sheet")&&!l&&(l=!0,d.disconnect(),r(!1))});d.observe(document.getElementById("sheet-root")||document.body,{childList:!0})})}async function Mt(t){try{if(navigator.clipboard?.writeText)return await navigator.clipboard.writeText(t),!0}catch{}try{let e=document.createElement("textarea");e.value=t,e.setAttribute("readonly",""),e.style.position="fixed",e.style.left="-9999px",document.body.appendChild(e),e.select();let a=document.execCommand("copy");return e.remove(),a}catch{return!1}}function rt(t=s.snapshot){let e=t?.updatedAt?_(t.updatedAt):"—",a=!s.online,n=!!t?.stale,i=a?"离线快照":n?t?.refreshing?"同步中":"缓存数据":"实时",r=a?"当前处于离线状态，展示最近一次缓存":n?"实时源暂时不可用，展示最近一次快照":`数据更新于 ${e}`;return`<span class="live-indicator ${a?"is-offline":n?"is-stale":"is-live"}" data-live-state title="${o(r)}"><i class="live-dot" aria-hidden="true"></i><span data-live-text>${i}</span></span>`}function G({refresh:t=!0,search:e=!0}={}){return`
  <header class="topbar">
    <a class="brand" href="#/home" aria-label="弈势 · 首页">
      ${It(36)}
      <span class="brand-type"><b>弈势</b><small>TFT LIVE</small></span>
    </a>
    <div class="top-actions">
      ${e?`<button class="icon-btn" type="button" data-action="open-search" aria-label="搜索英雄、阵容与装备">${m("search",20)}</button>`:""}
      ${t?`<button class="icon-btn refresh-btn" type="button" data-action="refresh" aria-label="立即刷新实时数据">${m("refresh",20)}</button>`:""}
    </div>
  </header>`}function pt({eyebrow:t,title:e,lead:a,actions:n=""}){return`
  <div class="page-heading">
    <div class="page-heading-copy">
      <div class="eyebrow">${o(t)}</div>
      <h1>${o(e)}</h1>
      ${a?`<p>${o(a)}</p>`:""}
    </div>
    ${n?`<div class="page-heading-actions">${n}</div>`:""}
  </div>`}function at(){let t=Ct(),e=s.snapshot,a=e?.updatedAt?_(e.updatedAt):"—";return`
  <div class="context-row">
    <button class="filter-trigger" type="button" data-action="open-filter" aria-label="切换段位与时间范围，当前 ${o(t.text)}">
      ${m("sliders",16)}
      <span>${o(t.rank)} · ${o(t.days)}</span>
      ${m("chevronDown",14,"muted-ico")}
    </button>
    <button class="update-pill" type="button" data-action="open-info" aria-label="查看数据更新时间和口径">
      ${rt(e)}
      <span class="update-time">${o(a)} 更新</span>
      ${m("info",14)}
    </button>
  </div>`}function F(t=s.snapshot){return t?s.online?t.stale?`<div class="notice notice-loading">${m("clock",16)}<div><b>${t.refreshing?"正在同步最新数据":"实时数据暂时不可用"}</b><span>${t.refreshing?"先为你展示最近一次快照，稍后会自动更新。":`当前展示 ${o(_(t.updatedAt))} 的快照，可稍后下拉刷新。`}</span></div></div>`:"":`<div class="notice notice-warn">${m("wifiOff",16)}<div><b>当前处于离线状态</b><span>展示的是最近一次缓存的快照（${o(_(t.updatedAt))} 更新）。恢复网络后会自动尝试同步。</span></div></div>`:""}function R(t,e="md"){let a=String(t||"C").toUpperCase();return`<span class="tier-badge tier-${a.toLowerCase()} ${e==="sm"?"tier-sm":e==="lg"?"tier-lg":""}" aria-label="综合评级 ${a} 级">${a}</span>`}function us(t,{avgPlaceDelta:e=null,compact:a=!1}={}){if(e!=null&&Math.abs(e)>=.01){let i=e<0;return`<span class="trend-chip ${i?"up":"down"}" title="近 1 日平均名次较近 3 日 ${J(e,2)}（越低越好）">${m(i?"trendUp":"trendDown",12)} ${a?"":"均名 "}${J(e,2)}</span>`}if(!Number.isFinite(Number(t))||Math.abs(t)<.001)return"";let n=t>0;return`<span class="trend-chip ${n?"up":"down"}" title="近 1 日登顶率较近 3 日 ${K(t,1)}">${m(n?"trendUp":"trendDown",12)} ${K(t,1)}</span>`}function hs(t){return`<span class="cost-badge cost-${Number(t)||1}" aria-label="${Number(t)||1} 费">${Number(t)||1}</span>`}function yt(t,{showCount:e=!0,size:a="sm"}={}){let n=s.traitById.get(t.id),i=e&&t.units?`<b>${Number(t.units)}</b>`:"";return`<span class="trait-pill trait-${a}">${n?`<img src="${o(n.icon)}" width="18" height="18" alt="" loading="lazy" decoding="async">`:""}<span>${o(t.name||n?.name||t.id)}</span>${i}</span>`}function fe(t,{max:e=6,size:a="sm",label:n=!0}={}){let i=(t||[]).filter(p=>s.championById.has(p)),r=i.slice(0,e),l=i.length-r.length;return`<span class="unit-stack unit-stack-${a}">${r.map(p=>{let d=s.championById.get(p);return`<span class="stack-avatar cost-ring-${d.cost}" title="${o(d.name)}"><img src="${o(d.asset)}" width="36" height="36" alt="${n?o(d.name):""}" loading="lazy" decoding="async"></span>`}).join("")}${l>0?`<span class="stack-more">+${l}</span>`:""}</span>`}function Ye(t,e,{className:a="",size:n=18,stop:i=!0}={}){let r=xt(t,e),l=r?"取消收藏":"收藏";return`<button class="icon-btn fav-btn ${a} ${r?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="${o(t)}" data-fav-id="${o(e)}" aria-label="${l}" aria-pressed="${r}">${r?it("star",n):m("star",n)}</button>`}function Ze(t,{rank:e=t.rank}={}){let a=s.championById.get(t.id);if(!a)return"";let n=a.traits.slice(0,2).map(i=>o(i)).join('<span class="dot-sep">·</span>');return`
  <article class="hero-row tier-row-${String(t.tier||"c").toLowerCase()}" data-unit-id="${o(t.id)}">
    <a class="hero-row-link" href="#/hero/${encodeURIComponent(t.id)}" aria-label="${o(a.name)}，${o(a.roleLabel)}，${(t.winRate*100).toFixed(1)}% 登顶率，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="row-avatar cost-ring-${a.cost}">
        <img src="${o(a.asset)}" width="58" height="58" alt="${o(a.name)}" loading="lazy" decoding="async">
        ${hs(a.cost)}
      </span>
      <span class="hero-row-body">
        <span class="hero-row-title">
          <span class="hero-name">${o(a.name)}</span>
          ${R(t.tier,"sm")}
          ${us(t.momentum?.winRateDelta)}
          <span class="row-spark">${m("chevronRight",16,"muted-ico")}</span>
        </span>
        <span class="hero-traits">${n}</span>
        <span class="hero-metrics">
          <span class="metric metric-primary"><span class="metric-label">登顶</span><b class="num">${v(t.winRate,1)}</b></span>
          <span class="metric"><span class="metric-label">前四</span><b class="num">${v(t.top4Rate,1)}</b></span>
          <span class="metric"><span class="metric-label">登场</span><b class="num">${v(t.pickRate,1)}</b></span>
          <span class="metric"><span class="metric-label">均名</span><b class="num">${L(t.avgPlace,2)}</b></span>
        </span>
      </span>
    </a>
    ${Ye("units",t.id,{className:"row-fav"})}
  </article>`}function Xe(t,{rank:e=t.rank}={}){let a=s.championById.get(t.id);return a?`
  <a class="star-card tier-card-${String(t.tier||"c").toLowerCase()}" href="#/hero/${encodeURIComponent(t.id)}" style="--card-art:url('${o(a.splash)}')">
    <span class="star-card-shade"></span>
    <span class="star-top"><span class="star-rank num">${String(e).padStart(2,"0")}</span>${R(t.tier,"sm")}</span>
    <span class="star-bottom">
      <span class="star-name">${o(a.name)}</span>
      <span class="star-traits">${a.traits.slice(0,2).map(o).join(" · ")}</span>
      <span class="star-stats"><b class="num">${v(t.winRate,1)}</b><span>登顶率</span><i></i><span>前四 <b class="num">${v(t.top4Rate,1)}</b></span></span>
    </span>
  </a>`:""}function ee(t,{rank:e=t.rank,compact:a=!1}={}){let n=(t.traits||[]).slice(0,3).map(i=>yt(i)).join("");return`
  <article class="comp-card ${a?"comp-compact":""}" data-comp-id="${o(t.id)}">
    <a class="comp-card-link" href="#/comp/${encodeURIComponent(t.id)}" aria-label="${o(t.title)}，${(t.top4Rate*100).toFixed(1)}% 前四率，查看阵容详情">
      <div class="comp-card-head">
        <span class="row-rank num">${String(e).padStart(2,"0")}</span>
        <span class="comp-card-title-wrap">
          <span class="comp-card-title"><span>${o(t.title)}</span>${R(t.tier,"sm")}</span>
          <span class="comp-card-sub">${o(t.featured?.length?`核心 ${t.featured.join(" · ")}`:`${t.units.length} 人阵容`)}</span>
        </span>
      </div>
      <div class="comp-card-units">${fe(t.units,{max:6,size:"sm"})}</div>
      <div class="comp-card-metrics">
        <div><span>前四率</span><b class="num">${v(t.top4Rate,1)}</b></div>
        <div><span>登顶率</span><b class="num">${v(t.winRate,1)}</b></div>
        <div><span>登场率</span><b class="num">${v(t.pickRate,2)}</b></div>
        <div><span>平均名次</span><b class="num">${L(t.avgPlace,2)}</b></div>
      </div>
      <div class="comp-card-foot">
        <span class="comp-traits">${n}</span>
        <span class="level-tag">${m("target",12)} ${o(t.leveling)}</span>
      </div>
    </a>
    ${Ye("comps",t.id,{className:"comp-fav"})}
  </article>`}function q(t,{size:e=28,className:a=""}={}){let n=s.itemById.get(t);return n?`<img class="item-icon ${o(a)}" src="${o(n.icon)}" width="${e}" height="${e}" alt="${o(n.name)}" loading="lazy" decoding="async">`:""}function Ht(t,{link:e="",linkText:a="查看全部",sub:n=""}={}){return`
  <div class="section-head">
    <div><h2>${o(t)}</h2>${n?`<p>${o(n)}</p>`:""}</div>
    ${e?`<a class="section-link" href="${e}">${o(a)}${m("arrowRight",14)}</a>`:""}
  </div>`}function O({iconName:t="search",title:e,text:a="",actionHtml:n=""}){return`<div class="empty-state">${m(t,30)}<h3>${o(e)}</h3>${a?`<p>${o(a)}</p>`:""}${n}</div>`}function Je(t=5,e="hero"){return`<div class="skeleton-list" aria-hidden="true">${Array.from({length:t}).map(()=>`
    <div class="skeleton-row skeleton-${e}">
      <span class="sk sk-rank"></span><span class="sk sk-avatar"></span>
      <span class="sk-lines"><span class="sk sk-line w60"></span><span class="sk sk-line w40"></span><span class="sk sk-line w80"></span></span>
    </div>`).join("")}</div>`}function mt(t=s.snapshot){return`
  <footer class="source-foot">
    <span class="source-mark">${m("layers",14)}</span>
    <p>数据来自 MetaTFT 公开聚合结果${t?.patch?.label?` · 版本 ${o(t.patch.label)}`:""} · 每 5 分钟更新<br>非 Riot 官方产品，统计仅供参考。云顶之弈是 Riot Games 的商标。</p>
  </footer>`}function ta(t){let e=(t||[]).filter(w=>Number.isFinite(w.t)&&Number.isFinite(w.avgPlace));if(e.length<2)return"";let a=340,n=112,i=12,r=14,l=e.map(w=>w.avgPlace),p=Math.min(...l),d=Math.max(...l),c=Math.max(.12,d-p);p-=c*.18,d+=c*.18;let u=(a-i*2)/(e.length-1),h=e.map((w,M)=>[i+M*u,r+(w.avgPlace-p)/(d-p)*(n-r*2)]),f=h.map((w,M)=>`${M?"L":"M"}${w[0].toFixed(1)} ${w[1].toFixed(1)}`).join(" "),$=`${f} L${h[h.length-1][0].toFixed(1)} ${n-6} L${h[0][0].toFixed(1)} ${n-6} Z`,g=`trend-${String(Math.round(e[0].t/1e3))}-${e.length}`,x=e[0].avgPlace,b=e[e.length-1].avgPlace,y=b<=x;return`
  <div class="trend-chart-wrap">
    <svg class="trend-chart" viewBox="0 0 ${a} ${n}" role="img" aria-label="近 ${e.length} 个统计日平均名次走势，从 ${x.toFixed(2)} 到 ${b.toFixed(2)}，${y?"走强":"走弱"}">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5FF52" stop-opacity=".24"/><stop offset="1" stop-color="#D5FF52" stop-opacity="0"/></linearGradient></defs>
      <line x1="${i}" y1="${n-6}" x2="${a-i}" y2="${n-6}" stroke="rgba(255,255,255,.08)" stroke-dasharray="2 4"/>
      <path d="${$}" fill="url(#${g})"/>
      <path d="${f}" fill="none" stroke="${y?"#D5FF52":"#FF8C9E"}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${h.map((w,M)=>`<circle cx="${w[0].toFixed(1)}" cy="${w[1].toFixed(1)}" r="${M===h.length-1?3.6:2.4}" fill="${M===h.length-1?"#D5FF52":"#0D1420"}" stroke="${y?"#D5FF52":"#FF8C9E"}" stroke-width="1.6"/>`).join("")}
    </svg>
    <div class="trend-axis"><span>${o(We(e[0].t))} · ${x.toFixed(2)}</span><span>${o(We(e[e.length-1].t))} · ${b.toFixed(2)}</span></div>
  </div>`}function We(t){try{let e=new Date(t);return`${e.getMonth()+1}/${e.getDate()}`}catch{return""}}function ea(t=s.snapshot){return t?`<span class="meta-chip">${m("clock",12)} ${o(j(t.sample))} 场样本</span><span class="meta-chip">${m("layers",12)} ${o(t.patch?.label||"当前版本")}</span>`:""}function aa(t=0){return[0,1,2,3,4,5].map(a=>`<button type="button" class="cost-chip ${Number(t)===a?"is-active":""} ${a?`cost-chip-${a}`:""}" data-cost="${a}" aria-pressed="${Number(t)===a}">${a===0?"全部":`${Ne[a]}`}</button>`).join("")}function fs(t){let e=[...t.units].sort((h,f)=>f.winRate-h.winRate||f.score-h.score)[0],a=[...t.units].sort((h,f)=>f.pickRate-h.pickRate||f.score-h.score)[0],n=[...t.comps].sort((h,f)=>f.pickRate-h.pickRate||f.score-h.score)[0],i=a?s.championById.get(a.id):null,r=t.items.find(h=>h.category==="completed")||t.items[0],l=e?s.championById.get(e.id):null,p=t.comps[0],d=r?s.itemById.get(r.id):null,c=n.featured?.[0]||n.title.split("·").pop().trim()||n.title,u=n.traits?.[0]?.name||n.leveling;return`
  <div class="quick-grid">
    <a class="quick-tile quick-tile-hero" href="#/hero/${encodeURIComponent(e.id)}" aria-label="登顶王 ${o(l?.name||"")}，${v(e.winRate,1)} 登顶率">
      <div class="quick-top"><span class="quick-ico">${m("crown",14)}</span><span>登顶王</span>${R(e.tier,"sm")}</div>
      <div class="quick-main"><img src="${o(l.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"><span><b>${o(l.name)}</b><small>${o(l.traits[0]||"")}</small></span></div>
      <div class="quick-value"><b class="num">${v(e.winRate,1)}</b><small>登顶率</small></div>
    </a>
    <a class="quick-tile quick-tile-comp" href="#/comp/${encodeURIComponent(n.id)}" aria-label="最热阵容 ${o(n.title)}，登场率 ${v(n.pickRate,2)}">
      <div class="quick-top"><span class="quick-ico">${m("flame",14)}</span><span>最热阵容</span></div>
      <div class="quick-main"><img src="${o(s.championById.get(n.units[0])?.asset||"")}" width="42" height="42" alt="" loading="lazy" decoding="async"><span><b>${o(c)}</b><small>${o(u)}</small></span></div>
      <div class="quick-value"><b class="num">${v(n.pickRate,2)}</b><small>登场率</small></div>
    </a>
    <a class="quick-tile quick-tile-item" href="#/items" aria-label="最强成装 ${o(d?.name||"")}，前四率 ${v(r.top4Rate,1)}">
      <div class="quick-top"><span class="quick-ico">${m("shield",14)}</span><span>最强成装</span>${R(r.tier,"sm")}</div>
      <div class="quick-main">${q(r.id,{size:42})}<span><b>${o(d?.name||"")}</b><small>登场 ${v(r.pickRate,1)}</small></span></div>
      <div class="quick-value"><b class="num">${v(r.top4Rate,1)}</b><small>前四率</small></div>
    </a>
  </div>`}function bs(t){let e=[...t.units].sort((i,r)=>{let l=i.momentum?.winRateDelta||0;return(r.momentum?.winRateDelta||0)-l||r.score-i.score}),a=e.filter(i=>(i.momentum?.winRateDelta||0)>2e-4).slice(0,3),n=a.length?a:e.slice(0,3);return n.length?`
  <div class="riser-list">
    ${n.map((i,r)=>{let l=s.championById.get(i.id),p=i.windows?.[1]?.winRate,d=i.windows?.[3]?.winRate,c=i.momentum?.winRateDelta||0;return`
        <a class="riser-row" href="#/hero/${encodeURIComponent(i.id)}" aria-label="${o(l.name)}，近一日登顶率 ${v(p)}，较前三日 ${K(c,2)}">
          <span class="row-rank num">${String(r+1).padStart(2,"0")}</span>
          <span class="riser-avatar cost-ring-${l.cost}"><img src="${o(l.asset)}" width="44" height="44" alt="" loading="lazy" decoding="async"></span>
          <span class="riser-info"><b>${o(l.name)}</b><small>${l.traits.slice(0,2).map(o).join(" · ")}</small></span>
          <span class="riser-values"><span><b class="num">${v(p,1)}</b><small>近 1 日</small></span><span class="riser-vs"><b class="num">${v(d,1)}</b><small>近 3 日</small></span></span>
          ${c>=0?`<span class="trend-chip up">${m("trendUp",12)} ${K(c,2)}</span>`:`<span class="trend-chip down">${m("trendDown",12)} ${K(c,2)}</span>`}
        </a>`}).join("")}
  </div>`:""}function sa(){let t=s.snapshot,e=[...t.units].sort((l,p)=>p.score-l.score)[0]||t.units[0],a=s.championById.get(e.id),n=[...t.comps].slice(0,3),i=[...t.units].slice(0,5),r=_(t.updatedAt);return`
  ${G()}
  <div class="view view-enter home-view">
    <section class="hero-panel" style="--hero-art:url('${o(a.splash)}')" aria-labelledby="home-hero-title">
      <div class="hero-panel-art" aria-hidden="true"></div>
      <div class="hero-panel-glow" aria-hidden="true"></div>
      <div class="hero-panel-top">
        <span class="hero-live">${rt(t)}<span>LIVE</span></span>
        <span class="hero-edition">SET ${o(s.catalog.setNumber)} <i></i> ${o(t.patch.label)}</span>
      </div>
      <div class="hero-copy">
        <div class="hero-kicker">云顶之弈 · 实时数据</div>
        <h1 id="home-hero-title">把版本，<br><span>握在手里。</span></h1>
        <p>${t.units.length} 位英雄、${t.comps.length} 套阵容与实时装备数据。<br>今天该玩谁，一屏就有答案。</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="#/heroes">查看英雄榜 ${m("arrowRight",16)}</a>
          <a class="btn btn-glass" href="#/comps">上分阵容</a>
        </div>
      </div>
      <div class="hero-panel-foot">
        <span class="hero-foot-item">${m("clock",13)} ${o(r)} 更新</span>
        <span class="hero-foot-dot"></span>
        <span class="hero-foot-item">${j(t.sample)} 场对局样本</span>
      </div>
      <div class="hero-watermark num" aria-hidden="true">${o(t.patch.label)}</div>
    </section>

    ${F(t)}
    ${at()}

    <div class="home-meta-row">${ea(t)}<span class="home-meta-note">显示范围与下方所有榜单联动</span></div>

    <section class="home-section" aria-labelledby="quick-title">
      ${Ht("版本风向",{sub:"当前范围下最值得先看的三个答案"})}
      <h2 id="quick-title" class="sr-only">版本风向</h2>
      ${fs(t)}
    </section>

    <section class="home-section" aria-labelledby="star-title">
      ${Ht("版本之子",{link:"#/heroes",linkText:"全部英雄",sub:"综合评级前五 · 登顶率 / 前四率 / 登场率综合计算"})}
      <h2 id="star-title" class="sr-only">版本之子</h2>
      <div class="star-scroller" role="list">${i.map((l,p)=>`<div role="listitem">${Xe(l,{rank:p+1})}</div>`).join("")}</div>
    </section>

    <section class="home-section" aria-labelledby="comps-title">
      ${Ht("上分阵容",{link:"#/comps",linkText:"全部阵容",sub:"按综合强度排序 · 点击查看成员、装备与运营节奏"})}
      <h2 id="comps-title" class="sr-only">上分阵容</h2>
      <div class="comp-list">${n.map(l=>ee(l)).join("")}</div>
    </section>

    <section class="home-section" aria-labelledby="risers-title">
      ${Ht("正在升温",{link:"#/heroes",linkText:"完整榜单",sub:"近 1 日登顶率 − 近 3 日登顶率 · 捕捉短期动量"})}
      <h2 id="risers-title" class="sr-only">正在升温</h2>
      ${bs(t)}
    </section>

    <a class="install-inline" href="#/me" aria-label="前往我的页面安装应用到手机">
      <span class="install-inline-ico">${m("download",20)}</span>
      <span><b>把弈势装进手机</b><small>添加到主屏幕 · 全屏启动 · 离线也能查看最近快照</small></span>
      ${m("chevronRight",18)}
    </a>
    ${mt(t)}
  </div>`}function na(){}var $s=[["score","综合评级"],["win","登顶率最高"],["top4","前四率最高"],["pick","登场率最高"],["avg","平均名次最好"],["rising","短期升温最快"]];function gs(t=s.snapshot,e=s.ui,a=s.championById){let i=String(e.heroQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),r=Number(e.heroCost)||0,l=(t?.units||[]).filter(c=>{let u=a.get(c.id);if(!u||r&&u.cost!==r)return!1;if(!i.length)return!0;let h=`${u.name} ${u.traits.join(" ")} ${u.roleLabel} ${u.id} ${u.cost}费`.toLowerCase();return i.every(f=>h.includes(f))});l=[...l];let p=e.heroSort||"score",d=(c,u)=>String(c.id).localeCompare(String(u.id));switch(p){case"win":l.sort((c,u)=>u.winRate-c.winRate||u.score-c.score||d(c,u));break;case"top4":l.sort((c,u)=>u.top4Rate-c.top4Rate||u.score-c.score||d(c,u));break;case"pick":l.sort((c,u)=>u.pickRate-c.pickRate||u.score-c.score||d(c,u));break;case"avg":l.sort((c,u)=>c.avgPlace-u.avgPlace||u.score-c.score||d(c,u));break;case"rising":l.sort((c,u)=>(u.momentum?.winRateDelta||0)-(c.momentum?.winRateDelta||0)||u.score-c.score||d(c,u));break;default:l.sort((c,u)=>u.score-c.score||d(c,u));break}return l}function ys(t,e){if(!t.length)return`${m("info",15)}<span>换个关键词，或者放宽筛选试试。</span>`;let a=[...t].sort((l,p)=>p.winRate-l.winRate||p.score-l.score)[0],n=s.championById.get(a.id),i=t.filter(l=>l.tier==="S").length,r=Number(e.heroCost)?`${e.heroCost} 费中`:"当前范围";return`${m("bolt",15)}<span>${o(r)}登顶率最高：<b>${o(n?.name||"")}</b> <em class="num">${v(a.winRate,1)}</em><span class="insight-sub">前四 ${v(a.top4Rate,1)} · 共 ${t.length} 位${i?` · ${i} 位 S 级`:""}</span></span>`}function ws(t,e){if(!t.length)return O({iconName:"search",title:"没有找到符合条件的英雄",text:"试试更短的关键词，或清空费用与搜索条件。",actionHtml:'<button class="btn btn-soft" type="button" data-hero-reset>重置筛选</button>'});let a=t.slice(0,e),n=t.length-a.length;return`
    <div class="hero-list">${a.map((i,r)=>Ze(i,{rank:r+1})).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 位</span>
      ${n>0?`<button class="btn btn-soft load-more-btn" type="button" data-hero-more>显示更多英雄 ${m("chevronDown",16)}</button>`:`<span class="list-complete">${m("check",14)} 已到底部</span>`}
    </div>`}function ia(){let t=s.snapshot,e=s.ui;return`
  ${G()}
  <div class="view view-enter heroes-view">
    ${pt({eyebrow:`CHAMPIONS · SET ${s.catalog.setNumber} · ${t.patch.label}`,title:"英雄强度榜",lead:"谁在赢，数据说话。登顶率、前四率与登场率实时更新。"})}
    ${at()}
    ${F(t)}
    <div class="search-row">
      <label class="search-box" for="hero-search">
        ${m("search",18)}
        <input id="hero-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄或羁绊" value="${o(e.heroQuery)}" aria-label="搜索英雄或羁绊">
        <button class="search-clear" type="button" data-search-clear aria-label="清空搜索" ${e.heroQuery?"":"hidden"}>${m("close",15)}</button>
      </label>
      <label class="select-wrap" for="hero-sort">
        <span class="sr-only">排序方式</span>
        <select id="hero-sort" class="sort-select" aria-label="排序方式">
          ${$s.map(([a,n])=>`<option value="${a}" ${e.heroSort===a?"selected":""}>${n}</option>`).join("")}
        </select>
        ${m("chevronDown",14)}
      </label>
    </div>
    <div class="cost-row" role="group" aria-label="按费用筛选">${aa(e.heroCost)}</div>
    <div class="insight-strip" id="hero-insight"></div>
    <div class="list-summary"><span id="hero-list-count"></span><span class="list-summary-note">评级为相对分位 · 非绝对胜率</span></div>
    <div id="hero-list" aria-live="polite"></div>
    ${mt(t)}
  </div>`}function ra(t){let e=s.snapshot,a=s.ui,n=t.querySelector("#hero-search"),i=t.querySelector("[data-search-clear]"),r=t.querySelector("#hero-sort"),l=t.querySelector("#hero-list"),p=t.querySelector("#hero-list-count"),d=t.querySelector("#hero-insight"),c=t.querySelector(".cost-row"),u=()=>{let h=gs(e,s.ui,s.championById);l.innerHTML=ws(h,s.ui.heroLimit),p.textContent=`${h.length} 位英雄`,d.innerHTML=ys(h,s.ui),i.hidden=!s.ui.heroQuery};n?.addEventListener("input",()=>{s.ui.heroQuery=n.value,s.ui.heroLimit=15,u()}),n?.addEventListener("search",()=>{s.ui.heroQuery=n.value,s.ui.heroLimit=15,u()}),i?.addEventListener("click",()=>{s.ui.heroQuery="",s.ui.heroLimit=15,n&&(n.value="",n.focus({preventScroll:!0})),u()}),r?.addEventListener("change",()=>{s.ui.heroSort=r.value,s.ui.heroLimit=15,dt({heroSort:r.value}),s.prefs.haptics&&E(6),u()}),c?.addEventListener("click",h=>{let f=h.target.closest("[data-cost]");f&&(s.ui.heroCost=Number(f.dataset.cost)||0,s.ui.heroLimit=15,c.querySelectorAll("[data-cost]").forEach($=>{let g=Number($.dataset.cost)===s.ui.heroCost;$.classList.toggle("is-active",g),$.setAttribute("aria-pressed",String(g))}),s.prefs.haptics&&E(6),u())}),l?.addEventListener("click",h=>{h.target.closest("[data-hero-more]")?(s.ui.heroLimit+=15,u()):h.target.closest("[data-hero-reset]")&&(s.ui.heroQuery="",s.ui.heroCost=0,s.ui.heroLimit=15,n&&(n.value=""),c?.querySelectorAll("[data-cost]").forEach(f=>{let $=Number(f.dataset.cost)===0;f.classList.toggle("is-active",$),f.setAttribute("aria-pressed",String($))}),u())}),u()}function Ss(t){return(t.traits||[]).map(e=>{let a=s.traitByName.get(e);return a?{id:a.id,name:a.name}:null}).filter(Boolean)}function xs(t){return[{label:"登顶率",value:v(t.winRate,1),hint:"第 1 名占比",color:"lime",width:D(t.winRate*100*2.2,4,100),aria:`登顶率 ${v(t.winRate,1)}`,featured:!0},{label:"前四率",value:v(t.top4Rate,1),hint:"进入前四 · 吃分率",color:"cyan",width:D(t.top4Rate*100,4,100),aria:`前四率 ${v(t.top4Rate,1)}`},{label:"登场率",value:v(t.pickRate,1),hint:"该范围每局出现",color:"violet",width:D(t.pickRate*100*5,4,100),aria:`登场率 ${v(t.pickRate,1)}`},{label:"平均名次",value:L(t.avgPlace,2),hint:"数值越低越好",color:"amber",width:D((8-t.avgPlace)/7*100,4,100),aria:`平均名次 ${L(t.avgPlace,2)}`}].map(a=>`
    <div class="kpi-card kpi-${a.color} ${a.featured?"kpi-featured":""}">
      <div class="kpi-head"><span>${a.label}</span><i class="kpi-dot"></i></div>
      <b class="kpi-value num">${a.value}</b>
      <small>${a.hint}</small>
      <span class="signal-bar" role="img" aria-label="${o(a.aria)}"><i style="width:${a.width.toFixed(1)}%"></i></span>
    </div>`).join("")}function Ls(t,e){let a=[1,3,7].map(c=>({d:c,label:c===1?"近 1 天":`近 ${c} 天`,selected:Number(e.filter.days)===c,data:t.windows?.[c]||null})),n=Math.max(...a.map(c=>c.data?.winRate||0),.01),i=t.momentum?.winRateDelta||0,r=t.momentum?.top4RateDelta||0,l=t.momentum?.avgPlaceDelta||0,p=i>.002?"短期升温":i<-.002?"短期降温":"保持稳定";return`
  <section class="panel performance-panel" aria-labelledby="perf-heading">
    <div class="panel-head">
      <div><h2 id="perf-heading">近期表现</h2><p>不同时间窗口的登顶率，看清短期势头</p></div>
      <span class="mood-chip mood-${i>.002?"up":i<-.002?"down":"flat"}">${p}</span>
    </div>
    <div class="window-grid">
      ${a.map(c=>{let u=c.data?.winRate??null,h=c.data?.top4Rate,f=c.data?.avgPlace;return`
          <div class="window-col ${c.selected?"is-selected":""}">
            <span class="window-label">${c.label}${c.selected?"<i>当前</i>":""}</span>
            <b class="window-value num">${u!=null?v(u,1):"—"}</b>
            <span class="window-bar"><i style="width:${u!=null?D(u/n*100,4,100).toFixed(1):0}%"></i></span>
            <span class="window-sub">前四 ${h!=null?v(h,1):"—"} · 均名 ${f!=null?L(f,2):"—"}</span>
          </div>`}).join("")}
    </div>
    <div class="momentum-card">
      <div class="momentum-main">
        <span class="momentum-title">${m("bolt",14)} 短期动量</span>
        <span class="momentum-desc">近 1 日对比近 3 日</span>
      </div>
      <div class="momentum-values">
        <span><small>登顶率</small><b class="num ${Math.abs(i)<5e-5?"":i>=0?"positive":"negative"}">${Math.abs(i)<5e-5?"0.00%":K(i,2)}</b></span>
        <span><small>前四率</small><b class="num ${Math.abs(r)<5e-5?"":r>=0?"positive":"negative"}">${Math.abs(r)<5e-5?"0.00%":K(r,2)}</b></span>
        <span><small>平均名次</small><b class="num ${Math.abs(l)<.005?"":l<=0?"positive":"negative"}">${Math.abs(l)<.005?"0.00":J(l,2)}</b></span>
      </div>
    </div>
    <div id="unit-history-wrap" class="history-wrap" aria-live="polite"><div class="history-empty"><span class="spinner small"></span><span>正在读取近 7 日平均名次走势…</span></div></div>
  </section>`}function Cs(t,e){let a=e.hotItems?.[t]||[];if(!a.length)return'<section class="panel"><h2 class="panel-title">推荐出装</h2><p class="panel-empty">当前数据源暂未提供这位英雄的热门装备。</p></section>';let n=a.slice(0,6);return`
  <section class="panel items-panel" aria-labelledby="items-heading">
    <div class="panel-head">
      <div><h2 id="items-heading">推荐出装</h2><p>${e.filter?.rank==="platinum"&&Number(e.filter?.days)===3?"按玩家携带率排序的热门装备，点击查看装备详情":"全站默认口径（铂金+ · 近 3 天）的热门装备，点击查看详情"}</p></div>
      <span class="panel-note">TOP ${n.length}</span>
    </div>
    <div class="hot-items-grid">
      ${n.map((r,l)=>{let p=s.itemById.get(r);return p?`<button class="hot-item" type="button" data-action="open-item" data-item-id="${o(r)}" aria-label="查看装备 ${o(p.name)} 的详情">
            <span class="hot-item-rank num">${String(l+1).padStart(2,"0")}</span>
            ${q(r,{size:44})}
            <span class="hot-item-name">${o(p.name)}</span>
          </button>`:""}).join("")}
    </div>
    <div id="unit-builds-wrap" class="unit-builds-wrap" aria-live="polite"><div class="history-empty"><span class="spinner small"></span><span>正在读取热门三件套组合…</span></div></div>
    <p class="panel-footnote">数据口径：热门单件为全站默认口径（铂金+ · 近 3 天）；三件套与近 7 日走势来自单英雄详情管线，跟随当前段位与时间筛选。装备选择请结合来牌与对手阵容灵活调整。</p>
  </section>`}function Rs(t){return`
  <a class="unit-comp-row" href="#/comp/${encodeURIComponent(t.id)}" aria-label="${o(t.title)}，前四率 ${v(t.top4Rate,1)}">
    <span class="unit-comp-main">
      <span class="unit-comp-title">${R(t.tier,"sm")}<b>${o(t.title)}</b></span>
      <small>${o(t.leveling)} · ${t.units.length} 人成型</small>
    </span>
    <span class="unit-comp-stats"><span><small>前四</small><b class="num">${v(t.top4Rate,1)}</b></span><span><small>均名</small><b class="num">${L(t.avgPlace,2)}</b></span></span>
    ${m("chevronRight",16,"muted-ico")}
  </a>`}function Is(t){let e=t.stats||{},a=(i,r=0)=>i==null?"—":Number(i).toFixed(r);return`<div class="stats-grid">${[["生命值",a(e.hp)],["法力值",e.mana!=null?`${a(e.initialMana)} / ${a(e.mana)}`:"—"],["护甲",a(e.armor)],["魔抗",a(e.magicResist)],["攻击力",a(e.attackDamage)],["攻速",a(e.attackSpeed,2)],["攻击距离",e.range!=null?`${a(e.range)} 格`:"—"],["定位",t.roleLabel||"—"]].map(([i,r])=>`<div><span>${o(i)}</span><b class="num">${o(r)}</b></div>`).join("")}</div>`}function oa(t){let e=new Date(t);return`${e.getMonth()+1}/${e.getDate()}`}function Ms(t){let e=(t||[]).filter(N=>Number.isFinite(N.avgPlace)&&N.avgPlace>0),a=e.slice(-7);if(a.length<2)return`<div class="history-empty">${m("clock",14)}<span>数据源暂时只返回了 ${e.length} 个历史数据点，不足以绘制走势图；上方滚动窗口仍然有效。</span></div>`;let n=340,i=104,r=10,l=14,p=a.map(N=>N.avgPlace),d=Math.min(...p),c=Math.max(...p),u=Math.max(.12,c-d);d-=u*.18,c+=u*.18;let h=(n-r*2)/(a.length-1),f=a.map((N,X)=>[r+X*h,l+(N.avgPlace-d)/(c-d)*(i-l*2)]),$=f.map((N,X)=>`${X?"L":"M"}${N[0].toFixed(1)} ${N[1].toFixed(1)}`).join(" "),g=`${$} L${f[f.length-1][0].toFixed(1)} ${i-4} L${f[0][0].toFixed(1)} ${i-4} Z`,x=a[0].avgPlace,b=a[a.length-1].avgPlace,y=b-x,w=y<=0,M=w?"#D5FF52":"#FF8C9E";return`
  <div class="history-chart">
    <div class="history-chart-head">
      <div><b>${m("trendUp",13)} 近 ${a.length} 日平均名次</b><span>按当前段位筛选 · 曲线向上 = 名次变好</span></div>
      <span class="mood-chip ${w?"mood-up":"mood-down"}">${L(x,2)} → ${L(b,2)}（${J(y,2)}）</span>
    </div>
    <svg viewBox="0 0 ${n} ${i}" role="img" aria-label="近 ${a.length} 日平均名次走势，从 ${L(x,2)} 到 ${L(b,2)}">
      <defs><linearGradient id="unitHistoryFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M}" stop-opacity=".22"/><stop offset="1" stop-color="${M}" stop-opacity="0"/></linearGradient></defs>
      <line x1="${r}" y1="${i-4}" x2="${n-r}" y2="${i-4}" stroke="rgba(255,255,255,.08)" stroke-dasharray="2 4"/>
      <path d="${g}" fill="url(#unitHistoryFill)"/>
      <path d="${$}" fill="none" stroke="${M}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${f.map((N,X)=>`<circle cx="${N[0].toFixed(1)}" cy="${N[1].toFixed(1)}" r="${X===f.length-1?3.4:2.2}" fill="${X===f.length-1?M:"#0D1420"}" stroke="${M}" stroke-width="1.6"/>`).join("")}
    </svg>
    <div class="trend-axis"><span>${o(oa(a[0].t))} · ${L(a[0].avgPlace,2)}</span><span>${o(oa(a[a.length-1].t))} · ${L(a[a.length-1].avgPlace,2)}</span></div>
    <p class="chart-note">数据来自 MetaTFT unit_trends 每日数据；该接口仅响应段位筛选，时间窗口固定看最近 ${a.length} 个自然日。</p>
  </div>`}function Es(t){let e=t.builds||[];return e.length?`
  <div class="combo-panel">
    <div class="combo-head"><b>${m("layers",14)} 热门三件套</b><span>单英雄管线 · 按出现场次排序 · 样本 ≥ ${j(t.minBuildCount)} 场</span></div>
    <div class="combo-list">
      ${e.slice(0,4).map(a=>`<div class="combo-row">
            <div class="combo-icons">${a.itemIds.map(n=>`<button type="button" class="combo-icon" data-action="open-item" data-item-id="${o(n)}" aria-label="查看装备 ${o(s.itemById.get(n)?.name||"")}">${q(n,{size:32})}</button>`).join("")}</div>
            <div class="combo-info"><b>${a.itemIds.map(n=>o(s.itemById.get(n)?.name||"")).join(" + ")}</b><small>${j(a.total)} 场 · 前四 ${v(a.top4Rate,1)} · 登场 ${v(a.pickRate,1)}</small></div>
            <div class="combo-avg"><b class="num">${L(a.avgPlace,2)}</b><small>均名</small></div>
          </div>`).join("")}
    </div>
  </div>`:`<div class="history-empty">${m("info",14)}<span>这个筛选范围下三件套样本不足，暂不展示组合排名；可参考上方热门单件。</span></div>`}function As(t,e){let a=e.id,n=xt("units",a),i=s.compare.includes(a),r=`data-action="share" data-share-path="/hero/${encodeURIComponent(a)}" data-share-title="${o(`${t.name} · 英雄强度`)}" data-share-text="${o(`${t.name}：登顶率 ${v(e.winRate,1)}，前四率 ${v(e.top4Rate,1)}，平均名次 ${L(e.avgPlace,2)}。来自弈势的实时云顶数据。`)}"`;return`
  <div class="detail-action-bar">
    <button class="bar-btn ${n?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="units" data-fav-id="${o(a)}" aria-label="${n?"取消收藏英雄":"收藏英雄"}" aria-pressed="${n}">
      ${n?it("star",20):m("star",20)}<span>${n?"已收藏":"收藏"}</span>
    </button>
    ${i?`<a class="btn btn-primary bar-main" href="#/compare">${m("compare",18)} 查看对比 <span class="num">(${s.compare.length})</span></a>`:`<button class="btn btn-primary bar-main" type="button" data-action="toggle-compare" data-unit-id="${o(a)}">${m("plus",18)} 加入对比</button>`}
    <button class="bar-btn" type="button" ${r} aria-label="分享这位英雄的数据">${m("share",20)}<span>分享</span></button>
  </div>`}function la(t){let e=t.params.id,a=s.championById.get(e),n=s.snapshot?.units.find(d=>d.id===e);if(!a||!n)return`
      
      <div class="view detail-missing">
        <div class="detail-topbar detail-topbar-plain"><a class="icon-btn glass" href="#/heroes" aria-label="返回英雄榜">${m("chevronLeft",20)}</a></div>
        ${O({iconName:"search",title:"没有找到这位英雄",text:"数据版本可能已更新，去英雄榜看看当前赛季的英雄。",actionHtml:'<a class="btn btn-primary" href="#/heroes">返回英雄榜</a>'})}
      </div>`;let i=s.snapshot,r=Ss(a),l=i.comps.filter(d=>d.units.includes(e)).sort((d,c)=>c.score-d.score).slice(0,3),p=i.comps.filter(d=>d.units.includes(e)).length;return`
  <div class="view detail-page hero-detail">
    <section class="unit-hero" aria-labelledby="unit-name">
      <img class="unit-hero-art" src="${o(a.splash)}" width="720" height="405" alt="" fetchpriority="high" decoding="async">
      <div class="unit-hero-shade"></div>
      <div class="detail-topbar">
        <a class="icon-btn glass" href="#/heroes" aria-label="返回英雄榜">${m("chevronLeft",20)}</a>
        <button class="icon-btn glass" type="button" data-action="share" data-share-path="/hero/${encodeURIComponent(e)}" data-share-title="${o(`${a.name} · 英雄强度`)}" data-share-text="${o(`${a.name}：登顶率 ${v(n.winRate,1)}，前四率 ${v(n.top4Rate,1)}。来自弈势的实时云顶数据。`)}" aria-label="分享">${m("share",19)}</button>
      </div>
      <div class="unit-hero-content">
        <div class="unit-kicker"><span class="cost-text cost-text-${a.cost}">${a.cost} 费</span><span>${o(a.roleLabel)}</span><span class="unit-kicker-sep"></span><span>${o(i.patch.label)} · ${o(i.filter.rankLabel)}</span></div>
        <div class="unit-title-line"><h1 id="unit-name">${o(a.name)}</h1>${R(n.tier,"lg")}</div>
        <div class="unit-traits">${r.map(d=>yt(d,{showCount:!1})).join("")}</div>
      </div>
    </section>

    <div class="detail-body">
      ${F(i)}
      <div class="detail-context">
        <button class="filter-trigger" type="button" data-action="open-filter">${m("sliders",15)}<span>${o(i.filter.rankLabel)} · ${o(i.filter.daysLabel)}</span>${m("chevronDown",13)}</button>
        <button class="update-pill" type="button" data-action="open-info">${rt(i)}<span class="update-time">${o(_(i.updatedAt))} 更新</span>${m("info",13)}</button>
      </div>

      <section class="kpi-grid" aria-label="核心指标">
        ${xs(n)}
      </section>
      <div class="rank-line">
        <span class="rank-line-block">${m("trophy",14)} 综合评级 <b>${n.tier}</b> 级</span>
        <span>全英雄 <b class="num">#${n.rank}</b> / ${i.units.length}</span>
        <button class="text-link" type="button" data-action="open-info">评级说明</button>
      </div>

      ${Ls(n,i)}
      ${Cs(e,i)}

      <section class="panel adapt-panel" aria-labelledby="adapt-heading">
        <div class="panel-head">
          <div><h2 id="adapt-heading">适配阵容</h2><p>${p?`当前范围共有 ${p} 套高胜率阵容携带 ${o(a.name)}`:`当前范围暂无携带 ${o(a.name)} 的成型阵容`}</p></div>
        </div>
        ${l.length?`<div class="unit-comp-list">${l.map(Rs).join("")}</div>`:'<p class="panel-empty">当前范围的成型阵容聚类里没有固定携带这位英雄的配方。高费英雄常作为后期拼图灵活上场，可以先参考上方出装，或调整段位 / 时间范围再看看。</p>'}
      </section>

      <section class="panel ability-panel" aria-labelledby="ability-heading">
        <div class="panel-head">
          <div><h2 id="ability-heading">英雄技能</h2><p>${o(a.ability.name||"技能详情")} · 基础属性一览</p></div>
        </div>
        ${a.ability.desc?`<p class="ability-desc">${o(a.ability.desc)}</p><p class="panel-footnote">技能文案为数据源的中文简介，具体数值与加成以游戏内为准。</p>`:""}
        ${Is(a)}
      </section>

      <p class="detail-footnote">评级与强度分为弈势对当前范围数据的二次计算，不代表绝对胜率；数据每 5 分钟从 MetaTFT 公开接口同步。</p>
    </div>
    ${As(a,n)}
  </div>`}function ca(t,e){let a=e.params.id,n=t.querySelector("#unit-history-wrap"),i=t.querySelector("#unit-builds-wrap");if(!n&&!i)return;let r=!1,l=new MutationObserver(()=>{(!n||!n.isConnected)&&(!i||!i.isConnected)&&(r=!0,l.disconnect())});l.observe(t,{childList:!0,subtree:!0}),ze(s.filter.days,s.filter.rank,a).then(p=>{r||(n?.isConnected&&(n.innerHTML=Ms(p.history||[])),i?.isConnected&&(i.innerHTML=Es(p)))}).catch(p=>{console.warn("[unit-detail]",p?.message||p),!r&&(n?.isConnected&&(n.innerHTML=`<div class="history-empty">${m("clock",14)}<span>近 7 日走势暂时不可用，不影响上方实时数据。</span></div>`),i?.isConnected&&(i.innerHTML=`<div class="history-empty">${m("info",14)}<span>三件套组合暂时不可用，可参考上方热门单件。</span></div>`))})}var Ts=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]];function Ns(t=s.snapshot,e=s.ui,a=s.championById,n=s.traitById){let i=String(e.compQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),r=(t?.comps||[]).filter(d=>{if(!i.length)return!0;let c=(d.units||[]).map($=>a.get($)?.name||"").join(" "),u=(d.featured||[]).join(" "),h=(d.traits||[]).map($=>`${$.name} ${n.get($.id)?.name||""}`).join(" "),f=`${d.title} ${u} ${c} ${h}`.toLowerCase();return i.every($=>f.includes($))});r=[...r];let l=e.compSort||"score",p=(d,c)=>c.score-d.score||String(d.id).localeCompare(String(c.id));switch(l){case"top4":r.sort((d,c)=>c.top4Rate-d.top4Rate||p(d,c));break;case"win":r.sort((d,c)=>c.winRate-d.winRate||p(d,c));break;case"pick":r.sort((d,c)=>c.pickRate-d.pickRate||p(d,c));break;case"avg":r.sort((d,c)=>d.avgPlace-c.avgPlace||p(d,c));break;default:r.sort(p);break}return r}function Ps(t){let e=t.builds?.[0]?.unitId||t.units[0],a=s.championById.get(e)||s.championById.get(t.units[0]),n=(t.traits||[]).slice(0,3).map(i=>yt(i)).join("");return`
  <a class="featured-comp" href="#/comp/${encodeURIComponent(t.id)}" style="--comp-art:url('${o(a?.splash||"")}')" aria-label="本期首选阵容 ${o(t.title)}，前四率 ${v(t.top4Rate,1)}，查看详情">
    <span class="featured-art" aria-hidden="true"></span>
    <span class="featured-shade" aria-hidden="true"></span>
    <span class="featured-top">
      <span class="featured-label">${m("sparkles",14)} 本期首选</span>
      <span class="featured-rank">${R(t.tier,"sm")} <span class="num">#${String(t.rank).padStart(2,"0")}</span></span>
    </span>
    <span class="featured-body">
      <span class="featured-title">${o(t.title)}</span>
      <span class="featured-sub">${o(t.featured?.length?`核心 ${t.featured.join(" · ")}`:`${t.units.length} 人成型`)} · ${o(t.leveling)}</span>
      <span class="featured-comps">
        <span><small>前四率</small><b class="num">${v(t.top4Rate,1)}</b></span>
        <span><small>登顶率</small><b class="num">${v(t.winRate,1)}</b></span>
        <span><small>登场率</small><b class="num">${v(t.pickRate,2)}</b></span>
        <span><small>平均名次</small><b class="num">${L(t.avgPlace,2)}</b></span>
      </span>
    </span>
    <span class="featured-bottom">
      <span class="featured-units">${fe(t.units,{max:6,size:"sm"})}</span>
      <span class="featured-go">查看运营细节 ${m("arrowRight",14)}</span>
    </span>
  </a>`}function Fs(t,e){if(!t.length)return`${m("info",15)}<span>暂时没有这类阵容，换个英雄或羁绊试试。</span>`;let a=[...t].sort((i,r)=>r.top4Rate-i.top4Rate||r.score-i.score)[0],n=[...t].sort((i,r)=>i.avgPlace-r.avgPlace||r.score-i.score)[0];return e?`${m("search",15)}<span>找到 <b>${t.length}</b> 套相关阵容<span class="insight-sub">前四率最高：${o(a.title)} ${v(a.top4Rate,1)}</span></span>`:`${m("bolt",15)}<span>${t.length} 套成型阵容 · 平均名次最好 <b>${o(n.title)}</b> <em class="num">${L(n.avgPlace,2)}</em><span class="insight-sub">前四率最高：${o(a.title)} ${v(a.top4Rate,1)}</span></span>`}function qs(t,e){if(!t.length)return O({iconName:"search",title:"没有找到匹配的阵容",text:"可以搜索主 C 英雄名或羁绊名，比如“德莱文”“花式射手”。",actionHtml:'<button class="btn btn-soft" type="button" data-comp-reset>清空搜索</button>'});let a=t.slice(0,e),n=t.length-a.length;return`
    <div class="comp-list">${a.map((i,r)=>ee(i,{rank:r+1})).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 套</span>
      ${n>0?`<button class="btn btn-soft load-more-btn" type="button" data-comp-more>显示更多阵容 ${m("chevronDown",16)}</button>`:`<span class="list-complete">${m("check",14)} 已到底部</span>`}
    </div>`}function da(){let t=s.snapshot,e=s.ui,a=[...t.comps].sort((n,i)=>i.score-n.score)[0];return`
  ${G()}
  <div class="view view-enter comps-view">
    ${pt({eyebrow:`COMPS · SET ${s.catalog.setNumber} · ${t.patch.label}`,title:"阵容雷达",lead:"从成型羁绊到核心出装，照着抄也能稳稳上分。"})}
    ${at()}
    ${F(t)}
    <div id="comps-featured-wrap">
      ${a?Ps(a):""}
      <div class="featured-note">${m("users",13)} 从 ${j(t.sample)} 场对局中识别出的高胜率成型阵容</div>
    </div>
    <div class="search-row search-row-single">
      <label class="search-box" for="comp-search">
        ${m("search",18)}
        <input id="comp-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄或羁绊" value="${o(e.compQuery)}" aria-label="搜索阵容、英雄或羁绊">
        <button class="search-clear" type="button" data-comp-clear aria-label="清空搜索" ${e.compQuery?"":"hidden"}>${m("close",15)}</button>
      </label>
      <label class="select-wrap" for="comp-sort">
        <span class="sr-only">排序方式</span>
        <select id="comp-sort" class="sort-select" aria-label="阵容排序方式">
          ${Ts.map(([n,i])=>`<option value="${n}" ${e.compSort===n?"selected":""}>${i}</option>`).join("")}
        </select>
        ${m("chevronDown",14)}
      </label>
    </div>
    <div class="insight-strip" id="comp-insight"></div>
    <div class="list-heading-row"><h2 id="comps-list-heading">完整排行</h2><span class="list-summary-note" id="comp-count"></span></div>
    <div id="comp-list" aria-live="polite"></div>
    ${mt(t)}
  </div>`}function pa(t){let e=s.snapshot,a=s.ui,n=t.querySelector("#comp-search"),i=t.querySelector("[data-comp-clear]"),r=t.querySelector("#comp-sort"),l=t.querySelector("#comp-list"),p=t.querySelector("#comp-count"),d=t.querySelector("#comp-insight"),c=t.querySelector("#comps-featured-wrap"),u=t.querySelector("#comps-list-heading"),h=({fromInput:f=!1}={})=>{let $=String(s.ui.compQuery||"").trim(),g=Ns(e,s.ui,s.championById,s.traitById);l.innerHTML=qs(g,s.ui.compLimit),p.textContent=`${g.length} 套阵容`,d.innerHTML=Fs(g,$),i&&(i.hidden=!s.ui.compQuery),c&&(c.hidden=!!$),u&&(u.textContent=$?"搜索结果":"完整排行"),f&&n&&n.setAttribute("aria-describedby","comp-insight")};n?.addEventListener("input",()=>{s.ui.compQuery=n.value,s.ui.compLimit=10,h({fromInput:!0})}),n?.addEventListener("search",()=>{s.ui.compQuery=n.value,s.ui.compLimit=10,h()}),i?.addEventListener("click",()=>{s.ui.compQuery="",s.ui.compLimit=10,n&&(n.value="",n.focus({preventScroll:!0})),h()}),r?.addEventListener("change",()=>{s.ui.compSort=r.value,s.ui.compLimit=10,s.prefs.haptics&&E(6),h()}),l?.addEventListener("click",f=>{f.target.closest("[data-comp-more]")?(s.ui.compLimit+=10,h()):f.target.closest("[data-comp-reset]")&&(s.ui.compQuery="",s.ui.compLimit=10,n&&(n.value=""),h())}),h()}function Ds(t){return[{label:"前四率",value:v(t.top4Rate,1),hint:"稳定吃分能力",color:"cyan",width:D(t.top4Rate*100,4,100),featured:!0},{label:"登顶率",value:v(t.winRate,1),hint:"第 1 名占比",color:"lime",width:D(t.winRate*100*2.4,4,100)},{label:"登场率",value:v(t.pickRate,2),hint:"占全部统计对局",color:"violet",width:D(t.pickRate*100*10,4,100)},{label:"平均名次",value:L(t.avgPlace,2),hint:"数值越低越好",color:"amber",width:D((8-t.avgPlace)/7*100,4,100)}].map(a=>`
    <div class="kpi-card kpi-${a.color} ${a.featured?"kpi-featured":""}">
      <div class="kpi-head"><span>${a.label}</span><i class="kpi-dot"></i></div>
      <b class="kpi-value num">${a.value}</b><small>${a.hint}</small>
      <span class="signal-bar"><i style="width:${a.width.toFixed(1)}%"></i></span>
    </div>`).join("")}function Hs(t){return`<div class="member-grid">${t.units.map(e=>{let a=s.championById.get(e);if(!a)return"";let n=t.builds?.some(i=>i.unitId===e);return`<a class="member-card ${n?"is-core":""}" href="#/hero/${encodeURIComponent(e)}" aria-label="${o(a.name)}，${a.cost} 费${n?"，核心携带":""}">
        <span class="member-avatar cost-ring-${a.cost}"><img src="${o(a.asset)}" width="54" height="54" alt="" loading="lazy" decoding="async">${n?'<i class="core-dot" title="核心携带"></i>':""}</span>
        <b>${o(a.name)}</b><small class="num">${a.cost} 费</small>
      </a>`}).join("")}</div>`}function Os(t){return t.builds?.length?`<div class="build-list">${t.builds.slice(0,4).map(e=>{let a=s.championById.get(e.unitId);return a?`
      <div class="build-card">
        <div class="build-head">
          <a class="build-unit" href="#/hero/${encodeURIComponent(a.id)}">
            <span class="build-avatar cost-ring-${a.cost}"><img src="${o(a.asset)}" width="44" height="44" alt="${o(a.name)}" loading="lazy" decoding="async"></span>
            <span><b>${o(a.name)}</b><small>${j(e.count)} 场 · 平均名次 <em class="num">${L(e.avgPlace,2)}</em></small></span>
          </a>
          ${e.placeChange<-.02?`<span class="build-delta up">${J(e.placeChange,2)} 名次</span>`:""}
        </div>
        <div class="build-items">
          ${e.itemIds.map(n=>{let i=s.itemById.get(n);return`<button class="build-item" type="button" data-action="open-item" data-item-id="${o(n)}" aria-label="查看装备 ${o(i?.name||"")}">
                ${q(n,{size:34})}<span>${o(i?.name||"")}</span>
              </button>`}).join("")}
        </div>
      </div>`:""}).join("")}</div>`:'<p class="panel-empty">这套阵容暂无稳定的三件套样本，可以按主 C 定位灵活分配装备。</p>'}function js(t){let e=t.topItems||[];return e.length?`<div class="top-items-list">${e.slice(0,5).map(a=>`
    <button class="top-item-row" type="button" data-action="open-item" data-item-id="${o(a.id)}" aria-label="查看装备 ${o(s.itemById.get(a.id)?.name||"")}">
      ${q(a.id,{size:32})}
      <span class="top-item-name">${o(s.itemById.get(a.id)?.name||"")}</span>
      <span class="top-item-stat"><small>均名</small><b class="num">${L(a.avgPlace,2)}</b></span>
      ${m("chevronRight",14,"muted-ico")}
    </button>`).join("")}</div>`:'<p class="panel-empty">暂无热门装备数据。</p>'}function Us(t){return`<div class="trait-grid">${t.traits.map(e=>{let a=s.traitById.get(e.id);return a?`<div class="trait-row-card ${e.isUnique?"is-unique":""}">
        <span class="trait-row-icon"><img src="${o(a.icon)}" width="28" height="28" alt="" loading="lazy" decoding="async"></span>
        <span class="trait-row-text"><b>${o(a.name)}</b><small>${e.isUnique?"独特羁绊":e.units?`${e.units} 人激活`:"已激活"}</small></span>
        ${e.units?`<span class="trait-count-badge num">${e.units}</span>`:""}
      </div>`:""}).join("")}</div>`}function zs(t){let e=t.builds?.[0]?.unitId||t.units[0],a=s.championById.get(e),n=t.builds?.find(l=>l.unitId===e)||t.builds?.[0],i=n?n.itemIds.map(l=>s.itemById.get(l)?.name).filter(Boolean).join(" + "):"",r=t.traits.find(l=>!l.isUnique&&l.units)||t.traits[0];return`
  <div class="summary-card">
    <div class="summary-card-title">${m("book",15)} 一眼看懂这套阵容</div>
    <ul>
      <li>${m("target",14)}<span><b>核心：</b>${o(a?.name||"主 C")}${i?`，热门三件套为 ${o(i)}`:"，按对局装备灵活选择"}。</span></li>
      <li>${m("users",14)}<span><b>成型：</b>${t.units.length} 人口${r?`，核心羁绊 ${o(r.name)}${r.units?`（${r.units} 人）`:""}`:""}，平均名次 <b class="num">${L(t.avgPlace,2)}</b>。</span></li>
      <li>${m("clock",14)}<span><b>节奏：</b>${o(t.leveling)}；当前范围登场率 <b class="num">${v(t.pickRate,2)}</b>，前四率 <b class="num">${v(t.top4Rate,1)}</b>。</span></li>
    </ul>
  </div>`}function Vs(t){let e=xt("comps",t.id),a=`data-action="share" data-share-path="/comp/${encodeURIComponent(t.id)}" data-share-title="${o(t.title)}" data-share-text="${o(`${t.title}：前四率 ${v(t.top4Rate,1)}，登顶率 ${v(t.winRate,1)}，平均名次 ${L(t.avgPlace,2)}。来自弈势的云顶阵容雷达。`)}"`;return`
  <div class="detail-action-bar">
    <button class="bar-btn ${e?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="comps" data-fav-id="${o(t.id)}" aria-label="${e?"取消收藏阵容":"收藏阵容"}" aria-pressed="${e}">
      ${e?it("star",20):m("star",20)}<span>${e?"已收藏":"收藏"}</span>
    </button>
    <a class="btn btn-primary bar-main" href="#/comps">${m("comps",18)} 全部阵容</a>
    <button class="bar-btn" type="button" ${a} aria-label="分享这套阵容">${m("share",20)}<span>分享</span></button>
  </div>`}function Ks(t){return`<section class="planner-cta" aria-label="在阵容工坊中调整这套阵容">
    <span class="planner-cta-icon">${m("layers",22)}</span>
    <div class="planner-cta-text"><b>把这套阵容带进阵容工坊</b><p>自动放入 ${t.units.length} 名英雄、核心装备与推荐星级；可自行改站位、换装备，实时看羁绊与手牌匹配。</p></div>
    <a class="btn btn-primary btn-sm planner-cta-btn" href="#/planner/comp/${encodeURIComponent(t.id)}">调整站位 ${m("arrowRight",14)}</a>
  </section>`}function ma(t){let e=s.snapshot?.comps.find(c=>c.id===t.params.id);if(!e)return`
      <div class="view detail-missing">
        <div class="detail-topbar detail-topbar-plain"><a class="icon-btn glass" href="#/comps" aria-label="返回阵容雷达">${m("chevronLeft",20)}</a></div>
        ${O({iconName:"comps",title:"没有找到这套阵容",text:"阵容聚类会随版本和筛选范围变化，去阵容雷达看看当前的成型阵容。",actionHtml:'<a class="btn btn-primary" href="#/comps">返回阵容雷达</a>'})}
      </div>`;let a=s.snapshot,n=e.builds?.[0]?.unitId||e.units[0],i=s.championById.get(n)||s.championById.get(e.units[0]),r=e.trends?.[0]?.avgPlace,l=e.trends?.[e.trends.length-1]?.avgPlace,p=r!=null&&l!=null?`${L(r,2)} → ${L(l,2)}`:"",d=r!=null&&l!=null&&l<=r;return`
  <div class="view detail-page comp-detail">
    <section class="comp-hero" style="--comp-art:url('${o(i?.splash||"")}')" aria-labelledby="comp-title">
      <span class="comp-hero-art" aria-hidden="true"></span>
      <span class="comp-hero-shade" aria-hidden="true"></span>
      <div class="detail-topbar">
        <a class="icon-btn glass" href="#/comps" aria-label="返回阵容雷达">${m("chevronLeft",20)}</a>
        <button class="icon-btn glass" type="button" data-action="share" data-share-path="/comp/${encodeURIComponent(e.id)}" data-share-title="${o(e.title)}" data-share-text="${o(`${e.title}：前四率 ${v(e.top4Rate,1)}，登顶率 ${v(e.winRate,1)}。`)}" aria-label="分享阵容">${m("share",19)}</button>
      </div>
      <div class="comp-hero-content">
        <div class="unit-kicker"><span>阵容雷达</span><span class="unit-kicker-sep"></span><span>第 ${e.rank} 名 / ${a.comps.length} 套</span><span class="unit-kicker-sep"></span><span>${o(a.patch.label)}</span></div>
        <div class="comp-title-line"><h1 id="comp-title">${o(e.title)}</h1>${R(e.tier,"lg")}</div>
        <div class="comp-subline">${o(e.featured?.length?`核心 ${e.featured.join(" · ")}`:"成型阵容")}<span>·</span>${e.units.length} 人口<span>·</span>${o(e.leveling)}</div>
        <div class="unit-traits">${e.traits.slice(0,4).map(c=>yt(c)).join("")}</div>
      </div>
    </section>

    <div class="detail-body">
      ${F(a)}
      <div class="detail-context">
        <button class="filter-trigger" type="button" data-action="open-filter">${m("sliders",15)}<span>${o(a.filter.rankLabel)} · ${o(a.filter.daysLabel)}</span>${m("chevronDown",13)}</button>
        <button class="update-pill" type="button" data-action="open-info">${rt(a)}<span class="update-time">${o(_(a.updatedAt))} 更新</span>${m("info",13)}</button>
      </div>

      <section class="kpi-grid" aria-label="阵容核心指标">${Ds(e)}</section>
      ${zs(e)}
      ${Ks(e)}

      <section class="panel members-panel" aria-labelledby="members-heading">
        <div class="panel-head">
          <div><h2 id="members-heading">阵容成员</h2><p>${e.units.length} 人成型 · 带光点的为核心装备携带者，点击可查看英雄</p></div>
        </div>
        ${Hs(e)}
      </section>

      <section class="panel builds-panel" aria-labelledby="builds-heading">
        <div class="panel-head">
          <div><h2 id="builds-heading">核心出装</h2><p>这套阵容中实际出现最多的三件套</p></div>
          <span class="panel-note">按场次排序</span>
        </div>
        ${Os(e)}
      </section>

      <div class="comp-detail-grid">
        <section class="panel top-items-panel" aria-labelledby="top-items-heading">
          <div class="panel-head"><div><h2 id="top-items-heading">热门装备</h2><p>阵容内携带最多的装备</p></div></div>
          ${js(e)}
        </section>
        <section class="panel traits-panel" aria-labelledby="comp-traits-heading">
          <div class="panel-head"><div><h2 id="comp-traits-heading">羁绊构成</h2><p>已激活的羁绊与独特羁绊</p></div></div>
          ${Us(e)}
        </section>
      </div>

      ${e.trends?.length>=2?`<section class="panel trend-panel" aria-labelledby="comp-trend-heading">
        <div class="panel-head">
          <div><h2 id="comp-trend-heading">近 ${e.trends.length} 日走势</h2><p>平均名次 · 数值越低越好，曲线向上代表走强</p></div>
          <span class="mood-chip ${d?"mood-up":"mood-down"}">${p}</span>
        </div>
        ${ta(e.trends)}
      </section>`:""}

      <p class="detail-footnote">阵容由 MetaTFT 对真实对局进行聚类得到，成员、装备和羁绊均可能在实战中灵活调整；平均名次与胜率仅反映当前筛选范围内的历史表现。</p>
    </div>
    ${Vs(e)}
  </div>`}function ua(){}var Gs=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]],Ws=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]],Ys=[["all","全部"],["regular","常规羁绊"],["unique","独特羁绊"]],Zs=[["completed","成装"],["special","特殊"],["emblem","纹章"],["component","散件"]];function ha(t,e,a="score"){let n=[...t],i=(r,l)=>l.score-r.score||String(r.id).localeCompare(String(l.id));switch(e){case"top4":n.sort((r,l)=>l.top4Rate-r.top4Rate||i(r,l));break;case"win":n.sort((r,l)=>l.winRate-r.winRate||i(r,l));break;case"pick":n.sort((r,l)=>l.pickRate-r.pickRate||i(r,l));break;case"avg":n.sort((r,l)=>r.avgPlace-l.avgPlace||i(r,l));break;default:n.sort((r,l)=>l[a]-r[a]||i(r,l))}return n}function Xs(t=s.snapshot,e=s.ui,a=s.itemById){let n=String(e.itemQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),i=(t?.items||[]).filter(r=>{let l=a.get(r.id);if(e.itemCategory&&e.itemCategory!=="all"&&r.category!==e.itemCategory)return!1;if(!n.length)return!0;let p=`${l?.name||""} ${Q[r.category]||""} ${r.id}`.toLowerCase();return n.every(d=>p.includes(d))});return ha(i,e.itemSort)}function Js(t=s.snapshot,e=s.ui,a=s.traitById){let n=String(e.traitQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),i=e.traitKind||"regular",r=(t?.traitSummary||[]).filter(l=>{let p=a.get(l.id);if(i==="regular"&&l.isUnique||i==="unique"&&!l.isUnique)return!1;if(!n.length)return!0;let d=`${p?.name||""} ${l.id} ${l.isUnique?"独特":"常规"}`.toLowerCase();return n.every(c=>d.includes(c))});return ha(r,e.traitSort||"score")}function tn(t,e){let a=s.itemById.get(t.id);return a?`
  <article class="item-row data-row tier-row-${String(t.tier).toLowerCase()}">
    <button class="data-row-link" type="button" data-action="open-item" data-item-id="${o(t.id)}" aria-label="${o(a.name)}，${Q[t.category]||""}，前四率 ${v(t.top4Rate,1)}，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="item-art">${q(t.id,{size:46})}</span>
      <span class="data-row-body">
        <span class="data-row-title"><b>${o(a.name)}</b>${R(t.tier,"sm")}<span class="cat-tag">${o(Q[t.category]||"")}</span></span>
        <span class="data-row-sub">登场 ${v(t.pickRate,1)}<span class="dot-sep">·</span>均名 ${L(t.avgPlace,2)}</span>
      </span>
      <span class="data-row-metrics">
        <span><small>前四</small><b class="num">${v(t.top4Rate,1)}</b></span>
        <span><small>登顶</small><b class="num">${v(t.winRate,1)}</b></span>
      </span>
      <span class="row-chev">${m("chevronRight",16)}</span>
    </button>
  </article>`:""}function en(t,e){let a=s.traitById.get(t.id);return a?`
  <article class="trait-row data-row tier-row-${String(t.tier).toLowerCase()}">
    <button class="data-row-link" type="button" data-action="open-trait" data-trait-id="${o(t.id)}" aria-label="${o(a.name)}，最佳 ${t.units||"—"} 人档位，前四率 ${v(t.top4Rate,1)}，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="trait-art"><img src="${o(a.icon)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
      <span class="data-row-body">
        <span class="data-row-title"><b>${o(a.name)}</b>${R(t.tier,"sm")}<span class="cat-tag">${t.isUnique?"独特":`${t.units||"—"} 人`}</span></span>
        <span class="data-row-sub">登场 ${v(t.pickRate,1)}<span class="dot-sep">·</span>均名 ${L(t.avgPlace,2)}</span>
      </span>
      <span class="data-row-metrics">
        <span><small>前四</small><b class="num">${v(t.top4Rate,1)}</b></span>
        <span><small>登顶</small><b class="num">${v(t.winRate,1)}</b></span>
      </span>
      <span class="row-chev">${m("chevronRight",16)}</span>
    </button>
  </article>`:""}function an(t,e){if(!t.length)return`${m("info",15)}<span>这个分类下暂时没有符合条件的装备。</span>`;let a=[...t].sort((r,l)=>l.top4Rate-r.top4Rate||l.score-r.score)[0],n=s.itemById.get(a.id),i=e==="all"?"全部装备":`${Q[e]||""}榜`;return`${m("bolt",15)}<span>${i}前四率最高：<b>${o(n?.name||"")}</b> <em class="num">${v(a.top4Rate,1)}</em><span class="insight-sub">共 ${t.length} 件 · 登场率 ${v(a.pickRate,1)} · 均名 ${L(a.avgPlace,2)}</span></span>`}function sn(t,e){if(!t.length)return`${m("info",15)}<span>没有找到符合条件的羁绊。</span>`;let a=[...t].sort((r,l)=>l.top4Rate-r.top4Rate||l.score-r.score)[0],n=s.traitById.get(a.id),i=e==="unique"?"独特羁绊":e==="regular"?"常规羁绊":"羁绊";return`${m("bolt",15)}<span>${i}前四率最高：<b>${o(n?.name||"")}</b> <em class="num">${v(a.top4Rate,1)}</em><span class="insight-sub">${a.units?`最佳 ${a.units} 人档位`:"最佳档位"} · 共 ${t.length} 个 · 已过滤低样本档位</span></span>`}function nn(t,e){if(!t.length)return O({iconName:"search",title:"没有找到匹配的装备",text:"试试“无尽”“水银”等装备名，或者切回全部分类。",actionHtml:'<button class="btn btn-soft" type="button" data-item-reset>重置装备筛选</button>'});let a=t.slice(0,e);return`
    <div class="data-list">${a.map((n,i)=>tn(n,i+1)).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 件</span>
      ${t.length>a.length?`<button class="btn btn-soft load-more-btn" type="button" data-item-more>显示更多装备 ${m("chevronDown",16)}</button>`:`<span class="list-complete">${m("check",14)} 已到底部</span>`}
    </div>`}function rn(t,e){if(!t.length)return O({iconName:"search",title:"没有找到匹配的羁绊",text:"试试“法师”“护卫”等羁绊名，或者切换羁绊类型。",actionHtml:'<button class="btn btn-soft" type="button" data-trait-reset>重置羁绊筛选</button>'});let a=t.slice(0,e);return`
    <div class="data-list">${a.map((n,i)=>en(n,i+1)).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 个</span>
      ${t.length>a.length?`<button class="btn btn-soft load-more-btn" type="button" data-trait-more>显示更多羁绊 ${m("chevronDown",16)}</button>`:`<span class="list-complete">${m("check",14)} 已到底部</span>`}
    </div>`}function fa(){let t=s.snapshot,e=s.ui,a=e.itemTab==="traits"?"traits":"items",n={all:t.items.length};for(let i of t.items)n[i.category]=(n[i.category]||0)+1;return`
  ${G()}
  <div class="view view-enter items-view">
    ${pt({eyebrow:`LIBRARY · SET ${s.catalog.setNumber} · ${t.patch.label}`,title:"装备与羁绊",lead:"装备决定上限，羁绊决定体系。找到真正的版本答案。"})}
    ${at()}
    ${F(t)}
    <div class="segmented-tabs" role="tablist" aria-label="资料类型">
      <button id="items-tab" class="seg-tab ${a==="items"?"is-active":""}" type="button" role="tab" aria-selected="${a==="items"}" aria-controls="items-panel" tabindex="${a==="items"?0:-1}" data-data-tab="items">${m("items",17)} 装备强度 <small>${t.items.length}</small></button>
      <button id="traits-tab" class="seg-tab ${a==="traits"?"is-active":""}" type="button" role="tab" aria-selected="${a==="traits"}" aria-controls="traits-panel" tabindex="${a==="traits"?0:-1}" data-data-tab="traits">${m("layers",17)} 羁绊强度 <small>${t.traitSummary.length}</small></button>
    </div>

    <section id="items-panel" role="tabpanel" aria-labelledby="items-tab" ${a==="items"?"":"hidden"}>
      <div class="search-row">
        <label class="search-box" for="item-search">
          ${m("search",18)}
          <input id="item-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索装备，如：无尽、水银" value="${o(e.itemQuery)}" aria-label="搜索装备">
          <button class="search-clear" type="button" data-item-clear aria-label="清空装备搜索" ${e.itemQuery?"":"hidden"}>${m("close",15)}</button>
        </label>
        <label class="select-wrap" for="item-sort">
          <span class="sr-only">装备排序方式</span>
          <select id="item-sort" class="sort-select" aria-label="装备排序方式">
            ${Gs.map(([i,r])=>`<option value="${i}" ${e.itemSort===i?"selected":""}>${r}</option>`).join("")}
          </select>
          ${m("chevronDown",14)}
        </label>
      </div>
      <div class="cost-row category-row" role="group" aria-label="按装备类型筛选">
        <button class="cost-chip ${e.itemCategory==="all"?"is-active":""}" type="button" data-item-category="all" aria-pressed="${e.itemCategory==="all"}">全部 <small>${n.all}</small></button>
        ${Zs.map(([i,r])=>`<button class="cost-chip ${e.itemCategory===i?"is-active":""}" type="button" data-item-category="${i}" aria-pressed="${e.itemCategory===i}">${o(r)} <small>${n[i]||0}</small></button>`).join("")}
      </div>
      <div class="insight-strip" id="item-insight"></div>
      <div class="list-summary"><span id="item-count"></span><span class="list-summary-note">点击装备查看热门携带英雄</span></div>
      <div id="item-list" aria-live="polite"></div>
    </section>

    <section id="traits-panel" role="tabpanel" aria-labelledby="traits-tab" ${a==="traits"?"":"hidden"}>
      <div class="search-row">
        <label class="search-box" for="trait-search">
          ${m("search",18)}
          <input id="trait-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索羁绊，如：护卫、法师" value="${o(e.traitQuery)}" aria-label="搜索羁绊">
          <button class="search-clear" type="button" data-trait-clear aria-label="清空羁绊搜索" ${e.traitQuery?"":"hidden"}>${m("close",15)}</button>
        </label>
        <label class="select-wrap" for="trait-sort">
          <span class="sr-only">羁绊排序方式</span>
          <select id="trait-sort" class="sort-select" aria-label="羁绊排序方式">
            ${Ws.map(([i,r])=>`<option value="${i}" ${(e.traitSort||"score")===i?"selected":""}>${r}</option>`).join("")}
          </select>
          ${m("chevronDown",14)}
        </label>
      </div>
      <div class="cost-row category-row" role="group" aria-label="按羁绊类型筛选">
        ${Ys.map(([i,r])=>`<button class="cost-chip ${(e.traitKind||"regular")===i?"is-active":""}" type="button" data-trait-kind="${i}" aria-pressed="${(e.traitKind||"regular")===i}">${o(r)}</button>`).join("")}
      </div>
      <div class="insight-strip" id="trait-insight"></div>
      <div class="list-summary"><span id="trait-count"></span><span class="list-summary-note">展示各羁绊的最佳档位</span></div>
      <div id="trait-list" aria-live="polite"></div>
    </section>

    ${mt(t)}
  </div>`}function ba(t){let e=s.snapshot,a=s.ui,n=[...t.querySelectorAll("[data-data-tab]")],i={items:t.querySelector("#items-panel"),traits:t.querySelector("#traits-panel")},r=(C,{focus:T=!1}={})=>{let W=C==="traits"?"traits":"items";s.ui.itemTab=W;for(let Y of n){let Qt=Y.dataset.dataTab===W;Y.classList.toggle("is-active",Qt),Y.setAttribute("aria-selected",String(Qt)),Y.tabIndex=Qt?0:-1,Qt&&T&&Y.focus({preventScroll:!0})}for(let Y of Object.keys(i))i[Y]&&(i[Y].hidden=Y!==W)},l=t.querySelector(".segmented-tabs");l?.addEventListener("click",C=>{let T=C.target.closest("[data-data-tab]");T&&(r(T.dataset.dataTab),s.prefs.haptics&&E(6))}),l?.addEventListener("keydown",C=>{if(C.key!=="ArrowLeft"&&C.key!=="ArrowRight")return;C.preventDefault();let T=n.findIndex(Y=>Y.dataset.dataTab===s.ui.itemTab),W=n[(T+(C.key==="ArrowRight"?1:n.length-1))%n.length];r(W.dataset.dataTab,{focus:!0})}),r(a.itemTab);let p=t.querySelector("#item-search"),d=t.querySelector("#item-sort"),c=t.querySelector("[data-item-clear]"),u=t.querySelector('[aria-label="按装备类型筛选"]'),h=t.querySelector("#item-list"),f=t.querySelector("#item-count"),$=t.querySelector("#item-insight"),g=()=>{let C=Xs(e,s.ui,s.itemById);h.innerHTML=nn(C,s.ui.itemLimit),f.textContent=`${C.length} 件装备`,$.innerHTML=an(C,s.ui.itemCategory),c&&(c.hidden=!s.ui.itemQuery),p&&(p.value=s.ui.itemQuery),d&&(d.value=s.ui.itemSort),u?.querySelectorAll("[data-item-category]").forEach(T=>{let W=T.dataset.itemCategory===s.ui.itemCategory;T.classList.toggle("is-active",W),T.setAttribute("aria-pressed",String(W))})};p?.addEventListener("input",()=>{s.ui.itemQuery=p.value,s.ui.itemLimit=12,g()}),c?.addEventListener("click",()=>{s.ui.itemQuery="",s.ui.itemLimit=12,g(),p?.focus({preventScroll:!0})}),d?.addEventListener("change",()=>{s.ui.itemSort=d.value,s.ui.itemLimit=12,s.prefs.haptics&&E(6),g()}),u?.addEventListener("click",C=>{let T=C.target.closest("[data-item-category]");T&&(s.ui.itemCategory=T.dataset.itemCategory,s.ui.itemLimit=12,s.prefs.haptics&&E(6),g())}),h?.addEventListener("click",C=>{C.target.closest("[data-item-more]")?(s.ui.itemLimit+=12,g()):C.target.closest("[data-item-reset]")&&(s.ui.itemCategory="all",s.ui.itemQuery="",s.ui.itemLimit=12,g())});let x=t.querySelector("#trait-search"),b=t.querySelector("#trait-sort"),y=t.querySelector("[data-trait-clear]"),w=t.querySelector('[aria-label="按羁绊类型筛选"]'),M=t.querySelector("#trait-list"),N=t.querySelector("#trait-count"),X=t.querySelector("#trait-insight"),nt=()=>{let C=Js(e,s.ui,s.traitById);M.innerHTML=rn(C,s.ui.traitLimit),N.textContent=`${C.length} 个羁绊`,X.innerHTML=sn(C,s.ui.traitKind||"regular"),y&&(y.hidden=!s.ui.traitQuery),x&&(x.value=s.ui.traitQuery),b&&(b.value=s.ui.traitSort||"score"),w?.querySelectorAll("[data-trait-kind]").forEach(T=>{let W=T.dataset.traitKind===(s.ui.traitKind||"regular");T.classList.toggle("is-active",W),T.setAttribute("aria-pressed",String(W))})};x?.addEventListener("input",()=>{s.ui.traitQuery=x.value,s.ui.traitLimit=12,nt()}),y?.addEventListener("click",()=>{s.ui.traitQuery="",s.ui.traitLimit=12,nt(),x?.focus({preventScroll:!0})}),b?.addEventListener("change",()=>{s.ui.traitSort=b.value,s.ui.traitLimit=12,s.prefs.haptics&&E(6),nt()}),w?.addEventListener("click",C=>{let T=C.target.closest("[data-trait-kind]");T&&(s.ui.traitKind=T.dataset.traitKind,s.ui.traitLimit=12,s.prefs.haptics&&E(6),nt())}),M?.addEventListener("click",C=>{C.target.closest("[data-trait-more]")?(s.ui.traitLimit+=12,nt()):C.target.closest("[data-trait-reset]")&&(s.ui.traitKind="regular",s.ui.traitQuery="",s.ui.traitLimit=12,nt())}),g(),nt()}function va(t){let e=s.itemById.get(t),a=s.snapshot,n=a?.items?.find(u=>u.id===t)||null;if(!e){S("未找到这件装备的信息",{tone:"warn"});return}let i=new Map((a?.units||[]).map(u=>[u.id,u])),r=(a?.itemHolders?.[t]||[]).map(u=>s.championById.get(u)).filter(Boolean).slice(0,6),l=(e.composition||[]).filter(Boolean),p=l.map(u=>s.catalog.items.find(h=>h.name===u)).filter(Boolean),d=n?.tier?`综合评级 ${n.tier} 级`:"当前范围样本较少",c=`
    <div class="item-sheet-top">
      <div class="item-sheet-icon">${q(t,{size:76})}</div>
      <div class="item-sheet-info">
        <div class="sheet-tag-row"><span class="cat-tag">${o(Q[n?.category||e.category]||"装备")}</span>${n?R(n.tier):""}</div>
        <p>${o(d)}</p>
        ${n?`<span class="item-sheet-rank">${v(n.pickRate,1)} 登场率 <i></i> 均名 ${L(n.avgPlace,2)}</span>`:""}
      </div>
    </div>
    ${n?`<div class="sheet-kpis">
      <div><span>登顶率</span><b class="num">${v(n.winRate,1)}</b><small>第 1 名占比</small></div>
      <div><span>前四率</span><b class="num">${v(n.top4Rate,1)}</b><small>吃分率</small></div>
      <div><span>登场率</span><b class="num">${v(n.pickRate,1)}</b><small>携带频率</small></div>
      <div><span>平均名次</span><b class="num">${L(n.avgPlace,2)}</b><small>越低越好</small></div>
    </div>`:'<p class="panel-empty">当前筛选范围内这件装备的登场率过低，未纳入排行榜。</p>'}
    ${l.length?`<section class="sheet-section"><h4>合成路径</h4><div class="recipe-row">${l.map((u,h)=>{let f=p.find($=>$.name===u);return`${h?'<span class="recipe-plus">+</span>':""}<span class="recipe-part">${f?q(f.id,{size:26}):""}<span>${o(u)}</span></span>`}).join("")}</div></section>`:""}
    ${e.desc?`<section class="sheet-section"><h4>装备效果</h4><p class="sheet-desc">${o(e.desc)}</p></section>`:""}
    <section class="sheet-section">
      <h4>热门携带英雄</h4>
      ${r.length?`<div class="holder-list">${r.map(u=>{let h=i.get(u.id);return`<a class="holder-row" href="#/hero/${encodeURIComponent(u.id)}">
                  <span class="holder-avatar cost-ring-${u.cost}"><img src="${o(u.asset)}" width="40" height="40" alt="" loading="lazy" decoding="async"></span>
                  <span class="holder-info"><b>${o(u.name)}</b><small>${u.traits.slice(0,2).map(o).join(" · ")}</small></span>
                  <span class="holder-stats">${h?`<b class="num">${v(h.top4Rate,1)}</b><small>前四率</small>`:`<small>${u.cost} 费</small>`}</span>
                  ${m("chevronRight",15,"muted-ico")}
                </a>`}).join("")}</div>`:'<p class="panel-empty">暂无热门携带英雄数据。</p>'}
    </section>
    <p class="sheet-note">${m("info",13)} 数据基于 MetaTFT 公开聚合结果；装备强度与英雄、阵容搭配相关，请结合实战阵容选择。</p>`;A({title:e.name,subtitle:`${Q[n?.category||e.category]||"装备"} · ${a?.filter?.rankLabel||""} ${a?.filter?.daysLabel||""}`,html:c,className:"item-sheet",onMount({body:u,close:h}){u.addEventListener("click",f=>{f.target.closest("a[href]")&&h()})}})}function $a(t){let e=s.traitById.get(t),a=s.snapshot;if(!e){S("未找到这个羁绊的信息",{tone:"warn"});return}let n=(a?.traits||[]).filter(d=>d.id===t).sort((d,c)=>d.tierIndex-c.tierIndex),i=(a?.traitSummary||[]).find(d=>d.id===t),r=s.championsByTrait.get(t)||[],l=n.length?`<div class="tier-table" role="table" aria-label="各激活档位的表现">
        <div class="tier-row tier-row-head" role="row"><span>档位</span><span>前四率</span><span>登顶率</span><span>均名</span><span>登场率</span></div>
        ${n.map(d=>`<div class="tier-row ${i?.tierKey===d.tierKey?"is-best":""} ${d.reliable===!1?"is-low-sample":""}" role="row">
            <span><b>${d.isUnique?"独特":`${d.units||"—"} 人`}</b>${i?.tierKey===d.tierKey?"<small>最佳</small>":d.reliable===!1?"<small>样本少</small>":""}</span>
            <span class="num">${v(d.top4Rate,1)}</span>
            <span class="num">${v(d.winRate,1)}</span>
            <span class="num">${L(d.avgPlace,2)}</span>
            <span class="num">${v(d.pickRate,1)}</span>
          </div>`).join("")}
      </div>
      <p class="sheet-note sheet-note-inline">${m("info",13)} 仅将登场率不低于 0.1% 的档位纳入“最佳档位”评选，避免极小样本造成误判；样本少的档位仍列在上表中供参考。</p>`:'<p class="panel-empty">当前数据源暂未提供这个羁绊的档位统计。</p>',p=`
    <div class="trait-sheet-top">
      <div class="trait-sheet-icon"><img src="${o(e.icon)}" width="54" height="54" alt="" loading="lazy" decoding="async"></div>
      <div class="trait-sheet-info">
        <div class="sheet-tag-row">${i?R(i.tier):""}<span class="cat-tag">${i?.isUnique?"独特羁绊":i?`最佳 ${i.units||"—"} 人档位`:"羁绊"}</span></div>
        <p>${i?`前四率 ${v(i.top4Rate,1)} · 登顶率 ${v(i.winRate,1)}`:"查看羁绊效果与可选英雄"}</p>
      </div>
    </div>
    ${e.desc?`<section class="sheet-section"><h4>羁绊效果</h4><p class="sheet-desc">${o(e.desc)}</p><p class="sheet-note sheet-note-inline">${m("info",13)} 文案为数据源中文简介中的效果描述，具体数值与档位加成以游戏内为准。</p></section>`:""}
    <section class="sheet-section"><h4>各档位表现</h4>${l}</section>
    <section class="sheet-section">
      <h4>可入选英雄 <small>${r.length} 位</small></h4>
      ${r.length?`<div class="holder-grid">${r.map(d=>{let c=s.championById.get(d);return`<a class="holder-chip" href="#/hero/${encodeURIComponent(d)}"><img src="${o(c.asset)}" width="36" height="36" alt="" loading="lazy" decoding="async"><span>${o(c.name)}</span><small class="num">${c.cost} 费</small></a>`}).join("")}</div>`:'<p class="panel-empty">当前赛季没有找到属于这个羁绊的英雄。</p>'}
    </section>
    <p class="sheet-note">${m("info",13)} “最佳档位”是各激活档位中综合强度最高的一档，并不代表每局都应强追高人口羁绊。</p>`;A({title:e.name,subtitle:i?i.isUnique?`独特羁绊 · 综合评级 ${i.tier} 级`:`最佳 ${i.units||"—"} 人档位 · 综合评级 ${i.tier} 级`:"羁绊详情",html:p,className:"trait-sheet",onMount({body:d,close:c}){d.addEventListener("click",u=>{u.target.closest("a[href]")&&c()})}})}var ga="yishi:v1:planner";var ln=/^YS1-([0-9a-f]{8})-([A-Za-z0-9_-]+)$/,ae=[3,2,4,1,5,0,6],be=[...ae.map(t=>t),...ae.map(t=>7+t)],ve=[...ae.map(t=>21+t),...ae.map(t=>14+t)],cn=[...be,...ve],se={value:null};function $e(t){return t?t instanceof Map?[...t.values()]:Object.values(t):[]}function Et(t,e){return t?t instanceof Map?t.has(e):Object.prototype.hasOwnProperty.call(t,e):!0}function ut(t,e){if(t)return t instanceof Map?t.get(e):t[e]}function ya(t){let e=2166136261;for(let a=0;a<t.length;a+=1)e^=t.charCodeAt(a),e=Math.imul(e,16777619)>>>0;return(e>>>0).toString(16).padStart(8,"0")}function dn(t){let e=new TextEncoder().encode(t),a="";for(let n of e)a+=String.fromCharCode(n);return btoa(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}function pn(t){let e=t.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-t.length%4)%4),a=atob(e),n=Uint8Array.from(a,i=>i.charCodeAt(0));return new TextDecoder().decode(n)}function ge(t){let e=st(t),a={v:1,n:e.name,c:e.sourceCompId||void 0,u:e.units.map(i=>[i.id,i.cell,i.star,i.items])},n=dn(JSON.stringify(a));return`YS1-${ya(n)}-${n}`}function ye(t,e=null){let a=String(t||"").trim();if(a.length>6e3)throw new Error("站位码过长，可能不是弈势站位码");let n=a.match(ln);if(!n)throw new Error("站位码格式不正确，应以 YS1- 开头并包含完整校验段");let[,i,r]=n;if(ya(r)!==i)throw new Error("站位码校验失败，可能复制不完整或被修改");let l;try{l=JSON.parse(pn(r))}catch{throw new Error("站位码内容无法解码，请确认复制完整")}if(!l||l.v!==1||!Array.isArray(l.u))throw new Error("不支持的站位码版本或内容");let p={name:l.n||"导入的阵容",sourceCompId:l.c||null,units:l.u.map(c=>Array.isArray(c)?{id:String(c[0]||""),cell:Number(c[1]),star:Number(c[2]||2),items:Array.isArray(c[3])?c[3].map(String):[]}:c)},d=st(p,e);if(!d.units.length)throw new Error("站位码里没有当前赛季可用的英雄");return d}function Ot(t="我的阵容"){return{id:null,name:t,units:[],sourceCompId:null,updatedAt:Date.now()}}function ht(t){return{id:t?.id||null,name:t?.name||"我的阵容",sourceCompId:t?.sourceCompId||null,updatedAt:t?.updatedAt||Date.now(),units:(t?.units||[]).map(e=>({id:e.id,cell:e.cell,star:e.star,items:[...e.items||[]]}))}}function mn(t){if(!t)return!1;let e=Number(t.stats?.range);if(Number.isFinite(e)&&e<=1)return!0;let a=`${t.role||""} ${t.roleLabel||""}`.toLowerCase();return/tank|fighter|bruiser|juggernaut|guardian|warden|sentinel|vanguard|protector|前排|坦克|战士|护卫|格斗|主宰/.test(a)}function wa(t,e){return(mn(t)?be.concat(ve):ve.concat(be)).find(n=>!e.has(n))}function un(t,e){let a=new Map,n=new Set;for(let i of t){let r=ut(e,i),l=wa(r,n);if(l===void 0)break;n.add(l),a.set(i,l)}return a}function st(t,e=null){let a=e?.championById||null,n=e?.itemById||null,i=String(t?.name||"我的阵容").trim().slice(0,30)||"我的阵容",r=[],l=new Set,p=new Set,d=null,c=()=>cn.find(u=>!l.has(u));for(let u of Array.isArray(t?.units)?t.units:[]){let h=String(u?.id||"");if(!h||p.has(h)||!Et(a,h))continue;if(r.length>=10)break;let f=Number(u?.cell);if((!Number.isInteger(f)||f<0||f>=28||l.has(f))&&(f=c(),f===void 0))break;let $=Math.min(3,Math.max(1,Math.round(Number(u?.star)||2))),g=[];for(let x of Array.isArray(u?.items)?u.items:[]){let b=String(x);if(!(!b||g.includes(b)||!Et(n,b))&&(g.push(b),g.length>=3))break}l.add(f),p.add(h),r.push({id:h,cell:f,star:$,items:g})}return r.sort((u,h)=>u.cell-h.cell),{id:typeof t?.id=="string"?t.id.slice(0,60):null,name:i,units:r,sourceCompId:typeof t?.sourceCompId=="string"?t.sourceCompId.slice(0,40):null,updatedAt:Number.isFinite(t?.updatedAt)?t.updatedAt:Date.now()}}function we(t,e){let a=e?.championById||null,n=e?.itemById||null,i=(t?.units||[]).filter(d=>Et(a,d)).slice(0,10),r=un(i,a),l=new Map;for(let d of t?.builds||[]){if(!d?.unitId||l.has(d.unitId))continue;let c=(d.itemIds||[]).filter(u=>Et(n,u)).slice(0,3);l.set(d.unitId,c)}let p=new Set(Array.isArray(t?.avgStars)?t.avgStars:[]);return st({name:t?.title||"来自阵容雷达",sourceCompId:t?.id||null,units:i.map(d=>({id:d,cell:r.get(d),star:p.has(d)?3:2,items:l.get(d)||[]}))},e)}function ke(t,e,a){let n=ht(t);if(n.units.length>=10)return{board:n,added:!1,reason:"full"};if(n.units.some(p=>p.id===e))return{board:n,added:!1,reason:"duplicate"};let i=ut(a?.championById,e);if(!i)return{board:n,added:!1,reason:"missing"};let r=new Set(n.units.map(p=>p.cell)),l=wa(i,r);return l===void 0?{board:n,added:!1,reason:"full"}:(n.units.push({id:e,cell:l,star:2,items:[]}),n.updatedAt=Date.now(),{board:st(n,a),added:!0,cell:l})}function Se(t,e,a){let n=ht(t);if(!Number.isInteger(a)||a<0||a>=28)return n;let i=n.units.find(l=>l.id===e);if(!i)return n;let r=n.units.find(l=>l.cell===a);return r&&r.id!==e&&(r.cell=i.cell),i.cell=a,n.updatedAt=Date.now(),n}function hn(t,e){if(!t||!(t.category==="emblem"||/Emblem/i.test(t.id||"")||(t.tags||[]).some(r=>/Emblem/i.test(r))))return null;let n=String(t.name||"").replace(/\s*(纹章|徽章|之徽|之冕)\s*$/,"").trim();for(let r of $e(e))if(r?.id&&(r.name===n||r.name===t.name))return r.id;let i=String(t.id||"").replace(/_Emblem$/i,"").toLowerCase();for(let r of $e(e))if(r?.id&&r.id.toLowerCase()===i)return r.id;return null}function ne(t,e){let a=e?.championById||null,n=e?.itemById||null,i=e?.traitById||null,r=new Map,l=(c,u,h)=>{if(!c||!Et(i,c))return;let f=r.get(c);f||(f={id:c,count:0,units:[],emblems:[]},r.set(c,f)),f.count+=1,h?f.emblems.push(u):f.units.push(u)};for(let c of t?.units||[]){let u=ut(a,c.id);if(u){for(let h of u.traitIds||[])l(h,c.id,!1);for(let h of c.items||[])l(hn(ut(n,h),i),c.id,!0)}}let p=[...r.values()].map(c=>{let u=ut(i,c.id)||{id:c.id,name:c.id,tiers:[]},h=[...u.tiers||[]].sort((b,y)=>Number(b.minUnits)-Number(y.minUnits)),f=-1;for(let b=0;b<h.length;b+=1)c.count>=Number(h[b].minUnits)&&(f=b);let $=f>=0?h[f]:null,g=f+1<h.length?h[f+1]:null,x=!!(u.id&&/_UniqueTrait/i.test(u.id))||h.length===1&&Number(h[0].minUnits)===1;return{id:c.id,name:u.name||c.id,icon:u.icon||"",count:c.count,units:c.units,emblems:c.emblems,tiers:h.map((b,y)=>({minUnits:Number(b.minUnits),style:Number(b.style)||1,active:y===f})),activeStyle:$?Number($.style)||1:0,activeMin:$?Number($.minUnits):0,nextMin:g?Number(g.minUnits):null,nextStyle:g?Number(g.style)||1:null,missing:g?Math.max(0,Number(g.minUnits)-c.count):null,isUnique:x}}),d=c=>c.activeStyle?c.isUnique?7:{5:6,3:5,1:4,4:6}[c.activeStyle]||4:c.count>0?1:0;return p.sort((c,u)=>d(u)-d(c)||u.count-c.count||c.name.localeCompare(u.name,"zh-CN"))}function ka(t,e,a,n=4){let i=a?.championById||null,r=a?.traitById||null,l=new Set((e?.units||[]).map(d=>d.id)),p=[];for(let d of t||[]){if(d.isUnique||!d.nextMin||!d.missing||d.missing<1||d.missing>3)continue;let c=ut(r,d.id),u=$e(i).filter(h=>h&&!l.has(h.id)&&(h.traitIds||[]).includes(d.id)).sort((h,f)=>(Number(h.cost)||0)-(Number(f.cost)||0)||String(h.name).localeCompare(String(f.name),"zh-CN")).slice(0,4);u.length&&p.push({trait:d,missing:d.missing,candidates:u})}return p.sort((d,c)=>d.missing-c.missing||(Number(d.trait.nextMin)||0)-(Number(c.trait.nextMin)||0)).slice(0,n)}function Sa(t,e,a,n=3){let i=(t?.units||[]).map(d=>d.id),r=new Set(i);if(!r.size)return[];let l=new Set(ne(t,a).filter(d=>d.activeStyle>0).map(d=>d.id)),p=[];for(let d of e?.comps||[]){let c=(d.units||[]).filter(y=>Et(a?.championById,y));if(!c.length)continue;let u=c.filter(y=>r.has(y)).length;if(!u)continue;let h=u/c.length,f=u/r.size,$=new Set((d.traits||[]).map(y=>y.id)),g=[...$].filter(y=>l.has(y)),x=$.size?g.length/$.size:0,b=.55*h+.3*f+.15*x;p.push({comp:d,score:b,overlap:u,coverage:h,retention:f,sharedTraitIds:g,missing:c.filter(y=>!r.has(y)),extra:i.filter(y=>!c.includes(y))})}return p.sort((d,c)=>c.score-d.score||(c.comp.top4Rate||0)-(d.comp.top4Rate||0)).slice(0,n)}function xa(t,e){let a=st(t,e),n=[`弈势 · 阵容工坊｜${a.name}`,`人口：${a.units.length}/10`],i=a.units.slice().sort((l,p)=>l.cell-p.cell).map(l=>{let p=ut(e?.championById,l.id),d=(l.items||[]).map(c=>ut(e?.itemById,c)?.name||c).join("、");return`· ${"★".repeat(l.star)} ${p?.name||l.id}${d?`｜${d}`:""}`});i.length&&n.push("英雄：",...i);let r=ne(a,e).filter(l=>l.activeStyle>0);return r.length&&n.push("羁绊：",...r.map(l=>`· ${l.name} ${l.count}（${l.isUnique?"独特":`${l.nextMin?`${l.activeMin}/${l.nextMin} · `:""}${ie(l.activeStyle)}`}）`)),n.push(`站位码：${ge(a)}`),n.join(`
`)}function ie(t){return{1:"铜",3:"银",5:"金",6:"棱彩",4:"独特"}[Number(t)]||""}function La(){try{if(typeof localStorage<"u")return localStorage}catch{}return null}function jt(){let t=La(),e=se.value;if(t)try{e=t.getItem(ga)}catch{e=se.value}if(!e)return{version:1,draft:null,boards:[],sourceKey:null};try{let a=JSON.parse(e);return{version:1,draft:a?.draft&&typeof a.draft=="object"?a.draft:null,boards:Array.isArray(a?.boards)?a.boards.filter(n=>n&&typeof n=="object").slice(0,20):[],sourceKey:typeof a?.sourceKey=="string"?a.sourceKey.slice(0,520):null}}catch{return{version:1,draft:null,boards:[],sourceKey:null}}}function xe(t){let e={version:1,draft:t.draft||null,boards:Array.isArray(t.boards)?t.boards.slice(0,20):[],sourceKey:typeof t.sourceKey=="string"?t.sourceKey.slice(0,520):null};se.value=JSON.stringify(e);let a=La();if(!a)return e;try{a.setItem(ga,se.value)}catch{}return e}function Ca(){return jt()}function At(t,e=void 0){let a=jt();return a.draft=ht(t),e!==void 0&&(a.sourceKey=e?String(e).slice(0,250):null),xe(a).draft}function Bt(){return jt().boards.map(t=>ht(t))}function Ra(t){let e=jt(),a=ht(t);a.id||(a.id=`p${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`),a.updatedAt=Date.now();let n=e.boards.findIndex(i=>i.id===a.id);return n>=0&&e.boards.splice(n,1),e.boards.unshift(a),e.boards=e.boards.slice(0,20),e.draft=ht(a),xe(e),ht(a)}function Ia(t){let e=jt();return e.boards=e.boards.filter(a=>a.id!==t),xe(e),e.boards.map(a=>ht(a))}var ft="1.1.2",Le="yishi-live/yishi-tft-live",fn=`https://api.github.com/repos/${Le}/releases/latest`,Ta=`https://github.com/${Le}/releases`;function Ma(t){return String(t||"0").trim().replace(/^v/i,"").split(/[.\-+]/).map(e=>parseInt(e,10)||0)}function Ea(t,e){let a=Ma(t),n=Ma(e),i=Math.max(a.length,n.length);for(let r=0;r<i;r+=1)if((a[r]||0)!==(n[r]||0))return(a[r]||0)>(n[r]||0);return!1}function Aa(t){let e=String(t||"");return/^https:\/\/github\.com\//.test(e)?e:Ta}function bn(t){return String(t||"").replace(/```[\s\S]*?```/g," ").replace(/[#>*_`\[\]()!-]+/g," ").replace(/\s+/g," ").trim().slice(0,420)}function vn(){return`
  <section class="me-card update-card" aria-labelledby="update-heading">
    <div class="me-card-head">
      <div><div class="eyebrow">APP UPDATE</div><h2 id="update-heading">应用更新</h2></div>
      <span class="cat-tag">v${o(ft)}</span>
    </div>
    <button class="setting-row setting-button" type="button" data-me-update>
      <span class="setting-ico">${m("refresh",18)}</span>
      <span class="setting-text"><b>检查更新</b><small>从 GitHub Releases 检查最新版本并获取新 APK</small></span>
      <span class="setting-value">检查 ${m("chevronRight",14)}</span>
    </button>
  </section>`}function $n(){let t=s.snapshot,e=s.favorites.units.length+s.favorites.comps.length,a=s.standalone;return`
  <section class="profile-card" aria-label="本地档案">
    <div class="profile-main">
      <div class="profile-avatar">${It(46)}</div>
      <div class="profile-info">
        <div class="eyebrow">LOCAL PROFILE</div>
        <h2>本地弈士</h2>
        <p>${a?"已作为应用运行 · 数据仅保存在本机":"无需登录 · 收藏与偏好只保存在这台设备"}</p>
      </div>
      <span class="profile-live">${rt(t)}</span>
    </div>
    <div class="profile-stats">
      <div><b class="num">${e}</b><span>收藏</span></div>
      <div><b class="num">${s.compare.length}</b><span>待对比</span></div>
      <div><b class="num">${s.favorites.units.length}</b><span>收藏英雄</span></div>
      <div><b class="num">${s.favorites.comps.length}</b><span>收藏阵容</span></div>
    </div>
  </section>`}function gn(){let t=s.compare.map(e=>s.championById.get(e)).filter(Boolean);return t.length?`
  <section class="me-card compare-card">
    <div class="me-card-head"><div><div class="eyebrow">VERSUS</div><h2>英雄对比 <small>${t.length} / 3</small></h2></div><a class="text-link" href="#/compare">详情 ${m("arrowRight",13)}</a></div>
    <div class="compare-strip">
      ${t.map(e=>`<div class="compare-chip">
          <a href="#/hero/${encodeURIComponent(e.id)}" aria-label="查看 ${o(e.name)}"><img src="${o(e.asset)}" width="46" height="46" alt="" loading="lazy" decoding="async"><span>${o(e.name)}</span></a>
          <button type="button" class="chip-x" data-me-remove-compare="${o(e.id)}" aria-label="从对比中移除 ${o(e.name)}">${m("close",13)}</button>
        </div>`).join("")}
      ${t.length<3?`<a class="compare-add" href="#/compare">${m("plus",18)}<span>添加英雄</span></a>`:""}
    </div>
    <a class="btn btn-primary full-btn" href="#/compare">${m("compare",17)} ${t.length>=2?"查看并排对比":"继续添加英雄并对比"}</a>
  </section>`:`
    <section class="me-card compare-card">
      <div class="me-card-head"><div><div class="eyebrow">VERSUS</div><h2>英雄对比</h2></div>${m("compare",20,"muted-ico")}</div>
      <p class="me-card-desc">把 2–3 位英雄放在一起，对比登顶率、前四率、登场率与出装。选人不再凭感觉。</p>
      <a class="btn btn-soft full-btn" href="#/compare">${m("plus",16)} 选择英雄开始对比</a>
    </section>`}function yn(){let t=Bt().length;return`
  <section class="me-card compare-card planner-me-card">
    <div class="me-card-head"><div><div class="eyebrow">TEAM PLANNER</div><h2>阵容工坊</h2></div>${m("layers",20,"muted-ico")}</div>
    <p class="me-card-desc">摆自己的 4×7 站位板、配装备、升星，实时看羁绊与纹章；还能根据手里的英雄匹配最契合的阵容。本机保存、可分享中文站位码。</p>
    <div class="planner-me-stats"><span><b class="num">${t}</b><small>本机阵容板</small></span><span><b>离线可用</b><small>不登录 · 不上传</small></span></div>
    <a class="btn btn-primary full-btn" href="#/planner">${m("layers",17)} 打开阵容工坊 ${m("arrowRight",14)}</a>
  </section>`}function Na(){let t=s.ui.meFavTab==="comps"?"comps":"units",e=s.snapshot;if(t==="units"){let n=s.favorites.units.filter(i=>s.championById.has(i));return n.length?`<div class="fav-list">${n.map(i=>{let r=s.championById.get(i),l=e.units.find(p=>p.id===i);return`<article class="fav-row">
          <a class="fav-row-main" href="#/hero/${encodeURIComponent(i)}">
            <span class="fav-avatar cost-ring-${r.cost}"><img src="${o(r.asset)}" width="46" height="46" alt="" loading="lazy" decoding="async"></span>
            <span class="fav-info"><b>${o(r.name)}</b><small>${r.traits.slice(0,2).map(o).join(" · ")} · ${r.cost} 费</small></span>
            <span class="fav-stat">${l?`<b class="num">${v(l.winRate,1)}</b><small>登顶率</small>`:"<small>当前范围暂无</small>"}</span>
          </a>
          <button class="icon-btn fav-row-remove" type="button" data-me-remove-fav="units" data-id="${o(i)}" aria-label="取消收藏 ${o(r.name)}">${it("star",18)}</button>
        </article>`}).join("")}</div>`:O({iconName:"star",title:"还没有收藏英雄",text:"在英雄榜或英雄详情页点星标，常看的英雄就会出现在这里。",actionHtml:'<a class="btn btn-soft" href="#/heroes">去英雄榜看看</a>'})}let a=s.favorites.comps;return a.length?`<div class="fav-list">${a.map(n=>{let i=e.comps.find(l=>l.id===n),r=i?`${i.leveling} · ${i.units.length} 人`:"当前筛选范围暂无该阵容";return`<article class="fav-row">
        <a class="fav-row-main" href="${i?`#/comp/${encodeURIComponent(n)}`:"#/comps"}">
          <span class="fav-avatar fav-avatar-comp">${i?R(i.tier):m("comps",20)}</span>
          <span class="fav-info"><b>${o(i?.title||`收藏的阵容 #${n}`)}</b><small>${o(r)}</small></span>
          <span class="fav-stat">${i?`<b class="num">${v(i.top4Rate,1)}</b><small>前四率</small>`:"<small>—</small>"}</span>
        </a>
        <button class="icon-btn fav-row-remove" type="button" data-me-remove-fav="comps" data-id="${o(n)}" aria-label="取消收藏阵容">${it("star",18)}</button>
      </article>`}).join("")}</div>`:O({iconName:"star",title:"还没有收藏阵容",text:"在阵容详情页点星标，看到想试的阵容先存起来。",actionHtml:'<a class="btn btn-soft" href="#/comps">去阵容雷达</a>'})}function wn(){let t=s.standalone;return`
  <section class="me-card install-card" id="install-card">
    <div class="install-card-top">
      <div class="install-card-icon">${m("download",22)}</div>
      <div><div class="eyebrow">APP MODE</div><h2>${t?"已安装为应用":"把弈势装进手机"}</h2><p class="me-card-desc">${t?"当前正以全屏独立窗口运行，桌面启动更顺手。":"添加到主屏幕，像原生 App 一样全屏启动，支持离线缓存最近快照。"}</p></div>
    </div>
    <div class="install-card-actions">
      <button class="btn btn-primary full-btn" type="button" data-me-install>${m(t?"check":"download",17)} ${t?"正在应用模式运行":s.installPrompt?"立即安装到手机":"查看安装方法"}</button>
      <button class="btn btn-soft full-btn" type="button" data-me-share>${m("qr",17)} 扫码在手机上打开 / 分享给好友</button>
    </div>
  </section>`}function kn(){let t=Ct();return`
  <section class="me-card prefs-card">
    <div class="me-card-head"><div><div class="eyebrow">PREFERENCES</div><h2>偏好设置</h2></div></div>
    <button class="setting-row setting-button" type="button" data-action="open-filter">
      <span class="setting-ico">${m("sliders",18)}</span>
      <span class="setting-text"><b>默认数据范围</b><small>段位与时间窗口，全站榜单联动</small></span>
      <span class="setting-value">${o(t.rank)} · ${o(t.days)} ${m("chevronRight",14)}</span>
    </button>
    <label class="setting-row">
      <span class="setting-ico">${m("bolt",18)}</span>
      <span class="setting-text"><b>自动同步实时更新</b><small>服务端数据更新后自动刷新当前页面</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="autoRefresh" ${s.prefs.autoRefresh?"checked":""}>
      <span class="switch" aria-hidden="true"></span>
    </label>
    <label class="setting-row">
      <span class="setting-ico">${m("target",18)}</span>
      <span class="setting-text"><b>触感反馈</b><small>在支持的手机上，切换筛选时给出轻微振动</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="haptics" ${s.prefs.haptics?"checked":""}>
      <span class="switch" aria-hidden="true"></span>
    </label>
  </section>`}function Sn(){let t=s.snapshot;return`
  <section class="me-card about-card">
    <div class="me-card-head"><div><div class="eyebrow">ABOUT THE DATA</div><h2>数据与关于</h2></div></div>
    <div class="about-grid">
      <div><span>数据来源</span><b>MetaTFT 公开聚合</b><small>非 Riot 官方 API</small></div>
      <div><span>当前版本</span><b>${o(t.patch.label)} · ${o(t.set.name)}</b><small>SET ${o(t.set.number)}</small></div>
      <div><span>更新频率</span><b>约每 5 分钟</b><small>最近同步 ${o(_(t.fetchedAt))}</small></div>
      <div><span>覆盖范围</span><b>${t.units.length} 英雄 · ${t.comps.length} 阵容</b><small>${t.items.length} 件装备 · ${t.traitSummary.length} 个羁绊</small></div>
    </div>
    <div class="about-actions">
      <button class="btn btn-soft btn-sm" type="button" data-action="open-info">${m("book",15)} 查看数据口径</button>
      <button class="btn btn-soft btn-sm" type="button" data-me-install-guide>${m("info",15)} PWA 安装说明</button>
      <button class="btn btn-ghost-danger btn-sm" type="button" data-me-clear>${m("trash",15)} 清除本地数据</button>
    </div>
    <p class="about-disclaimer">弈势是独立开发的第三方数据工具，与 Riot Games、MetaTFT 无隶属或背书关系。云顶之弈及相关素材版权归 Riot Games 所有。统计结果受样本、段位与时间范围影响，仅供上分参考。</p>
        <p class="about-version">弈势 v${o(ft)} · PWA · 为手机而作</p>
  </section>`}function Pa(){return`
  ${G({refresh:!0,search:!0})}
  <div class="view view-enter me-view">
    ${pt({eyebrow:`PROFILE · SET ${s.catalog.setNumber}`,title:"我的",lead:"收藏、对比与偏好，都只留在这台设备上。"})}
    ${F(s.snapshot)}
    ${$n()}
    ${yn()}
    ${gn()}
    <section class="me-card favorites-card" aria-labelledby="favorites-heading">
      <div class="me-card-head">
        <div><div class="eyebrow">BOOKMARKS</div><h2 id="favorites-heading">我的收藏</h2></div>
        <div class="mini-seg" role="tablist" aria-label="收藏类型">
          <button type="button" role="tab" class="${s.ui.meFavTab!=="comps"?"is-active":""}" aria-selected="${s.ui.meFavTab!=="comps"}" data-fav-tab="units">英雄 <small>${s.favorites.units.length}</small></button>
          <button type="button" role="tab" class="${s.ui.meFavTab==="comps"?"is-active":""}" aria-selected="${s.ui.meFavTab==="comps"}" data-fav-tab="comps">阵容 <small>${s.favorites.comps.length}</small></button>
        </div>
      </div>
      <div id="me-favorites-list">${Na()}</div>
    </section>
    ${wn()}
    ${vn()}
    ${kn()}
    ${Sn()}
  </div>`}function Fa(){let t=s.snapshot,e=`
    <div class="info-sheet">
      ${window.__YISHI_LOCAL_MODE__?`<div class="notice notice-loading">${m("download",16)}<div><b>Android 独立安装版</b><span>当前页面运行在 APK 内：实时数据由手机直接向 MetaTFT 获取，再复用与网页版完全相同的归一化、阈值与缓存规则。不经过弈势服务器，所以不需要电脑或隧道；离线时自动回退到最近一次结果或内置种子。</span></div></div>`:""}
      <div class="info-block">
        <h3>${m("layers",16)} 数据从哪里来？</h3>
        <p>${window.__YISHI_LOCAL_MODE__?"所有统计来自 MetaTFT 的公开聚合接口。Android 安装版由 APK 内的数据层直接请求聚合接口，并在手机上完成统一口径、阈值过滤与本地缓存；页面本身仍然不直接跨域访问第三方，实时请求由 Android 原生拦截器转发。":"所有统计来自 MetaTFT 的公开聚合接口。弈势在服务端完成抓取、统一口径与缓存，浏览器只访问弈势自己的接口，不直接请求第三方，也不会触发跨域问题。"} MetaTFT 不是 Riot 官方 API，数据与口径以其实际返回为准。</p>
      </div>
      <div class="info-block">
        <h3>${m("target",16)} 四个核心指标</h3>
        <dl class="def-list">
          <div><dt>登顶率</dt><dd>第 1 名次数 ÷ 该英雄在统计范围内出现的总次数。例如 40.7% 意味着每次出现约有 40.7% 的概率拿到第一。</dd></div>
          <div><dt>前四率</dt><dd>第 1–4 名次数 ÷ 总出现次数，也就是常说的“吃分率”。</dd></div>
          <div><dt>登场率</dt><dd>该英雄出现次数 ÷ 统计范围对局数；装备、羁绊同理，使用各自的统计分母。</dd></div>
          <div><dt>平均名次</dt><dd>按第 1–8 名出现的频率加权平均。数值越低越好，例如 4.12 优于 4.50。</dd></div>
        </dl>
      </div>
      <div class="info-block">
        <h3>${m("sparkles",16)} 评级与强度分</h3>
        <p>综合分 = <b>45% 登顶率 + 35% 前四率 + 20% 平均名次分</b>（平均名次分 = (8 − 均名) ÷ 7）。按综合分从高到低排序后，S / A / B / C / D 分别对应前 10% / 30% / 60% / 85% / 其余。评级是<b>同组相对分位</b>，不是绝对胜率；筛选费用或类型后仍沿用全组评级，方便横向比较。</p>
      </div>
      <div class="info-block">
        <h3>${m("shield",16)} 样本与防误判</h3>
        <p>默认范围是铂金及以上、近 3 天，当前快照约 ${(t.sample/1e4).toFixed(0)} 万场对局。装备登场率低于 0.05% 时不纳入装备榜；羁绊各档位只有登场率不低于 0.1% 时才参与“最佳档位”评选，避免 21 人口羁绊、冷门纹章等极小样本造成虚高胜率。阵容仅保留样本量足够的聚类，低样本结果会随数据源刷新而变化。</p>
        <p>英雄详情中的“热门三件套”与“近 7 日平均名次走势”按需从单英雄详情接口加载：三件套跟随段位与时间范围，走势只有段位筛选生效（上游固定返回最近自然日）。单英雄详情管线的样本口径与列表页略有差异，胜率与名次请以列表快照为准，详情管线只用于观察趋势与出装组合。</p>
      </div>
      <div class="info-block">
        <h3>${m("clock",16)} 实时更新</h3>
        <p>${window.__YISHI_LOCAL_MODE__?"快照超过 5 分钟时，安装版会在后台由手机直接向 MetaTFT 获取最新数据，成功后通过本地事件立即刷新当前页面；也可以随时点右上角刷新按钮手动同步。上游暂时不可用或离线时，会继续展示最近一次结果/内置种子，并明确标记为缓存或离线快照。":"服务端每 5 分钟向 MetaTFT 请求最新快照，并通过 SSE 把更新推送到已打开的页面。浏览器每分钟也会轻量校对一次状态。上游暂时不可用时，会继续展示最近一次快照并明确标记。"}页面顶部时间“${o(_(t.updatedAt))} 更新”是数据源更新时间，不是打开页面的时间。</p>
      </div>
      <div class="info-block">
        <h3>${m("info",16)} 如何正确使用</h3>
        <p>高胜率英雄不等于每局都要硬玩：还要看装备、羁绊、来牌与对手。建议先用英雄榜找到版本强势棋子，再到英雄详情看适配阵容与核心出装，最后在阵容页核对成型人口与运营节奏。</p>
      </div>
    </div>`;A({title:"数据口径与说明",subtitle:`SET ${s.catalog.setNumber} · ${t.patch.label}`,html:e,className:"info-sheet-wrap"})}function Ba(){let t=`
    <div class="guide-steps">
      <div class="guide-step"><span class="step-num">1</span><div><b>Android：用 Chrome 或 Edge 打开</b><p>点击浏览器右上角菜单（⋮），选择 <b>“安装应用”</b> 或 <b>“添加到主屏幕”</b>，确认后桌面上会出现“弈势”图标。红米 K40 的 MIUI / HyperOS 也可在系统浏览器中寻找“添加到桌面”。</p></div></div>
      <div class="guide-step"><span class="step-num">2</span><div><b>iPhone：用 Safari 打开</b><p>点击底部 <b>分享</b> 按钮，向下选择 <b>“添加到主屏幕”</b>，再点右上角“添加”。</p></div></div>
      <div class="guide-step"><span class="step-num">3</span><div><b>为什么有时看不到“安装”？</b><p>完整的 PWA 安装与离线能力需要 <b>HTTPS</b>（或 localhost）。通过局域网 <code>http://192.168.x.x</code> 打开时可以正常查看实时数据，但浏览器不会把它当作可安装应用。请使用公网 HTTPS 地址，或在电脑上运行项目附带的隧道脚本后扫码打开。</p></div></div>
      <div class="guide-step"><span class="step-num">4</span><div><b>安装之后</b><p>从桌面“弈势”启动会以全屏独立窗口运行，界面适配了刘海 / 挖孔安全区。最近一次快照会缓存到本地，网络暂时中断时仍可查看，恢复后会自动更新。</p></div></div>
    </div>
    <p class="sheet-note">${m("info",13)} 安装入口由浏览器决定；若当前页面没有出现安装提示，按上面的手动路径操作即可。</p>`;A({title:"把弈势安装到手机",subtitle:"PWA · 全屏启动 · 离线快照",html:t,className:"guide-sheet"})}async function xn(){if(window.__YISHI_LOCAL_MODE__){A({title:"分享弈势",subtitle:"Android 独立安装版",className:"share-sheet share-local",html:`
        <div class="apk-share-card">
          <div class="apk-share-hero">
            <span class="apk-share-ico">${m("download",28)}</span>
            <div><h3>已经装在手机里了</h3><p>当前是独立 APK：页面、数据规则与 12 个范围的离线种子都内置在安装包中，不需要电脑，也不需要保持公网隧道。</p></div>
          </div>
          <div class="apk-share-row"><span class="setting-ico">${m("share",18)}</span><div><b>把应用分享给好友</b><small>把安装包 APK 发给对方，允许“安装未知应用”后即可安装；在「我的 → 检查更新」可查看最新版；数据会由对方的手机直接更新。</small></div></div>
          <div class="apk-share-row"><span class="setting-ico">${m("bolt",18)}</span><div><b>实时更新</b><small>打开应用后会自动从手机网络获取最新 MetaTFT 数据；离线或网络不稳时使用最近一次结果或内置种子。</small></div></div>
          <div class="apk-share-row"><span class="setting-ico">${m("share",18)}</span><div><b>分享单页数据</b><small>在英雄、阵容详情底部点「分享」，即可复制当前数据文案发给好友。</small></div></div>
        </div>`});return}A({title:"扫码在手机上打开",subtitle:"同一 Wi‑Fi 可直接访问；公网 HTTPS 地址可安装为应用",html:'<div class="share-loading"><span class="spinner"></span>正在生成二维码…</div>',className:"share-sheet"});let t;try{t=await Ve()}catch{t=null}let e=document.querySelector("#sheet-root .share-sheet .sheet-body");if(!e)return;let a=location.hostname,n=a==="localhost"||a==="127.0.0.1"||a==="::1"||a==="[::1]",i=t?.lanUrls?.find(h=>h.recommended)||t?.lanUrls?.[0]||null,r=location.origin+"/",l=t?.currentQrSvg||null,p="任何网络下扫这个二维码都能打开（由当前访问地址生成）。";t?.publicUrl?(r=t.publicUrl,l=t.publicQrSvg||null,p="公网 HTTPS 临时地址：手机在任何网络下都能打开，可直接安装为应用；电脑上的隧道窗口保持开启时有效。"):n&&i&&(r=i.url,l=i.qrSvg,p=`手机与电脑连接同一个 Wi‑Fi，扫码或输入地址。当前接口识别到 ${i.interface} 网卡。`);let d=(t?.lanUrls||[]).filter(h=>h.url!==r&&(n||!!t?.publicUrl||h.address===a)),c=r.startsWith("https://"),u=/^http:\/\/(localhost|127\.0\.0\.1)/.test(r);e.innerHTML=`
    <div class="share-primary">
      <div class="qr-box">${l||`<div class="qr-missing">${m("qr",48)}<span>二维码暂不可用</span></div>`}</div>
      <div class="share-primary-text">
        <span class="cat-tag">${r.startsWith("https://")?"HTTPS · 可安装 PWA":"手机访问地址"}</span>
        <code class="share-url">${o(r)}</code>
        <button class="btn btn-primary btn-sm" type="button" data-share-copy="${o(r)}">${m("share",15)} 复制链接</button>
      </div>
    </div>
    <p class="share-hint">${o(p)}</p>
    ${!c&&!u?`<div class="notice notice-warn">${m("info",16)}<div><b>当前是 HTTP 局域网地址</b><span>实时查看没问题，但浏览器不会提供 PWA 安装与离线能力。要安装成应用，请使用 HTTPS 公网地址（可运行项目里的隧道脚本），或在电脑本机的 localhost 上安装。</span></div></div>`:""}
    ${d.length?`<section class="sheet-section share-other"><h4>其他可用地址</h4>${d.map(h=>`<div class="share-other-row"><span><b>${o(h.url)}</b><small>${o(h.interface)}${h.virtual?" · 虚拟网卡":""}</small></span><button class="icon-btn" type="button" data-share-copy="${o(h.url)}" aria-label="复制 ${o(h.url)}">${m("share",16)}</button></div>`).join("")}</section>`:""}
    <p class="sheet-note">${m("info",13)} 局域网地址无法访问时，请检查电脑防火墙是否允许端口，并确认手机没有使用流量或访客 Wi‑Fi。需要公网访问时，可运行项目附带的 <code>start-tunnel.cmd</code> 获取临时 HTTPS 地址。</p>`,e.onclick=async h=>{let f=h.target.closest("[data-share-copy]");if(!f)return;let $=await Mt(f.dataset.shareCopy);S($?"链接已复制":"复制失败，请长按链接手动复制",$?{iconName:"check"}:{tone:"warn"})}}async function Ln(){A({title:"检查更新",subtitle:`GitHub Releases · ${Le}`,className:"update-sheet",html:'<div class="share-loading"><span class="spinner"></span>正在检查最新版本…</div>'});let t=new AbortController,e=setTimeout(()=>t.abort(),12e3),a=null,n="";try{let w=await fetch(fn,{headers:{Accept:"application/vnd.github+json"},cache:"no-store",signal:t.signal});w.ok?a=await w.json():n=w.status===403?"GitHub API 暂时限流，请稍后再试，或直接打开 Releases 页面查看。":`GitHub 返回了 HTTP ${w.status}。`}catch(w){n=w?.name==="AbortError"?"检查更新超时，请确认网络连接后重试。":"无法连接 GitHub Releases，请检查网络后重试。"}finally{clearTimeout(e)}let i=document.querySelector("#sheet-root .update-sheet .sheet-body");if(!i)return;let r=!!window.__YISHI_LOCAL_MODE__,l=r?"":' target="_blank" rel="noopener noreferrer"';if(!a){i.innerHTML=`
      <div class="update-state is-error">
        <span class="update-state-ico">${m("wifiOff",22)}</span>
        <div><span class="cat-tag">CHECK FAILED</span><h3>暂时无法检查更新</h3><p>${o(n||"网络暂时不可用。")}</p></div>
      </div>
      <div class="update-actions">
        <a class="btn btn-soft full-btn" href="${o(Ta)}"${l}>${m("external",15)} 打开 GitHub Releases</a>
      </div>
      <p class="sheet-note">${m("info",13)} 检查更新只在你点击时访问 GitHub；不会上传任何设备信息。当前版本 v${o(ft)} 仍可正常使用。</p>`;return}let p=String(a.tag_name||"").replace(/^v/i,""),d=p?Ea(p,ft):!1,c=Array.isArray(a.assets)?a.assets:[],u=c.find(w=>/^yishi-tft-android-v.*\.apk$/i.test(w.name||""))||c.find(w=>/\.apk$/i.test(w.name||"")),h=Aa(u?.browser_download_url||a.html_url),f=Aa(a.html_url),$=bn(a.body),g=a.published_at?new Date(a.published_at).toLocaleDateString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit"}):"",x=u&&Number(u.size)>0?`${(Number(u.size)/1048576).toFixed(2)} MB`:"",b=r&&Ea("1.0.3",ft),y=r?b?`数据影响：你当前是 v${ft}，升级到 v1.0.3 及之后会更换本地存储源（从 appassets 或随机端口改为 127.0.0.1:47870），旧收藏、对比与偏好不会迁移。请先记录重要收藏，再安装新版；不要先卸载旧版。`:"APK 下载会交给系统浏览器打开。从 v1.0.3 起使用固定回环端口 127.0.0.1:47870，后续同签名覆盖升级会保留本机收藏与偏好；若端口 47870 被其他应用占用而回退随机端口，该次会话的本地状态可能无法保留。安装包不需要电脑或隧道。":"网页 / PWA 版本由电脑上的弈势服务提供；如需脱离电脑使用，请下载 Android APK。检查更新只会在你点击时访问 GitHub。";i.innerHTML=`
    <div class="update-state ${d?"is-new":""}">
      <span class="update-state-ico">${m(d?"bolt":"check",22)}</span>
      <div>
        <span class="cat-tag">${d?"发现新版本":"当前已是最新"}</span>
        <h3>v${o(p||"—")}${d?` <small>当前 v${o(ft)}</small>`:""}</h3>
        <p>${d?"新版本已发布到 GitHub Releases。":`你正在使用最新的 v${o(ft)}。`}</p>
      </div>
    </div>
    ${d&&$?`<div class="update-notes"><h4>更新内容</h4><p>${o($)}${String(a.body||"").length>420?"…":""}</p></div>`:""}
    <div class="update-meta">
      ${u?`<span>APK ${o(x)}</span>`:"<span>Release 资产</span>"}
      ${g?`<span>${o(g)}</span>`:""}
      <span>${r?"Android 安装版":"Web / PWA"}</span>
    </div>
    <div class="update-actions">
      ${d?`<a class="btn btn-primary full-btn" href="${o(h)}"${l}>${m("download",17)} 下载新版本 v${o(p)}</a>`:""}
      <a class="btn btn-soft full-btn" href="${o(f)}"${l}>${m("external",15)} 查看 Release 详情</a>
    </div>
    <p class="sheet-note">${m("info",13)} ${y}</p>`}function qa(t){let e=t.querySelector("#me-favorites-list");t.querySelector(".favorites-card .mini-seg")?.addEventListener("click",a=>{let n=a.target.closest("[data-fav-tab]");n&&(s.ui.meFavTab=n.dataset.favTab==="comps"?"comps":"units",t.querySelectorAll("[data-fav-tab]").forEach(i=>{let r=i.dataset.favTab===s.ui.meFavTab;i.classList.toggle("is-active",r),i.setAttribute("aria-selected",String(r))}),e&&(e.innerHTML=Na()),s.prefs.haptics&&E(6))}),t.querySelector(".compare-card")?.addEventListener("click",a=>{let n=a.target.closest("[data-me-remove-compare]");n&&(Zt(n.dataset.meRemoveCompare),a.preventDefault(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})))}),t.querySelector(".favorites-card")?.addEventListener("click",a=>{let n=a.target.closest("[data-me-remove-fav]");if(!n)return;let i=n.dataset.meRemoveFav;(i==="units"||i==="comps")&&(Yt(i,n.dataset.id),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})),S("已取消收藏"))}),t.querySelectorAll("[data-pref-toggle]").forEach(a=>{a.addEventListener("change",()=>{let n=a.dataset.prefToggle;(n==="autoRefresh"||n==="haptics")&&(dt({[n]:a.checked}),S(n==="autoRefresh"?a.checked?"已开启自动同步":"已关闭自动同步，仍可手动刷新":a.checked?"已开启触感反馈":"已关闭触感反馈"),n==="haptics"&&a.checked&&E(8),n==="autoRefresh"&&a.checked&&window.dispatchEvent(new CustomEvent("yishi:check-updates")))})}),t.querySelector("[data-me-install]")?.addEventListener("click",async()=>{if(s.standalone){S("当前已经在应用模式中运行");return}if(s.installPrompt){let a=s.installPrompt;s.installPrompt=null,a.prompt();try{(await a.userChoice)?.outcome==="accepted"?S("安装请求已发送，请按系统提示完成"):S("已取消安装，可随时再试")}catch{S("安装没有完成，可查看安装说明手动添加",{tone:"warn"})}}else Ba()}),t.querySelectorAll("[data-me-install-guide]").forEach(a=>a.addEventListener("click",Ba)),t.querySelector("[data-me-share]")?.addEventListener("click",xn),t.querySelector("[data-me-update]")?.addEventListener("click",Ln),t.querySelector("[data-me-clear]")?.addEventListener("click",async()=>{if(await gt({title:"清除本地数据？",message:"会清空这台设备上的收藏、对比、偏好与离线快照。不会影响实时数据源，也不会删除其他设备的数据。",confirmLabel:"清除并刷新",danger:!0})){De();try{if("caches"in window){let n=await caches.keys();await Promise.all(n.map(i=>caches.delete(i)))}}catch{}S("本地数据已清除，正在重新加载…"),setTimeout(()=>location.reload(),500)}})}function Tt(t,e,a="max"){let n=t.map(i=>e(i)).filter(i=>Number.isFinite(i));return n.length?a==="max"?Math.max(...n):Math.min(...n):null}function Rn(t,e){return[...e.comps||[]].filter(a=>a.units.includes(t)).sort((a,n)=>n.score-a.score)[0]||null}function In(t,e,a=!0){if(!t)return`<button class="compare-slot compare-slot-empty" type="button" data-action="open-compare-picker" aria-label="添加第 ${e+1} 位对比英雄">${m("plus",22)}<span>添加英雄</span></button>`;let n=s.championById.get(t.id);return`<div class="compare-slot compare-slot-filled cost-ring-${n.cost}">
    <a href="#/hero/${encodeURIComponent(t.id)}" aria-label="查看 ${o(n.name)} 详情">
      <img src="${o(n.asset)}" width="62" height="62" alt="${o(n.name)}" loading="lazy" decoding="async">
      <b>${o(n.name)}</b>
      <small>${o(n.traits[0]||"")} · ${n.cost} 费</small>
    </a>
    ${a?`<button class="slot-x" type="button" data-compare-remove="${o(t.id)}" aria-label="移除 ${o(n.name)}">${m("close",13)}</button>`:""}
  </div>`}function Mn(t){return`<div class="compare-slots" aria-label="已选对比英雄">
    ${[0,1,2].map(e=>In(t[e],e)).join("")}
  </div>`}function En(t){let e=s.favorites.units.filter(i=>s.championById.has(i)&&!s.compare.includes(i)).slice(0,3),a=Math.max(0,2-t.length),n=e.map(i=>{let r=s.championById.get(i);return`<button class="quick-fav-chip" type="button" data-compare-quick="${o(i)}"><img src="${o(r.asset)}" width="26" height="26" alt="" loading="lazy" decoding="async">${o(r.name)}${m("plus",12)}</button>`}).join("");return`
  <div class="compare-prompt">
    <div class="compare-prompt-art">${m("compare",34)}</div>
    <h2>${t.length?"还差一位，就能开比":"选两位英雄，数据见高下"}</h2>
    <p>${t.length?`再选择 ${a} 位英雄，就能并排看到登顶率、前四率、平均名次和推荐出装。`:"最多同时对比 3 位英雄，所有指标都跟随当前段位与时间范围。"}</p>
    <div class="compare-prompt-actions">
      <button class="btn btn-primary" type="button" data-action="open-compare-picker">${m("plus",17)} 选择英雄</button>
      <a class="btn btn-soft" href="#/heroes">先逛逛英雄榜</a>
    </div>
    ${e.length?`<div class="compare-quick-favs"><span>从收藏快速添加</span><div>${n}</div></div>`:""}
  </div>`}function Z(t,e,a=""){return`<div class="compare-row" ${a?`data-row="${a}"`:""}><div class="compare-label">${o(t)}</div>${e.join("")}</div>`}function Ce(t,e,a,n,i){return t.map(r=>{let l=r[e],p=n!=null&&Number(l)===Number(n),d=Math.max(...t.map(c=>Number(c[e])||0),1e-4);return`<div class="compare-cell ${p?"is-best":""}">
      <b class="num">${v(l,a)}</b>
      <span class="compare-bar compare-bar-${i}"><i style="width:${D(l/(d*1.08)*100,4,100).toFixed(1)}%"></i></span>
    </div>`})}function An(t){if(t.length<2)return"";let e=[["登顶率",n=>n.winRate,"max",n=>v(n,1)],["前四率",n=>n.top4Rate,"max",n=>v(n,1)],["平均名次",n=>n.avgPlace,"min",n=>L(n,2)]],a=[];for(let[n,i,r,l]of e){let p=Tt(t,i,r),d=t.filter(c=>Number(i(c))===Number(p)).map(c=>s.championById.get(c.id)?.name).filter(Boolean);d.length&&a.push(`${n} <b>${o(d.join(" / "))}</b> <em class="num">${l(p)}</em>`)}return a.join('<span class="insight-divider"></span>')}function Bn(t,e){let a=t.map(b=>s.championById.get(b.id)),n=Tt(t,b=>b.winRate,"max"),i=Tt(t,b=>b.top4Rate,"max"),r=Tt(t,b=>b.pickRate,"max"),l=Tt(t,b=>b.avgPlace,"min"),p=Tt(t,b=>b.score,"max"),d=t.map((b,y)=>{let w=a[y];return`<div class="compare-cell compare-hero-head">
      <span class="compare-head-avatar cost-ring-${w.cost}"><img src="${o(w.asset)}" width="58" height="58" alt="${o(w.name)}" loading="lazy" decoding="async"></span>
      <b>${o(w.name)}</b>
      <small>${w.cost} 费 · ${o(w.roleLabel)}</small>
    </div>`}),c=t.map(b=>`<div class="compare-cell ${Number(b.score)===Number(p)?"is-best":""}"><span class="compare-tier">${R(b.tier)}<small class="num">#${b.rank}</small></span></div>`),u=t.map(b=>`<div class="compare-cell ${Number(b.avgPlace)===Number(l)?"is-best":""}"><b class="num">${L(b.avgPlace,2)}</b><span class="compare-bar compare-bar-amber"><i style="width:${D((8-b.avgPlace)/7*100,4,100).toFixed(1)}%"></i></span></div>`),h=t.map(b=>{let y=b.momentum?.winRateDelta||0,w=b.momentum?.avgPlaceDelta||0,M=Math.abs(y)<5e-5,N=Math.abs(w)<.005;return`<div class="compare-cell"><b class="num ${M?"":y>=0?"positive":"negative"}">${M?"0.00%":K(y,2)}</b><small>登顶动量</small><span class="compare-sub ${N?"":w<=0?"positive":"negative"}">均名 ${N?"0.00":J(w,2)}</span></div>`}),f=t.map(b=>`<div class="compare-cell compare-rolling">${[1,3,7].map(y=>`<span><small>${y} 日</small><b class="num">${b.windows?.[y]?v(b.windows[y].winRate,1):"—"}</b></span>`).join("")}</div>`),$=a.map(b=>`<div class="compare-cell compare-traits">${b.traits.map(y=>`<span>${o(y)}</span>`).join("")}</div>`),g=t.map(b=>{let y=(e.hotItems?.[b.id]||[]).slice(0,3);return y.length?`<div class="compare-cell compare-items">${y.map(w=>`<button type="button" class="compare-item-btn" data-action="open-item" data-item-id="${o(w)}" aria-label="查看 ${o(s.itemById.get(w)?.name||"")}">${q(w,{size:34})}</button>`).join("")}</div>`:'<div class="compare-cell"><small>暂无数据</small></div>'}),x=t.map(b=>{let y=Rn(b.id,e);return y?`<div class="compare-cell compare-comp"><a href="#/comp/${encodeURIComponent(y.id)}"><span>${R(y.tier,"sm")}${o(y.title)}</span><small>前四 ${v(y.top4Rate,1)}</small></a></div>`:'<div class="compare-cell"><small>暂无</small></div>'});return`
  <div class="insight-strip compare-insight">${m("sparkles",15)}<span>${An(t)}</span></div>
  <div class="compare-table-wrap">
    <div class="compare-table" style="--compare-cols:${t.length}">
      ${Z("",d,"head")}
      ${Z("综合评级",c,"tier")}
      ${Z("登顶率",Ce(t,"winRate",1,n,"lime"),"win")}
      ${Z("前四率",Ce(t,"top4Rate",1,i,"cyan"),"top4")}
      ${Z("登场率",Ce(t,"pickRate",1,r,"violet"),"pick")}
      ${Z("平均名次",u,"avg")}
      ${Z("近期动量",h,"momentum")}
      ${Z("滚动登顶",f,"rolling")}
      ${Z("羁绊",$,"traits")}
      ${Z("推荐装备",g,"items")}
      ${Z("适配阵容",x,"comps")}
    </div>
  </div>
  <p class="compare-note">${m("info",13)} 绿色高亮代表在已选英雄中该项数据最佳；“滚动登顶”为近 1 / 3 / 7 天窗口的登顶率，“推荐装备”为当前段位范围的热门携带。</p>`}function _a(){let t=s.snapshot,e=s.compare.map(a=>t.units.find(n=>n.id===a)).filter(Boolean);return`
  <div class="view view-enter compare-view detail-page">
    <header class="compare-topbar">
      <button class="icon-btn" type="button" data-action="go-back" aria-label="返回上一页">${m("chevronLeft",21)}</button>
      <div class="compare-topbar-title"><b>英雄对比</b><small>VERSUS · SET ${o(s.catalog.setNumber)} · ${o(t.patch.label)}</small></div>
      <button class="icon-btn" type="button" data-action="open-compare-picker" aria-label="选择对比英雄">${m("plus",21)}</button>
    </header>
    <div class="compare-intro">
      <div class="eyebrow">SIDE BY SIDE</div>
      <h1>数据摆在一起，<br><span>强弱一眼看清。</span></h1>
      <p>最多选择 3 位英雄，所有指标跟随下方数据范围同步变化。</p>
    </div>
    ${at()}
    ${F(t)}
    <div class="compare-board">
      ${Mn(e)}
      ${e.length>=2?Bn(e,t):En(e)}
    </div>
  </div>`}function Da(t){t.addEventListener("click",e=>{let a=e.target.closest("[data-compare-remove]");if(a){Zt(a.dataset.compareRemove),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}));return}let n=e.target.closest("[data-compare-quick]");n&&(_t(n.dataset.compareQuick).reason==="full"?S("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"}):window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})))})}function Ha(){let t="",e=()=>new Set(s.compare),a=s.snapshot,n=[...s.catalog.champions].sort((p,d)=>p.cost-d.cost||p.name.localeCompare(d.name,"zh-CN")),i=p=>{let d=a.units.find(u=>u.id===p.id),c=e().has(p.id);return`<button class="picker-row ${c?"is-selected":""}" type="button" data-picker-toggle="${o(p.id)}" aria-pressed="${c}">
      <span class="picker-avatar cost-ring-${p.cost}"><img src="${o(p.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
      <span class="picker-info"><b>${o(p.name)}</b><small>${p.cost} 费 · ${p.traits.slice(0,2).map(o).join(" · ")}</small></span>
      ${d?`<span class="picker-stat"><b class="num">${v(d.winRate,1)}</b><small>登顶</small></span>`:""}
      <span class="picker-check">${c?m("check",16):m("plus",16)}</span>
    </button>`},r=()=>{let p=t.trim().toLowerCase(),d=n.filter(c=>!p||`${c.name} ${c.traits.join(" ")} ${c.id} ${c.cost}费`.toLowerCase().includes(p));return d.length?d.map(i).join(""):`<div class="picker-empty">${m("search",24)}<p>没有找到“${o(t)}”相关的英雄</p></div>`},l=s.favorites.units.filter(p=>s.championById.has(p));A({title:"选择对比英雄",subtitle:"最多同时对比 3 位 · 点击切换选中状态",className:"compare-picker-sheet",html:`
      <div class="picker-top">
        <label class="search-box" for="picker-search">${m("search",18)}<input id="picker-search" type="search" placeholder="搜索英雄 / 羁绊" autocomplete="off" aria-label="搜索对比英雄"><button class="search-clear" type="button" data-picker-clear aria-label="清空搜索" hidden>${m("close",15)}</button></label>
        ${l.length?`<div class="picker-quick"><span>收藏快速添加</span><div>${l.map(p=>{let d=s.championById.get(p);return`<button type="button" class="quick-fav-chip ${e().has(p)?"is-selected":""}" data-picker-toggle="${o(p)}"><img src="${o(d.asset)}" width="24" height="24" alt="" loading="lazy" decoding="async">${o(d.name)}${e().has(p)?m("check",12):m("plus",12)}</button>`}).join("")}</div></div>`:""}
        <div class="picker-status"><span id="picker-count"></span><button class="text-link" type="button" data-picker-clear-all>清空已选</button></div>
      </div>
      <div class="picker-list" id="picker-list" aria-live="polite">${r()}</div>
      <div class="picker-footer"><button class="btn btn-primary full-btn" type="button" data-picker-done>完成选择</button></div>`,onMount({body:p,close:d}){let c=p.querySelector("#picker-list"),u=p.querySelector("#picker-count"),h=p.querySelector("#picker-search"),f=p.querySelector("[data-picker-clear]"),$=()=>{let b=s.compare.length;u.textContent=`已选 ${b} / 3 位`,p.querySelectorAll(".picker-row").forEach(y=>{let w=e().has(y.dataset.pickerToggle);y.classList.toggle("is-selected",w),y.setAttribute("aria-pressed",String(w));let M=y.querySelector(".picker-check");M&&(M.innerHTML=w?m("check",16):m("plus",16))}),p.querySelectorAll(".picker-quick [data-picker-toggle]").forEach(y=>{let w=e().has(y.dataset.pickerToggle);y.classList.toggle("is-selected",w)})},g=()=>{c.innerHTML=r(),f&&(f.hidden=!t),$()},x=b=>{if(_t(b).reason==="full"){S("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"});return}s.prefs.haptics&&E(6),g(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}))};h?.addEventListener("input",()=>{t=h.value,c.innerHTML=r(),f&&(f.hidden=!t)}),f?.addEventListener("click",()=>{t="",h&&(h.value="",h.focus({preventScroll:!0})),g()}),p.addEventListener("click",b=>{let y=b.target.closest("[data-picker-toggle]");if(y){x(y.dataset.pickerToggle);return}if(b.target.closest("[data-picker-clear-all]")){s.compare=[],g(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}));return}b.target.closest("[data-picker-done]")&&d()}),$()}})}var k=Ot(),ja=null,ot=null,zt=null,B=null,U=null;function lt(){return{championById:s.championById,itemById:s.itemById,traitById:s.traitById}}function Re(t){return k.units.find(e=>e.id===t)}function bt(t){return s.championById.get(t)}function Pn(){let t=zt?.querySelector("#planner-name")?.value;return typeof t=="string"?t.trim().slice(0,30):String(k.name||"").trim().slice(0,30)}function Va(t){let e=lt(),a=t?.params||{};if(a.code)try{let n=ye(a.code,e);return{board:n,note:{tone:"ok",text:`已从站位码载入「${n.name}」；可继续调整，记得保存到本机。`}}}catch(n){return{board:null,note:{tone:"warn",text:`无法载入分享的站位码：${n?.message||"格式错误"}`}}}if(a.compId){let n=s.snapshot?.comps?.find(i=>i.id===a.compId);return n?{board:we(n,e),note:{tone:"ok",text:`已从「${n.title}」带入英雄、核心装备与推荐星级；站位按近战/远程自动排，可自行调整。`}}:{board:null,note:{tone:"warn",text:"没有找到对应阵容（可能已随版本/筛选范围变化），已为你打开空白阵容板。"}}}return null}function Fn(t){let e=lt();B=null,U=null;let a=t?.params||{},n=Ca(),i=n.draft?st(n.draft,e):null;if(a.code||a.compId){if(n.sourceKey===t.key&&i&&i.units.length){k=i,U={tone:"ok",text:a.compId?"已恢复你上次编辑的草稿；要回到最初带入的阵容，请点下方「重新载入原阵容」。":"已恢复你上次编辑的草稿；要回到最初的分享内容，请点下方「重新载入分享码」。"};return}let r=Va(t);if(r){U=r.note,r.board?(k=r.board,At(k,t.key)):k=Ot();return}}k=i&&i.units.length?i:Ot()}function Ie(t){return"★".repeat(Math.min(3,Math.max(1,Number(t)||1)))}function qn(t){let e=new Map(k.units.map(n=>[n.cell,n])),a=[];for(let n=0;n<4;n+=1){let i=[];for(let r=0;r<7;r+=1){let l=n*7+r,p=e.get(l),d=["一","二","三","四"][n],c=["一","二","三","四","五","六","七"][r];if(p){let u=bt(p.id),h=(p.items||[]).map(f=>s.itemById.get(f)?.name||f).join("、");i.push(`<button class="hex-cell is-filled is-cost-${Number(u?.cost)||1} ${B===p.id?"is-moving":""}" type="button" data-planner-cell="${l}" aria-label="第${d}排第${c}格：${o(u?.name||p.id)}，${Ie(p.star)}${h?`，装备 ${o(h)}`:"，无装备"}。点击编辑">
          <span class="hex-portrait"><img src="${o(u?.asset||"")}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
          <span class="hex-stars" aria-hidden="true">${Ie(p.star)}</span>
          ${p.items?.length?`<span class="hex-items" aria-hidden="true">${p.items.map(f=>q(f,{size:15})).join("")}</span>`:""}
        </button>`)}else i.push(`<button class="hex-cell ${B?"is-target":""}" type="button" data-planner-cell="${l}" aria-label="第${d}排第${c}格：空位。点击${B?"把选中英雄移到这里":"添加英雄"}">${m("plus",15)}</button>`)}a.push(`<div class="hex-row ${n%2===1?"is-offset":""}">${i.join("")}</div>`)}return`<div class="hex-board" role="group" aria-label="阵容站位板：4 排 7 列，共 28 格">${a.join("")}</div>`}function Ua(t){let e=t.activeStyle?`is-style-${t.activeStyle}`:"is-inactive",a=t.nextMin||t.activeMin||1,n=t.nextMin?D(t.count/a*100,4,100):100,i=t.activeStyle?t.isUnique?"独特羁绊":`${ie(t.activeStyle)} · ${t.activeMin} 人`:"未激活",r=t.nextMin?t.count>=t.nextMin?"":`下一档 ${t.nextMin} 人 · 还差 ${t.missing} 人`:t.isUnique?"":"已达最高档";return`<div class="planner-trait-row ${e}">
    <span class="planner-trait-ico">${t.icon?`<img src="${o(t.icon)}" width="26" height="26" alt="" loading="lazy" decoding="async">`:""}</span>
    <div class="planner-trait-main">
      <div class="planner-trait-line"><b>${o(t.name)}</b><span class="planner-trait-count num">${t.count}</span><small>${i}</small></div>
      <span class="planner-trait-bar" aria-hidden="true"><i style="width:${n.toFixed(0)}%"></i></span>
      <div class="planner-trait-sub">${r?`<span>${r}</span>`:""}${t.emblems.length?`<span class="planner-emblem-note">含 ${t.emblems.length} 枚纹章</span>`:""}</div>
    </div>
  </div>`}function _n(t,e){if(!t.length)return'<p class="panel-empty">先上阵英雄，羁绊人数、激活档位和下一档缺口会在这里实时计算。</p>';let a=t.filter(i=>i.activeStyle>0),n=t.filter(i=>!i.activeStyle);return`
    <div class="planner-trait-section-title"><span>已激活</span><small>${a.length} 项</small></div>
    <div class="planner-trait-list">${a.map(Ua).join("")||'<p class="panel-empty">还没有激活羁绊，继续上阵英雄或补纹章。</p>'}</div>
    ${n.length?`<details class="planner-trait-more"><summary>未激活的羁绊（${n.length}）</summary><div class="planner-trait-list">${n.map(Ua).join("")}</div></details>`:""}
    ${e.length?`<div class="planner-suggest"><h3>${m("sparkles",15)} 补羁绊建议</h3>${e.map(i=>`<div class="planner-suggest-row">
              <div class="planner-suggest-head"><b>${o(i.trait.name)}</b><small>再上 ${i.missing} 人 → ${i.trait.nextMin} 人（${ie(i.trait.nextStyle)}）</small></div>
              <div class="planner-suggest-chips">${i.candidates.map(r=>`<button type="button" class="planner-suggest-chip" data-planner-suggest="${o(r.id)}" aria-label="加入 ${o(r.name)}，${r.cost} 费，以推进 ${o(i.trait.name)} 羁绊"><img src="${o(r.asset)}" width="24" height="24" alt="" loading="lazy" decoding="async"><span>${o(r.name)}</span><small class="num">${r.cost}费</small></button>`).join("")}</div>
            </div>`).join("")}</div>`:""}`}function Dn(t){return k.units.length?t.length?`<div class="planner-match-list">${t.map(e=>{let a=e.comp,n=e.missing.slice(0,6).map(i=>{let r=s.championById.get(i);return r?`<span class="planner-missing-unit"><img src="${o(r.asset)}" width="22" height="22" alt="" loading="lazy" decoding="async"><span>${o(r.name)}</span></span>`:""}).join("");return`<article class="planner-match-card">
        <div class="planner-match-head">
          <div class="planner-match-title">${R(a.tier,"sm")}<b>${o(a.title)}</b></div>
          <span class="planner-match-score"><b class="num">${Math.round(e.score*100)}%</b><small>契合度</small></span>
        </div>
        <p class="planner-match-meta">已有 ${e.overlap}/${(a.units||[]).length} 名英雄 · 前四率 ${v(a.top4Rate,1)} · 共同羁绊 ${e.sharedTraitIds.length}</p>
        ${e.missing.length?`<div class="planner-match-missing"><small>还差</small>${n}${e.missing.length>6?`<span>+${e.missing.length-6}</span>`:""}</div>`:'<p class="planner-match-complete">英雄已经齐了，补上装备和站位即可。</p>'}
        <button class="btn btn-soft btn-sm full-btn" type="button" data-planner-load-match="${o(a.id)}">载入这套阵容</button>
      </article>`}).join("")}</div>`:'<p class="panel-empty">当前上阵的英雄没有匹配到快照中的成型阵容；继续添加或查看完整阵容库。</p>':'<p class="panel-empty">先放上你手里的英雄（没有装备也可以），这里会按当前 MetaTFT 阵容快照给出最契合的 3 套，并列出还差的英雄。</p>'}function Hn(t){return t.length?`<div class="planner-saved-grid">${t.map(e=>{let a=e.units.slice(0,7).map(n=>{let i=bt(n.id);return i?`<img src="${o(i.asset)}" width="30" height="30" alt="${o(i.name)}" loading="lazy" decoding="async">`:""}).join("");return`<div class="planner-saved-card">
        <button type="button" class="planner-saved-main" data-planner-load-saved="${o(e.id)}" aria-label="载入已保存阵容：${o(e.name||"未命名")}，${e.units.length} 人口">
          <span class="planner-saved-name">${o(e.name||"未命名阵容")}</span>
          <span class="planner-saved-avatars">${a}${e.units.length>7?`<small class="num">+${e.units.length-7}</small>`:""}</span>
          <small>${e.units.length} 人口 · ${e.updatedAt?new Date(e.updatedAt).toLocaleDateString("zh-CN"):"本机保存"}</small>
        </button>
        <button type="button" class="planner-saved-del" data-planner-delete-saved="${o(e.id)}" aria-label="删除已保存阵容：${o(e.name||"未命名")}">${m("trash",15)}</button>
      </div>`}).join("")}</div>`:'<p class="panel-empty">还没有保存的阵容板。编辑后点「保存」，就会存到这台设备，下一次打开阵容工坊还能继续改。</p>'}function Ka(){let t=lt(),e=ne(k,t),a=ka(e,k,t),n=Sa(k,s.snapshot,t,3),i=Bt().map(p=>st(p,t)).filter(p=>p.units.length),r=e.filter(p=>p.activeStyle>0).length,l=s.snapshot?.filter?`${s.snapshot.filter.rankLabel} · ${s.snapshot.filter.daysLabel}`:"当前快照";return`
  <div class="view view-enter planner-view">
    <header class="planner-topbar">
      <button class="icon-btn" type="button" data-action="go-back" aria-label="返回上一页">${m("chevronLeft",21)}</button>
      <div class="planner-topbar-title"><b>阵容工坊</b><small>TEAM PLANNER · SET ${o(s.catalog.setNumber)} · ${o(s.snapshot?.patch?.label||"")}</small></div>
      <button class="icon-btn" type="button" data-action="open-search" aria-label="搜索英雄、装备与羁绊">${m("search",20)}</button>
    </header>
    <div class="planner-intro">
      <div class="eyebrow">BUILD IT YOUR WAY</div>
      <h1>自己摆一套，<br><span>羁绊实时算。</span></h1>
      <p>从空板开始，或从任意阵容带入英雄与核心装备。点空位加人、点英雄升星换装；补羁绊建议和手牌匹配都会同步更新。所有内容只在本机计算与保存。</p>
    </div>
    ${F(s.snapshot)}
    ${U?`<div class="notice ${U.tone==="warn"?"notice-warn":"notice-loading"}">${m(U.tone==="warn"?"info":"sparkles",16)}<div><b>${U.tone==="warn"?"载入提示":"已载入阵容"}</b><span>${o(U.text)}</span></div></div>`:""}
    <div class="planner-layout">
      <section class="panel planner-board-panel" aria-labelledby="planner-board-heading">
        <div class="planner-board-head">
          <div>
            <div class="eyebrow">HEX BOARD</div>
            <h2 id="planner-board-heading">阵容站位板</h2>
            <p>4×7 六边形棋盘 · 前排在上、后排在下</p>
          </div>
          <span class="planner-pop-badge"><b class="num">${k.units.length}</b><small> / ${10} 人口</small></span>
        </div>
        <label class="planner-name-field" for="planner-name">
          <span>阵容名</span>
          <input id="planner-name" name="planner-name" type="text" maxlength="30" value="${o(k.name||"我的阵容")}" placeholder="给这套阵容起个名字" autocomplete="off" enterkeyhint="done">
        </label>
        ${B?`<div class="planner-move-banner">${m("compare",15)} 正在移动「${o(bt(B)?.name||"")}」：点击棋盘上的目标格${k.units.some(p=>p.id!==B)?"（占用格会互换）":""}<button class="btn btn-ghost btn-sm" type="button" data-planner-cancel-move>取消</button></div>`:""}
        ${qn(t)}
        <p class="planner-board-hint">${m("info",13)} 点空位 ${m("plus",11)} 添加英雄；点已上阵英雄可升星、配装备、移动或移除。${r?`当前已激活 ${r} 项羁绊。`:"添加英雄后自动计算羁绊。"}</p>
        <div class="planner-board-actions">
          <button class="btn btn-primary" type="button" data-planner-add>${m("plus",17)} 添加英雄</button>
          <button class="btn btn-soft" type="button" data-planner-from-comp>${m("comps",16)} 从阵容库载入</button>
          <button class="btn btn-soft" type="button" data-planner-save>${m("book",16)} 保存</button>
          <button class="btn btn-soft" type="button" data-planner-share>${m("share",16)} 分享</button>
          <button class="btn btn-ghost" type="button" data-planner-import>${m("download",16)} 导入码</button>
          ${ot?.params?.code||ot?.params?.compId?`<button class="btn btn-ghost" type="button" data-planner-reseed>${m("refresh",16)} ${ot?.params?.code?"重新载入分享码":"重新载入原阵容"}</button>`:""}
          <button class="btn btn-ghost-danger" type="button" data-planner-clear ${k.units.length?"":"disabled"}>${m("trash",16)} 清空</button>
        </div>
      </section>
      <div class="planner-side">
        <section class="panel planner-traits-panel" aria-labelledby="planner-traits-heading">
          <div class="panel-head">
            <div><h2 id="planner-traits-heading">羁绊追踪</h2><p>随英雄、纹章实时更新 · 当前 ${s.snapshot?.patch?.label||""}</p></div>
            <span class="panel-note">${r} 项已激活</span>
          </div>
          ${_n(e,a)}
        </section>
        <section class="panel planner-match-panel" aria-labelledby="planner-match-heading">
          <div class="panel-head">
            <div><h2 id="planner-match-heading">这手牌适合玩什么</h2><p>按当前 MetaTFT 阵容（${o(l)}）匹配 · 覆盖 55% / 保留手牌 30% / 共同羁绊 15%</p></div>
            <span class="panel-note">前 3 套</span>
          </div>
          ${Dn(n)}
        </section>
      </div>
    </div>
    <section class="panel planner-saved-panel" aria-labelledby="planner-saved-heading">
      <div class="panel-head">
        <div><h2 id="planner-saved-heading">我的阵容板</h2><p>保存在这台设备 · 最多 20 套 · 不上传、不登录</p></div>
        <span class="panel-note">${i.length} 套已保存</span>
      </div>
      ${Hn(i)}
    </section>
    <p class="planner-footnote">阵容工坊灵感来自同类型云顶助手广受好评的「可交互站位板 / 羁绊模拟器 / 手牌匹配」功能；所有计算只使用本仓库的当前赛季目录与你所选的 MetaTFT 快照，不调用外部 AI，也不读取游戏客户端。站位码含校验位，便于跨设备分享。</p>
  </div>`}function H(){zt&&(zt.innerHTML=Ka(),Wa(zt))}function z(){k.updatedAt=Date.now(),At(k)}function Nt(){let t=Pn();k.name=t||"我的阵容",z()}function On(){if(Nt(),!k.units.length){S("先添加至少一位英雄再保存",{tone:"warn"});return}let t=Ra(k);k.id=t.id,k.updatedAt=t.updatedAt,k.name=t.name,H(),S("已保存到本机阵容板")}async function jn(){!k.units.length||!await gt({title:"清空当前阵容板？",message:"棋盘上的英雄与装备都会被移除；已保存到「我的阵容板」的阵容不受影响。",confirmLabel:"清空棋盘",danger:!0})||(k=Ot(k.name||"我的阵容"),B=null,H(),z(),S("已清空阵容板"))}async function Un(){if(Nt(),!k.units.length){S("先添加英雄再分享",{tone:"warn"});return}let t=lt(),e=st(k,t),a=ge(e),n=xa(e,t),i=!!window.__YISHI_LOCAL_MODE__,r=n;if(i?r+=`
（在「我的 → 阵容工坊 → 导入码」中粘贴上述站位码即可打开）`:r+=`
打开站位：${location.origin}${location.pathname}#/planner/code/${a}`,navigator.share&&!i)try{await navigator.share({title:`弈势阵容工坊 · ${e.name}`,text:r});return}catch(p){if(p?.name==="AbortError")return}let l=await Mt(r);S(l?"阵容摘要与站位码已复制，去粘贴分享吧":"复制失败，可点「导入码」旁的分享码手动复制",{tone:l?"default":"warn"})}async function zn(){if(!ot)return;let t=!!ot.params?.code,e=!!ot.params?.compId;if(!t&&!e)return;let a=t?"重新载入分享码":"重新载入原阵容";if(!await gt({title:`${a}？`,message:t?"当前草稿会被替换为这条分享码最初的内容；已保存到「我的阵容板」的阵容不受影响。":"当前草稿会被替换为这份阵容刚带入时的英雄、装备与站位；已保存到「我的阵容板」的阵容不受影响。",confirmLabel:a}))return;let i=Va(ot);i?.board?(k=i.board,B=null,U=i.note,At(k,ot.key),H(),S(t?"已重新载入分享码":"已重新载入原阵容")):(U=i?.note||{tone:"warn",text:"无法重新载入原始内容"},H())}async function Vn(t,{confirmText:e="当前棋盘上的未保存修改会被替换，已保存的阵容不受影响。"}={}){return k.units.length&&!await gt({title:"替换当前阵容板？",message:e,confirmLabel:"载入并替换"})?!1:(k=t,B=null,U=null,z(),H(),!0)}async function Qa(t,{fromMatch:e=!1}={}){let a=s.snapshot?.comps?.find(r=>r.id===t);if(!a){S("没有找到这套阵容",{tone:"warn"});return}let n=we(a,lt());await Vn(n,{confirmText:e?"将载入该候选阵容（英雄、自动站位、核心装备与推荐星级），替换当前棋盘。":"将载入这套阵容（英雄、自动站位、核心装备与推荐星级），替换当前棋盘。"})&&S(`已载入「${a.title}」`)}function za({cell:t=null}={}){let e=lt(),a="",n="all";A({title:"添加英雄",subtitle:`第 ${s.catalog.setNumber} 赛季 · 最多 ${10} 人口，同一英雄只能上阵一次`,className:"planner-pick-sheet",html:`<div class="planner-picker">
      <label class="search-box" for="planner-champ-search">${m("search",17)}<input id="planner-champ-search" type="search" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄名、羁绊或 id…" aria-label="搜索英雄"></label>
      <div class="planner-cost-chips" role="group" aria-label="按费用筛选">${["all",1,2,3,4,5].map(i=>`<button type="button" class="cost-chip ${i==="all"?"is-active":""}" data-champ-cost="${i}">${i==="all"?"全部":`${i} 费`}</button>`).join("")}</div>
      <div class="planner-pick-list" id="planner-champ-list"></div>
    </div>`,onMount({body:i,close:r}){let l=i.querySelector("#planner-champ-search"),p=i.querySelector("#planner-champ-list"),d=[...i.querySelectorAll("[data-champ-cost]")],c=()=>{let u=a.trim().toLowerCase(),h=[...s.championById.values()].filter($=>(n==="all"||Number($.cost)===Number(n))&&(!u||`${$.name} ${$.id} ${($.traitIds||[]).map(g=>s.traitById.get(g)?.name||"").join(" ")}`.toLowerCase().includes(u))).sort(($,g)=>Number($.cost)-Number(g.cost)||String($.name).localeCompare(String(g.name),"zh-CN")),f=new Set(k.units.map($=>$.id));p.innerHTML=h.length?h.map($=>{let g=f.has($.id),x=($.traitIds||[]).map(b=>s.traitById.get(b)?.name).filter(Boolean).slice(0,2).join(" · ");return`<button type="button" class="planner-pick-row" data-add-champion="${o($.id)}" ${g?"disabled":""}>
                  <span class="planner-pick-avatar cost-ring-${Number($.cost)||1}"><img src="${o($.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
                  <span class="planner-pick-text"><b>${o($.name)}</b><small>${Number($.cost)||"?"} 费${x?` · ${o(x)}`:""}</small></span>
                  <span class="planner-pick-add">${g?"已上阵":`${m("plus",15)} 上阵`}</span>
                </button>`}).join(""):'<p class="panel-empty">没有找到符合的英雄，试试其他名字或费用。</p>'};l.addEventListener("input",()=>{a=l.value,c()}),d.forEach(u=>u.addEventListener("click",()=>{n=u.dataset.champCost,d.forEach(h=>h.classList.toggle("is-active",h===u)),c()})),p.addEventListener("click",u=>{let h=u.target.closest("[data-add-champion]");if(!h||h.disabled)return;let f=h.dataset.addChampion,$=ke(k,f,e);if(!$.added){S($.reason==="full"?`最多 ${10} 人口，先移除一位英雄`:$.reason==="duplicate"?"这位英雄已经上阵了":"当前赛季没有找到这位英雄",{tone:"warn"});return}let g=$.board;t!==null&&!k.units.some(x=>x.cell===t)&&(g=Se(g,f,t)),k=g,B=null,z(),r(),H(),S(`已上阵 ${bt(f)?.name||"英雄"}`)}),c()}})}function Ga(t){let e=Re(t),a=bt(t);if(!e||!a)return;let n=Array.from({length:3},(i,r)=>{let l=e.items[r];return l?`<div class="planner-slot is-filled"><button type="button" class="planner-slot-item" data-open-item-pick="${o(t)}" data-item-slot="${r}" aria-label="更换第 ${r+1} 件装备：${o(s.itemById.get(l)?.name||l)}">${q(l,{size:38})}</button><button type="button" class="planner-slot-x" data-remove-unit-item="${r}" aria-label="移除装备 ${o(s.itemById.get(l)?.name||"")}">${m("close",12)}</button></div>`:`<button type="button" class="planner-slot" data-open-item-pick="${o(t)}" data-item-slot="${r}" aria-label="为 ${o(a.name)} 添加第 ${r+1} 件装备">${m("plus",17)}<span>装备</span></button>`}).join("");A({title:`${a.name} · ${Ie(e.star)}`,subtitle:`${Number(a.cost)||"?"} 费 · ${a.roleLabel||""} · ${(a.traitIds||[]).map(i=>s.traitById.get(i)?.name).filter(Boolean).join(" / ")}`,className:"planner-unit-sheet",html:`<div class="planner-editor">
      <div class="planner-editor-hero"><span class="planner-editor-avatar cost-ring-${Number(a.cost)||1}"><img src="${o(a.asset)}" width="72" height="72" alt="${o(a.name)}" loading="lazy" decoding="async"></span>
        <div><div class="eyebrow">STAR LEVEL</div><div class="planner-star-row" role="group" aria-label="选择星级">${[1,2,3].map(i=>`<button type="button" class="planner-star-btn ${e.star===i?"is-active":""}" data-unit-star="${i}" aria-pressed="${e.star===i}" aria-label="${i} 星">${"★".repeat(i)}</button>`).join("")}</div><small>升星会改变该英雄的展示；不改变其余英雄的星级。</small></div>
      </div>
      <div class="planner-editor-field"><span class="planner-editor-label">装备（${e.items.length}/${3}）</span><div class="planner-slot-row">${n}</div><small>可添加成型装备或纹章；纹章会为对应羁绊 +1 人。点已装备图标可更换。</small></div>
      <div class="planner-editor-links"><a class="btn btn-ghost btn-sm" href="#/hero/${encodeURIComponent(t)}" data-sheet-close-link>${m("eye",15)} 查看英雄数据</a></div>
      <div class="planner-editor-actions">
        <button type="button" class="btn btn-soft" data-unit-move>${m("compare",16)} 移动站位</button>
        <button type="button" class="btn btn-danger" data-unit-remove>${m("trash",16)} 移除英雄</button>
      </div>
    </div>`,onMount({body:i,close:r}){i.addEventListener("click",l=>{let p=l.target.closest("[data-unit-star]");if(p){e.star=Number(p.dataset.unitStar),z(),r(),H();return}let d=l.target.closest("[data-open-item-pick]");if(d){Kn(t,Number(d.dataset.itemSlot));return}let c=l.target.closest("[data-remove-unit-item]");if(c){e.items.splice(Number(c.dataset.removeUnitItem),1),z(),r(),H();return}if(l.target.closest("[data-unit-move]")){r(),B=t,H(),S("点击棋盘上的目标格完成移动");return}if(l.target.closest("[data-unit-remove]")){r(),k.units=k.units.filter(h=>h.id!==t),B=null,z(),H(),S(`已移除 ${a.name}`);return}l.target.closest("[data-sheet-close-link]")&&r()})}})}function Kn(t,e=null){let a=Re(t),n=bt(t);if(!a||!n)return;let i=Number.isInteger(e)&&e>=0&&e<3?e:null,r=i!==null&&i<a.items.length,l=r?a.items[i]:null,p="";A({title:`为 ${n.name} 选择装备`,subtitle:r?`正在更换第 ${i+1} 件装备（当前：${s.itemById.get(l)?.name||"—"}）· 选择后替换`:`已装备 ${a.items.length}/${3} · 点击装备添加到此英雄`,className:"planner-pick-sheet",html:`<div class="planner-picker">
      <label class="search-box" for="planner-item-search">${m("search",17)}<input id="planner-item-search" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="搜索装备名称…" aria-label="搜索装备"></label>
      <div class="planner-pick-list" id="planner-item-list"></div>
    </div>`,onMount({body:d,close:c}){let u=d.querySelector("#planner-item-search"),h=d.querySelector("#planner-item-list"),f=new Map(Te.map((g,x)=>[g,x])),$=()=>{let g=p.trim().toLowerCase(),x=[...s.itemById.values()].filter(b=>!g||`${b.name} ${b.id}`.toLowerCase().includes(g)).sort((b,y)=>(f.get(b.category)??9)-(f.get(y.category)??9)||String(b.name).localeCompare(String(y.name),"zh-CN"));h.innerHTML=x.length?x.map(b=>{let y=a.items.some((X,nt)=>X===b.id&&nt!==i),w=r&&b.id===l,M=!r&&a.items.length>=3,N=w||y||M;return`<button type="button" class="planner-pick-row" data-pick-item="${o(b.id)}" ${N?"disabled":""}>
                  <span class="planner-item-ico">${q(b.id,{size:34})}</span>
                  <span class="planner-pick-text"><b>${o(b.name||b.id)}</b><small>${o(Q[b.category]||b.category||"")}${b.composition?.length?` · ${o(b.composition.slice(0,2).join(" + "))}`:""}</small></span>
                  <span class="planner-pick-add">${w?"当前":y?"已装备":M?"已满 3 件":`${m("plus",15)} ${r?"替换":"装备"}`}</span>
                </button>`}).join(""):'<p class="panel-empty">没有找到符合条件的装备。</p>'};u.addEventListener("input",()=>{p=u.value,$()}),h.addEventListener("click",g=>{let x=g.target.closest("[data-pick-item]");if(!x||x.disabled)return;let b=x.dataset.pickItem;r?a.items[i]=b:a.items.push(b),z(),c(),H(),S(`${r?"已更换为":"已装备"} ${s.itemById.get(b)?.name||"装备"}`),setTimeout(()=>{Re(t)&&Ga(t)},0)}),$()}})}function Qn(){let t=[...s.snapshot?.comps||[]].sort((e,a)=>(e.rank||999)-(a.rank||999));A({title:"从阵容库载入",subtitle:"带入英雄、核心装备与推荐星级；自动排前后排，载入后仍可自由调整",className:"planner-pick-sheet",html:`<div class="planner-picker"><div class="planner-pick-list" id="planner-comp-list">${t.map(e=>{let a=(e.units||[]).slice(0,7).map(n=>{let i=s.championById.get(n);return i?`<img src="${o(i.asset)}" width="28" height="28" alt="${o(i.name)}" loading="lazy" decoding="async">`:""}).join("");return`<button type="button" class="planner-comp-pick" data-pick-comp="${o(e.id)}">
          <span class="planner-comp-pick-head">${R(e.tier,"sm")}<b>${o(e.title)}</b><small>#${e.rank||"—"}</small></span>
          <span class="planner-comp-pick-meta">前四 ${v(e.top4Rate,1)} · 均名 ${L(e.avgPlace,2)} · ${o(e.leveling||"")}</span>
          <span class="planner-comp-pick-units">${a}</span>
        </button>`}).join("")}</div></div>`,onMount({body:e,close:a}){e.addEventListener("click",n=>{let i=n.target.closest("[data-pick-comp]");if(!i)return;let r=i.dataset.pickComp;a(),Qa(r,{fromMatch:!1})})}})}function Gn(){A({title:"导入站位码",subtitle:"粘贴以 YS1- 开头的完整站位码；导入会替换当前草稿（已保存的阵容不受影响）",className:"planner-import-sheet",html:`<div class="planner-import-form">
      <label class="planner-editor-label" for="planner-import-code">站位码</label>
      <textarea id="planner-import-code" class="planner-import-text" rows="4" spellcheck="false" autocomplete="off" placeholder="YS1-xxxxxxxx-…" aria-describedby="planner-import-error"></textarea>
      <p id="planner-import-error" class="planner-import-error" role="alert" hidden></p>
      <button class="btn btn-primary full-btn" type="button" id="planner-import-go">${m("download",16)} 导入并替换站位</button>
    </div>`,onMount({body:t,close:e}){let a=t.querySelector("#planner-import-code"),n=t.querySelector("#planner-import-error"),i=t.querySelector("#planner-import-go");a.addEventListener("input",()=>{n.hidden=!0}),i.addEventListener("click",()=>{try{let r=ye(a.value,lt());k=r,B=null,U=null,z(),e(),H(),S(`已导入「${r.name}」`)}catch(r){n.hidden=!1,n.textContent=r?.message||"站位码无法识别"}})}})}async function Wn(t){let e=t.currentTarget,a=t.target.closest("[data-planner-cell]");if(a){let i=Number(a.dataset.plannerCell);if(B){let l=bt(B)?.name||"英雄";k=Se(k,B,i),B=null,z(),H(),S(`已移动 ${l} 的站位`);return}let r=k.units.find(l=>l.cell===i);r?Ga(r.id):za({cell:i});return}let n=t.target.closest("[data-planner-add],[data-planner-from-comp],[data-planner-save],[data-planner-share],[data-planner-import],[data-planner-clear],[data-planner-cancel-move],[data-planner-reseed],[data-planner-suggest],[data-planner-load-match],[data-planner-load-saved],[data-planner-delete-saved]");if(n){if(n.hasAttribute("data-planner-add")){Nt(),za();return}if(n.hasAttribute("data-planner-from-comp")){Nt(),Qn();return}if(n.hasAttribute("data-planner-save")){On();return}if(n.hasAttribute("data-planner-share")){Un();return}if(n.hasAttribute("data-planner-import")){Nt(),Gn();return}if(n.hasAttribute("data-planner-clear")){jn();return}if(n.hasAttribute("data-planner-reseed")){zn();return}if(n.hasAttribute("data-planner-cancel-move")){B=null,H();return}if(n.dataset.plannerSuggest){let i=ke(k,n.dataset.plannerSuggest,lt());if(!i.added){S(i.reason==="full"?`最多 ${10} 人口`:"这位英雄已在阵容中",{tone:"warn"});return}k=i.board,B=null,z(),H(),S(`已上阵 ${bt(n.dataset.plannerSuggest)?.name||"英雄"}`);return}if(n.dataset.plannerLoadMatch){Nt(),Qa(n.dataset.plannerLoadMatch,{fromMatch:!0});return}if(n.dataset.plannerLoadSaved){let i=Bt().find(l=>l.id===n.dataset.plannerLoadSaved);if(!i)return;let r=st(i,lt());r.id=i.id,k=r,B=null,U=null,z(),H(),S(`已载入「${k.name}」`);return}if(n.dataset.plannerDeleteSaved){let i=n.dataset.plannerDeleteSaved,r=Bt().find(p=>p.id===i);if(!await gt({title:"删除已保存的阵容？",message:`「${r?.name||"未命名阵容"}」将从本机永久删除；当前棋盘不会被清空。`,confirmLabel:"删除",danger:!0}))return;Ia(i),k.id===i&&(k.id=null),z(),H(),S("已删除已保存阵容");return}}}function Wa(t){let e=t.querySelector(".planner-view");if(!e)return;e.addEventListener("click",Wn);let a=e.querySelector("#planner-name");a&&(a.addEventListener("input",()=>{k.name=a.value.slice(0,30),At(k)}),a.addEventListener("blur",()=>{let n=a.value.trim().slice(0,30)||"我的阵容";k.name=n,a.value=n,At(k)}))}function Ya(t){return ot=t,ja!==t.key&&(ja=t.key,Fn(t)),Ka()}function Za(t){zt=t,Wa(t)}var Xa={home:{render:sa,mount:na},heroes:{render:ia,mount:ra},hero:{render:la,mount:ca},comps:{render:da,mount:pa},comp:{render:ma,mount:ua},items:{render:fa,mount:ba},me:{render:Pa,mount:qa},compare:{render:_a,mount:Da},planner:{render:Ya,mount:Za}},ss={days:[{id:1,label:"近 1 天",short:"1天"},{id:3,label:"近 3 天",short:"3天"},{id:7,label:"近 7 天",short:"7天"}],ranks:[{id:"all",label:"全段位",hint:"黑铁至王者"},{id:"platinum",label:"铂金+",hint:"铂金及以上 · 推荐"},{id:"diamond",label:"钻石+",hint:"钻石及以上"},{id:"master",label:"大师+",hint:"大师及以上 · 高分局"}]},Zn={IRON:"黑铁",BRONZE:"青铜",SILVER:"白银",GOLD:"黄金",PLATINUM:"铂金",EMERALD:"翡翠",DIAMOND:"钻石",MASTER:"大师",GRANDMASTER:"宗师",CHALLENGER:"王者"},Xn=[{id:"home",href:"#/home",label:"首页",icon:"home"},{id:"heroes",href:"#/heroes",label:"英雄",icon:"heroes"},{id:"comps",href:"#/comps",label:"阵容",icon:"comps"},{id:"items",href:"#/items",label:"装备",icon:"items"},{id:"me",href:"#/me",label:"我的",icon:"me"}],oe={home:"弈势 · 云顶之弈实时数据",heroes:"英雄强度榜 · 弈势",comps:"阵容雷达 · 弈势",items:"装备与羁绊 · 弈势",me:"我的 · 弈势",compare:"英雄对比 · 弈势",planner:"阵容工坊 · 弈势"},Pt="",ns="",ct=null,Ja=null,V=!0,Me=!1,ce=!1,wt=(t,e=document)=>e.querySelector(t);function de(){let a=`/${(location.hash||"#/home").replace(/^#\/?/,"").split("?")[0].replace(/\/+$/,"")||"home"}`;return s.route.path=a,{...He(),path:a}}function is(t){s.route={...t}}function Jn(){window.history.length>1?window.history.back():location.hash="#/me"}function Ee(t){let e=wt("#tabbar");if(!e)return;let a=["hero","comp","compare","planner"].includes(t.name);e.hidden=a,document.body.classList.toggle("is-detail-route",a),document.body.classList.toggle("is-tab-route",!a);let n=t.name==="hero"?"heroes":t.name==="comp"?"comps":t.name==="compare"||t.name==="planner"?"":t.name;e.querySelectorAll(".tab-item").forEach(i=>{let r=i.dataset.tab===n;i.classList.toggle("is-active",r),r?i.setAttribute("aria-current","page"):i.removeAttribute("aria-current")})}function ti(){let t=wt("#tabbar");t&&(t.innerHTML=Xn.map(e=>`<a class="tab-item" href="${e.href}" data-tab="${e.id}"><span class="tab-ico">${m(e.icon,22)}</span><span class="tab-label">${e.label}</span></a>`).join(""))}function Vt(){return ss}function le(t){if(!t)return;s.status=t,t.filters?.days&&t.filters?.ranks&&(s.filters=t.filters),t.defaults&&(s.defaults=t.defaults);let e=s.filters?.days?.some(n=>n.id===s.filter.days),a=s.filters?.ranks?.some(n=>n.id===s.filter.rank);if(!e||!a){let n=s.defaults||{days:3,rank:"platinum"};dt({days:n.days,rank:n.rank}),s.filter={days:n.days,rank:n.rank},dt({})}}function pe(t,e){let a=wt("#view");if(!a)return;let n=wt("#tabbar");n&&(n.hidden=!0),a.innerHTML=`
    <div class="boot-screen">
      <div class="boot-brand">${It(52)}<div><b>弈势</b><small>TFT LIVE</small></div></div>
      <div class="boot-error-card">
        <div class="boot-error-ico">${m("wifiOff",28)}</div>
        <h1>${o(t)}</h1>
        <p>${o(e||"请确认网络连接后重试。")}</p>
        <div class="boot-error-actions">
          <button class="btn btn-primary" type="button" data-action="retry-boot">${m("refresh",17)} 重新加载</button>
        </div>
        <small>如果是在手机上访问，请确认服务器正在运行、手机与电脑在同一网络；或稍后再试。</small>
      </div>
    </div>`,window.__YISHI_BOOTED__=!0}function rs(){let t=wt("#view");if(!t)return;let e=Ct(),a=!s.metaLoading&&s.metaError,n=s.metaError||"正在获取最新的英雄、阵容与装备数据…";t.innerHTML=`
    ${G({refresh:!0,search:!1})}
    <div class="view blocking-view">
      <div class="page-heading">
        <div class="page-heading-copy">
          <div class="eyebrow">${a?"CONNECTION ISSUE":"LOADING LIVE DATA"}</div>
          <h1>${a?"数据暂时没有赶上":"正在读取版本数据"}</h1>
          <p>${o(a?"实时源暂时不可用，已保留你的操作与网络设置。":`正在加载 ${e.rank} · ${e.days} 的快照。`)}</p>
        </div>
      </div>
      <div class="context-row">
        <button class="filter-trigger" type="button" data-action="open-filter">${m("sliders",16)}<span>${o(e.rank)} · ${o(e.days)}</span>${m("chevronDown",14)}</button>
        <span class="update-pill"><span class="live-indicator is-stale"><i class="live-dot"></i><span>${a?"暂不可用":"加载中"}</span></span></span>
      </div>
      ${a?`<div class="notice notice-warn">${m("wifiOff",16)}<div><b>无法获取该范围的数据</b><span>${o(n)}</span></div></div><div class="blocking-actions"><button class="btn btn-primary" type="button" data-action="retry-meta">${m("refresh",17)} 再试一次</button><button class="btn btn-soft" type="button" data-action="open-filter">换个数据范围</button></div>`:`<div class="loading-line"><span class="spinner"></span>${o(n)}</div>${Je(5,"hero")}`}
    </div>`,Ee(s.route)}async function ei(){let t=P(),e=Lt(t);e?(s.snapshot=e,s.metaLoading=!1):(s.metaLoading=!0,s.snapshot=null),e&&I({preserveScroll:!1,animation:!1,initial:!0});try{let a=await Dt(s.filter.days,s.filter.rank);if(P()!==t)return;vt(a),s.snapshot=a,s.metaLoading=!1,s.metaError=null,e?(a.updatedAt!==e.updatedAt||a.stale!==e.stale||a.fetchedAt!==e.fetchedAt)&&I({preserveScroll:!0,animation:!1}):I({preserveScroll:!1,animation:!0,initial:!0})}catch(a){if(P()!==t)return;s.metaLoading=!1,s.metaError=a?.message||"加载失败",e?(I({preserveScroll:!0,animation:!1}),s.online&&S("实时更新失败，当前展示最近一次缓存",{tone:"warn"})):I({preserveScroll:!1,animation:!1})}}async function Ft(t,e=null){if(ce)return;let a=P();if(!(e?.key&&e.key!==a)&&!(t==="sse"&&e?.updatedAt&&s.snapshot?.filter?.key===a&&e.updatedAt===s.snapshot.updatedAt)){ce=!0;try{let n=await Dt(s.filter.days,s.filter.rank);if(P()!==a)return;let i=!s.snapshot||s.snapshot.filter?.key!==a||n.updatedAt!==s.snapshot.updatedAt||n.fetchedAt!==s.snapshot.fetchedAt||n.stale!==s.snapshot.stale;vt(n),s.snapshot=n,s.pendingUpdate=!1,Be(),i&&(I({preserveScroll:!0,animation:!1}),t!=="poll"&&S(`已同步最新数据 · ${_(n.updatedAt)}`,{iconName:"refresh",duration:2200})),s.sseConnected=!!(ct&&ct.readyState===1)}catch{}finally{ce=!1}}}async function Kt(){if(s.online&&!(ce||s.metaLoading))try{let t=await he();s.status=t,t.filters?.days&&t.filters?.ranks&&(s.filters=t.filters);let e=P(),a=t.snapshots?.find(n=>n.key===e);a&&s.snapshot&&(Number(a.fetchedAt)>Number(s.snapshot.fetchedAt||0)||a.updatedAt!==s.snapshot.updatedAt||a.stale===!1&&s.snapshot.stale===!0)&&(s.prefs.autoRefresh?await Ft("poll"):Ae())}catch{}}async function ai(){if(!Me){Me=!0,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.add("is-spinning")),s.prefs.haptics&&E(8);try{let t=await Ue(s.filter.days,s.filter.rank);vt(t),(s.snapshot?.filter?.key===t.filter?.key||!s.snapshot)&&(s.snapshot=t,s.metaError=null,s.metaLoading=!1),s.pendingUpdate=!1,Be(),I({preserveScroll:!0,animation:!1}),t.throttled?S("刚刚已同步过，稍后再试"):t.refreshFailed?S("上游暂时繁忙，继续展示最近一次快照",{tone:"warn"}):S(`已同步最新数据 · ${_(t.updatedAt)}`,{iconName:"refresh"})}catch(t){S(t?.message||"刷新失败，请稍后重试",{tone:"error",iconName:"info"})}finally{Me=!1,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.remove("is-spinning"))}}}function Ae(){s.pendingUpdate=!0,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.add("has-update"))}function Be(){document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.remove("has-update"))}async function si(t,e){if(t===s.filter.days&&e===s.filter.rank){et();return}dt({days:t,rank:e}),s.filter={days:t,rank:e},s.ui.heroLimit=15,s.ui.compLimit=10,s.ui.itemLimit=12,s.ui.traitLimit=12,s.pendingUpdate=!1,Be();let a=P(),n=Lt(a);s.metaError=null,s.metaLoading=!0,s.snapshot=n||null,I({preserveScroll:!1,animation:!1,scrollTop:!0});try{let i=await Dt(t,e);if(P()!==a)return;vt(i),s.snapshot=i,s.metaLoading=!1,s.metaError=null,I({preserveScroll:!!n,animation:!1})}catch(i){if(P()!==a)return;s.metaLoading=!1,s.metaError=i?.message||"加载失败",I({preserveScroll:!!n,animation:!1}),n&&S("实时更新失败，当前展示本地缓存",{tone:"warn"})}}function ts(t){if(t.name==="hero"){let e=s.championById.get(t.params.id);return e?`${e.name} · 英雄数据 · 弈势`:oe.heroes}if(t.name==="comp"){let e=s.snapshot?.comps?.find(a=>a.id===t.params.id);return e?`${e.title} · 阵容详情 · 弈势`:oe.comps}return oe[t.name]||oe.home}function I({preserveScroll:t=!1,animation:e=!0,scrollTop:a=!1,initial:n=!1,route:i=null}={}){i?is(i):s.route=de();let r=s.route,l=wt("#view");if(!l)return;let p=r.key!==Pt;p&&(Pt=r.key);let d=window.scrollY||0;if(l.classList.toggle("no-enter",!e),!s.catalog){pe("基础数据还没有准备好","无法加载本地或线上的游戏目录数据。");return}if(!s.snapshot){rs(),Ee(r),document.title=ts(r),(a||p||n)&&requestAnimationFrame(()=>window.scrollTo(0,0));return}let c=Xa[r.name]||Xa.home,u;try{u=c.render(r)}catch(f){console.error("[render]",f),u=`<div class="view"><div class="empty-state">${m("info",30)}<h3>页面渲染遇到问题</h3><p>${o(f?.message||"未知错误")}</p><button class="btn btn-primary" type="button" data-action="reload-page">重新加载</button></div></div>`}let h=d;l.innerHTML=u;try{c.mount?.(l,r)}catch(f){console.error("[mount]",f)}Ee(r),document.title=ts(r),ns=r.name,document.body.classList.toggle("is-home",r.name==="home"),document.body.classList.toggle("is-planner",r.name==="planner"),e||requestAnimationFrame(()=>l.classList.remove("no-enter")),a||p&&!t||n?requestAnimationFrame(()=>window.scrollTo(0,0)):t&&requestAnimationFrame(()=>window.scrollTo(0,h))}async function ni(t){let e=t.dataset.sharePath||"/home",a=t.dataset.shareTitle||"弈势 · 云顶之弈实时数据",n=t.dataset.shareText||"实时查看云顶之弈英雄胜率、阵容与装备数据。",i=!!window.__YISHI_LOCAL_MODE__,r=`${location.origin}${location.pathname}#${e}`;if(navigator.share)try{await navigator.share(i?{title:a,text:n}:{title:a,text:n,url:r});return}catch(p){if(p?.name==="AbortError")return}await Mt(i?n:`${n}
${r}`)?S(i?"数据文案已复制，去粘贴分享吧":"链接与文案已复制，去粘贴分享吧"):S("复制失败，请手动复制地址栏链接",{tone:"warn"})}function ii(t){let e=t.target.closest("[data-action]");if(!e)return;switch(e.dataset.action){case"open-search":t.preventDefault(),os();break;case"refresh":t.preventDefault(),ai();break;case"retry-boot":t.preventDefault(),location.reload();break;case"open-filter":t.preventDefault(),oi();break;case"open-info":t.preventDefault(),Fa();break;case"open-item":t.preventDefault(),va(e.dataset.itemId);break;case"open-trait":t.preventDefault(),$a(e.dataset.traitId);break;case"open-compare-picker":t.preventDefault(),Ha();break;case"toggle-fav":{t.preventDefault();let n=e.dataset.favType,i=e.dataset.favId;if(n!=="units"&&n!=="comps")break;let r=Yt(n,i);s.prefs.haptics&&E(6),S(r?n==="units"?"已收藏英雄":"已收藏阵容":"已取消收藏"),I({preserveScroll:!0,animation:!1});break}case"toggle-compare":{t.preventDefault();let n=e.dataset.unitId,i=_t(n);if(i.reason==="full"){S("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"});break}s.prefs.haptics&&E(6),i.added?S(`已加入对比（${i.count}/3）${i.count>=2?" · 点击按钮进入对比":""}`):S("已从对比中移除"),I({preserveScroll:!0,animation:!1});break}case"share":t.preventDefault(),ni(e);break;case"go-back":t.preventDefault(),Jn();break;case"skip-main":t.preventDefault(),wt("#view")?.focus();break;case"retry-meta":t.preventDefault(),s.filter&&ri();break;case"reload-page":location.reload();break;default:break}}async function ri(){let{days:t,rank:e}=s.filter;s.metaLoading=!0,s.metaError=null,I({preserveScroll:!1,animation:!1});try{let a=await Dt(t,e);if(P()!==P(t,e))return;vt(a),s.snapshot=a,s.metaLoading=!1,I({preserveScroll:!1,animation:!1})}catch(a){s.metaLoading=!1,s.metaError=a?.message||"加载失败",I({preserveScroll:!1,animation:!1})}}function es(t){let e=(s.filters?.ranks||ss.ranks).find(a=>a.id===t);return e?Array.isArray(e.tiers)&&e.tiers.length?`${e.hint||""}（${e.tiers.map(a=>Zn[a]||a).join(" / ")}）`.trim():e.hint||"":""}function oi(){let t=s.filters||Vt(),e={days:s.filter.days,rank:s.filter.rank},a=P(e.days,e.rank),n=s.snapshot?.filter?.key===a?s.snapshot:null,i=`
    <div class="filter-sheet">
      <p class="filter-intro">${m("info",15)}<span>数据范围同时作用于首页、英雄、阵容、装备与对比。切换后会读取对应快照，通常只需几秒。</span></p>
      <section class="filter-group" aria-labelledby="filter-rank-label">
        <h3 id="filter-rank-label">段位范围</h3>
        <div class="filter-options filter-ranks" role="radiogroup" aria-labelledby="filter-rank-label">
          ${t.ranks.map(r=>`<button class="filter-option ${e.rank===r.id?"is-selected":""}" type="button" role="radio" aria-checked="${e.rank===r.id}" data-filter-rank="${o(r.id)}">
              <span class="filter-radio" aria-hidden="true"><i></i></span>
              <span class="filter-option-text"><b>${o(r.label)}</b><small>${o(r.hint||"")}</small></span>
            </button>`).join("")}
        </div>
        <p class="filter-help" id="filter-rank-help">${o(es(e.rank))}</p>
      </section>
      <section class="filter-group" aria-labelledby="filter-days-label">
        <h3 id="filter-days-label">统计时间窗口</h3>
        <div class="filter-options filter-days" role="radiogroup" aria-labelledby="filter-days-label">
          ${t.days.map(r=>`<button class="filter-day ${e.days===r.id?"is-selected":""}" type="button" role="radio" aria-checked="${e.days===r.id}" data-filter-days="${r.id}"><b>${o(r.label)}</b><small>${r.id===1?"最新手感":r.id===3?"版本主流":"更长周期"}</small></button>`).join("")}
        </div>
        <p class="filter-help">时间窗口越短越贴近当下手感，越长样本越稳；榜单默认使用近 3 天。</p>
      </section>
      <div class="filter-sample" id="filter-sample"></div>
      <div class="filter-actions">
        <button class="btn btn-ghost" type="button" data-filter-cancel>取消</button>
        <button class="btn btn-primary" type="button" data-filter-apply>${m("check",17)} 应用并刷新</button>
      </div>
    </div>`;A({title:"选择数据范围",subtitle:"段位 × 时间窗口",html:i,className:"filter-sheet-wrap",onMount({body:r,close:l}){let p=r.querySelector("#filter-rank-help"),d=r.querySelector("#filter-sample"),c=()=>{r.querySelectorAll("[data-filter-rank]").forEach(f=>{let $=f.dataset.filterRank===e.rank;f.classList.toggle("is-selected",$),f.setAttribute("aria-checked",String($))}),r.querySelectorAll("[data-filter-days]").forEach(f=>{let $=Number(f.dataset.filterDays)===Number(e.days);f.classList.toggle("is-selected",$),f.setAttribute("aria-checked",String($))}),p.textContent=es(e.rank);let u=P(e.days,e.rank),h=u===a?n:Lt(u);if(h){let f=t.days.find(g=>g.id===e.days)?.label||`近 ${e.days} 天`,$=t.ranks.find(g=>g.id===e.rank)?.label||e.rank;d.innerHTML=`<span class="sample-dot"></span><span>${o($)} · ${o(f)} 约有 <b class="num">${j(h.sample)}</b> 场样本${u===a?"（当前）":"（已缓存，切换更快）"}</span>`}else d.innerHTML='<span class="sample-dot"></span><span>该范围尚未缓存，应用后将从实时数据源抓取。</span>'};r.addEventListener("click",u=>{let h=u.target.closest("[data-filter-rank]"),f=u.target.closest("[data-filter-days]");h?(e.rank=h.dataset.filterRank,s.prefs.haptics&&E(5),c()):f?(e.days=Number(f.dataset.filterDays),s.prefs.haptics&&E(5),c()):u.target.closest("[data-filter-cancel]")?l():u.target.closest("[data-filter-apply]")&&(l(),si(e.days,e.rank))}),c()}})}function li(t){let e=t.trim().toLowerCase();if(!e)return null;let a=e.split(/\s+/).filter(Boolean),n=s.snapshot,i=u=>a.every(h=>u.toLowerCase().includes(h)),r=new Map((n?.units||[]).map(u=>[u.id,u])),l=s.catalog.champions.filter(u=>i(`${u.name} ${u.traits.join(" ")} ${u.roleLabel} ${u.id}`)).sort((u,h)=>(r.get(h.id)?.rank||99)-(r.get(u.id)?.rank||99)).slice(0,4),p=(n?.comps||[]).filter(u=>i(`${u.title} ${u.featured.join(" ")} ${u.units.map(h=>s.championById.get(h)?.name||"").join(" ")} ${u.traits.map(h=>h.name).join(" ")}`)).slice(0,3),d=(n?.items||[]).filter(u=>i(`${s.itemById.get(u.id)?.name||""} ${Q[u.category]||""}`)).slice(0,4),c=(n?.traitSummary||[]).filter(u=>i(`${s.traitById.get(u.id)?.name||""}`)).slice(0,3);return{heroes:l,comps:p,items:d,traits:c,unitMap:r,total:l.length+p.length+d.length+c.length}}function ci(t){if(!t)return"";if(!t.total)return`<div class="search-empty">${m("search",28)}<h3>没有找到“${o(t.query||"")}”</h3><p>试试英雄名、羁绊名或装备名，例如“洛”“法师”“水银”。</p></div>`;let{heroes:e,comps:a,items:n,traits:i,unitMap:r}=t,l=[];return e.length&&l.push(`<section class="search-group"><h4>英雄 <small>${e.length}</small></h4>${e.map(p=>{let d=r.get(p.id);return`<a class="search-result-row" href="#/hero/${encodeURIComponent(p.id)}"><img src="${o(p.asset)}" width="40" height="40" alt="" loading="lazy" decoding="async"><span><b>${o(p.name)}</b><small>${p.cost} 费 · ${p.traits.slice(0,2).map(o).join(" · ")}</small></span><em>${d?`登顶 ${v(d.winRate,1)}`:""}</em>${m("chevronRight",14)}</a>`}).join("")}</section>`),a.length&&l.push(`<section class="search-group"><h4>阵容 <small>${a.length}</small></h4>${a.map(p=>`<a class="search-result-row" href="#/comp/${encodeURIComponent(p.id)}"><img src="${o(s.championById.get(p.units[0])?.asset||"")}" width="40" height="40" alt="" loading="lazy" decoding="async"><span><b>${o(p.title)}</b><small>${o(p.leveling)} · ${p.units.length} 人成型</small></span><em>前四 ${v(p.top4Rate,1)}</em>${m("chevronRight",14)}</a>`).join("")}</section>`),n.length&&l.push(`<section class="search-group"><h4>装备 <small>${n.length}</small></h4>${n.map(p=>`<button class="search-result-row" type="button" data-action="open-item" data-item-id="${o(p.id)}"><span class="search-item-ico">${(()=>{let d=s.itemById.get(p.id);return d?`<img src="${o(d.icon)}" width="40" height="40" alt="" loading="lazy" decoding="async">`:""})()}</span><span><b>${o(s.itemById.get(p.id)?.name||"")}</b><small>${o(Q[p.category]||"装备")}</small></span><em>前四 ${v(p.top4Rate,1)}</em>${m("chevronRight",14)}</button>`).join("")}</section>`),i.length&&l.push(`<section class="search-group"><h4>羁绊 <small>${i.length}</small></h4>${i.map(p=>{let d=s.traitById.get(p.id);return`<button class="search-result-row" type="button" data-action="open-trait" data-trait-id="${o(p.id)}"><span class="search-item-ico"><img src="${o(d?.icon||"")}" width="40" height="40" alt="" loading="lazy" decoding="async"></span><span><b>${o(d?.name||"")}</b><small>${p.isUnique?"独特羁绊":`最佳 ${p.units||"—"} 人档位`}</small></span><em>前四 ${v(p.top4Rate,1)}</em>${m("chevronRight",14)}</button>`}).join("")}</section>`),l.join("")}function os(){let t=s.snapshot,e=t?.units?.[0]?s.championById.get(t.units[0].id):null,a=t?.comps?.[0],n=t?.items?.find(p=>p.category==="completed"),i=[e?.name,a?.featured?.[0]||a?.title?.split("·")[1]?.trim(),s.itemById.get(n?.id)?.name,"法师","护卫"].filter(Boolean).slice(0,5),r=null,l=`
    <div class="search-overlay">
      <label class="search-box search-sheet-box" for="global-search">${m("search",19)}<input id="global-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄、阵容、装备、羁绊…" aria-label="全局搜索"><button class="search-clear" type="button" data-global-clear aria-label="清空搜索" hidden>${m("close",15)}</button></label>
      <div class="search-suggest" id="global-suggest"><span>试试搜索</span>${i.map(p=>`<button type="button" class="search-chip" data-search-suggest="${o(p)}">${o(p)}</button>`).join("")}</div>
      <div class="search-results" id="global-results" aria-live="polite">
        <div class="search-start">
          <div class="search-start-art">${m("search",28)}</div>
          <h3>搜点什么？</h3>
          <p>输入英雄、羁绊或装备名称；当前快照中的 ${t?.units?.length||0} 位英雄、${t?.comps?.length||0} 套阵容都能查到。</p>
        </div>
      </div>
    </div>`;A({title:"全局搜索",subtitle:`SET ${s.catalog.setNumber} · ${t?.patch?.label||""} · 当前数据范围`,html:l,className:"search-sheet",onMount({body:p,close:d}){let c=p.querySelector("#global-search"),u=p.querySelector("#global-results"),h=p.querySelector("[data-global-clear]"),f=()=>{let $=c.value;if(h&&(h.hidden=!$),!$.trim()){r=null,u.innerHTML=`<div class="search-start"><div class="search-start-art">${m("search",28)}</div><h3>搜点什么？</h3><p>输入英雄、羁绊或装备名称；当前快照中的 ${t?.units?.length||0} 位英雄、${t?.comps?.length||0} 套阵容都能查到。</p></div>`;return}r=li($),r.query=$,u.innerHTML=ci(r)};c?.addEventListener("input",f),c?.addEventListener("search",f),h?.addEventListener("click",()=>{c.value="",c.focus({preventScroll:!0}),f()}),p.addEventListener("click",$=>{let g=$.target.closest("[data-search-suggest]");if(g){c.value=g.dataset.searchSuggest,c.focus({preventScroll:!0}),f();return}$.target.closest("a[href]")&&d()}),requestAnimationFrame(()=>c?.focus({preventScroll:!0}))}})}function di(){if(!window.__YISHI_LOCAL_MODE__&&!(!("EventSource"in window)||ct)){try{ct=new EventSource("/api/events")}catch{ct=null;return}ct.onopen=()=>{s.sseConnected=!0,s.pendingUpdate&&s.prefs.autoRefresh&&Ft("reconnect"),document.querySelectorAll(".live-indicator.is-offline").forEach(t=>t.classList.remove("is-offline"))},ct.addEventListener("hello",()=>{s.sseConnected=!0}),ct.addEventListener("meta",t=>{let e=null;try{e=JSON.parse(t.data||"{}")}catch{return}if(e.key===P()){if(!s.prefs.autoRefresh){Ae();return}if(document.visibilityState==="hidden"){s.pendingUpdate=!0;return}Ft("sse",e)}}),ct.onerror=()=>{s.sseConnected=!1}}}function pi(){clearInterval(Ja),Ja=setInterval(()=>{document.visibilityState==="visible"&&s.online&&Kt()},60*1e3)}function mi(){document.visibilityState==="visible"&&(s.pendingUpdate&&s.prefs.autoRefresh?Ft("visibility"):Kt())}function ui(){window.__YISHI_LOCAL_MODE__||"serviceWorker"in navigator&&window.isSecureContext&&navigator.serviceWorker.register("/sw.js",{scope:"/"}).then(t=>{s.swReady=!0,t.waiting&&t.waiting.postMessage({type:"SKIP_WAITING"}),t.addEventListener("updatefound",()=>{let e=t.installing;e&&e.addEventListener("statechange",()=>{e.state==="installed"&&navigator.serviceWorker.controller&&S("新版本已就绪，重新打开应用后生效",{iconName:"refresh",duration:3200})})}),(location.hostname==="localhost"||location.hostname==="127.0.0.1")&&navigator.serviceWorker.ready.then(e=>{setTimeout(()=>e.active?.postMessage({type:"PRECACHE_ART"}),6e3)}).catch(()=>{})}).catch(()=>{s.swReady=!1})}var as=!1;function hi(){as||(as=!0,document.addEventListener("click",ii),window.addEventListener("hashchange",()=>{let t=de();if(V){s.catalog&&s.snapshot?(et(),I({route:t,preserveScroll:!1,animation:!0,scrollTop:!0})):(is(t),Pt=t.key);return}et();let e=t.key!==Pt;I({route:t,preserveScroll:!1,animation:!0,scrollTop:e})}),window.addEventListener("yishi:rerender",t=>{V||I({preserveScroll:t.detail?.preserveScroll!==!1,animation:!1})}),window.addEventListener("yishi:check-updates",()=>Kt()),window.addEventListener("yishi-local-updated",t=>{if(V)return;let e=t.detail?.key;if(!(!e||e!==P())){if(!s.prefs.autoRefresh){Ae();return}document.visibilityState==="visible"?Ft("local",{key:e}):s.pendingUpdate=!0}}),window.addEventListener("online",()=>{s.online=!0,V||I({preserveScroll:!0,animation:!1}),s.pendingUpdate&&s.prefs.autoRefresh?Ft("online"):Kt()}),window.addEventListener("offline",()=>{s.online=!1,V||I({preserveScroll:!0,animation:!1})}),document.addEventListener("visibilitychange",()=>{V||mi()}),window.addEventListener("beforeinstallprompt",t=>{t.preventDefault(),s.installPrompt=t,!V&&s.route.name==="me"&&I({preserveScroll:!0,animation:!1})}),window.addEventListener("appinstalled",()=>{s.installPrompt=null,s.standalone=!0,S("弈势已安装到你的设备"),!V&&s.route.name==="me"&&I({preserveScroll:!0,animation:!1})}),window.addEventListener("keydown",t=>{(t.ctrlKey||t.metaKey)&&t.key.toLowerCase()==="k"&&(t.preventDefault(),os())}))}async function fi(){V=!0,ti(),hi(),s.standalone=!!window.__YISHI_LOCAL_MODE__||window.matchMedia?.("(display-mode: standalone)")?.matches||window.navigator.standalone===!0,s.online=navigator.onLine!==!1,_e();let t=Fe();t&&(Wt(t),s.catalogSource="cache"),s.route=de(),Pt=s.route.key,window.scrollTo(0,0);let e=!1,a=s.catalog?Lt(P()):null;s.catalog&&a&&(s.filters=Vt(),le({filters:s.filters,defaults:{days:3,rank:"platinum"}}),s.snapshot=a,s.metaLoading=!1,e=!0,I({route:s.route,preserveScroll:!1,animation:!0,initial:!0}));let n=!1;if(s.online)try{let i=await je(s.prefs.days,s.prefs.rank);if(i?.catalog&&i?.meta&&(Wt(i.catalog),ue(i.catalog),s.catalogSource="network",s.filters=i.status?.filters||Vt(),s.status=i.status||null,le(i.status||{filters:s.filters,defaults:s.defaults}),i.meta.filter?.key===P())){let r=s.snapshot,l=!r||r.filter?.key!==i.meta.filter.key||r.updatedAt!==i.meta.updatedAt||r.fetchedAt!==i.meta.fetchedAt||r.stale!==i.meta.stale;vt(i.meta),s.snapshot=i.meta,s.metaLoading=!1,s.metaError=null,n=!0,e?l&&I({route:s.route,preserveScroll:!0,animation:!1}):I({route:s.route,preserveScroll:!1,animation:!0,initial:!0})}}catch(i){console.info("[boot] bootstrap fast path unavailable:",i?.message||i)}if(!n&&!e){let i=null;try{let[r,l]=await Promise.all([Oe(),he().catch(()=>null)]);Wt(r),ue(r),s.catalogSource="network",i=l,i&&le(i)}catch(r){if(!s.catalog){V=!1,pe("暂时连不上弈势服务",r?.message||"无法加载基础目录数据");return}s.filters=Vt()}if(!s.catalog){V=!1,pe("暂时连不上弈势服务","无法加载基础目录数据");return}s.filters||(s.filters=Vt()),le(i||{filters:s.filters,defaults:{days:3,rank:"platinum"}}),s.route=de(),Pt=s.route.key,Lt(P())||rs(),await ei(),(!ns||!s.snapshot)&&I({route:s.route,preserveScroll:!0,animation:!1,initial:!0})}V=!1,di(),pi(),ui(),Kt(),window.__YISHI_BOOTED__=!0}fi().catch(t=>{console.error("[boot]",t),V=!1,pe("弈势启动时遇到问题",t?.message||"请刷新页面重试"),window.__YISHI_BOOTED__=!0});})();
