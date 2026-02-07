import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SchemeFormProvider } from "@/components/context/SchemeFormContext";
import { FarmerProvider } from "@/components/context/FarmerContext";
import { ApplicationFormProvider } from "@/components/context/ApplicationFormContext";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <FarmerProvider>
        <ApplicationFormProvider>
          <SchemeFormProvider>
            <Stack screenOptions={{ headerShown: false }} />
          </SchemeFormProvider>
        </ApplicationFormProvider>
      </FarmerProvider>
    </GestureHandlerRootView>
  );
}