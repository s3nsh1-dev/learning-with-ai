import { LessonViewer } from '../components/LessonViewer';
import { CURRICULUM_LESSON } from '../data/curriculum';

export function LessonPage() {
  return <LessonViewer config={CURRICULUM_LESSON} />;
}
