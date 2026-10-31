import { useLocalSearchParams } from 'expo-router';

import { TaskEditorScreen } from '@/features/task-editor/TaskEditorScreen';

export default function TaskEditorRoute() {
  const { id, day } = useLocalSearchParams<{ id: string; day?: string }>();
  return <TaskEditorScreen taskId={id} initialDay={day} />;
}
