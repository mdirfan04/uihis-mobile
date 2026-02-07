import { View, Text, TextInput, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";
import React, { useEffect, useState } from "react";
import useFarmer from "./context/FarmerContext";
import { forwardRef, useImperativeHandle, useRef, memo } from "react";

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

const AddressInfo = memo(forwardRef(function AddressInfo({
    initialValue,
    onValidityChange,
    onChange,
}: {
    initialValue?: Partial<AddressForm>;
    onValidityChange?: (valid: boolean) => void;
    onChange: (data: AddressForm, isValid: boolean) => void;
}, ref) {
    const { farmer } = useFarmer();
    console.log("addrs info rndrd")
    /* ------------------ LOCAL DRAFT STATE ------------------ */
    const [form, setForm] = useState<AddressForm>(() => ({
        state: "08",
        district: initialValue?.district ?? "",
        block: initialValue?.block ?? "",
        panchayat: initialValue?.panchayat ?? "",
        village: initialValue?.village ?? "",
        habitation: initialValue?.habitation ?? "",
        houseNo: initialValue?.houseNo ?? "",
        streetLocation: initialValue?.streetLocation ?? "",
        addressInLocalLanguage: initialValue?.addressInLocalLanguage ?? "",
        pinCode: initialValue?.pinCode ?? "",
    }));

    /* ------------------ INIT FROM PARENT (ONCE) ------------------ */
    const lastValidRef = useRef<boolean | null>(null);

    /* ------------------ DROPDOWN DATA ------------------ */
    const [districts, setDistricts] = React.useState<[string, string][]>([]);
    const [blocks, setBlocks] = React.useState<[string, string][]>([]);
    const [panchayats, setPanchayats] = React.useState<[string, string][]>([]);
    const [villages, setVillages] = React.useState<[string, string][]>([]);

    const [loadingDistrict, setLoadingDistrict] = React.useState(false);
    const [loadingBlock, setLoadingBlock] = React.useState(false);
    const [loadingPanchayat, setLoadingPanchayat] = React.useState(false);
    const [loadingVillage, setLoadingVillage] = React.useState(false);

    /* ------------------ FETCH HELPERS ------------------ */
    const safeFetch = async (
        url: string,
        setter: React.Dispatch<React.SetStateAction<[string, string][]>>,
        loader?: React.Dispatch<React.SetStateAction<boolean>>,
        signal?: AbortSignal
    ) => {
        if (signal?.aborted) return;
        loader?.(true);
        try {
            const res = await fetch(url, { signal });
            const data = await res.json();
            if (!signal?.aborted) {
                const formatted = Array.isArray(data)
                    ? data.map((d: any) => Object.values(d).slice(0, 2))
                    : [];
                setter(formatted as [string, string][]);
            }
        } catch (e) {
            if (!signal?.aborted) setter([]);
        } finally {
            if (!signal?.aborted) loader?.(false);
        }
    };

    /* ------------------ FETCH DISTRICTS ------------------ */
    React.useEffect(() => {
        console.log("distritcs ldng")
        const controller = new AbortController();
        safeFetch(
            "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getDistricts?kon=08&state_code=08",
            setDistricts,
            setLoadingDistrict,
            controller.signal
        );
        return () => controller.abort();
    }, []);

    const onDistrictChange = (v: string) => {
        setForm(prev => ({
            ...prev,
            district: v,
            block: "",
            panchayat: "",
            village: "",
        }));
    };

    const onBlockChange = (v: string) => {
        setForm(prev => ({
            ...prev,
            block: v,
            panchayat: "",
            village: "",
        }));
    };

    const onPanchayatChange = (v: string) => {
        setForm(prev => ({
            ...prev,
            panchayat: v,
            village: "",
        }));
    };


    /* ------------------ FETCH BLOCKS ------------------ */
    React.useEffect(() => {
        if (!form.district) {
            setBlocks([]);
            return;
        };
        console.log("mandals ldng")
        const controller = new AbortController()
        safeFetch(
            `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getMandals?kon=08&state_code=08&district_code=${form.district}`,
            setBlocks,
            setLoadingBlock,
            controller.signal
        );
        return () => controller.abort()
    }, [form.district]);

    /* ------------------ FETCH PANCHAYATS ------------------ */
    React.useEffect(() => {
        if (!form.block) return;
        console.log("panchyts ldng")
        const controller = new AbortController();
        safeFetch(
            `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getPanchayats?kon=08&state_code=08&district_code=${form.district}&mandal_code=${form.block}`,
            setPanchayats,
            setLoadingPanchayat,
            controller.signal
        );
        return () => controller.abort()
    }, [form.block]);

    /* ------------------ FETCH VILLAGES ------------------ */
    React.useEffect(() => {
        if (!form.panchayat) return;
        console.log("villages ldng")
        const controller = new AbortController();
        safeFetch(
            `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getVillages?kon=08&state_code=08&district_code=${form.district}&mandal_code=${form.block}&panchayat_code=${form.panchayat}`,
            setVillages,
            setLoadingVillage,
            controller.signal
        );
        return () => controller.abort()
    }, [form.panchayat]);

    /* ------------------ SAFE UPDATE ------------------ */
    const update = (key: keyof typeof form, val: string) => {
        setForm(prev => ({ ...prev, [key]: val }));
    };

    useImperativeHandle(ref, () => ({
        commit() {
            const valid = REQUIRED.every(k => {
                if (k === "pinCode") return /^\d{6}$/.test(form.pinCode);
                return form[k as keyof AddressForm]?.toString().trim();
            });

            onChange(form, !!valid);
        },
    }));

    useEffect(() => {
        const valid = REQUIRED.every(k => {
            if (k === "pinCode") return /^\d{6}$/.test(form.pinCode || "");
            const val = form[k as keyof AddressForm];
            return val && val.toString().trim().length > 0;
        });

        if (lastValidRef.current !== valid) {
            lastValidRef.current = valid;
            // Pushing to next frame to prevent re-render loop crash
            requestAnimationFrame(() => {
                onValidityChange?.(valid);
            });
        }
    }, [form]);

    /* ------------------ UI ------------------ */
    return (
        <View style={styles.card}>
            <Text style={styles.stepTitle}>Address For Correspondence</Text>

            <Label text="State" />
            <Input value="HARYANA" importantForAutofill="no"
                autoComplete="off"
                textContentType="none"
                disabled />

            <Label text="District" />
            <PickerBox
                value={form.district}
                onChange={onDistrictChange}
                items={[["", loadingDistrict ? "Loading..." : "--Select District--"], ...(districts || [])]}
            />

            <Label text="Mandal" />
            <PickerBox
                value={form.block}
                disabled={!form.district || loadingBlock}
                onChange={onBlockChange}
                items={[["", loadingBlock ? "Loading..." : "--Select Mandal--"], ...(blocks || [])]}
            />

            <Label text="Panchayat" />
            <PickerBox
                value={form.panchayat}
                disabled={!form.block || loadingPanchayat}
                onChange={onPanchayatChange}
                items={[["", loadingPanchayat ? "Loading..." : "--Select Panchayat--"], ...(panchayats || [])]}
            />

            <Label text="Village" />
            <PickerBox
                value={form.village}
                disabled={!form.panchayat || loadingVillage}
                onChange={v => update("village", v)}
                items={[["", loadingVillage ? "Loading..." : "--Select Village--"], ...(villages || [])]}
            />

            <Label text="Habitation" optional />
            <PickerBox
                value={form.habitation}
                onChange={v => update("habitation", v)}
                items={[
                    ["", "--Select Habitation--"],
                    ["01", "Habitation 1"],
                    ["02", "Habitation 2"],
                    ["03", "Habitation 3"],
                ]}
            />

            <Label text="House No" />
            <Input value={form.houseNo} onChange={v => update("houseNo", v)} importantForAutofill="no"
                autoComplete="off"
                textContentType="none"
            />

            <Label text="Street / Location" />
            <Input value={form.streetLocation} onChange={v => { update("streetLocation", v) }}
                importantForAutofill="no"
                autoComplete="off"
                textContentType="none"
            />

            <Label text="Address in Local Language" optional />
            <Input value={form.addressInLocalLanguage} onChange={v => update("addressInLocalLanguage", v)} importantForAutofill="no"
                autoComplete="off"
                textContentType="none"
            />

            <Label text="PIN Code" />
            <Input value={form.pinCode} onChange={v => update("pinCode", v)} keyboard="numeric"
                importantForAutofill="no"
                autoComplete="off"
                textContentType="none"
            />

            <Label text="Mobile No" />
            <Input value={farmer.mobile_no} importantForAutofill="no"
                autoComplete="off"
                textContentType="none"
                disabled />
        </View>
    );
}))

export default AddressInfo;

/* ------------------ SMALL COMPONENTS ------------------ */
const Label = ({ text, optional }: { text: string; optional?: boolean }) => (
    <Text style={styles.label}>
        {text}
        {!optional && <Text style={styles.required}> *</Text>}
    </Text>
);

const Input = ({
    value,
    onChange,
    keyboard = "default",
    max,
    importantForAutofill,
    autoComplete,
    disabled,
    textContentType
}: {
    value: string;
    onChange?: (v: string) => void;
    keyboard?: any;
    max?: number;
    autoComplete: string;
    importantForAutofill: string;
    disabled?: boolean;
    textContentType: string
}) => (
    <TextInput
        style={[styles.input, disabled && { backgroundColor: "#eeeeee" }]}
        value={value}
        editable={!disabled}
        keyboardType={keyboard}
        maxLength={max}
        onChangeText={onChange}
    />
);

const PickerBox = ({
    value,
    onChange,
    items,
    disabled,
}: {
    value: string;
    onChange: (v: string) => void;
    items: [string, string][];
    disabled?: boolean;
}) => (
    <View style={[styles.pickerWrapper, disabled && { opacity: 0.6 }]}>
        <Picker selectedValue={value} onValueChange={onChange} enabled={!disabled}>
            {items.map(([val, label]) => (
                <Picker.Item key={val} label={label} value={val} />
            ))}
        </Picker>
    </View>
);

/* ------------------ STYLES ------------------ */

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        padding: 14,
        borderRadius: 8,
        elevation: 2,
    },
    stepTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#1b5e20",
        marginBottom: 10,
    },
    label: {
        fontSize: 13,
        color: "#333",
        marginTop: 12,
        marginBottom: 4,
        fontWeight: "500",
    },
    required: {
        color: "#d32f2f",
    },
    input: {
        borderWidth: 1,
        borderColor: "#cfd8dc",
        borderRadius: 6,
        paddingHorizontal: 10,
        paddingVertical: 10,
        fontSize: 14,
        backgroundColor: "#f9f9f9",
    },
    pickerWrapper: {
        borderWidth: 1,
        borderColor: "#cfd8dc",
        borderRadius: 6,
        backgroundColor: "#f9f9f9",
        overflow: "hidden",
    },
});