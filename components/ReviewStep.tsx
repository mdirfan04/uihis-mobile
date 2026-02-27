import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { useTheme } from '@/components/serviceFolder/ThemeContext';
import { ThemeType } from '@/theme/colors';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useSchemeForm from './context/SchemeFormContext';


export default function ReviewStep({ onBack, onStepEdit }: { onBack: () => void, onStepEdit: (step: number) => void }) {
  const { form, submitSchemeFiling, resetForm } = useSchemeForm();
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const themedStyles = styles(theme);

  const handleAddScheme = async () => {
    if (loading) return;
    if (
      !form.scheme ||
      !form.component ||
      !form.totalArea ||
      !form.appliedArea ||
      !form.address?.district ||
      !form.address?.village
    ) {
      Alert.alert("Incomplete", "Please complete all required details");
      return;
    }

    try {
      setLoading(true);
      const message = await submitSchemeFiling();

      // Handling the specific backend response regarding targets
      if (message && message.includes("Target is Exceeded")) {
        Alert.alert(
          "Target Exceeded",
          "The land area applied for exceeds the available target for this scheme. Please reduce the 'Land Area Applied' and try again."
        );
      } else {
        Alert.alert("Success", message || "Scheme Registered Successfully", [
          {
            text: "OK",
            onPress: () => {
              resetForm();
              router.replace("/(tabs)/farmer/farmerHome");
            }
          }
        ]);
      }
    } catch (err: any) {
      // Use the error message from validateBeforeSubmit or API failure
      Alert.alert("Error", err.message || "Failed to submit request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      {/* <Header /> */}
      {/* <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={80}
        contentContainerStyle={{
  padding: 16,
  flexGrow: 1,
  backgroundColor: theme.background,
}}
      > */}
      <ScrollView
        contentContainerStyle={{
          ...themedStyles.container,
          flexGrow: 1,
        }}
      >
        <Text style={themedStyles.title}>Review And Edit</Text>

        {/* -------- Component Details -------- */}
        <Card
          title="Component Details"
          onEdit={() => onStepEdit(0)}
          themedStyles={themedStyles}
        >
          <Row label="Application Number" value={form.registrationId} themedStyles={themedStyles} />
          <Row label="Department" value={form.department} themedStyles={themedStyles} />
          <Row label="Scheme" value={form.scheme} themedStyles={themedStyles} />
          <Row label="Component Type" value={form.componentType} themedStyles={themedStyles} />
          <Row label="Component" value={form.component} themedStyles={themedStyles} />
          <Row label="Sub Component" value={form.subComponent} themedStyles={themedStyles} />
          <Row label="Agency" value={form.agency_ppo} themedStyles={themedStyles} />
          <Row label="Crop Item" value={form.cropItem} themedStyles={themedStyles} />
        </Card>

        {/* -------- Land Area & Other Details -------- */}
        <Card
          title="Land Area and Other Details"
          onEdit={() => onStepEdit(1)}
          themedStyles={themedStyles}
        >
          <Row label="Unit Code" value={form.unit} themedStyles={themedStyles} />
          <Row label="Source of Irrigation" value={form.irrigationSource} themedStyles={themedStyles} />
          <Row label="Soil Type" value={form.soilType} themedStyles={themedStyles} />
          <Row label="Water Pump" value={form.waterPump} themedStyles={themedStyles} />
          <Row label="Land Type" value={form.landType} themedStyles={themedStyles} />
          <Row label="Survey No" value={form.surveyNo} themedStyles={themedStyles} />
          <Row label="Land Eligibility" value={form.eligibility} themedStyles={themedStyles} />
          <Row label="Land Area" value={form.totalArea} themedStyles={themedStyles} />
          <Row label="Land Area Applied" value={form.appliedArea} themedStyles={themedStyles} />
        </Card>

        {/* -------- Land Location -------- */}
        <Card
          title="Land Location"
          onEdit={() => onStepEdit(2)}
          themedStyles={themedStyles}
        >
          <Row label="State" value={form.address?.state || ""} themedStyles={themedStyles} />
          <Row label="District" value={form.address?.district || ""} themedStyles={themedStyles} />
          <Row label="Panchayat" value={form.address?.panchayat || ""} themedStyles={themedStyles} />
          <Row label="Village" value={form.address?.village || ""} themedStyles={themedStyles} />
          <Row label="Habitation" value={form.address?.habitation || ""} themedStyles={themedStyles} />
        </Card>

        {/* -------- Footer Buttons -------- */}
        <View style={themedStyles.btnRow}>
          <ActionButton
            title="Back"
            color="#9e9e9e"
            onPress={onBack}
            themedStyles={themedStyles}
          />

          <TouchableOpacity
            style={[themedStyles.actionBtn, { backgroundColor: theme.primary, opacity: loading ? 0.7 : 1 }]}
            onPress={handleAddScheme}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={themedStyles.btnText}>Add Scheme</Text>
            )}
          </TouchableOpacity>

          <ActionButton
            title="Exit"
            color={theme.warning || theme.accent}
            onPress={() => {
              resetForm();
              router.replace('/(tabs)/farmer/farmerHome')
            }}
            themedStyles={themedStyles}
          />
        </View>
        <Footer />
      </ScrollView>
      {/* </KeyboardAwareScrollView> */}
      
    </SafeAreaView>
  );
}

/* ---------------- Reusable Components ---------------- */

const Card = ({ title, children, onEdit, themedStyles }: any) => (
  <View style={themedStyles.card}>
    <View style={themedStyles.cardHeader}>
      <Text style={themedStyles.cardTitle}>{title}</Text>
      <TouchableOpacity style={themedStyles.editBtn} onPress={onEdit}>
        <Text style={themedStyles.editText}>Edit</Text>
      </TouchableOpacity>
    </View>
    <View style={themedStyles.grid}>{children}</View>
  </View>
);

const Row = ({ label, value, themedStyles }: any) => (
  <View style={themedStyles.row}>
    <Text style={themedStyles.label}>{label}:</Text>
    <Text style={themedStyles.value}>{value || '—'}</Text>
  </View>
);

const ActionButton = ({ title, color, onPress, themedStyles }: any) => (
  <TouchableOpacity
    style={[themedStyles.actionBtn, { backgroundColor: color }]}
    onPress={onPress}
  >
    <Text style={themedStyles.btnText}>{title}</Text>
  </TouchableOpacity>
);

/* ---------------- Styles ---------------- */

const styles = (theme: ThemeType) =>
  StyleSheet.create({
    container: {
      paddingBottom: 24,
      backgroundColor: theme.background,
    },

    title: {
      textAlign: "center",
      fontSize: 20,
      fontWeight: "700",
      marginBottom: 16,
      color: theme.text,
    },

    card: {
      backgroundColor: theme.surface,
      marginHorizontal: 16,
      marginVertical: 10,
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.border,
    },

    cardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },

    cardTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.primary,
    },

    editBtn: {
      backgroundColor: theme.accent,
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 8,
    },

    editText: {
      color: "#fff",
      fontWeight: "700",
    },

    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
    },

    row: {
      width: "50%",
      paddingVertical: 6,
    },

    label: {
      fontWeight: "600",
      color: theme.text,
    },

    value: {
      marginTop: 2,
      fontWeight: "500",
      color: theme.text,
    },

    btnRow: {
      flexDirection: "row",
      justifyContent: "space-around",
      marginHorizontal: 16,
      marginVertical: 20,
      gap: 12,
    },

    actionBtn: {
      padding: 16,
      borderRadius: 10,
      alignItems: "center",
      // flex: 1,
    },

    btnText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 15,
    },
  });
