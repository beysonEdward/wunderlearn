(function () {
  const form = document.getElementById('admissionForm');
  if (!form) return;

  const progressBar = document.getElementById('admissionProgress');
  const badges = Array.from(document.querySelectorAll('#stepBadges .step-badge'));
  const panels = Array.from(document.querySelectorAll('.step-panel'));

  const backBtn = document.getElementById('backBtn');
  const nextBtn = document.getElementById('nextBtn');
  const stepHint = document.getElementById('stepHint');

  const summaryList = document.getElementById('summaryList');
  const confirmCheckbox = document.getElementById('confirmCheckbox');

  const successModal = document.getElementById('successModal');
  const successClose = document.getElementById('successClose');

  const summaryMap = {
    fullName: 'Full Name',
    dateOfBirth: 'Date of Birth',
    gender: 'Gender',
    nationality: 'Nationality',
    nationalId: 'National ID / Passport',
    phone: 'Phone',
    email: 'Email',
    physicalAddress: 'Physical Address',
    course: 'Course',
    learningMode: 'Learning Mode',
    studyTime: 'Study Time',
  };

  function getStepIndexFromPanels() {
    // Panels are in DOM order; step is 1..5
    const active = panels.find((p) => p.classList.contains('is-active'));
    if (!active) return 1;
    const n = Number(active.getAttribute('data-step') || '1');
    return Number.isFinite(n) ? n : 1;
  }

  function setActiveStep(step) {
    const clamped = Math.min(Math.max(step, 1), panels.length);

    panels.forEach((p) => {
      const isActive = Number(p.getAttribute('data-step')) === clamped;
      p.classList.toggle('is-active', isActive);
    });

    if (badges.length) {
      badges.forEach((b) => {
        const n = Number(b.getAttribute('data-step') || '0');
        b.classList.toggle('is-active', n === clamped);
        b.classList.toggle('is-done', n < clamped);
      });
    }

    if (progressBar) {
      const pct = ((clamped - 1) / (panels.length - 1 || 1)) * 100;
      progressBar.style.width = `${pct}%`;
      progressBar.parentElement.setAttribute('aria-valuenow', String(clamped));
    }

    if (backBtn) backBtn.disabled = clamped === 1;

    if (nextBtn) {
      const isLast = clamped === panels.length;
      nextBtn.style.display = isLast ? 'none' : 'inline-flex';
    }

    if (stepHint) {
      stepHint.textContent = `Step ${clamped} of ${panels.length}`;
    }

    // Animate step transition
    const activePanel = panels.find((p) => Number(p.getAttribute('data-step')) === clamped);
    if (activePanel) {
      activePanel.animate(
        [
          { opacity: 0, transform: 'translateY(10px) scale(0.99)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
      );
    }

    if (clamped === panels.length) updateSummary();
  }

  function getFieldValue(name) {
    const el = form.elements[name];
    if (!el) return '';
    if (el.type === 'checkbox') return el.checked ? 'Yes' : 'No';
    return el.value || '';
  }

  function updateSummary() {
    if (!summaryList) return;
    const labels = Array.from(summaryList.querySelectorAll('.summary-item'));

    labels.forEach((row) => {
      const k = row.querySelector('.k');
      const v = row.querySelector('.v');
      if (!k || !v) return;

      const labelText = (k.textContent || '').trim();
      const key = Object.keys(summaryMap).find((k2) => summaryMap[k2] === labelText);
      if (!key) return;

      let val = getFieldValue(key);
      if (val instanceof File) val = val.name;
      if (!val) val = '—';
      v.textContent = String(val);
    });
  }

  function wireFileNameUpdates() {
    const mappings = [
      ['passportPhoto', 'passportPhotoName'],
      ['nationalIdCopy', 'nationalIdCopyName'],
      ['academicCertificates', 'academicCertificatesName'],
      ['birthCertificate', 'birthCertificateName'],
    ];


    mappings.forEach(([inputId, nameId]) => {
      const input = document.getElementById(inputId);
      const nameEl = document.getElementById(nameId);
      if (!input || !nameEl) return;

      input.addEventListener('change', () => {
        const f = input.files && input.files[0];
        nameEl.textContent = f ? f.name : '—';

        // preview animations
        const animTarget = document.getElementById(
          inputId === 'passportPhoto'
            ? 'passportPhotoAnim'
            : inputId === 'nationalIdCopy'
              ? 'nationalIdCopyAnim'
              : inputId === 'academicCertificates'
                ? 'academicCertificatesAnim'
                : inputId === 'birthCertificate'
                  ? 'birthCertificateAnim'
                  : null
        );


        if (animTarget) {
          animTarget.classList.remove('show');
          // trigger reflow to restart
          void animTarget.offsetWidth;
          animTarget.classList.add('show');
        }

        if (inputId === 'passportPhoto') {
          const preview = document.getElementById('passportPhotoPreview');
          if (preview && f) {
            const reader = new FileReader();
            reader.onload = () => {
              preview.src = String(reader.result);
              preview.style.opacity = '1';
              preview.animate(
                [
                  { transform: 'scale(0.98)', opacity: 0 },
                  { transform: 'scale(1)', opacity: 1 },
                ],
                { duration: 280, easing: 'ease-out', fill: 'both' }
              );
            };
            reader.readAsDataURL(f);
          }
        }
      });
    });
  }

  function validateStep(step) {
    const panel = panels.find((p) => Number(p.getAttribute('data-step')) === step);
    if (!panel) return true;

    const requiredFields = Array.from(panel.querySelectorAll('[required]'));

    // Use built-in constraint validation
    for (const el of requiredFields) {
      if (!el.checkValidity()) {
        el.reportValidity();
        el.focus();
        return false;
      }
    }

    return true;
  }

  function next() {
    const current = getStepIndexFromPanels();
    if (!validateStep(current)) return;
    setActiveStep(current + 1);
  }

  function back() {
    const current = getStepIndexFromPanels();
    setActiveStep(current - 1);
  }

  if (nextBtn) nextBtn.addEventListener('click', next);
  if (backBtn) backBtn.addEventListener('click', back);

  // Copy buttons
  document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const selector = btn.getAttribute('data-copy');
      const target = selector ? document.querySelector(selector) : null;
      const text = target ? target.textContent.trim() : '';

      try {
        await navigator.clipboard.writeText(text);
        const old = btn.textContent;
        btn.textContent = 'Copied ✓';
        setTimeout(() => {
          btn.textContent = old;
        }, 1200);
      } catch {
        // fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        btn.textContent = 'Copied ✓';
        setTimeout(() => (btn.textContent = 'Copy'), 1200);
      }
    });
  });

  // Update summary when editing (step 5)
  ['input', 'change'].forEach((evt) => {
    form.addEventListener(evt, () => {
      const step = getStepIndexFromPanels();
      if (step === panels.length) updateSummary();
    });
  });

  // Submit handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!confirmCheckbox || !confirmCheckbox.checked) {
      confirmCheckbox?.focus();
      return;
    }

    // final summary refresh
    updateSummary();

    // show success modal
    if (successModal) {
      successModal.setAttribute('aria-hidden', 'false');
      successModal.classList.add('show');
      successModal.animate(
        [
          { opacity: 0, transform: 'translateY(10px) scale(0.99)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        { duration: 260, easing: 'ease-out', fill: 'both' }
      );
    }

    // prevent actual navigation
    // Optionally reset form after showing
  });

  if (successClose) {
    successClose.addEventListener('click', () => {
      if (successModal) {
        successModal.classList.remove('show');
        successModal.setAttribute('aria-hidden', 'true');
      }
      // optionally reset after closing
      // form.reset();
      setActiveStep(1);
    });
  }

  // Initial init
  wireFileNameUpdates();
  setActiveStep(1);
})();

