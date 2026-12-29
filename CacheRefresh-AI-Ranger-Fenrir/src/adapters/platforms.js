// Assistant platforms the bot tab can open on. This folder is the only place
// platform names, addresses, and page selectors belong.
//
//   homeUrl  where the bot tab opens. The bot tab is read only on this site.
//   input    the chat box, for drafts. The extension never presses send.
//   reply    optional: the bot's replies. When set, only blocks inside a reply
//            count, and the [[RANGER]] text markers are read too.
//   own      optional: the user's own messages, which are never read.
//
// Without `reply`, a block counts when the page shows it as a code block
// labeled "ranger" outside the chat box.

export const PLATFORMS = [
  // The chat box was checked against the live site. Replies were not: that
  // needs a signed-in conversation.
  { id: 'grok', name: 'Grok', homeUrl: 'https://grok.com/', input: 'div[contenteditable="true"][role="textbox"]', reply: '', own: '' },
  // Not checked against the live site yet.
  { id: 'meta', name: 'Meta AI', homeUrl: 'https://www.meta.ai/', input: 'div[contenteditable="true"][role="textbox"], textarea', reply: '', own: '' },
];

const isWebAddress = (url) => {
  try {
    return ['http:', 'https:'].includes(new URL(url).protocol);
  } catch {
    return false;
  }
};

// The platform the settings choose. "custom" is one the user describes.
export function platformOf({ platform, custom } = {}) {
  if (platform === 'custom' && isWebAddress(custom?.homeUrl)) {
    return { id: 'custom', name: 'your assistant', reply: '', own: '', input: 'textarea, [contenteditable="true"]', ...custom };
  }
  return PLATFORMS.find((p) => p.id === platform) ?? PLATFORMS[0];
}

// Whether a tab is on the platform's site.
export function onPlatform(platform, url) {
  try {
    return new URL(url).origin === new URL(platform.homeUrl).origin;
  } catch {
    return false;
  }
}
