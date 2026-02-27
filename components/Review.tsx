import { ThemeType } from "@/theme/colors";
import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useApplicationForm } from "./context/ApplicationFormContext";
import { useTheme } from "./serviceFolder/ThemeContext";

type Props = {
  onEdit: (stepIndex: number) => void;
  onBack: () => void;
  onSubmit: () => void;
  isSubmitting: boolean
};
export default React.memo(function Review({
  onEdit,
  onBack,
  onSubmit,
  isSubmitting
}: Props) {
  const [accepted, setAccepted] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [duplicates, setDuplicates] = useState<any[]>([]);
  const [showDuplicates, setShowDuplicates] = useState(false);
  const { theme } = useTheme();
  const { form } = useApplicationForm();

  const show = (v: any): string => {
    if (v === undefined || v === null || v === "") return "Not provided";
    return String(v);
  };
  const getRelationDisplay = (code?: string) => {
    const map: Record<string, string> = {
      "1": "S/O",
      "2": "D/O",
      "3": "W/O",
      "4": "H/O",
    };
    return map[code || ""] || "Not provided";
  };

  const maskAadhaar = (v?: string) =>
    v && v.length === 12 ? `XXXX-XXXX-${v.slice(-4)}` : show(v);

  const display = React.useMemo(() => ({
    appl_type: show(form.appl_type),
    applicant_name: show(form.applicant_name),
    name_in_local_lang: show(form.name_in_local_language),
    swdh_name: show(form.swdh_name),
    so_wo_do_ho: show(form.so_wo_do_ho),
    gender: show(form.gender),
    caste_code: show(form.caste_code),
    income: show(form.income),
    email_id: show(form.email_id),
    applicant_age: form.applicant_age
      ? `${form.applicant_age}`
      : "Not provided",
    aadhaar_no: maskAadhaar(form.aadhaar_no),
    category_code: show(form.category_code),

    state_name: show(form.state_name),
    district_name: show(form.district_name),
    mandal_name: show(form.mandal_name),
    panchayat_name: show(form.panchayat_name),
    village_name: show(form.village_name),
    habitation_name: show(form.habitation_name),
    street_location: show(form.street_location),
    h_no: show(form.h_no),
    pin_code: show(form.pin_code),
    mobile_no: show(form.mobile_no),

    bank_name: show(form.bank_name),
    branch_name: show(form.branch_name),
    branch_ECS_code: show(form.branch_ECS_code),
    account_no: show(form.account_no),
 
    land_area_own: `${show(form.land_area_own)}`,
    survey_no: show(form.survey_no),
    dept_name: show(form.dept_name),
    year_main: show(form.year_main),
    ll_district_code: show(form.ll_district_code),
    ll_mandal_code: show(form.ll_mandal_code),
    ll_panchayat_code: show(form.ll_panchayat_code),
    ll_village_code: show(form.ll_village_code),
    sameAsAboveAddress: form.sameAsAboveAddress ? "Yes" : "No",
  }), [form]);

  const checkForDuplicates = async () => {
    const applicantName = form.applicant_name;
    const guardianName = form.swdh_name;
    // console.log("Payload: ", form)
    if (!applicantName || !guardianName) {
      Alert.alert(
        "Missing Information",
        "Applicant Name and Guardian Name are required."
      );
      return;
    }

    try {
      setIsChecking(true);
      setShowDuplicates(false);
      setDuplicates([]);

      const stateCode = "08"; // or fetch from context if dynamic

      const url = `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/GetExistingApplications?kon=${stateCode}&applicantName=${encodeURIComponent(applicantName)}&swdhName=${encodeURIComponent(guardianName)}`;

      const res = await fetch(url);

      if (!res.ok) throw new Error("Network error");

      const data = await res.json();

      setDuplicates(data || []);
      setShowDuplicates(true);
    } catch (err) {
      Alert.alert("Error", "Failed to check duplicates.");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <View style={{ backgroundColor: theme.background }}>
      <View style={styles.container}>

        <Text style={[styles.title, { color: theme.primary }]}>Review Your Information</Text>

        {/* PERSONAL INFO */}
        <Section title="Personal Information" onEdit={() => onEdit(0)} theme={theme} >
          <Item theme={theme} label="Application Type" value={display.appl_type} />
          <Item theme={theme} label="Applicant Name" value={display.applicant_name} />
          <Item theme={theme} label="Name in Local Language" value={display.name_in_local_lang} />
          <Item theme={theme} label="Relation Name" value={display.swdh_name} />
          <Item theme={theme} label="Relation Type" value={getRelationDisplay(display.so_wo_do_ho)} />
          <Item theme={theme} label="Gender" value={display.gender} />
          <Item theme={theme} label="Social status" value={display.caste_code} />
          <Item theme={theme} label="Income" value={display.income} />
          <Item theme={theme} label="Email" value={display.email_id} />
          <Item theme={theme} label="Age" value={display.applicant_age ? `${display.applicant_age} Years` : "Not provided"} />
          <Item theme={theme} label="Aadhaar" value={maskAadhaar(form.aadhaar_no)} />
          <Item theme={theme} label="Category" value={display.category_code} />
        </Section>

        {/* ADDRESS INFO */}
        <Section title="Address Information" onEdit={() => onEdit(1)} theme={theme} >
          <Item theme={theme} label="State" value={display.state_name} />
          <Item theme={theme} label="District" value={display.district_name} />
          <Item theme={theme} label="Mandal" value={display.mandal_name} />
          <Item theme={theme} label="Panchayat" value={display.panchayat_name} />
          <Item theme={theme} label="Village" value={display.village_name} />
          <Item theme={theme} label="Habitation" value={display.habitation_name} />
          <Item theme={theme} label="Street" value={display.street_location} />
          <Item theme={theme} label="House no" value={display.h_no} />
          <Item theme={theme} label="Pin code" value={display.pin_code} />
          <Item theme={theme} label="Mobile No" value={display.mobile_no} />
        </Section>

        {/* BANK INFO */}
        <Section title="Bank Information" onEdit={() => onEdit(2)} theme={theme} >
          <Item theme={theme} label="Bank Name" value={display.bank_name} />
          <Item theme={theme} label="Branch Name" value={display.branch_name} />
          <Item theme={theme} label="IFSC code" value={display.branch_ECS_code} />
          <Item theme={theme} label="Account No" value={display.account_no} />
        </Section>

        {/* LAND INFO */}
        <Section title="Land Details" onEdit={() => onEdit(3)} theme={theme} >
          <Item theme={theme} label="Financial Year" value={display.year_main} />
          <Item theme={theme} label="Department" value={display.dept_name} />
          <Item theme={theme} label="Land Area" value={`${display.land_area_own} Ha`} />
          <Item theme={theme} label="Survey No" value={display.survey_no} />
          <Item theme={theme} label="Same Address as above" value={display.sameAsAboveAddress} />
        </Section>

        <Section title="Check for Duplicate Registration" theme={theme}>
          <Pressable
            onPress={checkForDuplicates}
            disabled={isChecking}
            style={[
              styles.btnPrimary,
              {
                backgroundColor: isChecking
                  ? theme.border
                  : theme.primary,
              },
            ]}
          >
            <Text style={{ color: "#fff", fontWeight: "600" }}>
              {isChecking ? "Checking..." : "Check For Duplicates"}
            </Text>
          </Pressable>
        </Section>

        {showDuplicates && (
          <View
            style={[
              styles.section,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            {duplicates.length > 0 ? (
              <>
                <Text
                  style={{
                    fontWeight: "bold",
                    marginBottom: 10,
                    color: theme.primary,
                  }}
                >
                  Existing Applications Found:
                </Text>

                {duplicates.map((app, index) => (
                  <View
                    key={index}
                    style={{
                      padding: 10,
                      marginBottom: 10,
                      borderRadius: 6,
                      backgroundColor: theme.inputBg,
                    }}
                  >
                    <Text>Application No: {app.appl_reg_no}</Text>
                    <Text>Applicant: {app.applicant_name}</Text>
                    <Text>
                      Relation: {getRelationDisplay(app.so_wo_do_ho)} {app.swdh_name}
                    </Text>
                  </View>
                ))}
              </>
            ) : (
              <Text style={{ color: theme.text }}>
                No duplicate applications found.
              </Text>
            )}
          </View>
        )}

        {/* DECLARATION */}
        <View
          style={[
            styles.declaration,
            {
              backgroundColor: theme.inputBg,
              borderColor: theme.border,
            },
          ]}
        >
          <Text
            style={[
              styles.declarationTitle,
              { color: theme.primary },
            ]}
          >
            Declaration
          </Text>

          <Text
            style={[
              styles.declarationText,
              { color: theme.text },
            ]}
          >
            I hereby declare that the information provided is true and correct.
          </Text>

          <Pressable
            onPress={() => setAccepted(!accepted)}
            style={styles.checkboxRow}
          >
            <View
              style={[
                styles.checkbox,
                {
                  borderColor: theme.border,
                },
                accepted && { backgroundColor: theme.primary },
              ]}
            />
            <Text style={{ color: theme.text }}>
              I accept the terms and conditions
            </Text>
          </Pressable>
        </View>


        {/* ACTIONS */}
        <View style={styles.actions}>
          <Pressable
            style={[
              styles.btnSecondary,
              {
                backgroundColor: theme.border,
              },
            ]}
            onPress={onBack}
            disabled={!isSubmitting}
          >
            <Text style={{ color: theme.text, fontWeight: "600" }}>
              Back
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.btnPrimary,
              {
                backgroundColor:
                  accepted && !isSubmitting
                    ? theme.primary
                    : theme.border,
              },
            ]}
            disabled={!accepted || isSubmitting || duplicates.length > 0}
            onPress={onSubmit}
          >
            <Text
              style={{
                color:
                  accepted && !isSubmitting
                    ? "#fff"
                    : theme.placeholder,
                fontWeight: "bold",
              }}
            >
              {isSubmitting ? "Submitting..." : "Submit Application"}
            </Text>
          </Pressable>
        </View>

      </View>
    </View>
  )
})

/* ---------- REUSABLE ---------- */

const Section = React.memo(function Section({
  title,
  onEdit,
  children,
  theme,
}: {
  title: string;
  onEdit?: () => void;
  children: React.ReactNode;
  theme: ThemeType;
}) {
  return (
    <View
      style={[
        styles.section,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>
          {title}
        </Text>

        {onEdit && (
          <Pressable onPress={onEdit}>
            <Text style={{ color: theme.accent, fontWeight: "600" }}>
              Edit
            </Text>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  )
}
);

const Item = React.memo(
  function Item({
    label,
    value,
    theme,
  }: {
    label: string;
    value: string;
    theme: ThemeType;
  }) {
    return (
      <View style={styles.item}>
        <Text style={[styles.label, { color: theme.placeholder }]}>
          {label}
        </Text>
        <Text style={[styles.value, { color: theme.text }]}>
          {value}
        </Text>
      </View>
    )
  })

const styles = StyleSheet.create({
  container: {
    padding: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  section: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
  },
  item: {
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
  },
  value: {
    fontSize: 14,
    fontWeight: "500",
  },
  declaration: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  declarationTitle: {
    fontWeight: "bold",
    marginBottom: 4,
  },
  declarationText: {
    fontSize: 13,
    marginBottom: 8,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    marginRight: 8,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },
  btnSecondary: {
    padding: 12,
    borderRadius: 10,
  },
  btnPrimary: {
    padding: 12,
    borderRadius: 10,
  },
});
