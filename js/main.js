/* --------- CONFIG: ganti nomor WA dan link sosial di sini --------- */
const PHONE_NUMBER = '6289626861592';
const INSTAGRAM_URL = 'https://www.instagram.com/bu_set._?igsh=MTRncmg1cXBla2NheQ==';
const FACEBOOK_URL = 'https://www.facebook.com/share/1Cu22kV5jS/';

function waLink(t){ return 'https://wa.me/' + PHONE_NUMBER + '?text=' + (t?encodeURIComponent(t):encodeURIComponent('Hai sayanggg ☆*: .｡. o(≧▽≦)o .｡.:*☆'));}

// set social links after DOM ready
window.addEventListener('DOMContentLoaded', ()=>{
  const wa = document.getElementById('waBtn');
  const ig = document.getElementById('instaBtn');
  const fb = document.getElementById('fbBtn');
  if(wa) wa.href = waLink();
  if(ig) ig.href = INSTAGRAM_URL;
  if(fb) fb.href = FACEBOOK_URL;
});

/* ===== AUDIO (autoplay attempt + toggle) ===== */
const bgAudio = document.getElementById('bgAudio');
const audioToggle = document.getElementById('audioToggle');
let audioPlaying = false;

// Try autoplay on load. Many browsers block autoplay — we'll catch and fallback to play on unlock (user gesture).
window.addEventListener('load', async () => {
  try {
    if (bgAudio) {
      await bgAudio.play();
      audioPlaying = true;
      if (audioToggle) audioToggle.textContent = '🔊';
      if (audioToggle) audioToggle.setAttribute('aria-pressed', 'true');
    }
  } catch (err) {
    audioPlaying = false;
    if (audioToggle) {
      audioToggle.textContent = '🔈';
      audioToggle.setAttribute('aria-pressed', 'false');
    }
    console.log('Autoplay blocked, will play after user interacts (unlock).', err);
  }
});

// Toggle audio on button click (play/pause)
if (audioToggle) {
  audioToggle.addEventListener('click', async (e) => {
    e.preventDefault();
    if(!bgAudio) return;
    if(audioPlaying){
      bgAudio.pause();
      audioPlaying = false;
      audioToggle.textContent = '🔊';
      audioToggle.setAttribute('aria-pressed', 'false');
    } else {
      try {
        await bgAudio.play();
        audioPlaying = true;
        audioToggle.textContent = '🔈';
        audioToggle.setAttribute('aria-pressed', 'true');
      } catch (err) {
        console.log('Play failed:', err);
      }
    }
  });
}

/* ---------- helper: try play audio on any user gesture (run once) ---------- */
function tryPlayAudioOnce(){
  if(!bgAudio || audioPlaying) return;
  bgAudio.play().then(()=>{
    audioPlaying = true;
    if(audioToggle){ audioToggle.textContent='🔈'; audioToggle.setAttribute('aria-pressed','true'); }
    console.log('bgAudio started after user gesture');
  }).catch(err=>{
    console.log('bgAudio still blocked after gesture:', err);
  });
}
function attachOneGestureToUnlock(){
  const handler = (e) => {
    tryPlayAudioOnce();
    document.removeEventListener('pointerdown', handler, {passive:true});
    document.removeEventListener('keydown', handler, {passive:true});
  };
  document.addEventListener('pointerdown', handler, {passive:true});
  document.addEventListener('keydown', handler, {passive:true});
}
attachOneGestureToUnlock();

/* --------- LOCK logic --------- */
const lock = document.getElementById('lock'),
      lockInput = document.getElementById('lockInput'),
      lockSend = document.getElementById('lockSend'),
      lockYes = document.getElementById('lockYes'),
      lockNo = document.getElementById('lockNo');

function openSite(){
  if(!lock) return;
  lock.style.transition='opacity .45s';
  lock.style.opacity=0;
  setTimeout(()=>{
    lock.style.display='none';
    afterUnlock();
    tryPlayAudioOnce(); // user gesture happened (unlock)
  },480);
}
function closeSite(){ try{ window.close(); }catch(e){} location.href='about:blank'; }

if (lockSend) {
  lockSend.addEventListener('click', ()=>{
    const v = (lockInput.value||'').trim().toLowerCase();
    if(v === 'iyaaa sayanggg') openSite();
    else if(v === 'nda') closeSite();
    else {
      const card = lock.querySelector('.lock-card');
      if(card) {
        card.animate(
          [{transform:'translateX(0)'},{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'translateX(0)'}],
          {duration:380}
        );
      }
    }
  });
}
if (lockInput) lockInput.addEventListener('keydown', e=>{ if(e.key==='Enter') lockSend.click(); });
if (lockYes) lockYes.addEventListener('click', openSite);
if (lockNo) lockNo.addEventListener('click', closeSite);

/* --------- HERO carousel --------- */
const heroInner = document.getElementById('heroInner'),
      slides = Array.from(document.querySelectorAll('.slide')),
      dotbar = document.getElementById('dotbar');
let current = 0, heroW = 0, heroAuto;

function buildDots(){
  if(!dotbar) return;
  dotbar.innerHTML = '';
  slides.forEach((s,i)=>{
    const d = document.createElement('div');
    d.className = 'dot' + (i===0 ? ' active' : '');
    d.addEventListener('click', ()=> go(i));
    d.style.width = '10px';
    d.style.height = '10px';
    d.style.borderRadius = '999px';
    d.style.background = i===0 ? 'linear-gradient(135deg,var(--accent),var(--accent2))' : '#eee';
    d.style.cursor = 'pointer';
    d.style.boxShadow = '0 6px 18px rgba(0,0,0,0.06)';
    d.style.transition = 'all .18s';
    dotbar.appendChild(d);
  });
}

function updateHeroSize(){
  const heroEl = document.querySelector('.hero');
  if(!heroEl || !heroInner) return;
  heroW = heroEl.clientWidth;
  heroInner.style.transform = `translateX(${-current*heroW}px)`;
}

function go(i){
  if(!heroInner) return;
  current = (i + slides.length) % slides.length;
  heroInner.style.transform = `translateX(${-current*heroW}px)`;
  if(dotbar) Array.from(dotbar.children).forEach((d,idx)=>{
    d.classList.toggle('active', idx===current);
    d.style.background = idx===current ? 'linear-gradient(135deg,var(--accent),var(--accent2))' : '#eee';
  });
}

function next(){ go(current+1); }
function prev(){ go(current-1); }

buildDots();
updateHeroSize();
window.addEventListener('resize', updateHeroSize);

const nextHero = document.getElementById('nextHero');
const prevHero = document.getElementById('prevHero');
if (nextHero) nextHero.addEventListener('click', ()=>{ next(); clearInterval(heroAuto); heroAuto = setInterval(next,4500); });
if (prevHero) prevHero.addEventListener('click', ()=>{ prev(); clearInterval(heroAuto); heroAuto = setInterval(next,4500); });
heroAuto = setInterval(next,4500);

/* --------- MOSAIC click -> modal --------- */
const modal = document.getElementById('modal'),
      modalGrid = document.getElementById('modalGrid'),
      modalClose = document.getElementById('modalClose'),
      prevModal = document.getElementById('prevModal'),
      nextModal = document.getElementById('nextModal');
let gallery = [], gIndex = 0;

document.querySelectorAll('.m-item').forEach(el=>el.addEventListener('click', ()=>{ const src = el.dataset.full || (el.querySelector('img') ? el.querySelector('img').src : null); if(src) openModal([src],0); }));

function openModal(arr, start=0){
  gallery = arr;
  gIndex = start;
  renderModal();
  if(modal) modal.classList.add('open');
  if(modal) modal.setAttribute('aria-hidden','false');
  startConfetti();
  startPetals();
}
function renderModal(){
  if(!modalGrid) return;
  modalGrid.innerHTML = '';
  gallery.forEach((s,i)=>{
    const img = document.createElement('img');
    img.src = s;
    img.loading = 'lazy';
    img.style.display = i===gIndex ? 'block' : 'none';
    modalGrid.appendChild(img);
  });
}
function closeModal(){
  if(modal) modal.classList.remove('open');
  if(modal) modal.setAttribute('aria-hidden','true');
  stopConfetti();
  stopPetals();
}
function showIndex(i){
  gIndex = (i + gallery.length) % gallery.length;
  if(!modalGrid) return;
  Array.from(modalGrid.querySelectorAll('img')).forEach((im,idx)=> im.style.display = idx===gIndex ? 'block' : 'none');
}

if(modalClose) modalClose.addEventListener('click', closeModal);
if(prevModal) prevModal.addEventListener('click', ()=> showIndex(gIndex-1));
if(nextModal) nextModal.addEventListener('click', ()=> showIndex(gIndex+1));
if(modal) modal.addEventListener('click', e=>{ if(e.target === modal) closeModal(); });
document.addEventListener('keydown', e=>{ if(e.key === 'Escape') closeModal(); if(e.key === 'ArrowLeft') { if(prevModal) prevModal.click(); } if(e.key === 'ArrowRight') { if(nextModal) nextModal.click(); } });

/* --------- THEMES: open galleries --------- */
const THEMES = {
  nopiii:['foto/nopi1.jpeg','foto/nopi2.jpeg','foto/nopi3.jpeg','foto/nopi4.jpeg','foto/nopi5.jpeg','foto/nopi6.jpeg','foto/nopi7.jpeg','foto/nopi8.jpeg','foto/nopi9.jpeg','foto/nopi10.jpeg','foto/nopi11.jpeg','foto/nopi12.jpeg'
    ,'foto/nopi13.jpeg','foto/nopi14.jpeg','foto/nopi15.jpeg','foto/nopi16.jpeg','foto/nopi17.jpeg','foto/nopi18.jpeg','foto/nopi19.jpeg','foto/nopi20.jpeg','foto/nopi21.jpeg','foto/nopi22.jpeg','foto/nopi23.jpeg','foto/nopi24.jpeg','foto/nopi25.jpeg'
    ,'foto/nopi25.jpeg','foto/nopi26.jpeg','foto/nopi27.jpeg','foto/nopi28.jpeg'],
  funny:['foto/berdua1.jpeg','foto/berdua2.jpeg','foto/berdua3.jpeg','foto/berdua4.jpeg','foto/berdua5.jpeg','foto/berdua6.jpeg','foto/berdua7.jpeg','foto/berdua8.jpeg','foto/berdua9.jpeg','foto/berdua10.jpeg','foto/berdua11.jpeg','foto/berdua12.jpeg','foto/berdua13.jpeg','foto/berdua14.jpeg'],
  travel:['foto/ak1.jpeg','foto/ak2.jpeg','foto/ak3.jpeg','foto/ak4.jpeg','foto/ak5.jpeg','foto/ak6.jpeg','foto/ak7.jpeg','foto/ak8.jpeg','foto/ak9.jpeg','foto/ak10.jpeg','foto/ak11.jpeg','foto/ak12.jpeg','foto/ak13.jpeg','foto/ak14.jpeg','foto/ak15.jpeg','foto/ak16.jpeg','foto/ak17.jpeg'
    ,'foto/ak18.jpeg','foto/ak19.jpeg','foto/ak20.jpeg'],
  moments:['foto/mam1.jpeg','foto/mam2.jpeg','foto/mam3.jpeg','foto/mam4.jpeg','foto/mam5.jpeg','foto/mam6.jpeg','foto/mam7.jpeg','foto/mam8.jpeg','foto/mam9.jpeg','foto/mam10.jpeg','foto/mam11.jpeg','foto/mam12.jpeg','foto/mam13.jpeg','foto/mam14.jpeg','foto/mam15.jpeg','foto/mam16.jpeg','foto/mam17.jpeg','foto/mam18.jpeg'],
  random:['foto/mei1.jpeg','foto/mei2.jpeg','foto/mei3.jpeg'],
  custom:['foto/jmc1.jpeg','foto/jmc2.jpeg']
};
document.querySelectorAll('.theme-btn').forEach(btn=>btn.addEventListener('click', ()=>{ const t = btn.dataset.theme || 'random'; openModal(THEMES[t] || THEMES.random, 0); }));

/* --------- QUICK WA messages (including "Mau peluk") --------- */
document.querySelectorAll('.msg').forEach(b=>b.addEventListener('click', ()=> window.open(waLink(b.dataset.text),'_blank')));

/* --------- Confetti (canvas) --------- */
const conf = document.getElementById('confetti'),
      ctx = conf && conf.getContext ? conf.getContext('2d') : null;
let parts = [], raf = null;
function resizeConf(){ if(conf){ conf.width = innerWidth; conf.height = innerHeight; } }
window.addEventListener('resize', resizeConf);
resizeConf();
function startConfetti(){ parts = []; const cols = ['#ff6b9a','#ffd1e0','#fff4f8','#ffb6d2']; for(let i=0;i<140;i++){ parts.push({ x: Math.random()*conf.width, y: Math.random()*-conf.height, vx: (Math.random()-0.5)*6, vy: Math.random()*3+2, s: Math.random()*8+6, c: cols[Math.floor(Math.random()*cols.length)], r: Math.random()*360 }); } if(!raf) renderConf(); setTimeout(()=>{ parts = []; }, 5200); }
function stopConfetti(){ parts = []; if(raf) cancelAnimationFrame(raf); raf = null; if(ctx) ctx.clearRect(0,0,conf.width,conf.height); }
function renderConf(){ if(!ctx) return; ctx.clearRect(0,0,conf.width,conf.height); for(const p of parts){ p.y += p.vy; p.x += p.vx; p.r += 6; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r*Math.PI/180); ctx.fillStyle = p.c; ctx.fillRect(-p.s/2, -p.s/2, p.s, p.s); ctx.restore(); } if(parts.length > 0) raf = requestAnimationFrame(renderConf); }

/* --------- Petals (DOM elements) --------- */
const petals = document.getElementById('petals');
let petTimer = null;
function spawnPetal(){ if(!petals) return; const p = document.createElement('div'); const size = 8 + Math.random()*16; p.style.position = 'absolute'; p.style.left = Math.random()*100 + '%'; p.style.top = '-10%'; p.style.width = size + 'px'; p.style.height = size + 'px'; p.style.borderRadius = '50%'; p.style.background = 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.95), rgba(255,215,235,0.95))'; p.style.opacity = 0.5 + Math.random()*0.5; petals.appendChild(p); const dur = 4200 + Math.random()*4800; p.animate([{transform:'translateY(0)'},{transform:`translateY(${window.innerHeight+200}px)`}], {duration: dur, easing: 'linear'}); setTimeout(()=> p.remove(), dur + 100); }
function startPetals(){ if(petTimer) clearInterval(petTimer); petTimer = setInterval(spawnPetal, 360); setTimeout(()=>{ if(petTimer) { clearInterval(petTimer); petTimer = null; } }, 12000); }
function stopPetals(){ if(petTimer) clearInterval(petTimer); petTimer = null; if(petals) Array.from(petals.children).forEach(n=>n.remove()); }

/* --------- Flip pages generation (uses Flip Turn style) --------- */
const pagesContainer = document.getElementById('pagesContainer'),
      pager = document.getElementById('pager');

const flipImages = [
  {small:'foto/flip1.jpg',large:'foto/flip1.jpg',title:'First Date',desc:'First date kita sayanggg, nonton final destination saat itu.'},
  {small:'foto/flip2.jpg',large:'foto/flip2.jpg',title:'Photobooth',desc:'Saat itu aku masih kaku banget sama sayangg, sekarangg ytta ajaa.'},
  {small:'foto/flip3.jpg',large:'foto/flip3.jpg',title:'Spam Pap',desc:'Iniii Peratama kalii sayangg spam pap ke akuu, karena nuruttt.'},
  {small:'foto/flip4.jpg',large:'foto/flip4.jpg',title:'Ntahlahh',desc:'Pas ituu masih bingung sama perasaan masing", tapi saat itu juga aku dapat pelukan pertama kalii.'},
  {small:'foto/flip5.jpg',large:'foto/flip5.jpg',title:'Makanan',desc:'iniii makanann ter enakk pertama kali yang aku makann bareng ayangg, sayangnya udah gaa adaa:(.'},
  {small:'foto/flip6.jpg',large:'foto/flip6.jpg',title:'Pap Pertama Aku',desc:'Itu pap pertama aku buat sayangg masih malu" kakuu, tapi sekarang masih gitu sih hehehee .'},
  {small:'foto/flip7.jpg',large:'foto/flip7.jpg',title:'Dapat Pap Lagi',desc:'Dapet pap lagi setelah sekian lama dari semua yg di lalui, tapi saat itu masih belum baik" ajaaa.'},
  {small:'foto/flip8.jpg',large:'foto/flip8.jpg',title:'Jalan Lagi',desc:'Saat ituu  kita jalann mau ngapain ya lupaa, seingat aku cuma nopi nemenin aku mam buburr, abis itu kee TOMORO revisi laporan magang nopii.'},
  {small:'foto/flip9.jpg',large:'foto/flip9.jpg',title:'Nemenin Sayangg',desc:'Inii aku nemenin sayangg nyari tempat buat proposal skripsii, sekalian jalan" saat itu aku senang banget bisa bantu sayanggg.'},
  {small:'foto/flip10.jpg',large:'foto/flip10.jpg',title:'Ke Rumah Sayang',desc:'Abis dari nyari tahuu ituu kita langsung ke rumah nopii, karena kata nopii pas itu  pusing dan cape.'},
  {small:'foto/flip11.jpg',large:'foto/flip11.jpg',title:'Nyari Tempat Lagi',desc:'Disaat ini kita udah senang nemu tempat yang bisa di wawancarai, eh pas mau pergi mam bakso kejebak ujann.'},
  {small:'foto/flip12.jpg',large:'foto/flip12.jpg',title:'Mam Bakso',desc:'Abis kejebak ujan itu kita  langsung mam bakso di simpang surya, aku mam mie ayamm. Pas itu juga beli es doger duriann enak bangett.'},
  {small:'foto/flip13.jpg',large:'foto/flip13.jpg',title:'Lanjut Berpetualang',desc:'Sebelum kita lanjut berpertualang kita mam duluu, awalnya bingungg ujung" nya mam HISANA wkwk.'},
  {small:'foto/flip14.jpg',large:'foto/flip14.jpg',title:'Abis Main Billiard',desc:'Iniii kita ke MOMOYO abis main billiard, aku kurang suka es aren nya sihh.'},
  {small:'foto/flip15.jpg',large:'foto/flip15.jpg',title:'Kopken',desc:'Aku lupaa  kita ngapainn saat ituu, tapi seingat aku aku pengen ketemu sayangg teruss, sampe sekarang pun gituu, Nopi nya bosan ketemu aku teluss.'},
  {small:'foto/flip16.jpg',large:'foto/flip16.jpg',title:'Kopken lagii',desc:'Disini kita mau ngerjain tuugas nasing" kalo ga salahh, tapi ujung" nya nonton Alice wkwk, dan disini banyak foto" luxcuuu'},
  {small:'foto/flip17.jpg',large:'foto/flip17.jpg',title:'Nopi Wawancara',desc:'Aku sedihh saat itu nopi ga mau sama aku wawancara nyaa.'},
  {small:'foto/flip18.jpg',large:'foto/flip18.jpg',title:'TOMORO',desc:'Padahal disinii nopi cantiikk bangett, tapi sayang nya nopi gamau di foto karena salah pahamm.'},
  {small:'foto/flip19.jpg',large:'foto/flip19.jpg',title:'Ke Rumah Sayang',desc:'Mam takoyaki yg ga pake TAKO, ada kejadian lucu pas itu mau beli malew macha stroberi malah di kasih milkshake, karena gaenakan jadinya terima aja wkwk.'},
  {small:'foto/flip20.jpg',large:'foto/flip20.jpg',title:'Ngerjain Revisi',desc:'Katanya sih ngerjain revisi, tapi main seven knight siapa yaaa.'},
  {small:'foto/flip21.jpg',large:'foto/flip21.jpg',title:'Gacoan',desc:'Malam apa itu lupaa kita ke gacoan, mesen nya sih level 2 semua, tapi yg datang rasa nya ga kek lvl 2, mana pangsit nya ga ada lagii teruss ada yg ngap" kepedesann wkwk.'},
  {small:'foto/flip22.jpg',large:'foto/flip22.jpg',title:'Sayang Pake Dress',desc:'Sayang mau ke kondangan trus make dress cantikk bangett, tapi ga ada temen nopi yang notice di sanaaa padahal secantik ituu.'},
  {small:'foto/flip23.jpg',large:'foto/flip23.jpg',title:'MOMOYO',desc:'Aku mesen momoyo yang jumbo apa ituuu, ada mango  mango nyaa, agak muak dikit minumm nyaa heheh.'},
  {small:'foto/flip24.jpg',large:'foto/flip24.jpg',title:'Konyol',desc:'Hal konyol yg aku lakuin, saat itu nopi suruh lepasi acc hp nyaa, trus aku tempelin ke mukaa, mana jelek banget lagii.'},
  {small:'foto/flip25.jpg',large:'foto/flip25.jpg',title:'Malam Minggu',desc:'Kita malam mingguan ke jembatan gentala, awalnya mam martabak india duluu, trus baru nyebrang jembatan nyaa. Nopii dib gendong gamau pas ituu'},
  {small:'foto/flip26.jpg',large:'foto/flip26.jpg',title:'Nopi Pergi',desc:'Ini  pas nopii study tour ninggalin akuu malah seneng" sama cowo lain huuuhuu:(.'},
  {small:'foto/flip27.jpg',large:'foto/flip27.jpg',title:'Aku Potong Rambut',desc:'Aku disini nyesel banget  potong rambutt, jelek bangett. Tapi aku pengen liatin ke nopii biar ga di katain jelekk.'},
  {small:'foto/flip28.jpg',large:'foto/flip28.jpg',title:'Mam Martabak India',desc:'Kita pergi mam martabak indiaa malam nyaa, awalnya sih nemenin nopi minjam buku daftar umkm gitu ke temen nopii.'},
  {small:'foto/flip29.jpg',large:'foto/flip29.jpg',title:'Jalan - Jalan',desc:'Awalnya kita antar surat dulu ke dinas koperasi kemudian nemenin aku sarapan di kantin dalam unama, abis itu kita survei tempat ke tempat produki keripik kentang Sa-Va. Setelah itu kita mam di hokben sebelum main billiard.'},
  {small:'foto/flip30.jpg',large:'foto/flip30.jpg',title:'ESKRIMMM',desc:'Abis dari billiard kita ke BINGXUE mam ESKRIMMM, enak banget di apalagi smooties apple nyaa.'},
  {small:'foto/flip31.jpg',large:'foto/flip31.jpg',title:'Mam KFC',desc:'Beli KFC buat di mam di rumah, Nopi beli burger aku yang ayam nyaa.'},
  {small:'foto/flip32.jpg',large:'foto/flip32.jpg',title:'Abis Wawancara',desc:'Disini seingat aku hari dimana nemenin sayangg wawancara truss mam gacoann. Abis dari gacoan aku beli risol mayo yg bukan rekomendasi sih tapi lagi pengen ajaa.'},
  {small:'foto/flip33.jpg',large:'foto/flip33.jpg',title:'Bunga Pertama',desc:'Hari dimana yg sangat memoriable bagi akuu, disini kita main PS, mam duriann setelah sekian lamaa, terus belii bunga buat sayang. Yang dimana itu sama" bunga pertama kita'},
  {small:'foto/flip34.jpg',large:'foto/flip34.jpg',title:'Couple Baju Kotak - Kotak',desc:'Hari inii kita couple baju nya kotak", baju aku dikasih nopi sihh. Kita mam baksoo yg udah lama mau pergi ke situ sekalian rayain sayang yg udah mau semproo, abis itu ke jamtos nyari parfum akuu.'},
];

const perPage = 10;
let pageIndex = 0;

function renderPages(){
  if(!pagesContainer || !pager) return;
  pagesContainer.innerHTML = '';
  pager.innerHTML = '';
  const start = pageIndex * perPage;
  const pageImgs = flipImages.slice(start, start + perPage);

  pageImgs.forEach(item=>{
    const card = document.createElement('div');
    card.className = 'flip-card';
    card.tabIndex = 0;
    card.innerHTML = `<div class="flip-card-inner" tabindex="0" role="button" aria-pressed="false">
      <div class="flip-front"><img src="${item.small}" alt="${item.title}"></div>
      <div class="flip-back"><h3>${item.title}</h3><p>${item.desc}</p><button class="navbtn view-large" data-large="${item.large}">Lihat Besar</button></div>
    </div>`;

    // click toggles flip
    card.addEventListener('click', (e)=>{
      const inner = card.querySelector('.flip-card-inner');
      if(inner){
        const flipped = inner.classList.toggle('flipped');
        inner.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      }
    });

    // keyboard support
    card.addEventListener('keydown', (e)=>{
      const inner = card.querySelector('.flip-card-inner');
      if(!inner) return;
      if(e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        const flipped = inner.classList.toggle('flipped');
        inner.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      }
      if(e.key === 'Escape'){
        inner.classList.remove('flipped');
        inner.setAttribute('aria-pressed','false');
      }
    });

    pagesContainer.appendChild(card);
  });

  // pager
  const total = Math.ceil(flipImages.length / perPage);
  for(let i=0;i<total;i++){
    const b = document.createElement('button');
    b.textContent = i+1;
    b.className = 'pager-btn' + (i===pageIndex ? ' active' : '');
    b.addEventListener('click', ()=>{ pageIndex = i; renderPages(); });
    pager.appendChild(b);
  }

  // attach view-large handlers
  document.querySelectorAll('.view-large').forEach(btn=>btn.addEventListener('click', (ev)=>{ ev.stopPropagation(); openModal([btn.dataset.large],0); }));
}
renderPages();

/* --------- Pointer sparkle --------- */
const spark = document.getElementById('spark');
let sparkTimer = null;
document.addEventListener('mousemove', e=>{
  if(!spark) return;
  spark.style.display = 'block';
  spark.style.left = e.clientX + 'px';
  spark.style.top = e.clientY + 'px';
  clearTimeout(sparkTimer);
  sparkTimer = setTimeout(()=> spark.style.display = 'none', 350);
});

/* --------- afterUnlock entrance effects (also attempt to play audio on unlock) --------- */
function afterUnlock(){
  const pageEl = document.querySelector('.page');
  if(!pageEl) return;
  pageEl.style.opacity = 0;
  pageEl.style.transform = 'translateY(8px)';
  pageEl.style.transition = 'opacity .6s ease, transform .6s ease';
  setTimeout(()=>{ pageEl.style.opacity = 1; pageEl.style.transform = 'translateY(0)'; },120);
  setTimeout(()=>{ startConfetti(); startPetals(); },300);

  // user gesture — try to play audio if not already playing
  if(bgAudio && !audioPlaying){
    bgAudio.play().then(()=>{ audioPlaying=true; if(audioToggle){ audioToggle.textContent='🔈'; audioToggle.setAttribute('aria-pressed','true'); } }).catch(()=>{ /* ignore */ });
  }
}

/* --------- preload images --------- */
(function preload(){
  flipImages.forEach(i=>{ new Image().src = i.small; new Image().src = i.large; });
  document.querySelectorAll('img').forEach(im=>{ const p = new Image(); p.src = im.src; });
})();

/* --------- VIDEOS GRID + MODAL HANDLER (Google Drive links supported) --------- */
/* --------- VIDEOS GRID + MODAL HANDLER with Drive-preview fallback --------- */
(function(){
  const vItems = Array.from(document.querySelectorAll('.v-item'));
  const videoModal = document.getElementById('videoModal');
  const modalVideo = document.getElementById('modalVideo');
  const modalSource = document.getElementById('modalVideoSource');
  const closeBtn = document.getElementById('videoModalClose');
  const prevBtn = document.getElementById('prevVideo');
  const nextBtn = document.getElementById('nextVideo');

  if(!videoModal) return;

  // helper: convert Drive "view" URL -> direct download URL and extract file ID
  function driveViewToDirect(url){
    if(!url || typeof url !== 'string') return url;
    if(url.includes('uc?export=download')) return url;
    const m = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if(m && m[1]) return `https://drive.google.com/uc?export=download&id=${m[1]}`;
    try{
      const q = new URLSearchParams((url.split('?')[1]||''));
      if(q.has('id')) return `https://drive.google.com/uc?export=download&id=${q.get('id')}`;
    }catch(e){}
    return url;
  }
  function extractDriveId(url){
    if(!url) return null;
    const m = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if(m && m[1]) return m[1];
    try{
      const q = new URLSearchParams((url.split('?')[1]||''));
      if(q.has('id')) return q.get('id');
    }catch(e){}
    return null;
  }

  // Playlist are the converted direct urls (may still not be streamable)
  const playlist = vItems.map(i => (i.dataset.src||'').trim());
  let currentIndex = 0;

  // create (or reuse) an iframe container inside modal for fallback
  let iframeWrapper = videoModal.querySelector('.video-iframe-wrapper');
  if(!iframeWrapper){
    iframeWrapper = document.createElement('div');
    iframeWrapper.className = 'video-iframe-wrapper';
    iframeWrapper.style.display = 'none';
    iframeWrapper.style.width = '100%';
    iframeWrapper.style.height = '72vh';
    iframeWrapper.style.maxHeight = '72vh';
    iframeWrapper.style.background = '#000';
    // append after modalVideo element if exists
    if(modalVideo && modalVideo.parentNode) modalVideo.parentNode.appendChild(iframeWrapper);
    else videoModal.appendChild(iframeWrapper);
  }

  // helper: show iframe preview (Drive or any iframe src)
  function showIframe(src){
    iframeWrapper.innerHTML = ''; // clear
    const ifr = document.createElement('iframe');
    ifr.src = src;
    ifr.allow = 'autoplay; fullscreen; encrypted-media';
    ifr.style.width = '100%';
    ifr.style.height = '100%';
    ifr.style.border = '0';
    iframeWrapper.appendChild(ifr);
    // hide video element and show iframe
    if(modalVideo) modalVideo.style.display = 'none';
    iframeWrapper.style.display = 'block';
  }
  function hideIframe(){
    iframeWrapper.innerHTML = '';
    iframeWrapper.style.display = 'none';
    if(modalVideo) modalVideo.style.display = '';
  }

  // attempt to play video element; returns a promise that resolves true if playing or false if not
  function tryPlayWithVideo(directUrl){
    return new Promise((resolve) => {
      if(!modalVideo || !modalSource){
        resolve(false);
        return;
      }
      modalSource.src = ''; // reset first
      // set source (direct or given url)
      modalSource.src = directUrl;
      modalVideo.load();
      // ensure we show video element
      hideIframe();
      modalVideo.style.display = '';
      // attempt to play (should be invoked from user gesture - thumbnails click)
      modalVideo.muted = false;
      modalVideo.play().then(()=> {
        // playing
        resolve(true);
      }).catch(err=>{
        console.log('video.play() failed for direct URL:', err);
        // try muted autoplay fallback
        modalVideo.muted = true;
        modalVideo.play().then(()=>{
          // muted playback started — still acceptable
          resolve(true);
        }).catch(err2=>{
          console.log('muted autoplay also failed:', err2);
          resolve(false);
        });
      });
    });
  }

  // Fallback: use Google Drive preview iframe
  function openDrivePreviewWithId(fileId){
    if(!fileId) return false;
    const previewUrl = `https://drive.google.com/file/d/${fileId}/preview`;
    showIframe(previewUrl);
    return true;
  }

  function openVideoAt(index){
    if(!playlist.length) return;
    currentIndex = (index + playlist.length) % playlist.length;
    const original = playlist[currentIndex];
    if(!original) return;

    // Convert any Google Drive "view" link to direct format if possible
    const direct = driveViewToDirect(original);
    const driveId = extractDriveId(original);

    // open UI
    videoModal.classList.add('open');
    videoModal.setAttribute('aria-hidden','false');

    // Try playing with <video> first
    tryPlayWithVideo(direct).then((ok)=>{
      if(ok){
        // success: video element is playing (muted or unmuted)
        console.log('Playing video via <video> element:', direct);
        return;
      }
      // else fallback to Drive iframe preview if we have an ID
      if(driveId){
        console.log('Falling back to Drive preview iframe for id:', driveId);
        openDrivePreviewWithId(driveId);
        return;
      }
      // final fallback: show message overlay (no playable source)
      console.log('No playable source — showing message.');
      showIframe('about:blank');
      iframeWrapper.innerHTML = '<div style="color:#fff;padding:20px;text-align:center">Maaf, video tidak dapat diputar langsung. Coba download link atau buka di tab baru.</div>';
      iframeWrapper.style.display = 'block';
    });
  }

  function closeVideo(){
    try{ if(modalVideo){ modalVideo.pause(); modalVideo.currentTime = 0; modalSource.src = ''; modalVideo.load(); } }catch(e){}
    hideIframe();
    videoModal.classList.remove('open');
    videoModal.setAttribute('aria-hidden','true');
  }

  // attach events to thumbnails (user gesture)
  vItems.forEach((el, idx) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openVideoAt(idx);
      // user interacted — try play background audio as well
      tryPlayAudioOnce();
    });
    el.addEventListener('keydown', (e)=>{
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openVideoAt(idx); tryPlayAudioOnce(); }
    });
  });

  if(closeBtn) closeBtn.addEventListener('click', closeVideo);
  if(prevBtn) prevBtn.addEventListener('click', ()=> openVideoAt(currentIndex - 1));
  if(nextBtn) nextBtn.addEventListener('click', ()=> openVideoAt(currentIndex + 1));

  // backdrop click closes
  videoModal.addEventListener('click', (e)=> { if(e.target === videoModal) closeVideo(); });

  // keyboard navigation
  document.addEventListener('keydown', (e)=>{
    if(!videoModal || videoModal.classList.contains('open') === false) return;
    if(e.key === 'Escape') closeVideo();
    if(e.key === 'ArrowLeft') openVideoAt(currentIndex - 1);
    if(e.key === 'ArrowRight') openVideoAt(currentIndex + 1);
  });
})();
