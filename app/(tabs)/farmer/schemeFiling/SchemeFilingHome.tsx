import Footer from '@/components/Footer';
import Header from '@/components/Header';
import useFarmer from '@/components/context/FarmerContext';
import useSchemeForm from '@/components/context/SchemeFormContext';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/components/serviceFolder/ThemeContext';
import { ThemeType } from '@/theme/colors';

export default function SchemeFilingHome() {
    const [regNo, setRegNo] = useState('');
    const [dateTime, setDateTime] = useState('');
    const [loading, setLoading] = useState(false);
    const [ackData, setAckData] = useState<any[]>([]);
    const { form, updateForm } = useSchemeForm();
    const { theme } = useTheme();
    const themedStyles = styles(theme);

    const { farmer } = useFarmer()
    useEffect(() => {
        if (!farmer?.appl_reg_no) return;

        const now = new Date();
        setDateTime(now.toLocaleString());
        setRegNo(farmer.appl_reg_no);

        if (!form.registrationId) {
            updateForm({ registrationId: farmer.appl_reg_no });
        }
    }, [farmer]);


    const onFetch = async () => {
        console.log(regNo)
        try {
            setLoading(true);

            const res = await fetch(
                `https://hortnet.hortharyana.gov.in/UIHortHar-API/api/UIHis/getbeneficiarydetails_sch?kon=08&appl_reg_no=${regNo}&year=25`
            );

            const data = await res.json();

            if (!Array.isArray(data) || data.length === 0) {
                setAckData([]);
                return;
            }

            setAckData(data);
        } catch (e) {
            console.log("Failed to fetch acknowledgement.", e)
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
                contentContainerStyle={{
                    padding: 10,
                    flexGrow: 1,
                    backgroundColor: theme.background,
                }}
            >

                <Header />

                {/* Title Bar */}
                <View style={themedStyles.titleBar}>
                    <Text style={themedStyles.titleText}>
                        Farmer&apos;s Scheme Filling / Registration
                    </Text>
                </View>

                {/* Top Bar */}
                <View style={themedStyles.topBar}>
                    <Text style={themedStyles.topText}>State: Haryana</Text>
                    {farmer && (
                        <Text style={themedStyles.topText}>
                            WELCOME "{farmer.applicant_name}" {"\n"}
                            RegistrationID: {regNo}
                        </Text>
                    )}
                    <Text style={themedStyles.topText}>Date: {dateTime}</Text>
                </View>

                {/* Fetch Form */}
                <View style={themedStyles.card}>
                    <Text style={themedStyles.label}>
                        Enter Your Application / Registration Number
                    </Text>

                    <TextInput
                        style={themedStyles.input}
                        value={regNo}
                        editable={false}
                    />

                    <View style={themedStyles.row}>
                        <TouchableOpacity style={themedStyles.primaryBtn} onPress={onFetch}>
                            <Text style={themedStyles.btnText}>Fetch Details</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={themedStyles.dangerBtn}
                            onPress={() => router.push("/(tabs)/farmer/farmerHome")}
                        >
                            <Text style={themedStyles.btnText}>Exit</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {ackData.length > 0 && (
                    <View style={themedStyles.card}>
                        <Text style={themedStyles.sectionTitle}>Applicant Information</Text>
                        <InfoRow label="Applicant Name" value={ackData[0].applicant_name} themedStyles={themedStyles} />
                        <InfoRow label="Relation Name" value={ackData[0].swdh_name} themedStyles={themedStyles} />
                        <InfoRow label="Applicant Type" value={ackData[0].appl_type} themedStyles={themedStyles} />
                        <InfoRow label="Category" value={ackData[0].category_code} themedStyles={themedStyles} />
                        <InfoRow label="Land Survey No" value={ackData[0].survey_no} themedStyles={themedStyles} />
                        <InfoRow label="Land Area" value={ackData[0].land_area} themedStyles={themedStyles} />
                    </View>
                )}

                {/* Scheme Table */}
                {
                    ackData.length == 0 && (
                        <Text style={themedStyles.addText}>No scheme data available</Text>
                    )
                }

                {ackData.length > 0 && (
                    <View style={themedStyles.section}>
                        <Text style={themedStyles.sectionTitle}>Scheme Details</Text>

                        {ackData.map((item, index) => (
                            <View key={index} style={themedStyles.schemeCard}>
                                <InfoRow label="Scheme" value={item.component_type_name} themedStyles={themedStyles} />
                                <InfoRow label="Component" value={item.component_name}  themedStyles={themedStyles} />
                                <InfoRow label="Sub Component" value={item.sub_component_name} themedStyles={themedStyles} />
                                <InfoRow label="Crop Name" value={item.crop_item_name} themedStyles={themedStyles} />
                                <InfoRow label="Land Area Applied" value={item.land_area} themedStyles={themedStyles} />
                            </View>
                        ))}
                    </View>
                )}

                {/* Add Scheme */}
                <Text style={themedStyles.addText}>Do You Want To Add Scheme</Text>

                <View style={themedStyles.row}>
                    <TouchableOpacity
                        style={themedStyles.primaryBtn}
                        onPress={() => router.push("/(tabs)/farmer/schemeFiling/StepForm")}
                    >
                        <Text style={themedStyles.btnText}>Yes</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={themedStyles.dangerBtn}
                        onPress={() => Alert.alert('No pressed')}
                    >
                        <Text style={themedStyles.btnText}>No</Text>
                    </TouchableOpacity>
                </View>
                <Footer />

            </KeyboardAwareScrollView>
        </SafeAreaView>
    );
}

/* Small reusable row */
const InfoRow = ({ label, value, themedStyles }: { label: string; value?: string; themedStyles: any }) => (
  <View style={themedStyles.row}>
    <Text style={themedStyles.label}>{label}</Text>
    <Text style={themedStyles.value}>{value || "-"}</Text>
  </View>
);

const styles = (theme: ThemeType) => StyleSheet.create({
  titleBar: {
    marginTop: 12,
    backgroundColor: theme.headerBar,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.headerBorder,
    marginBottom: 16,
  },

  titleText: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.text,
  },

  topBar: {
    marginVertical: 12,
    borderRadius: 12,
    backgroundColor: theme.surface,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.border,
  },

  topText: {
    fontSize: 14,
    color: theme.text,
    marginBottom: 4,
    fontWeight: "500",
  },

  card: {
    backgroundColor: theme.surface,
    padding: 16,
    borderRadius: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: theme.border,
  },

  label: {
    fontWeight: "600",
    marginBottom: 6,
    color: theme.text,
  },

  input: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
    padding: 12,
    backgroundColor: theme.inputBg,
    color: theme.text,
  },

  value: {
    fontWeight: "500",
    color: theme.text,
    flex: 1,
    textAlign: "right",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 6,
    alignItems: "center",
  },

  primaryBtn: {
    backgroundColor: theme.primary,
    padding: 12,
    borderRadius: 8,
    minWidth: "45%",
    alignItems: "center",
  },

  dangerBtn: {
    backgroundColor: theme.warning || theme.accent,
    padding: 12,
    borderRadius: 8,
    minWidth: "45%",
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "600",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
    color: theme.text,
  },

  schemeCard: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    backgroundColor: theme.inputBg,
  },

  addText: {
    textAlign: "center",
    fontSize: 15,
    fontWeight: "700",
    marginVertical: 12,
    color: theme.text,
  },

  section: {
    marginTop: 10,
  },
});

