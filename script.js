document.getElementById('year').textContent = new Date().getFullYear();

// Theme switcher with persistence and accessible menu controls.
(function () {
  const THEME_KEY = 'kca-theme';
  const THEME_LABELS = { light: 'Light', dark: 'Dark', ocean: 'Ocean', emerald: 'Emerald', royal: 'Royal', crimson: 'Crimson' };
  const toggle = document.getElementById('theme-toggle');
  const menu = document.getElementById('theme-menu');
  const label = document.getElementById('theme-current-label');
  const options = document.querySelectorAll('[data-theme-value]');
  if (!toggle || !menu || !options.length) return;

  function applyTheme(theme, persist) {
    const next = Object.prototype.hasOwnProperty.call(THEME_LABELS, theme) ? theme : 'light';
    document.documentElement.setAttribute('data-theme', next);
    if (label) label.textContent = THEME_LABELS[next];
    options.forEach(btn => {
      btn.setAttribute('aria-checked', String(btn.getAttribute('data-theme-value') === next));
    });
    if (persist) {
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { }
    }
  }

  function setMenuOpen(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  let initial = document.documentElement.getAttribute('data-theme');
  if (!initial) {
    try { initial = localStorage.getItem(THEME_KEY); } catch (e) { }
  }
  applyTheme(initial || 'light', false);

  toggle.addEventListener('click', function (e) {
    e.stopPropagation();
    setMenuOpen(!menu.classList.contains('open'));
  });

  options.forEach(btn => {
    btn.addEventListener('click', function () {
      applyTheme(btn.getAttribute('data-theme-value'), true);
      setMenuOpen(false);
    });
  });

  document.addEventListener('click', function (e) {
    if (menu.classList.contains('open') && !e.target.closest('.theme-switcher')) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      setMenuOpen(false);
      toggle.focus();
    }
  });
})();

// Subtle scroll-reveal transitions; content remains visible if the browser lacks support.
(function () {
  const targets = document.querySelectorAll('section .section-head,section .about-grid,section .cards,section .facility-grid,section .study,section .gallery-grid,section .contact-grid');
  if (!('IntersectionObserver' in window)) { targets.forEach(el => el.classList.add('is-visible')); return; }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: .12 });
  targets.forEach(el => observer.observe(el));
})();

(function () {
  const form = document.getElementById('enquiry');
  const submitBtn = document.getElementById('submit-enquiry');
  const note = document.getElementById('formnote');
  const academyEmail = 'keycompactacademy@gmail.com';
  const web3FormsKey = '9162940b-381b-4284-94da-067490bca2be';
  const academyNumber = '919000818469';
  if (!form) return;

  function getFields() {
    const botEl = document.getElementById('botcheck');
    return {
      name: document.getElementById('name').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      course: document.getElementById('course').value,
      message: document.getElementById('message').value.trim(),
      botcheck: Boolean(botEl && botEl.checked)
    };
  }

  function setNote(text, state, linkHref, linkLabel) {
    if (!note) return;
    note.textContent = text;
    note.classList.remove('is-success', 'is-error');
    if (state === 'success') note.classList.add('is-success');
    if (state === 'error') note.classList.add('is-error');
    if (linkHref) {
      note.appendChild(document.createTextNode(' '));
      const a = document.createElement('a');
      a.href = linkHref;
      a.textContent = linkLabel || 'Open Email App';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.textDecoration = 'underline';
      a.style.fontWeight = '700';
      note.appendChild(a);
    }
  }

  function buildMailtoUrl(data) {
    const subject = `New Admission Enquiry: ${data.course} (${data.name})`;
    const body = [
      `Student / Parent Name: ${data.name}`,
      `Mobile Number: ${data.phone}`,
      `Interested Program: ${data.course}`,
      `Message: ${data.message || 'No additional message'}`
    ].join('\n');
    return `mailto:${academyEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function buildWhatsappUrl(data) {
    const msg = `Hello Key Compact Academy. My name is ${data.name}. Mobile: ${data.phone}. Interested in: ${data.course}. Message: ${data.message || 'No additional message'}`;
    return `https://wa.me/${academyNumber}?text=${encodeURIComponent(msg)}`;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const data = getFields();
    if (data.botcheck) return;

    const mailtoUrl = buildMailtoUrl(data);
    const whatsappUrl = buildWhatsappUrl(data);

    // Open WhatsApp synchronously within the submit gesture so popup blockers allow it.
    const waWin = window.open(whatsappUrl, '_blank', 'noopener');

    if (window.location.protocol === 'file:') {
      setNote('Opened WhatsApp and your email app for ' + academyEmail + '.', 'success', mailtoUrl, 'Open Email App');
      window.location.href = mailtoUrl;
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending Enquiry...';
    }
    setNote('Sending enquiry to ' + academyEmail + ' and WhatsApp...', '');

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject: `New Admission Enquiry: ${data.course} (${data.name})`,
          from_name: 'Key Compact Academy Website',
          'Student / Parent Name': data.name,
          'Mobile Number': data.phone,
          'Interested Program': data.course,
          'Message': data.message || 'No additional message',
          botcheck: false
        })
      });
      const result = await res.json().catch(() => ({}));
      if (res.ok && result.success) {
        if (waWin) {
          setNote('Enquiry sent to ' + academyEmail + ' and opened in WhatsApp!', 'success');
        } else {
          setNote('Enquiry sent to ' + academyEmail + '!', 'success', whatsappUrl, 'Open WhatsApp');
        }
        form.reset();
      } else {
        const errMsg = result.message || 'Unable to send email automatically.';
        setNote(errMsg, 'error', mailtoUrl, 'Open Email App');
      }
    } catch (err) {
      setNote('Could not reach mail service. Please try again or use', 'error', mailtoUrl, 'Open Email App');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Prepare Enquiry';
      }
    }
  });
})();
