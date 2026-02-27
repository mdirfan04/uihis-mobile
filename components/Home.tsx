import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  ScrollView,
  Linking,
  Switch
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useTheme } from "./serviceFolder/ThemeContext";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import Menu from "@/components/Menu";


export default function Home() {
  const { mode, theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter()
  const goToLogin = () => {
    router.push("/farmer/FarmerLogin");
  };

  const openPortal = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, }}>

      <StatusBar style={mode === "dark" ? "light" : "dark"} />

      {/* <Header /> */}
      <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
        {/* Login Card */}
        
        <Header onMenuPress={() => setMenuOpen(!menuOpen)} />
        <Menu visible={menuOpen} onClose={() => setMenuOpen(false)} />
        <View
          style={[
            styles.loginCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <Image
            source={require("../assets/images/Farmer.jpg")}
            style={styles.image}
          />

          <Pressable style={[
            styles.loginBtn,
            { backgroundColor: theme.primary }
          ]} onPress={goToLogin}>
            <Text style={[styles.loginText, { color: theme.surface}]}>FARMER LOGIN</Text>
          </Pressable>
        </View>

        {/* Services */}
        <Text style={[
          styles.sectionTitle,
          { color: theme.primary }
        ]}>Services to Farmer</Text>
        <View style={styles.services}>
          {[
            "Farmer Registration",
            "Application Acknowledgement",
            "Apply For Horticulture Schemes",
            "Upload Documents",
            "Report a Problem",
          ].map((item, index) => (
            <Pressable key={index} style={[
              styles.serviceItem,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
              onPress={goToLogin}>
              <Text style={[styles.serviceText, { color: theme.text }]}>{item}</Text>
            </Pressable>
          ))} 
        </View>
        <View style={{ marginBottom: 30 }}>
          {/* Portals */}
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>Portals</Text>

          {[
            { name: "BBY", url: "http://bby.hortharyana.gov.in" },
            { name: "MBBY", url: "http://mbby.hortharyana.gov.in" },
            { name: "MFMB", url: "http://fasal.haryana.gov.in" },
            { name: "KAUSHAL", url: "http://kaushal.hortharyana.gov.in" },
          ].map((portal) => (
            <Pressable
              key={portal.name}
              style={[
                styles.portalBtn,
                {
                  backgroundColor: theme.inputBg,
                  borderColor: theme.border,
                },
              ]}

              onPress={() => openPortal(portal.url)}
            >
              <Text style={[styles.portalText, { color: theme.primary }]}>{portal.name}</Text>
            </Pressable>
          ))}
        </View>
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  /* Screen Container */
  container: {
    paddingBottom: 10,
  },

  services: {
    padding: 15,
    borderRadius: 30,
  },

  /* Login Card */
  loginCard: {
    margin: 16,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 24,
    elevation: 3,
    borderWidth: 1,
  },

  image: {
    width: "auto",
    height: 260,
  },

  loginBtn: {
    paddingVertical: 12,
    alignItems: "center",
  },

  loginText: {
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },

  /* Section Headings */
  sectionTitle: {
    marginLeft: 16,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    marginTop: 18,
  },

  /* Service List */
  serviceItem: {
    borderRadius: 12,
    margin: 6,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderWidth: 1,
  },

  serviceText: {
    fontSize: 15,
  },

  /* Portal Buttons */
  portalBtn: {
    marginHorizontal: 16,
    marginVertical: 6,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
  },


  portalText: {
    fontSize: 15,
    fontWeight: "600",
  },
});
