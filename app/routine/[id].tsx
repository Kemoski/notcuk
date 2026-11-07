import { useLocalSearchParams } from 'expo-router';

import { RoutineEditorScreen } from '@/features/recurring/RoutineEditorScreen';

export default function RoutineEditorRoute() {
  // notcuk://routine/... bağlantısıyla dışarıdan açılabilir; parametre doğrulanır.
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const routineId = typeof id === 'string' && id.length > 0 && id.length <= 64 ? id : 'invalid';
  return <RoutineEditorScreen routineId={routineId} />;
}
