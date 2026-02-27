import { Tabs } from "expo-router";
import { useTheme } from '@/components/serviceFolder/ThemeContext';
export default function TabsLayout() {
  const { mode, theme } = useTheme();
  return (
    <Tabs screenOptions={{
      headerShown: false, sceneStyle: {
        backgroundColor: theme.background,
      }
    }} />
  );
}