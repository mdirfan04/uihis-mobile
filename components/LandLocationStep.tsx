import useSchemeForm from "@/components/context/SchemeFormContext";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Stepper from "@/components/SchemeStepper";
import { api } from "@/components/serviceFolder/api";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from '@/components/serviceFolder/ThemeContext';
import { ThemeType } from "@/theme/colors";


export default function LandLocationStep({ onNext, onBack }: { onNext: () => void, onBack: () => void }) {
  const { form, updateForm } = useSchemeForm();

  // Local state initialized with context safety
  const [draft, setDraft] = useState(() => ({
    address: {
      state: form.address?.state || "08",
      district: form.address?.district || "",
      mandal: form.address?.mandal || "",
      panchayat: form.address?.panchayat || "",
      village: form.address?.village || "",
      habitation: form.address?.habitation || "",
    }
  }));

  console.log("landLoc stp rndrd")
  const { theme } = useTheme();
  const themedStyles = styles(theme);

  /* ------------------ DROPDOWN STATE ------------------ */
  const [districts, setDistricts] = useState<[string, string][]>([]);
  const [mandals, setMandals] = useState<[string, string][]>([]);
  const [panchayats, setPanchayats] = useState<[string, string][]>([]);
  const [villages, setVillages] = useState<[string, string][]>([]);

  const [loadingDistrict, setLoadingDistrict] = useState(false);
  const [loadingMandal, setLoadingMandal] = useState(false);
  const [loadingPanchayat, setLoadingPanchayat] = useState(false);
  const [loadingVillage, setLoadingVillage] = useState(false);

  /* ------------------ FETCH DISTRICTS ------------------ */
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoadingDistrict(true);

    api.get("/getDistricts", {
      params: { kon: "08", state_code: "08" },
      signal: controller.signal
    })
      .then(res => {
        if (!active) return;
        const data = Array.isArray(res.data) ? res.data : [];
        // Fallback key to prevent Duplicate Key Warning
        setDistricts(data.map((d: any, idx: number) => [d.district_code || `d-${idx}`, d.district_name]));
      })
      .catch((err) => {
        if (active && err.name !== 'CanceledError') setDistricts([]);
      })
      .finally(() => { if (active) setLoadingDistrict(false); });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  /* ------------------ FETCH MANDALS ------------------ */
  useEffect(() => {
    if (!draft.address.district) return;

    let active = true;
    const controller = new AbortController();
    setLoadingMandal(true);

    // Clear child lists immediately when parent changes
    setMandals([]); setPanchayats([]); setVillages([]);

    api.get("/getMandals", {
      params: { kon: "08", state_code: "08", district_code: draft.address.district },
      signal: controller.signal
    })
      .then(res => {
        if (!active) return;
        const data = Array.isArray(res.data) ? res.data : [];
        setMandals(data.map((m: any, idx: number) => [m.mandal_code || `m-${idx}`, m.mandal_name]));
      })
      .catch((err) => {
        if (active && err.name !== 'CanceledError') setMandals([]);
      })
      .finally(() => { if (active) setLoadingMandal(false); });

    return () => {
      active = false;
      controller.abort();
    };
  }, [draft.address.district]);

  /* ------------------ FETCH PANCHAYATS ------------------ */
  useEffect(() => {
    if (!draft.address.mandal) return;

    let active = true;
    const controller = new AbortController();
    setLoadingPanchayat(true);
    setPanchayats([]); setVillages([]);

    api.get("/getPanchayats", {
      params: {
        kon: "08", state_code: "08",
        district_code: draft.address.district,
        mandal_code: draft.address.mandal,
      },
      signal: controller.signal
    })
      .then(res => {
        if (!active) return;
        const data = Array.isArray(res.data) ? res.data : [];
        setPanchayats(data.map((p: any, idx: number) => [p.panchayat_code || `p-${idx}`, p.panchayat_name]));
      })
      .catch((err) => {
        if (active && err.name !== 'CanceledError') setPanchayats([]);
      })
      .finally(() => { if (active) setLoadingPanchayat(false); });

    return () => {
      active = false;
      controller.abort();
    };
  }, [draft.address.mandal]);

  /* ------------------ FETCH VILLAGES ------------------ */
  useEffect(() => {
    if (!draft.address.panchayat) return;

    let active = true;
    const controller = new AbortController();
    setLoadingVillage(true);
    setVillages([]);

    api.get("/getVillages", {
      params: {
        kon: "08", state_code: "08",
        district_code: draft.address.district,
        mandal_code: draft.address.mandal,
        panchayat_code: draft.address.panchayat,
      },
      signal: controller.signal
    })
      .then(res => {
        if (!active) return;
        const data = Array.isArray(res.data) ? res.data : [];
        setVillages(data.map((v: any, idx: number) => [v.village_code || `v-${idx}`, v.village_name]));
      })
      .catch((err) => {
        if (active && err.name !== 'CanceledError') setVillages([]);
      })
      .finally(() => { if (active) setLoadingVillage(false); });

    return () => {
      active = false;
      controller.abort();
    };
  }, [draft.address.panchayat]);

  const handleNext = () => {
    const a = draft.address;
    if (!a.district || !a.mandal || !a.panchayat || !a.village) {
      Alert.alert("Required", "Please complete land location details");
      return;
    }

    updateForm(draft);
    onNext();
  };

  const updateAddress = useCallback((key: string, value: string) => {
    setDraft((prev: any) => {
      const updated = {
        ...prev,
        address: {
          ...prev.address,
          [key]: value,
        },
      };

      if (key === "district") {
        updated.address.mandal = "";
        updated.address.panchayat = "";
        updated.address.village = "";
      }

      if (key === "mandal") {
        updated.address.panchayat = "";
        updated.address.village = "";
      }

      if (key === "panchayat") {
        updated.address.village = "";
      }

      return updated;
    });
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      {/* <Header /> */}
      {/* <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={80}
        contentContainerStyle={[styles.container, { flexGrow: 1 }]}
        showsVerticalScrollIndicator={false}
      > */}
      <ScrollView
        contentContainerStyle={{
          ...themedStyles.container,
          flexGrow: 1,
        }}
      >
        {/* <Stepper
          currentStep={currentStep}
          stepValid={stepValid}
          onStepPress={(i) => {
            if (i == 0) router.replace('/(tabs)/farmer/schemeFiling/compDtls')
            else if (i == 1) router.replace('/(tabs)/farmer/schemeFiling/LandAreaStep')
            else if (i == 3) handleNext();
          }}
        /> */}
        <Text style={themedStyles.title}>Land Location</Text>

        <View style={themedStyles.card}>

        <Label text="State" themedStyles={themedStyles} />
        <DisabledInput value="HARYANA" themedStyles={themedStyles} />

        <Label text="District" themedStyles={themedStyles} />
        <PickerBox
          value={draft.address.district}
          onChange={(v: any) => updateAddress("district", v)}
          items={[["", loadingDistrict ? "Loading..." : "--Select District--"], ...districts]}
          themedStyles={themedStyles}
        />

        <Label text="Mandal" themedStyles={themedStyles} />
        <PickerBox
          value={draft.address.mandal}
          disabled={!draft.address.district || loadingMandal}
          onChange={(v: any) => updateAddress("mandal", v)}
          items={[["", loadingMandal ? "Loading..." : "--Select Mandal--"], ...mandals]}
          themedStyles={themedStyles}
        />

        <Label text="Panchayat" themedStyles={themedStyles} />
        <PickerBox
          value={draft.address.panchayat}
          disabled={!draft.address.mandal || loadingPanchayat}
          onChange={(v: any) => updateAddress("panchayat", v)}
          items={[["", loadingPanchayat ? "Loading..." : "--Select Panchayat--"], ...panchayats]}
          themedStyles={themedStyles}
        />

        <Label text="Village" themedStyles={themedStyles} />
        <PickerBox
          value={draft.address.village}
          disabled={!draft.address.panchayat || loadingVillage}
          onChange={(v: any) => updateAddress("village", v)}
          items={[["", loadingVillage ? "Loading..." : "--Select Village--"], ...villages]}
          themedStyles={themedStyles}
        />

        <Label text="Habitation" optional themedStyles={themedStyles} />
        <PickerBox
          value={draft.address.habitation}
          onChange={(v: any) => updateAddress("habitation", v)}
          items={[
            ["", "--Select Habitation--"],
            ["1", "Habitation 1"],
            ["2", "Habitation 2"],
            ["3", "Habitation 3"],
          ]}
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
      </ScrollView>
      {/* </KeyboardAwareScrollView> */}
      <Footer />
    </SafeAreaView>
  );
}

const Label = ({ text, optional, themedStyles }: { text: string; optional?: boolean, themedStyles: any }) => (
  <Text style={themedStyles.label}>
    {text}{!optional && <Text style={themedStyles.required}> *</Text>}
  </Text>
);

const DisabledInput = ({ value, themedStyles }: { value: string, themedStyles: any }) => (
  <View style={[themedStyles.input, { backgroundColor: "#eee" }]}><Text>{value}</Text></View>
);

const PickerBox = ({ value, onChange, items, disabled, themedStyles }: any) => (
  <View style={[themedStyles.pickerWrapper, disabled && { opacity: 0.6 }]}>
    <Picker selectedValue={value} onValueChange={onChange} enabled={!disabled}>
      {items.map(([val, label]: any, index: any) => (
        <Picker.Item key={`${val}-${index}`} label={label} value={val} />
      ))}
    </Picker>
  </View>
);

const styles = (theme: ThemeType) =>
  StyleSheet.create({
    container: {
      padding: 16,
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

    label: {
      marginTop: 14,
      marginBottom: 6,
      fontWeight: "600",
      color: theme.text,
    },

    required: {
      color: theme.warning || theme.accent,
    },

    input: {
      borderWidth: 1,
      borderColor: theme.border,
      padding: 12,
      borderRadius: 8,
      backgroundColor: theme.inputBg,
      color: theme.text,
    },

    pickerWrapper: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      backgroundColor: theme.inputBg,
      overflow: "hidden",
    },

    btnRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 30,
      gap: 12,
    },

    backBtn: {
      flex: 1,
      padding: 14,
      backgroundColor: theme.border,
      borderRadius: 10,
      alignItems: "center",
    },

    card: {
      alignSelf: "center",
      width: "100%",
      backgroundColor: theme.surface,
      marginHorizontal: 16,
      marginBottom: 10,
      padding: 18,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.border,
    },


    nextBtn: {
      flex: 1,
      padding: 14,
      backgroundColor: theme.primary,
      borderRadius: 10,
      alignItems: "center",
    },

    btnText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 15,
    },
});

