import Kanta from './Kanta';
import DataEngine from './DataEngine';
import TradeCompliance from './TradeCompliance';
import HuggingFace from './HuggingFace';
import uCoreOS from './uCoreOS'
import Omnitool from './Omnitool';
import YOLO11Cam from './YOLO11Cam';
import CtcController from './CtcController';
import EnergyUsageProfiler from './EnergyUsageProfiler';
import AutomatedEcgProcessing from './EcgProcessing';
import WirelessLocalization from './WirelessLocalization';
import WorkshopDigitalTwin from './WorkshopDigitalTwin';
import MicroPrompts from './MicroPrompts';
import InternedStrings from './InternedStrings';
import JAMBAgent from './EDU.ai';
import GeoGenerator from './GeoGenerator';
import RFMTool from './RFMTool';
import SmartBPM from './SSPHY';
import HealthMetrics from './HealthMetrics';
import TalkingPapers from './TalkingPapers';
import dubStack from './dubstack';
import NGScout from './NGScout';
import type { ProjectComponent } from '../types/project';

/** Every project, in the order the sidebar lists them. */
const all: Record<string, ProjectComponent> = {
  'kanta': Kanta,
  'ucore-os': uCoreOS,
  'omnitool': Omnitool,
  'data-engine': DataEngine,
  'trade-compliance': TradeCompliance,
  'hugging-face': HuggingFace,

  'ng-scout': NGScout,
  'talking-papers': TalkingPapers,
  'geo-generator': GeoGenerator,
  'jamb-ai-agent': JAMBAgent,
  'yolo-v11-camera': YOLO11Cam,
  'ctc-controller': CtcController,
  'dub-stack': dubStack,

  'energy-usage-profiler': EnergyUsageProfiler,
  'workshop-digital-twin': WorkshopDigitalTwin,
  'rfm-analysis-tool': RFMTool,

  'automated-ecg-processing': AutomatedEcgProcessing,
  'health-metrics': HealthMetrics,
  'wireless-localization': WirelessLocalization,

  'smart-bp-component': SmartBPM,

  'micro-prompts': MicroPrompts,
  'interned-strings': InternedStrings,
};

/** Projects taken off the site. Their pages stay here; remove a key to show it again. */
const retired = new Set([
  'geo-generator',
  'health-metrics',
  'energy-usage-profiler', // Anomaly Detection 1
  'workshop-digital-twin', // Anomaly Detection 2
  'rfm-analysis-tool', // Anomaly Detection 3
  'jamb-ai-agent', // EDU.ai
  'yolo-v11-camera',
  'smart-bp-component', // SSPHY
  'automated-ecg-processing', // ECGML
  'ctc-controller',
  'interned-strings',
  'wireless-localization',
]);

export const projects = Object.fromEntries(Object.entries(all).filter(([key]) => !retired.has(key)));
