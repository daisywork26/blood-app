const form = document.getElementById('bpForm');
const entriesEl = document.getElementById('entries');
const clearBtn = document.getElementById('clearBtn');

const STORAGE_KEY = 'bpEntries_v1';

function loadEntries(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){return []}
}

function saveEntries(items){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function formatTime(ts){
  const d = new Date(ts);
  return d.toLocaleString('zh-TW', {hour12:false});
}

function renderEntries(){
  const items = loadEntries();
  entriesEl.innerHTML = '';
  if(items.length === 0){
    entriesEl.innerHTML = '<li class="meta">尚無紀錄</li>';
    return;
  }

  items.slice().reverse().forEach(item => {
    const li = document.createElement('li');
    li.className = 'entry';

    const left = document.createElement('div');
    left.innerHTML = `<div><strong>${item.systolic}/${item.diastolic} mmHg</strong> &nbsp; <span class="meta">脈搏 ${item.pulse} bpm</span></div>
      <div class="meta">${item.medText} · ${formatTime(item.ts)}</div>`;

    const right = document.createElement('div');
    right.innerHTML = `<span class="badge">${item.medText}</span>`;

    if(item.notes) {
      const notes = document.createElement('div');
      notes.className = 'meta';
      notes.textContent = item.notes;
      left.appendChild(notes);
    }

    li.appendChild(left);
    li.appendChild(right);
    entriesEl.appendChild(li);
  });
}

function medTextFromValue(v){
  if(v === 'none') return '無';
  if(v === 'taken') return '已服藥';
  if(v === 'not_taken') return '未服藥';
  return v;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const systolic = parseInt(document.getElementById('systolic').value,10);
  const diastolic = parseInt(document.getElementById('diastolic').value,10);
  const pulse = parseInt(document.getElementById('pulse').value,10);
  const medication = document.getElementById('medication').value;
  const notes = document.getElementById('notes').value.trim();

  if(Number.isNaN(systolic) || Number.isNaN(diastolic) || Number.isNaN(pulse)){
    alert('請輸入有效的數值');
    return;
  }

  const entry = {
    systolic, diastolic, pulse,
    medication,
    medText: medTextFromValue(medication),
    notes,
    ts: Date.now()
  };

  const items = loadEntries();
  items.push(entry);
  saveEntries(items);
  renderEntries();

  form.reset();
});

clearBtn.addEventListener('click', ()=>{
  if(!confirm('確定要刪除所有紀錄嗎？')) return;
  localStorage.removeItem(STORAGE_KEY);
  renderEntries();
});

// 初始渲染
renderEntries();

// Theme support
const THEME_KEY = 'theme_pref_v1';
const themeToggle = document.getElementById('themeToggle');
function applyTheme(t){
  if(t === 'dark') document.documentElement.setAttribute('data-theme','dark');
  else document.documentElement.removeAttribute('data-theme');
}
function loadTheme(){
  try{
    const stored = localStorage.getItem(THEME_KEY);
    if(stored) return stored;
  }catch(e){}
  return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
}
function initTheme(){
  const t = loadTheme();
  applyTheme(t);
  if(themeToggle){
    themeToggle.checked = t === 'dark';
    themeToggle.addEventListener('change', e=>{
      const nt = e.target.checked ? 'dark' : 'light';
      applyTheme(nt);
      try{ localStorage.setItem(THEME_KEY, nt); }catch(e){}
    });
  }
}
initTheme();
