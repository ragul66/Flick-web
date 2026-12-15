/**
 * Lovers' features, same as the phone app (Apptesting/src/screens/chat/chatHelpers.js).
 * They are normal chat messages with a type in their metadata:
 *   thinking_of_you  "💭 Thinking of you": hearts float up on both screens
 *   chat_theme       a chat theme set "for both of us" on the phone ({ vibe_id, theme_key })
 */

export const THINKING_OF_YOU = 'thinking_of_you';
export const LOVE_SIGNAL = 'love_signal';
export const CHAT_THEME = 'chat_theme';
export const PHOTO_STYLE_POLAROID = 'polaroid';

// Same as the phone app (chatHelpers.js LOVE_SIGNALS). motion: up / down (falls) / hug (bursts out)
export const LOVE_SIGNALS = {
  thinking: { id: 'thinking', lead: '💭', named: (n) => `You’re always on my mind, ${n}`, emoji: '💭❤️', title: 'You’re always on my mind', text: '💭 You’re always on my mind', menu: 'Thinking of you', back: 'Thinking of you too ❤️', from: (n) => `${n} is thinking of you`, particles: ['❤️', '❤️', '❤️', '❤️', '❤️', '❤️', '❤️'], motion: 'up' },
  hug: { id: 'hug', lead: '🤗', named: (n) => `Wish I could hold you right now, ${n}`, emoji: '🤗', title: 'Wish I could hold you right now', text: '🤗 Wish I could hold you right now', menu: 'A warm hug', back: 'Hug you back 🤗', from: (n) => `${n} is holding you close`, particles: ['❤️', '🤗', '❤️', '❤️', '❤️'], motion: 'hug' },
  kiss: { id: 'kiss', lead: '😘', named: (n) => `A little kiss for you, ${n}`, emoji: '😘', title: 'A little kiss for you', text: '😘 A little kiss for you', menu: 'A little kiss', back: 'Kiss you back 😘', from: (n) => `A little kiss from ${n}`, particles: ['💋', '😘', '❤️', '💋', '❤️'], motion: 'up' },
  morning: { id: 'morning', lead: '☀️', named: (n) => `Good morning ${n}, have a lovely day`, emoji: '☀️', title: 'Good morning, my love', text: '☀️ Good morning, my love', menu: 'Good morning', back: 'Good morning ☀️', from: (n) => `Good morning from ${n}`, particles: ['🌼', '🌸', '✨', '❤️', '☀️', '🌷'], motion: 'up' },
  night: { id: 'night', lead: '🌙', named: (n) => `Sleep well ${n}, sweet dreams`, emoji: '🌙', title: 'Sleep well, my love', text: '🌙 Sleep well, my love', menu: 'Good night', back: 'Good night 🌙', from: (n) => `Good night from ${n}`, particles: ['⭐', '✨', '🌟', '💫', '⭐', '🌙'], motion: 'down' },
  // backId: the "back" button answers with another signal (angry → sorry); shake: the card shakes
  angry: { id: 'angry', lead: '😤', named: (n) => `I’m a little upset with you, ${n}`, emoji: '😤', title: 'I’m a little upset with you', text: '😤 I’m a little upset with you', menu: 'I’m upset', back: 'Say sorry 🥺', backId: 'sorry', from: (n) => `${n} is a little upset with you`, particles: ['😤', '💢', '😠', '💢', '😤', '🔥'], motion: 'up', shake: true },
  sorry: { id: 'sorry', lead: '🥺', named: (n) => `I’m sorry ${n}, forgive me?`, emoji: '🥺', title: 'I’m sorry, my love', text: '🥺 I’m sorry, my love', menu: 'I’m sorry', back: 'All forgiven 🤗', backId: 'hug', from: (n) => `${n} is sorry`, particles: ['🥺', '❤️', '🌸', '❤️', '🙏'], motion: 'up' },
};
export const LOVE_SIGNAL_ORDER = ['thinking', 'hug', 'kiss', 'morning', 'night', 'angry', 'sorry'];
export const THINKING_OF_YOU_TEXT = LOVE_SIGNALS.thinking.text;

export const loveSignalOf = (meta) => {
  if (!meta) return null;
  if (meta.type === THINKING_OF_YOU) return LOVE_SIGNALS.thinking;
  if (meta.type === LOVE_SIGNAL) return LOVE_SIGNALS[meta.signal] || null;
  return null;
};
const cleanName = (name) => String(name || '').replace(/\s+/g, ' ').trim().slice(0, 40) || null;
/** Metadata for a love signal; `name` is what I call them ("Good morning, Kutty"). */
export const loveSignalMetadata = (id, name = null) => {
  const meta = id === 'thinking' ? { type: THINKING_OF_YOU } : { type: LOVE_SIGNAL, signal: id };
  const clean = cleanName(name);
  return clean ? { ...meta, to_name: clean } : meta;
};
/** The message text of a love signal: with their name when I have one. */
export const loveSignalText = (id, name = null) => {
  const signal = LOVE_SIGNALS[id];
  const clean = cleanName(name);
  return signal ? (clean ? `${signal.lead} ${signal.named(clean)}` : signal.text) : '';
};
/** The card title of a love signal message: "Good morning, Kutty", or the plain one. */
export const loveSignalTitle = (signal, meta) => {
  const clean = cleanName(meta?.to_name);
  return signal && clean ? signal.named(clean) : signal?.title || '';
};

// Reactions that make hearts float for the person whose message got them. Always the same red
// heart, whichever love emoji it was: one kind of heart looks cleaner than a mix.
export const LOVE_REACTIONS = ['❤️', '😘', '🥰', '😍', '💕', '💖', '💗', '💞', '🩷', '❤️‍🔥', '💋', '😻'];
export const isLoveReaction = (emoji) => LOVE_REACTIONS.includes(emoji);
export const reactionParticles = () => ['❤️'];

// The phone app's chat themes (vibes). Colours are in index.css (.chat-pane[data-vibe=…]).
export const VIBES = {
  default: { label: 'Classic' },
  love: { label: 'In love', couple: true },
  blush: { label: 'Blush', couple: true },
  midnight: { label: 'Midnight love', couple: true },
  coffee: { label: 'Coffee chat' },
  dev: { label: 'Dev sprint' },
  night: { label: 'Late night' },
  party: { label: 'Celebration' },
};

export function chatThemeNotice(msg) {
  const vibe = VIBES[msg?.metadata?.vibe_id];
  const name = vibe ? `${vibe.label}${vibe.couple ? ' 💕' : ''}` : 'a new theme';
  return msg?.mine ? `You changed the chat theme to ${name}` : `Chat theme changed to ${name}`;
}

/** The newest chat-theme message in a chat's list, or null. */
export function latestTheme(list) {
  let best = null;
  for (const m of list || []) {
    if (m?.metadata?.type !== CHAT_THEME || !VIBES[m.metadata.vibe_id]) continue;
    if (!best || (m.ts || 0) >= (best.ts || 0)) best = m;
  }
  return best;
}

const THEME_KEY = 'flick_chat_theme:';

/** The theme of a chat: from its newest theme message, else the last one seen (kept in the browser). */
export function chatTheme(chatId, list) {
  const latest = latestTheme(list);
  try {
    if (latest) {
      localStorage.setItem(THEME_KEY + chatId, latest.metadata.vibe_id);
      return latest.metadata.vibe_id;
    }
    const saved = localStorage.getItem(THEME_KEY + chatId);
    return saved && VIBES[saved] ? saved : 'default';
  } catch {
    return latest ? latest.metadata.vibe_id : 'default';
  }
}

/* ---------------- "Thinking of you" hearts ---------------- */

const listeners = new Set();
const BURST_GAP_MS = 2500; // several at once give one burst
let lastBurstAt = 0;

export function onLoveBurst(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * kind: 'sent' (mine), 'received' (their signal: card too), 'reaction' (their love reaction to my
 * message). signal: a LOVE_SIGNALS id; particles: emojis to float instead of the signal's own.
 */
export function loveBurst(kind = 'sent', { name = null, signal = 'thinking', particles = null } = {}) {
  const now = Date.now();
  if (now - lastBurstAt < BURST_GAP_MS) return false;
  lastBurstAt = now;
  listeners.forEach((fn) => {
    try {
      fn({ kind, name, signal, particles, at: now });
    } catch (err) {
      console.error('[love]', err);
    }
  });
  // A soft heartbeat on phones / tablets that can vibrate (desktop browsers ignore it)
  if (kind === 'received' || kind === 'reaction') {
    try {
      navigator.vibrate?.([35, 110, 55]);
    } catch {
      /* not allowed here */
    }
  }
  return true;
}
