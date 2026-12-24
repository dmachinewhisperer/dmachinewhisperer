import { ArrowUpRight } from 'lucide-react';

const links = [
  { name: 'GitHub', url: 'https://github.com/dmachinewhisperer', handle: 'dmachinewhisperer' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/asogwa-emmanuel-22547319b/', handle: 'asogwa-emmanuel' },
  { name: 'Hugging Face', url: 'https://huggingface.co/asogwa001', handle: 'asogwa001' },
  { name: 'Email', url: 'mailto:asogwaemmanuel36@gmail.com', handle: 'asogwaemmanuel36@gmail.com' },
];

const skills = [
  'Distributed systems',
  'AI / ML / LLMs',
  'Python',
  'C',
  'AWS',
  'Model runtimes',
  'LoRA / QLoRA / RAG',
  'Quantization',
  'Embedded systems',
  'Containerization',
  'Web scraping',
];

const facts = [
  { label: 'Projects', value: '10+' },
  { label: 'Years of experience', value: '5+' },
  { label: 'Academic publications', value: '2' },
];

const MeTab = ({ onOpenProjects }: { onOpenProjects: () => void }) => (
  <div className="pf-me">
    <section className="pf-hero">
      <p className="pf-eyebrow">Systems engineer · Lagos, Nigeria</p>
      <h1 className="pf-name">Asogwa Emmanuel</h1>
      <p className="pf-lede">Backends for Intelligent Applications</p>
      <button className="pf-cta" onClick={onOpenProjects}>
        Projects <ArrowUpRight size={16} aria-hidden />
      </button>
    </section>

    <section className="pf-block pf-about">
      <h2 className="pf-label">About</h2>
      <div className="pf-prose">
        <p>
          I'm a systems engineer and like putting AI into things; small things, big things, anything really. My
          specialty is in backends that power intelligence. Some of the areas I have worked in include business
          intelligence, edtech, distributed infrastructure, embedded systems, general and narrow agentic systems,
          and large-scale web scraping. I develop custom AI models and build end-to-end pipelines to integrate them
          into applications.
        </p>
        <p>
          Most of my free time goes into writing low-level code that does amazing things, and testing lightweight
          models on embedded systems. Right now, I'm building a Jupyter kernel for microcontrollers.
        </p>
      </div>
    </section>

    <section className="pf-block pf-facts">
      <h2 className="pf-label">At a glance</h2>
      <dl className="pf-dl">
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>

    <section className="pf-block pf-skills">
      <h2 className="pf-label">Skills</h2>
      <ul className="pf-list">
        {skills.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </section>

    <section className="pf-block pf-contact">
      <h2 className="pf-label">Contact</h2>
      <ul className="pf-links">
        {links.map((l) => (
          <li key={l.name}>
            <a href={l.url} target="_blank" rel="noopener noreferrer">
              <span className="pf-link-name">{l.name}</span>
              <span className="pf-link-handle">{l.handle}</span>
              <ArrowUpRight size={16} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </section>
  </div>
);

export default MeTab;
