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
import { SafeAreaView } from "react-native-safe-area-context";
import useFarmer from "@/components/context/FarmerContext";

const generateCaptcha = (length = 5) => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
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
    const { theme } = useTheme();
    const { farmer, updateFarmer } = useFarmer();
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

                setApplicantTypeMap(typeMap);
                setCategoryMap(catMap);

            } catch (err) {
                console.error("Failed to load master data", err);
            }
        };

        fetchMasters();
    }, []);

    const onFetch = async () => {
        // console.log(farmer.appl_reg_no)
        if (captchaInput.trim().toLocaleUpperCase() !== captchaValue) {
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
                `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getbeneficiarydetails_sch?kon=08&appl_reg_no=${farmer.appl_reg_no}&year=25`
            );

            const data = await res.json();

            if (!Array.isArray(data) || data.length === 0) {
                setApiError("No acknowledgement data found.");
                setAckData([]);
                return;
            }

            setAckData(data);
        } catch (e) {
            setApiError("Failed to fetch acknowledgement.");
        } finally {
            setLoading(false);
        }
    };

    const onPrintAcknowledgement = async () => {
        if (!ackData.length) {
            Alert.alert("Please fetch acknowledgement first");
            return;
        }

        const data = ackData[0];
 
        await generateAcknowledgementPDF({
            registrationId: farmer.appl_reg_no,
            applicantName: data.applicant_name,
            relationName: data.swdh_name,
            applicantType: applicantTypeMap[data.appl_type] || data.appl_type,
            applicantCategory: categoryMap[data.category_code] || data.category_code,
            componentType: data.component_type_name,
            component: data.component_name,
            subComponent: data.sub_component_name,
            cropItem: data.crop_item_name,
            landArea: data.land_area,
            surveyNo: data.survey_no,
            generatedOn: new Date().toLocaleString(),
            caste: data.caste_name,
            mobileNumber: data.mobile_no,
            address: `${data.village_name}, ${data.tehsil_name}, ${data.district_name}, Haryana`,
        });
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
            <KeyboardAwareScrollView
                enableOnAndroid
                keyboardShouldPersistTaps="handled"
                extraScrollHeight={30}
                contentContainerStyle={[
                    styles.container,
                    { flexGrow: 1, backgroundColor: theme.background }
                ]}
                showsVerticalScrollIndicator={false}
            >
                <Header />
                {/* Title Bar */}
                <View
                    style={[
                        styles.titleBar,
                        { backgroundColor: theme.primary }
                    ]}
                >
                    <Text style={[styles.title, { color: theme.surface }]}>
                        Application Acknowledgement For Registration and Scheme Filing
                    </Text>
                </View>

                {/* Top Bar */}
                <View style={[styles.topBar, { backgroundColor: theme.headerBar }]}>
                    <Text style={[styles.stateText, { color: theme.primary }]} >State: Haryana</Text>
                    <View style={styles.centerInfo}>
                        <Text style={[styles.welcome, { color: theme.primary }]}>WELCOME TO : {applicantName}</Text>
                        <Text style={[styles.regId, { color: theme.primary }]} >Registration ID: {registrationId}</Text>
                    </View>

                    <Text style={[styles.dateText, { color: theme.placeholder }]} >
                        Date: {formatDate(currentDateTime)} • {formatTime(currentDateTime)}
                    </Text>
                </View>

                {/* Card */}
                <View
                    style={[
                        styles.card,
                        {
                            backgroundColor: theme.surface,
                            borderColor: theme.border
                        }
                    ]}
                >
                    <Text style={[styles.label, { color: theme.text }]} >
                        Enter Your Application / Registration Number
                    </Text>

                    <TextInput
                        value={farmer.appl_reg_no}
                        onChangeText={(text: string) => updateFarmer({appl_reg_no: text})}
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
                                    color: theme.text,
                                    marginTop: 10,
                                }
                            ]}
                            placeholderTextColor={theme.placeholder}
                        />

                        {error ? <Text style={[styles.error, { color: theme.warning }]}>{error}</Text> : null}
                    </View>

                    {/* Buttons */}
                    <View style={styles.buttonRow}>
                        <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: theme.primary }]} onPress={onFetch}>
                            <Text style={[styles.btnText, { color: theme.inputBg }]}>Fetch Acknowledgement</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.secondaryBtn,
                                { backgroundColor: theme.placeholder, borderColor: theme.border }
                            ]}
                            onPress={() => {
                                // updateFarmer({appl_reg_no: ""});
                                setAckData([]);
                                setCaptchaInput("");
                                setError("");
                            }}
                        >
                            <Text style={[styles.secondaryText, { color: theme.primary }]}>Clear</Text>
                        </TouchableOpacity>
                        {apiError ? <Text style={{ color: "red" }}>{apiError}</Text> : null}
                        {/* <TouchableOpacity style={[styles.exitBtn, { backgroundColor: theme.warning }]}>
                        <Text style={styles.exitText}>Exit</Text>
                    </TouchableOpacity> */}
                    </View>
                </View>

                {loading && <Text>Fetching acknowledgement...</Text>}
                
                {ackData.length > 0 && (
                    <View
                        style={[
                            styles.section,
                            { borderTopColor: theme.border }
                        ]}
                    >
                        <Text style={[styles.sectionTitle, { color: theme.text }]} >Personal Details</Text>
                        <InfoRow label="Name" value={ackData[0].applicant_name} />
                        <InfoRow label="Relation Name" value={`S/O - ${ackData[0].swdh_name}`} />
                        <InfoRow label="Applicant Type" value={applicantTypeMap[ackData[0].appl_type] || ackData[0].type_name} />
                        <InfoRow label="Applicant Category" value={categoryMap[ackData[0].category_code] || ackData[0].category_code} />
                        <InfoRow label="Survey No" value={ackData[0].survey_no} />
                        <InfoRow label="Land Area" value={ackData[0].land_area} />
                    </View>
                )}

                {/* Scheme Details */}
                {ackData.length > 0 && (
                    <View
                        style={[
                            styles.section,
                            { borderTopColor: theme.border }
                        ]}
                    >
                        <Text style={[styles.sectionTitle, { color: theme.text }]} >Scheme Details</Text>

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
                                <InfoRow label="Scheme" value={item.component_type_name} />
                                <InfoRow label="Component" value={item.component_name} />
                                <InfoRow label="Sub Component" value={item.sub_component_name} />
                                <InfoRow label="Crop Name" value={item.crop_item_name} />
                                <InfoRow label="Land Area Applied" value={item.land_area} />
                            </View>
                        ))}
                        <TouchableOpacity
                            style={[styles.printBtn, { marginTop: 16, backgroundColor: theme.accent }]}
                            onPress={onPrintAcknowledgement}
                        >
                            <Text style={[styles.btnText, { color: theme.headerBar }]}>Print / Download Acknowledgement</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <TouchableOpacity
                    style={[styles.exitBtn, { backgroundColor: theme.warning, marginBottom: 20, width: "70%", alignSelf: "center" }]}
                    onPress={() => router.back()}
                >
                    <Text style={styles.btnText}>Exit</Text>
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
    container: {
        // backgroundColor: "#f4f6f8",
        paddingBottom: 0,
    },

    titleBar: {
        padding: 14,
        borderRadius: 10,
        margin: 10,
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
        padding: 12,
        margin: 10,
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
        borderWidth: 1,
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
        borderColor: "#ccc",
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
        alignSelf: "center",
        width: "75%",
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
        padding: 12,
        borderRadius: 6,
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