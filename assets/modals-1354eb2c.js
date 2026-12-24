const y="https://rickandmortyapi.com/api",u=new Map,E=(t,e={})=>{const a=new URL(`${y}${t}`);return Object.entries(e).forEach(([n,s])=>{if(s==null)return;const o=String(s).trim();o!==""&&o.toLowerCase()!=="all"&&a.searchParams.set(n,o)}),a.toString()},p=async(t,{emptyOn404:e=!1}={})=>{if(u.has(t))return u.get(t);const a=await fetch(t);if(a.status===404&&e){const s={results:[],info:{count:0,pages:0,next:null,prev:null}};return u.set(t,s),s}if(!a.ok)throw new Error(`HTTP ${a.status} for ${t}`);const n=await a.json();return u.set(t,n),n},j=(t={})=>p(E("/character",t),{emptyOn404:!0}),T=(t={})=>p(E("/episode",t),{emptyOn404:!0}),U=t=>p(`${y}/character/${t}`),M=t=>p(`${y}/episode/${t}`),k=async(t=[],e=20)=>{const a=t.slice(0,e);if(!a.length)return[];const s=a[0].includes("/episode/")?"episode":"character",o=a.map(c=>c.split("/").pop()).filter(Boolean);if(!o.length)return[];try{const c=await p(`${y}/${s}/${o.join(",")}`);return Array.isArray(c)?c:[c]}catch(c){return console.error("[API fetchByUrls]",c),[]}},l=(t="")=>String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;"),I=(t=[])=>t.map(e=>{var a,n;return`
      <li data-character-id="${e.id}">
        <div class="character-card__thumb is-loading">
          <img
            class="character-card__img"
            src="${l(e.image)}"
            alt="${l(e.name)}"
            width="300"
            height="300"
            decoding="async"
          />
        </div>
        <h3 class="character-card__name">${l(e.name)}</h3>
        <p class="character-card__meta"><span>Origin:</span> ${l(((a=e.origin)==null?void 0:a.name)||"Unknown")}</p>
        <p class="character-card__meta"><span>Location:</span> ${l(((n=e.location)==null?void 0:n.name)||"Unknown")}</p>
      </li>
    `}).join(""),q=(t=[])=>t.map(e=>`
      <li class="modal-episodes__item" data-episode-id="${e.id}" style="cursor: pointer;">
        <h4 class="modal-episodes__name">${l(e.name)}</h4>
        <div class="modal-episodes__meta">
          <div>
            <span class="modal-info__label">Air date</span>
            <span class="modal-info__value">${l(e.air_date)}</span>
          </div>
          <div>
            <span class="modal-info__label">Episode</span>
            <span class="modal-info__value">${l(e.episode)}</span>
          </div>
        </div>
      </li>
    `).join(""),L={1:new URL("/Rick-and-Morty/assets/season1-56be9eaa.png",self.location).href,2:new URL("/Rick-and-Morty/assets/season2-d89bfb43.png",self.location).href,3:new URL("/Rick-and-Morty/assets/season3-4b14a565.png",self.location).href,4:new URL("/Rick-and-Morty/assets/season4-014eee75.png",self.location).href,5:new URL("/Rick-and-Morty/assets/season5-e55854d5.png",self.location).href,6:new URL("/Rick-and-Morty/assets/season6-f6026f50.png",self.location).href},d=(t="")=>String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;"),A=(t="")=>{const e=String(t).match(/S0?([1-6])/i);return e?Number(e[1]):1},O=(t=[])=>t.map(e=>{const a=A(e.episode),n=L[a]||L[1];return`
        <li data-episode-id="${e.id}">
          <article class="episode-card" style="--episode-bg: url('${d(n)}');">
            <h3 class="episode-card__title">${d(e.name)}</h3>
            <div class="episode-card__meta">
              <div class="episode-card__info">
                <span class="episode-card__label">Season</span>
                <span class="episode-card__value">${a}</span>
              </div>
              <div class="episode-card__info">
                <span class="episode-card__label">Air date</span>
                <span class="episode-card__value">${d(e.air_date)}</span>
              </div>
            </div>
          </article>
        </li>
      `}).join(""),b=(t=[])=>t.map(e=>`
      <li class="modal-characters__item" data-character-id="${e.id}" style="cursor: pointer;">
        <img
          src="${d(e.image)}"
          alt="${d(e.name)}"
          class="modal-characters__avatar"
          loading="lazy"
        />
        <span class="modal-characters__name">${d(e.name)}</span>
      </li>
    `).join(""),f=()=>({charBackdrop:document.querySelector("[data-character-modal]"),epBackdrop:document.querySelector("[data-episode-modal]")});let _=null;const R=()=>{document.body.style.overflow="hidden"},x=()=>{const{charBackdrop:t,epBackdrop:e}=f(),a=!t||t.classList.contains("is-hidden"),n=!e||e.classList.contains("is-hidden");a&&n&&(document.body.style.overflow="")},S=()=>{const{charBackdrop:t,epBackdrop:e}=f();t==null||t.classList.add("is-hidden"),e==null||e.classList.add("is-hidden"),x()},v=t=>{t&&(t.classList.remove("is-hidden"),R())},B=async t=>{var $,w;const{charBackdrop:e,epBackdrop:a}=f();if(!e)return;a==null||a.classList.add("is-hidden"),v(e);const n=e.querySelector("[data-character-img]"),s=e.querySelector("[data-character-status]"),o=e.querySelector("[data-character-species]"),c=e.querySelector("[data-character-gender]"),i=e.querySelector("[data-character-origin]"),h=e.querySelector("[data-character-location]"),g=e.querySelector("[data-character-type]"),m=e.querySelector("[data-character-episodes]");s&&(s.textContent="Loading..."),m&&(m.innerHTML="");try{const r=await U(t);n&&(n.src=r.image,n.alt=r.name),s&&(s.textContent=r.status||"Unknown"),o&&(o.textContent=r.species||"Unknown"),c&&(c.textContent=r.gender||"Unknown"),i&&(i.textContent=(($=r.origin)==null?void 0:$.name)||"Unknown"),h&&(h.textContent=((w=r.location)==null?void 0:w.name)||"Unknown"),g&&(g.textContent=r.type||"—");const C=await k(r.episode||[],15);m&&(m.innerHTML=q(C))}catch{s&&(s.textContent="Error")}},H=async t=>{const{charBackdrop:e,epBackdrop:a}=f();if(!a)return;e==null||e.classList.add("is-hidden"),v(a);const n=a.querySelector("[data-episode-title]"),s=a.querySelector("[data-episode-id]"),o=a.querySelector("[data-episode-date]"),c=a.querySelector("[data-episode-characters]");n&&(n.textContent="Loading..."),c&&(c.innerHTML="");try{const i=await M(t);n&&(n.textContent=i.name),s&&(s.textContent=`${i.episode} (#${i.id})`),o&&(o.textContent=i.air_date);const h=await k(i.characters||[],24);c&&(c.innerHTML=b(h))}catch{n&&(n.textContent="Failed to load episode")}},N=()=>{var a,n;const{charBackdrop:t,epBackdrop:e}=f();[t,e].forEach(s=>{s&&s.addEventListener("click",o=>{(o.target===s||o.target.closest("[data-modal-close]"))&&S()})}),(a=t==null?void 0:t.querySelector("[data-character-episodes]"))==null||a.addEventListener("click",s=>{const o=s.target.closest("[data-episode-id]");o&&H(o.dataset.episodeId)}),(n=e==null?void 0:e.querySelector("[data-episode-characters]"))==null||n.addEventListener("click",s=>{const o=s.target.closest("[data-character-id]");o&&B(o.dataset.characterId)}),_||(_=s=>{s.key==="Escape"&&S()},document.addEventListener("keydown",_))};export{H as a,T as b,I as c,O as d,j as f,N as i,B as o};
