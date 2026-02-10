import Captcha from "@/components/Captcha";
import ScreenLayout from "@/components/ScreenLayout";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Image,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import useFarmer from "../../../components/context/FarmerContext";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { api } from "@/components/serviceFolder/api";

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


    // const sendOtp = async () => {
    //     if (mobile.length !== 10) {
    //         setError("Enter valid mobile number");
    //         return;
    //     }

    //     try {
    //         const res = await api.get(`/getotp?userid=${mobile}`);
    //         const otpFromApi = String(res.data).trim();

    //         if (otpFromApi.length === 6) {
    //             setSentOtp(otpFromApi)
    //             setOtpSent(true);
    //             setOtp(otpFromApi)
    //             setError("");
    //             Alert.alert("OTP sent successfully");
    //         } else {
    //             setError(otpFromApi || "Failed to send OTP");
    //         }
    //     } catch (err) {
    //         setError("Network error");
    //     }
    // };


    const verifyOtp = async () => {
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
                extraScrollHeight={80}
                contentContainerStyle={styles.container}
            >
                {/* Welcome */}
                <Text style={styles.welcome}>WELCOME TO HARYANA</Text>

                {/* Header */}
                <View style={styles.header}>
                    <Image
                        source={require("../../../assets/images/loginlogo.png")}
                        style={styles.logo}
                    />
                    <Text style={styles.headerText}>Farmer LOGIN</Text>
                </View>

                <View style={styles.divider} />

                {/* MFMB No */}
                <TextInput
                    placeholder="Enter MFMB No (Optional)"
                    keyboardType="number-pad"
                    value={mfmb}
                    onChangeText={setMfmb}
                    style={styles.input}
                />

                {/* Mobile No */}
                <TextInput
                    placeholder="Enter Registered Mobile No"
                    keyboardType="number-pad"
                    maxLength={10}
                    value={mobile}
                    onChangeText={setMobile}
                    style={styles.input}
                />

                {/* Warning */}
                <Text style={styles.warning}>
                    Change Mobile No, If shown no is not Valid. Before clicking GET OTP..
                </Text>

                {/* Get OTP */}
                <Pressable
                    style={[
                        styles.primaryBtn,
                        (otpSent && isResending) && { backgroundColor: "#9e9e9e" },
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
                    value={otp}
                    onChangeText={setOtp}
                    style={styles.input}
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
                        style={styles.reloadBtn}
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
                    value={captchaInput}
                    onChangeText={setCaptchaInput}
                    style={styles.input}
                />

                {/* Login Button */}
                <Pressable
                    style={styles.primaryBtn}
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

                {error ? <Text style={styles.errorText}>{error}</Text> : null}

            </KeyboardAwareScrollView>
        </ScreenLayout>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        alignItems: "center",
    },

    welcome: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 10,
        color: "#1b5e20",
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },

    logo: {
        width: 40,
        height: 40,
        marginRight: 8,
    },

    headerText: {
        fontSize: 18,
        fontWeight: "bold",
    },

    divider: {
        width: "100%",
        borderBottomWidth: 1,
        borderBottomColor: "#999",
        marginVertical: 10,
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
        backgroundColor: "#2e7d32",
        paddingVertical: 12,
        borderRadius: 6,
        alignItems: "center",
        marginVertical: 8,
    },

    btnText: {
        color: "#ffffff",
        fontWeight: "bold",
        fontSize: 15,
    },

    otpInfo: {
        paddingBottom: 25,
        fontSize: 12,
        color: "red",
        marginVertical: 6,
    },

    errorText: {
        color: "red",
        fontSize: 13,
        marginTop: 6,
    },
    captchaWrapper: {
        flexDirection: "row",
        alignItems: "center",
        width: '100%',
        height: 20,
        marginVertical: 10,
    },

    reloadBtn: {
        marginLeft: 10,
        padding: 20,
        backgroundColor: "#c8e6c9",
        borderRadius: 6,
    },

    reloadText: {
        fontSize: 18,
        fontWeight: "bold",
    },

});

export default FarmerLogin