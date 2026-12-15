/**
 * Notes on Flick Web, same as the phone app (Flick-App/src/services/notes.js): a short line inside
 * someone's chat in the list, gone after 24 hours. The server (backend notes.py) decides who sees
 * what; a change arrives as a `notes_changed` frame and we ask again.
 *
 *   const { mine, notes } = useNotes();
 */
import { useSyncExternalStore } from 'react';
import * as api from './api';
import { toMs } from './format';
import { socket } from './socket';
import { openChat, ensureChat, getState, setState } from './store';

export const MAX_NOTE_CHARS = 60; // same as the server's
const NONE = { mine: null, notes: [] };
const EXPIRY_CHECK_MS = 30000;
const CHANGES = new Set(['notes_changed', 'couple_updated', 'block_changed']);

let current = NONE;
let session = 0; // goes up on every start / stop: answers for an earlier sign-in are dropped
let inflight = null;
let again = false; // something changed while a request was on its way
let offSocket = null;
let timer = null;
const subs = new Set();

const set = (next) => {
  current = next;
  subs.forEach((fn) => fn());
};

export const useNotes = () =>
  useSyncExternalStore(
    (fn) => {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    () => current,
  );

const isLive = (note) => !!note && toMs(note.expires_at) > Date.now();
const live = ({ mine, notes }) => ({ mine: isLive(mine) ? mine : null, notes: notes.filter((n) => n?.user && isLive(n)) });

function refreshNotes() {
  if (inflight) {
    again = true;
    return;
  }
  const mySession = session;
  inflight = (async () => {
    do {
      again = false;
      const res = await api.getNotes();
      if (session !== mySession) break;
      if (res.ok && Array.isArray(res.data?.notes)) set(live({ mine: res.data.mine || null, notes: res.data.notes }));
    } while (again);
  })().finally(() => {
    inflight = null;
    // Signed in again while the last sign-in's request was finishing
    if (session !== mySession && offSocket) refreshNotes();
  });
}

const failed = (res) => (res.status === 404 ? 'Notes aren’t available right now. Try again later.' : res.error);

/** Sets my note for the next 24 hours. Returns an error to show, or null. */
export async function shareNote(text, audience) {
  const res = await api.putNote({ text, audience });
  if (!res.ok) return failed(res);
  set({ ...current, mine: res.data?.mine || null });
  return null;
}
export async function removeNote() {
  const res = await api.deleteNote();
  if (!res.ok) return failed(res);
  set({ ...current, mine: null });
  return null;
}

/** Opens the chat with whoever wrote this note, quoting it in the message bar (see ChatPane). */
export function replyToNote(note) {
  const chatId = ensureChat(note.user);
  openChat(chatId);
  if (getState().activeId === chatId) {
    setState({ noteReply: { id: `note_${note.id}`, senderName: '📝 Note', text: note.text } });
  }
}
/** A quote of a note: there is no message to jump to. */
export const isNoteQuote = (ref) => String(ref?.id || '').startsWith('note_');

/** This person's note, or undefined (a chat in the list, or the partner). */
export const noteFrom = (notes, { id, phone }) => notes.find((n) => n.user_id === id || (!!phone && n.user.phone_number === phone));

/** Called once the app has started (and its socket listeners are set up). */
export function startNotes() {
  stopNotes();
  offSocket = socket.on(({ type, data }) => {
    if (CHANGES.has(type) || (type === 'connection_status' && data?.connected)) refreshNotes();
  });
  // A note whose time runs out while the page is open goes away by itself
  timer = setInterval(() => {
    const next = live(current);
    if (next.notes.length !== current.notes.length || !next.mine !== !current.mine) set(next);
  }, EXPIRY_CHECK_MS);
  refreshNotes();
}
export function stopNotes() {
  session += 1;
  offSocket?.();
  offSocket = null;
  clearInterval(timer);
  set(NONE);
}
