import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { FarmerProvider } from "@/components/context/FarmerContext";
import { ApplicationFormProvider } from "@/components/context/ApplicationFormContext";
import { Stack } from "expo-router";
import { ThemeProvider } from '@/components/serviceFolder/ThemeContext';

export default function RootLayout() {
  
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <FarmerProvider>
              <Stack screenOptions={{
                headerShown: false,
              }} />
        </FarmerProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}