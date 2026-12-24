import { useEffect, useState } from 'react';
import Designer from './components/Designer';
import Viewer from './components/Viewer';
import { decodeTable } from './lib/tableCode';

const readHash = (): string => window.location.hash.slice(1);

/** Con un código tras el # (el del QR) muestra esa tabla; sin él, el generador. */
export default function App() {
  const [code, setCode] = useState(readHash);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const onHash = () => {
      setAdded(false);
      setCode(readHash());
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (!code) return <Designer openLast={added} />;
  return (
    <Viewer
      key={code}
      table={decodeTable(code)}
      onHome={(wasAdded) => {
        window.history.pushState(null, '', window.location.pathname);
        setAdded(wasAdded);
        setCode('');
      }}
    />
  );
}
