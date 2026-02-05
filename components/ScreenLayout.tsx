import { View, StyleSheet } from "react-native";
import { useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import Menu from "./Menu";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ScreenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        <Header onMenuPress={() => setMenuOpen(!menuOpen)} />

        <Menu visible={menuOpen} onClose={() => setMenuOpen(false)} />

        <View style={styles.content}>{children}</View>

        <Footer />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },
});
