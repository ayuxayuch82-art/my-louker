/* my loker — main app logic (index.html)
   Depends on: js/utils.js, js/data.js
   Owns: filtering, sorting, geolocation, card rendering, modal, bookmarks.
*/

/* ===================== STATE ===================== */
let userLoc = null;        // {lat,lng} | null
let bookmarks = [];        // number[] — job ids
let viewMode = 'all';      // 'all' | 'saved'
let typeFilter = '';       // '' | 'onsite' | 'remote'

/* ===================== INIT ===================== */
/** Initialize the app: load bookmarks, populate filters & stats, bind events, render. */
function init(){
  try{
    bookmarks = sanitizeBookmarks(JSON.parse(localStorage.getItem('myloker_bm') || '[]'));
  }catch(e){ bookmarks = []; }
  populateFilters();
  populateStats();
  bindEvents();
  render();
}

/* ===================== FILTERS POPULATION ===================== */
/** Fill category & area dropdowns from the current job list. */
function populateFilters(){
  const jobs=getJobs();
  const cats=[...new Set(jobs.map(j=>j.category))].sort();
  const areas=[...new Set(jobs.map(j=>j.area))].sort();
  const catSel=$('cat'), areaSel=$('area');
  cats.forEach(c=>{ const o=document.createElement('option'); o.value=c; o.textContent=c; catSel.appendChild(o); });
  areas.forEach(a=>{ const o=document.createElement('option'); o.value=a; o.textContent=a; areaSel.appendChild(o); });
}

/** Update the four stat cards from the current job list. */
function populateStats(){
  const jobs=getJobs();
  $('stJobs').textContent=jobs.length;
  $('stCo').textContent=new Set(jobs.map(j=>j.company)).size;
  $('stCat').textContent=new Set(jobs.map(j=>j.category)).size;
  $('stArea').textContent=new Set(jobs.map(j=>j.area)).size;
}

/* ===================== GEOLOCATION ===================== */
/** Store the user's location and re-render. Coordinates are validated before use.
 *  @param {number} lat @param {number} lng @param {string} [label] */
function setLocation(lat,lng,label){
  if(!isValidCoord(lat,lng)){ toast('Koordinat lokasi tidak valid'); return; }
  userLoc={lat,lng};
  $('locText').textContent=label || (lat.toFixed(4)+', '+lng.toFixed(4));
  const bar=$('locBar'); if(bar) bar.classList.add('active');
  const lbtn=$('locBtn'); if(lbtn) lbtn.textContent='perbarui lokasi';
  render();
}

/** Request the browser's geolocation; on success store it, on failure fall back
 *  to central Makassar so sorting-by-distance still works. */
function requestLoc(){
  if(!navigator.geolocation){ toast('Browser tidak mendukung lokasi'); return; }
  const btn=$('locateBtn'); btn.disabled=true; const orig=btn.innerHTML; btn.innerHTML='⏳ Mengambil lokasi...';
  navigator.geolocation.getCurrentPosition(
    pos=>{ setLocation(pos.coords.latitude,pos.coords.longitude,'Lokasi Anda (akurat)'); btn.disabled=false; btn.innerHTML=orig; toast('Lokasi aktif — lowongan diurutkan dari terdekat'); },
    err=>{
      btn.disabled=false; btn.innerHTML=orig;
      // Fallback: pusat kota Makassar (Pantai Losari)
      setLocation(-5.1425,119.4044,'Pusat Makassar (default)');
      toast('Lokasi ditolak — pakai pusat Makassar. Klik lagi untuk coba.');
    },
    {enableHighAccuracy:true,timeout:10000,maximumAge:60000}
  );
}

/** Distance from the user to a job, or null if location is unknown.
 *  @param {object} job @returns {number|null} */
function distanceOf(job){
  if(!userLoc) return null;
  return haversine(userLoc,{lat:job.lat,lng:job.lng});
}

/* ===================== FILTER + SORT ===================== */
/** Apply current filter/sort state to the job list and return the filtered list. */
function getFiltered(){
  const jobs=getJobs();
  const q=sanitizeQuery($('search').value);
  const cat=$('cat').value;
  const area=$('area').value;
  const sched=$('sched').value;
  const distRaw=parseFloat($('dist').value);
  const distMax=Number.isFinite(distRaw)&&distRaw>0 ? distRaw : null;
  const sort=$('sort').value;
  let list=jobs.filter(j=>{
    if(viewMode==='saved' && !bookmarks.includes(j.id)) return false;
    if(cat && j.category!==cat) return false;
    if(area && j.area!==area) return false;
    if(sched && j.schedule!==sched) return false;
    if(typeFilter && (typeFilter==='remote'? !j.remote : j.remote)) return false;
    if(q){
      const hay=(j.title+' '+j.company+' '+j.area+' '+j.tags.join(' ')+' '+j.category).toLowerCase();
      if(!hay.includes(q)) return false;
    }
    if(distMax!==null){
      const d=distanceOf(j);
      if(d===null || d>distMax) return false;
    }
    return true;
  });
  if(sort==='dist'){
    list.sort((a,b)=>{
      const da=distanceOf(a)??Infinity, db=distanceOf(b)??Infinity;
      return da-db;
    });
  } else if(sort==='recent'){ list.sort((a,b)=>a.posted-b.posted); }
  else if(sort==='salary'){ list.sort((a,b)=>salaryMonthly(b)-salaryMonthly(a)); }
  else if(sort==='title'){ list.sort((a,b)=>a.title.localeCompare(b.title,'id')); }
  return list;
}

/* ===================== RENDER ===================== */
/** Build the HTML string for a single job card. All data is escaped via esc(). */
function cardHTML(job){
  const d=distanceOf(job);
  const bm=bookmarks.includes(job.id);
  const grad='linear-gradient(135deg,'+colorFor(job.category)+',#3b82f6)';
  const tagHTML=job.tags.slice(0,2).map(t=>`<span class="tag">${esc(t)}</span>`).join('');
  const remoteHTML=job.remote?`<span class="tag remote">Remote</span>`:'';
  const distHTML=d!==null?`<span class="tag dist">📍 ${esc(fmtDist(d))}</span>`:'';
  return `<div class="card" data-id="${job.id}">
    <button class="bm-btn ${bm?'active':''}" data-bm="${job.id}" aria-label="Simpan lowongan">
      <svg viewBox="0 0 24 24" fill="${bm?'currentColor':'none'}" stroke="currentColor" stroke-width="2.2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
    </button>
    <div class="card-top">
      <div class="avatar" style="background:${grad}">${initials(job.company)}</div>
      <div class="card-meta">
        <div class="co">${esc(job.company)}</div>
        <h3>${esc(job.title)}</h3>
      </div>
    </div>
    <div class="tags">
      <span class="tag cat">${esc(job.category)}</span>
      ${remoteHTML}
      ${tagHTML}
      ${distHTML}
    </div>
    <div class="info">
      <div><span class="k">Gaji</span><span class="v salary">${esc(fmtMoney(job.salary,job.salaryUnit))}</span></div>
      <div><span class="k">Jadwal</span><span class="v">${esc(job.schedule)}</span></div>
      <div><span class="k">Area</span><span class="v">${esc(job.area)}</span></div>
      <div><span class="k">Jam/minggu</span><span class="v">${job.weeklyHours} jam</span></div>
    </div>
    <div class="card-foot">
      <span class="posted">${esc(postedLabel(job.posted))}</span>
      <button class="detail-btn" data-detail="${job.id}">Detail →</button>
    </div>
  </div>`;
}

/** Render the filtered job list into #grid and update the count/sort info. */
function render(){
  const list=getFiltered();
  const grid=$('grid');
  if(list.length===0){
    grid.innerHTML=`<div class="empty" style="grid-column:1/-1">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
      <h3>Tidak ada lowongan cocok</h3>
      <p>Coba ubah kata kunci, kategori, atau jarak. Aktifkan lokasi untuk hasil terdekat.</p>
    </div>`;
  } else {
    grid.innerHTML=list.map(cardHTML).join('');
  }
  $('resCount').textContent='· '+list.length+' lowongan';
  const sortVal=$('sort').value;
  let info='';
  if(sortVal==='dist' && userLoc) info='Diurutkan dari lokasi Anda';
  else if(sortVal==='dist') info='Aktifkan lokasi untuk urutan terdekat';
  else if(sortVal==='recent') info='Diurutkan terbaru';
  else if(sortVal==='salary') info='Diurutkan gaji tertinggi';
  else if(sortVal==='title') info='Diurutkan A→Z';
  $('sortInfo').textContent=info;
  const hasActiveFilter=!!($('search').value.trim()||$('cat').value||$('area').value||$('sched').value||$('dist').value||typeFilter||viewMode==='saved');
  const rf=$('resetFiltersBtn');
  if(rf) rf.style.display=hasActiveFilter?'inline-flex':'none';
  updateBmDot();
}

/** Toggle the bookmark notification badge on the navbar. */
function updateBmDot(){
  const dot=$('bmDot');
  if(!dot) return;
  dot.style.display = bookmarks.length? 'inline-flex':'none';
  if(bookmarks.length) dot.textContent=bookmarks.length;
}

/* ===================== MODAL ===================== */
/** Open the detail modal for a job by id. All interpolated data is escaped; the
 *  map iframe URL is built from validated numeric coords. */
function openModal(id){
  const jobs=getJobs();
  const j=jobs.find(x=>x.id===id); if(!j) return;
  const d=distanceOf(j);
  const bm=bookmarks.includes(j.id);
  // Clamp map viewport around the job coords (defensive: validated & bounded).
  const lat=isValidCoord(j.lat,j.lng)? j.lat : -5.1425;
  const lng=isValidCoord(j.lat,j.lng)? j.lng : 119.4044;
  const mapSrc=`https://www.openstreetmap.org/export/embed.html?bbox=${(lng-0.008).toFixed(6)}%2C${(lat-0.006).toFixed(6)}%2C${(lng+0.008).toFixed(6)}%2C${(lat+0.006).toFixed(6)}&layer=mapnik&marker=${lat.toFixed(6)}%2C${lng.toFixed(6)}`;
  const gmapsUrl=`https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
  const tagHTML=j.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('');
  const distHTML=d!==null?`<span class="tag dist">📍 ${esc(fmtDist(d))} dari Anda</span>`:'';
  const waUrl=waLink(j);
  const waRel = waUrl==='#' ? '' : 'target="_blank" rel="noopener"';
  $('modal').innerHTML=`
    <div class="modal-head">
      <button class="close" id="closeModal" aria-label="Tutup">✕</button>
      <div class="row">
        <div class="avatar" style="background:linear-gradient(135deg,${colorFor(j.category)},#3b82f6)">${initials(j.company)}</div>
        <div style="flex:1;padding-right:34px;min-width:0">
          <div class="co">${esc(j.company)}</div>
          <h2>${esc(j.title)}</h2>
          <div class="m-tags">
            <span class="tag cat">${esc(j.category)}</span>
            <span class="tag ${j.remote?'remote':''}">${j.remote?'Remote':'On-site'}</span>
            ${tagHTML}
            ${distHTML}
          </div>
        </div>
      </div>
    </div>
    <div class="modal-body">
      <div class="m-grid">
        <div class="m-cell"><div class="k">Gaji</div><div class="v salary">${esc(fmtMoney(j.salary,j.salaryUnit))}</div></div>
        <div class="m-cell"><div class="k">Jadwal</div><div class="v">${esc(j.schedule)} · ${j.weeklyHours} jam/mgg</div></div>
        <div class="m-cell"><div class="k">Area</div><div class="v">${esc(j.area)}</div></div>
        <div class="m-cell"><div class="k">Diposting</div><div class="v">${esc(postedLabel(j.posted))}</div></div>
        <div class="m-cell full"><div class="k">Lokasi</div><div class="v">${esc(j.address)}</div></div>
      </div>
      <div class="m-map">
        <iframe loading="lazy" src="${esc(mapSrc)}" title="Peta lokasi ${esc(j.company)}"></iframe>
        <div class="m-map-foot">
          <span>📍 ${esc(j.area)}</span>
          <a href="${esc(gmapsUrl)}" target="_blank" rel="noopener">Buka di Google Maps ↗</a>
        </div>
      </div>
      <div class="m-section">
        <h4>Deskripsi</h4>
        <p>${esc(j.desc)}</p>
      </div>
      <div class="m-section">
        <h4>Tugas Utama</h4>
        <ul>${j.duties.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
      </div>
      <div class="m-section">
        <h4>Syarat & Catatan</h4>
        <ul>
          <li>Mahasiswa aktif, usia 18-25 tahun (sebagian lowongan fleksibel).</li>
          <li>Bersedia mengikuti jadwal & lokasi yang tertera.</li>
          <li>Melamar langsung via WhatsApp — tidak ada biaya pendaftaran.</li>
          <li>my loker tidak memungut biaya apapun dari pelamar atau perusahaan.</li>
        </ul>
      </div>
      <div class="m-actions">
        <button class="btn btn-outline" id="bmModal">${bm?'🔖 Tersimpan':'🔖 Simpan'}</button>
        <a class="btn btn-primary" href="${esc(waUrl)}" ${waRel}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163a11.867 11.867 0 0 1-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 0 1 8.413 3.488 11.82 11.82 0 0 1 3.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 0 1-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 0 0 1.51 5.26l-.999 3.648 3.978-1.043z"/></svg>
          Lamar via WhatsApp
        </a>
      </div>
    </div>
  `;
  $('overlay').classList.add('show');
  document.body.style.overflow='hidden';
  $('closeModal').onclick=closeModal;
  $('bmModal').onclick=()=>toggleBookmark(j.id);
}

function closeModal(){ $('overlay').classList.remove('show'); document.body.style.overflow=''; }

/* ===================== BOOKMARKS ===================== */
/** Toggle a job in/out of the bookmarks list and persist (sanitized) to localStorage. */
function toggleBookmark(id){
  const safeId=toInt(id);
  if(Number.isNaN(safeId)) return;
  const i=bookmarks.indexOf(safeId);
  if(i>=0){ bookmarks.splice(i,1); toast('Dihapus dari tersimpan'); }
  else { bookmarks.push(safeId); toast('Tersimpan ke daftar favorit'); }
  try{ localStorage.setItem('myloker_bm',JSON.stringify(bookmarks)); }catch(e){}
  document.querySelectorAll(bmSelector(safeId)).forEach(b=>{
    const on=bookmarks.includes(safeId);
    b.classList.toggle('active',on);
    const svg=b.querySelector('svg'); if(svg) svg.setAttribute('fill',on?'currentColor':'none');
  });
  if(viewMode==='saved') render();
  updateBmDot();
  const bmModal=$('bmModal'); if(bmModal){ bmModal.textContent = bookmarks.includes(safeId)?'🔖 Tersimpan':'🔖 Simpan'; }
}

/* ===================== EVENTS ===================== */
function bindEvents(){
  ['search','cat','dist','sort','area','sched'].forEach(id=>{
    const el=$(id); if(el) el.addEventListener('input',render);
  });
  const seg=$('typeSeg');
  if(seg){
    seg.querySelectorAll('button').forEach(b=>{
      b.onclick=()=>{
        seg.querySelectorAll('button').forEach(x=>x.classList.remove('active'));
        b.classList.add('active');
        typeFilter=b.dataset.v||'';
        render();
      };
    });
  }
  const lb=$('locateBtn'); if(lb) lb.onclick=requestLoc;
  const lbtn=$('locBtn'); if(lbtn) lbtn.onclick=requestLoc;
  const nb=$('navBookmark');
  if(nb){
    nb.onclick=()=>{
      if(viewMode==='saved'){
        viewMode='all';
        nb.classList.remove('active');
        nb.querySelector('.label').textContent='Tersimpan';
      } else {
        viewMode='saved';
        nb.classList.add('active');
        nb.querySelector('.label').textContent='Semua lowongan';
        if(bookmarks.length===0) toast('Belum ada lowongan tersimpan — klik 🔖 di kartu');
      }
      render();
      const lv=$('lowongan'); if(lv) lv.scrollIntoView({behavior:'smooth'});
    };
  }
  const rf=$('resetFiltersBtn');
  if(rf){
    rf.onclick=()=>{
      ['search','cat','dist','area','sched'].forEach(id=>{ const el=$(id); if(el) el.value=''; });
      typeFilter='';
      if(seg){
        seg.querySelectorAll('button').forEach((x,idx)=>x.classList.toggle('active', idx===0));
      }
      if(viewMode==='saved'){
        viewMode='all';
        if(nb){
          nb.classList.remove('active');
          nb.querySelector('.label').textContent='Tersimpan';
        }
      }
      render();
    };
  }
  // Delegate clicks for cards. All ids from dataset are validated via toInt.
  const grid=$('grid');
  if(grid){
    grid.addEventListener('click',e=>{
      const bm=e.target.closest('[data-bm]');
      if(bm){ const id=toInt(bm.dataset.bm); if(!Number.isNaN(id)) toggleBookmark(id); return; }
      const dt=e.target.closest('[data-detail]');
      if(dt){ const id=toInt(dt.dataset.detail); if(!Number.isNaN(id)) openModal(id); return; }
      const card=e.target.closest('.card');
      if(card){ const id=toInt(card.dataset.id); if(!Number.isNaN(id)) openModal(id); }
    });
  }
  const ov=$('overlay');
  if(ov) ov.addEventListener('click',e=>{ if(e.target.id==='overlay') closeModal(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeModal(); });
}

/* ===================== BOOT ===================== */
document.addEventListener('DOMContentLoaded', init);
