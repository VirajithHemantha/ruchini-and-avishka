import React, { useEffect, useState } from 'react';
import { wedding } from './wedding';
import { PREFIXES, buildInviteLink, getDisplayName, getGreeting, type Prefix } from './guest';

type Invite = { link: string; displayName: string; message: string };

function buildInvite(prefix: Prefix, guestName: string): Invite {
  const link = buildInviteLink(window.location.origin, prefix, guestName);
  const message = `${getGreeting(prefix, guestName)} ❤️

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${wedding.groom.firstName} & ${wedding.bride.firstName}`;
  return { link, displayName: getDisplayName(prefix, guestName), message };
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard API is missing on plain http and in some in-app browsers.
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    if (!copied) throw new Error('Copy failed');
  }
}

const labelClass = 'block text-xs font-semibold text-stone-600 mb-2';
const fieldClass =
  'w-full p-3 border border-theme-200 rounded-lg bg-white text-base text-stone-800 focus:outline-none focus:ring-2 focus:ring-theme-400';
const copyClass =
  'p-3 rounded-lg font-semibold text-sm border border-theme-700 text-theme-800 bg-white hover:bg-theme-50 transition-colors disabled:border-stone-200 disabled:text-stone-400 disabled:bg-stone-50 disabled:cursor-not-allowed';

export default function Admin() {
  const [prefix, setPrefix] = useState<Prefix>('Mr.');
  const [guestName, setGuestName] = useState('');
  const [invite, setInvite] = useState<Invite | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ text: string } | null>(null);

  useEffect(() => {
    document.title = 'Invitation Link Generator';
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setError('Please enter a guest name.');
      return;
    }
    setInvite(buildInvite(prefix, guestName));
  };

  const handleCopy = async (text: string, success: string) => {
    try {
      await copyText(text);
      setToast({ text: success });
    } catch {
      setToast({ text: 'Could not copy. Please select the text and copy it.' });
    }
  };

  // Changing an input drops the old result, so a stale link can't be copied for a new guest.
  const resetResult = () => {
    setInvite(null);
    setError('');
  };

  return (
    <div className="h-[100dvh] bg-theme-50 flex flex-col p-4 md:p-8 font-montserrat overflow-y-auto w-full">
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-theme-100 w-full max-w-xl m-auto shrink-0">
        <h1 className="text-2xl font-cinzel text-theme-900 text-center font-bold">Invitation Link Generator</h1>
        <p className="text-center text-sm text-stone-500 mt-1 mb-8">
          {wedding.bride.firstName} & {wedding.groom.firstName}
        </p>

        <form onSubmit={handleGenerate} className="space-y-5" noValidate>
          <div>
            <label htmlFor="prefix" className={labelClass}>Select Prefix</label>
            <select
              id="prefix"
              value={prefix}
              onChange={(e) => { setPrefix(e.target.value as Prefix); resetResult(); }}
              className={fieldClass}
            >
              {PREFIXES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="guest" className={labelClass}>Guest Name</label>
            <input
              id="guest"
              type="text"
              value={guestName}
              onChange={(e) => { setGuestName(e.target.value); resetResult(); }}
              placeholder="e.g. Sanjaya"
              autoComplete="off"
              aria-invalid={!!error}
              aria-describedby={error ? 'guest-error' : undefined}
              className={fieldClass}
            />
            {error && <p id="guest-error" role="alert" className="text-sm text-red-700 mt-2">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-theme-800 text-white p-3.5 rounded-lg font-semibold hover:bg-theme-900 transition-colors"
          >
            Generate Link
          </button>
        </form>

        {invite && (
          <div className="mt-8 pt-6 border-t border-theme-100 space-y-5">
            <div>
              <p className={labelClass}>Generated Link</p>
              <a
                href={invite.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-3 bg-theme-50 rounded-lg break-all text-sm text-theme-800 underline underline-offset-2"
              >
                {invite.link}
              </a>
            </div>
            <div>
              <p className={labelClass}>On the Invitation</p>
              <p className="p-3 bg-theme-50 rounded-lg text-sm text-stone-700 break-words">
                We cordially invite {invite.displayName} to celebrate our special day with us.
              </p>
            </div>
            <div>
              <p className={labelClass}>Message Preview</p>
              <div className="p-4 bg-theme-50 rounded-lg text-sm leading-relaxed text-stone-700 whitespace-pre-wrap break-words">
                {invite.message}
              </div>
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-3 mt-5">
          <button
            type="button"
            disabled={!invite}
            onClick={() => invite && handleCopy(invite.link, 'Link copied!')}
            className={copyClass}
          >
            Copy Link Only
          </button>
          <button
            type="button"
            disabled={!invite}
            onClick={() => invite && handleCopy(invite.message, 'Message copied!')}
            className={copyClass}
          >
            Copy Full Message
          </button>
        </div>
      </div>

      <div role="status" aria-live="polite" className="fixed bottom-6 inset-x-4 flex justify-center pointer-events-none">
        {toast && (
          <span className="bg-theme-900 text-white text-sm font-semibold px-5 py-3 rounded-lg shadow-lg">{toast.text}</span>
        )}
      </div>
    </div>
  );
}
