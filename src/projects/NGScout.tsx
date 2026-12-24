import ProjectPage from '../components/ProjectPage';
import type { ProjectComponent, ProjectData } from '../types/project';

const videos = `${import.meta.env.BASE_URL}assets/videos`;

const project: ProjectData = {
  title: 'NGScout',
  description:
    'AI Agent that uses a web crawler to scan Nigerian job boards, filters listings with AI, and delivers personalized job alerts to users based on their preferences. Available as a telegram bot and web app',
  technologies: ['Automation', 'Transformers', 'Web Crawling/Scraping', 'Bot Development', 'Telegram', 'Vector Search'],
  status: 'production',
  demoUrl: 'https://ngscout.tooling.com.ng',
  githubUrl: 'https://github.com/dmachinewhisperer/ngjobscout',
  video: { src: `${videos}/ngscout.mp4`, poster: `${videos}/ngscout.jpg` },
  features: [
    'Linear post stream, filtered using user supplied prompt',
    'Supports hybrid search and reranking using cross encoder.',
    'User can customize the type of job alerts delivered to them',
    'Supports search across the multiple job boards it crawls',
    'Can deliver notifications asynchronously via webhooks',
  ],
};

const NGScout: ProjectComponent = () => <ProjectPage project={project} />;
NGScout.title = 'NGScout';
NGScout.description = 'AI that works for you';

export default NGScout;
