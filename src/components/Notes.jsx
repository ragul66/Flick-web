/**
 * Notes (lib/notes.js) where the people already are, same as the phone app:
 *
 *   <MyNote couple={couple} />                 under my name in the sidebar header: write, change, delete
 *   <NoteBubble note={note} name="Priya" />    someone's note, inside their own chat's row
 */
import { useCallback, useState } from 'react';
import { partnerName } from '../lib/couple';
import { MAX_NOTE_CHARS, removeNote, replyToNote, shareNote, useNotes } from '../lib/notes';
import { Modal } from './ui';

/** Someone's note. `love`: it's my person's. Clicking it replies to it. */
export function NoteBubble({ note, name, love }) {
  return (
    <button type="button" className={`note-bubble${love ? ' love' : ''}`} onClick={() => replyToNote(note)} aria-label={`${name}’s note: ${note.text}. Reply`}>
      {note.text}
      {note.audience === 'partner' && <small> only you ♥</small>}
    </button>
  );
}

export function MyNote({ couple }) {
  const { mine } = useNotes();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button type="button" className="my-note" onClick={() => setOpen(true)} aria-label={mine ? `Your note: ${mine.text}. Change it` : 'Share a note'}>
        {mine ? mine.text : '+ Share a note'}
      </button>
      {open && <NoteForm mine={mine} myPerson={couple?.status === 'paired' ? partnerName(couple) : null} onClose={close} />}
    </>
  );
}

function NoteForm({ mine, myPerson, onClose }) {
  // A note that was only for someone I'm no longer paired with isn't offered to everyone
  const reusable = mine && (mine.audience !== 'partner' || myPerson) ? mine : null;
  const [text, setText] = useState(reusable?.text || '');
  const [audience, setAudience] = useState(reusable?.audience || 'everyone');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const run = async (action) => {
    setBusy(true);
    const problem = await action();
    setBusy(false);
    setError(problem);
    if (!problem) onClose();
  };
  const submit = (e) => {
    e.preventDefault();
    if (text.trim() && !busy) run(() => shareNote(text.trim(), audience));
  };

  return (
    <Modal title="Your note" onClose={onClose}>
      <form onSubmit={submit}>
        <p className="us-hint">People see it in their chat with you for 24 hours.</p>
        <input
          className="text-input note-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What’s on your mind?"
          maxLength={MAX_NOTE_CHARS}
          aria-label="Your note"
        />
        <small className="note-counter">
          {text.length}/{MAX_NOTE_CHARS}
        </small>
        {myPerson && (
          <div className="note-audience" role="radiogroup" aria-label="Who can see it">
            {[
              ['everyone', 'Everyone I chat with'],
              ['partner', `Only ${myPerson} ♥`],
            ].map(([id, label]) => (
              <button key={id} type="button" role="radio" aria-checked={audience === id} className={`chip${audience === id ? ' on' : ''}`} onClick={() => setAudience(id)}>
                {label}
              </button>
            ))}
          </div>
        )}
        {error && <p className="us-error">{error}</p>}
        <div className="modal-actions">
          {mine && (
            <button type="button" className="us-link danger" disabled={busy} onClick={() => run(removeNote)}>
              Delete note
            </button>
          )}
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={busy || !text.trim()}>
            Share
          </button>
        </div>
      </form>
    </Modal>
  );
}
