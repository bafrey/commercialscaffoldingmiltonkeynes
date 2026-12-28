(() => {
  'use strict';

  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  if (menuButton && nav) {
    const closeMenu = () => {
      nav.dataset.open = 'false';
      menuButton.setAttribute('aria-expanded', 'false');
    };
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      nav.dataset.open = String(open);
      menuButton.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menuButton.focus();
      }
    });
    const wideScreen = window.matchMedia('(min-width: 761px)');
    const updateMenu = () => { if (wideScreen.matches) closeMenu(); };
    wideScreen.addEventListener('change', updateMenu);
    nav.dataset.enhanced = 'true';
    nav.dataset.open = 'false';
    menuButton.hidden = false;
  }

  const app = document.querySelector('#brief-app');
  const form = document.querySelector('#brief-form');
  if (!app || !form) return;

  const fields = document.querySelector('#brief-fields');
  const result = document.querySelector('#brief-result');
  const summary = document.querySelector('#brief-summary');
  const questionsList = document.querySelector('#brief-questions');
  const feedback = document.querySelector('#brief-feedback');
  const resultTitle = document.querySelector('#result-title');
  const copyFallback = document.querySelector('#copy-fallback');
  const copyText = document.querySelector('#brief-copy-text');
  let outputText = '';

  const labels = {
    project: { roof:'Roof work', facade:'Cladding / façade work', maintenance:'Repairs / maintenance', refurbishment:'Refurbishment', 'new-build':'New construction', other:'Something else', unsure:'Not sure yet' },
    building: { office:'Office', retail:'Shop / retail', industrial:'Warehouse / industrial', education:'School / public building', mixed:'Mixed-use building', other:'Other', unsure:'Not sure yet' },
    start: { soon:'As soon as practical', month:'Within a month', quarter:'Within 1–3 months', later:'More than 3 months away', planning:'Early planning only', unsure:'Not sure yet' },
    duration: { short:'Up to 2 weeks', month:'2–4 weeks', quarter:'1–3 months', long:'More than 3 months', unsure:'Not sure yet' },
    occupied: { yes:'Yes', no:'No', partly:'Partly', unsure:'Not sure' },
    public: { yes:'Yes / possibly', no:'No, as far as I know', unsure:'Not sure' },
    constraints: { 'working-hours':'Restricted working hours', deliveries:'Deliveries / loading access', entrances:'Entrances that must stay available', phases:'Work in phases', protection:'Weather or debris protection', drawings:'Drawings or photographs to discuss later' }
  };

  const preferredProject = window.location.hash.slice(1);
  if (Object.hasOwn(labels.project, preferredProject)) {
    const option = Array.from(form.querySelectorAll('input[name="project"]')).find((input) => input.value === preferredProject);
    if (option) option.checked = true;
  }

  const addSummary = (label, value) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = label;
    detail.textContent = value;
    row.append(term, detail);
    summary.append(row);
  };

  const buildQuestions = (data) => {
    const questions = [];
    if (data.project === 'unsure' || data.building === 'unsure') questions.push('What information about the planned work and building do you need before discussing access?');
    if (!data.area) questions.push('Which site-location details should I provide directly to you before a visit?');
    questions.push('What site information, measurements or drawings will you need, and who will confirm the scaffold requirements and design arrangements?');
    if (data.start === 'unsure' || data.start === 'planning') questions.push('What needs to be confirmed before we can set a realistic installation date?');
    else questions.push('Can the proposed programme be assessed, and what needs confirming before installation dates are agreed?');
    if (data.duration === 'unsure') questions.push('How should the hire period be agreed, and what happens if the work takes longer?');
    else questions.push('What hire period is included in your quote, and how are extensions and dismantling dates handled?');
    if (data.occupied === 'yes' || data.occupied === 'partly') questions.push('How will the proposed arrangements take account of occupied premises, entrances and the people using the building?');
    else if (data.occupied === 'unsure') questions.push('Who should confirm whether the building will stay occupied during the work?');
    if (data.public === 'yes' || data.public === 'unsure') questions.push('Who will confirm the highway or land boundary, whether permissions are needed, and who handles applications and fees?');
    else questions.push('Who will verify site boundaries and any permission requirements before work starts?');
    if (data.constraints.includes('deliveries') || data.constraints.includes('entrances')) questions.push('How should we agree the access required for entrances, deliveries or loading during the works?');
    if (data.constraints.includes('working-hours')) questions.push('Can the installation, any alterations and dismantling be planned around the permitted working hours, and does this affect the quote?');
    if (data.constraints.includes('phases')) questions.push('How will the sequence of work and any scaffold changes between phases be agreed and priced?');
    if (data.constraints.includes('protection')) questions.push('What information do you need to assess any weather or debris protection requirements and their design implications?');
    if (data.constraints.includes('drawings')) questions.push('Which drawings or photographs would be useful to share directly with you, and by what route?');
    if (data.project === 'roof' || data.project === 'facade') questions.push('What do you need to know about the elevations, work activities and materials before proposing access arrangements?');
    if (data.building === 'education') questions.push('Who should coordinate site access, occupancy and the building’s own working restrictions?');
    questions.push('What does the quote include for erection, dismantling, design, inspections, permissions, changes and VAT, and who is responsible for each?');
    questions.push('What handover information and inspection arrangements will be agreed before the scaffold is used?');
    return questions;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const data = {
      project: String(formData.get('project') || 'unsure'),
      building: String(formData.get('building') || 'unsure'),
      area: String(formData.get('area') || '').trim().slice(0, 80),
      start: String(formData.get('start') || 'unsure'),
      duration: String(formData.get('duration') || 'unsure'),
      occupied: String(formData.get('occupied') || 'unsure'),
      public: String(formData.get('public') || 'unsure'),
      constraints: formData.getAll('constraints').filter((value) => Object.hasOwn(labels.constraints, value)),
      notes: String(formData.get('notes') || '').trim().slice(0, 1500)
    };
    const rows = [
      ['Work planned', labels.project[data.project] || 'Not sure yet'],
      ['Building', labels.building[data.building] || 'Not sure yet'],
      ['General area', data.area || 'To confirm'],
      ['Possible start', labels.start[data.start] || 'Not sure yet'],
      ['Access needed for', labels.duration[data.duration] || 'Not sure yet'],
      ['Building occupied', labels.occupied[data.occupied] || 'Not sure'],
      ['Public route affected', labels.public[data.public] || 'Not sure'],
      ['Points to discuss', data.constraints.length ? data.constraints.map((value) => labels.constraints[value]).join('\n') : 'None selected — confirm with the contractor'],
      ['Other context', data.notes || 'None added']
    ];
    summary.replaceChildren();
    rows.forEach(([label, value]) => addSummary(label, value));
    const questions = buildQuestions(data);
    questionsList.replaceChildren();
    questions.forEach((question) => {
      const item = document.createElement('li');
      item.textContent = question;
      questionsList.append(item);
    });
    outputText = [
      'COMMERCIAL SCAFFOLDING MILTON KEYNES - PROJECT CHECKLIST',
      'Created by you in your browser. Nothing has been sent.',
      '',
      ...rows.map(([label, value]) => label + ': ' + value),
      '',
      'QUESTIONS TO TAKE TO A CONTRACTOR',
      ...questions.map((question, index) => (index + 1) + '. ' + question),
      '',
      'This is starting information, not a scaffold design, quotation, booking or safety assessment. A competent contractor needs to assess the site, confirm requirements and agree responsibilities.',
      '',
      'Commercial Scaffolding Milton Keynes is a planning resource. It does not currently arrange, supply or erect scaffolding.',
      'commercialscaffoldingmiltonkeynes.co.uk'
    ].join('\n');
    feedback.textContent = '';
    copyFallback.hidden = true;
    fields.hidden = true;
    result.hidden = false;
    document.querySelector('#progress-one').removeAttribute('aria-current');
    document.querySelector('#progress-two').setAttribute('aria-current', 'step');
    resultTitle.focus({ preventScroll:true });
    result.scrollIntoView({ behavior:'auto', block:'start' });
  });

  document.querySelector('#edit-brief').addEventListener('click', () => {
    result.hidden = true;
    fields.hidden = false;
    copyFallback.hidden = true;
    document.querySelector('#progress-two').removeAttribute('aria-current');
    document.querySelector('#progress-one').setAttribute('aria-current', 'step');
    const selected = form.querySelector('input[name="project"]:checked');
    if (selected) selected.focus({ preventScroll:true });
    app.scrollIntoView({ behavior:'auto', block:'start' });
  });

  document.querySelector('#print-brief').addEventListener('click', () => {
    feedback.textContent = 'Your browser’s print dialog lets you print or save a PDF. Nothing is sent to us.';
    window.print();
  });

  document.querySelector('#download-brief').addEventListener('click', () => {
    const file = new Blob([outputText], { type:'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'commercial-scaffolding-project-brief.txt';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    feedback.textContent = 'The text download has been requested. Check your browser’s downloads; nothing has been sent to a contractor.';
  });

  document.querySelector('#copy-brief').addEventListener('click', async () => {
    feedback.textContent = '';
    copyFallback.hidden = true;
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(outputText);
      feedback.textContent = 'Brief copied to your clipboard. You choose where to paste it.';
    } catch {
      copyText.value = outputText;
      copyFallback.hidden = false;
      copyText.focus();
      copyText.select();
      feedback.textContent = 'Automatic copying is unavailable. Copy the selected text below using your browser or keyboard.';
    }
  });

  // Show the form only after every interaction handler has been attached.
  app.hidden = false;
})();
