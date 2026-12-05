import { LessonViewer } from '../components/LessonViewer';
import { DISPOSABLE_QA_LESSON } from '../data/scratchpad';

export function DisposablePage() {
  return <LessonViewer config={DISPOSABLE_QA_LESSON} />;
}
