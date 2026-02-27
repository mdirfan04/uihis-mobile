import { Stack } from 'expo-router';
import { SchemeFormProvider } from '@/components/context/SchemeFormContext';

export default function SchemeFilingLayout() {
  return (
    <SchemeFormProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </SchemeFormProvider>
  );
}
