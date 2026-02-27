import Captcha from "@/components/Captcha";
import ScreenLayout from "@/components/ScreenLayout";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Image,
    InteractionManager,
    Keyboard,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import useFarmer from "../../../components/context/FarmerContext";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { api } from "@/components/serviceFolder/api";
import { useTheme } from "@/components/serviceFolder/ThemeContext";
import { MaterialIcons, Feather, Ionicons } from "@expo/vector-icons";

const generateCaptcha = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let result = "";
    for (let i = 0; i < 5; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

function FarmerLogin() {

    const [mfmb, setMfmb] = useState("");
    const [mobile, setMobile] = useState("");
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [sentotp, setSentOtp] = useState("");
    const [otpTimer, setOtpTimer] = useState(0);
    const [isResending, setIsResending] = useState(false);
    const { mode, theme, toggleTheme } = useTheme();

    const [captcha, setCaptcha] = useState("");
    const [captchaInput, setCaptchaInput] = useState("");
    const [error, setError] = useState("");
    const { updateFarmer } = useFarmer()

    useEffect(() => {
        setCaptcha(generateCaptcha());
    }, []);

    useEffect(() => {
        if (otpTimer === 0) {
            setIsResending(false);
            return;
        }

        const interval = setInterval(() => {
            setOtpTimer((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [otpTimer]);

    const sendOtp = async () => {
        if (mobile.length !== 10) {
            setError("Enter valid mobile number");
            return;
        }

        setOtp("");
        setSentOtp("");
        setOtpSent(false);

        try {
            const res = await api.get(`/getotp?userid=${mobile}`);
            const otpFromApi = String(res.data).trim();

            if (otpFromApi.length === 6) {
                setSentOtp(otpFromApi);
                setOtpSent(true);
                setOtpTimer(30);
                setOtp(otpFromApi)  // ⏱ start 30s timer
                setIsResending(true);
                setError("");
                Alert.alert("OTP sent successfully");
            } else {
                setError(otpFromApi || "Failed to send OTP");
            }
        } catch {
            setError("Network error");
        }
    };

    const verifyOtp = async () => {
        Keyboard.dismiss();
        await new Promise(res => setTimeout(res, 50));
        if (otp.length !== 6) {
            setError("Enter valid OTP");
            return;
        }

        const normalizedOtp = otp.trim();
        const normalizedSentOtp = String(sentotp).trim();

        if (normalizedOtp !== normalizedSentOtp) {
            setError("Invalid OTP");
            return;
        }

        try {
            const res = await api.get(
                `/getbeneficiarydetailsmob?kon=08&mobileno=${mobile}&year=25`
            );

            const result = res.data;
 
            if (!Array.isArray(result) || result.length === 0) {
                setError("No beneficiary data found");
                updateFarmer({
                    applicant_name: "Not Registered",
                    appl_reg_no: "Not Registered",
                    mobile_no: mobile,
                });
            } else {
                updateFarmer({
                    applicant_name: result[0].applicant_name,
                    swdh_name: result[0].swdh_name,
                    appl_reg_no: result[0].appl_reg_no,
                    mobile_no: mobile,
                });
            }
            // InteractionManager.runAfterInteractions(() => {
            //     router.push("/farmer/farmerHome");
            // });
            router.replace("/farmer/farmerHome");
        } catch {
            setError("Failed to fetch beneficiary details");
        }
    };

    return (
        <ScreenLayout>
            <KeyboardAwareScrollView
                enableOnAndroid
                keyboardShouldPersistTaps="handled"
                // extraScrollHeight={20}
                contentContainerStyle={[
                    styles.container,
                    { backgroundColor: theme.background },
                ]}

            >
                <View
                    style={[
                        styles.card,
                        { backgroundColor: theme.surface, borderColor: theme.border }
                    ]}
                >
                    {/* Welcome */}
                    <Text style={[styles.welcome, {
                        color: theme.primary,
                        fontSize: 22,
                        fontWeight: "bold",
                        letterSpacing: 1,
                        textAlign: "center",
                    }]}>WELCOME TO HARYANA</Text>

                    {/* Header */}
                    <View style={styles.header}>
                        <MaterialIcons
                            name="login"
                            size={30}
                            color={theme.primary}
                            style={{ marginRight: 8 }}
                        />

                        <Text style={[styles.headerText, { color: theme.primary }]}>Farmer LOGIN</Text>
                    </View>


                    <View style={[styles.divider, { backgroundColor: theme.border }]} />


                    {/* MFMB No */}
                    <TextInput
                        placeholder="Enter MFMB No (Optional)"
                        placeholderTextColor={mode === "dark" ? "#a3b2c8" : "#6B7280"}
                        keyboardType="number-pad"
                        value={mfmb}
                        onChangeText={setMfmb}
                        style={{
                            backgroundColor: theme.inputBg,
                            color: theme.text,
                            borderColor: theme.border,
                            borderWidth: 1,
                            borderRadius: 12,
                            paddingHorizontal: 16,
                            paddingVertical: 14,
                            width: "100%",
                            marginVertical: 6,
                        }}
                    />

                    {/* Mobile No */}
                    <TextInput
                        placeholder="Enter Registered Mobile No"
                        keyboardType="number-pad"
                        placeholderTextColor={mode === "dark" ? "#a2b1c5" : "#6B7280"}
                        maxLength={10}
                        value={mobile}
                        onChangeText={setMobile}
                        style={{
                            backgroundColor: theme.inputBg,
                            color: theme.text,
                            borderColor: theme.border,
                            borderWidth: 1,
                            borderRadius: 12,
                            paddingHorizontal: 16,
                            paddingVertical: 14,
                            width: "100%",
                            marginVertical: 6,
                        }}
                    />

                    {/* Warning */}
                    <Text style={[styles.warning, { color: theme.accent }]}>
                        Change Mobile No, If shown no is not Valid. Before clicking GET OTP..
                    </Text>

                    {/* Get OTP */}
                    <Pressable
                        style={[
                            styles.primaryBtn,
                            { backgroundColor: theme.primary },
                            (otpSent && isResending) && { backgroundColor: theme.border },
                        ]}
                        disabled={otpSent && isResending}
                        onPress={sendOtp}
                    >
                        <Text style={styles.btnText}>
                            {otpSent && isResending
                                ? `Resend OTP in ${otpTimer}s`
                                : "Get OTP"}
                        </Text>
                    </Pressable>

                    {/* OTP Input */}
                    <TextInput
                        placeholder="Enter OTP"
                        keyboardType="number-pad"
                        placeholderTextColor={mode === "dark" ? "#94A3B8" : "#6B7280"}
                        value={otp}
                        onChangeText={setOtp}
                        style={{
                            backgroundColor: theme.inputBg,
                            color: theme.text,
                            borderColor: theme.border,
                            borderWidth: 1,
                            borderRadius: 12,
                            paddingHorizontal: 16,
                            paddingVertical: 14,
                            width: "100%",
                            marginVertical: 6,
                        }}
                    />

                    {/* OTP Info */}
                    <Text style={styles.otpInfo}>
                        OTP Valid For 10 Minutes. Wait for SMS OTP
                    </Text>
                    <Text style={styles.otpInfo}>
                        {sentotp}
                    </Text>
                    {/* CAPTCHA */}
                    <View style={styles.captchaWrapper}>
                        <Captcha value={captcha} />

                        <Pressable
                            style={[
                                styles.reloadBtn,
                                { backgroundColor: theme.inputBg, borderColor: theme.border, borderWidth: 1 }
                            ]}

                            onPress={() => {
                                setCaptcha(generateCaptcha());
                                setCaptchaInput("");
                                setError("");
                            }}
                        >
                            <Text style={styles.reloadText}>↻</Text>
                        </Pressable>
                    </View>

                    <TextInput
                        placeholder="Enter CAPTCHA"
                        placeholderTextColor={mode === "dark" ? "#adbacc" : "#6B7280"}
                        value={captchaInput}
                        onChangeText={setCaptchaInput}
                        style={{
                            backgroundColor: theme.inputBg,
                            color: theme.text,
                            borderColor: theme.border,
                            borderWidth: 1,
                            borderRadius: 12,
                            paddingHorizontal: 16,
                            paddingVertical: 14,
                            width: "100%",
                            marginVertical: 6,
                        }}
                    />

                    {/* Login Button */}
                    <Pressable
                        style={[
                            styles.primaryBtn,
                            { backgroundColor: theme.primary }
                        ]}
                        onPress={() => {
                            // CAPTCHA check
                            if (
                                captchaInput.trim().toUpperCase() !==
                                captcha.trim().toUpperCase()
                            ) {
                                setError("Invalid CAPTCHA");
                                return;
                            }

                            verifyOtp()
                        }}
                    >
                        <Text style={styles.btnText}>Login</Text>
                    </Pressable>

                    {error ? <Text style={[styles.errorText, { color: theme.warning }]}>{error}</Text> : null}
                </View >
            </KeyboardAwareScrollView>
        </ScreenLayout>

    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
        justifyContent: "center",
    },

    card: {
        width: "100%",
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        marginBottom: 20,
    },

    welcome: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 10,
        color: "#1b5e20",
    },

    header: {
        justifyContent: "center",
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },

    logo: {
        width: 50,
        height: 50,
        marginRight: 8,
    },

    headerText: {
        fontSize: 22,
        fontWeight: "700",
        letterSpacing: 1,
        textAlign: "center",
    },

    divider: {
        width: "100%",
        height: 1,
        marginVertical: 15,
    },

    input: {
        width: "100%",
        backgroundColor: "#ffffff",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 6,
        padding: 12,
        marginVertical: 6,
        fontSize: 14,
    },

    warning: {
        fontSize: 12,
        color: "red",
        marginVertical: 6,
    },

    primaryBtn: {
        width: "100%",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
        marginVertical: 10,
    },

    btnText: {
        color: "#ffffff",
        fontWeight: "bold",
        fontSize: 15,
    },

    otpInfo: {
        textAlign: "center",
        fontSize: 12,
        color: "red",
        marginVertical: 6,
    },

    errorText: {
        textAlign: "center",
        color: "red",
        fontSize: 13,
        marginTop: 6,
    },
    captchaWrapper: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        width: "100%",
        marginVertical: 12,
    },

    reloadBtn: {
        marginLeft: 10,
        padding: 10,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
    },


    reloadText: {
        fontSize: 18,
        fontWeight: "bold",
    },

});

export default FarmerLogin