export function contactDraft(recipient, {name, email, message}) {
  const sender = name.trim().replace(/[\r\n]+/g, ' ');
  const subject = 'Portfolio enquiry from ' + sender;
  const body = [message.trim(), '', sender, email.trim()].join('\n').replace(/\r?\n/g, '\r\n');
  return {
    text: 'To: ' + recipient + '\nSubject: ' + subject + '\n\n' + body,
    href: 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
  };
}
