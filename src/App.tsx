import { useEffect, useReducer, useState } from 'react';
import { CrmPage } from './pages/CrmPage';
import { ClientSitePage } from './pages/ClientSitePage';
import { reducer } from './lib/store';
import { loadState, parseStored, saveState, STORAGE_KEY } from './lib/storage';

const CLIENT_SITE_HASH = '#/strona-klienta';

function useHash(): string {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadState(new Date()));
  const hash = useHash();

  useEffect(() => saveState(state), [state]);

  // Reminders for contact dates are generated from the leads; a no-op when nothing is due.
  useEffect(() => dispatch({ type: 'sync_due', now: new Date() }), [state.leads]);

  // Pick up changes made in another tab (e.g. a lead sent from the client site form).
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const data = parseStored(e.newValue);
      if (data) dispatch({ type: 'replace_data', state: { ...data, currentUserId: '' } });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return hash === CLIENT_SITE_HASH ? (
    <ClientSitePage dispatch={dispatch} />
  ) : (
    <CrmPage state={state} dispatch={dispatch} />
  );
}
