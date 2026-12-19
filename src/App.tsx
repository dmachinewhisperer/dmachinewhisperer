import { useState } from 'react';
import MeTab from './components/MeTab';
import ProjectsTab from './components/ProjectsTab';

type Tab = 'me' | 'projects';

function App() {
  const [tab, setTab] = useState<Tab>('me');

  return (
    <div className="pf" data-theme="ledger">
      <header className="pf-top">
        <div className="pf-top-inner">
          <nav className="pf-nav" aria-label="Sections">
            <button className="pf-nav-btn" aria-current={tab === 'me'} onClick={() => setTab('me')}>
              About
            </button>
            <button className="pf-nav-btn" aria-current={tab === 'projects'} onClick={() => setTab('projects')}>
              Projects
            </button>
          </nav>
        </div>
      </header>

      <main className="pf-main">
        {tab === 'me' ? <MeTab onOpenProjects={() => setTab('projects')} /> : <ProjectsTab />}
      </main>
    </div>
  );
}

export default App;
