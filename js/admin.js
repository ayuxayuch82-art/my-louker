/* my loker — admin panel logic (admin.html)
   Depends on: js/utils.js, js/data.js
   Owns: dashboard stats, add/edit form, jobs table, delete, reset, export/import JSON.
   All form input is validated via sanitizeJob(); all rendered output is escaped.
*/

/* ===================== STATE ===================== */
let editingId = null; // number | null — when set, form edits this job instead of adding

/* ===================== INIT ===================== */
function init(){
  bindEvents();
  refresh();
}

/** Re-render dashboard + table from current stored jobs. */
function refresh(){
  const jobs=getJobs();
  renderDashboard(jobs);
  renderTable(jobs);
}

/* ===================== DASHBOARD ===================== */
function renderDashboard(jobs){
  $('dTotal').textContent=jobs.length;
  $('dCompanies').textContent=new Set(jobs.map(j=>j.company)).size;
  $('dCats').textContent=new Set(jobs.map(j=>j.category)).size;
  $('dRemote').textContent=jobs.filter(j=>j.remote).length;
}

/* ===================== TABLE ===================== */
function rowHTML(j){
  return `<tr data-id="${j.id}" class="${editingId===j.id?'editing':''}">
    <td class="col-id">${j.id}</td>
    <td class="col-title">${esc(j.title)} ${j.remote?'<span class="tag remote" style="margin-left:6px">Remote</span>':''}</td>
    <td class="col-co">${esc(j.company)}</td>
    <td class="col-cat"><span class="tag cat">${esc(j.category)}</span></td>
    <td class="col-area">${esc(j.area)}</td>
    <td class="col-salary">${esc(fmtMoney(j.salary,j.salaryUnit))}</td>
    <td class="col-actions">
      <button type="button" class="edit" data-edit="${j.id}">Edit</button>
      <button type="button" class="del" data-del="${j.id}">Hapus</button>
    </td>
  </tr>`;
}

function renderTable(jobs){
  const tb=$('jobsBody');
  if(jobs.length===0){
    tb.innerHTML=`<tr><td colspan="7"><div class="admin-empty">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
      <h3>Belum ada lowongan</h3>
      <p>Tambah lowongan baru lewat form di atas, atau klik "Reset ke data awal".</p>
    </div></td></tr>`;
    return;
  }
  tb.innerHTML=jobs.map(rowHTML).join('');
}

/* ===================== FORM ===================== */
/** Read the admin form, validate, and return a sanitized job object (or null + errors). */
function readForm(){
  const f={
    title:$('fTitle').value,
    company:$('fCompany').value,
    category:$('fCategory').value,
    area:$('fArea').value,
    address:$('fAddress').value,
    lat:parseFloat($('fLat').value),
    lng:parseFloat($('fLng').value),
    salary:parseFloat($('fSalary').value),
    salaryUnit:$('fSalaryUnit').value,
    schedule:$('fSchedule').value,
    weeklyHours:parseInt($('fHours').value,10),
    phone:$('fPhone').value,
    posted:parseInt($('fPosted').value,10),
    tags:$('fTags').value,
    duties:$('fDuties').value,
    remote:$('fRemote').checked,
    desc:$('fDesc').value,
  };
  if(editingId) f.id=editingId;
  const errors={};
  if(!sanitizeText(f.title,120)) errors.title='Judul wajib diisi';
  if(!sanitizeText(f.company,120)) errors.company='Perusahaan wajib diisi';
  if(!isValidCategory(f.category)) errors.category='Pilih kategori';
  if(!sanitizeText(f.area,60)) errors.area='Area wajib diisi';
  if(!isValidCoord(f.lat,f.lng)) errors.coords='Koordinat lat/lng tidak valid';
  if(Number.isNaN(f.salary)||f.salary<0) errors.salary='Gaji tidak valid';
  if(!isValidSalaryUnit(f.salaryUnit)) errors.salaryUnit='Pilih satuan gaji';
  if(!isValidSchedule(f.schedule)) errors.schedule='Pilih jadwal';
  if(Number.isNaN(f.weeklyHours)||f.weeklyHours<=0) errors.hours='Jam/minggu > 0';
  if(!sanitizePhone(f.phone)) errors.phone='Nomor HP 8-15 digit';
  if(Number.isNaN(f.posted)||f.posted<0) errors.posted='Hari posted ≥ 0';
  const job=sanitizeJob({
    id: editingId || 0,
    title:f.title, company:f.company, category:f.category,
    area:f.area, address:f.address,
    lat:f.lat, lng:f.lng,
    salary:f.salary, salaryUnit:f.salaryUnit,
    schedule:f.schedule, weeklyHours:f.weeklyHours,
    phone:f.phone, posted:f.posted,
    tags:f.tags, duties:f.duties, remote:f.remote, desc:f.desc
  });
  return { job, errors };
}

/** Highlight fields with errors and show a message. */
function showErrors(errors){
  ['fTitle','fCompany','fCategory','fArea','fSalary','fSalaryUnit','fSchedule','fHours','fPhone','fPosted','fLat','fLng'].forEach(id=>{
    const el=$(id); if(el) el.classList.remove('err');
  });
  const keys=[];
  if(errors.title) keys.push('fTitle');
  if(errors.company) keys.push('fCompany');
  if(errors.category) keys.push('fCategory');
  if(errors.area) keys.push('fArea');
  if(errors.salary) keys.push('fSalary');
  if(errors.salaryUnit) keys.push('fSalaryUnit');
  if(errors.schedule) keys.push('fSchedule');
  if(errors.hours) keys.push('fHours');
  if(errors.phone) keys.push('fPhone');
  if(errors.posted) keys.push('fPosted');
  if(errors.coords){ keys.push('fLat'); keys.push('fLng'); }
  keys.forEach(id=>{ const el=$(id); if(el) el.classList.add('err'); });
  const firstErr=errors.title||errors.company||errors.category||errors.area||errors.coords||errors.salary||errors.salaryUnit||errors.schedule||errors.hours||errors.phone||errors.posted||'Ada kesalahan input';
  msg(firstErr,true);
}

function msg(text,isErr){
  const el=$('formMsg');
  if(!el) return;
  el.textContent=text;
  el.classList.toggle('error', !!isErr);
}

/** Submit handler: add new job or update existing. */
function submitForm(){
  const { job, errors }=readForm();
  if(Object.keys(errors).length>0){ showErrors(errors); return; }
  if(!job){ showErrors({title:'Data lowongan tidak valid'}); return; }
  let jobs=getJobs();
  if(editingId){
    const idx=jobs.findIndex(j=>j.id===editingId);
    if(idx<0){ msg('Lowongan tidak ditemukan',true); return; }
    jobs[idx]=job;
    msg('Lowongan #'+job.id+' diperbarui');
    toast('Lowongan diperbarui');
  } else {
    job.id=nextJobId(jobs);
    jobs.push(job);
    msg('Lowongan baru ditambahkan: #'+job.id);
    toast('Lowongan ditambahkan');
  }
  saveJobs(jobs);
  resetForm();
  refresh();
}

/** Load a job into the form for editing. */
function editJob(id){
  const safeId=toInt(id); if(Number.isNaN(safeId)) return;
  const jobs=getJobs();
  const j=jobs.find(x=>x.id===safeId); if(!j){ toast('Lowongan tidak ditemukan'); return; }
  editingId=safeId;
  $('fTitle').value=j.title;
  $('fCompany').value=j.company;
  $('fCategory').value=j.category;
  $('fArea').value=j.area;
  $('fAddress').value=j.address;
  $('fLat').value=j.lat;
  $('fLng').value=j.lng;
  $('fSalary').value=j.salary;
  $('fSalaryUnit').value=j.salaryUnit;
  $('fSchedule').value=j.schedule;
  $('fHours').value=j.weeklyHours;
  $('fPhone').value=j.phone;
  $('fPosted').value=j.posted;
  $('fTags').value=(j.tags||[]).join(', ');
  $('fDuties').value=(j.duties||[]).join('\n');
  $('fRemote').checked=!!j.remote;
  $('fDesc').value=j.desc||'';
  $('submitBtn').textContent='💾 Simpan Perubahan';
  $('cancelBtn').style.display='';
  const ft=$('formTitleText'); if(ft) ft.textContent='Edit Lowongan #'+safeId;
  msg('Mengedit lowongan #'+safeId);
  renderTable(jobs);
  const fs=$('formSection'); if(fs) fs.scrollIntoView({behavior:'smooth'});
}

/** Delete a job by id (with confirm). */
function deleteJob(id){
  const safeId=toInt(id); if(Number.isNaN(safeId)) return;
  if(!confirm('Hapus lowongan #'+safeId+'? Tindakan ini tidak bisa dibatalkan.')) return;
  let jobs=getJobs().filter(j=>j.id!==safeId);
  saveJobs(jobs);
  if(editingId===safeId) resetForm();
  toast('Lowongan #'+safeId+' dihapus');
  refresh();
}

/** Clear the form back to add-mode. */
function resetForm(){
  editingId=null;
  const form=$('jobForm'); if(form) form.reset();
  $('submitBtn').textContent='➕ Tambah Lowongan';
  $('cancelBtn').style.display='none';
  const ft=$('formTitleText'); if(ft) ft.textContent='Tambah Lowongan Baru';
  ['fTitle','fCompany','fCategory','fArea','fSalary','fSalaryUnit','fSchedule','fHours','fPhone','fPosted','fLat','fLng'].forEach(id=>{
    const el=$(id); if(el) el.classList.remove('err');
  });
  msg('');
  renderTable(getJobs());
}

/* ===================== BULK ACTIONS ===================== */
function doReset(){
  if(!confirm('Reset semua lowongan ke data awal? Perubahan Anda akan hilang.')) return;
  resetJobs();
  resetForm();
  toast('Data direset ke awal');
  refresh();
}

/** Export current jobs as a downloadable JSON file. */
function doExport(){
  const jobs=getJobs();
  const blob=new Blob([JSON.stringify(jobs,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download='my-loker-jobs-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
  toast('Export '+jobs.length+' lowongan ke JSON');
}

/** Import jobs from a chosen JSON file (merge: replace by id, else add). */
function doImport(file){
  if(!file){ toast('Pilih file JSON dulu'); return; }
  const reader=new FileReader();
  reader.onload=ev=>{
    let parsed;
    try{ parsed=JSON.parse(ev.target.result); }
    catch(e){ toast('File JSON tidak valid'); return; }
    const incoming=sanitizeJobs(parsed);
    if(incoming.length===0){ toast('Tidak ada lowongan valid di file'); return; }
    let jobs=getJobs();
    incoming.forEach(inc=>{
      const idx=jobs.findIndex(j=>j.id===inc.id);
      if(idx>=0) jobs[idx]=inc;
      else { inc.id=nextJobId(jobs); jobs.push(inc); }
    });
    saveJobs(jobs);
    toast('Import '+incoming.length+' lowongan');
    refresh();
  };
  reader.onerror=()=>toast('Gagal membaca file');
  reader.readAsText(file);
}

/* ===================== EVENTS ===================== */
function bindEvents(){
  const form=$('jobForm'); if(form) form.addEventListener('submit',e=>{ e.preventDefault(); submitForm(); });
  const cb=$('cancelBtn'); if(cb) cb.onclick=e=>{ e.preventDefault(); resetForm(); };
  const rb=$('resetBtn'); if(rb) rb.onclick=doReset;
  const eb=$('exportBtn'); if(eb) eb.onclick=doExport;
  const ib=$('importBtn'); if(ib) ib.onclick=()=>$('importFile').click();
  const imf=$('importFile'); if(imf) imf.onchange=e=>{ doImport(e.target.files[0]); e.target.value=''; };
  // delegated table clicks
  const tb=$('jobsBody');
  if(tb){
    tb.addEventListener('click',e=>{
      const ed=e.target.closest('[data-edit]');
      if(ed){ const id=toInt(ed.dataset.edit); if(!Number.isNaN(id)) editJob(id); return; }
      const dl=e.target.closest('[data-del]');
      if(dl){ const id=toInt(dl.dataset.del); if(!Number.isNaN(id)) deleteJob(id); return; }
    });
  }
}

/* ===================== BOOT ===================== */
document.addEventListener('DOMContentLoaded', init);
