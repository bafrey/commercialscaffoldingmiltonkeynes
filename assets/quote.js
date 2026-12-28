(() => {
  'use strict';
  const form = document.querySelector('#quote-form');
  if (!form) return;
  const project = document.querySelector('#quote-project');
  const contact = document.querySelector('#quote-contact-step');
  const postcode = document.querySelector('#quote-postcode');
  const noPostcode = document.querySelector('#quote-no-postcode');
  const error = document.querySelector('#quote-postcode-error');
  const errors = document.querySelector('#quote-errors');
  const next = document.querySelector('#quote-next');
  const back = document.querySelector('#quote-back');
  const choice = document.querySelector('#quote-project-type');
  const projectError = document.querySelector('#quote-project-error');
  const card = document.querySelector('#quote');
  const showCard = () => {
    const top = card.getBoundingClientRect().top;
    if (top < 18 || top > innerHeight - 200) card.scrollIntoView({behavior:'instant',block:'start'});
  };
  const preferred = location.hash.slice(1);
  if (Array.from(choice.options).some(option => option.value === preferred)) choice.value = preferred;

  document.querySelectorAll('[data-quote-project]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      choice.value = link.dataset.quoteProject;
      if (project.hidden) back.click();
      clearError();
      showCard();
      choice.focus({preventScroll:true});
    });
  });
  const clearError = () => {
    error.hidden = true;
    error.textContent = '';
    errors.hidden = true;
    errors.textContent = '';
    postcode.removeAttribute('aria-invalid');
    choice.removeAttribute('aria-invalid');
    projectError.hidden = true;
    projectError.textContent = '';
  };
  postcode.addEventListener('input', clearError);
  choice.addEventListener('change', clearError);
  const syncLocationMode = () => {
    document.querySelector('#quote-location-label').textContent = noPostcode.checked ? 'Site area or nearby road' : 'Site postcode';
    document.querySelector('#quote-postcode-hint').textContent = noPostcode.checked ? 'Give the nearest road and town, or describe the general site area.' : 'The location of the work. A full street address is not needed at this stage.';
    postcode.placeholder = noPostcode.checked ? 'For example, land near Watling Street, Bletchley' : 'e.g. MK9 1AA';
  };
  noPostcode.addEventListener('change', () => {
    clearError();
    syncLocationMode();
  });
  window.addEventListener('pageshow', () => requestAnimationFrame(syncLocationMode));
  syncLocationMode();
  next.addEventListener('click', () => {
    clearError();
    if (!choice.value) {
      projectError.textContent = 'Choose a type of work, or select Other / not sure.';
      projectError.hidden = false;
      choice.setAttribute('aria-invalid', 'true');
      choice.focus();
      return;
    }
    const compact = postcode.value.toUpperCase().replace(/\s/g, '');
    const validLocation = noPostcode.checked ? postcode.value.trim().length >= 3 : /^(GIR0AA|[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2})$/.test(compact);
    if (!validLocation) {
      const message = noPostcode.checked ? 'Add the site area or a nearby road and town.' : 'Enter a full UK site postcode, or choose the option for a site without one.';
      error.textContent = message;
      error.hidden = false;
      errors.textContent = 'Check the site location before continuing.';
      errors.hidden = false;
      postcode.setAttribute('aria-invalid', 'true');
      postcode.focus();
      return;
    }
    postcode.value = noPostcode.checked ? postcode.value.trim() : compact.slice(0, -3) + ' ' + compact.slice(-3);
    project.hidden = true;
    contact.hidden = false;
    document.querySelector('#quote-progress-project').removeAttribute('aria-current');
    document.querySelector('#quote-progress-contact').setAttribute('aria-current', 'step');
    document.querySelector('#quote-contact-title').focus({preventScroll:true});
    showCard();
  });
  form.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !project.hidden && event.target.matches('input:not([type=checkbox])')) {
      event.preventDefault();
      next.click();
    }
  });
  back.addEventListener('click', () => {
    contact.hidden = true;
    project.hidden = false;
    document.querySelector('#quote-progress-contact').removeAttribute('aria-current');
    document.querySelector('#quote-progress-project').setAttribute('aria-current', 'step');
    choice.focus({preventScroll:true});
    showCard();
  });
  // Keep all quote data in this page until a real receiver and delivery integration exist.
  form.addEventListener('submit', event => {
    event.preventDefault();
    errors.textContent = 'Quote requests are not open yet. Nothing has been sent.';
    errors.hidden = false;
    errors.focus();
  });
  contact.hidden = true;
  next.hidden = false;
  back.hidden = false;
  document.querySelector('.quote-progress').hidden = false;
})();
