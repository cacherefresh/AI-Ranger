// Submit guard: decides what happens to an action before it runs.
//
//   allow    run it
//   review   wait for the user's Proceed
//   confirm  wait for the user's Confirm to submit
//   refuse   never run it, whatever the user clicks

// Fields whose content the extension never reads and never types into. It is
// tested against a field's type, autocomplete, name, id, and label.
export const SENSITIVE = /passw(or)?d|passcode|passphrase|pwd|otp|one[-_ ]?time|(verification|security|auth\w*|access|login)[-_ ]?code|2fa|mfa|cvv|cvc|cc-csc|secret|token|api[-_ ]?key/i;

// Labels of buttons and links that submit, buy, send, or sign in.
const SUBMIT_LABEL = /\b(submit|buy|purchase|order|send|sign ?(in|up)|log ?(in|on)|register|pay|check ?out|confirm|subscribe|donate|book|publish|post|delete|apply|enroll|authorize|transfer)\b/i;

// "PayPal" and "sign_in" read as "Pay Pal" and "sign in".
const words = (text) => String(text ?? '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ');

export const isSubmitLabel = (label) => SUBMIT_LABEL.test(words(label));

// Labels of buttons that often send or change something through a script,
// without a form. Links are left out: a link opens a page.
const SENDS_LABEL = /\b(save|update|upload|create|add|remove|search|finish|accept|approve)\b/i;

function checkNavigate(url, instruction) {
  let target;
  try {
    target = new URL(url);
  } catch {
    return { verdict: 'refuse', reason: 'That is not a web address.' };
  }
  if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password) {
    return { verdict: 'refuse', reason: 'Only plain http and https addresses can be opened.' };
  }
  const site = target.hostname.replace(/^www\./, '');
  if (String(instruction).toLowerCase().includes(site)) return { verdict: 'allow' };
  return { verdict: 'review', reason: `The instruction does not name ${site}.` };
}

// `element` is the element's entry from the page snapshot, or null for
// actions that have none.
export function checkAction(action, element, instruction) {
  switch (action.name) {
    case 'navigate':
      return checkNavigate(action.url, instruction);
    case 'type':
      if (element?.sensitive) {
        return { verdict: 'refuse', reason: 'The extension never fills in passwords or codes. The user does that.' };
      }
      if (element?.byUser) return { verdict: 'refuse', reason: 'The user filled in this field. Leave it as it is.' };
      return { verdict: 'allow' };
    case 'press_enter':
      return { verdict: 'confirm', reason: 'Pressing Enter can submit a form.' };
    case 'click':
      if (element?.submits) return { verdict: 'confirm', reason: 'This button submits a form.' };
      if (isSubmitLabel(element?.name)) return { verdict: 'confirm', reason: 'This looks like a submit, buy, send, or sign-in step.' };
      if (element?.role !== 'link' && SENDS_LABEL.test(words(element?.name))) return { verdict: 'confirm', reason: 'This button may send or change something.' };
      return { verdict: 'allow' };
    default:
      return { verdict: 'allow' };
  }
}
