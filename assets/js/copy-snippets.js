for (const block of document.querySelectorAll('pre.project-code')) {
  const button = document.createElement('button');
  const feedback = document.createElement('span');
  const heading = block.closest('section')?.querySelector('h2')?.textContent;
  button.type = 'button';
  button.className = 'copy-snippet';
  button.textContent = 'Copy snippet';
  if (heading) button.setAttribute('aria-label', 'Copy snippet for ' + heading);
  feedback.className = 'copy-feedback';
  feedback.setAttribute('role', 'status');
  block.after(button, feedback);
  button.addEventListener('click', async () => {
    feedback.textContent = '';
    try {
      await navigator.clipboard.writeText(block.textContent);
      feedback.textContent = 'Copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(block);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      feedback.textContent = 'Use your device’s Copy command to copy the selected text.';
    }
  });
}
