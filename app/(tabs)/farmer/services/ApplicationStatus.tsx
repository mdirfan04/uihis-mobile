import Captcha from "@/components/Captcha";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { generateAcknowledgementPDF } from "@/utils/ackPdf";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useTheme } from "../../../../components/serviceFolder/ThemeContext";
import useFarmer from "@/components/context/FarmerContext";
import { SafeAreaView } from "react-native-safe-area-context";

const generateCaptcha = (length = 5) => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijklmnopqrstuvwxzy23456789";
    return Array.from({ length }, () =>
        chars.charAt(Math.floor(Math.random() * chars.length))
    ).join("");
};

export default function ApplicationAcknowledgement() {
    const [loading, setLoading] = useState(false);
    const [ackData, setAckData] = useState<any[]>([]);
    const [apiError, setApiError] = useState("");
    const [captchaValue, setCaptchaValue] = useState(generateCaptcha());
    const [captchaInput, setCaptchaInput] = useState("");
    const [error, setError] = useState("");
    const [applicantTypeMap, setApplicantTypeMap] = useState<Record<string, string>>({});
    const [categoryMap, setCategoryMap] = useState<Record<string, string>>({});
    const { farmer, updateFarmer } = useFarmer()
    const { theme } = useTheme();

    if (!farmer) {
        return <Text>Loading...</Text>;
    }

    const registrationId = farmer?.appl_reg_no || "";
    const applicantName = farmer?.applicant_name || "";

    const [currentDateTime] = useState(new Date());
    const formatDate = (date: Date) => {
        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
        });
    };


    const refreshCaptcha = () => {
        setCaptchaValue(generateCaptcha());
        setCaptchaInput("");
        setError("");
    };

    const safeJsonFetch = async (url: string) => {
        const res = await fetch(url);
        const text = await res.text();

        if (!text || text.trim().length === 0) {
            console.warn("Empty response from:", url);
            return [];
        }

        try {
            return JSON.parse(text);
        } catch (e) {
            console.error("Invalid JSON from:", url);
            console.error(text);
            return [];
        }
    };

    useEffect(() => {
        const fetchMasters = async () => {
            try {
                const [typeData, catData] = await Promise.all([
                    safeJsonFetch(
                        "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getApplicantTypes?kon=08"
                    ),
                    safeJsonFetch(
                        "https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/GetCategories?kon=08"
                    ),
                ]);

                const typeMap: Record<string, string> = {};
                typeData.forEach((t: any) => {
                    typeMap[t.type_code] = t.type_name;
                });


                const catMap: Record<string, string> = {};
                catData.forEach((c: any) => {
                    catMap[c.category_code] = c.category_name;
                });
                // console.log(catMap)
                setApplicantTypeMap(typeMap);
                setCategoryMap(catMap);

            } catch (err) {
                console.error("Failed to load master data", err);
            }
        };

        fetchMasters();
    }, []);

    // console.log("ouside",categoryMap)

    const onFetch = async () => {
        if (captchaInput.trim().toLocaleUpperCase() !== captchaValue.toLocaleUpperCase()) {
            Alert.alert("Error", "Invalid captcha. Please try again.");
            setError("Invalid captcha. Please try again.");
            refreshCaptcha();
            return;
        }

        if (!farmer.appl_reg_no || farmer.appl_reg_no.length < 10) {
            setApiError("Please enter a valid Registration ID");
            return;
        }

        try {
            setLoading(true);
            setApiError("");

            const res = await fetch(
                `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getbeneficiarydetails_schst?kon=08&appl_reg_no=${farmer.appl_reg_no}&year=25`
            );

            const data = await res.json();
            console.log(data)

            if (!Array.isArray(data) || data.length === 0) {
                setApiError("No application data found.");
                setAckData([]);
                return;
            }

            setAckData(data);
        } catch (e) {
            setApiError("Failed to fetch Status.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
            <KeyboardAwareScrollView
                enableOnAndroid
                keyboardShouldPersistTaps="handled"
                extraScrollHeight={80}
                contentContainerStyle={[
                    styles.container,
                    { flexGrow: 1, backgroundColor: theme.background }
                ]}
                showsVerticalScrollIndicator={false}
            >
                <Header />
                {/* Title Bar */}
                <View style={[styles.titleBar, { backgroundColor: theme.primary }]}>
                    <Text style={[styles.title, { color: theme.surface }]}>
                        Application and Scheme Status
                    </Text>
                </View>

                {/* Top Bar */}
                <View style={[styles.topBar, { backgroundColor: theme.headerBar }]}>
                    <Text style={[styles.stateText, { color: theme.primary }]}>State: Haryana</Text>

                    <View style={styles.centerInfo}>
                        <Text style={[styles.welcome, { color: theme.text }]}>WELCOME TO : {applicantName}</Text>
                        <Text style={[styles.regId, { color: theme.primary }]}>Registration ID: {registrationId}</Text>
                    </View>

                    <Text style={[styles.dateText, { color: theme.placeholder }]}>
                        Date: {formatDate(currentDateTime)} • {formatTime(currentDateTime)}
                    </Text>
                </View>

                {/* Card */}
                <View
                    style={[
                        styles.card,
                        {
                            backgroundColor: theme.surface,
                            borderColor: theme.border,
                            borderWidth: 1
                        }
                    ]}>
                    <Text style={[styles.label, { color: theme.text }]}>
                        Enter Your Application / Registration Number
                    </Text>

                    <TextInput
                        value={farmer.appl_reg_no}
                        onChangeText={(text) => updateFarmer({ appl_reg_no: text })}

                        placeholder="Enter Application Registration Number"
                        autoCapitalize="characters"
                        style={[
                            styles.input,
                            {
                                backgroundColor: theme.inputBg,
                                borderColor: theme.border,
                                color: theme.text
                            }
                        ]}
                        placeholderTextColor={theme.placeholder}
                    />

                    {/* CAPTCHA */}
                    <View style={styles.captchaBox}>
                        <View style={styles.captchaHeader}>
                            <Text style={[styles.captchaTitle, { color: theme.text }]}>Captcha Verification</Text>
                            <TouchableOpacity onPress={refreshCaptcha}>
                                <Text style={styles.reload}>↻</Text>
                            </TouchableOpacity>
                        </View>

                        <Captcha value={captchaValue} />

                        <TextInput
                            placeholder="Enter captcha here..."
                            value={captchaInput}
                            onChangeText={setCaptchaInput}
                            style={[
                                styles.input,
                                {
                                    backgroundColor: theme.inputBg,
                                    borderColor: theme.border,
                                    marginTop: 10,
                                    color: theme.text
                                }
                            ]}
                            placeholderTextColor={theme.placeholder}
                        />

                        {error ? <Text style={[styles.error, { color: theme.warning }]}>{error}</Text> : null}
                    </View>

                    {/* Buttons */}
                    <View style={styles.buttonRow}>
                        <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: theme.primary }]} onPress={onFetch}>
                            <Text style={[styles.btnText, { borderColor: theme.border, color: theme.inputBg }]}>Know your Status</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.secondaryBtn,
                                { backgroundColor: theme.inputBg, borderColor: theme.border, borderWidth: 1 }
                            ]}
                            onPress={() => {
                                updateFarmer({ appl_reg_no: "" });
                                setAckData([]);
                                setCaptchaInput("");
                                setError("");
                            }}
                        >
                            <Text style={[styles.secondaryText, { color: theme.text }]}>Clear</Text>
                        </TouchableOpacity>

                    </View>
                </View>

                {loading && <Text>Fetching acknowledgement...</Text>}
                {apiError ? (
                    <Text style={{ color: theme.warning }}>
                        {apiError}
                    </Text>
                ) : null}

                {ackData.length > 0 && (
                    <View
                        style={[
                            styles.section,
                            { borderTopColor: theme.border }
                        ]}
                    >
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>Personal Details</Text>

                        <InfoRow label="Name" value={ackData[0].applicant_name} />
                        <InfoRow label="Relation Name" value={`S/O - ${ackData[0].swdh_name}`} />
                        <InfoRow
                            label="Applicant Type"
                            value={applicantTypeMap[ackData[0].appl_type] || ackData[0].type_code}
                        />

                        <InfoRow
                            label="Applicant Category"
                            value={categoryMap[ackData[0].category_code] || ackData[0].category_code}
                        />
                        <InfoRow label="Survey No" value={ackData[0].survey_no} />
                        <InfoRow label="Land Area" value={ackData[0].land_area} />
                    </View>
                )}

                {/* Scheme Details */}
                {ackData.length > 0 && (
                    <View style={[
                        styles.section,
                        { borderTopColor: theme.border }
                    ]}>
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>Scheme Details</Text>

                        {ackData.map((item, index) => (
                            <View
                                key={index}
                                style={[
                                    styles.schemeCard,
                                    {
                                        backgroundColor: theme.surface,
                                        borderColor: theme.border
                                    }
                                ]}
                            >
                                <InfoRow label="Status" value={item.status} />
                                <InfoRow label="Scheme" value={item.component_type_name} />
                                <InfoRow label="Component" value={item.component_name} />
                                <InfoRow label="Sub Component" value={item.sub_component_name} />
                                <InfoRow label="Crop Name" value={item.crop_item_name} />
                                <InfoRow label="Land Area Applied" value={item.land_area} />
                            </View>
                        ))}
                    </View>
                )}

                <TouchableOpacity style={[styles.exitBtn, { backgroundColor: theme.warning }]} onPress={() => router.back()}>
                    <Text style={[styles.exitText, { color: theme.surface }]}>Exit</Text>
                </TouchableOpacity>

                <Footer />
            </KeyboardAwareScrollView>
        </SafeAreaView>
    );
}

const InfoRow = ({ label, value }: { label: string; value?: string }) => {
    const { theme } = useTheme();

    return (
        <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: theme.placeholder }]}>
                {label}
            </Text>
            <Text style={[styles.rowValue, { color: theme.text }]}>
                {value || "-"}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {},

    titleBar: {
        margin: 12,
        padding: 18,
        borderRadius: 10,
    },
    title: {
        fontSize: 16,
        fontWeight: "700",
        textAlign: "center",
    },
    section: {
        margin: 16,
        borderTopWidth: 1,
        paddingTop: 12,
    },
    sectionTitle: {
        fontWeight: "700",
        marginBottom: 8,
        fontSize: 15,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 6,
    },
    rowLabel: {
        fontWeight: "600",
        flex: 1,
    },
    rowValue: {
        flex: 1,
        textAlign: "right",
    },
    schemeCard: {
        borderWidth: 1,
        borderRadius: 6,
        padding: 10,
        marginBottom: 10,
    },
    topBar: {
        padding: 14,
        marginHorizontal: 12,
        borderRadius: 6,
    },
    stateText: {
        fontWeight: "600",
    },
    centerInfo: {
        marginVertical: 6,
    },
    welcome: {
        fontWeight: "600",
    },
    regId: {
        fontWeight: "700",
    },
    dateText: {
        fontSize: 12,
        marginTop: 4,
    },

    card: {
        margin: 12,
        padding: 12,
        borderRadius: 8,
        elevation: 2,
    },

    label: {
        fontWeight: "600",
        marginBottom: 6,
    },
    inputDisabled: {
        borderWidth: 1,
        borderRadius: 6,
        padding: 10,
        marginBottom: 12,
    },

    captchaBox: {
        marginTop: 10,
    },
    captchaTitle: {
        fontWeight: "600",
        marginBottom: 6,
    },
    captchaPlaceholder: {
        height: 70,
        borderRadius: 6,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 8,
    },
    captchaText: {
        letterSpacing: 6,
        fontWeight: "700",
    },

    input: {
        borderWidth: 1,
        borderRadius: 6,
        padding: 10,
    },

    buttonRow: {
        marginTop: 16,
    },
    primaryBtn: {
        padding: 12,
        borderRadius: 6,
        marginBottom: 8,
    },
    printBtn: {
        justifyContent: "center",
        width: "50%",
        padding: 12,
        borderRadius: 6,
        marginBottom: 8,
    },
    btnText: {
        fontWeight: "700",
        textAlign: "center",
    },
    secondaryBtn: {
        padding: 12,
        borderRadius: 6,
        marginBottom: 8,
    },
    secondaryText: {
        textAlign: "center",
        fontWeight: "600",
    },
    exitBtn: {
        alignItems: "center",
        justifyContent: "center",
        padding: 12,
        marginBottom: 10,
        width: "75%",
        borderRadius: 6,
        alignSelf: "center",
    },
    exitText: {
        textAlign: "center",
        fontWeight: "700",
    },
    captchaHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 6,
    },
    reload: {
        fontSize: 20,
        fontWeight: "700",
    },
    error: {
        marginTop: 6,
        fontWeight: "600",
    },
});