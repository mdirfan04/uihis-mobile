import { Text } from "react-native";
import ScreenLayout from "../../components/ScreenLayout";
import FarmerServices from "../../components/FarmerServices";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Home() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScreenLayout>
        <FarmerServices />
      </ScreenLayout>
    </SafeAreaView>
  );
}
