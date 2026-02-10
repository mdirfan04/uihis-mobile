import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  ScrollView,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Home() {
  const router = useRouter()
  const goToLogin = () => {
    router.push("/farmer/FarmerLogin");
  };

  const openPortal = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#9cc39c", }}>
      {/* <Header /> */}
      <ScrollView contentContainerStyle={styles.container}>
        {/* Login Card */}
        <Header />
        <View style={styles.loginCard}>
          <Image
            source={require("../assets/images/Farmer.jpg")}
            style={styles.image}
          />

          <Pressable style={styles.loginBtn} onPress={goToLogin}>
            <Text style={styles.loginText}>FARMER LOGIN</Text>
          </Pressable>
        </View>

        {/* Services */}
        <Text style={styles.sectionTitle}>Services to Farmer</Text>
        <View style={styles.services}>
        {[
          "Farmer Registration",
          "Application Acknowledgement",
          "Apply For Horticulture Schemes",
          "Upload Documents",
          "Report a Problem",
        ].map((item, index) => (
          <Pressable key={index} style={styles.serviceItem} onPress={goToLogin}>
            <Text style={styles.serviceText}>{item}</Text>
          </Pressable>
        ))}
        </View>
        <View style={{marginBottom: 30}}>
        {/* Portals */}
        <Text style={styles.sectionTitle}>Portals</Text>

        {[
          { name: "BBY", url: "http://bby.hortharyana.gov.in" },
          { name: "MBBY", url: "http://mbby.hortharyana.gov.in" },
          { name: "MFMB", url: "http://fasal.haryana.gov.in" },
          { name: "KAUSHAL", url: "http://kaushal.hortharyana.gov.in" },
        ].map((portal) => (
          <Pressable
            key={portal.name}
            style={styles.portalBtn}
            onPress={() => openPortal(portal.url)}
          >
            <Text style={styles.portalText}>{portal.name}</Text>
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
    backgroundColor: "#9cc39c",
    paddingBottom: 10,
  },

  services: {
    padding: 15,
    borderRadius: 30,
  },

  /* Login Card */
  loginCard: {
    margin: 16,
    backgroundColor: "#f1f8f4",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 24,
    elevation: 3, // Android shadow
  },

  image: {
    width: "auto",
    height: 280,
    resizeMode: "cover",
  },

  loginBtn: {
    backgroundColor: "#2e7d32",
    paddingVertical: 12,
    alignItems: "center",
  },

  loginText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },

  /* Section Headings */
  sectionTitle: {
    marginLeft: 16,
    fontSize: 18,
    fontWeight: "bold",
    color: "#1b5e20",
    marginBottom: 10,
    marginTop: 18,
  },

  /* Service List */
  serviceItem: {
    borderRadius: 10,
    margin: 5,
    backgroundColor: "#ffffff",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },

  serviceText: {
    fontSize: 15,
    color: "#2e7d32",
  },

  /* Portal Buttons */
  portalBtn: {
    marginHorizontal: 16,
    marginVertical: 6,
    backgroundColor: "#e8f5e9",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#c8e6c9",
  },

  portalText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1b5e20",
  },
});
