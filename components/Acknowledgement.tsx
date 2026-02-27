import useFarmer from "@/components/context/FarmerContext";
// import { generateAcknowledgementPDF } from "@/utils/ackPdf";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "./serviceFolder/ThemeContext";
import { ThemeType } from "@/theme/colors";
import { useApplicationForm } from "./context/ApplicationFormContext";
import { generateAcknowledgementPDF } from "../utils/generateAcknowledgementPDF";

export default function Acknowledgement({
  onExit,
  onApply,
}: {
  onExit: () => void;
  onApply: () => void;
}) {
  const { form } = useApplicationForm();
  const { theme } = useTheme();

  const ack = React.useMemo(() => {
    if (!form?.appl_reg_no) return null;

    return {
      regNo: form.appl_reg_no,
      applicantName: form.applicant_name,
      guardianName: form.swdh_name,
      registrationDate: new Date().toLocaleDateString("en-IN"),
      category: form.category_name || form.category_code,
      caste: form.caste_name || form.caste_code,
      mobileNumber: form.mobile_no,
      address: [
        form.h_no,
        form.street_location,
        form.village_name,
        form.district_name,
        form.state_name,
      ]
        .filter(Boolean)
        .join(", "),
      landArea: form.land_area_own,
      landSurvey: form.survey_no,
      pppId: form.uniqueid1,
      mfmbNo: form.uniqueid2,
    };
  }, [form]);

  if (!ack) {
    return (
      <View style={styles.centered}>
        <Text>No registration details found.</Text>
      </View>
    );
  }

  const onPrintAcknowledgement = async () => {
    if (!form?.appl_reg_no) {
      Alert.alert("Acknowledgement not available");
      return;
    }

    const safe = (v: any) =>
      v === undefined || v === null || v === ""
        ? "Not Provided"
        : String(v);

    const relationMap: Record<string, string> = {
      "1": "S/O",
      "2": "D/O",
      "3": "W/O",
      "4": "H/O",
    };

    const relationPrefix =
      relationMap[String(form.so_wo_do_ho)] || "";

    const fullRelationName =
      relationPrefix && form.swdh_name
        ? `${relationPrefix} ${form.swdh_name}`
        : safe(form.swdh_name);

    const fullAddress = [
      form.h_no,
      form.street_location,
      form.village_name,
      form.panchayat_name,
      form.mandal_name,
      form.district_name,
      form.state_name,
      form.pin_code,
    ]
      .filter(Boolean)
      .join(", ");

    try {
      await generateAcknowledgementPDF({
        registrationId: safe(form.appl_reg_no),
        applicantName: safe(form.applicant_name),
        relationName: fullRelationName,
        applicantType: safe(form.appl_type_name || form.appl_type),
        applicantCategory: safe(form.category_name || form.category_code),
        caste: safe(form.caste_name || form.caste_code),
        mobileNumber: safe(form.mobile_no),
        address: safe(fullAddress),
        landArea: safe(form.land_area_own),
        surveyNo: safe(form.survey_no),
        generatedOn: new Date().toLocaleString("en-IN"),
      });
    } catch (err) {
      console.error("PDF generation error:", err);
      Alert.alert("Error", "Failed to generate acknowledgement PDF.");
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ padding: 20 }}
    >
      <View
        style={[
          styles.ackContainer,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <Text style={[styles.heading, { color: theme.primary }]}>
          Application Acknowledgement
        </Text>

        <AckRow label="Registration Number" value={ack.regNo} theme={theme} />
        <AckRow label="PPP ID" value={ack.pppId} theme={theme} />
        <AckRow label="MFMB No" value={ack.mfmbNo} theme={theme} />
        <AckRow label="Applicant Name" value={ack.applicantName} theme={theme} />
        <AckRow label="Relation Name" value={ack.guardianName} theme={theme} />
        <AckRow label="Registration Date" value={ack.registrationDate} theme={theme} />
        <AckRow label="Category" value={ack.category} theme={theme} />
        <AckRow label="Caste" value={ack.caste} theme={theme} />
        <AckRow label="Mobile Number" value={ack.mobileNumber} theme={theme} />
        <AckRow label="Address" value={ack.address} theme={theme} />
        <AckRow label="Land Area" value={ack.landArea} theme={theme} />
        <AckRow label="Land Survey" value={ack.landSurvey} theme={theme} />
      </View>

      {/* ACTION BUTTONS */}
      <View style={styles.buttonRow}>
        <Pressable
          style={[styles.printBtn, { backgroundColor: theme.primary }]}
          onPress={() => {
            // later connect PDF generator
            console.log("Print clicked");
            onPrintAcknowledgement();
          }}
        >
          <Text style={styles.btnText}>Print Acknowledgement</Text>
        </Pressable>

        <Pressable
          style={[styles.applyBtn, { backgroundColor: theme.primary }]}
          onPress={onApply}
        >
          <Text style={styles.btnText}>Apply for Scheme</Text>
        </Pressable>

        <Pressable
          style={[styles.exitBtn, { backgroundColor: theme.warning }]}
          onPress={onExit}
        >
          <Text style={styles.btnText}>Exit</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const AckRow = ({
  label,
  value,
  theme,
}: {
  label: string;
  value?: string;
  theme: ThemeType;
}) => (
  <View style={styles.row}>
    <Text style={[styles.rowLabel, { color: theme.placeholder }]}>
      {label}
    </Text>
    <Text style={[styles.rowValue, { color: theme.text }]}>
      {value || "-"}
    </Text>
  </View>
);


const styles = StyleSheet.create({
  ackContainer: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
    elevation: 4,
  },
  heading: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 20,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderColor: "#ccc",
  },
  rowLabel: {
    fontWeight: "600",
    width: "45%",
  },
  rowValue: {
    width: "50%",
    textAlign: "right",
  },
  buttonRow: {
    marginTop: 30,
    gap: 15,
  },
  printBtn: {
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  applyBtn: {
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  exitBtn: {
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "600",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});