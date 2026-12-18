(() => {
  const projectPage = !!document.querySelector('.residence-story');
  const phone = '919072090720';
  const chat = document.createElement('a');
  chat.className = 'wa-chat';
  chat.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(
    projectPage ? 'Hello, I would like to know more about Highland Mayfields.' : 'Hello, I would like to know more about Highland projects.');
  chat.target = '_blank';
  chat.rel = 'noopener noreferrer';
  chat.setAttribute('aria-label','Chat with Highland on WhatsApp (opens a new tab)');
  chat.innerHTML = `<span>Chat on WhatsApp</span>
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="none">
      <path d="M4.5 27.8l1.65-6.2a12.2 12.2 0 1 1 4.55 4.38Z" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>
      <path fill="currentColor" d="M11.7 9.2c.53 0 .75.08.98.65l1.37 3.15c.24.5.08.88-.22 1.24l-1.02 1.22c-.25.3-.16.56.02.88 1.04 1.86 2.8 3.2 4.6 3.87.35.14.57.1.8-.18l1.49-1.8c.27-.34.6-.37 1-.2l3 1.42c.43.2.49.47.42.95-.18 1.55-1.24 2.82-3.12 3.1-2.66.38-6.68-1.8-9.04-4.29-2.09-2.2-3.43-4.8-3.04-7.03.22-1.27 1.27-2.98 2.76-2.98Z"/>
    </svg>`;
  const panel = document.createElement('dialog');
  panel.id = 'enquiry';
  panel.setAttribute('aria-labelledby','enquiry-title');
  panel.innerHTML = `
    <button type="button" class="enquiry-close" aria-label="Close enquiry">×</button>
    <div class="enquiry-banner">
      <img src="collage/Highland%20_logo%20(2).png" alt="Highland">
      <div><strong>Mayfields</strong><small>Sector 118 · Mohali</small></div>
    </div>
    <form method="dialog">
      <h2 class="wide" id="enquiry-title">Make an <em>enquiry</em></h2>
      <fieldset class="wide purpose">
        <legend>Enquiry type</legend>
        <label><input type="radio" name="purpose" value="Project details" checked><span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V5L13 2v19M13 8h7v13M2 21h20M8 8h1m-1 4h1m-1 4h1m7-4h1m-1 4h1"/></svg>Project details</span></label>
        <label><input type="radio" name="purpose" value="Site visit"><span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/></svg>Site visit</span></label>
      </fieldset>
      <label>Full name<input name="fullName" autocomplete="name" required maxlength="90" pattern=".*\\S.*" placeholder="Your full name"></label>
      <label>Mobile number<input name="phone" type="tel" autocomplete="tel" required maxlength="24" placeholder="+91 00000 00000"></label>
      <label class="wide">Property<select name="interest">
        <option>Highland Mayfields</option><option>Mayfields apartments</option>
        <option>Earth Villas</option><option>Sky Villas</option>
        <option>Other Highland projects</option>
      </select></label>
      <label class="wide">Email address <small>(optional)</small><input name="email" type="email" autocomplete="email" maxlength="140" placeholder="you@example.com"></label>
      <label class="wide">Message <small>(optional)</small><textarea rows="2" name="message" maxlength="500" placeholder="What would you like to know?"></textarea></label>
      <button class="wide compose" type="submit">Continue to email <span aria-hidden="true">↗</span></button>
      <p class="wide"><span>Review and send in your email app.</span><a href="tel:+919072090720">Call +91 90720 90720</a></p>
    </form>`;
  document.body.append(chat,panel);
  const form = panel.querySelector('form');
  const fields = form.elements;
  panel.querySelector('.enquiry-close').onclick = () => panel.close();
  panel.addEventListener('click',event=>{
    if(event.target!==panel)return;
    const r = panel.getBoundingClientRect();
    if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)panel.close();
  });
  document.querySelectorAll('[data-contact]').forEach(trigger=>{
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-controls',panel.id);
    trigger.addEventListener('click',()=>{
      const residence = trigger.closest('details')?.querySelector('summary').textContent.trim();
      fields.interest.value = residence || 'Highland Mayfields';
      fields.purpose.value = trigger.closest('.visit') ? 'Site visit' : 'Project details';
      updatePurpose();
      panel.showModal();
      panel.scrollTop = 0;
    });
  });
  function updatePurpose(){
    fields.message.placeholder = fields.purpose.value === 'Site visit' ? 'Which dates and times work for you?' : 'What would you like to know?';
  }
  form.querySelector('.purpose').onchange = updatePurpose;
  fields.phone.oninput = () => {
    const number = fields.phone.value.replace(/[\s()-]/g,'');
    fields.phone.setCustomValidity(/^\+?\d{10,15}$/.test(number) ? '' : 'Enter a valid mobile number with 10 to 15 digits.');
  };
  form.onsubmit = event=>{
    event.preventDefault();
    const request = fields.purpose.value === 'Site visit' ? 'I’d like to arrange a site visit.' : 'Please share the project details.';
    const body = ['Hello,','I’m interested in ' + fields.interest.value + '.',request,fields.message.value.trim(),'',
      fields.fullName.value.trim(),fields.phone.value.trim(),fields.email.value.trim()].join('\r\n');
    location.href = 'mailto:marketing@highlandlifespaces.com?subject=' + encodeURIComponent(fields.purpose.value + ' — ' + fields.interest.value) + '&body=' + encodeURIComponent(body);
  };
})();
