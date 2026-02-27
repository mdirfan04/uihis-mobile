import { ThemeType } from "@/theme/colors";
import { Picker } from "@react-native-picker/picker";
import React, { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useApplicationForm } from "./context/ApplicationFormContext";
import { useTheme } from "./serviceFolder/ThemeContext";

type AddressForm = {
    state: string;
    district: string;
    block: string;
    panchayat: string;
    village: string;
    habitation: string;
    houseNo: string;
    streetLocation: string;
    addressInLocalLanguage: string;
    pinCode: string;
    mobile: string;
};
/* ------------------ REQUIRED FIELDS ------------------ */
const REQUIRED = [
    "district",
    "block",
    "panchayat",
    "village",
    "houseNo",
    "streetLocation",
    "pinCode",
] as const;

const INITIAL_FORM: AddressForm = {
    state: "08",
    district: "",
    block: "",
    panchayat: "",
    village: "",
    habitation: "",
    houseNo: "",
    streetLocation: "",
    addressInLocalLanguage: "",
    pinCode: "",
    mobile: "",
};
const AddressInfo = memo(forwardRef(function AddressInfo({
    initialValue,
    onValidityChange,
}: {
    initialValue?: Partial<typeof INITIAL_FORM>;
    onValidityChange?: (valid: boolean) => void;
}, ref) {
    // const { farmer } = useFarmer();
    console.log("addrs info rndrd")
    /* ------------------ LOCAL DRAFT STATE ------------------ */
    const [form, setForm] = useState(initialValue ? { ...INITIAL_FORM, ...initialValue } : INITIAL_FORM);

    const lastValidRef = useRef<boolean | null>(null);
    const { theme } = useTheme();
    const { updateFields } = useApplicationForm();

    /* ------------------ DROPDOWN DATA ------------------ */
    const [districts, setDistricts] = useState<[string, string][]>([]);
    const [blocks, setBlocks] = useState<[string, string][]>([]);
    const [panchayats, setPanchayats] = useState<[string, string][]>([]);
    const [villages, setVillages] = useState<[string, string][]>([]);
    const [loading, setLoading] = useState({ dist: false, blk: false, pan: false, vil: false });
    const reqId = useRef({ dist: 0, blk: 0, pan: 0, vil: 0 });
    const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    /* ------------------ FETCHING LOGIC ------------------ */

    // Fetch Districts
    useEffect(() => {
        const id = ++reqId.current.dist;
        setLoading(prev => ({ ...prev, dist: true }));
        fetch("https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getDistricts?kon=08&state_code=08")
            .then(res => res.json())
            .then(data => {
                if (id !== reqId.current.dist) return;
                setDistricts(Array.isArray(data) ? data.map((d: any) => Object.values(d).slice(0, 2) as [string, string]) : []);
            })
            .finally(() => { if (id === reqId.current.dist) setLoading(prev => ({ ...prev, dist: false })); });
    }, []);

    // Fetch Blocks
    useEffect(() => {
        if (!form.district) { setBlocks([]); return; }
        const id = ++reqId.current.blk;
        setLoading(prev => ({ ...prev, blk: true }));
        fetch(`https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getMandals?kon=08&state_code=08&district_code=${form.district}`)
            .then(res => res.json())
            .then(data => {
                if (id !== reqId.current.blk) return;
                setBlocks(Array.isArray(data) ? data.map((d: any) => Object.values(d).slice(0, 2) as [string, string]) : []);
            })
            .finally(() => { if (id === reqId.current.blk) setLoading(prev => ({ ...prev, blk: false })); });
    }, [form.district]);

    // Fetch Panchayats
    useEffect(() => {
        if (!form.block) { setPanchayats([]); return; }
        const id = ++reqId.current.pan;
        setLoading(prev => ({ ...prev, pan: true }));
        fetch(`https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getPanchayats?kon=08&state_code=08&district_code=${form.district}&mandal_code=${form.block}`)
            .then(res => res.json())
            .then(data => {
                if (id !== reqId.current.pan) return;
                setPanchayats(Array.isArray(data) ? data.map((d: any) => Object.values(d).slice(0, 2) as [string, string]) : []);
            })
            .finally(() => { if (id === reqId.current.pan) setLoading(prev => ({ ...prev, pan: false })); });
    }, [form.block, form.district]);

    // Fetch Villages
    useEffect(() => {
        if (!form.panchayat) { setVillages([]); return; }
        const id = ++reqId.current.vil;
        setLoading(prev => ({ ...prev, vil: true }));
        fetch(`https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getVillages?kon=08&state_code=08&district_code=${form.district}&mandal_code=${form.block}&panchayat_code=${form.panchayat}`)
            .then(res => res.json())
            .then(data => {
                if (id !== reqId.current.vil) return;
                setVillages(Array.isArray(data) ? data.map((d: any) => Object.values(d).slice(0, 2) as [string, string]) : []);
            })
            .finally(() => { if (id === reqId.current.vil) setLoading(prev => ({ ...prev, vil: false })); });
    }, [form.panchayat, form.block, form.district]);

    useImperativeHandle(ref, () => ({
        commit() {
            const findLabel = (
                list: [string, string][],
                value: string
            ) => list.find(([val]) => val === value)?.[1] || "";

            updateFields({
                state_name: "HARYANA",
                district_code: form.district,
                district_name: findLabel(districts, form.district),

                mandal_code: form.block,
                mandal_name: findLabel(blocks, form.block),

                panchayat_code: form.panchayat,
                panchayat_name: findLabel(panchayats, form.panchayat),

                village_code: form.village,
                village_name: findLabel(villages, form.village),

                habitation_code: form.habitation,

                h_no: form.houseNo,
                street_location: form.streetLocation,
                address_in_local_language: form.addressInLocalLanguage,
                pin_code: form.pinCode,
                mobile_no: form.mobile,
            });
        },
    }), [
        form,
        districts,
        blocks,
        panchayats,
        villages,
        updateFields
    ]);
    // const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const validate = useCallback(() => {
        const valid = REQUIRED.every(
            k => form[k]?.toString().trim().length > 0
        );

        if (lastValidRef.current !== valid) {
            lastValidRef.current = valid;
            onValidityChange?.(valid);
        }
    }, [form, onValidityChange]);

    const onUserInput = useCallback(() => {
        if (typingTimer.current) clearTimeout(typingTimer.current);
        typingTimer.current = setTimeout(() => {
            validate();
        }, 600);
    }, [validate]);

    /* ------------------ SAFE UPDATE ------------------ */
    const updateText = useCallback((key: keyof AddressForm, val: string) => {
        let value = val;

        if (key === "pinCode") {
            value = val.replace(/[^0-9]/g, "").slice(0, 6);
        }

        if (key === "houseNo") {
            value = val.slice(0, 20);
        }

        setForm(prev => ({
            ...prev,
            [key]: value
        }));

        onUserInput();
    }, [onUserInput]);
    
    const onDistrictChange = useCallback((v: string) => {
        setForm(prev => ({
            ...prev,
            district: v,
            block: "",
            panchayat: "",
            village: ""
        }));

        onUserInput();
    }, [onUserInput]);

    const onBlockChange = useCallback((v: string) => {
        setForm(prev => ({
            ...prev,
            block: v,
            panchayat: "",
            village: ""
        }));

        onUserInput();
    }, [onUserInput]);

    const onPanchayatChange = useCallback((v: string) => {
        setForm(prev => ({ ...prev, panchayat: v, village: "" }));
        onUserInput();
    }, [onUserInput]);

    const onVillageChange = useCallback((v: string) => {
        setForm(prev => ({ ...prev, village: v }));
        onUserInput();
    }, [onUserInput]);

    useEffect(() => {
        return () => {
            if (typingTimer.current) clearTimeout(typingTimer.current);
        };
    }, []);

    useEffect(() => {
        if (initialValue) {
            setForm(prev => ({
                ...prev,
                ...initialValue
            }));
        }
    }, [initialValue]);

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
            <Text style={[styles.stepTitle, { color: theme.primary }]}>Address For Correspondence</Text>

            <Label text="State" theme={theme} />
            <Input value="HARYANA" disabled theme={theme} />

            <Label text="District" theme={theme} />
            <PickerBox
                value={form.district}
                onChange={onDistrictChange}
                items={[["", loading.dist ? "Loading..." : "--Select District--"], ...(districts || [])]}
                theme={theme}
            />

            <Label text="Mandal" theme={theme} />
            <PickerBox
                value={form.block}
                disabled={!form.district || loading.blk}
                onChange={onBlockChange}
                items={[["", loading.blk ? "Loading..." : "--Select Mandal--"], ...(blocks || [])]}
                theme={theme}
            />

            <Label text="Panchayat" theme={theme} />
            <PickerBox
                value={form.panchayat}
                disabled={!form.block || loading.pan}
                onChange={onPanchayatChange}
                items={[["", loading.pan ? "Loading..." : "--Select Panchayat--"], ...(panchayats || [])]}
                theme={theme}
            />

            <Label text="Village" theme={theme} />
            <PickerBox
                value={form.village}
                disabled={!form.panchayat || loading.vil}
                onChange={onVillageChange}
                items={[["", loading.vil ? "Loading..." : "--Select Village--"], ...(villages || [])]}
                theme={theme}
            />

            <Label text="Habitation" optional theme={theme} />
            <PickerBox
                value={form.habitation}
                onChange={v => updateText("habitation", v)}
                items={[
                    ["", "--Select Habitation--"],
                    ["01", "Habitation 1"],
                    ["02", "Habitation 2"],
                    ["03", "Habitation 3"],
                ]}
                theme={theme}
            />

            <Label text="House No" theme={theme} />
            <Input value={form.houseNo} onChange={v => updateText("houseNo", v)} theme={theme}
            />

            <Label text="Street / Location" theme={theme} />
            <Input value={form.streetLocation} onChange={v => { updateText("streetLocation", v) }}
                theme={theme}
            />

            <Label text="Address in Local Language" optional theme={theme} />
            <Input value={form.addressInLocalLanguage} onChange={v => updateText("addressInLocalLanguage", v)}
                theme={theme}
            />

            <Label text="PIN Code" theme={theme} />
            <Input value={form.pinCode} onChange={v => updateText("pinCode", v)} keyboard="numeric"
                theme={theme}
            />

            <Label text="Mobile No" theme={theme} />
            <Input value={form.mobile} theme={theme}
                disabled />
        </View>
    );
}))

export default AddressInfo;

/* ------------------ SMALL COMPONENTS ------------------ */
const Label = React.memo(function Label({
    text,
    optional,
    theme,
}: {
    text: string;
    optional?: boolean;
    theme: ThemeType;
}) {
    return (
        <Text style={[styles.label, { color: theme.text }]}>
            {text}
            {!optional && (
                <Text style={{ color: theme.warning }}> *</Text>
            )}
        </Text>
    )
}
)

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
    const inputStyle = React.useMemo(
        () => [
            styles.input,
            {
                backgroundColor: disabled ? theme.border : theme.inputBg,
                borderColor: theme.border,
                color: theme.text,
            },
        ],
        [theme, disabled]
    );

    return (
        <TextInput
            style={inputStyle}
            placeholderTextColor={theme.placeholder}
            value={value}     // ⭐ IMPORTANT CHANGE
            editable={!disabled}
            keyboardType={keyboard}
            maxLength={max}
            onChangeText={onChange}
        />
    );
});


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
                        key={`${val}-${label}`}
                        label={label}
                        value={val}
                    //   color={theme.text}
                    />
                ))}
            </Picker>
        </View>
    )
})


/* ------------------ STYLES ------------------ */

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
function updaFields(form: AddressForm) {
    throw new Error("Function not implemented.");
}

