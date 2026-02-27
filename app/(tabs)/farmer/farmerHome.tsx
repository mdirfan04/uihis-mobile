import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { router } from "expo-router";
import { useEffect, useRef, useState, useMemo } from "react";
import {
  Animated, Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useFarmer from "../../../components/context/FarmerContext";
import { useTheme } from "@/components/serviceFolder/ThemeContext";
import React from "react";


function FarmerHome() {
  console.log("farmer home stp rndrd")
  const heightAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const [flag, setFlag] = useState(false);
  const [error, setError] = useState("");
  const { farmer, resetFarmer, updateFarmer } = useFarmer();
  const { theme } = useTheme();

  const onSchemeFilingPress = () => {
    router.push("/(tabs)/farmer/schemeFiling/SchemeFilingHome")
  };

  const loadedRef = useRef(false);
  useEffect(() => {
    if (!farmer?.mobile_no) return;
    if (loadedRef.current) return;
    loadedRef.current = true;

    let active = true;

    const fetchData = async () => {
      try {
        const res = await fetch(
          `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getbeneficiarydetailsmob?kon=08&mobileno=${farmer.mobile_no}&year=25`
        );

        if (!res.ok) {
          if (active) setError("Server responded with error");
          return;
        }

        const result = await res.json();

        if (!Array.isArray(result) || result.length === 0) {
          if (active) setError("No beneficiary data found");
          return;
        }

        if (!active) return;

        updateFarmer({
          applicant_name: result[0].applicant_name,
          swdh_name: result[0].swdh_name,
          appl_reg_no: result[0].appl_reg_no,
        });

      } catch (err) {
        if (active) setError("Network error");
      }
    };

    fetchData();

    return () => {
      active = false;
    };
  }, [farmer.mobile_no]);   // ✅ dependency added

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heightAnim, {
        toValue: flag ? 200 : 0,
        duration: 250,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false, // height needs false
      }),
      Animated.timing(opacityAnim, {
        toValue: flag ? 1 : 0,
        duration: 200,
        useNativeDriver: false,
      }),
    ]).start();
  }, [flag]);

  // console.log("outside: ",form.registrationId)

  const [currentDateTime] = useState(new Date());
  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const navigate = (path: string) => {
    router.push(path as any);
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: theme.background },
      ]}
    >

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { backgroundColor: theme.background },
        ]}
      >
        <Header />
        {/* Title Bar */}
        <View
          style={[
            styles.titleBar,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <Text style={[styles.titleText, { color: theme.primary }]}>
            Farmer Registration and Scheme Filling Module
          </Text>
        </View>

        {/* Top Info Card */}
        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >

          <Text style={[styles.infoText, { color: theme.text }]}>
            State: Haryana</Text>
          <Text style={[styles.infoText, { color: theme.text }]}>
            Welcome: {farmer.applicant_name ?? "Loading..."}
          </Text>
          <Text style={[styles.infoText, { color: theme.text }]}>
            Registration ID: {farmer?.appl_reg_no ?? "--"}
          </Text>
          <Text style={[styles.infoText, { color: theme.text }]}>

            Date: {formatDate(currentDateTime)} • {formatTime(currentDateTime)}
          </Text>

          <Pressable
            style={[
              styles.logoutBtn,
              {
                borderWidth: 1,
                borderColor: theme.warning,
                backgroundColor: "transparent",
              },
            ]}
            onPress={() => {
              resetFarmer();
              router.replace("/")
            }}
          >
            <Text style={[styles.logoutText, { color: theme.warning }]}>Log out</Text>
          </Pressable>
        </View>

        {/* Menu Actions */}
        <Text
          style={[
            styles.sectionTitle,
            { color: theme.primary },
          ]}
        >Farmer Services</Text>

        <Animated.View
          style={{
            overflow: "hidden",
            maxHeight: heightAnim,
            opacity: opacityAnim,
          }}
        >
          <TouchableOpacity onPress={() => navigate("/farmer/applReg/nonPrjctBsd")}>
            <View style={[
              styles.drpdwn,
              {
                backgroundColor: theme.inputBg,
                borderLeftColor: theme.primary,
                borderColor: theme.border,
              },
            ]}>
              <Text style={[styles.ddTxt, { color: theme.text }]}>Non Project based</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigate("/farmer/applReg/nonPrjctBsd")}>
            <View style={[
              styles.drpdwn,
              {
                backgroundColor: theme.inputBg,
                borderLeftColor: theme.primary,
                borderColor: theme.border,
              },
            ]}>
              <Text style={[styles.ddTxt, { color: theme.text }]}>Project based</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigate("/farmer/applReg/nonPrjctBsd")}>
            <View style={[
              styles.drpdwn,
              {
                backgroundColor: theme.inputBg,
                borderLeftColor: theme.primary,
                borderColor: theme.border,
              },
            ]}>
              <Text style={[styles.ddTxt, { color: theme.text }]}>Horticulture training schemes</Text>
            </View>
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.menuGrid}>

          <View>
            <Pressable
              style={[
                styles.menuCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
              onPress={() => {
                setFlag(prev => !prev);
              }}
            >

              <Text style={[styles.menuText, { color: theme.text }]}>
                Application Registration</Text>
            </Pressable>

            <Pressable
              style={[
                styles.menuCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
              onPress={() => {
                onSchemeFilingPress()
              }}
            >
              <Text style={[styles.menuText, { color: theme.text }]}>
                Scheme Filling / New Registration</Text>
            </Pressable>
            <Pressable
              style={[
                styles.menuCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
              onPress={() => {
                navigate("/farmer/services/ApplicationAcknowledgement")
              }}
            >
              <Text style={[styles.menuText, { color: theme.text }]}>
                Application Acknowledgement</Text>
            </Pressable>

            <Pressable
              style={[
                styles.menuCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
              onPress={() => {
                navigate('/farmer/services/UpdateMobileNumberScreen')
              }}
            >
              <Text style={[styles.menuText, { color: theme.text }]}>
                Request to Change Mobile Number</Text>
            </Pressable>
            <Pressable
              style={[
                styles.menuCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            // onPress={() => {
            //   navigate('/farmer/schemeFiling/SchemeFilingHome')
            // }}
            >
              <Text style={[styles.menuText, { color: theme.text }]}>
                Upload Documents</Text>
            </Pressable>
            <Pressable
              style={[
                styles.menuCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
              onPress={() => {
                navigate('/farmer/services/CoApplicantRegistration')
              }}
            >
              <Text style={[styles.menuText, { color: theme.text }]}>
                Co-Applicant / Multiple Owner Registration</Text>
            </Pressable>
            <Pressable
              style={[
                styles.menuCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
              onPress={() => {
                navigate('/farmer/services/ApplicationStatus')
              }}
            >
              <Text style={[styles.menuText, { color: theme.text }]}>
                Application Status</Text>
            </Pressable>
            <Pressable
              style={[
                styles.menuCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  marginBottom: 30
                },
              ]}
            // onPress={() => {
            //   navigate('/farmer/schemeFiling/SchemeFilingHome')
            // }}
            >
              <Text style={[styles.menuText, { color: theme.text }]}>
                PB – Scheme Filling / New Registration</Text>
            </Pressable>
          </View>
        </View>
        <Footer />
      </ScrollView>
    </SafeAreaView >
  );
}

export default React.memo(FarmerHome);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    paddingBottom: 20,
  },

  titleBar: {
    borderRadius: 15,
    padding: 16,
    marginHorizontal: 12,
    marginTop: 12,
    borderWidth: 1,
  },


  titleText: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },

  infoCard: {
    marginHorizontal: 12,
    marginTop: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    elevation: 2,
  },


  infoText: {
    fontSize: 14,
    marginBottom: 4,
  },

  logoutBtn: {
    marginTop: 10,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center",
  },

  logoutText: {
    fontWeight: "bold",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 12,
    marginTop: 10,
    marginBottom: 8,
  },

  drpdwn: {  // soft green-white
    borderLeftWidth: 4,// govt green accent
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 6,
    elevation: 2,                // Android shadow
  },

  ddTxt: {
    fontSize: 14,
    fontWeight: "500",
  },


  menuGrid: {
    paddingHorizontal: 12,
  },

  menuCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginVertical: 6,
    elevation: 2,
  },


  menuText: {
    fontSize: 15,
    color: "#1b5e20",
  },
});
