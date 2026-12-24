import ProjectPage from '../components/ProjectPage';
import type { ProjectComponent, ProjectData } from '../types/project';

const videos = `${import.meta.env.BASE_URL}assets/videos`;

const project: ProjectData = {
  title: 'Talking Papers',
  description:
    'Tool for parsing and understanding historical documents interactively. Documents are treated like a continuous token stream so you can find the most minute detail across a very large corpus. Users can prompt the system to explain, extract information or dynamically highlight interesting sections (bboxes).',
  technologies: ['DotsOCR', 'PaddlePaddle', 'FAISS', 'FTS5', 'Vector Search', 'Qwen'],
  status: 'hobby',
  demoUrl: 'https://papers.tooling.com.ng/',
  githubUrl: 'https://github.com/dmachinewhisperer/talkingpapers',
  video: { src: `${videos}/talkingpapers.mp4`, poster: `${videos}/talkingpapers.jpg` },
  features: [
    'Retrieves across 8,861 archived Nigerian newspaper pages, split into 210,000 sections.',
    'Supports semantic and keyword searching (FTS5)',
    'Semantic search uses text-embedding-v4 embeddings in a FAISS index',
    'Extraction pipeline is based on paddlestructv3 and dotsocr and running on 2 x T4 and A100 gpus respectively',
  ],
};

const TalkingPapers: ProjectComponent = () => <ProjectPage project={project} />;
TalkingPapers.title = 'Talking Papers';
TalkingPapers.description = 'Interactive Retrieval';

export default TalkingPapers;
