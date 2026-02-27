import { ThemeType } from "@/theme/colors";
import { Picker } from "@react-native-picker/picker";
import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useTheme } from "./serviceFolder/ThemeContext";
import { useApplicationForm } from "./context/ApplicationFormContext";

export default function MFMBModal({ onComplete }: any) {
    const { theme } = useTheme();
    const [mfmbInput, setMfmbInput] = useState("");
    const [selectedScheme, setSelectedScheme] = useState("");
    const [mfmbError, setMfmbError] = useState("");
    const [isMfmbValid, setIsMfmbValid] = useState(false);
    const [farmerData, setFarmerData] = useState<any>(null);
    const { updateFields } = useApplicationForm();

    const handleNext = () => {
        if (!mfmbInput && !selectedScheme) {
            setMfmbError("Enter MFMB ID or select scheme");
            return;
        }

        if (mfmbInput && !isMfmbValid) {
            setMfmbError("Invalid MFMB ID");
            return;
        }

        updateFields({
            uniqueid2: mfmbInput || "",
            scheme_nonmfmb: selectedScheme || "",
        });
        console.log(selectedScheme)
        onComplete();
    };

    const validateMfmb = async (value: string) => {
        if (value.length < 8) return;

        try {
            const res = await fetch(
                `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/EKharid/GetFarmerDetailMBBY?mfmb=${value}`
            );
            const data = await res.json();

            const farmer = data?.Payload?.Table?.[0];

            if (farmer) {
                setIsMfmbValid(true);
                setMfmbError("");
                setFarmerData({
                    applicant_name: farmer.NameEng || "",
                    swdh_name: farmer.FNameEng || "",
                    name_in_local_language: farmer.NameHindi || "",
                    uniqueid1: farmer.PPPID?.toString() || "",
                    uniqueid2: farmer.FarmerID?.toString() || "",
                });
            } else {
                setIsMfmbValid(false);
                setFarmerData(null);
                setMfmbError("Invalid MFMB ID");
            }
        } catch {
            setFarmerData(null);
            setMfmbError("Error validating MFMB");
        }
    };

    return (
        <Modal visible transparent animationType="fade">
            <View style={styles.overlay}>
                <View style={[styles.content, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <Text style={[{ color: theme.text }, styles.title]}>Enter MFMB ID</Text>

                    <Input
                        value={mfmbInput}
                        onChange={(v) => {
                            const cleaned = v.replace(/[^0-9]/g, "").slice(0, 8);
                            setMfmbInput(cleaned);

                            if (cleaned.length === 8) {
                                validateMfmb(cleaned);
                            }
                        }}
                        theme={theme}
                    />
                    {mfmbError ? <Text style={{ color: 'red' }}>{mfmbError}</Text> : null}

                    <Text style={[styles.label, { color: theme.text, paddingBottom: 5 }]}>Select Scheme (Optional)</Text>
                    <PickerBox
                        value={selectedScheme}
                        onChange={(v: any)=>setSelectedScheme(v)}
                        items={[
                            ["", "-- Select Scheme --"],
                            ["561100", "Bee-keeping"],
                            ["571301", "Onion Storage"],
                            ["571300", "PHM Components"],
                            ["562200", "Mushroom Projects"],
                            ["561906", "Mushroom Trays"],
                            ["C20101", "Silk Samagra"]
                        ]}
                        theme={theme}
                    />

                    <Pressable style={styles.modalButton} onPress={handleNext}>
                        <Text style={styles.modalButtonText}>Next</Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
}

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
            placeholder="Enter MFMB ID"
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

const styles = StyleSheet.create({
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
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    content: {
        width: "80%",
        borderRadius: 10,
        padding: 20,
        borderWidth: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 15,
    },
    label: {
        fontSize: 14,
        marginTop: 10,
    },
    modalButton: {
        marginTop: 20,
        backgroundColor: "#4CAF50",
        paddingVertical: 10,
        borderRadius: 5,
        alignItems: "center",
    },
    modalButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
});