import { useEffect, useMemo, useState } from 'react';
import Designer from './components/Designer';
import Viewer, { type HomeTarget } from './components/Viewer';
import { decodeTable } from './lib/tableCode';

const readHash = (): string => window.location.hash.slice(1);

/** Con un código tras el # (el del QR) muestra esa tabla; sin él, el generador. */
export default function App() {
  const [code, setCode] = useState(readHash);
  const [home, setHome] = useState<HomeTarget>({});
  const scanned = useMemo(() => decodeTable(code), [code]);

  useEffect(() => {
    const onHash = () => {
      setHome({});
      setCode(readHash());
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (!code) return <Designer initialSelected={home.selected} incoming={home.game} />;
  return (
    <Viewer
      key={code}
      scanned={scanned}
      onHome={(target) => {
        window.history.pushState(null, '', window.location.pathname);
        setHome(target);
        setCode('');
      }}
    />
  );
}
