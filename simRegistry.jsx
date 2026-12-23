import { SQLiSim, XSSSim, HashSim, PacketSim, CTFSim } from './Simulators';

export function getSim(name, props) {
  switch (name) {
    case 'sqli': return <SQLiSim {...props} />;
    case 'xss': return <XSSSim {...props} />;
    case 'hash': return <HashSim {...props} />;
    case 'packet': return <PacketSim {...props} />;
    case 'ctf': return <CTFSim {...props} />;
    default: return null;
  }
}
