import ProjectPage from "../components/ProjectPage";
import type { ProjectComponent, ProjectData } from "../types/project";

const hub = "https://huggingface.co";

const project: ProjectData = {
  title: "Hugging Face",
  description:
    "Awesome tiny LLMs fine-tuned for narrow tasks that run cheaply on CPUs, and some useful local datasets.",
  technologies: ["Python", "Transformers", "SmolLM2", "ONNX", "scikit-learn", "Hugging Face"],
  status: "hobby",
  demoUrl: `${hub}/asogwa001`,
  demoLabel: "View on Hugging Face",
  sections: [
    {
      title: "Models",
      items: [
        {
          name: "brand-extractor-smollm2-135m",
          url: `${hub}/asogwa001/brand-extractor-smollm2-135m`,
          description:
            "SmolLM2-135M fine-tuned on about 341,000 UK e-commerce product titles. It returns the brand, or NONE.",
        },
        {
          name: "Image Alt Generator",
          description: "SmolVLM-500M fine-tuned to write SEO-friendly alt text for images.",
        },
        {
          name: "sentiment-imdb-models",
          url: `${hub}/asogwa001/sentiment-imdb-models`,
          description:
            "IMDB sentiment classifiers. A BERT-base model exported to ONNX, with a TF-IDF and logistic regression baseline.",
        },
      ],
    },
    {
      title: "Datasets",
      items: [
        {
          name: "nairaland-politics-2026-12-22",
          url: `${hub}/datasets/asogwa001/nairaland-politics-2026-12-22`,
          description:
            "Nairaland's Politics board from 2005 to 2026. It holds 1.06 million threads and 26.5 million posts.",
        },
        {
          name: "nigerian-newspaper-archive",
          url: `${hub}/datasets/asogwa001/nigerian-newspaper-archive`,
          description: "9,980 scanned pages of historic Nigerian newspapers, with OCR layout data.",
        },
        {
          name: "nigerian-national-exams-pq",
          url: `${hub}/datasets/asogwa001/nigerian-national-exams-pq`,
          description: "Past questions from JAMB, WAEC and NECO exams, 1975 to 2025.",
        },
      ],
    },
  ],
};

const HuggingFace: ProjectComponent = () => <ProjectPage project={project} />;
HuggingFace.title = "Hugging Face";
HuggingFace.description = "Published models and datasets";

export default HuggingFace;
