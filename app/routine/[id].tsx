import { useLocalSearchParams } from 'expo-router';

import { RoutineEditorScreen } from '@/features/recurring/RoutineEditorScreen';

export default function RoutineEditorRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RoutineEditorScreen routineId={id} />;
}
