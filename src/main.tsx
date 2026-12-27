import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/jetbrains-mono';
import 'katex/dist/katex.min.css';
import './index.css';
import App from './App';
import OnlineDuel from './online/OnlineDuel';

// Invite links arrive as /duel/:matchId
const invite = window.location.pathname.match(/^\/duel\/([0-9a-f-]{36})\/?$/i);
if (invite) window.history.replaceState(null, '', `/#/online/${invite[1]}`);

// Return to the screen the player was on before Google sign-in
const after = localStorage.getItem('feynly:after-login');
if (after && window.location.search.includes('code=')) {
  window.history.replaceState(null, '', `/${window.location.search}${after}`);
  localStorage.removeItem('feynly:after-login');
}

function Root() {
  const [hash, setHash] = React.useState(window.location.hash);
  React.useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const online = hash.match(/^#\/online(?:\/([0-9a-f-]{36}|physics|chemistry|mathematics))?$/i);
  return online ? <OnlineDuel matchId={online[1]} /> : <App />;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);