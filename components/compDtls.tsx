import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { api } from '@/components/serviceFolder/api';
import { useTheme } from '@/components/serviceFolder/ThemeContext';
import { ThemeType } from '@/theme/colors';
import { Picker } from '@react-native-picker/picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert, StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import useSchemeForm from './context/SchemeFormContext';


export default function ComponentDetailsStep({ onNext }: { onNext: () => void }) {
  console.log("component details stp rndrd")

  const { form, updateForm } = useSchemeForm();
  const { theme } = useTheme();
  const themedStyles = styles(theme);

  // Local state to prevent infinite context update loops
  const [draft, setDraft] = useState(() => ({
    department: form.department || '01',
    scheme: form.scheme || '',
    componentType: form.componentType || '',
    component: form.component || '',
    subComponent: form.subComponent || '',
    cropItem: form.cropItem || '',
  }));

  const [schemes, setSchemes] = useState<[string, string][]>([]);
  const [componentTypes, setComponentTypes] = useState<[string, string][]>([]);
  const [components, setComponents] = useState<[string, string][]>([]);
  const [subComponents, setSubComponents] = useState<[string, string][]>([]);
  const [crops, setCrops] = useState<[string, string][]>([]);

  const [loadingCompTypes, setLoadingCompTypes] = useState(false);
  const [loadingComponents, setLoadingComponents] = useState(false);
  const [loadingSubComponents, setLoadingSubComponents] = useState(false);
  const [loadingCrops, setLoadingCrops] = useState(false);

  useEffect(() => {
    setSchemes([
      ["05", "HMNEHS (MIDH)"],
      ["07", "NHM (MIDH)"],
      ["31", "IHD-SP (HRY)"],
      ["32", "SCSP (HRY)"],
      ["33", "Silk Samagra (HRY)"],
      ["34", "Polynet"],
      ["35", "COE"],
      ["40", "RKVY"],
    ]);
  }, []);

  // /* ------------------ FETCH COMPONENT TYPES ------------------ */
  useEffect(() => {
    if (!draft.department || !draft.scheme) return;
    const controller = new AbortController(); //

    setLoadingCompTypes(true);
    setComponentTypes([]);

    api.get(`/getComponenttypes?kon=08&dept_code=${draft.department}&scheme=${draft.scheme}`, {
      signal: controller.signal
    })
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : [];
        const list = data.map((b: any) => [b.component_type_code, b.component_type_name]) as [string, string][];
        setComponentTypes(list);
      })
      .catch((err) => {
        if (err.name !== 'CanceledError') setComponentTypes([]);
      })
      .finally(() => setLoadingCompTypes(false));

    return () => controller.abort(); // Cleanup prevents stale updates
  }, [draft.department, draft.scheme]);

  // /* ------------------ FETCH COMPONENTS ------------------ */
  useEffect(() => {
    if (!draft.componentType) return;
    const controller = new AbortController();

    setLoadingComponents(true);
    setComponents([]);
    setSubComponents([]);
    setCrops([]);

    api.get(`/getcomponents?kon=08&component_type_code=${draft.componentType}`, {
      signal: controller.signal
    })
      .then(res => {
        const list = res.data.map((b: any) => [b.component_code, b.component_name]);
        setComponents(list);
      })
      .catch((err) => {
        if (err.name !== 'CanceledError') setComponents([]);
      })
      .finally(() => setLoadingComponents(false));

    return () => controller.abort();
  }, [draft.componentType]);

  // /* ------------------ FETCH SUB-COMPONENTS ------------------ */
  useEffect(() => {
    if (!draft.component) return;
    const controller = new AbortController();

    setLoadingSubComponents(true);
    setSubComponents([]);
    setCrops([]);

    api.get(`/getsubcomponents?kon=08&component_type_code=${draft.componentType}&component_code=${draft.component}`, {
      signal: controller.signal
    })
      .then(res => {
        const list = res.data.map((b: any) => [b.sub_component_code, b.sub_component_name]);
        setSubComponents(list);
      })
      .catch((err) => {
        if (err.name !== 'CanceledError') setSubComponents([]);
      })
      .finally(() => setLoadingSubComponents(false));

    return () => controller.abort();
  }, [draft.component]);

  /* ------------------ FETCH CROPS ------------------ */
  useEffect(() => {
    if (!draft.subComponent) return;
    const controller = new AbortController();

    setLoadingCrops(true);
    setCrops([]);

    api.get(`/getcrops?kon=08&component_type_code=${draft.componentType}&component_code=${draft.component}&sub_component_code=${draft.subComponent}&year_code=${form.year || 25}`, {
      signal: controller.signal
    })
      .then(res => {
        const list = res.data.map((b: any) => [b.crop_Code, b.crop_Name]);
        setCrops(list);
      })
      .catch((err) => {
        if (err.name !== 'CanceledError') setCrops([]);
      })
      .finally(() => setLoadingCrops(false));

    return () => controller.abort();
  }, [draft.subComponent]);

  const handleNext = () => {
    if (!draft.scheme || !draft.componentType || !draft.component || !draft.subComponent || !draft.cropItem) {
      Alert.alert("Required", "Please complete component details");
      return;
    }

    updateForm({
      department: draft.department,
      scheme: draft.scheme,
      componentType: draft.componentType,
      component: draft.component,
      subComponent: draft.subComponent,
      cropItem: draft.cropItem,
    });
    onNext();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      {/* <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={80}
        contentContainerStyle={[themedStyles.container, { flexGrow: 1 }]}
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
            if (i === 1) router.push('/(tabs)/farmer/schemeFiling/LandAreaStep');
            else if (i === 2) router.push('/(tabs)/farmer/schemeFiling/LandLocationStep');
            else if (i === 3) router.push('/(tabs)/farmer/schemeFiling/ReviewStep');
          }}
        /> */}
        <Text style={themedStyles.title}>Component Details</Text>

        <View style={themedStyles.card}>
          <Label text="Department" themedStyles={themedStyles} />
          <View style={themedStyles.pickerWrapper}>
            <Picker selectedValue={draft.department}
              onValueChange={(v) => setDraft((prev: any) => ({ ...prev, "department": v }))}
            >
              <Picker.Item label="-- Select Department --" value="" />
              <Picker.Item label="Horticulture" value="01" />
            </Picker>
          </View>

          <Label text="Scheme" themedStyles={themedStyles} />
          <PickerBox value={draft.scheme} onChange={(v) =>
            setDraft((prev: any) => ({
              ...prev,
              scheme: v,
              componentType: "",
              component: "",
              subComponent: "",
              cropItem: "",
            }))
          }
            items={[
              ["", "--Select Scheme--"],
              ...schemes
            ]}
            themedStyles={themedStyles}
          />

          <Label text="Component Type" themedStyles={themedStyles} />
          <PickerBox value={draft.componentType} onChange={(v) =>
            setDraft((prev: any) => ({
              ...prev,
              componentType: v,
              component: "",
              subComponent: "",
              cropItem: "",
            }))
          }
            disabled={!draft.scheme}
            items={[
              ["", loadingCompTypes ? "Loading..." : "-- Select Component Type --"],
              ...componentTypes
            ]}
            themedStyles={themedStyles}
          />

          <Label text="Component" themedStyles={themedStyles} />
          <PickerBox value={draft.component} onChange={(v) =>
            setDraft((prev: any) => ({
              ...prev,
              component: v,
              subComponent: "",
              cropItem: "",
            }))
          }
            disabled={!draft.componentType}
            items={[
              ["", loadingComponents ? "Loading..." : "-- Select Component --"],
              ...components
            ]}
            themedStyles={themedStyles}
          />

          <Label text="Sub-Component" themedStyles={themedStyles} />
          <PickerBox value={draft.subComponent} onChange={(v) =>
            setDraft((prev: any) => ({
              ...prev,
              subComponent: v,
              cropItem: "",
            }))
          }
            disabled={!draft.component}
            items={[
              ["", loadingSubComponents ? "Loading..." : "-- Select Sub-Component --"],
              ...subComponents
            ]}
            themedStyles={themedStyles}
          />

          <Label text="Crop / Item" themedStyles={themedStyles} />
          <PickerBox value={draft.cropItem} onChange={(v) => setDraft((prev: any) => ({ ...prev, "cropItem": v }))}
            disabled={!draft.subComponent}
            items={[
              ["", loadingCrops ? "Loading..." : "-- Select Crop --"],
              ...crops
            ]}
            themedStyles={themedStyles}
          />
        </View>

        <TouchableOpacity style={themedStyles.nextBtn} onPress={handleNext}>
          <Text style={themedStyles.nextText}>Next</Text>
        </TouchableOpacity>
        <Footer />
      </ScrollView>
      {/* </KeyboardAwareScrollView> */}
    </SafeAreaView>
  );
}

const PickerBox = ({
  value,
  onChange,
  items,
  disabled,
  themedStyles
}: {
  value: string;
  onChange: (v: string) => void;
  items: [string, string][];
  disabled?: boolean;
  themedStyles: ReturnType<typeof styles>;
}) => (
  <View style={[themedStyles.pickerWrapper, disabled && { opacity: 0.6 }]}>
    <Picker
      selectedValue={value}
      onValueChange={onChange}
      enabled={!disabled}
    >
      {items.map(([val, label]: any, index: any) => (
        <Picker.Item key={`${val}-${index}`} label={label} value={val} />
      ))}
    </Picker>
  </View>
);

const Label = ({ text, themedStyles }: any) => (
  <Text style={themedStyles.label}>{text}</Text>
);

const styles = (theme: ThemeType) =>
  StyleSheet.create({
    container: {
      paddingBottom: 20,
      backgroundColor: theme.background,
      letterSpacing: 0.5,
    },

    title: {
      fontSize: 20,
      fontWeight: "700",
      marginBottom: 16,
      textAlign: "center",
      color: theme.text,
    },

    card: {
      backgroundColor: theme.surface,
      marginHorizontal: 16,
      marginBottom: 18,
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: "#000",
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },

    label: {
      fontWeight: "600",
      marginTop: 14,
      marginBottom: 6,
      color: theme.text,
    },

    pickerWrapper: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      backgroundColor: theme.inputBg,
      overflow: "hidden",
    },

    nextBtn: {
      marginTop: 28,
      marginHorizontal: 16,
      marginBottom: 36,
      backgroundColor: theme.primary,
      padding: 16,
      borderRadius: 10,
      alignItems: "center",
    },

    nextText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 16,
    },
});