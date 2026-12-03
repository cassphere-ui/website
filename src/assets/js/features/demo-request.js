/** Local-only brief generation. No endpoint, transmission, analytics or booking. */
export function initializeDemoRequest() {
  const dialog = document.getElementById('demoDialog');
  const form = document.getElementById('demoForm');
  if (!dialog || !form) return;
  let opener = null;
  const heading = dialog.querySelector('h2');
  if (heading) {
    heading.id = 'demoDialogTitle';
    dialog.setAttribute('aria-labelledby', heading.id);
  }

  for (const button of document.querySelectorAll('[data-demo]')) {
    button.addEventListener('click', () => {
      opener = button;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        // Leave an honest contact route in older browsers.
        location.href = 'mailto:cassphere.ltd@gmail.com';
      }
    });
  }
  dialog.querySelector('.close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    const target = opener && !opener.closest('[inert]') && opener.getClientRects().length
      ? opener
      : document.querySelector('.mobile-menu');
    target?.focus();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    // Treat text as plain text, not HTML, a URL, a file path or executable code.
    const organization = String(data.get('organisation') || '').trim().slice(0, 100);
    const choices = new Set([...form.querySelectorAll('select[name="interest"] option')]
      .map((option) => option.value));
    const candidate = String(data.get('interest') || '');
    const interest = choices.has(candidate) ? candidate : 'End-to-end platform walkthrough';
    const brief = [
      'CASSPHERE — DEMO REQUEST', '',
      `Organisation: ${organization}`, `Area of interest: ${interest}`, '',
      'Suggested discussion:',
      '- Your current security tools and data sources',
      '- Your investigation and response workflows',
      '- Where manual work takes the most time',
      '- Your review and approval requirements',
      '- Scope and success criteria for an evaluation', '',
      'Prepared locally in your browser. This request has not been sent,',
      'and no meeting has been booked.'
    ].join('\n');
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
    const download = document.createElement('a');
    download.href = url;
    download.download = 'cassphere-demo-request.txt';
    document.body.append(download);
    download.click();
    download.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
