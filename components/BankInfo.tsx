import { View, Text, TextInput } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { useTheme } from "./serviceFolder/ThemeContext";
import { ThemeType } from "@/theme/colors";
import { useApplicationForm } from "./context/ApplicationFormContext";

/* Required fields (Angular parity) */
const REQUIRED_FIELDS = [
  "district",
  "bankName",
  "branchName",
  "ifscCode",
  "accountNo",
] as const;

const form = {
  state: "08",
  district: "",
  bankName: "",
  branchName: "",
  ifscCode: "",
  accountNo: "",
}

const BankInfo = forwardRef(function BankInfo({
  onValidityChange,
  initialValue
}: {
  onValidityChange?: (valid: boolean) => void;
  initialValue?: Partial<typeof form>;
}, ref) {
  /* ---------------- HOOKS FIRST ---------------- */
  const [form, setForm] = useState({
    state: "08",
    district: "",
    bankName: "",
    branchName: "",
    ifscCode: "",
    accountNo: "",
  });

  const lastValidRef = useRef<boolean | null>(null);
  const { theme } = useTheme();
  const { updateFields } = useApplicationForm();

  const [banks, setBanks] = useState<[string, string][]>([]);
  const [loadingBanks, setLoadingBanks] = useState(false);
  const [districts, setDistricts] = useState<[string, string][]>([]);
  const [branches, setBranches] = useState<[string, string][]>([]);
  // const [ifsc, setifsc] = useState<string>("")
  const [loadingBranch, setLoadingBranch] = useState(false);
  const [loadingDistrict, setLoadingDistrict] = useState(false);
  const [loadingifsc, setLoadingifsc] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialValue) {
      setForm(prev => ({
        ...prev,
        ...initialValue
      }));
    }
  }, [initialValue]);

  const onBankChange = useCallback((v: string) => {
    setForm(prev => ({
      ...prev,
      bankName: v,
      branchName: "",
      ifscCode: ""
    }));
  }, []);

  const onBranchChange = useCallback((v: string) => {
    setForm(prev => ({
      ...prev,
      branchName: v,
      ifscCode: ""
    }));
  }, []);

  const onDistrictChange = useCallback((v: string) => {
    setForm(prev => ({
      ...prev,
      district: v,
      bankName: "",
      branchName: "",
      ifscCode: ""
    }));
  }, []);

  useEffect(() => {

    if (!form.bankName || !form.district) {
      setBranches([]);
      return;
    }

    const controller = new AbortController();
    setLoadingBranch(true);

    fetch(
      `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getBranches?kon=08&bank_code=${form.bankName}&district=${form.district}&state_code=08`,
      { signal: controller.signal }
    )
      .then(res => res.json())
      .then(data => {
        if (!controller.signal.aborted) {
          const list = data.map((d: any) => [d.branch_code, d.branch_name]);
          setBranches(list);
        }
      })
      .catch(() => !controller.signal.aborted && setBranches([]))
      .finally(() => !controller.signal.aborted && setLoadingBranch(false));

    return () => controller.abort();
  }, [form.bankName, form.district]);

  useEffect(() => {
    const controller = new AbortController()
    setLoadingDistrict(true);
    setDistricts([]);
    const fetchData = async () => {
      try {
        await fetch(`https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getDistricts?kon=08&state_code=08`, { signal: controller.signal })
          .then(res => res.json())
          .then(data => {
            if (!controller.signal.aborted) {
              const list = data.map((d: any) => [d.district_code, d.district_name]);
              setDistricts(list);
            }
          })
          .catch(() => !controller.signal.aborted && setDistricts([]))
          .finally(() => !controller.signal.aborted && setLoadingDistrict(false));
        // console.log(districts)
      }

      catch (error) {
        console.log(error);
        setError("Network error");
      }
    }
    fetchData()

  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingBanks(true);

    fetch(
      "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getBanks?kon=08",
      { signal: controller.signal }
    )
      .then(res => res.json())
      .then(data => {
        if (!controller.signal.aborted) {
          const list = data.map((b: any) => [
            b.bank_code,
            b.bank_name,
          ]);
          setBanks(list);
        }
      })
      .catch(() => !controller.signal.aborted && setBanks([]))
      .finally(() => !controller.signal.aborted && setLoadingBanks(false));

    return () => controller.abort();
  }, []);


  useEffect(() => {
    if (!form.branchName || !form.bankName || !form.district) return;

    const controller = new AbortController();
    setLoadingifsc(true);

    fetch(
      `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getIFSCcodes?kon=08&bank_code=${form.bankName}&branch_code=${form.branchName}&state_code=08&district_code=${form.district}`,
      { signal: controller.signal }
    )
      .then(res => res.text())
      .then(text => {
        if (!controller.signal.aborted) {
          setForm(prev => ({
            ...prev,
            ifscCode: text.trim()
          }));
        }
      })
      .finally(() => !controller.signal.aborted && setLoadingifsc(false));

    return () => controller.abort();
  }, [form.branchName, form.bankName, form.district]);

  useImperativeHandle(
    ref,
    () => ({
      commit() {
        const findLabel = (list: [string, string][], value: string) =>
          list.find(([val]) => val === value)?.[1] || "";

        updateFields({
          bank_code: form.bankName,
          bank_name: findLabel(banks, form.bankName),

          branch_code: form.branchName,
          branch_name: findLabel(branches, form.branchName),

          branch_ECS_code: form.ifscCode,
          account_no: form.accountNo,
        });
      },
    }),
    [form, banks, branches, updateFields]
  );
  
  const validate = useCallback(() => {
    const f = form;

    const requiredValid =
      f.district &&
      f.bankName &&
      f.branchName &&
      f.ifscCode &&
      f.accountNo;

    const ifscValid = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(f.ifscCode);
    const accountValid = /^[0-9]{9,18}$/.test(f.accountNo);

    const valid = requiredValid && ifscValid && accountValid || (!f.district && !f.bankName && !f.branchName && !f.ifscCode && !f.accountNo);

    if (valid !== lastValidRef.current) {
      lastValidRef.current = valid;
      onValidityChange?.(valid);
    }
  }, [form, onValidityChange]);

  useEffect(() => {
    validate();
  }, []);

  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onUserInput = useCallback(() => {
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(validate, 400);
  }, [validate]);

  const update = useCallback(
    (key: keyof typeof form, value: string) => {
      if (key === "accountNo") {
        value = value.replace(/[^0-9]/g, "").slice(0, 18);
      }
      setForm(prev => ({
        ...prev,
        [key]: value || ""
      }));
      onUserInput();
    },
    [onUserInput]
  );

  /* ---------------- UI ---------------- */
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
      <Text style={[styles.stepTitle, { color: theme.primary }]}>Bank Information / Details</Text>

      {/* State (disabled) */}
      <Label text="State" theme={theme} />
      <Input value="HARYANA" disabled theme={theme} />

      {/* District */}
      <Label text="District" theme={theme} />
      <PickerBox
        value={form.district}
        onChange={onDistrictChange}
        items={[
          ["", loadingDistrict ? "Loading districts..." : "--Select District--"],
          ...districts,
        ]}
        theme={theme}
      />

      {/* Bank Name */}
      <Label text="Bank Name" theme={theme} />
      <PickerBox
        value={form.bankName}
        onChange={onBankChange}
        items={banks}
        theme={theme}
      />

      {/* Branch Name */}
      <Label text="Branch Name" theme={theme} />
      <PickerBox
        value={form.branchName}
        disabled={!form.bankName || loadingBranch}
        onChange={onBranchChange}
        items={[
          [
            "",
            loadingBranch ? "Loading branches..." : "--Select Branch--",
          ],
          ...branches,
        ]}
        theme={theme}
      />

      {/* IFSC */}
      <Label text="IFSC Code" theme={theme} />
      <Input
        value={form.ifscCode}
        onChange={v => update("ifscCode", v)}
        max={15}
        disabled
        theme={theme}
      />

      {/* Account No */}
      <Label text="Account Number" theme={theme} />
      <Input
        value={form.accountNo}
        onChange={v => update("accountNo", v)}
        max={20}
        keyboard="numeric"
        theme={theme}
      />
    </View>
  );
})

export default BankInfo;


const Label = React.memo(function Label({
  text,
  theme,
}: {
  text: string;
  theme: ThemeType;
}) {
  return (
    <Text style={[styles.label, { color: theme.text }]}>
      {text}
      <Text style={{ color: theme.warning }}> *</Text>
    </Text>
  )
})


const Input = React.memo(function Input({
  value,
  onChange,
  keyboard = "default",
  max,
  disabled,
  theme,
}: {
  value: string;
  onChange?: (v: string) => void;
  keyboard?: any;
  max?: number;
  disabled?: boolean;
  theme: ThemeType;
}) {
  return (
    <TextInput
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
      defaultValue={value}
      editable={!disabled}
      keyboardType={keyboard}
      maxLength={max}
      onChangeText={onChange}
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
});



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
