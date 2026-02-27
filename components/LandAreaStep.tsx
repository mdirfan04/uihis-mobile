import Footer from '@/components/Footer';
import Header from '@/components/Header';
import PickerBox from '@/components/PickerBox';
import { api } from "@/components/serviceFolder/api";
import { useTheme } from '@/components/serviceFolder/ThemeContext';
import { ThemeType } from '@/theme/colors';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useSchemeForm from './context/SchemeFormContext';


export default function LandAreaStep({ onNext, onBack }: { onNext: () => void, onBack: () => void }) {
  console.log("land area stp rndrd");

  const { form, updateForm } = useSchemeForm();
  const { theme } = useTheme();
  const themedStyles = styles(theme);

  const [draft, setDraft] = useState(() => ({
    unit: form.unit || '',
    totalArea: form.totalArea || '',
    surveyNo: form.surveyNo || '',
    eligibility: form.eligibility || '',
    appliedArea: form.appliedArea || '',
    irrigationSource: form.irrigationSource || '',
    soilType: form.soilType || '',
    landType: form.landType || '',
    waterPump: form.waterPump || '',
    vermiCompost: form.vermiCompost || '0',
    dripIrrigation: form.dripIrrigation || '0',
    mipApplied: form.mipApplied || '0',
  }));

  const [sources, setSources] = useState<[string, string][]>([]);
  const [soilTypes, setSoilTypes] = useState<[string, string][]>([]);
  const [landTypes, setLandTypes] = useState<[string, string][]>([]);
  const [waterPumps, setWaterPumps] = useState<[string, string][]>([]);

  const update = useCallback((key: string, value: string) => {
    setDraft((prev: any) => ({ ...prev, [key]: value }));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const fetchAllData = async () => {
      try {
        // Fetch Irrigation Sources
        const resIrr = await api.get(`/getSourceIrrigations?kon=08`, { signal });
        if (resIrr.data) setSources(resIrr.data.map((b: any) => [b.source_code || Math.random().toString(), b.source_name]));

        // Fetch Soil Types
        const resSoil = await api.get(`/getSoilTypes?kon=08`, { signal });
        if (resSoil.data) setSoilTypes(resSoil.data.map((b: any) => [b.soiltype_code || Math.random().toString(), b.soiltype_name]));

        // Fetch Land Types
        const resLand = await api.get(`/getLandTypes?kon=08`, { signal });
        if (resLand.data) setLandTypes(resLand.data.map((b: any) => [b.landtype_code || Math.random().toString(), b.landtype_name]));

        setWaterPumps([["01", "Electrical Pump"]]);
      } catch (err: any) {
        if (err.name !== 'CanceledError') console.error("Fetch error:", err);
      }
    };

    fetchAllData();
    return () => controller.abort();
  }, []);

  const handleNext = () => {
    if (!draft.totalArea || !draft.appliedArea) {
      Alert.alert("Required", "Please enter land area details");
      return;
    }

    if (Number(draft.appliedArea) > Number(draft.totalArea)) {
      Alert.alert("Invalid", "Applied area cannot exceed total area");
      return;
    }

    // Committing local state to global context ONLY on Next click
    updateForm(draft);
    onNext();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      {/* <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={80}
        contentContainerStyle={[styles(theme).container, { flexGrow: 1 }]}
        showsVerticalScrollIndicator={false}
      > */}
      <ScrollView
        contentContainerStyle={{
          ...themedStyles.container,
          flexGrow: 1,
        }}
      >
        {/* <Header /> */}
        {/* <Stepper
          currentStep={currentStep}
          stepValid={stepValid}
          onStepPress={(i) => {
            if (i === 0) onBack();
            if (i === 2) handleNext(); // Use validation before jumping
            if (i === 3) handleNext();
          }}
        /> */}

        <Text style={themedStyles.title}>Land Area and Other Details</Text>

        <View style={themedStyles.card}>
          <Label text="Unit" themedStyles={themedStyles} />
          <TextInput
            style={themedStyles.input}
            value={draft.unit || ''} // Safety fallback
            onChangeText={v => update('unit', v)}
          />

          <Label text="Total Land Area / Nos." themedStyles={themedStyles} />
          <TextInput
            style={themedStyles.input}
            keyboardType="numeric"
            value={draft.totalArea || ''}
            onChangeText={(v) => {
              if (/^\d*\.?\d*$/.test(v)) update('totalArea', v);
            }}
          />

          <Label text="Land Survey No" themedStyles={themedStyles} />
          <TextInput
            style={themedStyles.input}
            value={draft.surveyNo || ''}
            onChangeText={(v) => update('surveyNo', v)}
          />

          <Label text="Land Eligibility" themedStyles={themedStyles} />
          <TextInput
            style={themedStyles.input}
            value={draft.eligibility || ''}
            onChangeText={v => update('eligibility', v)}
          />

          <Label text="Land / Items Applied In" themedStyles={themedStyles} />
          <TextInput
            style={themedStyles.input}
            keyboardType="numeric"
            value={draft.appliedArea || ''}
            onChangeText={v => update('appliedArea', v)}
          />

          <Label text="Source of Irrigation" themedStyles={themedStyles} />
          <PickerBox
            value={draft.irrigationSource || ''}
            onChange={(v) => update('irrigationSource', v)}
            items={[["", "-- Select Source of Irrigation --"], ...sources]}
            themedStyles={themedStyles}
          />

          <Label text="Soil Type" themedStyles={themedStyles} />
          <PickerBox
            value={draft.soilType || ''}
            onChange={(v) => update('soilType', v)}
            items={[["", "-- Select Soil Type --"], ...soilTypes]}
            themedStyles={themedStyles}
          />

          <Label text="Land Type" themedStyles={themedStyles} />
          <PickerBox
            value={draft.landType || ''}
            onChange={(v) => update('landType', v)}
            items={[["", "-- Select Land Type --"], ...landTypes]}
            themedStyles={themedStyles}
          />

          <Label text="Water Pumps" themedStyles={themedStyles} />
          <PickerBox
            value={draft.waterPump || ''}
            onChange={(v) => update('waterPump', v)}
            items={[["", "-- Select Water Pump --"], ...waterPumps]}
            themedStyles={themedStyles}
          />

          <RadioGroup
            label="Having Vermi Compost Unit"
            value={draft.vermiCompost || '0'}
            onChange={(v: string) => update('vermiCompost', v)}
            theme={theme}
            themedStyles={themedStyles}
          />

          <RadioGroup
            label="Drip / Sprinkler Irrigation Available"
            value={draft.dripIrrigation || '0'}
            onChange={(v: string) => update('dripIrrigation', v)}
            theme={theme}
            themedStyles={themedStyles}
          />

          <RadioGroup
            label="Applied for M.I.P of Drip Irrigation"
            value={draft.mipApplied || '0'}
            onChange={(v: string) => update('mipApplied', v)}
            theme={theme}
            themedStyles={themedStyles}
          />
        </View>

        <View style={themedStyles.btnRow}>
          <TouchableOpacity style={themedStyles.backBtn} onPress={onBack}>
            <Text style={themedStyles.btnText}>Back</Text>
          </TouchableOpacity>

          <TouchableOpacity style={themedStyles.nextBtn} onPress={handleNext}>
            <Text style={themedStyles.btnText}>Next</Text>
          </TouchableOpacity>
        </View>
        <Footer />
      </ScrollView>
      {/* </KeyboardAwareScrollView> */}
    </SafeAreaView>
  );
}

/* ---- Reusable Internal UI components ---- */
const Label = ({ text, themedStyles }: any) => (
  <Text style={themedStyles.label}>{text}</Text>
);
const RadioGroup = ({ label, value, onChange, theme, themedStyles }: any) => (
  <View style={{ marginTop: 12 }}>
    <Text style={themedStyles.label}>{label}</Text>
    <View style={themedStyles.radioRow}>
      <TouchableOpacity style={themedStyles.radio} onPress={() => onChange('1')}>
        <View style={[themedStyles.radioOuter, value === '1' && themedStyles.radioActive]}>
          {value === '1' && <View style={themedStyles.radioInner} />}
        </View>
        <Text style={{ color: theme.text }}>Yes</Text>
      </TouchableOpacity>
      <TouchableOpacity style={themedStyles.radio} onPress={() => onChange('0')}>
        <View style={[themedStyles.radioOuter, value === '0' && themedStyles.radioActive]}>
          {value === '0' && <View style={themedStyles.radioInner} />}
        </View>
        <Text style={{ color: theme.text }}>No</Text>
      </TouchableOpacity>
    </View>
  </View>
);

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

    pickerWrapper: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      backgroundColor: theme.inputBg,
      overflow: "hidden",
    },

    card: {
      backgroundColor: theme.surface,
      marginHorizontal: 16,
      marginBottom: 20,
      padding: 18,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.border,
    },

    label: {
      fontWeight: "600",
      marginTop: 14,
      marginBottom: 6,
      color: theme.text,
    },

    input: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      padding: 12,
      backgroundColor: theme.inputBg,
      color: theme.text,
    },

    btnRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginHorizontal: 16,
      marginBottom: 36,
      gap: 12,
    },

    backBtn: {
      flex: 1,
      backgroundColor: theme.border,
      padding: 14,
      borderRadius: 10,
      alignItems: "center",
    },

    nextBtn: {
      flex: 1,
      backgroundColor: theme.primary,
      padding: 14,
      borderRadius: 10,
      alignItems: "center",
    },

    btnText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 15,
    },

    /* -------- Radio Group -------- */

    radioRow: {
      flexDirection: "row",
      justifyContent: "space-around",
      marginTop: 8,
    },

    radio: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },

    radioOuter: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: theme.border,
      alignItems: "center",
      justifyContent: "center",
    },

    radioActive: {
      borderColor: theme.primary,
    },

    radioInner: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.primary,
    },
});
