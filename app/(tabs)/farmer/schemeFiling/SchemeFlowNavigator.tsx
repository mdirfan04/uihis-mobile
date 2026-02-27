import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ComponentDetailsStep from '../../../../components/compDtls';
import { SchemeFormProvider } from '../../../../components/context/SchemeFormContext';
import LandAreaStep from '../../../../components/LandAreaStep';
import LandLocationStep from '../../../../components/LandLocationStep';
import ReviewStep from '../../../../components/ReviewStep';

const Stack = createNativeStackNavigator();

export default function SchemeFlowNavigator() {
  return (
    <SchemeFormProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ComponentDetailsStep" component={ComponentDetailsStep} />
        <Stack.Screen name="LandAreaStep" component={LandAreaStep} />
        <Stack.Screen name="LandLocationStep" component={LandLocationStep} />
        <Stack.Screen name="ReviewStep" component={ReviewStep} />
      </Stack.Navigator>
    </SchemeFormProvider>
  );
}
