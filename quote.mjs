const arrow = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

export const quoteForm = () => `<section class="quote-card quote-main" id="quote" aria-labelledby="quote-heading">
  <div class="quote-card-heading"><span class="form-icon" aria-hidden="true"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 4H5v17h14V4h-3M9 10h6M9 14h6M9 18h4"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg></span><div><h2 id="quote-heading">Get a quote</h2><p>Tell us about your scaffolding job.</p></div></div>
  <p class="quote-availability" id="quote-availability"><strong>Preview form.</strong> Enquiries are not being sent yet.</p>
  <ol class="progress quote-progress" aria-label="Quote request progress" hidden><li id="quote-progress-project" aria-current="step"><span>1</span>Project details</li><li id="quote-progress-contact"><span>2</span>Contact details</li></ol>
  <form id="quote-form" action="/api/enquiry" method="post" novalidate aria-describedby="quote-availability">
    <div id="quote-errors" class="quote-errors" role="alert" tabindex="-1" hidden></div>
    <fieldset id="quote-project" class="quote-step">
      <legend class="visually-hidden">Project details</legend>
      <div class="field"><label for="quote-project-type">Type of work</label><select id="quote-project-type" name="projectType" required aria-describedby="quote-project-error"><option value="">Select your project</option><option value="roof">Roofing or cladding</option><option value="facade">Cladding or façade work</option><option value="maintenance">Industrial or warehouse work</option><option value="refurbishment">Refurbishment</option><option value="new-build">New build</option><option value="other">Other / not sure</option></select><p id="quote-project-error" class="field-error" hidden></p></div>
      <div class="field"><label id="quote-location-label" for="quote-postcode">Site postcode</label><p id="quote-postcode-hint" class="visually-hidden">Enter the postcode where the scaffolding is needed.</p><input id="quote-postcode" name="location" type="text" inputmode="text" autocomplete="off" maxlength="100" required aria-describedby="quote-postcode-hint quote-postcode-error" placeholder="e.g. MK9 1AA"><p id="quote-postcode-error" class="field-error" hidden></p><label class="quote-location-option"><input id="quote-no-postcode" type="checkbox" name="noPostcode">The site doesn’t have a postcode</label></div>
      <div class="field"><label for="quote-timing">When do you need it? <span>(optional)</span></label><select id="quote-timing" name="timing"><option value="unsure">Select a timescale</option><option value="soon">As soon as possible</option><option value="month">Within a month</option><option value="quarter">Within 1–3 months</option><option value="later">More than 3 months away</option><option value="planning">Just planning at this stage</option></select></div>
      <details class="quote-extra"><summary>Add project details <span>(optional)</span></summary><div class="field"><label class="visually-hidden" for="quote-details">Project details</label><p class="field-hint" id="quote-details-hint">Describe the building and the work. Leave out personal or confidential information.</p><textarea id="quote-details" name="details" rows="3" maxlength="1200" aria-describedby="quote-details-hint" placeholder="e.g. Roof repairs to an occupied warehouse"></textarea></div></details>
      <button class="button" id="quote-next" type="button" hidden>Get a quote ${arrow}</button>
      <p class="form-next-note">Next: your contact details</p>
    </fieldset>
    <section id="quote-contact-step" aria-labelledby="quote-contact-title">
      <h3 id="quote-contact-title" tabindex="-1">Contact details</h3>
      <p class="quote-contact-note">Contact fields are disabled in this preview. Nothing is sent or saved.</p>
      <fieldset id="quote-contact" disabled><legend class="visually-hidden">Contact information</legend>
        <div class="field"><label for="quote-name">Your name</label><input id="quote-name" name="name" type="text" autocomplete="name" maxlength="100" required></div>
        <div class="field"><label for="quote-email">Email address</label><input id="quote-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" required></div>
        <div class="field"><label for="quote-phone">Phone number <span>(optional)</span></label><input id="quote-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="30"></div>
      </fieldset>
      <p class="quote-privacy">The enquiry recipient will be confirmed before the form opens. <a href="/privacy/">Privacy notice</a>.</p>
      <button class="button" id="quote-submit" type="submit" disabled>Send quote request ${arrow}</button>
      <button class="back-button" id="quote-back" type="button" hidden>← Back to project details</button>
    </section>
    <noscript><p class="form-next-note">This form preview needs JavaScript. Enquiries are currently closed.</p></noscript>
  </form>
</section>`;

export const quotePage = {
  id:'quote',route:'/get-a-quote/',label:'Get a quote',
  title:'Get a Quote | Commercial Scaffolding Milton Keynes',
  description:'Describe your commercial scaffolding project in Milton Keynes. Quote form preview for roof work, refurbishments and new builds.',noindex:true,
  body:`<div class="wrap breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>Get a quote</span></div>
  <div class="wrap quote-page-layout"><header class="quote-page-copy"><p class="section-label">Commercial scaffolding</p><h1>Get a scaffolding quote</h1><p>Enter the site location, type of work and your preferred start date.</p><img src="/assets/scaffold-720.avif" alt="Scaffolding around a building exterior" width="720" height="1080"><p class="photo-credit"><a href="/about/#photography">Stock photograph</a></p><h2>Details to include</h2><ul><li>The building’s height and the work planned</li><li>How long you expect to need the scaffolding</li><li>Any entrances, deliveries or public routes affected</li></ul></header>${quoteForm()}</div>`
};
