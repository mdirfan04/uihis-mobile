import { Stack } from 'expo-router';
import { ApplicationFormProvider } from '@/components/context/ApplicationFormContext';

export default function SchemeFilingLayout() {
  return (
    <ApplicationFormProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </ApplicationFormProvider>
  );
}
