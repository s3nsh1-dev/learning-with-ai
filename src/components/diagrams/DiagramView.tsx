import { BarComparison } from './BarComparison';
import {
  T12CacheSplitDiagram,
  T13AddHeaderDiagram,
  T1TopologyDiagram,
  T2SwitchboardDiagram,
  T4BootTimelineDiagram,
  T5CicdFlowDiagram,
  T6DnsCacheDiagram,
  T9BufferingDiagram,
} from './CurriculumDiagrams';
import {
  Q0UriDiagram,
  Q10TlsDiagram,
  Q1ConfdDiagram,
  Q2WorkersDiagram,
  Q3ImageSplitDiagram,
  Q4RegexDiagram,
  Q5SpaPrefixDiagram,
  Q6ProxyPassDiagram,
  Q7ForwardedDiagram,
  Q8ComposeParityDiagram,
  Q9ScalingDiagram,
} from './ScratchpadDiagrams';

export function DiagramView({ diagramId }: { diagramId: string }) {
  switch (diagramId) {
    case 't3-footprint':
    case 't8-waterfall':
    case 't11-gzip':
      return <BarComparison chartId={diagramId} />;
    case 't1-topology':
      return <T1TopologyDiagram />;
    case 't2-switchboard':
      return <T2SwitchboardDiagram />;
    case 't4-boot-timeline':
      return <T4BootTimelineDiagram />;
    case 't5-cicd-flow':
      return <T5CicdFlowDiagram />;
    case 't6-dns-cache':
      return <T6DnsCacheDiagram />;
    case 't9-buffering':
      return <T9BufferingDiagram />;
    case 't12-cache-split':
      return <T12CacheSplitDiagram />;
    case 't13-add-header':
      return <T13AddHeaderDiagram />;
    case 'q0-uri-443':
      return <Q0UriDiagram />;
    case 'q1-confd':
      return <Q1ConfdDiagram />;
    case 'q2-workers':
      return <Q2WorkersDiagram />;
    case 'q3-image-split':
      return <Q3ImageSplitDiagram />;
    case 'q4-regex':
      return <Q4RegexDiagram />;
    case 'q5-spa-prefix':
      return <Q5SpaPrefixDiagram />;
    case 'q6-proxypass':
      return <Q6ProxyPassDiagram />;
    case 'q7-forwarded':
      return <Q7ForwardedDiagram />;
    case 'q8-compose-parity':
      return <Q8ComposeParityDiagram />;
    case 'q9-scaling':
      return <Q9ScalingDiagram />;
    case 'q10-tls':
      return <Q10TlsDiagram />;
    default:
      return null;
  }
}
