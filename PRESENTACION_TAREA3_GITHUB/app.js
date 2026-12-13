(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const mainSlides = slides.filter(s => s.dataset.section === 'principal');
  const menu = document.querySelector('#slideMenu');
  const counter = document.querySelector('#counter');
  const progress = document.querySelector('#progressBar');
  let current = 0;

  // Expuesto para la verificación automatizada: la captura solo debe comenzar
  // después de que cada imagen local haya terminado de cargar o haya reportado
  // explícitamente su error.
  const resourceImages = [...document.images].filter(image => Boolean(image.getAttribute('src')));
  window.presentationResources = { images: [], errors: [] };
  window.presentationReady = Promise.all(resourceImages.map(image => new Promise(resolve => {
    const record = () => ({ src: image.currentSrc || image.src, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight });
    if (image.complete) {
      const item = record();
      window.presentationResources.images.push(item);
      if (!item.naturalWidth) window.presentationResources.errors.push(item.src);
      resolve(item);
      return;
    }
    image.addEventListener('load', () => { window.presentationResources.images.push(record()); resolve(record()); }, { once: true });
    image.addEventListener('error', () => {
      const item = record();
      window.presentationResources.images.push(item);
      window.presentationResources.errors.push(item.src);
      console.error(`Recurso visual no cargado: ${item.src}`);
      resolve(item);
    }, { once: true });
  })));

  function show(index) {
    current = Math.max(0, Math.min(index, slides.length - 1));
    slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
    const n = current + 1;
    const isMain = current < mainSlides.length;
    counter.textContent = isMain ? `${n}/${mainSlides.length}` : `A${n - mainSlides.length}/${slides.length - mainSlides.length}`;
    progress.style.width = `${isMain ? (n / mainSlides.length) * 100 : 100}%`;
    document.querySelector('#nextBtn').disabled = current === mainSlides.length - 1;
    menu.querySelectorAll('button').forEach((b, i) => b.classList.toggle('current', i === current));
    history.replaceState(null, '', `#${slides[current].id || `slide-${n}`}`);
    window.scrollTo(0, 0);
  }

  function buildMenu() {
    slides.forEach((slide, i) => {
      if (i === mainSlides.length) {
        const label = document.createElement('div');
        label.className = 'menu-annex';
        label.textContent = 'ANEXOS CIENTÍFICOS';
        menu.append(label);
      }
      const button = document.createElement('button');
      button.textContent = `${i + 1}. ${slide.dataset.title || 'Diapositiva'}`;
      button.addEventListener('click', () => { show(i); menu.classList.remove('open'); document.querySelector('#menuBtn').setAttribute('aria-expanded', 'false'); });
      menu.append(button);
    });
  }

  document.querySelector('#nextBtn').addEventListener('click', () => {
    if (current !== mainSlides.length - 1) show(current + 1);
  });
  document.querySelector('#prevBtn').addEventListener('click', () => show(current - 1));
  document.querySelector('#menuBtn').addEventListener('click', e => {
    const open = menu.classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', String(open));
  });
  document.querySelector('#fullBtn').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen();
  });
  document.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea,select')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { if (current !== mainSlides.length - 1) show(current + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') show(current - 1);
    if (e.key === 'Home') show(0);
    if (e.key === 'End') show(slides.length - 1);
    if (e.key.toLowerCase() === 'f') document.querySelector('#fullBtn').click();
  });
  document.querySelectorAll('.jump').forEach(a => a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); show(slides.indexOf(target)); }
  }));

  const hbv = {
    SM: ['SMprev · almacenamiento del suelo', 'El estado inicial controla recarga, exceso y limitación de la ET. Después de R se forma Wbruto; tras E se obtiene SMnuevo.', 'R = P · (SMprev / FC)<sup>β</sup>; Wbruto = SMprev + P − R', 'mm · parámetros FC, β y LP'],
    U: ['U* · reservorio rápido provisional', 'Recibe R y X. D sale primero hacia L; qr se calcula sobre el remanente U*−D; finalmente se obtiene Unuevo.', 'U* = Uprev + R + X; qr = k₁ · (U* − D)', 'mm · parámetro k₁'],
    L: ['L* · reservorio lento provisional', 'Recibe D antes de descargar qb. El estado final es Lnuevo=L*−qb.', 'L* = Lprev + D; qb = k₂ · L*', 'mm · restricción k₂ < k₁'],
    P: ['P · precipitación', 'Forzamiento diario que entra al depósito de suelo antes de la ET y de las salidas.', 'Wbruto = SMprev + P − R', 'mm/día'],
    E: ['E · evapotranspiración real', 'Se calcula sobre W, una vez aplicada la recarga y el límite de FC, antes de actualizar SMnuevo.', 'E = min[W, ETp · min(1, W/(LP·FC))]', 'mm/día'],
    R: ['R · recarga no lineal', 'Se calcula con P y SMprev. Transfiere agua hacia U* antes del excedente.', 'R = P · (SMprev / FC)<sup>β</sup>', 'mm/día'],
    X: ['X · excedente', 'Solo aparece cuando Wbruto supera FC; junto con R alimenta U*.', 'X = max(0, Wbruto − FC)', 'mm/día'],
    D: ['D · percolación', 'Sale de U* hacia L*. PERC limita su magnitud diaria.', 'D = min(PERC, U*)', 'mm/día · parámetro PERC'],
    qr: ['qr · caudal rápido', 'Salida conceptual de la fracción U*−D. No es una separación observada.', 'qr = k₁ · (U* − D)', 'mm/día'],
    qb: ['qb · caudal lento', 'Salida conceptual de L*. No equivale a una medición directa de descarga subterránea.', 'qb = k₂ · L*', 'mm/día'],
    q: ['q · caudal total', 'La descarga simulada combina las dos salidas del modelo.', 'q = qr + qb', 'mm/día']
  };
  document.querySelectorAll('[data-flow]').forEach(node => node.addEventListener('click', () => {
    const key = node.dataset.flow; const [title, text, equation, unit] = hbv[key];
    document.querySelector('#hbvInfo').innerHTML = `<h3>${title}</h3><p>${text}</p><code>${equation}</code><p><b>Unidad:</b> ${unit}</p>`;
    document.querySelectorAll('[data-flow]').forEach(el => el.classList.toggle('focus', el.dataset.flow === key));
  }));

  const processButtons = document.querySelectorAll('[data-toggle="process"] button');
  processButtons.forEach(button => button.addEventListener('click', () => {
    processButtons.forEach(b => b.classList.toggle('selected', b === button));
    document.querySelector('#processM2').classList.toggle('hidden', button.dataset.view !== 'm2');
    document.querySelector('#processBands').classList.toggle('hidden', button.dataset.view !== 'bands');
  }));

  const events = {
    creciente: { src: 'assets/figuras/evento_creciente_2020.png', caption: '2020-01-18 a 2020-02-08', title: 'Creciente 2020', text: 'Pico observado 20,79 mm/día. M1: 6,65; M2: 13,80; M4a: 13,60; M4b: 13,80 mm/día. Los HBV reproducen la fecha del pico y subestiman su magnitud alrededor de 34 %.' },
    recesion: { src: 'assets/figuras/evento_recesion_2024.png', caption: '2024-05-31 a 2024-07-31', title: 'Recesión 2024', text: 'Volumen observado 32,06 mm; M1 10,85; M2 51,81; M4a 52,15; M4b 52,46 mm. El predominio simulado de qb coincide con una escala lenta, pero no equivale a una separación observada de acuífero.' },
    transicion: { src: 'assets/figuras/evento_transicion_2013.png', caption: '2013-02-13 a 2013-03-15', title: 'Transición seca–húmeda', text: 'Pico observado 6,31 mm/día; M2 3,62; M4a 3,64; M4b 3,57 mm/día. Las trazas muestran recuperación de SM y activación de R y D, sin demostrar por sí solas un mecanismo único.' }
  };
  document.querySelectorAll('[data-tabs="events"] button').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-tabs="events"] button').forEach(b => b.classList.toggle('selected', b === button));
    const item = events[button.dataset.event];
    const image = document.querySelector('#eventImage'); image.src = item.src; image.alt = item.title;
    document.querySelector('#eventCaption').textContent = item.caption;
    document.querySelector('#eventText').innerHTML = `<h3>${item.title}</h3><p>${item.text}</p>`;
  }));

  function csv(text) {
    const lines = text.trim().split(/\r?\n/); const headers = lines.shift().split(',');
    return lines.map(line => { const cells = []; let cell = '', quote = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (ch === '"') { quote = !quote; } else if (ch === ',' && !quote) { cells.push(cell); cell = ''; } else { cell += ch; } } cells.push(cell); return Object.fromEntries(headers.map((h, i) => [h, cells[i] ?? ''])); });
  }
  async function loadCsv(path) { const r = await fetch(path); if (!r.ok) throw new Error(`${path}: ${r.status}`); return csv(await r.text()); }
  function table(rows, cols, labels = {}) { return `<table><thead><tr>${cols.map(c => `<th>${labels[c] || c}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${cols.map(c => `<td>${row[c] ?? ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }

  const fallback = {
    metrics: [{periodo:'A',modelo:'M1',n_efectivo:'3881',NSE:'0.541413',KGE:'0.749474',PBIAS_pct:'10.324',MAE_mm_dia:'0.755',RMSE_mm_dia:'1.198'},{periodo:'A',modelo:'M2',n_efectivo:'3881',NSE:'0.865483',KGE:'0.919520',PBIAS_pct:'0.385',MAE_mm_dia:'0.379',RMSE_mm_dia:'0.649'},{periodo:'A',modelo:'M4a',n_efectivo:'3881',NSE:'0.866608',KGE:'0.918926',PBIAS_pct:'0.977',MAE_mm_dia:'0.375',RMSE_mm_dia:'0.646'},{periodo:'A',modelo:'M4b',n_efectivo:'3881',NSE:'0.866272',KGE:'0.919372',PBIAS_pct:'1.204',MAE_mm_dia:'0.379',RMSE_mm_dia:'0.647'},{periodo:'B',modelo:'M1',n_efectivo:'4465',NSE:'0.539244',KGE:'0.725',PBIAS_pct:'11.19',MAE_mm_dia:'0.765',RMSE_mm_dia:'1.206'},{periodo:'B',modelo:'M2',n_efectivo:'4465',NSE:'0.818675',KGE:'0.826',PBIAS_pct:'9.71',MAE_mm_dia:'0.402',RMSE_mm_dia:'0.634'},{periodo:'B',modelo:'M4a',n_efectivo:'4465',NSE:'0.819573',KGE:'0.821',PBIAS_pct:'10.59',MAE_mm_dia:'0.393',RMSE_mm_dia:'0.629'},{periodo:'B',modelo:'M4b',n_efectivo:'4465',NSE:'0.817671',KGE:'0.822',PBIAS_pct:'10.49',MAE_mm_dia:'0.398',RMSE_mm_dia:'0.633'}],
    bands: [{banda:'1',area_km2_oficial:'698.21',peso_normalizado:'0.24962',awc_media_mm:'120.85'},{banda:'2',area_km2_oficial:'698.20',peso_normalizado:'0.24996',awc_media_mm:'130.78'},{banda:'3',area_km2_oficial:'698.20',peso_normalizado:'0.25017',awc_media_mm:'132.96'},{banda:'4',area_km2_oficial:'698.21',peso_normalizado:'0.25025',awc_media_mm:'134.09'}],
    manual: [{paso:'1',sm_prev_mm:'50',u_prev_mm:'10',l_prev_mm:'20',p_mm:'80',etp_mm:'4',R_mm:'20',w_bruto_mm:'110',X_mm:'10',W_mm:'100',et_real_mm:'4',u_estrella_mm:'40',D_mm:'2',qr_mm:'15.2',l_estrella_mm:'22',qb_mm:'1.1',q_mm:'16.3',sm_mm:'96',u_mm:'22.8',l_mm:'20.9',s_total_prev_mm:'80',s_total_mm:'139.7'},{paso:'2',sm_prev_mm:'96',u_prev_mm:'22.8',l_prev_mm:'20.9',p_mm:'0',etp_mm:'4',R_mm:'0',w_bruto_mm:'96',X_mm:'0',W_mm:'96',et_real_mm:'4',u_estrella_mm:'22.8',D_mm:'2',qr_mm:'8.32',l_estrella_mm:'22.9',qb_mm:'1.145',q_mm:'9.465',sm_mm:'92',u_mm:'12.48',l_mm:'21.755',s_total_prev_mm:'139.7',s_total_mm:'126.235'}]
  };
  Promise.all([loadCsv('assets/datos/metricas_modelos.csv').catch(()=>fallback.metrics), loadCsv('assets/datos/bandas_m4.csv').catch(()=>fallback.bands), loadCsv('assets/datos/seguimiento_manual_hbv.csv').catch(()=>fallback.manual)]).then(([metrics, bands, manual]) => {
    const metricCols = ['modelo','n_efectivo','NSE','KGE','PBIAS_pct','MAE_mm_dia','RMSE_mm_dia'];
    const metricLabels = {modelo:'Modelo',n_efectivo:'n',PBIAS_pct:'PBIAS %',MAE_mm_dia:'MAE mm/día',RMSE_mm_dia:'RMSE mm/día'};
    function renderMetrics(period) {
      const selected = metrics.filter(r => r.periodo === period && ['M1', 'M2', 'M4a', 'M4b'].includes(r.modelo)).map(r => ({
        ...r,
        NSE: Number(r.NSE).toFixed(3), KGE: Number(r.KGE).toFixed(3),
        PBIAS_pct: Number(r.PBIAS_pct).toFixed(2), MAE_mm_dia: Number(r.MAE_mm_dia).toFixed(3),
        RMSE_mm_dia: Number(r.RMSE_mm_dia).toFixed(3)
      }));
      document.querySelector('#metricsTable').innerHTML = table(selected, metricCols, metricLabels);
    }
    document.querySelector('#metricsTable').classList.remove('loading');
    renderMetrics('A');
    document.querySelectorAll('[data-toggle="metrics"] button').forEach(button => button.addEventListener('click', () => {
      document.querySelectorAll('[data-toggle="metrics"] button').forEach(b => b.classList.toggle('selected', b === button));
      renderMetrics(button.dataset.period);
    }));
    const bandRows = bands.slice(0, 4);
    const keys = ['banda','area_km2_oficial','peso_normalizado','awc_media_mm'];
    document.querySelector('#bandTable').classList.remove('loading');
    document.querySelector('#bandTable').innerHTML = table(bandRows, keys, {banda:'Banda',area_km2_oficial:'Área km²',peso_normalizado:'Peso',awc_media_mm:'AWC mm'});
    document.querySelector('#manualTable').classList.remove('loading');
    const initial=['paso','sm_prev_mm','u_prev_mm','l_prev_mm','p_mm','etp_mm','R_mm','w_bruto_mm','X_mm','W_mm'];
    const routing=['paso','u_estrella_mm','D_mm','qr_mm','l_estrella_mm','qb_mm','q_mm'];
    const final=['paso','et_real_mm','sm_mm','u_mm','l_mm','s_total_prev_mm','s_total_mm'];
    document.querySelector('#manualTable').innerHTML = `<h3>Estados iniciales y suelo</h3>${table(manual,initial)}<h3>Reservorios y salidas</h3>${table(manual,routing)}<h3>Estados finales y balance</h3>${table(manual,final)}`;
    function showManual(day) { const r=manual[day]; document.querySelector('#manualExample').innerHTML = `<strong>Día ${r.paso}</strong>: S inicial ${Number(r.s_total_prev_mm).toFixed(3)} mm, P ${Number(r.p_mm).toFixed(3)} mm, E ${Number(r.et_real_mm).toFixed(3)} mm y q ${Number(r.q_mm).toFixed(3)} mm. S final ${Number(r.s_total_mm).toFixed(3)} mm. <code>${Number(r.s_total_prev_mm).toFixed(3)} + ${Number(r.p_mm).toFixed(3)} − ${Number(r.et_real_mm).toFixed(3)} − ${Number(r.q_mm).toFixed(3)} = ${Number(r.s_total_mm).toFixed(3)} mm</code>`; document.querySelector('#manualDay1').classList.toggle('selected',day===0);document.querySelector('#manualDay2').classList.toggle('selected',day===1); }
    showManual(0); document.querySelector('#manualDay1').addEventListener('click',()=>showManual(0)); document.querySelector('#manualDay2').addEventListener('click',()=>showManual(1));
  }).catch(error => {
    document.querySelectorAll('.loading').forEach(node => node.textContent = `No se cargó un recurso: ${error.message}`);
    console.error(error);
  });

  const dialog = document.querySelector('#figureDialog');
  document.querySelectorAll('.zoomable').forEach(img => img.addEventListener('click', () => {
    document.querySelector('#dialogImage').src = img.src;
    document.querySelector('#dialogImage').alt = img.alt;
    document.querySelector('#dialogCaption').textContent = img.closest('figure')?.querySelector('figcaption')?.textContent || img.alt;
    const download = document.querySelector('#downloadFigure'); download.href = img.src; download.download = img.src.split('/').pop();
    dialog.showModal();
  }));
  document.querySelector('#closeDialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

  buildMenu();
  const match = location.hash.match(/^#slide-(\d+)$/);
  const byId = slides.findIndex(slide => `#${slide.id}` === location.hash);
  // El parámetro ?slide=id permite abrir una lámina concreta incluso en
  // entornos que descartan fragmentos (#) al automatizar el navegador.
  const requested = new URLSearchParams(location.search).get('slide');
  const byQuery = slides.findIndex(slide => slide.id === requested);
  show(byQuery >= 0 ? byQuery : (byId >= 0 ? byId : (match ? Number(match[1]) - 1 : 0)));
})();
