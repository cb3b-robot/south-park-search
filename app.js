import { searchLines, validateCatalog, validateLines, formatTime } from './search.js';
const $ = selector => document.querySelector(selector);
const input = $('#search-input'), results = $('#results-list'), empty = $('#empty-state'), noResults = $('#no-results');
const importDialog = $('#import-dialog'), aboutDialog = $('#about-dialog'), fileInput = $('#file-input');
let lines = [], mode = 'any', activeResults = [], playIndex = -1, playAllActive = false;
try { lines = validateLines(JSON.parse(localStorage.getItem('southParkSearchLines') || '[]')); } catch { lines = []; }
function updateFilters() {
  const seasons = [...new Set(lines.map(line => line.season))].sort((a,b)=>a-b);
  const characters = [...new Set(lines.map(line => line.character))].sort((a,b)=>a.localeCompare(b));
  $('#season-filter').innerHTML = '<option value="">All seasons</option>' + seasons.map(x => `<option value="${x}">Season ${x}</option>`).join('');
  $('#character-filter').innerHTML = '<option value="">All characters</option>' + characters.map(x => `<option>${escapeHtml(x)}</option>`).join('');
  $('#indexed-hint').textContent = lines.length ? `${lines.length.toLocaleString()} verified lines indexed` : 'No transcript catalog loaded';
  $('#catalog-label').textContent = lines.length ? `${new Set(lines.map(x=>x.episodeId)).size} EPISODES INDEXED` : 'CATALOG PREVIEW';
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function highlight(text, query, exact) {
  const terms = exact ? [query.trim()] : query.trim().split(/\s+/).filter(Boolean).sort((a,b)=>b.length-a.length);
  if (!terms.length) return escapeHtml(text);
  const escaped = terms.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  try { return escapeHtml(text).replace(new RegExp(`(${escaped.join('|')})`, 'ig'), '<mark>$1</mark>'); } catch { return escapeHtml(text); }
}
function runSearch() {
  const query = input.value;
  activeResults = searchLines(lines, query, mode, { season: $('#season-filter').value, character: $('#character-filter').value });
  $('#match-count').innerHTML = `${activeResults.length.toLocaleString()} <small>match${activeResults.length===1?'':'es'}</small>`;
  $('#results-title').textContent = query ? `Results for “${query}”` : 'Your next quote is out there.';
  $('#play-count').textContent = activeResults.length.toLocaleString();
  $('#play-all').disabled = activeResults.length === 0 || !activeResults.every(x => x.clipUrl);
  empty.hidden = Boolean(query) || lines.length > 0;
  noResults.hidden = !query || activeResults.length > 0;
  results.innerHTML = activeResults.map((line, i) => `<article class="result-card"><div class="result-index">${String(i+1).padStart(2,'0')}</div><div class="result-main"><div class="result-meta"><span class="character-name">${escapeHtml(line.character)}</span><span class="result-separator">·</span><span>Season ${line.season}, Episode ${String(line.episode).padStart(2,'0')}</span><span class="result-separator">·</span><span>${escapeHtml(line.title)}</span></div><p class="line-text">${highlight(line.text, query, mode==='phrase')}</p><div class="result-footer"><span class="timecode">${line.start !== undefined ? `${formatTime(line.start)} <span>→</span> ${formatTime(line.end)}` : 'Time not provided'}</span><a href="${escapeHtml(line.source)}" target="_blank" rel="noopener noreferrer" class="source-link">SOURCE ↗</a></div></div><div class="result-play">${line.clipUrl ? `<button data-play="${i}" aria-label="Play clip">▶</button>` : `<a href="${escapeHtml(line.source)}" target="_blank" rel="noopener noreferrer" aria-label="Open source">↗</a>`}</div></article>`).join('');
}
function playAt(i, fromQueue = false) { const line = activeResults[i]; if (!fromQueue) playAllActive = false; if (!line?.clipUrl) return; playIndex = i; const video = $('#clip-video'); $('#player-dock').hidden = false; $('#player-label').textContent = `${line.character} · S${line.season} E${line.episode}`; video.src = line.clipUrl; video.currentTime = 0; video.play().catch(()=>window.open(line.clipUrl, '_blank', 'noopener')); }
$('#play-all').addEventListener('click', () => { if (activeResults.length && activeResults.every(x=>x.clipUrl)) { playAllActive = true; playAt(0, true); } });
$('#clip-video').addEventListener('ended', () => { if (!playAllActive) return; const next = playIndex + 1; if (next < activeResults.length) playAt(next, true); else playAllActive = false; });
results.addEventListener('click', e => { const button = e.target.closest('[data-play]'); if(button) playAt(Number(button.dataset.play)); });
input.addEventListener('input', runSearch); input.addEventListener('keydown', e => { if(e.key==='Enter') runSearch(); });
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => { mode=button.dataset.mode; document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active', b===button)); runSearch(); }));
$('#filters-toggle').addEventListener('click',()=>$('#filters-row').hidden=!$('#filters-row').hidden);
$('#season-filter').addEventListener('change',runSearch); $('#character-filter').addEventListener('change',runSearch);
$('#clear-filters').addEventListener('click',()=>{$('#season-filter').value='';$('#character-filter').value='';runSearch();});
document.querySelectorAll('[data-query]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.query;runSearch();input.focus();}));
function openDialog(dialog){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');}
$('#import-open').addEventListener('click',()=>openDialog(importDialog)); $('#load-data-link').addEventListener('click',()=>openDialog(importDialog)); $('#about-open').addEventListener('click',()=>openDialog(aboutDialog));
$('#file-input').addEventListener('change', async () => { const file=fileInput.files[0]; if(!file)return; const err=$('#import-error'), ok=$('#import-success'); err.hidden=true;ok.hidden=true; try { const next=validateCatalog(JSON.parse(await file.text())); localStorage.setItem('southParkSearchLines',JSON.stringify(next)); lines=next; updateFilters(); runSearch(); ok.textContent=`Loaded ${next.length.toLocaleString()} lines from a catalog with a documented rights review.`;ok.hidden=false; } catch(e){err.textContent=e.message;err.hidden=false;} });
const dropzone=$('#dropzone'); ['dragenter','dragover'].forEach(type=>dropzone.addEventListener(type,e=>{e.preventDefault();dropzone.classList.add('dragging');})); ['dragleave','drop'].forEach(type=>dropzone.addEventListener(type,e=>{e.preventDefault();dropzone.classList.remove('dragging');})); dropzone.addEventListener('drop',e=>{const file=e.dataTransfer.files[0];if(file){const transfer=new DataTransfer();transfer.items.add(file);fileInput.files=transfer.files;fileInput.dispatchEvent(new Event('change'));}});
$('#player-close').addEventListener('click',()=>{playAllActive=false;$('#clip-video').pause();$('#clip-video').removeAttribute('src');$('#clip-video').load();$('#player-dock').hidden=true;});
document.addEventListener('keydown', e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input.focus();}if(e.key==='Escape'){importDialog.close?.();aboutDialog.close?.();}});
updateFilters();runSearch();
