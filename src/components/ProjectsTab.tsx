import { useState } from 'react';
import { projects } from '../projects';

const ProjectsTab = () => {
  const keys = Object.keys(projects);
  const [selected, setSelected] = useState<string>(keys[0] ?? '');
  const Selected = selected ? projects[selected] : null;

  return (
    <div className="pf-dir">
      <nav className="pf-index" aria-label="Projects">
        <h2 className="pf-label">Projects</h2>
        <ul>
          {keys.map((key, i) => (
            <li key={key}>
              <button aria-current={selected === key} onClick={() => setSelected(key)}>
                <span className="pf-index-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="pf-index-t">
                  <span className="pf-index-title">{projects[key].title}</span>
                  <span className="pf-index-desc">{projects[key].description}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <article className="pf-detail" key={selected}>
        {Selected ? <Selected /> : null}
      </article>
    </div>
  );
};

export default ProjectsTab;
