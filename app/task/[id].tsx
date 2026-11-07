import { useLocalSearchParams } from 'expo-router';

import { isDayKey } from '@/core/time/day';
import { TaskEditorScreen } from '@/features/task-editor/TaskEditorScreen';

export default function TaskEditorRoute() {
  // Bu ekran notcuk://task/... bağlantısıyla başka uygulamalardan da açılabilir:
  // parametreler güvenilmez girdi sayılır ve doğrulanır.
  const { id, day } = useLocalSearchParams<{ id?: string | string[]; day?: string | string[] }>();
  const taskId = typeof id === 'string' && id.length > 0 && id.length <= 64 ? id : 'invalid';
  const initialDay = isDayKey(day) ? day : undefined;
  return <TaskEditorScreen taskId={taskId} initialDay={initialDay} />;
}
