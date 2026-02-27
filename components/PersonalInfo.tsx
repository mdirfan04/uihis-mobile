import { ThemeType } from "@/theme/colors";
import { Picker } from "@react-native-picker/picker";
import React, { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useApplicationForm } from "./context/ApplicationFormContext";
import { useTheme } from "./serviceFolder/ThemeContext";
/* ---------------- REQUIRED FIELDS ---------------- */
const REQUIRED_PERSONAL_FIELDS = [
    "applicantType",
    "applicantCategory",
    "socialStatus",
    "applicantName",
    "relationType",
    "relationName",
    "qualification",
    "gender",
    "age",
    "email",
    "income",
    "aadhaar",
] as const;
const initialForm = {
    applicantType: "",
    applicantCategory: "",
    socialStatus: "",
    applicantName: "",
    localName: "",
    relationType: "",
    relationName: "",
    qualification: "",
    gender: "",
    age: "",
    email: "",
    income: "",
    aadhaar: "",
    rationCard: "",
    voterId: "",
    kisanCard: "",
    pan: "",
    ppp: "",
    mfmb: "",
};

function validateAadhaar(aadhaar: string): boolean {
    if (!/^[2-9][0-9]{11}$/.test(aadhaar)) return false;

    const d = [
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
        [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
        [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
        [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
        [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
        [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
        [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
        [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
        [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
    ];

    const p = [
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
        [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
        [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
        [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
        [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
        [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
        [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
    ];

    let c = 0;
    const reversed = aadhaar.split('').reverse();

    for (let i = 0; i < reversed.length; i++) {
        c = d[c][p[i % 8][parseInt(reversed[i], 10)]];
    }

    return c === 0;
}

const PersonalInfo = memo(forwardRef(function PersonalInfo({
    initialValue,
    onValidityChange,
}: {
    initialValue?: Partial<typeof initialForm>;
    onValidityChange: (valid: boolean) => void;
}, ref) {

    const { updateFields } = useApplicationForm();
    // const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    console.log("personal info rendered")

    /* ---------------- FORM STATE ---------------- */
    const [form, setForm] = useState(initialForm);
    const loadedRef = useRef(false);

    /* ---------------- MASTER DATA ---------------- */
    const [applicantTypes, setApplicantTypes] = useState<[string, string][]>([]);
    const [categories, setCategories] = useState<[string, string][]>([]);
    const [castes, setCastes] = useState<[string, string][]>([]);
    const [qualifications, setQualifications] = useState<[string, string][]>([]);
    const lastValidRef = useRef<boolean | null>(null);
    const [aadhaarError, setAadhaarError] = useState("");
    const { theme } = useTheme();

    useImperativeHandle(
        ref,
        () => ({
            commit() {
                const f = form;

                const findLabel = (
                    list: [string, string][],
                    value: string
                ) => list.find(([val]) => val === value)?.[1] || "";

                updateFields({
                    appl_type: f.applicantType,
                    appl_type_name: findLabel(applicantTypes, f.applicantType),
                    category_code: f.applicantCategory,
                    category_name: findLabel(categories, f.applicantCategory),
                    caste_code: f.socialStatus,
                    caste_name: findLabel(castes, f.socialStatus),
                    applicant_name: f.applicantName,
                    name_in_local_language: f.localName,
                    so_wo_do_ho: f.relationType,
                    swdh_name: f.relationName,
                    qualification_code: f.qualification,
                    gender: f.gender,
                    applicant_age: parseInt(String(f.age), 10) || 0,
                    email_id: f.email,
                    income: f.income,
                    aadhaar_no: f.aadhaar,
                    ration_no: f.rationCard,
                    ellection_no: f.voterId,
                    kissan_card_no: f.kisanCard,
                    pan_card_no: f.pan,
                    uniqueid1: f.ppp,
                    uniqueid2: f.mfmb,
                });
            },
        }),
        [form, applicantTypes, categories, castes, qualifications, updateFields]
    );

    const validate = useCallback(() => {
        const f = form;

        const valid =
            REQUIRED_PERSONAL_FIELDS.every(
                k => f[k]?.toString().trim().length > 0
            ) &&
            !aadhaarError;

        if (valid !== lastValidRef.current) {
            lastValidRef.current = valid;
            onValidityChange(valid);
        }
    }, [form, aadhaarError, onValidityChange]);

    const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const onUserInput = useCallback(() => {
        if (typingTimer.current) clearTimeout(typingTimer.current);

        typingTimer.current = setTimeout(() => {
            validate();
        }, 600);
    }, [validate]);

    const updateField = useCallback(
        (key: keyof typeof initialForm, value: string) => {
            setForm(prev => ({
                ...prev,
                [key]: value || "",
            }));
            onUserInput();
        },
        [onUserInput]
    );

    useEffect(() => {
        if (loadedRef.current) return;
        loadedRef.current = true;
        let isMounted = true;

        const safeFetch = async (
            url: string,
            mapFn: (d: any) => [string, string]
        ) => {
            try {
                const res = await fetch(url);
                const text = await res.text();

                if (!text?.trim()) return [];

                const json = JSON.parse(text);
                const list = Array.isArray(json)
                    ? json
                    : json.Table || json.data || json.Result || [];

                return list.map(mapFn);
            } catch {
                return [];
            }
        };

        const loadMasterData = async () => {
            const [t, c, s, q] = await Promise.all([
                safeFetch(
                    "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getApplicantTypes?kon=08",
                    d => [d.type_code, d.type_name]
                ),
                safeFetch(
                    "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/GetCategories?kon=08",
                    d => [d.category_code, d.category_name]
                ),
                safeFetch(
                    "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/GetCaste?kon=08",
                    d => [d.caste_code, d.caste_name]
                ),
                safeFetch(
                    "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/GetEduQualification?kon=08",
                    d => [d.qualification_code, d.qualification_name]
                ),
            ]);

            if (isMounted) {
                setApplicantTypes(t);
                setCategories(c);
                setCastes(s);
                setQualifications(q);
            }
        };

        loadMasterData();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        if (!initialValue) return;

        setForm({
            ...initialForm,
            ...initialValue,
        });
    }, [initialValue]);

    useEffect(() => {
        validate();
    }, [form, validate]);

    useEffect(() => {
        return () => {
            if (typingTimer.current) clearTimeout(typingTimer.current);
        };
    }, []);

    const onAadhaarChange = (text: string) => {
        const cleaned = text.replace(/[^0-9]/g, "").slice(0, 12);

        setForm(prev => ({
            ...prev,
            aadhaar: cleaned,
        }));

        if (cleaned.length === 12) {
            const isValid = validateAadhaar(cleaned);
            setAadhaarError(isValid ? "" : "Invalid Aadhaar number");
        } else {
            setAadhaarError("");
        }

        onUserInput();
    };

    /* ---------------- UI ---------------- */

    return (
        <>
            <View
                style={[
                    styles.card,
                    {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                    },
                ]}
            >

                <Text style={[styles.stepTitle, { color: theme.primary }]}>Personal Information / Details</Text>

                <Label text="Applicant Type" theme={theme} />
                <PickerBox
                    value={form.applicantType || ""}
                    onChange={v => updateField("applicantType", v)}
                    items={[["", "-- Select Type --"], ...applicantTypes]}
                    theme={theme}
                />

                <Label text="Applicant Category" theme={theme} />
                <PickerBox
                    value={form.applicantCategory || ""}
                    onChange={v => updateField("applicantCategory", v)}
                    items={[["", "-- Select Category --"], ...categories]}
                    theme={theme}
                />

                <Label text="Social Status" theme={theme} />
                <PickerBox
                    value={form.socialStatus || ""}
                    onChange={v => updateField("socialStatus", v)}
                    items={[["", "-- Select Caste --"], ...castes]}
                    theme={theme}
                />

                <Label text="Applicant Name" theme={theme} />
                <Input value={form.applicantName || ""} onChange={v => updateField("applicantName", v)} theme={theme} />

                <Label text="Name in Local Language" optional theme={theme} />
                <Input value={form.localName || ""} onChange={v => updateField("localName", v)} theme={theme} />

                <Label text="Relation Type" theme={theme} />
                <PickerBox
                    value={form.relationType || ""}
                    onChange={v => updateField("relationType", v)}
                    items={[
                        ["", "-- Select Relation --"],
                        ["1", "S/O"],
                        ["2", "D/O"],
                        ["3", "W/O"],
                        ["4", "H/O"],
                    ]}
                    theme={theme}
                />

                <Label text="Relation Name" theme={theme} />
                <Input value={form.relationName || ""} onChange={v => updateField("relationName", v)} theme={theme} />

                <Label text="Educational Qualification" theme={theme} />
                <PickerBox
                    value={form.qualification || ""}
                    onChange={v => updateField("qualification", v)}
                    items={[["", "-- Select Qualification --"], ...qualifications]}
                    theme={theme}
                />

                <Label text="Gender" theme={theme} />
                <PickerBox
                    value={form.gender || ""}
                    onChange={v => updateField("gender", v)}
                    items={[
                        ["", "-- Select Gender --"],
                        ["M", "Male"],
                        ["F", "Female"],
                        ["O", "Other"],
                    ]}
                    theme={theme}
                />

                <Label text="Age (in Years)" theme={theme} />
                <Input value={form.age || ""} onChange={v => updateField("age", v)} keyboard="numeric" theme={theme} />

                <Label text="Email ID" theme={theme} />
                <Input value={form.email || ""} onChange={v => updateField("email", v)} theme={theme} />

                <Label text="Income Per Annum" theme={theme} />
                <Input value={form.income || ""} onChange={v => updateField("income", v)} keyboard="numeric" theme={theme} />

                <Label text="Aadhaar No" theme={theme} />
                <TextInput
                    value={form.aadhaar || ""}
                    keyboardType="numeric"
                    maxLength={12}
                    onChangeText={onAadhaarChange}
                    style={[
                        styles.input,
                        {
                            backgroundColor: theme.inputBg,
                            borderColor: theme.border,
                            color: theme.text,
                        },
                    ]}
                    placeholderTextColor={theme.placeholder}
                />

                <Label text="Ration Card No" optional theme={theme} />
                <Input value={form.rationCard || ""} onChange={v => updateField("rationCard", v)} theme={theme} />

                <Label text="Voter Card No" optional theme={theme} />
                <Input value={form.voterId || ""} onChange={v => updateField("voterId", v)} theme={theme} />

                <Label text="Kisan Credit Card No" optional theme={theme} />
                <Input value={form.kisanCard || ""} onChange={v => updateField("kisanCard", v)} theme={theme} />

                <Label text="PAN Card No" optional theme={theme} />
                <Input value={form.pan || ""} onChange={v => updateField("pan", v)} theme={theme} />

                <Label text="MFMB No" optional theme={theme} />
                <Input value={form.mfmb || ""} onChange={v => updateField("mfmb", v)} theme={theme} />

                <Label text="PPP ID" optional theme={theme} />
                <Input value={form.ppp || ""} onChange={v => updateField("ppp", v)} theme={theme} />
            </View>
        </>
    );
}
)
)
export default PersonalInfo

/* ---------- SMALL REUSABLE COMPONENTS ---------- */

const Label = React.memo(function Label({ text, optional, theme }: { text: string; optional?: boolean, theme: ThemeType }) {
    return (
        <Text style={[styles.label, { color: theme.text }]}>
            {text}
            {!optional && (
                <Text style={{ color: theme.warning }}> *</Text>
            )}
        </Text>
    )
});

const Input = React.memo(function Input({
    value,
    onChange,
    keyboard = "default",
    max,
    theme
}: {
    value: string;
    onChange: (v: string) => void;
    keyboard?: any;
    max?: number;
    theme: ThemeType;
}) {
    const inputStyle = React.useMemo(
        () => [
            styles.input,
            {
                backgroundColor: theme.inputBg,
                borderColor: theme.border,
                color: theme.text,
            },
        ],
        [theme]
    );
    return (
        <TextInput
            style={[
                inputStyle,
            ]}
            placeholderTextColor={theme.placeholder}
            value={value}
            onChangeText={onChange}
            keyboardType={keyboard}
            maxLength={max}
        />
    )
});

const PickerBox = React.memo(function PickerBox({
    value,
    onChange,
    items,
    theme,
}: {
    value: string;
    onChange: (v: string) => void;
    items: [string, string][];
    theme: ThemeType;
}) {
    return (
        <View
            style={[
                styles.pickerWrapper,
                {
                    backgroundColor: theme.inputBg,
                    borderColor: theme.border,
                },
            ]}
        >
            <Picker
                selectedValue={value}
                onValueChange={onChange}
                dropdownIconColor={theme.text} // Android arrow color
                style={{
                    color: theme.text, // text color
                }}
            >
                {items.map(([val, label]) => (
                    <Picker.Item
                        key={val}
                        label={label}
                        value={val}
                    //   color={theme.text} // important for Android
                    />
                ))}
            </Picker>
        </View>
    )
});

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
    modalTitle: {
        fontSize: 16,
        fontWeight: "500",
        marginBottom: 15,
        // textAlign: "center",
    },

    modalButton: {
        marginTop: 20,
        backgroundColor: "#0066cc",
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: "center",
    },

    modalButtonText: {
        color: "#fff",
        fontWeight: "600",
        fontSize: 16,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)", // dark backdrop
        justifyContent: "center",
        alignItems: "center",
    },

    modalContent: {
        width: "90%",
        maxWidth: 420,
        borderRadius: 12,
        padding: 20,

        // Shadow (iOS)
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 6,

        // Elevation (Android)
        elevation: 8,
    },
    card: {
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        elevation: 2,
    },

    stepTitle: {
        fontSize: 15,
        fontWeight: "bold",
        marginBottom: 10,
    },
    label: {
        fontSize: 13,
        marginTop: 12,
        marginBottom: 4,
        fontWeight: "500",
    },
    required: {
        // color: "#d32f2f",
    },
    input: {
        borderWidth: 1,
        borderRadius: 6,
        paddingHorizontal: 10,
        paddingVertical: 10,
        fontSize: 14,
    },
    pickerWrapper: {
        borderWidth: 1,
        borderColor: "#cfd8dc",
        borderRadius: 6,
        overflow: "hidden",
    },
});
