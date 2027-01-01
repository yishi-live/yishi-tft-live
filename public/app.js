(()=>{function o(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function v(t,e=1){let a=Number(t);return Number.isFinite(a)?`${(a*100).toFixed(e)}%`:"—"}function Y(t,e=1){let a=Number(t);if(!Number.isFinite(a))return"—";let s=(a*100).toFixed(e);return`${a>0?"+":""}${s}%`}function L(t,e=2){let a=Number(t);return!Number.isFinite(a)||a<=0?"—":a.toFixed(e)}function V(t){let e=Number(t);if(!Number.isFinite(e))return"—";if(e>=1e8)return`${(e/1e8).toFixed(2)}亿`;if(e>=1e4){let a=e/1e4;return`${a>=100?a.toFixed(0):a>=10?a.toFixed(1):a.toFixed(2)}万`}return Math.round(e).toLocaleString("zh-CN")}function rt(t,e=2){let a=Number(t);return Number.isFinite(a)?`${a>0?"+":""}${a.toFixed(e)}`:"—"}function H(t){let e=Number(t);if(!Number.isFinite(e)||e<=0)return"—";try{return new Intl.DateTimeFormat("zh-CN",{hour:"2-digit",minute:"2-digit",hour12:!1}).format(new Date(e))}catch{return"—"}}var W={completed:"成装",special:"特殊",emblem:"纹章",component:"散件"},ke=["completed","special","emblem","component"],Ye={1:"1 费",2:"2 费",3:"3 费",4:"4 费",5:"5 费"};function D(t,e,a){return Math.min(a,Math.max(e,t))}function Rt(t,e=null){try{let a=localStorage.getItem(t);return a==null?e:JSON.parse(a)}catch{return e}}function Mt(t,e){try{return localStorage.setItem(t,JSON.stringify(e)),!0}catch{return!1}}function A(t=8){try{typeof navigator<"u"&&typeof navigator.vibrate=="function"&&navigator.vibrate(t)}catch{}}var zt="yishi:v1:",ot={prefs:`${zt}prefs`,favorites:`${zt}favorites`,compare:`${zt}compare`,catalog:`${zt}catalog`,metaCache:`${zt}meta-cache`},We={days:3,rank:"platinum",autoRefresh:!0,haptics:!0,heroSort:"score",updateStartupPrompt:!0};function Se(t){let e=t&&typeof t=="object"?t:{};return{days:[1,3,7].includes(Number(e.days))?Number(e.days):We.days,rank:["all","platinum","diamond","master"].includes(e.rank)?e.rank:We.rank,autoRefresh:e.autoRefresh!==!1,haptics:e.haptics!==!1,heroSort:["score","win","top4","pick","avg","rising"].includes(e.heroSort)?e.heroSort:"score",updateStartupPrompt:e.updateStartupPrompt!==!1}}function As(){let t=Rt(ot.favorites,null);return{units:Array.isArray(t?.units)?[...new Set(t.units.filter(e=>typeof e=="string"))]:[],comps:Array.isArray(t?.comps)?[...new Set(t.comps.filter(e=>typeof e=="string"))]:[]}}function Ts(){let t=Rt(ot.compare,[]);return Array.isArray(t)?[...new Set(t.filter(e=>typeof e=="string"))].slice(0,3):[]}var n={catalog:null,championById:new Map,itemById:new Map,traitById:new Map,traitByName:new Map,championsByTrait:new Map,filters:null,status:null,defaults:{days:3,rank:"platinum"},filter:{days:3,rank:"platinum"},snapshot:null,metaByKey:new Map,metaAccess:new Map,metaLoading:!1,metaError:null,route:{name:"home",path:"/home",params:{},key:"home"},favorites:As(),compare:Ts(),prefs:Se(Rt(ot.prefs,{})),online:typeof navigator>"u"?!0:navigator.onLine!==!1,sseConnected:!1,installPrompt:null,pendingUpdate:!1,swReady:!1,standalone:!1,catalogSource:"network",ui:{heroQuery:"",heroCost:0,heroSort:"score",heroLimit:15,compQuery:"",compSort:"score",compLimit:10,itemTab:"items",itemQuery:"",itemCategory:"completed",itemSort:"score",itemLimit:12,traitQuery:"",traitKind:"regular",traitSort:"score",traitLimit:12,meFavTab:"units",comparePickerQuery:"",lastListRefresh:0}};n.filter={days:n.prefs.days,rank:n.prefs.rank};n.ui.heroSort=n.prefs.heroSort;function mt(t={}){return n.prefs=Se({...n.prefs,...t}),t.days!=null&&(n.filter.days=n.prefs.days),t.rank!=null&&(n.filter.rank=n.prefs.rank),Mt(ot.prefs,n.prefs),n.prefs}function q(t=n.filter.days,e=n.filter.rank){return`${t}-${e}`}function ee(t){n.catalog=t,n.championById=new Map,n.itemById=new Map,n.traitById=new Map,n.traitByName=new Map,n.championsByTrait=new Map;for(let e of t.champions||[]){n.championById.set(e.id,e);for(let a of e.traitIds||[])n.championsByTrait.has(a)||n.championsByTrait.set(a,[]),n.championsByTrait.get(a).push(e.id)}for(let e of t.items||[])n.itemById.set(e.id,e);for(let e of t.traits||[])n.traitById.set(e.id,e),n.traitByName.set(e.name,e);n.favorites.units=n.favorites.units.filter(e=>n.championById.has(e)),n.favorites.comps=n.favorites.comps.filter(e=>typeof e=="string"),n.compare=n.compare.filter(e=>n.championById.has(e)),Ze(),te()}function Xe(){let t=Rt(ot.catalog,null);return t&&Array.isArray(t.champions)?t:null}function xe(t){Mt(ot.catalog,t)}function Ze(){Mt(ot.favorites,n.favorites)}function te(){Mt(ot.compare,n.compare)}function Et(t,e){return!!n.favorites[t]?.includes(e)}function ae(t,e){if(!Array.isArray(n.favorites[t]))return!1;let a=n.favorites[t],s=a.indexOf(e),i;return s>=0?(a.splice(s,1),i=!1):(a.unshift(e),i=!0),Ze(),i}function Vt(t){if(!n.championById.has(t))return{added:!1,reason:"missing"};let e=n.compare.indexOf(t);return e>=0?(n.compare.splice(e,1),te(),{added:!1,removed:!0,count:n.compare.length}):n.compare.length>=3?{added:!1,reason:"full",count:n.compare.length}:(n.compare.push(t),te(),{added:!0,count:n.compare.length})}function se(t){n.compare=n.compare.filter(e=>e!==t),te()}function Bs(){let t=[...n.metaByKey.entries()];t.sort((e,a)=>(n.metaAccess.get(a[0])||0)-(n.metaAccess.get(e[0])||0));for(let[e]of t.slice(3))n.metaByKey.delete(e),n.metaAccess.delete(e);return Object.fromEntries(t.slice(0,3))}function Je(){let t=Rt(ot.metaCache,null);if(!t||typeof t!="object")return;let e=Date.now();for(let[a,s]of Object.entries(t))s&&Array.isArray(s.units)&&s.filter?.key===a&&(n.metaByKey.set(a,{...s,stale:!!s.stale,offlineCache:!0}),n.metaAccess.set(a,e-1))}function Ns(t){n.metaAccess.set(t,Date.now())}function At(t){let e=n.metaByKey.get(t)||null;return e&&Ns(t),e}function wt(t,{persist:e=!0}={}){if(!t?.filter?.key)return;let a=t.filter.key;if(n.metaByKey.set(a,t),n.metaAccess.set(a,Date.now()),e){let s=Bs();Mt(ot.metaCache,s)}}function ta(){try{for(let t of Object.keys(localStorage))(t.startsWith("yishi:")||t.startsWith("tft-live"))&&localStorage.removeItem(t)}catch{}n.favorites={units:[],comps:[]},n.compare=[],n.metaByKey.clear(),n.metaAccess.clear(),n.prefs=Se({}),n.filter={days:n.prefs.days,rank:n.prefs.rank},n.ui.heroSort=n.prefs.heroSort}function Tt(){let t=n.snapshot;if(t?.filter&&t.filter.days===n.filter.days&&t.filter.rank===n.filter.rank)return{days:t.filter.daysLabel,rank:t.filter.rankLabel,text:`${t.filter.rankLabel} · ${t.filter.daysLabel}`};let e=n.filters?.days?.find(s=>s.id===n.filter.days),a=n.filters?.ranks?.find(s=>s.id===n.filter.rank);return{days:e?.label||`近 ${n.filter.days} 天`,rank:a?.label||n.filter.rank,text:`${a?.label||n.filter.rank} · ${e?.label||`近 ${n.filter.days} 天`}`}}function ea(){let t={"":"home",home:"home",heroes:"heroes",comps:"comps",items:"items",me:"me",compare:"compare",planner:"planner"},e=n.route.path.split("/").filter(Boolean),a=e[0]||"",s=t[a]||"home",i={},r=s;return a==="hero"&&e[1]?(s="hero",i={id:decodeURIComponent(e[1])},r=`hero:${i.id}`):a==="comp"&&e[1]?(s="comp",i={id:decodeURIComponent(e[1])},r=`comp:${i.id}`):a==="planner"&&e[1]==="comp"&&e[2]?(s="planner",i={compId:decodeURIComponent(e[2])},r=`planner:comp:${i.compId}`):a==="planner"&&e[1]==="code"&&e[2]?(s="planner",i={code:decodeURIComponent(e.slice(2).join("/"))},r=`planner:code:${i.code.slice(0,64)}`):t[a]||(s="home",r="home"),{name:s,params:i,key:r}}var Bt=class extends Error{constructor(e,{status:a=0,retryable:s=!0,detail:i=""}={}){super(e),this.name="ApiError",this.status=a,this.retryable=s,this.detail=i}};async function kt(t,{method:e="GET",timeoutMs:a=3e4,retries:s=0}={}){let i;for(let r=0;r<=s;r+=1){let l=new AbortController,c=setTimeout(()=>l.abort(),a);try{let p=await fetch(t,{method:e,cache:"no-store",signal:l.signal,headers:{Accept:"application/json"}});clearTimeout(c);let d=await p.text(),m=null;try{m=d?JSON.parse(d):null}catch{m=null}if(!p.ok)throw new Bt(m?.error||`请求失败（${p.status}）`,{status:p.status,retryable:p.status>=500||p.status===429,detail:m?.detail||""});return m}catch(p){if(clearTimeout(c),p instanceof Bt){if(i=p,!p.retryable||r===s)throw p}else{let d=p?.name==="AbortError";if(i=new Bt(d?"请求超时，请检查网络后重试":"网络连接异常，请检查网络后重试",{status:0,retryable:!0,detail:String(p?.message||p)}),r===s)throw i}await new Promise(d=>setTimeout(d,500+r*500))}}throw i||new Bt("请求失败")}var ne=t=>{let e=new URLSearchParams;for(let[a,s]of Object.entries(t))s!=null&&e.set(a,String(s));return e.toString()};function aa(){return kt("/api/catalog",{timeoutMs:2e4,retries:1})}function Le(){return kt("/api/status",{timeoutMs:8e3})}function sa(t,e){return kt(`/api/bootstrap?${ne({days:t,rank:e})}`,{timeoutMs:3e4})}function Kt(t,e){return kt(`/api/meta?${ne({days:t,rank:e})}`,{timeoutMs:45e3})}function na(t,e){return kt(`/api/refresh?${ne({days:t,rank:e})}`,{method:"POST",timeoutMs:45e3})}function ia(t,e,a){return kt(`/api/unit-detail?${ne({days:t,rank:e,unit:a})}`,{timeoutMs:3e4,retries:1})}function ra(){return kt("/api/network",{timeoutMs:12e3})}var ie={home:'<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9.3V20h13V9.3"/><path d="M9.8 20v-6.2h4.4V20"/>',heroes:'<path d="M12 3.2 14.8 8l5.5 1.1-3.8 4 .7 5.6L12 16.2l-5.2 2.5.7-5.6-3.8-4L9.2 8 12 3.2Z"/>',comps:'<rect x="3.2" y="3.2" width="7.2" height="7.2" rx="2"/><rect x="13.6" y="3.2" width="7.2" height="7.2" rx="2"/><rect x="3.2" y="13.6" width="7.2" height="7.2" rx="2"/><rect x="13.6" y="13.6" width="7.2" height="7.2" rx="2"/>',items:'<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z"/><path d="m4.4 7.6 7.6 4.3 7.6-4.3"/><path d="M12 11.9v9"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4.2 20.2c.7-4 3.6-6.3 7.8-6.3s7.1 2.3 7.8 6.3"/>',search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.4 4.4"/>',refresh:'<path d="M20 7v5h-5"/><path d="M18.4 16.8A8.2 8.2 0 1 1 19.7 9"/>',rotate:'<path d="M20 11a8 8 0 0 0-14.4-4.8L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.4 4.8L20 16"/><path d="M20 20v-4h-4"/>',chevronDown:'<path d="m6 9 6 6 6-6"/>',chevronRight:'<path d="m9 6 6 6-6 6"/>',chevronLeft:'<path d="m15 6-6 6 6 6"/>',arrowRight:'<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',arrowUpRight:'<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',close:'<path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',check:'<path d="m4.5 12.5 5 5L19.5 7"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 10.8v5.4"/><path d="M12 7.3h.01"/>',sliders:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',flame:'<path d="M13.2 2.8c.7 3.4-1.2 4.6-2.3 6.6-1.1 2-.5 3.9.6 4.8-.1-2 1-3.1 1.9-3.9 2.5 2.2 4 4.7 3.2 7.3-.8 2.8-3.1 4.3-5.7 4.3-3.4 0-5.9-2.4-5.9-5.8 0-2.7 1.7-4.9 3.3-6.8 1.6-2 3.6-3.7 4.9-6.5Z"/>',crown:'<path d="M3.5 7.5 7 11l5-6.5L17 11l3.5-3.5-1.5 11h-14L3.5 7.5Z"/><path d="M6 20h12"/>',shield:'<path d="M12 2.8 20 6v6c0 4.6-3.1 7.8-8 9.4C7.1 19.8 4 16.6 4 12V6l8-3.2Z"/><path d="m8.5 12 2.4 2.4 4.7-4.9"/>',share:'<circle cx="18" cy="5" r="2.3"/><circle cx="6" cy="12" r="2.3"/><circle cx="18" cy="19" r="2.3"/><path d="m8 10.9 7.8-4.5M8 13.1l7.8 4.5"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2 7.5 14 3 9.6l6.2-.9L12 3Z"/>',compare:'<path d="M8 4 4 8l4 4"/><path d="M4 8h13"/><path d="m16 12 4 4-4 4"/><path d="M20 16H7"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11"/><path d="M12 13v4M8.5 20h7M10 17h4"/>',bolt:'<path d="M13 2.5 4.8 13h6.4l-1.2 8.5L18.8 11h-6.3l.5-8.5Z"/>',target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',trash:'<path d="M4 7h16M9 7V4.5h6V7M6.3 7l.8 12.5h9.8L17.7 7M10 11v5M14 11v5"/>',download:'<path d="M12 3v12"/><path d="m7 10.5 5 5 5-5"/><path d="M4.5 20h15"/>',qr:'<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18 14h2.5M14 18v2.5h2.5M18 18h2.5v2.5H18z"/>',wifiOff:'<path d="m3 3 18 18"/><path d="M8.5 14.6a5 5 0 0 1 7 0M5 11.2a10 10 0 0 1 3.5-2.2M19 11.2a10 10 0 0 0-8.4-2.6M2.5 7.7A14.3 14.3 0 0 1 6 5.5M21.5 7.7a14.3 14.3 0 0 0-11-3.3"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/>',layers:'<path d="m12 3 9 4.7-9 4.7-9-4.7L12 3Z"/><path d="m3 12 9 4.7 9-4.7M3 16.5l9 4.7 9-4.7"/>',sparkles:'<path d="m12 3 1.7 5.2L19 10l-5.3 1.8L12 17l-1.7-5.2L5 10l5.3-1.8L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',filter:'<path d="M3.5 5h17l-6.4 7.6v5.1l-4.2 2v-7.1L3.5 5Z"/>',sort:'<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',users:'<circle cx="9" cy="8" r="3.2"/><path d="M2.8 19.5c.5-3.5 2.7-5.5 6.2-5.5s5.7 2 6.2 5.5"/><path d="M16 5.4a3 3 0 0 1 0 5.7M17 14c2.4.4 3.8 2.1 4.2 4.8"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',external:'<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13.5V20H4V6h6.5"/>',eye:'<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',trendUp:'<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',trendDown:'<path d="m3 7 6 6 4-4 8 9"/><path d="M15 18h6v-6"/>',book:'<path d="M4 5.5c2.8-.9 5.6-.6 8 1 2.4-1.6 5.2-1.9 8-1V19c-2.8-.9-5.6-.6-8 1-2.4-1.6-5.2-1.9-8-1V5.5Z"/><path d="M12 6.5V20"/>'};function u(t,e=22,a=""){let s=ie[t]||ie.info;return`<svg class="ico ${a}" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`}function et(t,e=22,a=""){return`<svg class="ico ${a}" width="${e}" height="${e}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ie[t]||ie.star}</svg>`}function Nt(t=34){return`<svg class="brand-mark-svg" width="${t}" height="${t}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="46" height="46" rx="14" fill="#0D1627"/>
    <rect x="1" y="1" width="46" height="46" rx="14" stroke="rgba(255,255,255,.14)"/>
    <rect x="10.5" y="28" width="5.2" height="10" rx="2.6" fill="#A4EC3F" opacity=".55"/>
    <rect x="19.5" y="22" width="5.2" height="16" rx="2.6" fill="#B9F248" opacity=".8"/>
    <rect x="28.5" y="15" width="5.2" height="23" rx="2.6" fill="#D5FF52"/>
    <path d="M9.5 26.5 16 21l5.4 3.2L36 11" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M29.5 11H36v6.5" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`}var re=null,Ps=0,oa=null;function la(t){return[...t.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(e=>e.offsetParent!==null||e===document.activeElement)}function ca(t){document.documentElement.classList.toggle("sheet-open",t),document.body.classList.toggle("sheet-open",t)}function K(){if(!re)return;let{backdrop:t,cleanup:e}=re;e?.(),t.remove(),re=null,ca(!1)}function T({title:t,subtitle:e="",html:a,onMount:s,dismissible:i=!0,className:r=""}){K();let l=document.getElementById("sheet-root")||document.body,c=`sheet-title-${++Ps}`,p=document.createElement("div");p.className="sheet-backdrop",p.innerHTML=`
    <section class="sheet ${o(r)}" role="dialog" aria-modal="true" aria-labelledby="${c}" tabindex="-1">
      <div class="sheet-grab" aria-hidden="true"></div>
      <header class="sheet-head">
        <div class="sheet-head-text">
          <h2 id="${c}">${o(t)}</h2>
          ${e?`<p>${o(e)}</p>`:""}
        </div>
        <button class="icon-btn sheet-close" type="button" aria-label="关闭" data-sheet-close>${u("close",20)}</button>
      </header>
      <div class="sheet-body">${a}</div>
    </section>`;let d=p.querySelector(".sheet"),m=document.activeElement,h=!1,f=$=>{if($.key==="Escape"&&i){$.preventDefault(),K();return}if($.key!=="Tab")return;let k=la(d);if(!k.length){$.preventDefault(),d.focus();return}let b=k[0],y=k[k.length-1];$.shiftKey&&(document.activeElement===b||document.activeElement===d)?($.preventDefault(),y.focus()):!$.shiftKey&&document.activeElement===y&&($.preventDefault(),b.focus())},g=$=>{i&&($.target===p||$.target.closest?.("[data-sheet-close]"))&&($.preventDefault(),K())};return p.addEventListener("click",g),document.addEventListener("keydown",f),re={backdrop:p,cleanup:()=>{if(!h&&(h=!0,document.removeEventListener("keydown",f),m&&typeof m.focus=="function"))try{m.focus({preventScroll:!0})}catch{}}},l.appendChild(p),ca(!0),s?.({sheet:d,close:K,body:d.querySelector(".sheet-body")}),requestAnimationFrame(()=>{if(!d.isConnected)return;let $=d.querySelector("[data-autofocus]")||la(d)[0]||d;try{$.focus({preventScroll:!0})}catch{}}),K}function w(t,{tone:e="default",duration:a=2600,iconName:s=null}={}){let i=document.getElementById("toast-root")||document.body;clearTimeout(oa),i.querySelectorAll(".toast").forEach(c=>c.remove());let r=document.createElement("div");r.className=`toast toast-${e}`,r.setAttribute("role","status");let l=s||(e==="error"||e==="warn"?"info":"check");r.innerHTML=`<span class="toast-ico">${u(l,17)}</span><span>${o(t)}</span>`,i.appendChild(r),requestAnimationFrame(()=>r.classList.add("show")),oa=setTimeout(()=>{r.classList.remove("show"),setTimeout(()=>r.remove(),240)},a)}function St({title:t,message:e,confirmLabel:a="确认",cancelLabel:s="取消",danger:i=!1}){return new Promise(r=>{let l=!1,c=d=>{l||(l=!0,K(),r(d))};T({title:t,html:`
        <p class="confirm-text">${o(e)}</p>
        <div class="confirm-actions">
          <button type="button" class="btn btn-ghost" data-confirm-cancel>${o(s)}</button>
          <button type="button" class="btn ${i?"btn-danger":"btn-primary"}" data-confirm-ok>${o(a)}</button>
        </div>`,onMount({body:d}){d.querySelector("[data-confirm-cancel]")?.addEventListener("click",()=>c(!1)),d.querySelector("[data-confirm-ok]")?.addEventListener("click",()=>c(!0)),d.querySelector("[data-confirm-ok]")?.setAttribute("data-autofocus","")}});let p=new MutationObserver(()=>{!document.querySelector("#sheet-root .sheet")&&!l&&(l=!0,p.disconnect(),r(!1))});p.observe(document.getElementById("sheet-root")||document.body,{childList:!0})})}async function Pt(t){try{if(navigator.clipboard?.writeText)return await navigator.clipboard.writeText(t),!0}catch{}try{let e=document.createElement("textarea");e.value=t,e.setAttribute("readonly",""),e.style.position="fixed",e.style.left="-9999px",document.body.appendChild(e),e.select();let a=document.execCommand("copy");return e.remove(),a}catch{return!1}}function ht(t=n.snapshot){let e=t?.updatedAt?H(t.updatedAt):"—",a=!n.online,s=!!t?.stale,i=a?"离线快照":s?t?.refreshing?"同步中":"缓存数据":"实时",r=a?"当前处于离线状态，展示最近一次缓存":s?"实时源暂时不可用，展示最近一次快照":`数据更新于 ${e}`;return`<span class="live-indicator ${a?"is-offline":s?"is-stale":"is-live"}" data-live-state title="${o(r)}"><i class="live-dot" aria-hidden="true"></i><span data-live-text>${i}</span></span>`}function X({refresh:t=!0,search:e=!0}={}){return`
  <header class="topbar">
    <a class="brand" href="#/home" aria-label="弈势 · 首页">
      ${Nt(36)}
      <span class="brand-type"><b>弈势</b><small>TFT LIVE</small></span>
    </a>
    <div class="top-actions">
      ${e?`<button class="icon-btn" type="button" data-action="open-search" aria-label="搜索英雄、阵容与装备">${u("search",20)}</button>`:""}
      ${t?`<button class="icon-btn refresh-btn" type="button" data-action="refresh" aria-label="立即刷新实时数据">${u("refresh",20)}</button>`:""}
    </div>
  </header>`}function vt({eyebrow:t,title:e,lead:a,actions:s=""}){return`
  <div class="page-heading">
    <div class="page-heading-copy">
      <div class="eyebrow">${o(t)}</div>
      <h1>${o(e)}</h1>
      ${a?`<p>${o(a)}</p>`:""}
    </div>
    ${s?`<div class="page-heading-actions">${s}</div>`:""}
  </div>`}function lt(){let t=Tt(),e=n.snapshot,a=e?.updatedAt?H(e.updatedAt):"—";return`
  <div class="context-row">
    <button class="filter-trigger" type="button" data-action="open-filter" aria-label="切换段位与时间范围，当前 ${o(t.text)}">
      ${u("sliders",16)}
      <span>${o(t.rank)} · ${o(t.days)}</span>
      ${u("chevronDown",14,"muted-ico")}
    </button>
    <button class="update-pill" type="button" data-action="open-info" aria-label="查看数据更新时间和口径">
      ${ht(e)}
      <span class="update-time">${o(a)} 更新</span>
      ${u("info",14)}
    </button>
  </div>`}function _(t=n.snapshot){return t?n.online?t.stale?`<div class="notice notice-loading">${u("clock",16)}<div><b>${t.refreshing?"正在同步最新数据":"实时数据暂时不可用"}</b><span>${t.refreshing?"先为你展示最近一次快照，稍后会自动更新。":`当前展示 ${o(H(t.updatedAt))} 的快照，可稍后下拉刷新。`}</span></div></div>`:"":`<div class="notice notice-warn">${u("wifiOff",16)}<div><b>当前处于离线状态</b><span>展示的是最近一次缓存的快照（${o(H(t.updatedAt))} 更新）。恢复网络后会自动尝试同步。</span></div></div>`:""}function I(t,e="md"){let a=String(t||"C").toUpperCase();return`<span class="tier-badge tier-${a.toLowerCase()} ${e==="sm"?"tier-sm":e==="lg"?"tier-lg":""}" aria-label="综合评级 ${a} 级">${a}</span>`}function Fs(t,{avgPlaceDelta:e=null,compact:a=!1}={}){if(e!=null&&Math.abs(e)>=.01){let i=e<0;return`<span class="trend-chip ${i?"up":"down"}" title="近 1 日平均名次较近 3 日 ${rt(e,2)}（越低越好）">${u(i?"trendUp":"trendDown",12)} ${a?"":"均名 "}${rt(e,2)}</span>`}if(!Number.isFinite(Number(t))||Math.abs(t)<.001)return"";let s=t>0;return`<span class="trend-chip ${s?"up":"down"}" title="近 1 日登顶率较近 3 日 ${Y(t,1)}">${u(s?"trendUp":"trendDown",12)} ${Y(t,1)}</span>`}function qs(t){return`<span class="cost-badge cost-${Number(t)||1}" aria-label="${Number(t)||1} 费">${Number(t)||1}</span>`}function xt(t,{showCount:e=!0,size:a="sm"}={}){let s=n.traitById.get(t.id),i=e&&t.units?`<b>${Number(t.units)}</b>`:"";return`<span class="trait-pill trait-${a}">${s?`<img src="${o(s.icon)}" width="18" height="18" alt="" loading="lazy" decoding="async">`:""}<span>${o(t.name||s?.name||t.id)}</span>${i}</span>`}function Ce(t,{max:e=6,size:a="sm",label:s=!0}={}){let i=(t||[]).filter(c=>n.championById.has(c)),r=i.slice(0,e),l=i.length-r.length;return`<span class="unit-stack unit-stack-${a}">${r.map(c=>{let p=n.championById.get(c);return`<span class="stack-avatar cost-ring-${p.cost}" title="${o(p.name)}"><img src="${o(p.asset)}" width="36" height="36" alt="${s?o(p.name):""}" loading="lazy" decoding="async"></span>`}).join("")}${l>0?`<span class="stack-more">+${l}</span>`:""}</span>`}function pa(t,e,{className:a="",size:s=18,stop:i=!0}={}){let r=Et(t,e),l=r?"取消收藏":"收藏";return`<button class="icon-btn fav-btn ${a} ${r?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="${o(t)}" data-fav-id="${o(e)}" aria-label="${l}" aria-pressed="${r}">${r?et("star",s):u("star",s)}</button>`}function ua(t,{rank:e=t.rank}={}){let a=n.championById.get(t.id);if(!a)return"";let s=a.traits.slice(0,2).map(i=>o(i)).join('<span class="dot-sep">·</span>');return`
  <article class="hero-row tier-row-${String(t.tier||"c").toLowerCase()}" data-unit-id="${o(t.id)}">
    <a class="hero-row-link" href="#/hero/${encodeURIComponent(t.id)}" aria-label="${o(a.name)}，${o(a.roleLabel)}，${(t.winRate*100).toFixed(1)}% 登顶率，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="row-avatar cost-ring-${a.cost}">
        <img src="${o(a.asset)}" width="58" height="58" alt="${o(a.name)}" loading="lazy" decoding="async">
        ${qs(a.cost)}
      </span>
      <span class="hero-row-body">
        <span class="hero-row-title">
          <span class="hero-name">${o(a.name)}</span>
          ${I(t.tier,"sm")}
          ${Fs(t.momentum?.winRateDelta)}
          <span class="row-spark">${u("chevronRight",16,"muted-ico")}</span>
        </span>
        <span class="hero-traits">${s}</span>
        <span class="hero-metrics">
          <span class="metric metric-primary"><span class="metric-label">登顶</span><b class="num">${v(t.winRate,1)}</b></span>
          <span class="metric"><span class="metric-label">前四</span><b class="num">${v(t.top4Rate,1)}</b></span>
          <span class="metric"><span class="metric-label">登场</span><b class="num">${v(t.pickRate,1)}</b></span>
          <span class="metric"><span class="metric-label">均名</span><b class="num">${L(t.avgPlace,2)}</b></span>
        </span>
      </span>
    </a>
    ${pa("units",t.id,{className:"row-fav"})}
  </article>`}function ma(t,{rank:e=t.rank}={}){let a=n.championById.get(t.id);return a?`
  <a class="star-card tier-card-${String(t.tier||"c").toLowerCase()}" href="#/hero/${encodeURIComponent(t.id)}" style="--card-art:url('${o(a.splash)}')">
    <span class="star-card-shade"></span>
    <span class="star-top"><span class="star-rank num">${String(e).padStart(2,"0")}</span>${I(t.tier,"sm")}</span>
    <span class="star-bottom">
      <span class="star-name">${o(a.name)}</span>
      <span class="star-traits">${a.traits.slice(0,2).map(o).join(" · ")}</span>
      <span class="star-stats"><b class="num">${v(t.winRate,1)}</b><span>登顶率</span><i></i><span>前四 <b class="num">${v(t.top4Rate,1)}</b></span></span>
    </span>
  </a>`:""}function oe(t,{rank:e=t.rank,compact:a=!1}={}){let s=(t.traits||[]).slice(0,3).map(i=>xt(i)).join("");return`
  <article class="comp-card ${a?"comp-compact":""}" data-comp-id="${o(t.id)}">
    <a class="comp-card-link" href="#/comp/${encodeURIComponent(t.id)}" aria-label="${o(t.title)}，${(t.top4Rate*100).toFixed(1)}% 前四率，查看阵容详情">
      <div class="comp-card-head">
        <span class="row-rank num">${String(e).padStart(2,"0")}</span>
        <span class="comp-card-title-wrap">
          <span class="comp-card-title"><span>${o(t.title)}</span>${I(t.tier,"sm")}</span>
          <span class="comp-card-sub">${o(t.featured?.length?`核心 ${t.featured.join(" · ")}`:`${t.units.length} 人阵容`)}</span>
        </span>
      </div>
      <div class="comp-card-units">${Ce(t.units,{max:6,size:"sm"})}</div>
      <div class="comp-card-metrics">
        <div><span>前四率</span><b class="num">${v(t.top4Rate,1)}</b></div>
        <div><span>登顶率</span><b class="num">${v(t.winRate,1)}</b></div>
        <div><span>登场率</span><b class="num">${v(t.pickRate,2)}</b></div>
        <div><span>平均名次</span><b class="num">${L(t.avgPlace,2)}</b></div>
      </div>
      <div class="comp-card-foot">
        <span class="comp-traits">${s}</span>
        <span class="level-tag">${u("target",12)} ${o(t.leveling)}</span>
      </div>
    </a>
    ${pa("comps",t.id,{className:"comp-fav"})}
  </article>`}function P(t,{size:e=28,className:a=""}={}){let s=n.itemById.get(t);return s?`<img class="item-icon ${o(a)}" src="${o(s.icon)}" width="${e}" height="${e}" alt="${o(s.name)}" loading="lazy" decoding="async">`:""}function Gt(t,{link:e="",linkText:a="查看全部",sub:s=""}={}){return`
  <div class="section-head">
    <div><h2>${o(t)}</h2>${s?`<p>${o(s)}</p>`:""}</div>
    ${e?`<a class="section-link" href="${e}">${o(a)}${u("arrowRight",14)}</a>`:""}
  </div>`}function O({iconName:t="search",title:e,text:a="",actionHtml:s=""}){return`<div class="empty-state">${u(t,30)}<h3>${o(e)}</h3>${a?`<p>${o(a)}</p>`:""}${s}</div>`}function ha(t=5,e="hero"){return`<div class="skeleton-list" aria-hidden="true">${Array.from({length:t}).map(()=>`
    <div class="skeleton-row skeleton-${e}">
      <span class="sk sk-rank"></span><span class="sk sk-avatar"></span>
      <span class="sk-lines"><span class="sk sk-line w60"></span><span class="sk sk-line w40"></span><span class="sk sk-line w80"></span></span>
    </div>`).join("")}</div>`}function $t(t=n.snapshot){return`
  <footer class="source-foot">
    <span class="source-mark">${u("layers",14)}</span>
    <p>数据来自 MetaTFT 公开聚合结果${t?.patch?.label?` · 版本 ${o(t.patch.label)}`:""} · 每 5 分钟更新<br>非 Riot 官方产品，统计仅供参考。云顶之弈是 Riot Games 的商标。</p>
  </footer>`}function fa(t){let e=(t||[]).filter(x=>Number.isFinite(x.t)&&Number.isFinite(x.avgPlace));if(e.length<2)return"";let a=340,s=112,i=12,r=14,l=e.map(x=>x.avgPlace),c=Math.min(...l),p=Math.max(...l),d=Math.max(.12,p-c);c-=d*.18,p+=d*.18;let m=(a-i*2)/(e.length-1),h=e.map((x,M)=>[i+M*m,r+(x.avgPlace-c)/(p-c)*(s-r*2)]),f=h.map((x,M)=>`${M?"L":"M"}${x[0].toFixed(1)} ${x[1].toFixed(1)}`).join(" "),g=`${f} L${h[h.length-1][0].toFixed(1)} ${s-6} L${h[0][0].toFixed(1)} ${s-6} Z`,$=`trend-${String(Math.round(e[0].t/1e3))}-${e.length}`,k=e[0].avgPlace,b=e[e.length-1].avgPlace,y=b<=k;return`
  <div class="trend-chart-wrap">
    <svg class="trend-chart" viewBox="0 0 ${a} ${s}" role="img" aria-label="近 ${e.length} 个统计日平均名次走势，从 ${k.toFixed(2)} 到 ${b.toFixed(2)}，${y?"走强":"走弱"}">
      <defs><linearGradient id="${$}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5FF52" stop-opacity=".24"/><stop offset="1" stop-color="#D5FF52" stop-opacity="0"/></linearGradient></defs>
      <line x1="${i}" y1="${s-6}" x2="${a-i}" y2="${s-6}" stroke="rgba(255,255,255,.08)" stroke-dasharray="2 4"/>
      <path d="${g}" fill="url(#${$})"/>
      <path d="${f}" fill="none" stroke="${y?"#D5FF52":"#FF8C9E"}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${h.map((x,M)=>`<circle cx="${x[0].toFixed(1)}" cy="${x[1].toFixed(1)}" r="${M===h.length-1?3.6:2.4}" fill="${M===h.length-1?"#D5FF52":"#0D1420"}" stroke="${y?"#D5FF52":"#FF8C9E"}" stroke-width="1.6"/>`).join("")}
    </svg>
    <div class="trend-axis"><span>${o(da(e[0].t))} · ${k.toFixed(2)}</span><span>${o(da(e[e.length-1].t))} · ${b.toFixed(2)}</span></div>
  </div>`}function da(t){try{let e=new Date(t);return`${e.getMonth()+1}/${e.getDate()}`}catch{return""}}function ba(t=n.snapshot){return t?`<span class="meta-chip">${u("clock",12)} ${o(V(t.sample))} 场样本</span><span class="meta-chip">${u("layers",12)} ${o(t.patch?.label||"当前版本")}</span>`:""}function va(t=0){return[0,1,2,3,4,5].map(a=>`<button type="button" class="cost-chip ${Number(t)===a?"is-active":""} ${a?`cost-chip-${a}`:""}" data-cost="${a}" aria-pressed="${Number(t)===a}">${a===0?"全部":`${Ye[a]}`}</button>`).join("")}function _s(t){let e=[...t.units].sort((h,f)=>f.winRate-h.winRate||f.score-h.score)[0],a=[...t.units].sort((h,f)=>f.pickRate-h.pickRate||f.score-h.score)[0],s=[...t.comps].sort((h,f)=>f.pickRate-h.pickRate||f.score-h.score)[0],i=a?n.championById.get(a.id):null,r=t.items.find(h=>h.category==="completed")||t.items[0],l=e?n.championById.get(e.id):null,c=t.comps[0],p=r?n.itemById.get(r.id):null,d=s.featured?.[0]||s.title.split("·").pop().trim()||s.title,m=s.traits?.[0]?.name||s.leveling;return`
  <div class="quick-grid">
    <a class="quick-tile quick-tile-hero" href="#/hero/${encodeURIComponent(e.id)}" aria-label="登顶王 ${o(l?.name||"")}，${v(e.winRate,1)} 登顶率">
      <div class="quick-top"><span class="quick-ico">${u("crown",14)}</span><span>登顶王</span>${I(e.tier,"sm")}</div>
      <div class="quick-main"><img src="${o(l.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"><span><b>${o(l.name)}</b><small>${o(l.traits[0]||"")}</small></span></div>
      <div class="quick-value"><b class="num">${v(e.winRate,1)}</b><small>登顶率</small></div>
    </a>
    <a class="quick-tile quick-tile-comp" href="#/comp/${encodeURIComponent(s.id)}" aria-label="最热阵容 ${o(s.title)}，登场率 ${v(s.pickRate,2)}">
      <div class="quick-top"><span class="quick-ico">${u("flame",14)}</span><span>最热阵容</span></div>
      <div class="quick-main"><img src="${o(n.championById.get(s.units[0])?.asset||"")}" width="42" height="42" alt="" loading="lazy" decoding="async"><span><b>${o(d)}</b><small>${o(m)}</small></span></div>
      <div class="quick-value"><b class="num">${v(s.pickRate,2)}</b><small>登场率</small></div>
    </a>
    <a class="quick-tile quick-tile-item" href="#/items" aria-label="最强成装 ${o(p?.name||"")}，前四率 ${v(r.top4Rate,1)}">
      <div class="quick-top"><span class="quick-ico">${u("shield",14)}</span><span>最强成装</span>${I(r.tier,"sm")}</div>
      <div class="quick-main">${P(r.id,{size:42})}<span><b>${o(p?.name||"")}</b><small>登场 ${v(r.pickRate,1)}</small></span></div>
      <div class="quick-value"><b class="num">${v(r.top4Rate,1)}</b><small>前四率</small></div>
    </a>
  </div>`}function Hs(t){let e=[...t.units].sort((i,r)=>{let l=i.momentum?.winRateDelta||0;return(r.momentum?.winRateDelta||0)-l||r.score-i.score}),a=e.filter(i=>(i.momentum?.winRateDelta||0)>2e-4).slice(0,3),s=a.length?a:e.slice(0,3);return s.length?`
  <div class="riser-list">
    ${s.map((i,r)=>{let l=n.championById.get(i.id),c=i.windows?.[1]?.winRate,p=i.windows?.[3]?.winRate,d=i.momentum?.winRateDelta||0;return`
        <a class="riser-row" href="#/hero/${encodeURIComponent(i.id)}" aria-label="${o(l.name)}，近一日登顶率 ${v(c)}，较前三日 ${Y(d,2)}">
          <span class="row-rank num">${String(r+1).padStart(2,"0")}</span>
          <span class="riser-avatar cost-ring-${l.cost}"><img src="${o(l.asset)}" width="44" height="44" alt="" loading="lazy" decoding="async"></span>
          <span class="riser-info"><b>${o(l.name)}</b><small>${l.traits.slice(0,2).map(o).join(" · ")}</small></span>
          <span class="riser-values"><span><b class="num">${v(c,1)}</b><small>近 1 日</small></span><span class="riser-vs"><b class="num">${v(p,1)}</b><small>近 3 日</small></span></span>
          ${d>=0?`<span class="trend-chip up">${u("trendUp",12)} ${Y(d,2)}</span>`:`<span class="trend-chip down">${u("trendDown",12)} ${Y(d,2)}</span>`}
        </a>`}).join("")}
  </div>`:""}function $a(){let t=n.snapshot,e=[...t.units].sort((l,c)=>c.score-l.score)[0]||t.units[0],a=n.championById.get(e.id),s=[...t.comps].slice(0,3),i=[...t.units].slice(0,5),r=H(t.updatedAt);return`
  ${X()}
  <div class="view view-enter home-view">
    <section class="hero-panel" style="--hero-art:url('${o(a.splash)}')" aria-labelledby="home-hero-title">
      <div class="hero-panel-art" aria-hidden="true"></div>
      <div class="hero-panel-glow" aria-hidden="true"></div>
      <div class="hero-panel-top">
        <span class="hero-live">${ht(t)}<span>LIVE</span></span>
        <span class="hero-edition">SET ${o(n.catalog.setNumber)} <i></i> ${o(t.patch.label)}</span>
      </div>
      <div class="hero-copy">
        <div class="hero-kicker">云顶之弈 · 实时数据</div>
        <h1 id="home-hero-title">把版本，<br><span>握在手里。</span></h1>
        <p>${t.units.length} 位英雄、${t.comps.length} 套阵容与实时装备数据。<br>今天该玩谁，一屏就有答案。</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="#/heroes">查看英雄榜 ${u("arrowRight",16)}</a>
          <a class="btn btn-glass" href="#/comps">上分阵容</a>
        </div>
      </div>
      <div class="hero-panel-foot">
        <span class="hero-foot-item">${u("clock",13)} ${o(r)} 更新</span>
        <span class="hero-foot-dot"></span>
        <span class="hero-foot-item">${V(t.sample)} 场对局样本</span>
      </div>
      <div class="hero-watermark num" aria-hidden="true">${o(t.patch.label)}</div>
    </section>

    ${_(t)}
    ${lt()}

    <div class="home-meta-row">${ba(t)}<span class="home-meta-note">显示范围与下方所有榜单联动</span></div>

    <section class="home-section" aria-labelledby="quick-title">
      ${Gt("版本风向",{sub:"当前范围下最值得先看的三个答案"})}
      <h2 id="quick-title" class="sr-only">版本风向</h2>
      ${_s(t)}
    </section>

    <section class="home-section" aria-labelledby="star-title">
      ${Gt("版本之子",{link:"#/heroes",linkText:"全部英雄",sub:"综合评级前五 · 登顶率 / 前四率 / 登场率综合计算"})}
      <h2 id="star-title" class="sr-only">版本之子</h2>
      <div class="star-scroller" role="list">${i.map((l,c)=>`<div role="listitem">${ma(l,{rank:c+1})}</div>`).join("")}</div>
    </section>

    <section class="home-section" aria-labelledby="comps-title">
      ${Gt("上分阵容",{link:"#/comps",linkText:"全部阵容",sub:"按综合强度排序 · 点击查看成员、装备与运营节奏"})}
      <h2 id="comps-title" class="sr-only">上分阵容</h2>
      <div class="comp-list">${s.map(l=>oe(l)).join("")}</div>
    </section>

    <section class="home-section" aria-labelledby="risers-title">
      ${Gt("正在升温",{link:"#/heroes",linkText:"完整榜单",sub:"近 1 日登顶率 − 近 3 日登顶率 · 捕捉短期动量"})}
      <h2 id="risers-title" class="sr-only">正在升温</h2>
      ${Hs(t)}
    </section>

    <a class="install-inline" href="#/me" aria-label="前往我的页面安装应用到手机">
      <span class="install-inline-ico">${u("download",20)}</span>
      <span><b>把弈势装进手机</b><small>添加到主屏幕 · 全屏启动 · 离线也能查看最近快照</small></span>
      ${u("chevronRight",18)}
    </a>
    ${$t(t)}
  </div>`}function ga(){}var Os=[["score","综合评级"],["win","登顶率最高"],["top4","前四率最高"],["pick","登场率最高"],["avg","平均名次最好"],["rising","短期升温最快"]];function js(t=n.snapshot,e=n.ui,a=n.championById){let i=String(e.heroQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),r=Number(e.heroCost)||0,l=(t?.units||[]).filter(d=>{let m=a.get(d.id);if(!m||r&&m.cost!==r)return!1;if(!i.length)return!0;let h=`${m.name} ${m.traits.join(" ")} ${m.roleLabel} ${m.id} ${m.cost}费`.toLowerCase();return i.every(f=>h.includes(f))});l=[...l];let c=e.heroSort||"score",p=(d,m)=>String(d.id).localeCompare(String(m.id));switch(c){case"win":l.sort((d,m)=>m.winRate-d.winRate||m.score-d.score||p(d,m));break;case"top4":l.sort((d,m)=>m.top4Rate-d.top4Rate||m.score-d.score||p(d,m));break;case"pick":l.sort((d,m)=>m.pickRate-d.pickRate||m.score-d.score||p(d,m));break;case"avg":l.sort((d,m)=>d.avgPlace-m.avgPlace||m.score-d.score||p(d,m));break;case"rising":l.sort((d,m)=>(m.momentum?.winRateDelta||0)-(d.momentum?.winRateDelta||0)||m.score-d.score||p(d,m));break;default:l.sort((d,m)=>m.score-d.score||p(d,m));break}return l}function Us(t,e){if(!t.length)return`${u("info",15)}<span>换个关键词，或者放宽筛选试试。</span>`;let a=[...t].sort((l,c)=>c.winRate-l.winRate||c.score-l.score)[0],s=n.championById.get(a.id),i=t.filter(l=>l.tier==="S").length,r=Number(e.heroCost)?`${e.heroCost} 费中`:"当前范围";return`${u("bolt",15)}<span>${o(r)}登顶率最高：<b>${o(s?.name||"")}</b> <em class="num">${v(a.winRate,1)}</em><span class="insight-sub">前四 ${v(a.top4Rate,1)} · 共 ${t.length} 位${i?` · ${i} 位 S 级`:""}</span></span>`}function zs(t,e){if(!t.length)return O({iconName:"search",title:"没有找到符合条件的英雄",text:"试试更短的关键词，或清空费用与搜索条件。",actionHtml:'<button class="btn btn-soft" type="button" data-hero-reset>重置筛选</button>'});let a=t.slice(0,e),s=t.length-a.length;return`
    <div class="hero-list">${a.map((i,r)=>ua(i,{rank:r+1})).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 位</span>
      ${s>0?`<button class="btn btn-soft load-more-btn" type="button" data-hero-more>显示更多英雄 ${u("chevronDown",16)}</button>`:`<span class="list-complete">${u("check",14)} 已到底部</span>`}
    </div>`}function ya(){let t=n.snapshot,e=n.ui;return`
  ${X()}
  <div class="view view-enter heroes-view">
    ${vt({eyebrow:`CHAMPIONS · SET ${n.catalog.setNumber} · ${t.patch.label}`,title:"英雄强度榜",lead:"谁在赢，数据说话。登顶率、前四率与登场率实时更新。"})}
    ${lt()}
    ${_(t)}
    <div class="search-row">
      <label class="search-box" for="hero-search">
        ${u("search",18)}
        <input id="hero-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄或羁绊" value="${o(e.heroQuery)}" aria-label="搜索英雄或羁绊">
        <button class="search-clear" type="button" data-search-clear aria-label="清空搜索" ${e.heroQuery?"":"hidden"}>${u("close",15)}</button>
      </label>
      <label class="select-wrap" for="hero-sort">
        <span class="sr-only">排序方式</span>
        <select id="hero-sort" class="sort-select" aria-label="排序方式">
          ${Os.map(([a,s])=>`<option value="${a}" ${e.heroSort===a?"selected":""}>${s}</option>`).join("")}
        </select>
        ${u("chevronDown",14)}
      </label>
    </div>
    <div class="cost-row" role="group" aria-label="按费用筛选">${va(e.heroCost)}</div>
    <div class="insight-strip" id="hero-insight"></div>
    <div class="list-summary"><span id="hero-list-count"></span><span class="list-summary-note">评级为相对分位 · 非绝对胜率</span></div>
    <div id="hero-list" aria-live="polite"></div>
    ${$t(t)}
  </div>`}function wa(t){let e=n.snapshot,a=n.ui,s=t.querySelector("#hero-search"),i=t.querySelector("[data-search-clear]"),r=t.querySelector("#hero-sort"),l=t.querySelector("#hero-list"),c=t.querySelector("#hero-list-count"),p=t.querySelector("#hero-insight"),d=t.querySelector(".cost-row"),m=()=>{let h=js(e,n.ui,n.championById);l.innerHTML=zs(h,n.ui.heroLimit),c.textContent=`${h.length} 位英雄`,p.innerHTML=Us(h,n.ui),i.hidden=!n.ui.heroQuery};s?.addEventListener("input",()=>{n.ui.heroQuery=s.value,n.ui.heroLimit=15,m()}),s?.addEventListener("search",()=>{n.ui.heroQuery=s.value,n.ui.heroLimit=15,m()}),i?.addEventListener("click",()=>{n.ui.heroQuery="",n.ui.heroLimit=15,s&&(s.value="",s.focus({preventScroll:!0})),m()}),r?.addEventListener("change",()=>{n.ui.heroSort=r.value,n.ui.heroLimit=15,mt({heroSort:r.value}),n.prefs.haptics&&A(6),m()}),d?.addEventListener("click",h=>{let f=h.target.closest("[data-cost]");f&&(n.ui.heroCost=Number(f.dataset.cost)||0,n.ui.heroLimit=15,d.querySelectorAll("[data-cost]").forEach(g=>{let $=Number(g.dataset.cost)===n.ui.heroCost;g.classList.toggle("is-active",$),g.setAttribute("aria-pressed",String($))}),n.prefs.haptics&&A(6),m())}),l?.addEventListener("click",h=>{h.target.closest("[data-hero-more]")?(n.ui.heroLimit+=15,m()):h.target.closest("[data-hero-reset]")&&(n.ui.heroQuery="",n.ui.heroCost=0,n.ui.heroLimit=15,s&&(s.value=""),d?.querySelectorAll("[data-cost]").forEach(f=>{let g=Number(f.dataset.cost)===0;f.classList.toggle("is-active",g),f.setAttribute("aria-pressed",String(g))}),m())}),m()}function Ks(t){return(t.traits||[]).map(e=>{let a=n.traitByName.get(e);return a?{id:a.id,name:a.name}:null}).filter(Boolean)}function Gs(t){return[{label:"登顶率",value:v(t.winRate,1),hint:"第 1 名占比",color:"lime",width:D(t.winRate*100*2.2,4,100),aria:`登顶率 ${v(t.winRate,1)}`,featured:!0},{label:"前四率",value:v(t.top4Rate,1),hint:"进入前四 · 吃分率",color:"cyan",width:D(t.top4Rate*100,4,100),aria:`前四率 ${v(t.top4Rate,1)}`},{label:"登场率",value:v(t.pickRate,1),hint:"该范围每局出现",color:"violet",width:D(t.pickRate*100*5,4,100),aria:`登场率 ${v(t.pickRate,1)}`},{label:"平均名次",value:L(t.avgPlace,2),hint:"数值越低越好",color:"amber",width:D((8-t.avgPlace)/7*100,4,100),aria:`平均名次 ${L(t.avgPlace,2)}`}].map(a=>`
    <div class="kpi-card kpi-${a.color} ${a.featured?"kpi-featured":""}">
      <div class="kpi-head"><span>${a.label}</span><i class="kpi-dot"></i></div>
      <b class="kpi-value num">${a.value}</b>
      <small>${a.hint}</small>
      <span class="signal-bar" role="img" aria-label="${o(a.aria)}"><i style="width:${a.width.toFixed(1)}%"></i></span>
    </div>`).join("")}function Qs(t,e){let a=[1,3,7].map(d=>({d,label:d===1?"近 1 天":`近 ${d} 天`,selected:Number(e.filter.days)===d,data:t.windows?.[d]||null})),s=Math.max(...a.map(d=>d.data?.winRate||0),.01),i=t.momentum?.winRateDelta||0,r=t.momentum?.top4RateDelta||0,l=t.momentum?.avgPlaceDelta||0,c=i>.002?"短期升温":i<-.002?"短期降温":"保持稳定";return`
  <section class="panel performance-panel" aria-labelledby="perf-heading">
    <div class="panel-head">
      <div><h2 id="perf-heading">近期表现</h2><p>不同时间窗口的登顶率，看清短期势头</p></div>
      <span class="mood-chip mood-${i>.002?"up":i<-.002?"down":"flat"}">${c}</span>
    </div>
    <div class="window-grid">
      ${a.map(d=>{let m=d.data?.winRate??null,h=d.data?.top4Rate,f=d.data?.avgPlace;return`
          <div class="window-col ${d.selected?"is-selected":""}">
            <span class="window-label">${d.label}${d.selected?"<i>当前</i>":""}</span>
            <b class="window-value num">${m!=null?v(m,1):"—"}</b>
            <span class="window-bar"><i style="width:${m!=null?D(m/s*100,4,100).toFixed(1):0}%"></i></span>
            <span class="window-sub">前四 ${h!=null?v(h,1):"—"} · 均名 ${f!=null?L(f,2):"—"}</span>
          </div>`}).join("")}
    </div>
    <div class="momentum-card">
      <div class="momentum-main">
        <span class="momentum-title">${u("bolt",14)} 短期动量</span>
        <span class="momentum-desc">近 1 日对比近 3 日</span>
      </div>
      <div class="momentum-values">
        <span><small>登顶率</small><b class="num ${Math.abs(i)<5e-5?"":i>=0?"positive":"negative"}">${Math.abs(i)<5e-5?"0.00%":Y(i,2)}</b></span>
        <span><small>前四率</small><b class="num ${Math.abs(r)<5e-5?"":r>=0?"positive":"negative"}">${Math.abs(r)<5e-5?"0.00%":Y(r,2)}</b></span>
        <span><small>平均名次</small><b class="num ${Math.abs(l)<.005?"":l<=0?"positive":"negative"}">${Math.abs(l)<.005?"0.00":rt(l,2)}</b></span>
      </div>
    </div>
    <div id="unit-history-wrap" class="history-wrap" aria-live="polite"><div class="history-empty"><span class="spinner small"></span><span>正在读取近 7 日平均名次走势…</span></div></div>
  </section>`}function Ys(t,e){let a=e.hotItems?.[t]||[];if(!a.length)return'<section class="panel"><h2 class="panel-title">推荐出装</h2><p class="panel-empty">当前数据源暂未提供这位英雄的热门装备。</p></section>';let s=a.slice(0,6);return`
  <section class="panel items-panel" aria-labelledby="items-heading">
    <div class="panel-head">
      <div><h2 id="items-heading">推荐出装</h2><p>${e.filter?.rank==="platinum"&&Number(e.filter?.days)===3?"按玩家携带率排序的热门装备，点击查看装备详情":"全站默认口径（铂金+ · 近 3 天）的热门装备，点击查看详情"}</p></div>
      <span class="panel-note">TOP ${s.length}</span>
    </div>
    <div class="hot-items-grid">
      ${s.map((r,l)=>{let c=n.itemById.get(r);return c?`<button class="hot-item" type="button" data-action="open-item" data-item-id="${o(r)}" aria-label="查看装备 ${o(c.name)} 的详情">
            <span class="hot-item-rank num">${String(l+1).padStart(2,"0")}</span>
            ${P(r,{size:44})}
            <span class="hot-item-name">${o(c.name)}</span>
          </button>`:""}).join("")}
    </div>
    <div id="unit-builds-wrap" class="unit-builds-wrap" aria-live="polite"><div class="history-empty"><span class="spinner small"></span><span>正在读取热门三件套组合…</span></div></div>
    <p class="panel-footnote">数据口径：热门单件为全站默认口径（铂金+ · 近 3 天）；三件套与近 7 日走势来自单英雄详情管线，跟随当前段位与时间筛选。装备选择请结合来牌与对手阵容灵活调整。</p>
  </section>`}function Ws(t){return`
  <a class="unit-comp-row" href="#/comp/${encodeURIComponent(t.id)}" aria-label="${o(t.title)}，前四率 ${v(t.top4Rate,1)}">
    <span class="unit-comp-main">
      <span class="unit-comp-title">${I(t.tier,"sm")}<b>${o(t.title)}</b></span>
      <small>${o(t.leveling)} · ${t.units.length} 人成型</small>
    </span>
    <span class="unit-comp-stats"><span><small>前四</small><b class="num">${v(t.top4Rate,1)}</b></span><span><small>均名</small><b class="num">${L(t.avgPlace,2)}</b></span></span>
    ${u("chevronRight",16,"muted-ico")}
  </a>`}function Xs(t){let e=t.stats||{},a=(i,r=0)=>i==null?"—":Number(i).toFixed(r);return`<div class="stats-grid">${[["生命值",a(e.hp)],["法力值",e.mana!=null?`${a(e.initialMana)} / ${a(e.mana)}`:"—"],["护甲",a(e.armor)],["魔抗",a(e.magicResist)],["攻击力",a(e.attackDamage)],["攻速",a(e.attackSpeed,2)],["攻击距离",e.range!=null?`${a(e.range)} 格`:"—"],["定位",t.roleLabel||"—"]].map(([i,r])=>`<div><span>${o(i)}</span><b class="num">${o(r)}</b></div>`).join("")}</div>`}function ka(t){let e=new Date(t);return`${e.getMonth()+1}/${e.getDate()}`}function Zs(t){let e=(t||[]).filter(F=>Number.isFinite(F.avgPlace)&&F.avgPlace>0),a=e.slice(-7);if(a.length<2)return`<div class="history-empty">${u("clock",14)}<span>数据源暂时只返回了 ${e.length} 个历史数据点，不足以绘制走势图；上方滚动窗口仍然有效。</span></div>`;let s=340,i=104,r=10,l=14,c=a.map(F=>F.avgPlace),p=Math.min(...c),d=Math.max(...c),m=Math.max(.12,d-p);p-=m*.18,d+=m*.18;let h=(s-r*2)/(a.length-1),f=a.map((F,it)=>[r+it*h,l+(F.avgPlace-p)/(d-p)*(i-l*2)]),g=f.map((F,it)=>`${it?"L":"M"}${F[0].toFixed(1)} ${F[1].toFixed(1)}`).join(" "),$=`${g} L${f[f.length-1][0].toFixed(1)} ${i-4} L${f[0][0].toFixed(1)} ${i-4} Z`,k=a[0].avgPlace,b=a[a.length-1].avgPlace,y=b-k,x=y<=0,M=x?"#D5FF52":"#FF8C9E";return`
  <div class="history-chart">
    <div class="history-chart-head">
      <div><b>${u("trendUp",13)} 近 ${a.length} 日平均名次</b><span>按当前段位筛选 · 曲线向上 = 名次变好</span></div>
      <span class="mood-chip ${x?"mood-up":"mood-down"}">${L(k,2)} → ${L(b,2)}（${rt(y,2)}）</span>
    </div>
    <svg viewBox="0 0 ${s} ${i}" role="img" aria-label="近 ${a.length} 日平均名次走势，从 ${L(k,2)} 到 ${L(b,2)}">
      <defs><linearGradient id="unitHistoryFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M}" stop-opacity=".22"/><stop offset="1" stop-color="${M}" stop-opacity="0"/></linearGradient></defs>
      <line x1="${r}" y1="${i-4}" x2="${s-r}" y2="${i-4}" stroke="rgba(255,255,255,.08)" stroke-dasharray="2 4"/>
      <path d="${$}" fill="url(#unitHistoryFill)"/>
      <path d="${g}" fill="none" stroke="${M}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${f.map((F,it)=>`<circle cx="${F[0].toFixed(1)}" cy="${F[1].toFixed(1)}" r="${it===f.length-1?3.4:2.2}" fill="${it===f.length-1?M:"#0D1420"}" stroke="${M}" stroke-width="1.6"/>`).join("")}
    </svg>
    <div class="trend-axis"><span>${o(ka(a[0].t))} · ${L(a[0].avgPlace,2)}</span><span>${o(ka(a[a.length-1].t))} · ${L(a[a.length-1].avgPlace,2)}</span></div>
    <p class="chart-note">数据来自 MetaTFT unit_trends 每日数据；该接口仅响应段位筛选，时间窗口固定看最近 ${a.length} 个自然日。</p>
  </div>`}function Js(t){let e=t.builds||[];return e.length?`
  <div class="combo-panel">
    <div class="combo-head"><b>${u("layers",14)} 热门三件套</b><span>单英雄管线 · 按出现场次排序 · 样本 ≥ ${V(t.minBuildCount)} 场</span></div>
    <div class="combo-list">
      ${e.slice(0,4).map(a=>`<div class="combo-row">
            <div class="combo-icons">${a.itemIds.map(s=>`<button type="button" class="combo-icon" data-action="open-item" data-item-id="${o(s)}" aria-label="查看装备 ${o(n.itemById.get(s)?.name||"")}">${P(s,{size:32})}</button>`).join("")}</div>
            <div class="combo-info"><b>${a.itemIds.map(s=>o(n.itemById.get(s)?.name||"")).join(" + ")}</b><small>${V(a.total)} 场 · 前四 ${v(a.top4Rate,1)} · 登场 ${v(a.pickRate,1)}</small></div>
            <div class="combo-avg"><b class="num">${L(a.avgPlace,2)}</b><small>均名</small></div>
          </div>`).join("")}
    </div>
  </div>`:`<div class="history-empty">${u("info",14)}<span>这个筛选范围下三件套样本不足，暂不展示组合排名；可参考上方热门单件。</span></div>`}function tn(t,e){let a=e.id,s=Et("units",a),i=n.compare.includes(a),r=`data-action="share" data-share-path="/hero/${encodeURIComponent(a)}" data-share-title="${o(`${t.name} · 英雄强度`)}" data-share-text="${o(`${t.name}：登顶率 ${v(e.winRate,1)}，前四率 ${v(e.top4Rate,1)}，平均名次 ${L(e.avgPlace,2)}。来自弈势的实时云顶数据。`)}"`;return`
  <div class="detail-action-bar">
    <button class="bar-btn ${s?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="units" data-fav-id="${o(a)}" aria-label="${s?"取消收藏英雄":"收藏英雄"}" aria-pressed="${s}">
      ${s?et("star",20):u("star",20)}<span>${s?"已收藏":"收藏"}</span>
    </button>
    ${i?`<a class="btn btn-primary bar-main" href="#/compare">${u("compare",18)} 查看对比 <span class="num">(${n.compare.length})</span></a>`:`<button class="btn btn-primary bar-main" type="button" data-action="toggle-compare" data-unit-id="${o(a)}">${u("plus",18)} 加入对比</button>`}
    <button class="bar-btn" type="button" ${r} aria-label="分享这位英雄的数据">${u("share",20)}<span>分享</span></button>
  </div>`}function Sa(t){let e=t.params.id,a=n.championById.get(e),s=n.snapshot?.units.find(p=>p.id===e);if(!a||!s)return`
      
      <div class="view detail-missing">
        <div class="detail-topbar detail-topbar-plain"><a class="icon-btn glass" href="#/heroes" aria-label="返回英雄榜">${u("chevronLeft",20)}</a></div>
        ${O({iconName:"search",title:"没有找到这位英雄",text:"数据版本可能已更新，去英雄榜看看当前赛季的英雄。",actionHtml:'<a class="btn btn-primary" href="#/heroes">返回英雄榜</a>'})}
      </div>`;let i=n.snapshot,r=Ks(a),l=i.comps.filter(p=>p.units.includes(e)).sort((p,d)=>d.score-p.score).slice(0,3),c=i.comps.filter(p=>p.units.includes(e)).length;return`
  <div class="view detail-page hero-detail">
    <section class="unit-hero" aria-labelledby="unit-name">
      <img class="unit-hero-art" src="${o(a.splash)}" width="720" height="405" alt="" fetchpriority="high" decoding="async">
      <div class="unit-hero-shade"></div>
      <div class="detail-topbar">
        <a class="icon-btn glass" href="#/heroes" aria-label="返回英雄榜">${u("chevronLeft",20)}</a>
        <button class="icon-btn glass" type="button" data-action="share" data-share-path="/hero/${encodeURIComponent(e)}" data-share-title="${o(`${a.name} · 英雄强度`)}" data-share-text="${o(`${a.name}：登顶率 ${v(s.winRate,1)}，前四率 ${v(s.top4Rate,1)}。来自弈势的实时云顶数据。`)}" aria-label="分享">${u("share",19)}</button>
      </div>
      <div class="unit-hero-content">
        <div class="unit-kicker"><span class="cost-text cost-text-${a.cost}">${a.cost} 费</span><span>${o(a.roleLabel)}</span><span class="unit-kicker-sep"></span><span>${o(i.patch.label)} · ${o(i.filter.rankLabel)}</span></div>
        <div class="unit-title-line"><h1 id="unit-name">${o(a.name)}</h1>${I(s.tier,"lg")}</div>
        <div class="unit-traits">${r.map(p=>xt(p,{showCount:!1})).join("")}</div>
      </div>
    </section>

    <div class="detail-body">
      ${_(i)}
      <div class="detail-context">
        <button class="filter-trigger" type="button" data-action="open-filter">${u("sliders",15)}<span>${o(i.filter.rankLabel)} · ${o(i.filter.daysLabel)}</span>${u("chevronDown",13)}</button>
        <button class="update-pill" type="button" data-action="open-info">${ht(i)}<span class="update-time">${o(H(i.updatedAt))} 更新</span>${u("info",13)}</button>
      </div>

      <section class="kpi-grid" aria-label="核心指标">
        ${Gs(s)}
      </section>
      <div class="rank-line">
        <span class="rank-line-block">${u("trophy",14)} 综合评级 <b>${s.tier}</b> 级</span>
        <span>全英雄 <b class="num">#${s.rank}</b> / ${i.units.length}</span>
        <button class="text-link" type="button" data-action="open-info">评级说明</button>
      </div>

      ${Qs(s,i)}
      ${Ys(e,i)}

      <section class="panel adapt-panel" aria-labelledby="adapt-heading">
        <div class="panel-head">
          <div><h2 id="adapt-heading">适配阵容</h2><p>${c?`当前范围共有 ${c} 套高胜率阵容携带 ${o(a.name)}`:`当前范围暂无携带 ${o(a.name)} 的成型阵容`}</p></div>
        </div>
        ${l.length?`<div class="unit-comp-list">${l.map(Ws).join("")}</div>`:'<p class="panel-empty">当前范围的成型阵容聚类里没有固定携带这位英雄的配方。高费英雄常作为后期拼图灵活上场，可以先参考上方出装，或调整段位 / 时间范围再看看。</p>'}
      </section>

      <section class="panel ability-panel" aria-labelledby="ability-heading">
        <div class="panel-head">
          <div><h2 id="ability-heading">英雄技能</h2><p>${o(a.ability.name||"技能详情")} · 基础属性一览</p></div>
        </div>
        ${a.ability.desc?`<p class="ability-desc">${o(a.ability.desc)}</p><p class="panel-footnote">技能文案为数据源的中文简介，具体数值与加成以游戏内为准。</p>`:""}
        ${Xs(a)}
      </section>

      <p class="detail-footnote">评级与强度分为弈势对当前范围数据的二次计算，不代表绝对胜率；数据每 5 分钟从 MetaTFT 公开接口同步。</p>
    </div>
    ${tn(a,s)}
  </div>`}function xa(t,e){let a=e.params.id,s=t.querySelector("#unit-history-wrap"),i=t.querySelector("#unit-builds-wrap");if(!s&&!i)return;let r=!1,l=new MutationObserver(()=>{(!s||!s.isConnected)&&(!i||!i.isConnected)&&(r=!0,l.disconnect())});l.observe(t,{childList:!0,subtree:!0}),ia(n.filter.days,n.filter.rank,a).then(c=>{r||(s?.isConnected&&(s.innerHTML=Zs(c.history||[])),i?.isConnected&&(i.innerHTML=Js(c)))}).catch(c=>{console.warn("[unit-detail]",c?.message||c),!r&&(s?.isConnected&&(s.innerHTML=`<div class="history-empty">${u("clock",14)}<span>近 7 日走势暂时不可用，不影响上方实时数据。</span></div>`),i?.isConnected&&(i.innerHTML=`<div class="history-empty">${u("info",14)}<span>三件套组合暂时不可用，可参考上方热门单件。</span></div>`))})}var an=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]];function sn(t=n.snapshot,e=n.ui,a=n.championById,s=n.traitById){let i=String(e.compQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),r=(t?.comps||[]).filter(p=>{if(!i.length)return!0;let d=(p.units||[]).map(g=>a.get(g)?.name||"").join(" "),m=(p.featured||[]).join(" "),h=(p.traits||[]).map(g=>`${g.name} ${s.get(g.id)?.name||""}`).join(" "),f=`${p.title} ${m} ${d} ${h}`.toLowerCase();return i.every(g=>f.includes(g))});r=[...r];let l=e.compSort||"score",c=(p,d)=>d.score-p.score||String(p.id).localeCompare(String(d.id));switch(l){case"top4":r.sort((p,d)=>d.top4Rate-p.top4Rate||c(p,d));break;case"win":r.sort((p,d)=>d.winRate-p.winRate||c(p,d));break;case"pick":r.sort((p,d)=>d.pickRate-p.pickRate||c(p,d));break;case"avg":r.sort((p,d)=>p.avgPlace-d.avgPlace||c(p,d));break;default:r.sort(c);break}return r}function nn(t){let e=t.builds?.[0]?.unitId||t.units[0],a=n.championById.get(e)||n.championById.get(t.units[0]),s=(t.traits||[]).slice(0,3).map(i=>xt(i)).join("");return`
  <a class="featured-comp" href="#/comp/${encodeURIComponent(t.id)}" style="--comp-art:url('${o(a?.splash||"")}')" aria-label="本期首选阵容 ${o(t.title)}，前四率 ${v(t.top4Rate,1)}，查看详情">
    <span class="featured-art" aria-hidden="true"></span>
    <span class="featured-shade" aria-hidden="true"></span>
    <span class="featured-top">
      <span class="featured-label">${u("sparkles",14)} 本期首选</span>
      <span class="featured-rank">${I(t.tier,"sm")} <span class="num">#${String(t.rank).padStart(2,"0")}</span></span>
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
      <span class="featured-units">${Ce(t.units,{max:6,size:"sm"})}</span>
      <span class="featured-go">查看运营细节 ${u("arrowRight",14)}</span>
    </span>
  </a>`}function rn(t,e){if(!t.length)return`${u("info",15)}<span>暂时没有这类阵容，换个英雄或羁绊试试。</span>`;let a=[...t].sort((i,r)=>r.top4Rate-i.top4Rate||r.score-i.score)[0],s=[...t].sort((i,r)=>i.avgPlace-r.avgPlace||r.score-i.score)[0];return e?`${u("search",15)}<span>找到 <b>${t.length}</b> 套相关阵容<span class="insight-sub">前四率最高：${o(a.title)} ${v(a.top4Rate,1)}</span></span>`:`${u("bolt",15)}<span>${t.length} 套成型阵容 · 平均名次最好 <b>${o(s.title)}</b> <em class="num">${L(s.avgPlace,2)}</em><span class="insight-sub">前四率最高：${o(a.title)} ${v(a.top4Rate,1)}</span></span>`}function on(t,e){if(!t.length)return O({iconName:"search",title:"没有找到匹配的阵容",text:"可以搜索主 C 英雄名或羁绊名，比如“德莱文”“花式射手”。",actionHtml:'<button class="btn btn-soft" type="button" data-comp-reset>清空搜索</button>'});let a=t.slice(0,e),s=t.length-a.length;return`
    <div class="comp-list">${a.map((i,r)=>oe(i,{rank:r+1})).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 套</span>
      ${s>0?`<button class="btn btn-soft load-more-btn" type="button" data-comp-more>显示更多阵容 ${u("chevronDown",16)}</button>`:`<span class="list-complete">${u("check",14)} 已到底部</span>`}
    </div>`}function La(){let t=n.snapshot,e=n.ui,a=[...t.comps].sort((s,i)=>i.score-s.score)[0];return`
  ${X()}
  <div class="view view-enter comps-view">
    ${vt({eyebrow:`COMPS · SET ${n.catalog.setNumber} · ${t.patch.label}`,title:"阵容雷达",lead:"从成型羁绊到核心出装，照着抄也能稳稳上分。"})}
    ${lt()}
    ${_(t)}
    <div id="comps-featured-wrap">
      ${a?nn(a):""}
      <div class="featured-note">${u("users",13)} 从 ${V(t.sample)} 场对局中识别出的高胜率成型阵容</div>
    </div>
    <div class="search-row search-row-single">
      <label class="search-box" for="comp-search">
        ${u("search",18)}
        <input id="comp-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄或羁绊" value="${o(e.compQuery)}" aria-label="搜索阵容、英雄或羁绊">
        <button class="search-clear" type="button" data-comp-clear aria-label="清空搜索" ${e.compQuery?"":"hidden"}>${u("close",15)}</button>
      </label>
      <label class="select-wrap" for="comp-sort">
        <span class="sr-only">排序方式</span>
        <select id="comp-sort" class="sort-select" aria-label="阵容排序方式">
          ${an.map(([s,i])=>`<option value="${s}" ${e.compSort===s?"selected":""}>${i}</option>`).join("")}
        </select>
        ${u("chevronDown",14)}
      </label>
    </div>
    <div class="insight-strip" id="comp-insight"></div>
    <div class="list-heading-row"><h2 id="comps-list-heading">完整排行</h2><span class="list-summary-note" id="comp-count"></span></div>
    <div id="comp-list" aria-live="polite"></div>
    ${$t(t)}
  </div>`}function Ca(t){let e=n.snapshot,a=n.ui,s=t.querySelector("#comp-search"),i=t.querySelector("[data-comp-clear]"),r=t.querySelector("#comp-sort"),l=t.querySelector("#comp-list"),c=t.querySelector("#comp-count"),p=t.querySelector("#comp-insight"),d=t.querySelector("#comps-featured-wrap"),m=t.querySelector("#comps-list-heading"),h=({fromInput:f=!1}={})=>{let g=String(n.ui.compQuery||"").trim(),$=sn(e,n.ui,n.championById,n.traitById);l.innerHTML=on($,n.ui.compLimit),c.textContent=`${$.length} 套阵容`,p.innerHTML=rn($,g),i&&(i.hidden=!n.ui.compQuery),d&&(d.hidden=!!g),m&&(m.textContent=g?"搜索结果":"完整排行"),f&&s&&s.setAttribute("aria-describedby","comp-insight")};s?.addEventListener("input",()=>{n.ui.compQuery=s.value,n.ui.compLimit=10,h({fromInput:!0})}),s?.addEventListener("search",()=>{n.ui.compQuery=s.value,n.ui.compLimit=10,h()}),i?.addEventListener("click",()=>{n.ui.compQuery="",n.ui.compLimit=10,s&&(s.value="",s.focus({preventScroll:!0})),h()}),r?.addEventListener("change",()=>{n.ui.compSort=r.value,n.ui.compLimit=10,n.prefs.haptics&&A(6),h()}),l?.addEventListener("click",f=>{f.target.closest("[data-comp-more]")?(n.ui.compLimit+=10,h()):f.target.closest("[data-comp-reset]")&&(n.ui.compQuery="",n.ui.compLimit=10,s&&(s.value=""),h())}),h()}function cn(t){return[{label:"前四率",value:v(t.top4Rate,1),hint:"稳定吃分能力",color:"cyan",width:D(t.top4Rate*100,4,100),featured:!0},{label:"登顶率",value:v(t.winRate,1),hint:"第 1 名占比",color:"lime",width:D(t.winRate*100*2.4,4,100)},{label:"登场率",value:v(t.pickRate,2),hint:"占全部统计对局",color:"violet",width:D(t.pickRate*100*10,4,100)},{label:"平均名次",value:L(t.avgPlace,2),hint:"数值越低越好",color:"amber",width:D((8-t.avgPlace)/7*100,4,100)}].map(a=>`
    <div class="kpi-card kpi-${a.color} ${a.featured?"kpi-featured":""}">
      <div class="kpi-head"><span>${a.label}</span><i class="kpi-dot"></i></div>
      <b class="kpi-value num">${a.value}</b><small>${a.hint}</small>
      <span class="signal-bar"><i style="width:${a.width.toFixed(1)}%"></i></span>
    </div>`).join("")}function dn(t){return`<div class="member-grid">${t.units.map(e=>{let a=n.championById.get(e);if(!a)return"";let s=t.builds?.some(i=>i.unitId===e);return`<a class="member-card ${s?"is-core":""}" href="#/hero/${encodeURIComponent(e)}" aria-label="${o(a.name)}，${a.cost} 费${s?"，核心携带":""}">
        <span class="member-avatar cost-ring-${a.cost}"><img src="${o(a.asset)}" width="54" height="54" alt="" loading="lazy" decoding="async">${s?'<i class="core-dot" title="核心携带"></i>':""}</span>
        <b>${o(a.name)}</b><small class="num">${a.cost} 费</small>
      </a>`}).join("")}</div>`}function pn(t){return t.builds?.length?`<div class="build-list">${t.builds.slice(0,4).map(e=>{let a=n.championById.get(e.unitId);return a?`
      <div class="build-card">
        <div class="build-head">
          <a class="build-unit" href="#/hero/${encodeURIComponent(a.id)}">
            <span class="build-avatar cost-ring-${a.cost}"><img src="${o(a.asset)}" width="44" height="44" alt="${o(a.name)}" loading="lazy" decoding="async"></span>
            <span><b>${o(a.name)}</b><small>${V(e.count)} 场 · 平均名次 <em class="num">${L(e.avgPlace,2)}</em></small></span>
          </a>
          ${e.placeChange<-.02?`<span class="build-delta up">${rt(e.placeChange,2)} 名次</span>`:""}
        </div>
        <div class="build-items">
          ${e.itemIds.map(s=>{let i=n.itemById.get(s);return`<button class="build-item" type="button" data-action="open-item" data-item-id="${o(s)}" aria-label="查看装备 ${o(i?.name||"")}">
                ${P(s,{size:34})}<span>${o(i?.name||"")}</span>
              </button>`}).join("")}
        </div>
      </div>`:""}).join("")}</div>`:'<p class="panel-empty">这套阵容暂无稳定的三件套样本，可以按主 C 定位灵活分配装备。</p>'}function un(t){let e=t.topItems||[];return e.length?`<div class="top-items-list">${e.slice(0,5).map(a=>`
    <button class="top-item-row" type="button" data-action="open-item" data-item-id="${o(a.id)}" aria-label="查看装备 ${o(n.itemById.get(a.id)?.name||"")}">
      ${P(a.id,{size:32})}
      <span class="top-item-name">${o(n.itemById.get(a.id)?.name||"")}</span>
      <span class="top-item-stat"><small>均名</small><b class="num">${L(a.avgPlace,2)}</b></span>
      ${u("chevronRight",14,"muted-ico")}
    </button>`).join("")}</div>`:'<p class="panel-empty">暂无热门装备数据。</p>'}function mn(t){return`<div class="trait-grid">${t.traits.map(e=>{let a=n.traitById.get(e.id);return a?`<div class="trait-row-card ${e.isUnique?"is-unique":""}">
        <span class="trait-row-icon"><img src="${o(a.icon)}" width="28" height="28" alt="" loading="lazy" decoding="async"></span>
        <span class="trait-row-text"><b>${o(a.name)}</b><small>${e.isUnique?"独特羁绊":e.units?`${e.units} 人激活`:"已激活"}</small></span>
        ${e.units?`<span class="trait-count-badge num">${e.units}</span>`:""}
      </div>`:""}).join("")}</div>`}function hn(t){let e=t.builds?.[0]?.unitId||t.units[0],a=n.championById.get(e),s=t.builds?.find(l=>l.unitId===e)||t.builds?.[0],i=s?s.itemIds.map(l=>n.itemById.get(l)?.name).filter(Boolean).join(" + "):"",r=t.traits.find(l=>!l.isUnique&&l.units)||t.traits[0];return`
  <div class="summary-card">
    <div class="summary-card-title">${u("book",15)} 一眼看懂这套阵容</div>
    <ul>
      <li>${u("target",14)}<span><b>核心：</b>${o(a?.name||"主 C")}${i?`，热门三件套为 ${o(i)}`:"，按对局装备灵活选择"}。</span></li>
      <li>${u("users",14)}<span><b>成型：</b>${t.units.length} 人口${r?`，核心羁绊 ${o(r.name)}${r.units?`（${r.units} 人）`:""}`:""}，平均名次 <b class="num">${L(t.avgPlace,2)}</b>。</span></li>
      <li>${u("clock",14)}<span><b>节奏：</b>${o(t.leveling)}；当前范围登场率 <b class="num">${v(t.pickRate,2)}</b>，前四率 <b class="num">${v(t.top4Rate,1)}</b>。</span></li>
    </ul>
  </div>`}function fn(t){let e=Et("comps",t.id),a=`data-action="share" data-share-path="/comp/${encodeURIComponent(t.id)}" data-share-title="${o(t.title)}" data-share-text="${o(`${t.title}：前四率 ${v(t.top4Rate,1)}，登顶率 ${v(t.winRate,1)}，平均名次 ${L(t.avgPlace,2)}。来自弈势的云顶阵容雷达。`)}"`;return`
  <div class="detail-action-bar">
    <button class="bar-btn ${e?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="comps" data-fav-id="${o(t.id)}" aria-label="${e?"取消收藏阵容":"收藏阵容"}" aria-pressed="${e}">
      ${e?et("star",20):u("star",20)}<span>${e?"已收藏":"收藏"}</span>
    </button>
    <a class="btn btn-primary bar-main" href="#/comps">${u("comps",18)} 全部阵容</a>
    <button class="bar-btn" type="button" ${a} aria-label="分享这套阵容">${u("share",20)}<span>分享</span></button>
  </div>`}function bn(t){return`<section class="planner-cta" aria-label="在阵容工坊中调整这套阵容">
    <span class="planner-cta-icon">${u("layers",22)}</span>
    <div class="planner-cta-text"><b>把这套阵容带进阵容工坊</b><p>自动放入 ${t.units.length} 名英雄、核心装备与推荐星级；可自行改站位、换装备，实时看羁绊与手牌匹配。</p></div>
    <a class="btn btn-primary btn-sm planner-cta-btn" href="#/planner/comp/${encodeURIComponent(t.id)}">调整站位 ${u("arrowRight",14)}</a>
  </section>`}function Ia(t){let e=n.snapshot?.comps.find(d=>d.id===t.params.id);if(!e)return`
      <div class="view detail-missing">
        <div class="detail-topbar detail-topbar-plain"><a class="icon-btn glass" href="#/comps" aria-label="返回阵容雷达">${u("chevronLeft",20)}</a></div>
        ${O({iconName:"comps",title:"没有找到这套阵容",text:"阵容聚类会随版本和筛选范围变化，去阵容雷达看看当前的成型阵容。",actionHtml:'<a class="btn btn-primary" href="#/comps">返回阵容雷达</a>'})}
      </div>`;let a=n.snapshot,s=e.builds?.[0]?.unitId||e.units[0],i=n.championById.get(s)||n.championById.get(e.units[0]),r=e.trends?.[0]?.avgPlace,l=e.trends?.[e.trends.length-1]?.avgPlace,c=r!=null&&l!=null?`${L(r,2)} → ${L(l,2)}`:"",p=r!=null&&l!=null&&l<=r;return`
  <div class="view detail-page comp-detail">
    <section class="comp-hero" style="--comp-art:url('${o(i?.splash||"")}')" aria-labelledby="comp-title">
      <span class="comp-hero-art" aria-hidden="true"></span>
      <span class="comp-hero-shade" aria-hidden="true"></span>
      <div class="detail-topbar">
        <a class="icon-btn glass" href="#/comps" aria-label="返回阵容雷达">${u("chevronLeft",20)}</a>
        <button class="icon-btn glass" type="button" data-action="share" data-share-path="/comp/${encodeURIComponent(e.id)}" data-share-title="${o(e.title)}" data-share-text="${o(`${e.title}：前四率 ${v(e.top4Rate,1)}，登顶率 ${v(e.winRate,1)}。`)}" aria-label="分享阵容">${u("share",19)}</button>
      </div>
      <div class="comp-hero-content">
        <div class="unit-kicker"><span>阵容雷达</span><span class="unit-kicker-sep"></span><span>第 ${e.rank} 名 / ${a.comps.length} 套</span><span class="unit-kicker-sep"></span><span>${o(a.patch.label)}</span></div>
        <div class="comp-title-line"><h1 id="comp-title">${o(e.title)}</h1>${I(e.tier,"lg")}</div>
        <div class="comp-subline">${o(e.featured?.length?`核心 ${e.featured.join(" · ")}`:"成型阵容")}<span>·</span>${e.units.length} 人口<span>·</span>${o(e.leveling)}</div>
        <div class="unit-traits">${e.traits.slice(0,4).map(d=>xt(d)).join("")}</div>
      </div>
    </section>

    <div class="detail-body">
      ${_(a)}
      <div class="detail-context">
        <button class="filter-trigger" type="button" data-action="open-filter">${u("sliders",15)}<span>${o(a.filter.rankLabel)} · ${o(a.filter.daysLabel)}</span>${u("chevronDown",13)}</button>
        <button class="update-pill" type="button" data-action="open-info">${ht(a)}<span class="update-time">${o(H(a.updatedAt))} 更新</span>${u("info",13)}</button>
      </div>

      <section class="kpi-grid" aria-label="阵容核心指标">${cn(e)}</section>
      ${hn(e)}
      ${bn(e)}

      <section class="panel members-panel" aria-labelledby="members-heading">
        <div class="panel-head">
          <div><h2 id="members-heading">阵容成员</h2><p>${e.units.length} 人成型 · 带光点的为核心装备携带者，点击可查看英雄</p></div>
        </div>
        ${dn(e)}
      </section>

      <section class="panel builds-panel" aria-labelledby="builds-heading">
        <div class="panel-head">
          <div><h2 id="builds-heading">核心出装</h2><p>这套阵容中实际出现最多的三件套</p></div>
          <span class="panel-note">按场次排序</span>
        </div>
        ${pn(e)}
      </section>

      <div class="comp-detail-grid">
        <section class="panel top-items-panel" aria-labelledby="top-items-heading">
          <div class="panel-head"><div><h2 id="top-items-heading">热门装备</h2><p>阵容内携带最多的装备</p></div></div>
          ${un(e)}
        </section>
        <section class="panel traits-panel" aria-labelledby="comp-traits-heading">
          <div class="panel-head"><div><h2 id="comp-traits-heading">羁绊构成</h2><p>已激活的羁绊与独特羁绊</p></div></div>
          ${mn(e)}
        </section>
      </div>

      ${e.trends?.length>=2?`<section class="panel trend-panel" aria-labelledby="comp-trend-heading">
        <div class="panel-head">
          <div><h2 id="comp-trend-heading">近 ${e.trends.length} 日走势</h2><p>平均名次 · 数值越低越好，曲线向上代表走强</p></div>
          <span class="mood-chip ${p?"mood-up":"mood-down"}">${c}</span>
        </div>
        ${fa(e.trends)}
      </section>`:""}

      <p class="detail-footnote">阵容由 MetaTFT 对真实对局进行聚类得到，成员、装备和羁绊均可能在实战中灵活调整；平均名次与胜率仅反映当前筛选范围内的历史表现。</p>
    </div>
    ${fn(e)}
  </div>`}function Ra(){}var $n=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]],gn=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]],yn=[["all","全部"],["regular","常规羁绊"],["unique","独特羁绊"]],wn=[["completed","成装"],["special","特殊"],["emblem","纹章"],["component","散件"]];function Ma(t,e,a="score"){let s=[...t],i=(r,l)=>l.score-r.score||String(r.id).localeCompare(String(l.id));switch(e){case"top4":s.sort((r,l)=>l.top4Rate-r.top4Rate||i(r,l));break;case"win":s.sort((r,l)=>l.winRate-r.winRate||i(r,l));break;case"pick":s.sort((r,l)=>l.pickRate-r.pickRate||i(r,l));break;case"avg":s.sort((r,l)=>r.avgPlace-l.avgPlace||i(r,l));break;default:s.sort((r,l)=>l[a]-r[a]||i(r,l))}return s}function kn(t=n.snapshot,e=n.ui,a=n.itemById){let s=String(e.itemQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),i=(t?.items||[]).filter(r=>{let l=a.get(r.id);if(e.itemCategory&&e.itemCategory!=="all"&&r.category!==e.itemCategory)return!1;if(!s.length)return!0;let c=`${l?.name||""} ${W[r.category]||""} ${r.id}`.toLowerCase();return s.every(p=>c.includes(p))});return Ma(i,e.itemSort)}function Sn(t=n.snapshot,e=n.ui,a=n.traitById){let s=String(e.traitQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),i=e.traitKind||"regular",r=(t?.traitSummary||[]).filter(l=>{let c=a.get(l.id);if(i==="regular"&&l.isUnique||i==="unique"&&!l.isUnique)return!1;if(!s.length)return!0;let p=`${c?.name||""} ${l.id} ${l.isUnique?"独特":"常规"}`.toLowerCase();return s.every(d=>p.includes(d))});return Ma(r,e.traitSort||"score")}function xn(t,e){let a=n.itemById.get(t.id);return a?`
  <article class="item-row data-row tier-row-${String(t.tier).toLowerCase()}">
    <button class="data-row-link" type="button" data-action="open-item" data-item-id="${o(t.id)}" aria-label="${o(a.name)}，${W[t.category]||""}，前四率 ${v(t.top4Rate,1)}，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="item-art">${P(t.id,{size:46})}</span>
      <span class="data-row-body">
        <span class="data-row-title"><b>${o(a.name)}</b>${I(t.tier,"sm")}<span class="cat-tag">${o(W[t.category]||"")}</span></span>
        <span class="data-row-sub">登场 ${v(t.pickRate,1)}<span class="dot-sep">·</span>均名 ${L(t.avgPlace,2)}</span>
      </span>
      <span class="data-row-metrics">
        <span><small>前四</small><b class="num">${v(t.top4Rate,1)}</b></span>
        <span><small>登顶</small><b class="num">${v(t.winRate,1)}</b></span>
      </span>
      <span class="row-chev">${u("chevronRight",16)}</span>
    </button>
  </article>`:""}function Ln(t,e){let a=n.traitById.get(t.id);return a?`
  <article class="trait-row data-row tier-row-${String(t.tier).toLowerCase()}">
    <button class="data-row-link" type="button" data-action="open-trait" data-trait-id="${o(t.id)}" aria-label="${o(a.name)}，最佳 ${t.units||"—"} 人档位，前四率 ${v(t.top4Rate,1)}，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="trait-art"><img src="${o(a.icon)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
      <span class="data-row-body">
        <span class="data-row-title"><b>${o(a.name)}</b>${I(t.tier,"sm")}<span class="cat-tag">${t.isUnique?"独特":`${t.units||"—"} 人`}</span></span>
        <span class="data-row-sub">登场 ${v(t.pickRate,1)}<span class="dot-sep">·</span>均名 ${L(t.avgPlace,2)}</span>
      </span>
      <span class="data-row-metrics">
        <span><small>前四</small><b class="num">${v(t.top4Rate,1)}</b></span>
        <span><small>登顶</small><b class="num">${v(t.winRate,1)}</b></span>
      </span>
      <span class="row-chev">${u("chevronRight",16)}</span>
    </button>
  </article>`:""}function Cn(t,e){if(!t.length)return`${u("info",15)}<span>这个分类下暂时没有符合条件的装备。</span>`;let a=[...t].sort((r,l)=>l.top4Rate-r.top4Rate||l.score-r.score)[0],s=n.itemById.get(a.id),i=e==="all"?"全部装备":`${W[e]||""}榜`;return`${u("bolt",15)}<span>${i}前四率最高：<b>${o(s?.name||"")}</b> <em class="num">${v(a.top4Rate,1)}</em><span class="insight-sub">共 ${t.length} 件 · 登场率 ${v(a.pickRate,1)} · 均名 ${L(a.avgPlace,2)}</span></span>`}function In(t,e){if(!t.length)return`${u("info",15)}<span>没有找到符合条件的羁绊。</span>`;let a=[...t].sort((r,l)=>l.top4Rate-r.top4Rate||l.score-r.score)[0],s=n.traitById.get(a.id),i=e==="unique"?"独特羁绊":e==="regular"?"常规羁绊":"羁绊";return`${u("bolt",15)}<span>${i}前四率最高：<b>${o(s?.name||"")}</b> <em class="num">${v(a.top4Rate,1)}</em><span class="insight-sub">${a.units?`最佳 ${a.units} 人档位`:"最佳档位"} · 共 ${t.length} 个 · 已过滤低样本档位</span></span>`}function Rn(t,e){if(!t.length)return O({iconName:"search",title:"没有找到匹配的装备",text:"试试“无尽”“水银”等装备名，或者切回全部分类。",actionHtml:'<button class="btn btn-soft" type="button" data-item-reset>重置装备筛选</button>'});let a=t.slice(0,e);return`
    <div class="data-list">${a.map((s,i)=>xn(s,i+1)).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 件</span>
      ${t.length>a.length?`<button class="btn btn-soft load-more-btn" type="button" data-item-more>显示更多装备 ${u("chevronDown",16)}</button>`:`<span class="list-complete">${u("check",14)} 已到底部</span>`}
    </div>`}function Mn(t,e){if(!t.length)return O({iconName:"search",title:"没有找到匹配的羁绊",text:"试试“法师”“护卫”等羁绊名，或者切换羁绊类型。",actionHtml:'<button class="btn btn-soft" type="button" data-trait-reset>重置羁绊筛选</button>'});let a=t.slice(0,e);return`
    <div class="data-list">${a.map((s,i)=>Ln(s,i+1)).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 个</span>
      ${t.length>a.length?`<button class="btn btn-soft load-more-btn" type="button" data-trait-more>显示更多羁绊 ${u("chevronDown",16)}</button>`:`<span class="list-complete">${u("check",14)} 已到底部</span>`}
    </div>`}function Ea(){let t=n.snapshot,e=n.ui,a=e.itemTab==="traits"?"traits":"items",s={all:t.items.length};for(let i of t.items)s[i.category]=(s[i.category]||0)+1;return`
  ${X()}
  <div class="view view-enter items-view">
    ${vt({eyebrow:`LIBRARY · SET ${n.catalog.setNumber} · ${t.patch.label}`,title:"装备与羁绊",lead:"装备决定上限，羁绊决定体系。找到真正的版本答案。"})}
    ${lt()}
    ${_(t)}
    <div class="segmented-tabs" role="tablist" aria-label="资料类型">
      <button id="items-tab" class="seg-tab ${a==="items"?"is-active":""}" type="button" role="tab" aria-selected="${a==="items"}" aria-controls="items-panel" tabindex="${a==="items"?0:-1}" data-data-tab="items">${u("items",17)} 装备强度 <small>${t.items.length}</small></button>
      <button id="traits-tab" class="seg-tab ${a==="traits"?"is-active":""}" type="button" role="tab" aria-selected="${a==="traits"}" aria-controls="traits-panel" tabindex="${a==="traits"?0:-1}" data-data-tab="traits">${u("layers",17)} 羁绊强度 <small>${t.traitSummary.length}</small></button>
    </div>

    <section id="items-panel" role="tabpanel" aria-labelledby="items-tab" ${a==="items"?"":"hidden"}>
      <div class="search-row">
        <label class="search-box" for="item-search">
          ${u("search",18)}
          <input id="item-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索装备，如：无尽、水银" value="${o(e.itemQuery)}" aria-label="搜索装备">
          <button class="search-clear" type="button" data-item-clear aria-label="清空装备搜索" ${e.itemQuery?"":"hidden"}>${u("close",15)}</button>
        </label>
        <label class="select-wrap" for="item-sort">
          <span class="sr-only">装备排序方式</span>
          <select id="item-sort" class="sort-select" aria-label="装备排序方式">
            ${$n.map(([i,r])=>`<option value="${i}" ${e.itemSort===i?"selected":""}>${r}</option>`).join("")}
          </select>
          ${u("chevronDown",14)}
        </label>
      </div>
      <div class="cost-row category-row" role="group" aria-label="按装备类型筛选">
        <button class="cost-chip ${e.itemCategory==="all"?"is-active":""}" type="button" data-item-category="all" aria-pressed="${e.itemCategory==="all"}">全部 <small>${s.all}</small></button>
        ${wn.map(([i,r])=>`<button class="cost-chip ${e.itemCategory===i?"is-active":""}" type="button" data-item-category="${i}" aria-pressed="${e.itemCategory===i}">${o(r)} <small>${s[i]||0}</small></button>`).join("")}
      </div>
      <div class="insight-strip" id="item-insight"></div>
      <div class="list-summary"><span id="item-count"></span><span class="list-summary-note">点击装备查看热门携带英雄</span></div>
      <div id="item-list" aria-live="polite"></div>
    </section>

    <section id="traits-panel" role="tabpanel" aria-labelledby="traits-tab" ${a==="traits"?"":"hidden"}>
      <div class="search-row">
        <label class="search-box" for="trait-search">
          ${u("search",18)}
          <input id="trait-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索羁绊，如：护卫、法师" value="${o(e.traitQuery)}" aria-label="搜索羁绊">
          <button class="search-clear" type="button" data-trait-clear aria-label="清空羁绊搜索" ${e.traitQuery?"":"hidden"}>${u("close",15)}</button>
        </label>
        <label class="select-wrap" for="trait-sort">
          <span class="sr-only">羁绊排序方式</span>
          <select id="trait-sort" class="sort-select" aria-label="羁绊排序方式">
            ${gn.map(([i,r])=>`<option value="${i}" ${(e.traitSort||"score")===i?"selected":""}>${r}</option>`).join("")}
          </select>
          ${u("chevronDown",14)}
        </label>
      </div>
      <div class="cost-row category-row" role="group" aria-label="按羁绊类型筛选">
        ${yn.map(([i,r])=>`<button class="cost-chip ${(e.traitKind||"regular")===i?"is-active":""}" type="button" data-trait-kind="${i}" aria-pressed="${(e.traitKind||"regular")===i}">${o(r)}</button>`).join("")}
      </div>
      <div class="insight-strip" id="trait-insight"></div>
      <div class="list-summary"><span id="trait-count"></span><span class="list-summary-note">展示各羁绊的最佳档位</span></div>
      <div id="trait-list" aria-live="polite"></div>
    </section>

    ${$t(t)}
  </div>`}function Aa(t){let e=n.snapshot,a=n.ui,s=[...t.querySelectorAll("[data-data-tab]")],i={items:t.querySelector("#items-panel"),traits:t.querySelector("#traits-panel")},r=(C,{focus:N=!1}={})=>{let J=C==="traits"?"traits":"items";n.ui.itemTab=J;for(let tt of s){let Jt=tt.dataset.dataTab===J;tt.classList.toggle("is-active",Jt),tt.setAttribute("aria-selected",String(Jt)),tt.tabIndex=Jt?0:-1,Jt&&N&&tt.focus({preventScroll:!0})}for(let tt of Object.keys(i))i[tt]&&(i[tt].hidden=tt!==J)},l=t.querySelector(".segmented-tabs");l?.addEventListener("click",C=>{let N=C.target.closest("[data-data-tab]");N&&(r(N.dataset.dataTab),n.prefs.haptics&&A(6))}),l?.addEventListener("keydown",C=>{if(C.key!=="ArrowLeft"&&C.key!=="ArrowRight")return;C.preventDefault();let N=s.findIndex(tt=>tt.dataset.dataTab===n.ui.itemTab),J=s[(N+(C.key==="ArrowRight"?1:s.length-1))%s.length];r(J.dataset.dataTab,{focus:!0})}),r(a.itemTab);let c=t.querySelector("#item-search"),p=t.querySelector("#item-sort"),d=t.querySelector("[data-item-clear]"),m=t.querySelector('[aria-label="按装备类型筛选"]'),h=t.querySelector("#item-list"),f=t.querySelector("#item-count"),g=t.querySelector("#item-insight"),$=()=>{let C=kn(e,n.ui,n.itemById);h.innerHTML=Rn(C,n.ui.itemLimit),f.textContent=`${C.length} 件装备`,g.innerHTML=Cn(C,n.ui.itemCategory),d&&(d.hidden=!n.ui.itemQuery),c&&(c.value=n.ui.itemQuery),p&&(p.value=n.ui.itemSort),m?.querySelectorAll("[data-item-category]").forEach(N=>{let J=N.dataset.itemCategory===n.ui.itemCategory;N.classList.toggle("is-active",J),N.setAttribute("aria-pressed",String(J))})};c?.addEventListener("input",()=>{n.ui.itemQuery=c.value,n.ui.itemLimit=12,$()}),d?.addEventListener("click",()=>{n.ui.itemQuery="",n.ui.itemLimit=12,$(),c?.focus({preventScroll:!0})}),p?.addEventListener("change",()=>{n.ui.itemSort=p.value,n.ui.itemLimit=12,n.prefs.haptics&&A(6),$()}),m?.addEventListener("click",C=>{let N=C.target.closest("[data-item-category]");N&&(n.ui.itemCategory=N.dataset.itemCategory,n.ui.itemLimit=12,n.prefs.haptics&&A(6),$())}),h?.addEventListener("click",C=>{C.target.closest("[data-item-more]")?(n.ui.itemLimit+=12,$()):C.target.closest("[data-item-reset]")&&(n.ui.itemCategory="all",n.ui.itemQuery="",n.ui.itemLimit=12,$())});let k=t.querySelector("#trait-search"),b=t.querySelector("#trait-sort"),y=t.querySelector("[data-trait-clear]"),x=t.querySelector('[aria-label="按羁绊类型筛选"]'),M=t.querySelector("#trait-list"),F=t.querySelector("#trait-count"),it=t.querySelector("#trait-insight"),ut=()=>{let C=Sn(e,n.ui,n.traitById);M.innerHTML=Mn(C,n.ui.traitLimit),F.textContent=`${C.length} 个羁绊`,it.innerHTML=In(C,n.ui.traitKind||"regular"),y&&(y.hidden=!n.ui.traitQuery),k&&(k.value=n.ui.traitQuery),b&&(b.value=n.ui.traitSort||"score"),x?.querySelectorAll("[data-trait-kind]").forEach(N=>{let J=N.dataset.traitKind===(n.ui.traitKind||"regular");N.classList.toggle("is-active",J),N.setAttribute("aria-pressed",String(J))})};k?.addEventListener("input",()=>{n.ui.traitQuery=k.value,n.ui.traitLimit=12,ut()}),y?.addEventListener("click",()=>{n.ui.traitQuery="",n.ui.traitLimit=12,ut(),k?.focus({preventScroll:!0})}),b?.addEventListener("change",()=>{n.ui.traitSort=b.value,n.ui.traitLimit=12,n.prefs.haptics&&A(6),ut()}),x?.addEventListener("click",C=>{let N=C.target.closest("[data-trait-kind]");N&&(n.ui.traitKind=N.dataset.traitKind,n.ui.traitLimit=12,n.prefs.haptics&&A(6),ut())}),M?.addEventListener("click",C=>{C.target.closest("[data-trait-more]")?(n.ui.traitLimit+=12,ut()):C.target.closest("[data-trait-reset]")&&(n.ui.traitKind="regular",n.ui.traitQuery="",n.ui.traitLimit=12,ut())}),$(),ut()}function Ta(t){let e=n.itemById.get(t),a=n.snapshot,s=a?.items?.find(m=>m.id===t)||null;if(!e){w("未找到这件装备的信息",{tone:"warn"});return}let i=new Map((a?.units||[]).map(m=>[m.id,m])),r=(a?.itemHolders?.[t]||[]).map(m=>n.championById.get(m)).filter(Boolean).slice(0,6),l=(e.composition||[]).filter(Boolean),c=l.map(m=>n.catalog.items.find(h=>h.name===m)).filter(Boolean),p=s?.tier?`综合评级 ${s.tier} 级`:"当前范围样本较少",d=`
    <div class="item-sheet-top">
      <div class="item-sheet-icon">${P(t,{size:76})}</div>
      <div class="item-sheet-info">
        <div class="sheet-tag-row"><span class="cat-tag">${o(W[s?.category||e.category]||"装备")}</span>${s?I(s.tier):""}</div>
        <p>${o(p)}</p>
        ${s?`<span class="item-sheet-rank">${v(s.pickRate,1)} 登场率 <i></i> 均名 ${L(s.avgPlace,2)}</span>`:""}
      </div>
    </div>
    ${s?`<div class="sheet-kpis">
      <div><span>登顶率</span><b class="num">${v(s.winRate,1)}</b><small>第 1 名占比</small></div>
      <div><span>前四率</span><b class="num">${v(s.top4Rate,1)}</b><small>吃分率</small></div>
      <div><span>登场率</span><b class="num">${v(s.pickRate,1)}</b><small>携带频率</small></div>
      <div><span>平均名次</span><b class="num">${L(s.avgPlace,2)}</b><small>越低越好</small></div>
    </div>`:'<p class="panel-empty">当前筛选范围内这件装备的登场率过低，未纳入排行榜。</p>'}
    ${l.length?`<section class="sheet-section"><h4>合成路径</h4><div class="recipe-row">${l.map((m,h)=>{let f=c.find(g=>g.name===m);return`${h?'<span class="recipe-plus">+</span>':""}<span class="recipe-part">${f?P(f.id,{size:26}):""}<span>${o(m)}</span></span>`}).join("")}</div></section>`:""}
    ${e.desc?`<section class="sheet-section"><h4>装备效果</h4><p class="sheet-desc">${o(e.desc)}</p></section>`:""}
    <section class="sheet-section">
      <h4>热门携带英雄</h4>
      ${r.length?`<div class="holder-list">${r.map(m=>{let h=i.get(m.id);return`<a class="holder-row" href="#/hero/${encodeURIComponent(m.id)}">
                  <span class="holder-avatar cost-ring-${m.cost}"><img src="${o(m.asset)}" width="40" height="40" alt="" loading="lazy" decoding="async"></span>
                  <span class="holder-info"><b>${o(m.name)}</b><small>${m.traits.slice(0,2).map(o).join(" · ")}</small></span>
                  <span class="holder-stats">${h?`<b class="num">${v(h.top4Rate,1)}</b><small>前四率</small>`:`<small>${m.cost} 费</small>`}</span>
                  ${u("chevronRight",15,"muted-ico")}
                </a>`}).join("")}</div>`:'<p class="panel-empty">暂无热门携带英雄数据。</p>'}
    </section>
    <p class="sheet-note">${u("info",13)} 数据基于 MetaTFT 公开聚合结果；装备强度与英雄、阵容搭配相关，请结合实战阵容选择。</p>`;T({title:e.name,subtitle:`${W[s?.category||e.category]||"装备"} · ${a?.filter?.rankLabel||""} ${a?.filter?.daysLabel||""}`,html:d,className:"item-sheet",onMount({body:m,close:h}){m.addEventListener("click",f=>{f.target.closest("a[href]")&&h()})}})}function Ba(t){let e=n.traitById.get(t),a=n.snapshot;if(!e){w("未找到这个羁绊的信息",{tone:"warn"});return}let s=(a?.traits||[]).filter(p=>p.id===t).sort((p,d)=>p.tierIndex-d.tierIndex),i=(a?.traitSummary||[]).find(p=>p.id===t),r=n.championsByTrait.get(t)||[],l=s.length?`<div class="tier-table" role="table" aria-label="各激活档位的表现">
        <div class="tier-row tier-row-head" role="row"><span>档位</span><span>前四率</span><span>登顶率</span><span>均名</span><span>登场率</span></div>
        ${s.map(p=>`<div class="tier-row ${i?.tierKey===p.tierKey?"is-best":""} ${p.reliable===!1?"is-low-sample":""}" role="row">
            <span><b>${p.isUnique?"独特":`${p.units||"—"} 人`}</b>${i?.tierKey===p.tierKey?"<small>最佳</small>":p.reliable===!1?"<small>样本少</small>":""}</span>
            <span class="num">${v(p.top4Rate,1)}</span>
            <span class="num">${v(p.winRate,1)}</span>
            <span class="num">${L(p.avgPlace,2)}</span>
            <span class="num">${v(p.pickRate,1)}</span>
          </div>`).join("")}
      </div>
      <p class="sheet-note sheet-note-inline">${u("info",13)} 仅将登场率不低于 0.1% 的档位纳入“最佳档位”评选，避免极小样本造成误判；样本少的档位仍列在上表中供参考。</p>`:'<p class="panel-empty">当前数据源暂未提供这个羁绊的档位统计。</p>',c=`
    <div class="trait-sheet-top">
      <div class="trait-sheet-icon"><img src="${o(e.icon)}" width="54" height="54" alt="" loading="lazy" decoding="async"></div>
      <div class="trait-sheet-info">
        <div class="sheet-tag-row">${i?I(i.tier):""}<span class="cat-tag">${i?.isUnique?"独特羁绊":i?`最佳 ${i.units||"—"} 人档位`:"羁绊"}</span></div>
        <p>${i?`前四率 ${v(i.top4Rate,1)} · 登顶率 ${v(i.winRate,1)}`:"查看羁绊效果与可选英雄"}</p>
      </div>
    </div>
    ${e.desc?`<section class="sheet-section"><h4>羁绊效果</h4><p class="sheet-desc">${o(e.desc)}</p><p class="sheet-note sheet-note-inline">${u("info",13)} 文案为数据源中文简介中的效果描述，具体数值与档位加成以游戏内为准。</p></section>`:""}
    <section class="sheet-section"><h4>各档位表现</h4>${l}</section>
    <section class="sheet-section">
      <h4>可入选英雄 <small>${r.length} 位</small></h4>
      ${r.length?`<div class="holder-grid">${r.map(p=>{let d=n.championById.get(p);return`<a class="holder-chip" href="#/hero/${encodeURIComponent(p)}"><img src="${o(d.asset)}" width="36" height="36" alt="" loading="lazy" decoding="async"><span>${o(d.name)}</span><small class="num">${d.cost} 费</small></a>`}).join("")}</div>`:'<p class="panel-empty">当前赛季没有找到属于这个羁绊的英雄。</p>'}
    </section>
    <p class="sheet-note">${u("info",13)} “最佳档位”是各激活档位中综合强度最高的一档，并不代表每局都应强追高人口羁绊。</p>`;T({title:e.name,subtitle:i?i.isUnique?`独特羁绊 · 综合评级 ${i.tier} 级`:`最佳 ${i.units||"—"} 人档位 · 综合评级 ${i.tier} 级`:"羁绊详情",html:c,className:"trait-sheet",onMount({body:p,close:d}){p.addEventListener("click",m=>{m.target.closest("a[href]")&&d()})}})}var Na="yishi:v1:planner";var An=/^YS1-([0-9a-f]{8})-([A-Za-z0-9_-]+)$/,le=[3,2,4,1,5,0,6],Ie=[...le.map(t=>t),...le.map(t=>7+t)],Re=[...le.map(t=>21+t),...le.map(t=>14+t)],Tn=[...Ie,...Re],ce={value:null};function Me(t){return t?t instanceof Map?[...t.values()]:Object.values(t):[]}function Ft(t,e){return t?t instanceof Map?t.has(e):Object.prototype.hasOwnProperty.call(t,e):!0}function gt(t,e){if(t)return t instanceof Map?t.get(e):t[e]}function Pa(t){let e=2166136261;for(let a=0;a<t.length;a+=1)e^=t.charCodeAt(a),e=Math.imul(e,16777619)>>>0;return(e>>>0).toString(16).padStart(8,"0")}function Bn(t){let e=new TextEncoder().encode(t),a="";for(let s of e)a+=String.fromCharCode(s);return btoa(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}function Nn(t){let e=t.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-t.length%4)%4),a=atob(e),s=Uint8Array.from(a,i=>i.charCodeAt(0));return new TextDecoder().decode(s)}function Ee(t){let e=ct(t),a={v:1,n:e.name,c:e.sourceCompId||void 0,u:e.units.map(i=>[i.id,i.cell,i.star,i.items])},s=Bn(JSON.stringify(a));return`YS1-${Pa(s)}-${s}`}function Ae(t,e=null){let a=String(t||"").trim();if(a.length>6e3)throw new Error("站位码过长，可能不是弈势站位码");let s=a.match(An);if(!s)throw new Error("站位码格式不正确，应以 YS1- 开头并包含完整校验段");let[,i,r]=s;if(Pa(r)!==i)throw new Error("站位码校验失败，可能复制不完整或被修改");let l;try{l=JSON.parse(Nn(r))}catch{throw new Error("站位码内容无法解码，请确认复制完整")}if(!l||l.v!==1||!Array.isArray(l.u))throw new Error("不支持的站位码版本或内容");let c={name:l.n||"导入的阵容",sourceCompId:l.c||null,units:l.u.map(d=>Array.isArray(d)?{id:String(d[0]||""),cell:Number(d[1]),star:Number(d[2]||2),items:Array.isArray(d[3])?d[3].map(String):[]}:d)},p=ct(c,e);if(!p.units.length)throw new Error("站位码里没有当前赛季可用的英雄");return p}function Qt(t="我的阵容"){return{id:null,name:t,units:[],sourceCompId:null,updatedAt:Date.now()}}function yt(t){return{id:t?.id||null,name:t?.name||"我的阵容",sourceCompId:t?.sourceCompId||null,updatedAt:t?.updatedAt||Date.now(),units:(t?.units||[]).map(e=>({id:e.id,cell:e.cell,star:e.star,items:[...e.items||[]]}))}}function Pn(t){if(!t)return!1;let e=Number(t.stats?.range);if(Number.isFinite(e)&&e<=1)return!0;let a=`${t.role||""} ${t.roleLabel||""}`.toLowerCase();return/tank|fighter|bruiser|juggernaut|guardian|warden|sentinel|vanguard|protector|前排|坦克|战士|护卫|格斗|主宰/.test(a)}function Fa(t,e){return(Pn(t)?Ie.concat(Re):Re.concat(Ie)).find(s=>!e.has(s))}function Fn(t,e){let a=new Map,s=new Set;for(let i of t){let r=gt(e,i),l=Fa(r,s);if(l===void 0)break;s.add(l),a.set(i,l)}return a}function ct(t,e=null){let a=e?.championById||null,s=e?.itemById||null,i=String(t?.name||"我的阵容").trim().slice(0,30)||"我的阵容",r=[],l=new Set,c=new Set,p=null,d=()=>Tn.find(m=>!l.has(m));for(let m of Array.isArray(t?.units)?t.units:[]){let h=String(m?.id||"");if(!h||c.has(h)||!Ft(a,h))continue;if(r.length>=10)break;let f=Number(m?.cell);if((!Number.isInteger(f)||f<0||f>=28||l.has(f))&&(f=d(),f===void 0))break;let g=Math.min(3,Math.max(1,Math.round(Number(m?.star)||2))),$=[];for(let k of Array.isArray(m?.items)?m.items:[]){let b=String(k);if(!(!b||$.includes(b)||!Ft(s,b))&&($.push(b),$.length>=3))break}l.add(f),c.add(h),r.push({id:h,cell:f,star:g,items:$})}return r.sort((m,h)=>m.cell-h.cell),{id:typeof t?.id=="string"?t.id.slice(0,60):null,name:i,units:r,sourceCompId:typeof t?.sourceCompId=="string"?t.sourceCompId.slice(0,40):null,updatedAt:Number.isFinite(t?.updatedAt)?t.updatedAt:Date.now()}}function Te(t,e){let a=e?.championById||null,s=e?.itemById||null,i=(t?.units||[]).filter(p=>Ft(a,p)).slice(0,10),r=Fn(i,a),l=new Map;for(let p of t?.builds||[]){if(!p?.unitId||l.has(p.unitId))continue;let d=(p.itemIds||[]).filter(m=>Ft(s,m)).slice(0,3);l.set(p.unitId,d)}let c=new Set(Array.isArray(t?.avgStars)?t.avgStars:[]);return ct({name:t?.title||"来自阵容雷达",sourceCompId:t?.id||null,units:i.map(p=>({id:p,cell:r.get(p),star:c.has(p)?3:2,items:l.get(p)||[]}))},e)}function Be(t,e,a){let s=yt(t);if(s.units.length>=10)return{board:s,added:!1,reason:"full"};if(s.units.some(c=>c.id===e))return{board:s,added:!1,reason:"duplicate"};let i=gt(a?.championById,e);if(!i)return{board:s,added:!1,reason:"missing"};let r=new Set(s.units.map(c=>c.cell)),l=Fa(i,r);return l===void 0?{board:s,added:!1,reason:"full"}:(s.units.push({id:e,cell:l,star:2,items:[]}),s.updatedAt=Date.now(),{board:ct(s,a),added:!0,cell:l})}function Ne(t,e,a){let s=yt(t);if(!Number.isInteger(a)||a<0||a>=28)return s;let i=s.units.find(l=>l.id===e);if(!i)return s;let r=s.units.find(l=>l.cell===a);return r&&r.id!==e&&(r.cell=i.cell),i.cell=a,s.updatedAt=Date.now(),s}function qn(t,e){if(!t||!(t.category==="emblem"||/Emblem/i.test(t.id||"")||(t.tags||[]).some(r=>/Emblem/i.test(r))))return null;let s=String(t.name||"").replace(/\s*(纹章|徽章|之徽|之冕)\s*$/,"").trim();for(let r of Me(e))if(r?.id&&(r.name===s||r.name===t.name))return r.id;let i=String(t.id||"").replace(/_Emblem$/i,"").toLowerCase();for(let r of Me(e))if(r?.id&&r.id.toLowerCase()===i)return r.id;return null}function de(t,e){let a=e?.championById||null,s=e?.itemById||null,i=e?.traitById||null,r=new Map,l=(d,m,h)=>{if(!d||!Ft(i,d))return;let f=r.get(d);f||(f={id:d,count:0,units:[],emblems:[]},r.set(d,f)),f.count+=1,h?f.emblems.push(m):f.units.push(m)};for(let d of t?.units||[]){let m=gt(a,d.id);if(m){for(let h of m.traitIds||[])l(h,d.id,!1);for(let h of d.items||[])l(qn(gt(s,h),i),d.id,!0)}}let c=[...r.values()].map(d=>{let m=gt(i,d.id)||{id:d.id,name:d.id,tiers:[]},h=[...m.tiers||[]].sort((b,y)=>Number(b.minUnits)-Number(y.minUnits)),f=-1;for(let b=0;b<h.length;b+=1)d.count>=Number(h[b].minUnits)&&(f=b);let g=f>=0?h[f]:null,$=f+1<h.length?h[f+1]:null,k=!!(m.id&&/_UniqueTrait/i.test(m.id))||h.length===1&&Number(h[0].minUnits)===1;return{id:d.id,name:m.name||d.id,icon:m.icon||"",count:d.count,units:d.units,emblems:d.emblems,tiers:h.map((b,y)=>({minUnits:Number(b.minUnits),style:Number(b.style)||1,active:y===f})),activeStyle:g?Number(g.style)||1:0,activeMin:g?Number(g.minUnits):0,nextMin:$?Number($.minUnits):null,nextStyle:$?Number($.style)||1:null,missing:$?Math.max(0,Number($.minUnits)-d.count):null,isUnique:k}}),p=d=>d.activeStyle?d.isUnique?7:{5:6,3:5,1:4,4:6}[d.activeStyle]||4:d.count>0?1:0;return c.sort((d,m)=>p(m)-p(d)||m.count-d.count||d.name.localeCompare(m.name,"zh-CN"))}function qa(t,e,a,s=4){let i=a?.championById||null,r=a?.traitById||null,l=new Set((e?.units||[]).map(p=>p.id)),c=[];for(let p of t||[]){if(p.isUnique||!p.nextMin||!p.missing||p.missing<1||p.missing>3)continue;let d=gt(r,p.id),m=Me(i).filter(h=>h&&!l.has(h.id)&&(h.traitIds||[]).includes(p.id)).sort((h,f)=>(Number(h.cost)||0)-(Number(f.cost)||0)||String(h.name).localeCompare(String(f.name),"zh-CN")).slice(0,4);m.length&&c.push({trait:p,missing:p.missing,candidates:m})}return c.sort((p,d)=>p.missing-d.missing||(Number(p.trait.nextMin)||0)-(Number(d.trait.nextMin)||0)).slice(0,s)}function _a(t,e,a,s=3){let i=(t?.units||[]).map(p=>p.id),r=new Set(i);if(!r.size)return[];let l=new Set(de(t,a).filter(p=>p.activeStyle>0).map(p=>p.id)),c=[];for(let p of e?.comps||[]){let d=(p.units||[]).filter(y=>Ft(a?.championById,y));if(!d.length)continue;let m=d.filter(y=>r.has(y)).length;if(!m)continue;let h=m/d.length,f=m/r.size,g=new Set((p.traits||[]).map(y=>y.id)),$=[...g].filter(y=>l.has(y)),k=g.size?$.length/g.size:0,b=.55*h+.3*f+.15*k;c.push({comp:p,score:b,overlap:m,coverage:h,retention:f,sharedTraitIds:$,missing:d.filter(y=>!r.has(y)),extra:i.filter(y=>!d.includes(y))})}return c.sort((p,d)=>d.score-p.score||(d.comp.top4Rate||0)-(p.comp.top4Rate||0)).slice(0,s)}function Ha(t,e){let a=ct(t,e),s=[`弈势 · 阵容工坊｜${a.name}`,`人口：${a.units.length}/10`],i=a.units.slice().sort((l,c)=>l.cell-c.cell).map(l=>{let c=gt(e?.championById,l.id),p=(l.items||[]).map(d=>gt(e?.itemById,d)?.name||d).join("、");return`· ${"★".repeat(l.star)} ${c?.name||l.id}${p?`｜${p}`:""}`});i.length&&s.push("英雄：",...i);let r=de(a,e).filter(l=>l.activeStyle>0);return r.length&&s.push("羁绊：",...r.map(l=>`· ${l.name} ${l.count}（${l.isUnique?"独特":`${l.nextMin?`${l.activeMin}/${l.nextMin} · `:""}${pe(l.activeStyle)}`}）`)),s.push(`站位码：${Ee(a)}`),s.join(`
`)}function pe(t){return{1:"铜",3:"银",5:"金",6:"棱彩",4:"独特"}[Number(t)]||""}function Da(){try{if(typeof localStorage<"u")return localStorage}catch{}return null}function Yt(){let t=Da(),e=ce.value;if(t)try{e=t.getItem(Na)}catch{e=ce.value}if(!e)return{version:1,draft:null,boards:[],sourceKey:null};try{let a=JSON.parse(e);return{version:1,draft:a?.draft&&typeof a.draft=="object"?a.draft:null,boards:Array.isArray(a?.boards)?a.boards.filter(s=>s&&typeof s=="object").slice(0,20):[],sourceKey:typeof a?.sourceKey=="string"?a.sourceKey.slice(0,520):null}}catch{return{version:1,draft:null,boards:[],sourceKey:null}}}function Pe(t){let e={version:1,draft:t.draft||null,boards:Array.isArray(t.boards)?t.boards.slice(0,20):[],sourceKey:typeof t.sourceKey=="string"?t.sourceKey.slice(0,520):null};ce.value=JSON.stringify(e);let a=Da();if(!a)return e;try{a.setItem(Na,ce.value)}catch{}return e}function Oa(){return Yt()}function qt(t,e=void 0){let a=Yt();return a.draft=yt(t),e!==void 0&&(a.sourceKey=e?String(e).slice(0,250):null),Pe(a).draft}function _t(){return Yt().boards.map(t=>yt(t))}function ja(t){let e=Yt(),a=yt(t);a.id||(a.id=`p${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`),a.updatedAt=Date.now();let s=e.boards.findIndex(i=>i.id===a.id);return s>=0&&e.boards.splice(s,1),e.boards.unshift(a),e.boards=e.boards.slice(0,20),e.draft=yt(a),Pe(e),yt(a)}function Ua(t){let e=Yt();return e.boards=e.boards.filter(a=>a.id!==t),Pe(e),e.boards.map(a=>yt(a))}var Z="1.2.0",he="yishi-live/yishi-tft-live",Ga=`https://api.github.com/repos/${he}/releases/latest`,ue=`https://github.com/${he}/releases`,_n=`https://github.com/${he}`,za=!1;function Va(t){return String(t||"0").trim().replace(/^v/i,"").split(/[.\-+]/).map(e=>parseInt(e,10)||0)}function Fe(t,e){let a=Va(t),s=Va(e),i=Math.max(a.length,s.length);for(let r=0;r<i;r+=1)if((a[r]||0)!==(s[r]||0))return(a[r]||0)>(s[r]||0);return!1}function me(t){let e=String(t||"");return/^https:\/\/github\.com\//.test(e)?e:ue}function Qa(t){return String(t||"").replace(/```[\s\S]*?```/g," ").replace(/[#>*_`\[\]()!-]+/g," ").replace(/\s+/g," ").trim().slice(0,420)}function Hn(){return`
  <section class="me-card update-card" aria-labelledby="update-heading">
    <div class="me-card-head">
      <div><div class="eyebrow">APP UPDATE</div><h2 id="update-heading">应用更新</h2></div>
      <span class="cat-tag">v${o(Z)}</span>
    </div>
    <button class="setting-row setting-button" type="button" data-me-update>
      <span class="setting-ico">${u("refresh",18)}</span>
      <span class="setting-text"><b>检查更新</b><small>从 GitHub Releases 检查最新版本并获取新 APK</small></span>
      <span class="setting-value">检查 ${u("chevronRight",14)}</span>
    </button>
    <label class="setting-row">
      <span class="setting-ico">${u("sparkles",18)}</span>
      <span class="setting-text"><b>启动时检查更新</b><small>默认开启：每次启动弹出开屏提示，可勾选「下次不再提示」</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="updateStartupPrompt" ${n.prefs.updateStartupPrompt!==!1?"checked":""}>
      <span class="switch" aria-hidden="true"></span>
    </label>
  </section>`}function Dn(){let t=n.snapshot,e=n.favorites.units.length+n.favorites.comps.length,a=n.standalone;return`
  <section class="profile-card" aria-label="本地档案">
    <div class="profile-main">
      <div class="profile-avatar">${Nt(46)}</div>
      <div class="profile-info">
        <div class="eyebrow">LOCAL PROFILE</div>
        <h2>本地弈士</h2>
        <p>${a?"已作为应用运行 · 数据仅保存在本机":"无需登录 · 收藏与偏好只保存在这台设备"}</p>
      </div>
      <span class="profile-live">${ht(t)}</span>
    </div>
    <div class="profile-stats">
      <div><b class="num">${e}</b><span>收藏</span></div>
      <div><b class="num">${n.compare.length}</b><span>待对比</span></div>
      <div><b class="num">${n.favorites.units.length}</b><span>收藏英雄</span></div>
      <div><b class="num">${n.favorites.comps.length}</b><span>收藏阵容</span></div>
    </div>
  </section>`}function On(){let t=n.compare.map(e=>n.championById.get(e)).filter(Boolean);return t.length?`
  <section class="me-card compare-card">
    <div class="me-card-head"><div><div class="eyebrow">VERSUS</div><h2>英雄对比 <small>${t.length} / 3</small></h2></div><a class="text-link" href="#/compare">详情 ${u("arrowRight",13)}</a></div>
    <div class="compare-strip">
      ${t.map(e=>`<div class="compare-chip">
          <a href="#/hero/${encodeURIComponent(e.id)}" aria-label="查看 ${o(e.name)}"><img src="${o(e.asset)}" width="46" height="46" alt="" loading="lazy" decoding="async"><span>${o(e.name)}</span></a>
          <button type="button" class="chip-x" data-me-remove-compare="${o(e.id)}" aria-label="从对比中移除 ${o(e.name)}">${u("close",13)}</button>
        </div>`).join("")}
      ${t.length<3?`<a class="compare-add" href="#/compare">${u("plus",18)}<span>添加英雄</span></a>`:""}
    </div>
    <a class="btn btn-primary full-btn" href="#/compare">${u("compare",17)} ${t.length>=2?"查看并排对比":"继续添加英雄并对比"}</a>
  </section>`:`
    <section class="me-card compare-card">
      <div class="me-card-head"><div><div class="eyebrow">VERSUS</div><h2>英雄对比</h2></div>${u("compare",20,"muted-ico")}</div>
      <p class="me-card-desc">把 2–3 位英雄放在一起，对比登顶率、前四率、登场率与出装。选人不再凭感觉。</p>
      <a class="btn btn-soft full-btn" href="#/compare">${u("plus",16)} 选择英雄开始对比</a>
    </section>`}function jn(){let t=_t().length;return`
  <section class="me-card compare-card planner-me-card">
    <div class="me-card-head"><div><div class="eyebrow">TEAM PLANNER</div><h2>阵容工坊</h2></div>${u("layers",20,"muted-ico")}</div>
    <p class="me-card-desc">摆自己的 4×7 站位板、配装备、升星，实时看羁绊与纹章；还能根据手里的英雄匹配最契合的阵容。本机保存、可分享中文站位码。</p>
    <div class="planner-me-stats"><span><b class="num">${t}</b><small>本机阵容板</small></span><span><b>离线可用</b><small>不登录 · 不上传</small></span></div>
    <a class="btn btn-primary full-btn" href="#/planner">${u("layers",17)} 打开阵容工坊 ${u("arrowRight",14)}</a>
  </section>`}function Un(){let t=window.__YISHI_LOCAL_MODE__?"":' target="_blank" rel="noopener noreferrer"';return`
  <section class="me-card star-card" aria-labelledby="star-heading">
    <div class="me-card-head">
      <div><div class="eyebrow">OPEN SOURCE · GITHUB</div><h2 id="star-heading">喜欢弈势？去 GitHub 点个 Star</h2></div>
      <span class="star-card-medal" aria-hidden="true">${et("star",20)}</span>
    </div>
    <p class="me-card-desc">弈势是公开源码的独立项目。点一颗 Star，能让更多人看到它，也方便你关注后续更新与反馈问题。</p>
    <a class="btn btn-primary full-btn star-cta" href="${_n}"${t} aria-label="去 GitHub 为弈势点 Star">${et("star",17)} 去 GitHub 点 Star ${u("external",14)}</a>
    <p class="sheet-note">${u("info",13)} 点击后会打开 GitHub 仓库；安装版会交给系统浏览器，不会上传你的设备数据。</p>
  </section>`}function Ya(){let t=n.ui.meFavTab==="comps"?"comps":"units",e=n.snapshot;if(t==="units"){let s=n.favorites.units.filter(i=>n.championById.has(i));return s.length?`<div class="fav-list">${s.map(i=>{let r=n.championById.get(i),l=e.units.find(c=>c.id===i);return`<article class="fav-row">
          <a class="fav-row-main" href="#/hero/${encodeURIComponent(i)}">
            <span class="fav-avatar cost-ring-${r.cost}"><img src="${o(r.asset)}" width="46" height="46" alt="" loading="lazy" decoding="async"></span>
            <span class="fav-info"><b>${o(r.name)}</b><small>${r.traits.slice(0,2).map(o).join(" · ")} · ${r.cost} 费</small></span>
            <span class="fav-stat">${l?`<b class="num">${v(l.winRate,1)}</b><small>登顶率</small>`:"<small>当前范围暂无</small>"}</span>
          </a>
          <button class="icon-btn fav-row-remove" type="button" data-me-remove-fav="units" data-id="${o(i)}" aria-label="取消收藏 ${o(r.name)}">${et("star",18)}</button>
        </article>`}).join("")}</div>`:O({iconName:"star",title:"还没有收藏英雄",text:"在英雄榜或英雄详情页点星标，常看的英雄就会出现在这里。",actionHtml:'<a class="btn btn-soft" href="#/heroes">去英雄榜看看</a>'})}let a=n.favorites.comps;return a.length?`<div class="fav-list">${a.map(s=>{let i=e.comps.find(l=>l.id===s),r=i?`${i.leveling} · ${i.units.length} 人`:"当前筛选范围暂无该阵容";return`<article class="fav-row">
        <a class="fav-row-main" href="${i?`#/comp/${encodeURIComponent(s)}`:"#/comps"}">
          <span class="fav-avatar fav-avatar-comp">${i?I(i.tier):u("comps",20)}</span>
          <span class="fav-info"><b>${o(i?.title||`收藏的阵容 #${s}`)}</b><small>${o(r)}</small></span>
          <span class="fav-stat">${i?`<b class="num">${v(i.top4Rate,1)}</b><small>前四率</small>`:"<small>—</small>"}</span>
        </a>
        <button class="icon-btn fav-row-remove" type="button" data-me-remove-fav="comps" data-id="${o(s)}" aria-label="取消收藏阵容">${et("star",18)}</button>
      </article>`}).join("")}</div>`:O({iconName:"star",title:"还没有收藏阵容",text:"在阵容详情页点星标，看到想试的阵容先存起来。",actionHtml:'<a class="btn btn-soft" href="#/comps">去阵容雷达</a>'})}function zn(){let t=n.standalone;return`
  <section class="me-card install-card" id="install-card">
    <div class="install-card-top">
      <div class="install-card-icon">${u("download",22)}</div>
      <div><div class="eyebrow">APP MODE</div><h2>${t?"已安装为应用":"把弈势装进手机"}</h2><p class="me-card-desc">${t?"当前正以全屏独立窗口运行，桌面启动更顺手。":"添加到主屏幕，像原生 App 一样全屏启动，支持离线缓存最近快照。"}</p></div>
    </div>
    <div class="install-card-actions">
      <button class="btn btn-primary full-btn" type="button" data-me-install>${u(t?"check":"download",17)} ${t?"正在应用模式运行":n.installPrompt?"立即安装到手机":"查看安装方法"}</button>
      <button class="btn btn-soft full-btn" type="button" data-me-share>${u("qr",17)} 扫码在手机上打开 / 分享给好友</button>
    </div>
  </section>`}function Vn(){let t=Tt();return`
  <section class="me-card prefs-card">
    <div class="me-card-head"><div><div class="eyebrow">PREFERENCES</div><h2>偏好设置</h2></div></div>
    <button class="setting-row setting-button" type="button" data-action="open-filter">
      <span class="setting-ico">${u("sliders",18)}</span>
      <span class="setting-text"><b>默认数据范围</b><small>段位与时间窗口，全站榜单联动</small></span>
      <span class="setting-value">${o(t.rank)} · ${o(t.days)} ${u("chevronRight",14)}</span>
    </button>
    <label class="setting-row">
      <span class="setting-ico">${u("bolt",18)}</span>
      <span class="setting-text"><b>自动同步实时更新</b><small>服务端数据更新后自动刷新当前页面</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="autoRefresh" ${n.prefs.autoRefresh?"checked":""}>
      <span class="switch" aria-hidden="true"></span>
    </label>
    <label class="setting-row">
      <span class="setting-ico">${u("target",18)}</span>
      <span class="setting-text"><b>触感反馈</b><small>在支持的手机上，切换筛选时给出轻微振动</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="haptics" ${n.prefs.haptics?"checked":""}>
      <span class="switch" aria-hidden="true"></span>
    </label>
  </section>`}function Kn(){let t=n.snapshot;return`
  <section class="me-card about-card">
    <div class="me-card-head"><div><div class="eyebrow">ABOUT THE DATA</div><h2>数据与关于</h2></div></div>
    <div class="about-grid">
      <div><span>数据来源</span><b>MetaTFT 公开聚合</b><small>非 Riot 官方 API</small></div>
      <div><span>当前版本</span><b>${o(t.patch.label)} · ${o(t.set.name)}</b><small>SET ${o(t.set.number)}</small></div>
      <div><span>更新频率</span><b>约每 5 分钟</b><small>最近同步 ${o(H(t.fetchedAt))}</small></div>
      <div><span>覆盖范围</span><b>${t.units.length} 英雄 · ${t.comps.length} 阵容</b><small>${t.items.length} 件装备 · ${t.traitSummary.length} 个羁绊</small></div>
    </div>
    <div class="about-actions">
      <button class="btn btn-soft btn-sm" type="button" data-action="open-info">${u("book",15)} 查看数据口径</button>
      <button class="btn btn-soft btn-sm" type="button" data-me-install-guide>${u("info",15)} PWA 安装说明</button>
      <button class="btn btn-ghost-danger btn-sm" type="button" data-me-clear>${u("trash",15)} 清除本地数据</button>
    </div>
    <p class="about-disclaimer">弈势是独立开发的第三方数据工具，与 Riot Games、MetaTFT 无隶属或背书关系。云顶之弈及相关素材版权归 Riot Games 所有。统计结果受样本、段位与时间范围影响，仅供上分参考。</p>
        <p class="about-version">弈势 v${o(Z)} · PWA · 为手机而作</p>
  </section>`}function Wa(){return`
  ${X({refresh:!0,search:!0})}
  <div class="view view-enter me-view">
    ${vt({eyebrow:`PROFILE · SET ${n.catalog.setNumber}`,title:"我的",lead:"收藏、对比与偏好，都只留在这台设备上。"})}
    ${_(n.snapshot)}
    ${Dn()}
    ${jn()}
    ${Un()}
    ${On()}
    <section class="me-card favorites-card" aria-labelledby="favorites-heading">
      <div class="me-card-head">
        <div><div class="eyebrow">BOOKMARKS</div><h2 id="favorites-heading">我的收藏</h2></div>
        <div class="mini-seg" role="tablist" aria-label="收藏类型">
          <button type="button" role="tab" class="${n.ui.meFavTab!=="comps"?"is-active":""}" aria-selected="${n.ui.meFavTab!=="comps"}" data-fav-tab="units">英雄 <small>${n.favorites.units.length}</small></button>
          <button type="button" role="tab" class="${n.ui.meFavTab==="comps"?"is-active":""}" aria-selected="${n.ui.meFavTab==="comps"}" data-fav-tab="comps">阵容 <small>${n.favorites.comps.length}</small></button>
        </div>
      </div>
      <div id="me-favorites-list">${Ya()}</div>
    </section>
    ${zn()}
    ${Hn()}
    ${Vn()}
    ${Kn()}
  </div>`}function Xa(){let t=n.snapshot,e=`
    <div class="info-sheet">
      ${window.__YISHI_LOCAL_MODE__?`<div class="notice notice-loading">${u("download",16)}<div><b>Android 独立安装版</b><span>当前页面运行在 APK 内：实时数据由手机直接向 MetaTFT 获取，再复用与网页版完全相同的归一化、阈值与缓存规则。不经过弈势服务器，所以不需要电脑或隧道；离线时自动回退到最近一次结果或内置种子。</span></div></div>`:""}
      <div class="info-block">
        <h3>${u("layers",16)} 数据从哪里来？</h3>
        <p>${window.__YISHI_LOCAL_MODE__?"所有统计来自 MetaTFT 的公开聚合接口。Android 安装版由 APK 内的数据层直接请求聚合接口，并在手机上完成统一口径、阈值过滤与本地缓存；页面本身仍然不直接跨域访问第三方，实时请求由 Android 原生拦截器转发。":"所有统计来自 MetaTFT 的公开聚合接口。弈势在服务端完成抓取、统一口径与缓存，浏览器只访问弈势自己的接口，不直接请求第三方，也不会触发跨域问题。"} MetaTFT 不是 Riot 官方 API，数据与口径以其实际返回为准。</p>
      </div>
      <div class="info-block">
        <h3>${u("target",16)} 四个核心指标</h3>
        <dl class="def-list">
          <div><dt>登顶率</dt><dd>第 1 名次数 ÷ 该英雄在统计范围内出现的总次数。例如 40.7% 意味着每次出现约有 40.7% 的概率拿到第一。</dd></div>
          <div><dt>前四率</dt><dd>第 1–4 名次数 ÷ 总出现次数，也就是常说的“吃分率”。</dd></div>
          <div><dt>登场率</dt><dd>该英雄出现次数 ÷ 统计范围对局数；装备、羁绊同理，使用各自的统计分母。</dd></div>
          <div><dt>平均名次</dt><dd>按第 1–8 名出现的频率加权平均。数值越低越好，例如 4.12 优于 4.50。</dd></div>
        </dl>
      </div>
      <div class="info-block">
        <h3>${u("sparkles",16)} 评级与强度分</h3>
        <p>综合分 = <b>45% 登顶率 + 35% 前四率 + 20% 平均名次分</b>（平均名次分 = (8 − 均名) ÷ 7）。按综合分从高到低排序后，S / A / B / C / D 分别对应前 10% / 30% / 60% / 85% / 其余。评级是<b>同组相对分位</b>，不是绝对胜率；筛选费用或类型后仍沿用全组评级，方便横向比较。</p>
      </div>
      <div class="info-block">
        <h3>${u("shield",16)} 样本与防误判</h3>
        <p>默认范围是铂金及以上、近 3 天，当前快照约 ${(t.sample/1e4).toFixed(0)} 万场对局。装备登场率低于 0.05% 时不纳入装备榜；羁绊各档位只有登场率不低于 0.1% 时才参与“最佳档位”评选，避免 21 人口羁绊、冷门纹章等极小样本造成虚高胜率。阵容仅保留样本量足够的聚类，低样本结果会随数据源刷新而变化。</p>
        <p>英雄详情中的“热门三件套”与“近 7 日平均名次走势”按需从单英雄详情接口加载：三件套跟随段位与时间范围，走势只有段位筛选生效（上游固定返回最近自然日）。单英雄详情管线的样本口径与列表页略有差异，胜率与名次请以列表快照为准，详情管线只用于观察趋势与出装组合。</p>
      </div>
      <div class="info-block">
        <h3>${u("clock",16)} 实时更新</h3>
        <p>${window.__YISHI_LOCAL_MODE__?"快照超过 5 分钟时，安装版会在后台由手机直接向 MetaTFT 获取最新数据，成功后通过本地事件立即刷新当前页面；也可以随时点右上角刷新按钮手动同步。上游暂时不可用或离线时，会继续展示最近一次结果/内置种子，并明确标记为缓存或离线快照。":"服务端每 5 分钟向 MetaTFT 请求最新快照，并通过 SSE 把更新推送到已打开的页面。浏览器每分钟也会轻量校对一次状态。上游暂时不可用时，会继续展示最近一次快照并明确标记。"}页面顶部时间“${o(H(t.updatedAt))} 更新”是数据源更新时间，不是打开页面的时间。</p>
      </div>
      <div class="info-block">
        <h3>${u("info",16)} 如何正确使用</h3>
        <p>高胜率英雄不等于每局都要硬玩：还要看装备、羁绊、来牌与对手。建议先用英雄榜找到版本强势棋子，再到英雄详情看适配阵容与核心出装，最后在阵容页核对成型人口与运营节奏。</p>
      </div>
    </div>`;T({title:"数据口径与说明",subtitle:`SET ${n.catalog.setNumber} · ${t.patch.label}`,html:e,className:"info-sheet-wrap"})}function Ka(){let t=`
    <div class="guide-steps">
      <div class="guide-step"><span class="step-num">1</span><div><b>Android：用 Chrome 或 Edge 打开</b><p>点击浏览器右上角菜单（⋮），选择 <b>“安装应用”</b> 或 <b>“添加到主屏幕”</b>，确认后桌面上会出现“弈势”图标。红米 K40 的 MIUI / HyperOS 也可在系统浏览器中寻找“添加到桌面”。</p></div></div>
      <div class="guide-step"><span class="step-num">2</span><div><b>iPhone：用 Safari 打开</b><p>点击底部 <b>分享</b> 按钮，向下选择 <b>“添加到主屏幕”</b>，再点右上角“添加”。</p></div></div>
      <div class="guide-step"><span class="step-num">3</span><div><b>为什么有时看不到“安装”？</b><p>完整的 PWA 安装与离线能力需要 <b>HTTPS</b>（或 localhost）。通过局域网 <code>http://192.168.x.x</code> 打开时可以正常查看实时数据，但浏览器不会把它当作可安装应用。请使用公网 HTTPS 地址，或在电脑上运行项目附带的隧道脚本后扫码打开。</p></div></div>
      <div class="guide-step"><span class="step-num">4</span><div><b>安装之后</b><p>从桌面“弈势”启动会以全屏独立窗口运行，界面适配了刘海 / 挖孔安全区。最近一次快照会缓存到本地，网络暂时中断时仍可查看，恢复后会自动更新。</p></div></div>
    </div>
    <p class="sheet-note">${u("info",13)} 安装入口由浏览器决定；若当前页面没有出现安装提示，按上面的手动路径操作即可。</p>`;T({title:"把弈势安装到手机",subtitle:"PWA · 全屏启动 · 离线快照",html:t,className:"guide-sheet"})}async function Gn(){if(window.__YISHI_LOCAL_MODE__){T({title:"分享弈势",subtitle:"Android 独立安装版",className:"share-sheet share-local",html:`
        <div class="apk-share-card">
          <div class="apk-share-hero">
            <span class="apk-share-ico">${u("download",28)}</span>
            <div><h3>已经装在手机里了</h3><p>当前是独立 APK：页面、数据规则与 12 个范围的离线种子都内置在安装包中，不需要电脑，也不需要保持公网隧道。</p></div>
          </div>
          <div class="apk-share-row"><span class="setting-ico">${u("share",18)}</span><div><b>把应用分享给好友</b><small>把安装包 APK 发给对方，允许“安装未知应用”后即可安装；在「我的 → 检查更新」可查看最新版；数据会由对方的手机直接更新。</small></div></div>
          <div class="apk-share-row"><span class="setting-ico">${u("bolt",18)}</span><div><b>实时更新</b><small>打开应用后会自动从手机网络获取最新 MetaTFT 数据；离线或网络不稳时使用最近一次结果或内置种子。</small></div></div>
          <div class="apk-share-row"><span class="setting-ico">${u("share",18)}</span><div><b>分享单页数据</b><small>在英雄、阵容详情底部点「分享」，即可复制当前数据文案发给好友。</small></div></div>
        </div>`});return}T({title:"扫码在手机上打开",subtitle:"同一 Wi‑Fi 可直接访问；公网 HTTPS 地址可安装为应用",html:'<div class="share-loading"><span class="spinner"></span>正在生成二维码…</div>',className:"share-sheet"});let t;try{t=await ra()}catch{t=null}let e=document.querySelector("#sheet-root .share-sheet .sheet-body");if(!e)return;let a=location.hostname,s=a==="localhost"||a==="127.0.0.1"||a==="::1"||a==="[::1]",i=t?.lanUrls?.find(h=>h.recommended)||t?.lanUrls?.[0]||null,r=location.origin+"/",l=t?.currentQrSvg||null,c="任何网络下扫这个二维码都能打开（由当前访问地址生成）。";t?.publicUrl?(r=t.publicUrl,l=t.publicQrSvg||null,c="公网 HTTPS 临时地址：手机在任何网络下都能打开，可直接安装为应用；电脑上的隧道窗口保持开启时有效。"):s&&i&&(r=i.url,l=i.qrSvg,c=`手机与电脑连接同一个 Wi‑Fi，扫码或输入地址。当前接口识别到 ${i.interface} 网卡。`);let p=(t?.lanUrls||[]).filter(h=>h.url!==r&&(s||!!t?.publicUrl||h.address===a)),d=r.startsWith("https://"),m=/^http:\/\/(localhost|127\.0\.0\.1)/.test(r);e.innerHTML=`
    <div class="share-primary">
      <div class="qr-box">${l||`<div class="qr-missing">${u("qr",48)}<span>二维码暂不可用</span></div>`}</div>
      <div class="share-primary-text">
        <span class="cat-tag">${r.startsWith("https://")?"HTTPS · 可安装 PWA":"手机访问地址"}</span>
        <code class="share-url">${o(r)}</code>
        <button class="btn btn-primary btn-sm" type="button" data-share-copy="${o(r)}">${u("share",15)} 复制链接</button>
      </div>
    </div>
    <p class="share-hint">${o(c)}</p>
    ${!d&&!m?`<div class="notice notice-warn">${u("info",16)}<div><b>当前是 HTTP 局域网地址</b><span>实时查看没问题，但浏览器不会提供 PWA 安装与离线能力。要安装成应用，请使用 HTTPS 公网地址（可运行项目里的隧道脚本），或在电脑本机的 localhost 上安装。</span></div></div>`:""}
    ${p.length?`<section class="sheet-section share-other"><h4>其他可用地址</h4>${p.map(h=>`<div class="share-other-row"><span><b>${o(h.url)}</b><small>${o(h.interface)}${h.virtual?" · 虚拟网卡":""}</small></span><button class="icon-btn" type="button" data-share-copy="${o(h.url)}" aria-label="复制 ${o(h.url)}">${u("share",16)}</button></div>`).join("")}</section>`:""}
    <p class="sheet-note">${u("info",13)} 局域网地址无法访问时，请检查电脑防火墙是否允许端口，并确认手机没有使用流量或访客 Wi‑Fi。需要公网访问时，可运行项目附带的 <code>start-tunnel.cmd</code> 获取临时 HTTPS 地址。</p>`,e.onclick=async h=>{let f=h.target.closest("[data-share-copy]");if(!f)return;let g=await Pt(f.dataset.shareCopy);w(g?"链接已复制":"复制失败，请长按链接手动复制",g?{iconName:"check"}:{tone:"warn"})}}async function Qn(){T({title:"检查更新",subtitle:`GitHub Releases · ${he}`,className:"update-sheet",html:'<div class="share-loading"><span class="spinner"></span>正在检查最新版本…</div>'});let t=new AbortController,e=setTimeout(()=>t.abort(),12e3),a=null,s="";try{let x=await fetch(Ga,{headers:{Accept:"application/vnd.github+json"},cache:"no-store",signal:t.signal});x.ok?a=await x.json():s=x.status===403?"GitHub API 暂时限流，请稍后再试，或直接打开 Releases 页面查看。":`GitHub 返回了 HTTP ${x.status}。`}catch(x){s=x?.name==="AbortError"?"检查更新超时，请确认网络连接后重试。":"无法连接 GitHub Releases，请检查网络后重试。"}finally{clearTimeout(e)}let i=document.querySelector("#sheet-root .update-sheet .sheet-body");if(!i)return;let r=!!window.__YISHI_LOCAL_MODE__,l=r?"":' target="_blank" rel="noopener noreferrer"';if(!a){i.innerHTML=`
      <div class="update-state is-error">
        <span class="update-state-ico">${u("wifiOff",22)}</span>
        <div><span class="cat-tag">CHECK FAILED</span><h3>暂时无法检查更新</h3><p>${o(s||"网络暂时不可用。")}</p></div>
      </div>
      <div class="update-actions">
        <a class="btn btn-soft full-btn" href="${o(ue)}"${l}>${u("external",15)} 打开 GitHub Releases</a>
      </div>
      <p class="sheet-note">${u("info",13)} 检查更新与启动开屏提示只读取 GitHub 的公开版本信息，不会上传任何设备信息。当前版本 v${o(Z)} 仍可正常使用。</p>`;return}let c=String(a.tag_name||"").replace(/^v/i,""),p=c?Fe(c,Z):!1,d=Array.isArray(a.assets)?a.assets:[],m=d.find(x=>/^yishi-tft-android-v.*\.apk$/i.test(x.name||""))||d.find(x=>/\.apk$/i.test(x.name||"")),h=me(m?.browser_download_url||a.html_url),f=me(a.html_url),g=Qa(a.body),$=a.published_at?new Date(a.published_at).toLocaleDateString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit"}):"",k=m&&Number(m.size)>0?`${(Number(m.size)/1048576).toFixed(2)} MB`:"",b=r&&Fe("1.0.3",Z),y=r?b?`数据影响：你当前是 v${Z}，升级到 v1.0.3 及之后会更换本地存储源（从 appassets 或随机端口改为 127.0.0.1:47870），旧收藏、对比与偏好不会迁移。请先记录重要收藏，再安装新版；不要先卸载旧版。`:"APK 下载会交给系统浏览器打开。从 v1.0.3 起使用固定回环端口 127.0.0.1:47870，后续同签名覆盖升级会保留本机收藏与偏好；若端口 47870 被其他应用占用而回退随机端口，该次会话的本地状态可能无法保留。安装包不需要电脑或隧道。":"网页 / PWA 版本由电脑上的弈势服务提供；如需脱离电脑使用，请下载 Android APK。检查更新与启动开屏提示只读取 GitHub 的公开版本信息，不会上传设备信息。";i.innerHTML=`
    <div class="update-state ${p?"is-new":""}">
      <span class="update-state-ico">${u(p?"bolt":"check",22)}</span>
      <div>
        <span class="cat-tag">${p?"发现新版本":"当前已是最新"}</span>
        <h3>v${o(c||"—")}${p?` <small>当前 v${o(Z)}</small>`:""}</h3>
        <p>${p?"新版本已发布到 GitHub Releases。":`你正在使用最新的 v${o(Z)}。`}</p>
      </div>
    </div>
    ${p&&g?`<div class="update-notes"><h4>更新内容</h4><p>${o(g)}${String(a.body||"").length>420?"…":""}</p></div>`:""}
    <div class="update-meta">
      ${m?`<span>APK ${o(k)}</span>`:"<span>Release 资产</span>"}
      ${$?`<span>${o($)}</span>`:""}
      <span>${r?"Android 安装版":"Web / PWA"}</span>
    </div>
    <div class="update-actions">
      ${p?`<a class="btn btn-primary full-btn" href="${o(h)}"${l}>${u("download",17)} 下载新版本 v${o(c)}</a>`:""}
      <a class="btn btn-soft full-btn" href="${o(f)}"${l}>${u("external",15)} 查看 Release 详情</a>
    </div>
    <p class="sheet-note">${u("info",13)} ${y}</p>`}async function Za(){if(za||n.prefs.updateStartupPrompt===!1||navigator.onLine===!1||navigator.webdriver&&localStorage.getItem("yishi:v1:test-startup-update")!=="1")return;za=!0,T({title:"开屏提示",subtitle:`弈势 v${Z} · 启动时自动检查更新`,className:"update-sheet startup-update-sheet",html:'<div class="share-loading"><span class="spinner"></span>正在检查新版本…</div>'});let t=new AbortController,e=setTimeout(()=>t.abort(),1e4),a=null,s="";try{let k=await fetch(Ga,{headers:{Accept:"application/vnd.github+json"},cache:"no-store",signal:t.signal});k.ok?a=await k.json():s=k.status===403?"GitHub API 暂时限流，请稍后再试，或直接打开 Releases 页面查看。":`GitHub 返回了 HTTP ${k.status}。`}catch(k){s=k?.name==="AbortError"?"检查更新超时，请确认网络连接后重试。":"无法连接 GitHub Releases，请检查网络后重试。"}finally{clearTimeout(e)}let i=document.querySelector("#sheet-root .startup-update-sheet .sheet-body");if(!i)return;let r=!!window.__YISHI_LOCAL_MODE__,l=r?"":' target="_blank" rel="noopener noreferrer"',c=a?String(a.tag_name||"").replace(/^v/i,""):"",p=c?Fe(c,Z):!1,d=Array.isArray(a?.assets)?a.assets:[],m=d.find(k=>/^yishi-tft-android-v.*\.apk$/i.test(k.name||""))||d.find(k=>/\.apk$/i.test(k.name||"")),h=me(m?.browser_download_url||a?.html_url),f=me(a?.html_url||ue),g=a?Qa(a.body):"",$="";if(!a)$=`<div class="update-state is-error"><span class="update-state-ico">${u("wifiOff",22)}</span><div><span class="cat-tag">CHECK FAILED</span><h3>暂时无法检查更新</h3><p>${o(s||"网络暂时不可用。")}</p></div></div>
      <div class="update-actions"><a class="btn btn-soft full-btn" href="${o(ue)}"${l}>${u("external",15)} 打开 GitHub Releases</a></div>`;else if(p){let k=m&&Number(m.size)>0?`${(Number(m.size)/1048576).toFixed(2)} MB`:"";$=`<div class="update-state is-new"><span class="update-state-ico">${u("bolt",22)}</span><div><span class="cat-tag">发现新版本</span><h3>v${o(c)} <small>当前 v${o(Z)}</small></h3><p>${r?"新版本已发布，下载后打开即可覆盖安装。":"新版本已发布到 GitHub Releases。"}</p></div></div>
      ${g?`<div class="update-notes"><h4>更新内容</h4><p>${o(g)}${String(a.body||"").length>420?"…":""}</p></div>`:""}
      <div class="update-meta"><span>APK ${o(k||"Release 资产")}</span><span>${r?"Android 安装版":"Web / PWA"}</span></div>
      <div class="update-actions"><a class="btn btn-primary full-btn" href="${o(h)}"${l}>${u("download",17)} 下载新版本 v${o(c)}</a><a class="btn btn-soft full-btn" href="${o(f)}"${l}>${u("external",15)} 查看 Release 详情</a></div>`}else $=`<div class="update-state"><span class="update-state-ico">${u("check",22)}</span><div><span class="cat-tag">当前已是最新</span><h3>v${o(Z)}</h3><p>启动检查完成，你正在使用最新版本。</p></div></div>
      <div class="update-actions"><a class="btn btn-primary full-btn" href="#/me" data-startup-go-me>${u("me",16)} 去「我的」看看</a></div>`;i.innerHTML=`${$}
    <p class="startup-update-guide">${u("info",13)} ${r?"安装引导：下载 APK 后点开并按系统提示覆盖安装；同签名会保留本机收藏、偏好与阵容草稿。":"使用引导：可随时在「我的 → 检查更新」再次查看；Android 用户可下载 APK 离线使用。"}</p>
    <label class="startup-update-check"><input type="checkbox" id="startup-update-never"> <span>下次不再提示</span></label>
    <div class="startup-update-actions"><button class="btn btn-soft full-btn" type="button" data-startup-close>稍后再说</button></div>
    <p class="sheet-note">${u("info",13)} 启动检查只读取 GitHub 的公开版本信息；关闭本提示不影响手动检查更新。勾选「下次不再提示」后可在「我的 → 应用更新」重新开启。</p>`,i.addEventListener("change",k=>{let b=k.target.closest("#startup-update-never");b&&(mt({updateStartupPrompt:!b.checked}),w(b.checked?"已设置：下次启动不再自动弹出":"已开启：每次启动仍会给出开屏提示"))}),i.addEventListener("click",k=>{k.target.closest("[data-startup-close]")?K():k.target.closest("[data-startup-go-me]")&&K()})}function Ja(t){let e=t.querySelector("#me-favorites-list");t.querySelector(".favorites-card .mini-seg")?.addEventListener("click",a=>{let s=a.target.closest("[data-fav-tab]");s&&(n.ui.meFavTab=s.dataset.favTab==="comps"?"comps":"units",t.querySelectorAll("[data-fav-tab]").forEach(i=>{let r=i.dataset.favTab===n.ui.meFavTab;i.classList.toggle("is-active",r),i.setAttribute("aria-selected",String(r))}),e&&(e.innerHTML=Ya()),n.prefs.haptics&&A(6))}),t.querySelector(".compare-card")?.addEventListener("click",a=>{let s=a.target.closest("[data-me-remove-compare]");s&&(se(s.dataset.meRemoveCompare),a.preventDefault(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})))}),t.querySelector(".favorites-card")?.addEventListener("click",a=>{let s=a.target.closest("[data-me-remove-fav]");if(!s)return;let i=s.dataset.meRemoveFav;(i==="units"||i==="comps")&&(ae(i,s.dataset.id),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})),w("已取消收藏"))}),t.querySelectorAll("[data-pref-toggle]").forEach(a=>{a.addEventListener("change",()=>{let s=a.dataset.prefToggle;(s==="autoRefresh"||s==="haptics"||s==="updateStartupPrompt")&&(mt({[s]:a.checked}),w(s==="autoRefresh"?a.checked?"已开启自动同步":"已关闭自动同步，仍可手动刷新":s==="haptics"?a.checked?"已开启触感反馈":"已关闭触感反馈":a.checked?"已开启启动更新提示":"已关闭启动更新提示，仍可手动检查更新"),s==="haptics"&&a.checked&&A(8),s==="autoRefresh"&&a.checked&&window.dispatchEvent(new CustomEvent("yishi:check-updates")))})}),t.querySelector("[data-me-install]")?.addEventListener("click",async()=>{if(n.standalone){w("当前已经在应用模式中运行");return}if(n.installPrompt){let a=n.installPrompt;n.installPrompt=null,a.prompt();try{(await a.userChoice)?.outcome==="accepted"?w("安装请求已发送，请按系统提示完成"):w("已取消安装，可随时再试")}catch{w("安装没有完成，可查看安装说明手动添加",{tone:"warn"})}}else Ka()}),t.querySelectorAll("[data-me-install-guide]").forEach(a=>a.addEventListener("click",Ka)),t.querySelector("[data-me-share]")?.addEventListener("click",Gn),t.querySelector("[data-me-update]")?.addEventListener("click",Qn),t.querySelector("[data-me-clear]")?.addEventListener("click",async()=>{if(await St({title:"清除本地数据？",message:"会清空这台设备上的收藏、对比、偏好与离线快照。不会影响实时数据源，也不会删除其他设备的数据。",confirmLabel:"清除并刷新",danger:!0})){ta();try{if("caches"in window){let s=await caches.keys();await Promise.all(s.map(i=>caches.delete(i)))}}catch{}w("本地数据已清除，正在重新加载…"),setTimeout(()=>location.reload(),500)}})}function Ht(t,e,a="max"){let s=t.map(i=>e(i)).filter(i=>Number.isFinite(i));return s.length?a==="max"?Math.max(...s):Math.min(...s):null}function Wn(t,e){return[...e.comps||[]].filter(a=>a.units.includes(t)).sort((a,s)=>s.score-a.score)[0]||null}function Xn(t,e,a=!0){if(!t)return`<button class="compare-slot compare-slot-empty" type="button" data-action="open-compare-picker" aria-label="添加第 ${e+1} 位对比英雄">${u("plus",22)}<span>添加英雄</span></button>`;let s=n.championById.get(t.id);return`<div class="compare-slot compare-slot-filled cost-ring-${s.cost}">
    <a href="#/hero/${encodeURIComponent(t.id)}" aria-label="查看 ${o(s.name)} 详情">
      <img src="${o(s.asset)}" width="62" height="62" alt="${o(s.name)}" loading="lazy" decoding="async">
      <b>${o(s.name)}</b>
      <small>${o(s.traits[0]||"")} · ${s.cost} 费</small>
    </a>
    ${a?`<button class="slot-x" type="button" data-compare-remove="${o(t.id)}" aria-label="移除 ${o(s.name)}">${u("close",13)}</button>`:""}
  </div>`}function Zn(t){return`<div class="compare-slots" aria-label="已选对比英雄">
    ${[0,1,2].map(e=>Xn(t[e],e)).join("")}
  </div>`}function Jn(t){let e=n.favorites.units.filter(i=>n.championById.has(i)&&!n.compare.includes(i)).slice(0,3),a=Math.max(0,2-t.length),s=e.map(i=>{let r=n.championById.get(i);return`<button class="quick-fav-chip" type="button" data-compare-quick="${o(i)}"><img src="${o(r.asset)}" width="26" height="26" alt="" loading="lazy" decoding="async">${o(r.name)}${u("plus",12)}</button>`}).join("");return`
  <div class="compare-prompt">
    <div class="compare-prompt-art">${u("compare",34)}</div>
    <h2>${t.length?"还差一位，就能开比":"选两位英雄，数据见高下"}</h2>
    <p>${t.length?`再选择 ${a} 位英雄，就能并排看到登顶率、前四率、平均名次和推荐出装。`:"最多同时对比 3 位英雄，所有指标都跟随当前段位与时间范围。"}</p>
    <div class="compare-prompt-actions">
      <button class="btn btn-primary" type="button" data-action="open-compare-picker">${u("plus",17)} 选择英雄</button>
      <a class="btn btn-soft" href="#/heroes">先逛逛英雄榜</a>
    </div>
    ${e.length?`<div class="compare-quick-favs"><span>从收藏快速添加</span><div>${s}</div></div>`:""}
  </div>`}function at(t,e,a=""){return`<div class="compare-row" ${a?`data-row="${a}"`:""}><div class="compare-label">${o(t)}</div>${e.join("")}</div>`}function qe(t,e,a,s,i){return t.map(r=>{let l=r[e],c=s!=null&&Number(l)===Number(s),p=Math.max(...t.map(d=>Number(d[e])||0),1e-4);return`<div class="compare-cell ${c?"is-best":""}">
      <b class="num">${v(l,a)}</b>
      <span class="compare-bar compare-bar-${i}"><i style="width:${D(l/(p*1.08)*100,4,100).toFixed(1)}%"></i></span>
    </div>`})}function ti(t){if(t.length<2)return"";let e=[["登顶率",s=>s.winRate,"max",s=>v(s,1)],["前四率",s=>s.top4Rate,"max",s=>v(s,1)],["平均名次",s=>s.avgPlace,"min",s=>L(s,2)]],a=[];for(let[s,i,r,l]of e){let c=Ht(t,i,r),p=t.filter(d=>Number(i(d))===Number(c)).map(d=>n.championById.get(d.id)?.name).filter(Boolean);p.length&&a.push(`${s} <b>${o(p.join(" / "))}</b> <em class="num">${l(c)}</em>`)}return a.join('<span class="insight-divider"></span>')}function ei(t,e){let a=t.map(b=>n.championById.get(b.id)),s=Ht(t,b=>b.winRate,"max"),i=Ht(t,b=>b.top4Rate,"max"),r=Ht(t,b=>b.pickRate,"max"),l=Ht(t,b=>b.avgPlace,"min"),c=Ht(t,b=>b.score,"max"),p=t.map((b,y)=>{let x=a[y];return`<div class="compare-cell compare-hero-head">
      <span class="compare-head-avatar cost-ring-${x.cost}"><img src="${o(x.asset)}" width="58" height="58" alt="${o(x.name)}" loading="lazy" decoding="async"></span>
      <b>${o(x.name)}</b>
      <small>${x.cost} 费 · ${o(x.roleLabel)}</small>
    </div>`}),d=t.map(b=>`<div class="compare-cell ${Number(b.score)===Number(c)?"is-best":""}"><span class="compare-tier">${I(b.tier)}<small class="num">#${b.rank}</small></span></div>`),m=t.map(b=>`<div class="compare-cell ${Number(b.avgPlace)===Number(l)?"is-best":""}"><b class="num">${L(b.avgPlace,2)}</b><span class="compare-bar compare-bar-amber"><i style="width:${D((8-b.avgPlace)/7*100,4,100).toFixed(1)}%"></i></span></div>`),h=t.map(b=>{let y=b.momentum?.winRateDelta||0,x=b.momentum?.avgPlaceDelta||0,M=Math.abs(y)<5e-5,F=Math.abs(x)<.005;return`<div class="compare-cell"><b class="num ${M?"":y>=0?"positive":"negative"}">${M?"0.00%":Y(y,2)}</b><small>登顶动量</small><span class="compare-sub ${F?"":x<=0?"positive":"negative"}">均名 ${F?"0.00":rt(x,2)}</span></div>`}),f=t.map(b=>`<div class="compare-cell compare-rolling">${[1,3,7].map(y=>`<span><small>${y} 日</small><b class="num">${b.windows?.[y]?v(b.windows[y].winRate,1):"—"}</b></span>`).join("")}</div>`),g=a.map(b=>`<div class="compare-cell compare-traits">${b.traits.map(y=>`<span>${o(y)}</span>`).join("")}</div>`),$=t.map(b=>{let y=(e.hotItems?.[b.id]||[]).slice(0,3);return y.length?`<div class="compare-cell compare-items">${y.map(x=>`<button type="button" class="compare-item-btn" data-action="open-item" data-item-id="${o(x)}" aria-label="查看 ${o(n.itemById.get(x)?.name||"")}">${P(x,{size:34})}</button>`).join("")}</div>`:'<div class="compare-cell"><small>暂无数据</small></div>'}),k=t.map(b=>{let y=Wn(b.id,e);return y?`<div class="compare-cell compare-comp"><a href="#/comp/${encodeURIComponent(y.id)}"><span>${I(y.tier,"sm")}${o(y.title)}</span><small>前四 ${v(y.top4Rate,1)}</small></a></div>`:'<div class="compare-cell"><small>暂无</small></div>'});return`
  <div class="insight-strip compare-insight">${u("sparkles",15)}<span>${ti(t)}</span></div>
  <div class="compare-table-wrap">
    <div class="compare-table" style="--compare-cols:${t.length}">
      ${at("",p,"head")}
      ${at("综合评级",d,"tier")}
      ${at("登顶率",qe(t,"winRate",1,s,"lime"),"win")}
      ${at("前四率",qe(t,"top4Rate",1,i,"cyan"),"top4")}
      ${at("登场率",qe(t,"pickRate",1,r,"violet"),"pick")}
      ${at("平均名次",m,"avg")}
      ${at("近期动量",h,"momentum")}
      ${at("滚动登顶",f,"rolling")}
      ${at("羁绊",g,"traits")}
      ${at("推荐装备",$,"items")}
      ${at("适配阵容",k,"comps")}
    </div>
  </div>
  <p class="compare-note">${u("info",13)} 绿色高亮代表在已选英雄中该项数据最佳；“滚动登顶”为近 1 / 3 / 7 天窗口的登顶率，“推荐装备”为当前段位范围的热门携带。</p>`}function ts(){let t=n.snapshot,e=n.compare.map(a=>t.units.find(s=>s.id===a)).filter(Boolean);return`
  <div class="view view-enter compare-view detail-page">
    <header class="compare-topbar">
      <button class="icon-btn" type="button" data-action="go-back" aria-label="返回上一页">${u("chevronLeft",21)}</button>
      <div class="compare-topbar-title"><b>英雄对比</b><small>VERSUS · SET ${o(n.catalog.setNumber)} · ${o(t.patch.label)}</small></div>
      <button class="icon-btn" type="button" data-action="open-compare-picker" aria-label="选择对比英雄">${u("plus",21)}</button>
    </header>
    <div class="compare-intro">
      <div class="eyebrow">SIDE BY SIDE</div>
      <h1>数据摆在一起，<br><span>强弱一眼看清。</span></h1>
      <p>最多选择 3 位英雄，所有指标跟随下方数据范围同步变化。</p>
    </div>
    ${lt()}
    ${_(t)}
    <div class="compare-board">
      ${Zn(e)}
      ${e.length>=2?ei(e,t):Jn(e)}
    </div>
  </div>`}function es(t){t.addEventListener("click",e=>{let a=e.target.closest("[data-compare-remove]");if(a){se(a.dataset.compareRemove),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}));return}let s=e.target.closest("[data-compare-quick]");s&&(Vt(s.dataset.compareQuick).reason==="full"?w("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"}):window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})))})}function as(){let t="",e=()=>new Set(n.compare),a=n.snapshot,s=[...n.catalog.champions].sort((c,p)=>c.cost-p.cost||c.name.localeCompare(p.name,"zh-CN")),i=c=>{let p=a.units.find(m=>m.id===c.id),d=e().has(c.id);return`<button class="picker-row ${d?"is-selected":""}" type="button" data-picker-toggle="${o(c.id)}" aria-pressed="${d}">
      <span class="picker-avatar cost-ring-${c.cost}"><img src="${o(c.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
      <span class="picker-info"><b>${o(c.name)}</b><small>${c.cost} 费 · ${c.traits.slice(0,2).map(o).join(" · ")}</small></span>
      ${p?`<span class="picker-stat"><b class="num">${v(p.winRate,1)}</b><small>登顶</small></span>`:""}
      <span class="picker-check">${d?u("check",16):u("plus",16)}</span>
    </button>`},r=()=>{let c=t.trim().toLowerCase(),p=s.filter(d=>!c||`${d.name} ${d.traits.join(" ")} ${d.id} ${d.cost}费`.toLowerCase().includes(c));return p.length?p.map(i).join(""):`<div class="picker-empty">${u("search",24)}<p>没有找到“${o(t)}”相关的英雄</p></div>`},l=n.favorites.units.filter(c=>n.championById.has(c));T({title:"选择对比英雄",subtitle:"最多同时对比 3 位 · 点击切换选中状态",className:"compare-picker-sheet",html:`
      <div class="picker-top">
        <label class="search-box" for="picker-search">${u("search",18)}<input id="picker-search" type="search" placeholder="搜索英雄 / 羁绊" autocomplete="off" aria-label="搜索对比英雄"><button class="search-clear" type="button" data-picker-clear aria-label="清空搜索" hidden>${u("close",15)}</button></label>
        ${l.length?`<div class="picker-quick"><span>收藏快速添加</span><div>${l.map(c=>{let p=n.championById.get(c);return`<button type="button" class="quick-fav-chip ${e().has(c)?"is-selected":""}" data-picker-toggle="${o(c)}"><img src="${o(p.asset)}" width="24" height="24" alt="" loading="lazy" decoding="async">${o(p.name)}${e().has(c)?u("check",12):u("plus",12)}</button>`}).join("")}</div></div>`:""}
        <div class="picker-status"><span id="picker-count"></span><button class="text-link" type="button" data-picker-clear-all>清空已选</button></div>
      </div>
      <div class="picker-list" id="picker-list" aria-live="polite">${r()}</div>
      <div class="picker-footer"><button class="btn btn-primary full-btn" type="button" data-picker-done>完成选择</button></div>`,onMount({body:c,close:p}){let d=c.querySelector("#picker-list"),m=c.querySelector("#picker-count"),h=c.querySelector("#picker-search"),f=c.querySelector("[data-picker-clear]"),g=()=>{let b=n.compare.length;m.textContent=`已选 ${b} / 3 位`,c.querySelectorAll(".picker-row").forEach(y=>{let x=e().has(y.dataset.pickerToggle);y.classList.toggle("is-selected",x),y.setAttribute("aria-pressed",String(x));let M=y.querySelector(".picker-check");M&&(M.innerHTML=x?u("check",16):u("plus",16))}),c.querySelectorAll(".picker-quick [data-picker-toggle]").forEach(y=>{let x=e().has(y.dataset.pickerToggle);y.classList.toggle("is-selected",x)})},$=()=>{d.innerHTML=r(),f&&(f.hidden=!t),g()},k=b=>{if(Vt(b).reason==="full"){w("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"});return}n.prefs.haptics&&A(6),$(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}))};h?.addEventListener("input",()=>{t=h.value,d.innerHTML=r(),f&&(f.hidden=!t)}),f?.addEventListener("click",()=>{t="",h&&(h.value="",h.focus({preventScroll:!0})),$()}),c.addEventListener("click",b=>{let y=b.target.closest("[data-picker-toggle]");if(y){k(y.dataset.pickerToggle);return}if(b.target.closest("[data-picker-clear-all]")){n.compare=[],$(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}));return}b.target.closest("[data-picker-done]")&&p()}),g()}})}var S=Qt(),ns=null,ft=null,Ct=null,B=null,G=null,fe="champions",Wt="",Ot="all",j=null,st=null,dt=null,je=0,_e="yishi:v1:planner-landscape",U=!1;try{U=localStorage.getItem(_e)==="1"}catch{}function Ue(t){try{if(window.YishiNative&&typeof window.YishiNative.setOrientation=="function"){window.YishiNative.setOrientation(t);return}}catch{}try{t==="landscape"?screen.orientation?.lock?.("landscape")?.catch?.(()=>{}):screen.orientation?.unlock?.()}catch{}}function rs(){try{U?localStorage.setItem(_e,"1"):localStorage.removeItem(_e)}catch{}}function pt(){return{championById:n.championById,itemById:n.itemById,traitById:n.traitById}}function He(t){return S.units.find(e=>e.id===t)}function nt(t){return n.championById.get(t)}function ni(){let t=Ct?.querySelector("#planner-name")?.value;return typeof t=="string"?t.trim().slice(0,30):String(S.name||"").trim().slice(0,30)}function os(t){let e=pt(),a=t?.params||{};if(a.code)try{let s=Ae(a.code,e);return{board:s,note:{tone:"ok",text:`已从站位码载入「${s.name}」；可继续调整，记得保存到本机。`}}}catch(s){return{board:null,note:{tone:"warn",text:`无法载入分享的站位码：${s?.message||"格式错误"}`}}}if(a.compId){let s=n.snapshot?.comps?.find(i=>i.id===a.compId);return s?{board:Te(s,e),note:{tone:"ok",text:`已从「${s.title}」带入英雄、核心装备与推荐星级；站位按近战/远程自动排，可自行调整。`}}:{board:null,note:{tone:"warn",text:"没有找到对应阵容（可能已随版本/筛选范围变化），已为你打开空白阵容板。"}}}return null}function ii(t){let e=pt();B=null,G=null;let a=t?.params||{},s=Oa(),i=s.draft?ct(s.draft,e):null;if(a.code||a.compId){if(s.sourceKey===t.key&&i&&i.units.length){S=i,G={tone:"ok",text:a.compId?"已恢复你上次编辑的草稿；要回到最初带入的阵容，请点下方「重新载入原阵容」。":"已恢复你上次编辑的草稿；要回到最初的分享内容，请点下方「重新载入分享码」。"};return}let r=os(t);if(r){G=r.note,r.board?(S=r.board,qt(S,t.key)):S=Qt();return}}S=i&&i.units.length?i:Qt()}function De(t){return"★".repeat(Math.min(3,Math.max(1,Number(t)||1)))}function ls(t){let e=Wt.trim().toLowerCase(),a=[...n.championById.values()].filter(i=>{let r=!e||String(i.name||"").toLowerCase().includes(e)||String(i.id||"").toLowerCase().includes(e),l=Ot==="all"||Number(i.cost)===Number(Ot);return r&&l}),s=[1,2,3,4,5].map(i=>({cost:i,items:a.filter(r=>Number(r.cost)===i).sort((r,l)=>String(r.name||"").localeCompare(String(l.name||""),"zh-CN"))})).filter(i=>i.items.length);return s.length?s.map(i=>`<div class="planner-tray-group">
        <div class="planner-tray-group-title"><span class="tray-cost-dot is-cost-${i.cost}"></span>${i.cost} 费<small>${i.items.length} 位</small></div>
        <div class="planner-tray-grid">${i.items.map(r=>`<button type="button" class="planner-tray-tile planner-tray-champ ${j===r.id?"is-selected":""}" data-tray-hero="${o(r.id)}" aria-label="${o(r.name)}，${Number(r.cost)||"?"} 费，拖到棋盘空位上阵或点击选中" aria-pressed="${j===r.id}">
              <img src="${o(r.asset||"")}" width="48" height="48" alt="" loading="lazy" decoding="async">
              <span class="planner-tray-name">${o(r.name||r.id)}</span>
              <span class="planner-tray-cost">${Number(r.cost)||""}</span>
            </button>`).join("")}</div>
      </div>`).join(""):'<p class="panel-empty">没有找到符合条件的英雄。</p>'}function cs(){let t=Wt.trim().toLowerCase(),e=new Map(ke.map((s,i)=>[s,i])),a=[...n.itemById.values()].filter(s=>!t||`${s.name||""} ${s.id||""} ${s.category||""}`.toLowerCase().includes(t)).sort((s,i)=>(e.get(s.category)??9)-(e.get(i.category)??9)||String(s.name||"").localeCompare(String(i.name||""),"zh-CN"));return a.length?`<div class="planner-tray-grid planner-tray-items">${a.map(s=>`<button type="button" class="planner-tray-tile planner-tray-item ${st===s.id?"is-selected":""}" data-tray-item="${o(s.id)}" aria-label="${o(s.name||s.id)}，拖到已上阵英雄上装备或点击选中" aria-pressed="${st===s.id}">
        <span class="planner-tray-item-ico">${P(s.id,{size:34})}</span>
        <span class="planner-tray-name">${o(s.name||s.id)}</span>
      </button>`).join("")}</div>`:'<p class="panel-empty">没有找到符合条件的装备。</p>'}function ri(){if(!Ct)return;let t=Ct.querySelector("#planner-tray-list");t&&(t.innerHTML=fe==="items"?cs():ls(pt()))}function oi(t){let e=fe==="items",a=["all",1,2,3,4,5];return`<aside class="planner-tray" aria-label="拖拽素材池">
    <div class="planner-tray-tabs" role="tablist" aria-label="拖拽素材类型">
      <button type="button" role="tab" class="planner-tray-tab ${e?"":"is-active"}" aria-selected="${!e}" data-tray-mode="champions">${u("heroes",15)} 英雄</button>
      <button type="button" role="tab" class="planner-tray-tab ${e?"is-active":""}" aria-selected="${e}" data-tray-mode="items">${u("items",15)} 装备</button>
    </div>
    <label class="planner-tray-search" for="planner-tray-search">${u("search",15)}<input id="planner-tray-search" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="${e?"搜索装备…":"搜索英雄…"}" value="${o(Wt)}" aria-label="${e?"搜索装备":"搜索英雄"}"></label>
    ${e?"":`<div class="planner-tray-costs" role="group" aria-label="按费用筛选">${a.map(s=>`<button type="button" class="planner-tray-cost-chip ${String(Ot)===String(s)?"is-active":""}" data-tray-cost="${s}" aria-pressed="${String(Ot)===String(s)}">${s==="all"?"全部":`${s}费`}</button>`).join("")}</div>`}
    <p class="planner-tray-hint">${u("info",12)}<span>${e?"拖到已上阵英雄上装备（或点装备再点英雄）；每位最多 3 件。":"拖到棋盘空位上阵（或点英雄再点空位）；同一位英雄只能上阵一次。"}</span></p>
    <div class="planner-tray-list" id="planner-tray-list">${e?cs(t):ls(t)}</div>
  </aside>`}function li(t){let e=new Map(S.units.map(s=>[s.cell,s])),a=[];for(let s=0;s<4;s+=1){let i=[];for(let r=0;r<7;r+=1){let l=s*7+r,c=e.get(l),p=["一","二","三","四"][s],d=["一","二","三","四","五","六","七"][r];if(c){let m=nt(c.id),h=(c.items||[]).map(f=>n.itemById.get(f)?.name||f).join("、");i.push(`<button class="hex-cell is-filled is-cost-${Number(m?.cost)||1} ${B===c.id?"is-moving":""}" type="button" data-planner-cell="${l}" aria-label="第${p}排第${d}格：${o(m?.name||c.id)}，${De(c.star)}${h?`，装备 ${o(h)}`:"，无装备"}。点击编辑">
          <span class="hex-portrait"><img src="${o(m?.asset||"")}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
          <span class="hex-stars" aria-hidden="true">${De(c.star)}</span>
          ${c.items?.length?`<span class="hex-items" aria-hidden="true">${c.items.map(f=>P(f,{size:15})).join("")}</span>`:""}
        </button>`)}else i.push(`<button class="hex-cell ${B?"is-target":""}" type="button" data-planner-cell="${l}" aria-label="第${p}排第${d}格：空位。${B?"点击把选中英雄移到这里":j?"点击把选中的英雄放在这里":"可拖入英雄或点选英雄后点击上阵"}">${u("plus",15)}</button>`)}a.push(`<div class="hex-row ${s%2===1?"is-offset":""}">${i.join("")}</div>`)}return`<div class="hex-board" role="group" aria-label="阵容站位板：4 排 7 列，共 28 格">${a.join("")}</div>`}function is(t){let e=t.activeStyle?`is-style-${t.activeStyle}`:"is-inactive",a=t.nextMin||t.activeMin||1,s=t.nextMin?D(t.count/a*100,4,100):100,i=t.activeStyle?t.isUnique?"独特羁绊":`${pe(t.activeStyle)} · ${t.activeMin} 人`:"未激活",r=t.nextMin?t.count>=t.nextMin?"":`下一档 ${t.nextMin} 人 · 还差 ${t.missing} 人`:t.isUnique?"":"已达最高档";return`<div class="planner-trait-row ${e}">
    <span class="planner-trait-ico">${t.icon?`<img src="${o(t.icon)}" width="26" height="26" alt="" loading="lazy" decoding="async">`:""}</span>
    <div class="planner-trait-main">
      <div class="planner-trait-line"><b>${o(t.name)}</b><span class="planner-trait-count num">${t.count}</span><small>${i}</small></div>
      <span class="planner-trait-bar" aria-hidden="true"><i style="width:${s.toFixed(0)}%"></i></span>
      <div class="planner-trait-sub">${r?`<span>${r}</span>`:""}${t.emblems.length?`<span class="planner-emblem-note">含 ${t.emblems.length} 枚纹章</span>`:""}</div>
    </div>
  </div>`}function ci(t,e){if(!t.length)return'<p class="panel-empty">先上阵英雄，羁绊人数、激活档位和下一档缺口会在这里实时计算。</p>';let a=t.filter(i=>i.activeStyle>0),s=t.filter(i=>!i.activeStyle);return`
    <div class="planner-trait-section-title"><span>已激活</span><small>${a.length} 项</small></div>
    <div class="planner-trait-list">${a.map(is).join("")||'<p class="panel-empty">还没有激活羁绊，继续上阵英雄或补纹章。</p>'}</div>
    ${s.length?`<details class="planner-trait-more"><summary>未激活的羁绊（${s.length}）</summary><div class="planner-trait-list">${s.map(is).join("")}</div></details>`:""}
    ${e.length?`<div class="planner-suggest"><h3>${u("sparkles",15)} 补羁绊建议</h3>${e.map(i=>`<div class="planner-suggest-row">
              <div class="planner-suggest-head"><b>${o(i.trait.name)}</b><small>再上 ${i.missing} 人 → ${i.trait.nextMin} 人（${pe(i.trait.nextStyle)}）</small></div>
              <div class="planner-suggest-chips">${i.candidates.map(r=>`<button type="button" class="planner-suggest-chip" data-planner-suggest="${o(r.id)}" aria-label="加入 ${o(r.name)}，${r.cost} 费，以推进 ${o(i.trait.name)} 羁绊"><img src="${o(r.asset)}" width="24" height="24" alt="" loading="lazy" decoding="async"><span>${o(r.name)}</span><small class="num">${r.cost}费</small></button>`).join("")}</div>
            </div>`).join("")}</div>`:""}`}function di(t){return S.units.length?t.length?`<div class="planner-match-list">${t.map(e=>{let a=e.comp,s=e.missing.slice(0,6).map(i=>{let r=n.championById.get(i);return r?`<span class="planner-missing-unit"><img src="${o(r.asset)}" width="22" height="22" alt="" loading="lazy" decoding="async"><span>${o(r.name)}</span></span>`:""}).join("");return`<article class="planner-match-card">
        <div class="planner-match-head">
          <div class="planner-match-title">${I(a.tier,"sm")}<b>${o(a.title)}</b></div>
          <span class="planner-match-score"><b class="num">${Math.round(e.score*100)}%</b><small>契合度</small></span>
        </div>
        <p class="planner-match-meta">已有 ${e.overlap}/${(a.units||[]).length} 名英雄 · 前四率 ${v(a.top4Rate,1)} · 共同羁绊 ${e.sharedTraitIds.length}</p>
        ${e.missing.length?`<div class="planner-match-missing"><small>还差</small>${s}${e.missing.length>6?`<span>+${e.missing.length-6}</span>`:""}</div>`:'<p class="planner-match-complete">英雄已经齐了，补上装备和站位即可。</p>'}
        <button class="btn btn-soft btn-sm full-btn" type="button" data-planner-load-match="${o(a.id)}">载入这套阵容</button>
      </article>`}).join("")}</div>`:'<p class="panel-empty">当前上阵的英雄没有匹配到快照中的成型阵容；继续添加或查看完整阵容库。</p>':'<p class="panel-empty">先放上你手里的英雄（没有装备也可以），这里会按当前 MetaTFT 阵容快照给出最契合的 3 套，并列出还差的英雄。</p>'}function pi(t){return t.length?`<div class="planner-saved-grid">${t.map(e=>{let a=e.units.slice(0,7).map(s=>{let i=nt(s.id);return i?`<img src="${o(i.asset)}" width="30" height="30" alt="${o(i.name)}" loading="lazy" decoding="async">`:""}).join("");return`<div class="planner-saved-card">
        <button type="button" class="planner-saved-main" data-planner-load-saved="${o(e.id)}" aria-label="载入已保存阵容：${o(e.name||"未命名")}，${e.units.length} 人口">
          <span class="planner-saved-name">${o(e.name||"未命名阵容")}</span>
          <span class="planner-saved-avatars">${a}${e.units.length>7?`<small class="num">+${e.units.length-7}</small>`:""}</span>
          <small>${e.units.length} 人口 · ${e.updatedAt?new Date(e.updatedAt).toLocaleDateString("zh-CN"):"本机保存"}</small>
        </button>
        <button type="button" class="planner-saved-del" data-planner-delete-saved="${o(e.id)}" aria-label="删除已保存阵容：${o(e.name||"未命名")}">${u("trash",15)}</button>
      </div>`}).join("")}</div>`:'<p class="panel-empty">还没有保存的阵容板。编辑后点「保存」，就会存到这台设备，下一次打开阵容工坊还能继续改。</p>'}function ds(){let t=pt(),e=de(S,t),a=qa(e,S,t),s=_a(S,n.snapshot,t,3),i=_t().map(c=>ct(c,t)).filter(c=>c.units.length),r=e.filter(c=>c.activeStyle>0).length,l=n.snapshot?.filter?`${n.snapshot.filter.rankLabel} · ${n.snapshot.filter.daysLabel}`:"当前快照";return`
  <div class="view view-enter planner-view ${U?"is-landscape":""}">
    <header class="planner-topbar">
      <button class="icon-btn" type="button" data-action="go-back" aria-label="返回上一页">${u("chevronLeft",21)}</button>
      <div class="planner-topbar-title"><b>阵容工坊</b><small>TEAM PLANNER · SET ${o(n.catalog.setNumber)} · ${o(n.snapshot?.patch?.label||"")}</small></div>
      ${U?`<div class="planner-top-quick">
        <button class="btn btn-soft" type="button" data-planner-import>${u("download",14)} 导入阵容码</button>
        <button class="btn btn-ghost" type="button" data-planner-clear ${S.units.length?"":"disabled"}>${u("trash",14)} 清空</button>
        <button class="btn btn-primary" type="button" data-planner-save>${u("book",14)} 保存</button>
      </div>`:""}
      <button class="icon-btn" type="button" data-action="open-search" aria-label="搜索英雄、装备与羁绊">${u("search",20)}</button>
    </header>
    <div class="planner-intro">
      <div class="eyebrow">BUILD IT YOUR WAY</div>
      <h1>自己摆一套，<br><span>羁绊实时算。</span></h1>
      <p>从上方/左侧英雄池拖动英雄到棋盘空位上阵，或点选英雄再点空位。点已上阵英雄可升星、换装与移动；点站位板右上角可切换横屏布局。所有内容只在本机计算与保存。</p>
    </div>
    ${_(n.snapshot)}
    ${G?`<div class="notice ${G.tone==="warn"?"notice-warn":"notice-loading"}">${u(G.tone==="warn"?"info":"sparkles",16)}<div><b>${G.tone==="warn"?"载入提示":"已载入阵容"}</b><span>${o(G.text)}</span></div></div>`:""}
    <div class="planner-layout">
      <section class="panel planner-board-panel" aria-labelledby="planner-board-heading">
        <div class="planner-board-head">
          <div>
            <div class="eyebrow">HEX BOARD</div>
            <h2 id="planner-board-heading">阵容站位板</h2>
            <p>4×7 六边形棋盘 · 前排在上、后排在下</p>
          </div>
          <span class="planner-pop-badge"><b class="num">${S.units.length}</b><small> / ${10} 人口</small></span>
          <button class="planner-orientation-btn" type="button" data-planner-orientation aria-pressed="${U}" aria-label="${U?"切换回竖屏布局":"切换横屏布局"}">${u("rotate",16)}<span>${U?"竖屏":"横屏"}</span></button>
        </div>
        <label class="planner-name-field" for="planner-name">
          <span>阵容名</span>
          <input id="planner-name" name="planner-name" type="text" maxlength="30" value="${o(S.name||"我的阵容")}" placeholder="给这套阵容起个名字" autocomplete="off" enterkeyhint="done">
        </label>
        <div class="planner-workspace">
          ${oi(t)}
          <div class="planner-board-stage">
            ${B?`<div class="planner-move-banner">${u("compare",15)} 正在移动「${o(nt(B)?.name||"")}」：点击棋盘上的目标格${S.units.some(c=>c.id!==B)?"（占用格会互换）":""}<button class="btn btn-ghost btn-sm" type="button" data-planner-cancel-move>取消</button></div>`:""}
            ${li(t)}
            <p class="planner-board-hint">${u("info",13)}<span>拖动英雄池里的英雄到空位上阵（或点选英雄后点空位）；点已上阵英雄可升星、配装备、移动或移除。${r?`当前已激活 ${r} 项羁绊。`:"上阵英雄后自动计算羁绊。"}</span></p>
          </div>
        </div>
        <div class="planner-board-actions">
          <button class="btn btn-soft" type="button" data-planner-from-comp>${u("comps",16)} 从阵容库载入</button>
          <button class="btn btn-soft" type="button" data-planner-save>${u("book",16)} 保存</button>
          <button class="btn btn-soft" type="button" data-planner-share>${u("share",16)} 分享</button>
          <button class="btn btn-ghost" type="button" data-planner-import>${u("download",16)} 导入码</button>
          ${ft?.params?.code||ft?.params?.compId?`<button class="btn btn-ghost" type="button" data-planner-reseed>${u("refresh",16)} ${ft?.params?.code?"重新载入分享码":"重新载入原阵容"}</button>`:""}
          <button class="btn btn-ghost-danger" type="button" data-planner-clear ${S.units.length?"":"disabled"}>${u("trash",16)} 清空</button>
        </div>
      </section>
      <div class="planner-side">
        <section class="panel planner-traits-panel" aria-labelledby="planner-traits-heading">
          <div class="panel-head">
            <div><h2 id="planner-traits-heading">羁绊追踪</h2><p>随英雄、纹章实时更新 · 当前 ${n.snapshot?.patch?.label||""}</p></div>
            <span class="panel-note">${r} 项已激活</span>
          </div>
          ${ci(e,a)}
        </section>
        <section class="panel planner-match-panel" aria-labelledby="planner-match-heading">
          <div class="panel-head">
            <div><h2 id="planner-match-heading">这手牌适合玩什么</h2><p>按当前 MetaTFT 阵容（${o(l)}）匹配 · 覆盖 55% / 保留手牌 30% / 共同羁绊 15%</p></div>
            <span class="panel-note">前 3 套</span>
          </div>
          ${di(s)}
        </section>
      </div>
    </div>
    <section class="panel planner-saved-panel" aria-labelledby="planner-saved-heading">
      <div class="panel-head">
        <div><h2 id="planner-saved-heading">我的阵容板</h2><p>保存在这台设备 · 最多 20 套 · 不上传、不登录</p></div>
        <span class="panel-note">${i.length} 套已保存</span>
      </div>
      ${pi(i)}
    </section>
    <p class="planner-footnote">阵容工坊灵感来自同类型云顶助手广受好评的「可交互站位板 / 羁绊模拟器 / 手牌匹配」功能；所有计算只使用本仓库的当前赛季目录与你所选的 MetaTFT 快照，不调用外部 AI，也不读取游戏客户端。站位码含校验位，便于跨设备分享。</p>
  </div>`}function E(){Ct&&(Ct.innerHTML=ds(),$s(Ct))}function z(){S.updatedAt=Date.now(),qt(S)}function Dt(){let t=ni();S.name=t||"我的阵容",z()}function ui(){if(Dt(),!S.units.length){w("先添加至少一位英雄再保存",{tone:"warn"});return}let t=ja(S);S.id=t.id,S.updatedAt=t.updatedAt,S.name=t.name,E(),w("已保存到本机阵容板")}async function mi(){!S.units.length||!await St({title:"清空当前阵容板？",message:"棋盘上的英雄与装备都会被移除；已保存到「我的阵容板」的阵容不受影响。",confirmLabel:"清空棋盘",danger:!0})||(S=Qt(S.name||"我的阵容"),B=null,E(),z(),w("已清空阵容板"))}async function hi(){if(Dt(),!S.units.length){w("先添加英雄再分享",{tone:"warn"});return}let t=pt(),e=ct(S,t),a=Ee(e),s=Ha(e,t),i=!!window.__YISHI_LOCAL_MODE__,r=s;if(i?r+=`
（在「我的 → 阵容工坊 → 导入码」中粘贴上述站位码即可打开）`:r+=`
打开站位：${location.origin}${location.pathname}#/planner/code/${a}`,navigator.share&&!i)try{await navigator.share({title:`弈势阵容工坊 · ${e.name}`,text:r});return}catch(c){if(c?.name==="AbortError")return}let l=await Pt(r);w(l?"阵容摘要与站位码已复制，去粘贴分享吧":"复制失败，可点「导入码」旁的分享码手动复制",{tone:l?"default":"warn"})}async function fi(){if(!ft)return;let t=!!ft.params?.code,e=!!ft.params?.compId;if(!t&&!e)return;let a=t?"重新载入分享码":"重新载入原阵容";if(!await St({title:`${a}？`,message:t?"当前草稿会被替换为这条分享码最初的内容；已保存到「我的阵容板」的阵容不受影响。":"当前草稿会被替换为这份阵容刚带入时的英雄、装备与站位；已保存到「我的阵容板」的阵容不受影响。",confirmLabel:a}))return;let i=os(ft);i?.board?(S=i.board,B=null,G=i.note,qt(S,ft.key),E(),w(t?"已重新载入分享码":"已重新载入原阵容")):(G=i?.note||{tone:"warn",text:"无法重新载入原始内容"},E())}async function bi(t,{confirmText:e="当前棋盘上的未保存修改会被替换，已保存的阵容不受影响。"}={}){return S.units.length&&!await St({title:"替换当前阵容板？",message:e,confirmLabel:"载入并替换"})?!1:(S=t,B=null,G=null,z(),E(),!0)}async function ps(t,{fromMatch:e=!1}={}){let a=n.snapshot?.comps?.find(r=>r.id===t);if(!a){w("没有找到这套阵容",{tone:"warn"});return}let s=Te(a,pt());await bi(s,{confirmText:e?"将载入该候选阵容（英雄、自动站位、核心装备与推荐星级），替换当前棋盘。":"将载入这套阵容（英雄、自动站位、核心装备与推荐星级），替换当前棋盘。"})&&w(`已载入「${a.title}」`)}function us(t){let e=He(t),a=nt(t);if(!e||!a)return;let s=Array.from({length:3},(i,r)=>{let l=e.items[r];return l?`<div class="planner-slot is-filled"><button type="button" class="planner-slot-item" data-open-item-pick="${o(t)}" data-item-slot="${r}" aria-label="更换第 ${r+1} 件装备：${o(n.itemById.get(l)?.name||l)}">${P(l,{size:38})}</button><button type="button" class="planner-slot-x" data-remove-unit-item="${r}" aria-label="移除装备 ${o(n.itemById.get(l)?.name||"")}">${u("close",12)}</button></div>`:`<button type="button" class="planner-slot" data-open-item-pick="${o(t)}" data-item-slot="${r}" aria-label="为 ${o(a.name)} 添加第 ${r+1} 件装备">${u("plus",17)}<span>装备</span></button>`}).join("");T({title:`${a.name} · ${De(e.star)}`,subtitle:`${Number(a.cost)||"?"} 费 · ${a.roleLabel||""} · ${(a.traitIds||[]).map(i=>n.traitById.get(i)?.name).filter(Boolean).join(" / ")}`,className:"planner-unit-sheet",html:`<div class="planner-editor">
      <div class="planner-editor-hero"><span class="planner-editor-avatar cost-ring-${Number(a.cost)||1}"><img src="${o(a.asset)}" width="72" height="72" alt="${o(a.name)}" loading="lazy" decoding="async"></span>
        <div><div class="eyebrow">STAR LEVEL</div><div class="planner-star-row" role="group" aria-label="选择星级">${[1,2,3].map(i=>`<button type="button" class="planner-star-btn ${e.star===i?"is-active":""}" data-unit-star="${i}" aria-pressed="${e.star===i}" aria-label="${i} 星">${"★".repeat(i)}</button>`).join("")}</div><small>升星会改变该英雄的展示；不改变其余英雄的星级。</small></div>
      </div>
      <div class="planner-editor-field"><span class="planner-editor-label">装备（${e.items.length}/${3}）</span><div class="planner-slot-row">${s}</div><small>可添加成型装备或纹章；纹章会为对应羁绊 +1 人。点已装备图标可更换。</small></div>
      <div class="planner-editor-links"><a class="btn btn-ghost btn-sm" href="#/hero/${encodeURIComponent(t)}" data-sheet-close-link>${u("eye",15)} 查看英雄数据</a></div>
      <div class="planner-editor-actions">
        <button type="button" class="btn btn-soft" data-unit-move>${u("compare",16)} 移动站位</button>
        <button type="button" class="btn btn-danger" data-unit-remove>${u("trash",16)} 移除英雄</button>
      </div>
    </div>`,onMount({body:i,close:r}){i.addEventListener("click",l=>{let c=l.target.closest("[data-unit-star]");if(c){e.star=Number(c.dataset.unitStar),z(),r(),E();return}let p=l.target.closest("[data-open-item-pick]");if(p){vi(t,Number(p.dataset.itemSlot));return}let d=l.target.closest("[data-remove-unit-item]");if(d){e.items.splice(Number(d.dataset.removeUnitItem),1),z(),r(),E();return}if(l.target.closest("[data-unit-move]")){r(),B=t,E(),w("点击棋盘上的目标格完成移动");return}if(l.target.closest("[data-unit-remove]")){r(),S.units=S.units.filter(h=>h.id!==t),B=null,z(),E(),w(`已移除 ${a.name}`);return}l.target.closest("[data-sheet-close-link]")&&r()})}})}function vi(t,e=null){let a=He(t),s=nt(t);if(!a||!s)return;let i=Number.isInteger(e)&&e>=0&&e<3?e:null,r=i!==null&&i<a.items.length,l=r?a.items[i]:null,c="";T({title:`为 ${s.name} 选择装备`,subtitle:r?`正在更换第 ${i+1} 件装备（当前：${n.itemById.get(l)?.name||"—"}）· 选择后替换`:`已装备 ${a.items.length}/${3} · 点击装备添加到此英雄`,className:"planner-pick-sheet",html:`<div class="planner-picker">
      <label class="search-box" for="planner-item-search">${u("search",17)}<input id="planner-item-search" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="搜索装备名称…" aria-label="搜索装备"></label>
      <div class="planner-pick-list" id="planner-item-list"></div>
    </div>`,onMount({body:p,close:d}){let m=p.querySelector("#planner-item-search"),h=p.querySelector("#planner-item-list"),f=new Map(ke.map(($,k)=>[$,k])),g=()=>{let $=c.trim().toLowerCase(),k=[...n.itemById.values()].filter(b=>!$||`${b.name} ${b.id}`.toLowerCase().includes($)).sort((b,y)=>(f.get(b.category)??9)-(f.get(y.category)??9)||String(b.name).localeCompare(String(y.name),"zh-CN"));h.innerHTML=k.length?k.map(b=>{let y=a.items.some((it,ut)=>it===b.id&&ut!==i),x=r&&b.id===l,M=!r&&a.items.length>=3,F=x||y||M;return`<button type="button" class="planner-pick-row" data-pick-item="${o(b.id)}" ${F?"disabled":""}>
                  <span class="planner-item-ico">${P(b.id,{size:34})}</span>
                  <span class="planner-pick-text"><b>${o(b.name||b.id)}</b><small>${o(W[b.category]||b.category||"")}${b.composition?.length?` · ${o(b.composition.slice(0,2).join(" + "))}`:""}</small></span>
                  <span class="planner-pick-add">${x?"当前":y?"已装备":M?"已满 3 件":`${u("plus",15)} ${r?"替换":"装备"}`}</span>
                </button>`}).join(""):'<p class="panel-empty">没有找到符合条件的装备。</p>'};m.addEventListener("input",()=>{c=m.value,g()}),h.addEventListener("click",$=>{let k=$.target.closest("[data-pick-item]");if(!k||k.disabled)return;let b=k.dataset.pickItem;r?a.items[i]=b:a.items.push(b),z(),d(),E(),w(`${r?"已更换为":"已装备"} ${n.itemById.get(b)?.name||"装备"}`),setTimeout(()=>{He(t)&&us(t)},0)}),g()}})}function $i(){let t=[...n.snapshot?.comps||[]].sort((e,a)=>(e.rank||999)-(a.rank||999));T({title:"从阵容库载入",subtitle:"带入英雄、核心装备与推荐星级；自动排前后排，载入后仍可自由调整",className:"planner-pick-sheet",html:`<div class="planner-picker"><div class="planner-pick-list" id="planner-comp-list">${t.map(e=>{let a=(e.units||[]).slice(0,7).map(s=>{let i=n.championById.get(s);return i?`<img src="${o(i.asset)}" width="28" height="28" alt="${o(i.name)}" loading="lazy" decoding="async">`:""}).join("");return`<button type="button" class="planner-comp-pick" data-pick-comp="${o(e.id)}">
          <span class="planner-comp-pick-head">${I(e.tier,"sm")}<b>${o(e.title)}</b><small>#${e.rank||"—"}</small></span>
          <span class="planner-comp-pick-meta">前四 ${v(e.top4Rate,1)} · 均名 ${L(e.avgPlace,2)} · ${o(e.leveling||"")}</span>
          <span class="planner-comp-pick-units">${a}</span>
        </button>`}).join("")}</div></div>`,onMount({body:e,close:a}){e.addEventListener("click",s=>{let i=s.target.closest("[data-pick-comp]");if(!i)return;let r=i.dataset.pickComp;a(),ps(r,{fromMatch:!1})})}})}function gi(){T({title:"导入站位码",subtitle:"粘贴以 YS1- 开头的完整站位码；导入会替换当前草稿（已保存的阵容不受影响）",className:"planner-import-sheet",html:`<div class="planner-import-form">
      <label class="planner-editor-label" for="planner-import-code">站位码</label>
      <textarea id="planner-import-code" class="planner-import-text" rows="4" spellcheck="false" autocomplete="off" placeholder="YS1-xxxxxxxx-…" aria-describedby="planner-import-error"></textarea>
      <p id="planner-import-error" class="planner-import-error" role="alert" hidden></p>
      <button class="btn btn-primary full-btn" type="button" id="planner-import-go">${u("download",16)} 导入并替换站位</button>
    </div>`,onMount({body:t,close:e}){let a=t.querySelector("#planner-import-code"),s=t.querySelector("#planner-import-error"),i=t.querySelector("#planner-import-go");a.addEventListener("input",()=>{s.hidden=!0}),i.addEventListener("click",()=>{try{let r=Ae(a.value,pt());S=r,B=null,G=null,z(),e(),E(),w(`已导入「${r.name}」`)}catch(r){s.hidden=!1,s.textContent=r?.message||"站位码无法识别"}})}})}function ms(t,e){let a=nt(t);if(!a)return;if(S.units.some(l=>l.cell===e)){w("这个格子已经有英雄了，可以选择其他空位",{tone:"warn"});return}let s=Be(S,t,pt());if(!s.added){w(s.reason==="full"?`最多 ${10} 人口`:s.reason==="duplicate"?"这位英雄已经在阵容里了":"无法上阵",{tone:"warn"});return}let i=s.board,r=i.units.find(l=>l.id===t);r&&r.cell!==e&&(i=Ne(i,t,e)),S=i,B=null,j=null,z(),E(),w(`已上阵 ${a.name||"英雄"}`)}function hs(t,e){let a=n.itemById.get(e);if(!(!t||!a)){if((t.items||[]).includes(e)){w("这位英雄已经装备了这件装备",{tone:"warn"});return}if((t.items||[]).length>=3){w(`装备已满 ${3} 件，请点击英雄调整已装备槽`,{tone:"warn"});return}t.items=[...t.items||[],e],st=null,z(),E(),w(`已为 ${nt(t.id)?.name||"英雄"} 装备 ${a.name||"装备"}`)}}function be(){window.removeEventListener("pointermove",fs),window.removeEventListener("pointerup",bs),window.removeEventListener("pointercancel",vs),dt?.ghost&&dt.ghost.remove(),dt?.tile&&dt.tile.classList.remove("is-dragging"),document.querySelectorAll(".hex-cell.is-drop-hover").forEach(t=>t.classList.remove("is-drop-hover")),document.body.classList.remove("is-planner-dragging"),dt=null}function yi(t){if(t.pointerType==="mouse"&&t.button!==0||t.target.closest("input, select, textarea, a"))return;let e=t.target.closest("[data-tray-hero],[data-tray-item]");e&&(t.preventDefault(),be(),dt={pointerId:t.pointerId,x0:t.clientX,y0:t.clientY,heroId:e.dataset.trayHero||null,itemId:e.dataset.trayItem||null,tile:e,started:!1,ghost:null},window.addEventListener("pointermove",fs,{passive:!1}),window.addEventListener("pointerup",bs),window.addEventListener("pointercancel",vs))}function fs(t){let e=dt;if(!e||t.pointerId!==e.pointerId)return;let a=t.clientX-e.x0,s=t.clientY-e.y0;if(!e.started){if(Math.hypot(a,s)<7)return;if(e.started=!0,je=Date.now()+220,e.tile.classList.add("is-dragging"),e.ghost=document.createElement("div"),e.ghost.className="planner-drag-ghost",e.heroId){let l=nt(e.heroId);e.ghost.innerHTML=`<img src="${o(l?.asset||"")}" alt="">`}else e.ghost.innerHTML=P(e.itemId,{size:42});document.body.appendChild(e.ghost),document.body.classList.add("is-planner-dragging")}t.preventDefault(),e.ghost.style.transform=`translate(${t.clientX+14}px, ${t.clientY+14}px)`,document.querySelectorAll(".hex-cell.is-drop-hover").forEach(l=>l.classList.remove("is-drop-hover"));let r=document.elementFromPoint(t.clientX,t.clientY)?.closest?.("[data-planner-cell]");if(r){let l=Number(r.dataset.plannerCell),c=S.units.some(d=>d.cell===l);(e.heroId?!c:c)&&r.classList.add("is-drop-hover")}}function bs(t){let e=dt;if(!e||t.pointerId!==e.pointerId)return;let a=e.started,s=e.heroId,i=e.itemId,l=(a?document.elementFromPoint(t.clientX,t.clientY):null)?.closest?.("[data-planner-cell]");if(be(),!a||(je=Date.now()+220,!l))return;let c=Number(l.dataset.plannerCell);if(s)ms(s,c);else if(i){let p=S.units.find(d=>d.cell===c);p?hs(p,i):w("请把装备拖到已上阵英雄上",{tone:"warn"})}}function vs(t){!dt||t.pointerId!==dt.pointerId||be()}async function wi(t){if(Date.now()<je)return;let e=t.currentTarget,a=t.target.closest("[data-planner-cell]");if(a){let c=Number(a.dataset.plannerCell);if(B){let d=nt(B)?.name||"英雄";S=Ne(S,B,c),B=null,z(),E(),w(`已移动 ${d} 的站位`);return}let p=S.units.find(d=>d.cell===c);p?st?hs(p,st):us(p.id):j?ms(j,c):w("从英雄池拖动英雄到空位，或先点选一个英雄再点空位");return}let s=t.target.closest("[data-tray-mode]");if(s){let c=s.dataset.trayMode==="items"?"items":"champions";c!==fe&&(fe=c,Wt="",Ot="all",j=null,st=null,E());return}let i=t.target.closest("[data-tray-cost]");if(i){Ot=i.dataset.trayCost==="all"?"all":Number(i.dataset.trayCost),j=null,E();return}let r=t.target.closest("[data-tray-hero],[data-tray-item]");if(r){r.dataset.trayHero?(j=j===r.dataset.trayHero?null:r.dataset.trayHero,st=null,E(),j&&w(`已选中 ${nt(j)?.name||"英雄"}，点击棋盘空位放置（也可直接拖动）`)):r.dataset.trayItem&&(st=st===r.dataset.trayItem?null:r.dataset.trayItem,j=null,E(),st&&w("已选中装备，点击已上阵英雄即可装备（也可直接拖动）"));return}let l=t.target.closest("[data-planner-from-comp],[data-planner-save],[data-planner-share],[data-planner-import],[data-planner-clear],[data-planner-cancel-move],[data-planner-reseed],[data-planner-orientation],[data-planner-suggest],[data-planner-load-match],[data-planner-load-saved],[data-planner-delete-saved]");if(l){if(l.hasAttribute("data-planner-orientation")){Dt(),U=!U,rs(),Ue(U?"landscape":"portrait"),E(),requestAnimationFrame(()=>window.scrollTo({top:0,behavior:"smooth"})),w(U?"已切换横屏布局，向下滑动仍可查看羁绊、匹配与阵容板":"已切回竖屏布局");return}if(l.hasAttribute("data-planner-from-comp")){Dt(),$i();return}if(l.hasAttribute("data-planner-save")){ui();return}if(l.hasAttribute("data-planner-share")){hi();return}if(l.hasAttribute("data-planner-import")){Dt(),gi();return}if(l.hasAttribute("data-planner-clear")){mi();return}if(l.hasAttribute("data-planner-reseed")){fi();return}if(l.hasAttribute("data-planner-cancel-move")){B=null,E();return}if(l.dataset.plannerSuggest){let c=Be(S,l.dataset.plannerSuggest,pt());if(!c.added){w(c.reason==="full"?`最多 ${10} 人口`:"这位英雄已在阵容中",{tone:"warn"});return}S=c.board,B=null,z(),E(),w(`已上阵 ${nt(l.dataset.plannerSuggest)?.name||"英雄"}`);return}if(l.dataset.plannerLoadMatch){Dt(),ps(l.dataset.plannerLoadMatch,{fromMatch:!0});return}if(l.dataset.plannerLoadSaved){let c=_t().find(d=>d.id===l.dataset.plannerLoadSaved);if(!c)return;let p=ct(c,pt());p.id=c.id,S=p,B=null,G=null,z(),E(),w(`已载入「${S.name}」`);return}if(l.dataset.plannerDeleteSaved){let c=l.dataset.plannerDeleteSaved,p=_t().find(m=>m.id===c);if(!await St({title:"删除已保存的阵容？",message:`「${p?.name||"未命名阵容"}」将从本机永久删除；当前棋盘不会被清空。`,confirmLabel:"删除",danger:!0}))return;Ua(c),S.id===c&&(S.id=null),z(),E(),w("已删除已保存阵容");return}}}function $s(t){let e=t.querySelector(".planner-view");if(!e)return;e.addEventListener("click",wi),e.addEventListener("pointerdown",yi);let a=e.querySelector("#planner-tray-search");a&&a.addEventListener("input",()=>{Wt=a.value,ri()});let s=e.querySelector("#planner-name");s&&(s.addEventListener("input",()=>{S.name=s.value.slice(0,30),qt(S)}),s.addEventListener("blur",()=>{let i=s.value.trim().slice(0,30)||"我的阵容";S.name=i,s.value=i,qt(S)}))}function gs(t){return ft=t,ns!==t.key&&(ns=t.key,ii(t)),ds()}function ys(t){Ct=t,$s(t),U&&Ue("landscape")}function ws(){U&&(U=!1,j=null,st=null,be(),rs(),Ue("portrait"))}var ks={home:{render:$a,mount:ga},heroes:{render:ya,mount:wa},hero:{render:Sa,mount:xa},comps:{render:La,mount:Ca},comp:{render:Ia,mount:Ra},items:{render:Ea,mount:Aa},me:{render:Wa,mount:Ja},compare:{render:ts,mount:es},planner:{render:gs,mount:ys}},Is={days:[{id:1,label:"近 1 天",short:"1天"},{id:3,label:"近 3 天",short:"3天"},{id:7,label:"近 7 天",short:"7天"}],ranks:[{id:"all",label:"全段位",hint:"黑铁至王者"},{id:"platinum",label:"铂金+",hint:"铂金及以上 · 推荐"},{id:"diamond",label:"钻石+",hint:"钻石及以上"},{id:"master",label:"大师+",hint:"大师及以上 · 高分局"}]},Si={IRON:"黑铁",BRONZE:"青铜",SILVER:"白银",GOLD:"黄金",PLATINUM:"铂金",EMERALD:"翡翠",DIAMOND:"钻石",MASTER:"大师",GRANDMASTER:"宗师",CHALLENGER:"王者"},xi=[{id:"home",href:"#/home",label:"首页",icon:"home"},{id:"heroes",href:"#/heroes",label:"英雄",icon:"heroes"},{id:"comps",href:"#/comps",label:"阵容",icon:"comps"},{id:"items",href:"#/items",label:"装备",icon:"items"},{id:"me",href:"#/me",label:"我的",icon:"me"}],ve={home:"弈势 · 云顶之弈实时数据",heroes:"英雄强度榜 · 弈势",comps:"阵容雷达 · 弈势",items:"装备与羁绊 · 弈势",me:"我的 · 弈势",compare:"英雄对比 · 弈势",planner:"阵容工坊 · 弈势"},jt="",Ve="",bt=null,Ss=null,Q=!0,ze=!1,ge=!1,It=(t,e=document)=>e.querySelector(t);function ye(){let a=`/${(location.hash||"#/home").replace(/^#\/?/,"").split("?")[0].replace(/\/+$/,"")||"home"}`;return n.route.path=a,{...ea(),path:a}}function Rs(t){n.route={...t}}function Li(){window.history.length>1?window.history.back():location.hash="#/me"}function Ke(t){let e=It("#tabbar");if(!e)return;let a=["hero","comp","compare","planner"].includes(t.name);e.hidden=a,document.body.classList.toggle("is-detail-route",a),document.body.classList.toggle("is-tab-route",!a);let s=t.name==="hero"?"heroes":t.name==="comp"?"comps":t.name==="compare"||t.name==="planner"?"":t.name;e.querySelectorAll(".tab-item").forEach(i=>{let r=i.dataset.tab===s;i.classList.toggle("is-active",r),r?i.setAttribute("aria-current","page"):i.removeAttribute("aria-current")})}function Ci(){let t=It("#tabbar");t&&(t.innerHTML=xi.map(e=>`<a class="tab-item" href="${e.href}" data-tab="${e.id}"><span class="tab-ico">${u(e.icon,22)}</span><span class="tab-label">${e.label}</span></a>`).join(""))}function Xt(){return Is}function $e(t){if(!t)return;n.status=t,t.filters?.days&&t.filters?.ranks&&(n.filters=t.filters),t.defaults&&(n.defaults=t.defaults);let e=n.filters?.days?.some(s=>s.id===n.filter.days),a=n.filters?.ranks?.some(s=>s.id===n.filter.rank);if(!e||!a){let s=n.defaults||{days:3,rank:"platinum"};mt({days:s.days,rank:s.rank}),n.filter={days:s.days,rank:s.rank},mt({})}}function we(t,e){let a=It("#view");if(!a)return;let s=It("#tabbar");s&&(s.hidden=!0),a.innerHTML=`
    <div class="boot-screen">
      <div class="boot-brand">${Nt(52)}<div><b>弈势</b><small>TFT LIVE</small></div></div>
      <div class="boot-error-card">
        <div class="boot-error-ico">${u("wifiOff",28)}</div>
        <h1>${o(t)}</h1>
        <p>${o(e||"请确认网络连接后重试。")}</p>
        <div class="boot-error-actions">
          <button class="btn btn-primary" type="button" data-action="retry-boot">${u("refresh",17)} 重新加载</button>
        </div>
        <small>如果是在手机上访问，请确认服务器正在运行、手机与电脑在同一网络；或稍后再试。</small>
      </div>
    </div>`,window.__YISHI_BOOTED__=!0}function Ms(){let t=It("#view");if(!t)return;let e=Tt(),a=!n.metaLoading&&n.metaError,s=n.metaError||"正在获取最新的英雄、阵容与装备数据…";t.innerHTML=`
    ${X({refresh:!0,search:!1})}
    <div class="view blocking-view">
      <div class="page-heading">
        <div class="page-heading-copy">
          <div class="eyebrow">${a?"CONNECTION ISSUE":"LOADING LIVE DATA"}</div>
          <h1>${a?"数据暂时没有赶上":"正在读取版本数据"}</h1>
          <p>${o(a?"实时源暂时不可用，已保留你的操作与网络设置。":`正在加载 ${e.rank} · ${e.days} 的快照。`)}</p>
        </div>
      </div>
      <div class="context-row">
        <button class="filter-trigger" type="button" data-action="open-filter">${u("sliders",16)}<span>${o(e.rank)} · ${o(e.days)}</span>${u("chevronDown",14)}</button>
        <span class="update-pill"><span class="live-indicator is-stale"><i class="live-dot"></i><span>${a?"暂不可用":"加载中"}</span></span></span>
      </div>
      ${a?`<div class="notice notice-warn">${u("wifiOff",16)}<div><b>无法获取该范围的数据</b><span>${o(s)}</span></div></div><div class="blocking-actions"><button class="btn btn-primary" type="button" data-action="retry-meta">${u("refresh",17)} 再试一次</button><button class="btn btn-soft" type="button" data-action="open-filter">换个数据范围</button></div>`:`<div class="loading-line"><span class="spinner"></span>${o(s)}</div>${ha(5,"hero")}`}
    </div>`,Ke(n.route)}async function Ii(){let t=q(),e=At(t);e?(n.snapshot=e,n.metaLoading=!1):(n.metaLoading=!0,n.snapshot=null),e&&R({preserveScroll:!1,animation:!1,initial:!0});try{let a=await Kt(n.filter.days,n.filter.rank);if(q()!==t)return;wt(a),n.snapshot=a,n.metaLoading=!1,n.metaError=null,e?(a.updatedAt!==e.updatedAt||a.stale!==e.stale||a.fetchedAt!==e.fetchedAt)&&R({preserveScroll:!0,animation:!1}):R({preserveScroll:!1,animation:!0,initial:!0})}catch(a){if(q()!==t)return;n.metaLoading=!1,n.metaError=a?.message||"加载失败",e?(R({preserveScroll:!0,animation:!1}),n.online&&w("实时更新失败，当前展示最近一次缓存",{tone:"warn"})):R({preserveScroll:!1,animation:!1})}}async function Ut(t,e=null){if(ge)return;let a=q();if(!(e?.key&&e.key!==a)&&!(t==="sse"&&e?.updatedAt&&n.snapshot?.filter?.key===a&&e.updatedAt===n.snapshot.updatedAt)){ge=!0;try{let s=await Kt(n.filter.days,n.filter.rank);if(q()!==a)return;let i=!n.snapshot||n.snapshot.filter?.key!==a||s.updatedAt!==n.snapshot.updatedAt||s.fetchedAt!==n.snapshot.fetchedAt||s.stale!==n.snapshot.stale;wt(s),n.snapshot=s,n.pendingUpdate=!1,Qe(),i&&(R({preserveScroll:!0,animation:!1}),t!=="poll"&&w(`已同步最新数据 · ${H(s.updatedAt)}`,{iconName:"refresh",duration:2200})),n.sseConnected=!!(bt&&bt.readyState===1)}catch{}finally{ge=!1}}}async function Zt(){if(n.online&&!(ge||n.metaLoading))try{let t=await Le();n.status=t,t.filters?.days&&t.filters?.ranks&&(n.filters=t.filters);let e=q(),a=t.snapshots?.find(s=>s.key===e);a&&n.snapshot&&(Number(a.fetchedAt)>Number(n.snapshot.fetchedAt||0)||a.updatedAt!==n.snapshot.updatedAt||a.stale===!1&&n.snapshot.stale===!0)&&(n.prefs.autoRefresh?await Ut("poll"):Ge())}catch{}}async function Ri(){if(!ze){ze=!0,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.add("is-spinning")),n.prefs.haptics&&A(8);try{let t=await na(n.filter.days,n.filter.rank);wt(t),(n.snapshot?.filter?.key===t.filter?.key||!n.snapshot)&&(n.snapshot=t,n.metaError=null,n.metaLoading=!1),n.pendingUpdate=!1,Qe(),R({preserveScroll:!0,animation:!1}),t.throttled?w("刚刚已同步过，稍后再试"):t.refreshFailed?w("上游暂时繁忙，继续展示最近一次快照",{tone:"warn"}):w(`已同步最新数据 · ${H(t.updatedAt)}`,{iconName:"refresh"})}catch(t){w(t?.message||"刷新失败，请稍后重试",{tone:"error",iconName:"info"})}finally{ze=!1,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.remove("is-spinning"))}}}function Ge(){n.pendingUpdate=!0,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.add("has-update"))}function Qe(){document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.remove("has-update"))}async function Mi(t,e){if(t===n.filter.days&&e===n.filter.rank){K();return}mt({days:t,rank:e}),n.filter={days:t,rank:e},n.ui.heroLimit=15,n.ui.compLimit=10,n.ui.itemLimit=12,n.ui.traitLimit=12,n.pendingUpdate=!1,Qe();let a=q(),s=At(a);n.metaError=null,n.metaLoading=!0,n.snapshot=s||null,R({preserveScroll:!1,animation:!1,scrollTop:!0});try{let i=await Kt(t,e);if(q()!==a)return;wt(i),n.snapshot=i,n.metaLoading=!1,n.metaError=null,R({preserveScroll:!!s,animation:!1})}catch(i){if(q()!==a)return;n.metaLoading=!1,n.metaError=i?.message||"加载失败",R({preserveScroll:!!s,animation:!1}),s&&w("实时更新失败，当前展示本地缓存",{tone:"warn"})}}function xs(t){if(t.name==="hero"){let e=n.championById.get(t.params.id);return e?`${e.name} · 英雄数据 · 弈势`:ve.heroes}if(t.name==="comp"){let e=n.snapshot?.comps?.find(a=>a.id===t.params.id);return e?`${e.title} · 阵容详情 · 弈势`:ve.comps}return ve[t.name]||ve.home}function R({preserveScroll:t=!1,animation:e=!0,scrollTop:a=!1,initial:s=!1,route:i=null}={}){i?Rs(i):n.route=ye();let r=n.route,l=It("#view");if(!l)return;let c=r.key!==jt;c&&(jt=r.key);let p=window.scrollY||0;if(l.classList.toggle("no-enter",!e),!n.catalog){we("基础数据还没有准备好","无法加载本地或线上的游戏目录数据。");return}if(!n.snapshot){Ms(),Ke(r),document.title=xs(r),(a||c||s)&&requestAnimationFrame(()=>window.scrollTo(0,0));return}let d=ks[r.name]||ks.home;if(Ve==="planner"&&r.name!=="planner")try{ws?.()}catch{}let m;try{m=d.render(r)}catch(f){console.error("[render]",f),m=`<div class="view"><div class="empty-state">${u("info",30)}<h3>页面渲染遇到问题</h3><p>${o(f?.message||"未知错误")}</p><button class="btn btn-primary" type="button" data-action="reload-page">重新加载</button></div></div>`}let h=p;l.innerHTML=m;try{d.mount?.(l,r)}catch(f){console.error("[mount]",f)}Ke(r),document.title=xs(r),Ve=r.name,document.body.classList.toggle("is-home",r.name==="home"),document.body.classList.toggle("is-planner",r.name==="planner"),e||requestAnimationFrame(()=>l.classList.remove("no-enter")),a||c&&!t||s?requestAnimationFrame(()=>window.scrollTo(0,0)):t&&requestAnimationFrame(()=>window.scrollTo(0,h))}async function Ei(t){let e=t.dataset.sharePath||"/home",a=t.dataset.shareTitle||"弈势 · 云顶之弈实时数据",s=t.dataset.shareText||"实时查看云顶之弈英雄胜率、阵容与装备数据。",i=!!window.__YISHI_LOCAL_MODE__,r=`${location.origin}${location.pathname}#${e}`;if(navigator.share)try{await navigator.share(i?{title:a,text:s}:{title:a,text:s,url:r});return}catch(c){if(c?.name==="AbortError")return}await Pt(i?s:`${s}
${r}`)?w(i?"数据文案已复制，去粘贴分享吧":"链接与文案已复制，去粘贴分享吧"):w("复制失败，请手动复制地址栏链接",{tone:"warn"})}function Ai(t){let e=t.target.closest("[data-action]");if(!e)return;switch(e.dataset.action){case"open-search":t.preventDefault(),Es();break;case"refresh":t.preventDefault(),Ri();break;case"retry-boot":t.preventDefault(),location.reload();break;case"open-filter":t.preventDefault(),Bi();break;case"open-info":t.preventDefault(),Xa();break;case"open-item":t.preventDefault(),Ta(e.dataset.itemId);break;case"open-trait":t.preventDefault(),Ba(e.dataset.traitId);break;case"open-compare-picker":t.preventDefault(),as();break;case"toggle-fav":{t.preventDefault();let s=e.dataset.favType,i=e.dataset.favId;if(s!=="units"&&s!=="comps")break;let r=ae(s,i);n.prefs.haptics&&A(6),w(r?s==="units"?"已收藏英雄":"已收藏阵容":"已取消收藏"),R({preserveScroll:!0,animation:!1});break}case"toggle-compare":{t.preventDefault();let s=e.dataset.unitId,i=Vt(s);if(i.reason==="full"){w("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"});break}n.prefs.haptics&&A(6),i.added?w(`已加入对比（${i.count}/3）${i.count>=2?" · 点击按钮进入对比":""}`):w("已从对比中移除"),R({preserveScroll:!0,animation:!1});break}case"share":t.preventDefault(),Ei(e);break;case"go-back":t.preventDefault(),Li();break;case"skip-main":t.preventDefault(),It("#view")?.focus();break;case"retry-meta":t.preventDefault(),n.filter&&Ti();break;case"reload-page":location.reload();break;default:break}}async function Ti(){let{days:t,rank:e}=n.filter;n.metaLoading=!0,n.metaError=null,R({preserveScroll:!1,animation:!1});try{let a=await Kt(t,e);if(q()!==q(t,e))return;wt(a),n.snapshot=a,n.metaLoading=!1,R({preserveScroll:!1,animation:!1})}catch(a){n.metaLoading=!1,n.metaError=a?.message||"加载失败",R({preserveScroll:!1,animation:!1})}}function Ls(t){let e=(n.filters?.ranks||Is.ranks).find(a=>a.id===t);return e?Array.isArray(e.tiers)&&e.tiers.length?`${e.hint||""}（${e.tiers.map(a=>Si[a]||a).join(" / ")}）`.trim():e.hint||"":""}function Bi(){let t=n.filters||Xt(),e={days:n.filter.days,rank:n.filter.rank},a=q(e.days,e.rank),s=n.snapshot?.filter?.key===a?n.snapshot:null,i=`
    <div class="filter-sheet">
      <p class="filter-intro">${u("info",15)}<span>数据范围同时作用于首页、英雄、阵容、装备与对比。切换后会读取对应快照，通常只需几秒。</span></p>
      <section class="filter-group" aria-labelledby="filter-rank-label">
        <h3 id="filter-rank-label">段位范围</h3>
        <div class="filter-options filter-ranks" role="radiogroup" aria-labelledby="filter-rank-label">
          ${t.ranks.map(r=>`<button class="filter-option ${e.rank===r.id?"is-selected":""}" type="button" role="radio" aria-checked="${e.rank===r.id}" data-filter-rank="${o(r.id)}">
              <span class="filter-radio" aria-hidden="true"><i></i></span>
              <span class="filter-option-text"><b>${o(r.label)}</b><small>${o(r.hint||"")}</small></span>
            </button>`).join("")}
        </div>
        <p class="filter-help" id="filter-rank-help">${o(Ls(e.rank))}</p>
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
        <button class="btn btn-primary" type="button" data-filter-apply>${u("check",17)} 应用并刷新</button>
      </div>
    </div>`;T({title:"选择数据范围",subtitle:"段位 × 时间窗口",html:i,className:"filter-sheet-wrap",onMount({body:r,close:l}){let c=r.querySelector("#filter-rank-help"),p=r.querySelector("#filter-sample"),d=()=>{r.querySelectorAll("[data-filter-rank]").forEach(f=>{let g=f.dataset.filterRank===e.rank;f.classList.toggle("is-selected",g),f.setAttribute("aria-checked",String(g))}),r.querySelectorAll("[data-filter-days]").forEach(f=>{let g=Number(f.dataset.filterDays)===Number(e.days);f.classList.toggle("is-selected",g),f.setAttribute("aria-checked",String(g))}),c.textContent=Ls(e.rank);let m=q(e.days,e.rank),h=m===a?s:At(m);if(h){let f=t.days.find($=>$.id===e.days)?.label||`近 ${e.days} 天`,g=t.ranks.find($=>$.id===e.rank)?.label||e.rank;p.innerHTML=`<span class="sample-dot"></span><span>${o(g)} · ${o(f)} 约有 <b class="num">${V(h.sample)}</b> 场样本${m===a?"（当前）":"（已缓存，切换更快）"}</span>`}else p.innerHTML='<span class="sample-dot"></span><span>该范围尚未缓存，应用后将从实时数据源抓取。</span>'};r.addEventListener("click",m=>{let h=m.target.closest("[data-filter-rank]"),f=m.target.closest("[data-filter-days]");h?(e.rank=h.dataset.filterRank,n.prefs.haptics&&A(5),d()):f?(e.days=Number(f.dataset.filterDays),n.prefs.haptics&&A(5),d()):m.target.closest("[data-filter-cancel]")?l():m.target.closest("[data-filter-apply]")&&(l(),Mi(e.days,e.rank))}),d()}})}function Ni(t){let e=t.trim().toLowerCase();if(!e)return null;let a=e.split(/\s+/).filter(Boolean),s=n.snapshot,i=m=>a.every(h=>m.toLowerCase().includes(h)),r=new Map((s?.units||[]).map(m=>[m.id,m])),l=n.catalog.champions.filter(m=>i(`${m.name} ${m.traits.join(" ")} ${m.roleLabel} ${m.id}`)).sort((m,h)=>(r.get(h.id)?.rank||99)-(r.get(m.id)?.rank||99)).slice(0,4),c=(s?.comps||[]).filter(m=>i(`${m.title} ${m.featured.join(" ")} ${m.units.map(h=>n.championById.get(h)?.name||"").join(" ")} ${m.traits.map(h=>h.name).join(" ")}`)).slice(0,3),p=(s?.items||[]).filter(m=>i(`${n.itemById.get(m.id)?.name||""} ${W[m.category]||""}`)).slice(0,4),d=(s?.traitSummary||[]).filter(m=>i(`${n.traitById.get(m.id)?.name||""}`)).slice(0,3);return{heroes:l,comps:c,items:p,traits:d,unitMap:r,total:l.length+c.length+p.length+d.length}}function Pi(t){if(!t)return"";if(!t.total)return`<div class="search-empty">${u("search",28)}<h3>没有找到“${o(t.query||"")}”</h3><p>试试英雄名、羁绊名或装备名，例如“洛”“法师”“水银”。</p></div>`;let{heroes:e,comps:a,items:s,traits:i,unitMap:r}=t,l=[];return e.length&&l.push(`<section class="search-group"><h4>英雄 <small>${e.length}</small></h4>${e.map(c=>{let p=r.get(c.id);return`<a class="search-result-row" href="#/hero/${encodeURIComponent(c.id)}"><img src="${o(c.asset)}" width="40" height="40" alt="" loading="lazy" decoding="async"><span><b>${o(c.name)}</b><small>${c.cost} 费 · ${c.traits.slice(0,2).map(o).join(" · ")}</small></span><em>${p?`登顶 ${v(p.winRate,1)}`:""}</em>${u("chevronRight",14)}</a>`}).join("")}</section>`),a.length&&l.push(`<section class="search-group"><h4>阵容 <small>${a.length}</small></h4>${a.map(c=>`<a class="search-result-row" href="#/comp/${encodeURIComponent(c.id)}"><img src="${o(n.championById.get(c.units[0])?.asset||"")}" width="40" height="40" alt="" loading="lazy" decoding="async"><span><b>${o(c.title)}</b><small>${o(c.leveling)} · ${c.units.length} 人成型</small></span><em>前四 ${v(c.top4Rate,1)}</em>${u("chevronRight",14)}</a>`).join("")}</section>`),s.length&&l.push(`<section class="search-group"><h4>装备 <small>${s.length}</small></h4>${s.map(c=>`<button class="search-result-row" type="button" data-action="open-item" data-item-id="${o(c.id)}"><span class="search-item-ico">${(()=>{let p=n.itemById.get(c.id);return p?`<img src="${o(p.icon)}" width="40" height="40" alt="" loading="lazy" decoding="async">`:""})()}</span><span><b>${o(n.itemById.get(c.id)?.name||"")}</b><small>${o(W[c.category]||"装备")}</small></span><em>前四 ${v(c.top4Rate,1)}</em>${u("chevronRight",14)}</button>`).join("")}</section>`),i.length&&l.push(`<section class="search-group"><h4>羁绊 <small>${i.length}</small></h4>${i.map(c=>{let p=n.traitById.get(c.id);return`<button class="search-result-row" type="button" data-action="open-trait" data-trait-id="${o(c.id)}"><span class="search-item-ico"><img src="${o(p?.icon||"")}" width="40" height="40" alt="" loading="lazy" decoding="async"></span><span><b>${o(p?.name||"")}</b><small>${c.isUnique?"独特羁绊":`最佳 ${c.units||"—"} 人档位`}</small></span><em>前四 ${v(c.top4Rate,1)}</em>${u("chevronRight",14)}</button>`}).join("")}</section>`),l.join("")}function Es(){let t=n.snapshot,e=t?.units?.[0]?n.championById.get(t.units[0].id):null,a=t?.comps?.[0],s=t?.items?.find(c=>c.category==="completed"),i=[e?.name,a?.featured?.[0]||a?.title?.split("·")[1]?.trim(),n.itemById.get(s?.id)?.name,"法师","护卫"].filter(Boolean).slice(0,5),r=null,l=`
    <div class="search-overlay">
      <label class="search-box search-sheet-box" for="global-search">${u("search",19)}<input id="global-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄、阵容、装备、羁绊…" aria-label="全局搜索"><button class="search-clear" type="button" data-global-clear aria-label="清空搜索" hidden>${u("close",15)}</button></label>
      <div class="search-suggest" id="global-suggest"><span>试试搜索</span>${i.map(c=>`<button type="button" class="search-chip" data-search-suggest="${o(c)}">${o(c)}</button>`).join("")}</div>
      <div class="search-results" id="global-results" aria-live="polite">
        <div class="search-start">
          <div class="search-start-art">${u("search",28)}</div>
          <h3>搜点什么？</h3>
          <p>输入英雄、羁绊或装备名称；当前快照中的 ${t?.units?.length||0} 位英雄、${t?.comps?.length||0} 套阵容都能查到。</p>
        </div>
      </div>
    </div>`;T({title:"全局搜索",subtitle:`SET ${n.catalog.setNumber} · ${t?.patch?.label||""} · 当前数据范围`,html:l,className:"search-sheet",onMount({body:c,close:p}){let d=c.querySelector("#global-search"),m=c.querySelector("#global-results"),h=c.querySelector("[data-global-clear]"),f=()=>{let g=d.value;if(h&&(h.hidden=!g),!g.trim()){r=null,m.innerHTML=`<div class="search-start"><div class="search-start-art">${u("search",28)}</div><h3>搜点什么？</h3><p>输入英雄、羁绊或装备名称；当前快照中的 ${t?.units?.length||0} 位英雄、${t?.comps?.length||0} 套阵容都能查到。</p></div>`;return}r=Ni(g),r.query=g,m.innerHTML=Pi(r)};d?.addEventListener("input",f),d?.addEventListener("search",f),h?.addEventListener("click",()=>{d.value="",d.focus({preventScroll:!0}),f()}),c.addEventListener("click",g=>{let $=g.target.closest("[data-search-suggest]");if($){d.value=$.dataset.searchSuggest,d.focus({preventScroll:!0}),f();return}g.target.closest("a[href]")&&p()}),requestAnimationFrame(()=>d?.focus({preventScroll:!0}))}})}function Fi(){if(!window.__YISHI_LOCAL_MODE__&&!(!("EventSource"in window)||bt)){try{bt=new EventSource("/api/events")}catch{bt=null;return}bt.onopen=()=>{n.sseConnected=!0,n.pendingUpdate&&n.prefs.autoRefresh&&Ut("reconnect"),document.querySelectorAll(".live-indicator.is-offline").forEach(t=>t.classList.remove("is-offline"))},bt.addEventListener("hello",()=>{n.sseConnected=!0}),bt.addEventListener("meta",t=>{let e=null;try{e=JSON.parse(t.data||"{}")}catch{return}if(e.key===q()){if(!n.prefs.autoRefresh){Ge();return}if(document.visibilityState==="hidden"){n.pendingUpdate=!0;return}Ut("sse",e)}}),bt.onerror=()=>{n.sseConnected=!1}}}function qi(){clearInterval(Ss),Ss=setInterval(()=>{document.visibilityState==="visible"&&n.online&&Zt()},60*1e3)}function _i(){document.visibilityState==="visible"&&(n.pendingUpdate&&n.prefs.autoRefresh?Ut("visibility"):Zt())}function Hi(){window.__YISHI_LOCAL_MODE__||"serviceWorker"in navigator&&window.isSecureContext&&navigator.serviceWorker.register("/sw.js",{scope:"/"}).then(t=>{n.swReady=!0,t.waiting&&t.waiting.postMessage({type:"SKIP_WAITING"}),t.addEventListener("updatefound",()=>{let e=t.installing;e&&e.addEventListener("statechange",()=>{e.state==="installed"&&navigator.serviceWorker.controller&&w("新版本已就绪，重新打开应用后生效",{iconName:"refresh",duration:3200})})}),(location.hostname==="localhost"||location.hostname==="127.0.0.1")&&navigator.serviceWorker.ready.then(e=>{setTimeout(()=>e.active?.postMessage({type:"PRECACHE_ART"}),6e3)}).catch(()=>{})}).catch(()=>{n.swReady=!1})}var Cs=!1;function Di(){Cs||(Cs=!0,document.addEventListener("click",Ai),window.addEventListener("hashchange",()=>{let t=ye();if(Q){n.catalog&&n.snapshot?(K(),R({route:t,preserveScroll:!1,animation:!0,scrollTop:!0})):(Rs(t),jt=t.key);return}K();let e=t.key!==jt;R({route:t,preserveScroll:!1,animation:!0,scrollTop:e})}),window.addEventListener("yishi:rerender",t=>{Q||R({preserveScroll:t.detail?.preserveScroll!==!1,animation:!1})}),window.addEventListener("yishi:check-updates",()=>Zt()),window.addEventListener("yishi-local-updated",t=>{if(Q)return;let e=t.detail?.key;if(!(!e||e!==q())){if(!n.prefs.autoRefresh){Ge();return}document.visibilityState==="visible"?Ut("local",{key:e}):n.pendingUpdate=!0}}),window.addEventListener("online",()=>{n.online=!0,Q||R({preserveScroll:!0,animation:!1}),n.pendingUpdate&&n.prefs.autoRefresh?Ut("online"):Zt()}),window.addEventListener("offline",()=>{n.online=!1,Q||R({preserveScroll:!0,animation:!1})}),document.addEventListener("visibilitychange",()=>{Q||_i()}),window.addEventListener("beforeinstallprompt",t=>{t.preventDefault(),n.installPrompt=t,!Q&&n.route.name==="me"&&R({preserveScroll:!0,animation:!1})}),window.addEventListener("appinstalled",()=>{n.installPrompt=null,n.standalone=!0,w("弈势已安装到你的设备"),!Q&&n.route.name==="me"&&R({preserveScroll:!0,animation:!1})}),window.addEventListener("keydown",t=>{(t.ctrlKey||t.metaKey)&&t.key.toLowerCase()==="k"&&(t.preventDefault(),Es())}))}async function Oi(){Q=!0,Ci(),Di(),n.standalone=!!window.__YISHI_LOCAL_MODE__||window.matchMedia?.("(display-mode: standalone)")?.matches||window.navigator.standalone===!0,n.online=navigator.onLine!==!1,Je();let t=Xe();t&&(ee(t),n.catalogSource="cache"),n.route=ye(),jt=n.route.key,window.scrollTo(0,0);let e=!1,a=n.catalog?At(q()):null;n.catalog&&a&&(n.filters=Xt(),$e({filters:n.filters,defaults:{days:3,rank:"platinum"}}),n.snapshot=a,n.metaLoading=!1,e=!0,R({route:n.route,preserveScroll:!1,animation:!0,initial:!0}));let s=!1;if(n.online)try{let i=await sa(n.prefs.days,n.prefs.rank);if(i?.catalog&&i?.meta&&(ee(i.catalog),xe(i.catalog),n.catalogSource="network",n.filters=i.status?.filters||Xt(),n.status=i.status||null,$e(i.status||{filters:n.filters,defaults:n.defaults}),i.meta.filter?.key===q())){let r=n.snapshot,l=!r||r.filter?.key!==i.meta.filter.key||r.updatedAt!==i.meta.updatedAt||r.fetchedAt!==i.meta.fetchedAt||r.stale!==i.meta.stale;wt(i.meta),n.snapshot=i.meta,n.metaLoading=!1,n.metaError=null,s=!0,e?l&&R({route:n.route,preserveScroll:!0,animation:!1}):R({route:n.route,preserveScroll:!1,animation:!0,initial:!0})}}catch(i){console.info("[boot] bootstrap fast path unavailable:",i?.message||i)}if(!s&&!e){let i=null;try{let[r,l]=await Promise.all([aa(),Le().catch(()=>null)]);ee(r),xe(r),n.catalogSource="network",i=l,i&&$e(i)}catch(r){if(!n.catalog){Q=!1,we("暂时连不上弈势服务",r?.message||"无法加载基础目录数据");return}n.filters=Xt()}if(!n.catalog){Q=!1,we("暂时连不上弈势服务","无法加载基础目录数据");return}n.filters||(n.filters=Xt()),$e(i||{filters:n.filters,defaults:{days:3,rank:"platinum"}}),n.route=ye(),jt=n.route.key,At(q())||Ms(),await Ii(),(!Ve||!n.snapshot)&&R({route:n.route,preserveScroll:!0,animation:!1,initial:!0})}Q=!1,Fi(),qi(),Hi(),Zt(),window.__YISHI_BOOTED__=!0,setTimeout(()=>{Za?.().catch(i=>console.info("[startup-update]",i?.message||i))},350)}Oi().catch(t=>{console.error("[boot]",t),Q=!1,we("弈势启动时遇到问题",t?.message||"请刷新页面重试"),window.__YISHI_BOOTED__=!0});})();
