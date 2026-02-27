import Acknowledgement from "@/components/Acknowledgement";
import AddressInfo from "@/components/AddressInfo";
import BankInfo from "@/components/BankInfo";
import { useApplicationForm } from "@/components/context/ApplicationFormContext";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import LandDetails from "@/components/LandDetails";
import MFMBModal from "@/components/MFMBModal";
import PersonalInfo from "@/components/PersonalInfo";
import PhotoUpload from "@/components/PhotoUpload";
import Review from "@/components/Review";
import { useTheme } from "@/components/serviceFolder/ThemeContext";
import { ThemeType } from "@/theme/colors";
import { router } from "expo-router";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import useFarmer from "../../../../components/context/FarmerContext";
import { buildRegistrationPayload } from "../../../../components/serviceFolder/registration.service";

const steps = [
  "Personal Info",
  "Address",
  "Bank Details",
  "Land Details",
  "Upload Photo",
  "Review",
  "Acknowledgement",
];

export default function NonProjectBased() {
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const { farmer, updateFarmer } = useFarmer();
  const { theme } = useTheme();

  console.log("NonProjectBased rendered");
  const { form, updateFields } = useApplicationForm();
  const [stepValid, setStepValid] = useState<Record<number, boolean>>({});
  const [showMfmbModal, setShowMfmbModal] = useState(
    !form.uniqueid2 && !form.scheme_nonmfmb
  );

  const personalInitial = useMemo(() => {
    return {
      applicantType: form.appl_type,
      applicantCategory: form.category_code,
      socialStatus: form.caste_code,
      applicantName: form.applicant_name,
      localName: form.name_in_local_language,
      relationType: form.so_wo_do_ho,
      relationName: form.swdh_name,
      qualification: form.qualification_code,
      gender: form.gender,
      age: form.applicant_age ? String(form.applicant_age) : "",
      email: form.email_id,
      income: form.income,
      aadhaar: form.aadhaar_no,
      rationCard: form.ration_no,
      voterId: form.ellection_no,
      kisanCard: form.kissan_card_no,
      pan: form.pan_card_no,
      ppp: form.uniqueid1,
    };
  }, [
    form.appl_type,
    form.category_code,
    form.caste_code,
    form.applicant_name,
    form.name_in_local_language,
    form.so_wo_do_ho,
    form.swdh_name,
    form.qualification_code,
    form.gender,
    form.applicant_age,
    form.email_id,
    form.income,
    form.aadhaar_no,
    form.ration_no,
    form.ellection_no,
    form.kissan_card_no,
    form.pan_card_no,
    form.uniqueid1,
  ]);

  const addressInitial = useMemo(() => {
    return {
      state: "08",
      district: form.district_code ?? "",
      block: form.mandal_code ?? "",
      panchayat: form.panchayat_code ?? "",
      village: form.village_code ?? "",
      habitation: form.habitation_code ?? "",
      houseNo: form.h_no ?? "",
      streetLocation: form.street_location ?? "",
      pinCode: form.pin_code ?? "",
      mobile: farmer.mobile_no ?? "",
    };
  }, [
    form.district_code,
    form.mandal_code,
    form.panchayat_code,
    form.village_code,
    form.habitation_code,
    form.h_no,
    form.street_location,
    form.pin_code,
    farmer.mobile_no
  ]);

  const memoizedLandValue = useMemo(() => ({
    spillOverTransactions: form.spillOverTransactions || false,
    specialApplicationType: form.specialApplicationType || false,
    financialYear: form.year_main || "2025-26",
    year_code: form.year_code || "",
    department: form.department_code || "01",
    totalLandArea: form.land_area_own || "",
    landSurveyNo: form.survey_no || "",
    district: form.ll_district_code || "",
    block: form.ll_mandal_code || "",
    panchayat: form.ll_panchayat_code || "",
    village: form.ll_village_code || "",
    habitation: form.ll_habitation_code || "",
    sameAsAboveAddress: false,
  }), [
    form.year_main,
    form.year_code,
    form.department_code,
    form.land_area_own,
    form.survey_no,
    form.ll_district_code,
    form.ll_mandal_code,
    form.ll_panchayat_code,
    form.ll_village_code,
    form.ll_habitation_code
  ]);

  const landAddressInfo = useMemo(() => ({
    district: form.district_name,
    district_code: form.district_code,
    mandal: form.mandal_name,
    mandal_code: form.mandal_code,
    panchayat: form.panchayat_name,
    panchayat_code: form.panchayat_code,
    village: form.village_name,
    village_code: form.village_code,
    habitation: form.habitation_name,
    habitation_code: form.habitation_code,
  }), [
    form.district_name,
    form.district_code,
    form.mandal_name,
    form.mandal_code,
    form.panchayat_name,
    form.panchayat_code,
    form.village_name,
    form.village_code,
    form.habitation_name,
    form.habitation_code,
  ]);

  const stepRefs = {
    0: useRef<{ commit: () => void }>(null),
    1: useRef<{ commit: () => void }>(null),
    2: useRef<{ commit: () => void }>(null),
    3: useRef<{ commit: () => void }>(null),
    4: useRef<{ commit: () => void }>(null),
  };
  // Pass memoizedLandValue to the prop instead
  const handleValidityChange = useCallback((index: number, valid: boolean) => {
    setStepValid(prev => {
      if (prev[index] === valid) return prev; // Stop redundant re-renders
      return { ...prev, [index]: valid };
    });
  }, []);

  const submitApplication = async () => {
    if (loading) return;

    const payload = buildRegistrationPayload(form);
    if (!payload) {
      Alert.alert("Validation Error", "Please complete all required fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/AddBeneficiary?kon=08`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const responseText = await response.text();
      console.log("Payload: ", payload);
      console.log(response)

      if ( !responseText || responseText === "0") {
        Alert.alert("Error", "User already exists or invalid data. Please check your details and try again.");
        return;
      }
      else {
        Alert.alert("Success", `Application registered successfully! Your registration number is ${responseText}. Please note it down for future reference.`);
        updateFields({ appl_reg_no: responseText });
        updateFarmer({ appl_reg_no: responseText });
      }
      setCurrentStep(6);

    } catch (error) {
      Alert.alert("Network Error", "Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const handlePersonalValidity = useCallback(
    (v: boolean) => handleValidityChange(0, v),
    [handleValidityChange]
  );

  const handleAddressValidity = useCallback(
    (v: boolean) => handleValidityChange(1, v),
    [handleValidityChange]
  );
  const handleBankValidity = useCallback(
    (v: boolean) => handleValidityChange(2, v),
    [handleValidityChange]
  );
  const handleLandValidity = useCallback(
    (v: boolean) => handleValidityChange(3, v),
    [handleValidityChange]
  );
  const handlePhotoValidity = useCallback(
    (v: boolean) => handleValidityChange(4, true),
    [handleValidityChange]
  );

  const goNext = () => {
    if (!stepValid[currentStep]) return;

    // Commit the data of the current step to the global store
    const currentRef = stepRefs[currentStep as keyof typeof stepRefs];
    if (currentRef?.current) {
      currentRef.current.commit();
    }

    setCurrentStep(s => Math.min(s + 1, steps.length - 1));
  };

  const goBack = () => setCurrentStep(s => Math.max(s - 1, 0));

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <PersonalInfo
          initialValue={personalInitial}
          ref={stepRefs[0]}
          onValidityChange={handlePersonalValidity}
        />;

      case 1:
        return <AddressInfo
          ref={stepRefs[1]}
          initialValue={addressInitial}
          onValidityChange={handleAddressValidity}
        />

      case 2:
        return <BankInfo
          ref={stepRefs[2]}
          onValidityChange={handleBankValidity}
        />

      case 3:
        return <LandDetails
          ref={stepRefs[3]}
          initialValue={{ ...memoizedLandValue, sameAsAboveAddress: form.sameAsAboveAddress || false }}
          addressInfo={landAddressInfo}
          onValidityChange={handleLandValidity}
        />

      case 4:
        return <PhotoUpload
          ref={stepRefs[4]}
          onValidityChange={handlePhotoValidity}
        />

      case 5:
        return <Review
          onEdit={setCurrentStep}
          onBack={goBack}
          onSubmit={() => submitApplication()}
          isSubmitting={loading}
        />

      case 6:
        return (
          <Acknowledgement
            onExit={() => router.replace("/farmer/farmerHome")}
            onApply={() => router.push("/(tabs)/farmer/schemeFiling/StepForm")}
          />
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>

      <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={20}
        enableAutomaticScroll={false}
        keyboardOpeningTime={0}
        contentContainerStyle={[
          // styles.safeArea,
          { backgroundColor: theme.background, flexGrow: 1 },
        ]}
      >
        {showMfmbModal && (
          <MFMBModal
            onComplete={() => {
              setShowMfmbModal(false);
            }}
          />
        )}
        <Header />
        <View style={styles.container}>
          <Text style={[styles.title, { color: theme.primary, backgroundColor: theme.surface }]}>
            Application Registration – Non Project Based
          </Text>

          {/* Stepper */}
          <Stepper
            steps={steps}
            currentStep={currentStep}
            stepValid={stepValid}
            onStepPress={(i) => {
              if (i <= currentStep) {
                setCurrentStep(i);
              }
              else if (i === currentStep + 1 && stepValid[currentStep]) {
                goNext();
              }
            }}
            theme={theme}
          />

          <View style={{ flex: 1 }}>{renderStep()}</View>

          {/* FOOTER BUTTONS (Angular form-actions) */}
          <View style={styles.actions}>
            {currentStep > 0 && (
              <Pressable
                onPress={goBack}
                style={({ pressed }) => [
                  styles.backBtn,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: theme.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={[styles.backText, { color: theme.text }]}>
                  Back
                </Text>
              </Pressable>
            )}

            {currentStep < steps.length - 1 && (
              <Pressable
                disabled={!stepValid[currentStep]}
                onPress={goNext}
                style={({ pressed }) => [
                  styles.nextBtn,
                  {
                    backgroundColor: stepValid[currentStep]
                      ? theme.primary
                      : theme.border,
                    opacity: pressed && stepValid[currentStep] ? 0.9 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.nextText,
                    {
                      color: stepValid[currentStep]
                        ? "#fff"
                        : theme.text,
                    },
                  ]}
                >
                  Next
                </Text>
              </Pressable>
            )}
          </View>
          <Footer />
        </View>

      </KeyboardAwareScrollView>

    </SafeAreaView>
  );
}

const Stepper = React.memo(
  function Stepper({
    currentStep,
    steps,
    stepValid,
    onStepPress,
    theme
  }: {
    steps: string[];
    currentStep: number;
    stepValid: Record<number, boolean>;
    onStepPress: (index: number) => void;
    theme: ThemeType;
  }) {
    if (!Array.isArray(stepValid)) return null;

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: "row", marginBottom: 12 }}>
          {steps.map((label, index) => {

            return (
              <Pressable
                key={index}
                onPress={() => onStepPress(index)}
                style={{ alignItems: "center", marginRight: 18, opacity: 1 }}
              >
                <View
                  style={[
                    styles.circle,
                    {
                      backgroundColor: theme.inputBg,
                      borderWidth: 1,
                      borderColor: theme.border,
                    },
                    index === currentStep && { backgroundColor: theme.primary },
                    stepValid[index] && { backgroundColor: theme.primary },
                  ]}
                >
                  <Text style={[
                    styles.circleText,
                    {
                      color:
                        index === currentStep || stepValid[index]
                          ? "#fff"
                          : theme.text,
                    },
                  ]}>{index + 1}</Text>
                </View>
                <Text style={[styles.stepLabel, { color: theme.text }]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    );
  }
);



const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { padding: 12 },
  disabledBtn: {

  },
  title: {
    borderColor: "#c8e6c9",
    padding: 12,
    borderWidth: 3,
    borderRadius: 10,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },

  doneCircle: {
    // backgroundColor: "#388e3c",
  },


  stepper: {
    flexDirection: "row",
    marginBottom: 12,
  },

  stepItem: {
    alignItems: "center",
    marginRight: 16,
  },

  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    // backgroundColor: "#cfd8dc",
    justifyContent: "center",
    alignItems: "center",
  },

  activeCircle: {
    // backgroundColor: "#2f6f4e",
  },

  circleText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },

  stepLabel: {
    fontSize: 12,
    marginTop: 4,
    // color: "#666",
  },

  activeLabel: {
    color: "#2f6f4e",
    fontWeight: "600",
  },

  card: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 8,
    elevation: 2,
  },

  stepTitle: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 10,
  },

  label: {
    fontSize: 13,
    marginTop: 10,
  },

  fakeInput: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    marginTop: 4,
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 20,
  },

  backBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginRight: 10,
    borderWidth: 1,
  },

  nextBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  backText: {
    fontWeight: "600",
    fontSize: 15,
  },

  nextText: {
    fontWeight: "bold",
    fontSize: 15,
  },

  btnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
});
