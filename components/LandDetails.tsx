import { ThemeType } from "@/theme/colors";
import { Picker } from "@react-native-picker/picker";
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useApplicationForm } from "./context/ApplicationFormContext";
import { useTheme } from "./serviceFolder/ThemeContext";

type LandValue = {
  year_code: string | undefined;
  spillOverTransactions: boolean;
  financialYear: string;
  department: string;
  specialApplicationType: boolean;

  totalLandArea: string;
  landSurveyNo: string;
  district: string;
  block: string;
  panchayat: string;
  village: string;
  habitation?: string;
  sameAsAboveAddress: boolean;
};

const LandDetails = forwardRef(function LandDetails({
  initialValue,
  addressInfo,
  onValidityChange
}: {
  initialValue: LandValue;
  addressInfo: any;
  onValidityChange?: (valid: boolean) => void;
}, ref) {
  const [errors, setErrors] = useState<any>({});
  const [yearList, setFinancialYears] = useState<[string, string][]>([]);
  const [departmentList, setDepartmentList] = useState<[string, string][]>([]);
  const [districts, setDistricts] = useState<[string, string][]>([]);
  const [blocks, setBlocks] = useState<[string, string][]>([]);
  const [panchayats, setPanchayats] = useState<[string, string][]>([]);
  const [villages, setVillages] = useState<[string, string][]>([]);
  const lastValidRef = useRef<boolean | null>(null);
  const { theme } = useTheme();
  const { updateFields } = useApplicationForm();
  const [form, setForm] = useState<LandValue>({ ...initialValue });
  const selectedYearLabel = useMemo(() => {
    return yearList.find(y => y[0] === form.financialYear)?.[1] || "";
  }, [yearList, form.financialYear]);

  const selectedDeptLabel = useMemo(() => {
    return departmentList.find(d => d[0] === form.department)?.[1] || "";
  }, [departmentList, form.department]);

  const landAreaRegex = /^\d{1,4}(\.\d{1,3})?$/;

  const validate = useCallback(() => {
    const f = form;
    const e: any = {};

    if (!landAreaRegex.test(f.totalLandArea || ""))
      e.totalLandArea = "Invalid land area";

    if (!f.landSurveyNo?.trim())
      e.landSurveyNo = "Survey number required";

    if (!f.sameAsAboveAddress) {
      const requiredFields = ["district", "block", "panchayat", "village"] as const;

      requiredFields.forEach(field => {
        if (!f[field]) {
          e[field] = `Select ${field}`;
        }
      });
    }

    setErrors(e);

    const valid = Object.keys(e).length === 0;

    if (valid !== lastValidRef.current) {
      lastValidRef.current = valid;
      onValidityChange?.(valid);
    }
  }, [form, onValidityChange]);

  useEffect(() => {
    validate();
  }, [validate]);

  const initializedRef = useRef(false);

  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onUserInput = useCallback(() => {
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(validate, 400);
  }, [validate]);

  useImperativeHandle(ref, () => ({
    commit() {
      const useAddress = form.sameAsAboveAddress;
      const findLabel = (
        list: [string, string][],
        value: string
      ) => list.find(([val]) => val === value)?.[1] || "";
      console.log(form.year_code)

      updateFields({
        year_main: form.financialYear,
        dept_name: findLabel(departmentList, form.department),
        year_code: form.year_code,
        dept_code: form.department,
        special_application_type: form.specialApplicationType ? "Y" : "N",
        sameAsAboveAddress: useAddress,
        land_area_own: form.totalLandArea,
        survey_no: form.landSurveyNo,
        ll_district_code: useAddress
          ? addressInfo?.district_code
          : form.district,
        ll_mandal_code: useAddress
          ? addressInfo?.mandal_code
          : form.block,
        ll_panchayat_code: useAddress
          ? addressInfo?.panchayat_code
          : form.panchayat,
        ll_village_code: useAddress
          ? addressInfo?.village_code
          : form.village,
        ll_habitation_code: useAddress
          ? addressInfo?.habitation_code
          : form.habitation,
      });
    }
  }), [form, addressInfo, updateFields]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(
      "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getYears?kon=08",
      { signal: controller.signal }
    )
      .then(res => res.json())
      .then(data => {
        if (controller.signal.aborted) return;

        const mapped = data.map((d: any) => [
          d.year_code,
          d.year_desc
        ]);

        setFinancialYears(mapped);

        if (mapped.length > 0) {
          const lastYearCode = mapped[mapped.length - 1][0];
          // console.log(lastYearCode)

          setForm(prev =>
            prev.financialYear ? prev : {
              ...prev,
              year_code: lastYearCode,
              financialYear: mapped[mapped.length - 1][1]
            }
          );
        }
      })
      .catch(() => { });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetch(
      "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getDepartments?kon=08",
      { signal: controller.signal }
    )
      .then(res => res.json())
      .then(data => {
        if (controller.signal.aborted) return;

        const mapped = data.map((d: any) => [
          d.department_code,
          d.department_name
        ]);

        setDepartmentList(mapped);

        // ✅ Auto select FIRST element
        if (mapped.length > 0) {
          const firstDeptCode = mapped[0][0];

          setForm(prev =>
            prev.department ? prev : {
              ...prev,
              department: firstDeptCode
            }
          );
        }
      })
      .catch(() => { });

    return () => controller.abort();
  }, []);
  /* Fetch districts */
  useEffect(() => {
    const controller = new AbortController()
    fetch(
      "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getDistricts?kon=08&state_code=08",
      { signal: controller.signal }
    )
      .then(res => res.json())
      .then(data => {
        if (!controller.signal.aborted) {
          setDistricts(data.map((d: any) => [d.district_code, d.district_name]));
        }
      }
      )
      .catch(() => { });
    return () => controller.abort();
  }, []);

  /* Fetch blocks */
  useEffect(() => {
    if (!form.district) return;
    setBlocks([]);
    const controller = new AbortController()
    fetch(
      `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getMandals?kon=08&state_code=08&district_code=${form.district}`, { signal: controller.signal }
    )
      .then(res => res.json())
      .then(data => {
        if (!controller.signal.aborted)
          setBlocks(data.map((b: any) => [b.mandal_code, b.mandal_name]))
      }
      )
      .catch(() => { });
    return () => controller.abort();
  }, [form.district]);

  /* Fetch panchayats */
  useEffect(() => {
    if (!form.block) return;
    setPanchayats([]);
    const controller = new AbortController()
    fetch(
      `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getPanchayats?kon=08&state_code=08&district_code=${form.district}&mandal_code=${form.block}`, { signal: controller.signal }
    )
      .then(res => res.json())
      .then(data => {
        if (!controller.signal.aborted)
          setPanchayats(
            data.map((p: any) => [p.panchayat_code, p.panchayat_name])
          )
      }
      ).catch(() => { });
    return () => controller.abort();
  }, [form.block, form.district]);

  /* Fetch villages */
  useEffect(() => {
    if (!form.panchayat || !form.district || !form.block) return;
    setVillages([]);
    const controller = new AbortController()
    fetch(
      `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getVillages?kon=08&state_code=08&district_code=${form.district}&mandal_code=${form.block}&panchayat_code=${form.panchayat}`, { signal: controller.signal }
    )
      .then(res => res.json())
      .then(data => {
        if (!controller.signal.aborted)
          setVillages(
            data.map((v: any) => [v.village_code, v.village_name])
          )
      }
      ).catch(() => { });
    return () => controller.abort();
  }, [form.panchayat, form.block, form.district]);

  const onSameAsAboveToggle = useCallback((checked: boolean) => {
    setForm(prev => ({
      ...prev,
      sameAsAboveAddress: checked
    }));

    onUserInput();
  }, [onUserInput]);

  /* ✅ ONLY place where parent is updated */
  const update = useCallback(
    <K extends keyof LandValue>(key: K, value: LandValue[K]) => {
      if (key === "sameAsAboveAddress") {
        onSameAsAboveToggle(value as boolean);
        return;
      }

      setForm(prev => ({
        ...prev,
        [key]: value
      }));

      onUserInput();
    },
    [onUserInput, onSameAsAboveToggle]
  );

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <Text style={[styles.stepTitle, { color: theme.primary }]}>Land Details</Text>

      <Checkbox
        text="Spillover Transactions"
        checked={form.spillOverTransactions}
        onChange={(v: boolean) => update("spillOverTransactions", v)}
        theme={theme}
      />

      <Label text="Financial Year" theme={theme} />
      {/* <Input
        value={
          yearList.find(y => y[0] === form.financialYear)?.[1] || ""
        }
        disabled
        theme={theme}
      /> */}
      <Input value={form.financialYear || ""} disabled theme={theme} />

      <Label text="Department" theme={theme} />
      {/* <Input
        value={
          departmentList.find(d => d[0] === form.department)?.[1] || ""
        }
        disabled
        theme={theme}
      /> */}
      <Input value={selectedDeptLabel} disabled theme={theme} />

      <Checkbox
        text="Special Application Type"
        checked={form.specialApplicationType}
        onChange={(v: boolean) => update("specialApplicationType", v)}
        theme={theme}
      />

      <Label text="Total Land Area (Ha.)" theme={theme} />
      <Input
        value={form.totalLandArea}
        onChange={v => update("totalLandArea", v)}
        theme={theme}
      />
      {errors.totalLandArea && <Error text={errors.totalLandArea} theme={theme} />}

      <Label text="Survey No" theme={theme} />
      <Input
        value={form.landSurveyNo}
        onChange={v => update("landSurveyNo", v)}
        theme={theme}
      />
      {errors.landSurveyNo && <Error text={errors.landSurveyNo} theme={theme} />}

      <Checkbox
        text="Same as above address"
        checked={form.sameAsAboveAddress}
        onChange={(v: any) => update("sameAsAboveAddress", v)}
        theme={theme}
      />

      <>
        <Label text="District" theme={theme} />

        {form.sameAsAboveAddress ? (
          <Input value={addressInfo?.district} disabled theme={theme} />
        ) : (
          <PickerBox
            value={form.district}
            onChange={v => update("district", v)}
            items={[["", "--Select District--"], ...districts]}
            theme={theme}
          />
        )}

        <Label text="Block" theme={theme} />

        {form.sameAsAboveAddress ? (
          <Input value={addressInfo?.block} disabled theme={theme} />
        ) : (
          <PickerBox
            value={form.block}
            onChange={v => update("block", v)}
            disabled={!form.district}
            items={[["", "--Select Block--"], ...blocks]}
            theme={theme}
          />
        )}


        <Label text="Panchayat" theme={theme} />

        {form.sameAsAboveAddress ? (
          <Input value={addressInfo?.panchayat} disabled theme={theme} />
        ) : (
          <PickerBox
            value={form.panchayat}
            onChange={v => update("panchayat", v)}
            disabled={!form.block}
            items={[["", "--Select Panchayat--"], ...panchayats]}
            theme={theme}
          />
        )}


        <Label text="Village" theme={theme} />

        {form.sameAsAboveAddress ? (
          <Input value={addressInfo?.village} disabled theme={theme} />
        ) : (
          <PickerBox
            value={form.village}
            onChange={v => update("village", v)}
            disabled={!form.panchayat}
            items={[["", "--Select Village--"], ...villages]}
            theme={theme}
          />
        )}

      </>
    </View>
  );
})

export default LandDetails

const Label = ({
  text,
  optional,
  theme,
}: {
  text: string;
  optional?: boolean;
  theme: ThemeType;
}) => (
  <Text style={[styles.label, { color: theme.text }]}>
    {text}
    {!optional && (
      <Text style={{ color: theme.warning }}> *</Text>
    )}
  </Text>
);

const Input = React.memo(function Input({
  value,
  onChange,
  max,
  disabled,
  theme,
}: {
  value: string;
  onChange?: (value: string) => void;
  max?: number;
  disabled?: boolean;
  theme: ThemeType;
}) {
  return (
    <TextInput
      defaultValue={value}
      editable={!disabled}
      maxLength={max}
      onChangeText={onChange}
      style={[
        styles.input,
        {
          backgroundColor: disabled
            ? theme.border
            : theme.inputBg,
          borderColor: theme.border,
          color: theme.text,
        },
      ]}
      placeholderTextColor={theme.placeholder}
    />
  )
})

const PickerBox = React.memo(function PickerBox({
  value,
  onChange,
  items,
  disabled,
  theme,
}: {
  value: string;
  onChange: (v: string) => void;
  items: [string, string][];
  disabled?: boolean;
  theme: ThemeType;
}) {
  return (
    <View
      style={[
        styles.pickerWrapper,
        {
          backgroundColor: theme.inputBg,
          borderColor: theme.border,
          opacity: disabled ? 0.6 : 1,
        },
      ]}
    >
      <Picker
        selectedValue={value}
        onValueChange={onChange}
        enabled={!disabled}
        dropdownIconColor={theme.text}
        style={{ color: theme.text }}
      >
        {items.map(([val, label]) => (
          <Picker.Item
            key={val}
            label={label}
            value={val}
          // color={theme.text}
          />
        ))}
      </Picker>
    </View>
  )
})

const Checkbox = React.memo(function Checkbox({
  text,
  checked,
  onChange,
  disabled,
  theme,
}: any) {
  return (
    <Pressable
      onPress={() => !disabled && onChange(!checked)}
      style={{
        flexDirection: "row",
        alignItems: "center",
        marginVertical: 10,
        opacity: disabled ? 0.6 : 1,
        marginTop: 20
      }}
    >
      <View
        style={{
          width: 20,
          height: 20,
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: checked ? theme.primary : "transparent",
          marginRight: 8,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {checked && <Text style={{ color: "#fff", fontSize: 12 }}>✓</Text>}
      </View>
      <Text style={{ color: theme.text }}>
        {text}
      </Text>
    </Pressable>
  )
})

const Error = React.memo(function Error({ text, theme }: { text: String; theme: ThemeType }) {
  return (
    <Text style={{ color: theme.warning, fontSize: 12, marginTop: 4 }}>
      {text}
    </Text>
  )
})


const Hr = () => <View style={{ height: 1, backgroundColor: "#ccc", marginVertical: 12 }} />;


const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    elevation: 2,
  },

  stepTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
  },

  label: {
    fontSize: 13,
    marginTop: 14,
    marginBottom: 6,
    fontWeight: "500",
  },

  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },

  pickerWrapper: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
  },
});
