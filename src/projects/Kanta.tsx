import ProjectPage from '../components/ProjectPage';
import type { ProjectComponent, ProjectData } from '../types/project';

const videos = `${import.meta.env.BASE_URL}assets/videos`;

const project: ProjectData = {
  title: 'Kanta',
  description:
    'Kanta is a multi-tenant B2B SaaS for inventory. A business manages its stock from one place, however many platforms it sells on. Each business gets its own managed ERP. Connectors to Nigerian sales channels keep every listing in step with it. Kanta is AI-first. Most work goes through the built-in agent, and the owner confirms each change before it is saved.',
  technologies: ['Python', 'Frappe', 'ERPNext', 'React', 'TypeScript', 'AI Agents', 'MariaDB', 'Redis', 'Docker'],
  status: 'production',
  demoUrl: 'https://kanta.tooling.com.ng',
  closedSource: true,
  video: { src: `${videos}/kanta.mp4`, poster: `${videos}/kanta.jpg` },
  features: [
    'Users run Kanta through its built-in agent. The agent creates and updates products and tracks sales and orders.',
    'Connectors for Chowdeck and Glovo, with more platforms planned. One change updates every channel a product is listed on.',
    'Kanta sets up and maintains an ERPNext site for every business, so owners never touch the ERP itself.',
    'Owners invite their staff and choose what each person can do.',
  ],
};

const Kanta: ProjectComponent = () => <ProjectPage project={project} />;
Kanta.title = 'Kanta';
Kanta.description = 'One inventory for every sales channel';

export default Kanta;
