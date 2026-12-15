/* my loker — shared utilities & security helpers
   No external dependencies. Used by both js/app.js and js/admin.js.
   Everything that interpolates untrusted data into innerHTML MUST go through esc().
*/

/* ===================== DOM ===================== */
/** Shorthand for document.getElementById.
 *  @param {string} id @returns {HTMLElement|null} */
function $(id){return document.getElementById(id)}

/* ===================== ESCAPING ===================== */
/** Escape a value for safe insertion as HTML text OR inside a quoted attribute.
 *  Defends against XSS when interpolating data into innerHTML template strings.
 *  @param {*} s - value to escape (coerced to string)
 *  @returns {string} */
function esc(s){
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

/* ===================== VALIDATORS ===================== */
/** Validate a latitude/longitude pair is finite and in range.
 *  @param {*} lat @param {*} lng @returns {boolean} */
function isValidCoord(lat,lng){
  return typeof lat==='number'&&typeof lng==='number'
    &&isFinite(lat)&&isFinite(lng)
    &&lat>=-90&&lat<=90&&lng>=-180&&lng<=180;
}

/** Coerce an untrusted value (dataset attributes, localStorage, form) into a
 *  positive integer within a sane range, or NaN if invalid.
 *  @param {*} v @returns {number} integer, or NaN */
function toInt(v){
  const n=Number(v);
  return Number.isInteger(n)&&n>0&&n<=1e6 ? n : NaN;
}

/** Coerce to a non-negative number (>=0), or NaN if invalid. Used for salary/hours.
 *  @param {*} v @returns {number} */
function toNonNeg(v){
  const n=Number(v);
  return typeof n==='number'&&isFinite(n)&&n>=0 ? n : NaN;
}

/** Sanitize raw search-box input: strip control chars, trim, cap length,
 *  lower-case for case-insensitive substring matching.
 *  @param {*} raw @returns {string} */
function sanitizeQuery(raw){
  return String(raw||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,80).toLowerCase();
}

/** Sanitize a free-text string field: strip control chars, trim, cap length.
 *  @param {*} raw @param {number} [max=200] @returns {string} */
function sanitizeText(raw,max=200){
  return String(raw||'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').trim().slice(0,max);
}

/** Sanitize a phone number to digits only; validate length 8-15.
 *  @param {*} raw @returns {string} digits, or '' if invalid */
function sanitizePhone(raw){
  const d=String(raw||'').replace(/\D/g,'');
  return /^\d{8,15}$/.test(d) ? d : '';
}

/** Sanitize a tags array/string into an array of clean trimmed strings.
 *  @param {*} raw @returns {string[]} */
function sanitizeTags(raw){
  let arr=[];
  if(Array.isArray(raw)) arr=raw;
  else if(typeof raw==='string') arr=raw.split(',');
  return arr.map(t=>sanitizeText(t,30)).filter(t=>t.length>0).slice(0,8);
}

/** Sanitize a duties array/string into an array of clean trimmed strings.
 *  @param {*} raw @returns {string[]} */
function sanitizeDuties(raw){
  let arr=[];
  if(Array.isArray(raw)) arr=raw;
  else if(typeof raw==='string') arr=raw.split('\n');
  return arr.map(t=>sanitizeText(t,160)).filter(t=>t.length>0).slice(0,12);
}

/** Validate a job object's category against the trusted set.
 *  @param {*} cat @returns {boolean} */
function isValidCategory(cat){
  return ['Kuliner','Pendidikan','Digital','Retail','Event','Kreatif','Logistik','Lainnya'].includes(cat);
}

/** Validate schedule against the trusted set.
 *  @param {*} sched @returns {boolean} */
function isValidSchedule(sched){
  return ['Weekend','Malam','Fleksibel','Sore'].includes(sched);
}

/** Validate salary unit against the trusted set.
 *  @param {*} unit @returns {boolean} */
function isValidSalaryUnit(unit){
  return ['bulan','hari','jam','event','dokumen','komisi'].includes(unit);
}

/* ===================== JOB SANITIZATION ===================== */
/** Sanitize a single job object coming from localStorage, import, or the admin form.
 *  Drops fields that fail validation; coerces types. Returns null if required
 *  fields are missing or invalid.
 *  @param {*} raw @returns {object|null} */
function sanitizeJob(raw){
  if(!raw||typeof raw!=='object') return null;
  const id=toInt(raw.id);
  const title=sanitizeText(raw.title,120);
  const company=sanitizeText(raw.company,120);
  const category=isValidCategory(raw.category)? raw.category : '';
  const area=sanitizeText(raw.area,60);
  const address=sanitizeText(raw.address,200);
  const lat=typeof raw.lat==='number'&&isFinite(raw.lat)&&raw.lat>=-90&&raw.lat<=90 ? raw.lat : NaN;
  const lng=typeof raw.lng==='number'&&isFinite(raw.lng)&&raw.lng>=-180&&raw.lng<=180 ? raw.lng : NaN;
  const salary=toNonNeg(raw.salary);
  const salaryUnit=isValidSalaryUnit(raw.salaryUnit)? raw.salaryUnit : '';
  const schedule=isValidSchedule(raw.schedule)? raw.schedule : '';
  const weeklyHours=toInt(raw.weeklyHours);
  const phone=sanitizePhone(raw.phone);
  const posted=toNonNeg(raw.posted);
  const tags=sanitizeTags(raw.tags);
  const duties=sanitizeDuties(raw.duties);
  const remote=raw.remote===true || raw.type==='remote';
  const desc=sanitizeText(raw.desc,600);

  // For new jobs id may be 0/missing (assigned later by nextJobId); for stored
  // jobs it must be a positive int. Treat 0/empty as "no id yet".
  const hasId = !!(raw.id && Number(raw.id));
  if(hasId && Number.isNaN(id)) return null;

  if(!title||!company||!category||!area||!salaryUnit||!schedule||!weeklyHours){
    return null;
  }
  if(!isValidCoord(lat,lng)) return null;
  if(Number.isNaN(posted)||posted<0) return null;

  return {
    id: hasId ? id : 0,
    title,company,category,type: remote? 'remote':'onsite',
    area,address,lat,lng,
    salary,salaryUnit,schedule,weeklyHours,
    phone,posted:Math.floor(posted),tags,duties,remote,desc
  };
}

/** Sanitize an array of jobs: keep only valid ones, cap total count.
 *  @param {*} raw @returns {object[]} */
function sanitizeJobs(raw){
  if(!Array.isArray(raw)) return [];
  return raw.map(sanitizeJob).filter(j=>j!==null).slice(0,500);
}

/* ===================== GEO / DISTANCE ===================== */
/** Great-circle distance between two lat/lng points (haversine formula).
 *  @param {{lat:number,lng:number}} a @param {{lat:number,lng:number}} b
 *  @returns {number} distance in km */
function haversine(a,b){
  const R=6371, toRad=d=>d*Math.PI/180;
  const dLat=toRad(b.lat-a.lat), dLng=toRad(b.lng-a.lng);
  const x=Math.sin(dLat/2)**2 + Math.cos(toRad(a.lat))*Math.cos(toRad(b.lat))*Math.sin(dLng/2)**2;
  return R*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));
}

/** Human-readable distance label. @param {number|null} km @returns {string} */
function fmtDist(km){
  if(km===null||km===undefined||Number.isNaN(km)) return '—';
  if(km<1) return Math.round(km*1000)+' m';
  return km.toFixed(km<10?1:0)+' km';
}

/* ===================== FORMATTING ===================== */
/** Format a salary amount according to its unit.
 *  @param {number} n @param {string} unit @returns {string} */
function fmtMoney(n,unit){
  if(unit==='komisi') return 'Komisi 80%';
  if(unit==='event') return 'Rp '+Number(n).toLocaleString('id-ID')+' /event';
  if(unit==='dokumen') return 'Rp '+Number(n).toLocaleString('id-ID')+' /dokumen';
  if(unit==='jam') return 'Rp '+Number(n).toLocaleString('id-ID')+' /jam';
  if(unit==='hari') return 'Rp '+Number(n).toLocaleString('id-ID')+' /hari';
  return 'Rp '+Number(n).toLocaleString('id-ID')+' /bln';
}

/** Relative posting-time label. @param {number} days @returns {string} */
function postedLabel(days){
  const d=Math.max(0,Math.floor(Number(days)||0));
  if(d===0) return 'Hari ini';
  if(d===1) return 'Kemarin';
  if(d<7) return d+' hari lalu';
  if(d<14) return '1 minggu lalu';
  return Math.floor(d/7)+' minggu lalu';
}

/** Two-letter initials from a company name. Result is escaped.
 *  @param {string} name @returns {string} */
function initials(name){
  return esc(String(name||'').split(' ').slice(0,2).map(w=>w[0]||'').join('').toUpperCase());
}

/** Build a WhatsApp deep link to apply for a job. Phone is sanitized; if invalid
 *  returns '#' so the anchor never points to an unexpected host.
 *  @param {object} job @returns {string} wa.me URL or '#' */
function waLink(job){
  const phone=sanitizePhone(job.phone);
  if(!phone) return '#';
  const msg=encodeURIComponent(
    `Halo ${job.company}, saya tertarik melamar lowongan "${job.title}" yang saya lihat di my loker. Mohon info lebih lanjut untuk proses lamaran. Terima kasih 🙏`);
  return `https://wa.me/${phone}?text=${msg}`;
}

/** Approximate monthly-equivalent salary for sort comparison.
 *  @param {object} j @returns {number} */
function salaryMonthly(j){
  if(j.salaryUnit==='bulan') return j.salary;
  if(j.salaryUnit==='jam') return j.salary*j.weeklyHours*4;
  if(j.salaryUnit==='hari') return j.salary*(j.weeklyHours/5)*30/4*4;
  if(j.salaryUnit==='event') return j.salary*4;
  if(j.salaryUnit==='dokumen') return j.salary*8;
  return 0;
}

/* ===================== TOAST ===================== */
let _toastT=null;
/** Show a transient toast message. Requires a #toast element + #toastText span in the DOM.
 *  @param {string} msg */
function toast(msg){
  const t=$('toast'); if(!t) return;
  const txt=$('toastText'); if(txt) txt.textContent=msg;
  t.classList.add('show');
  clearTimeout(_toastT);
  _toastT=setTimeout(()=>t.classList.remove('show'),2600);
}

/* ===================== BOOKMARKS ===================== */
/** Sanitize the bookmarks array from localStorage: positive ints only, capped.
 *  @param {*} raw @returns {number[]} */
function sanitizeBookmarks(raw){
  if(!Array.isArray(raw)) return [];
  return raw.map(toInt).filter(n=>!Number.isNaN(n)).slice(0,500);
}

/** Build an escaped querySelector attribute selector for a numeric id.
 *  @param {number} id @returns {string} */
function bmSelector(id){
  return '[data-bm="'+toInt(id)+'"]';
}
