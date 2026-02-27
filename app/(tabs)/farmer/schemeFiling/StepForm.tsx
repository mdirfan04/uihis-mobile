import Header from "@/components/Header";
import { useTheme } from "@/components/serviceFolder/ThemeContext";
import { ThemeType } from "@/theme/colors";
import { useState } from "react";
import { Animated, Text, View } from "react-native";
import ComponentDetailsStep from "../../../../components/compDtls";
import LandAreaDetailsStep from "../../../../components/LandAreaStep";
import LandLocationStep from "../../../../components/LandLocationStep";
import ReviewStep from "../../../../components/ReviewStep";
import { SafeAreaView } from "react-native-safe-area-context";

export default function StepForm() {
    const [step, setStep] = useState(0);
    const { theme } = useTheme();

    const next = () => setStep(prev => prev + 1);
    const back = () => setStep(prev => prev - 1);
    const onEdit = (targetStep: number) => {
        setStep(targetStep);
    };

    return (
        <Animated.View style={{ flex: 1, backgroundColor: theme.background }}>
            <SafeAreaView edges={["top"]} style={{ backgroundColor: theme.surface }} />
            <Header />
            <View style={{ flex: 1, backgroundColor: theme.background }}>
                <StepperIndicator currentStep={step} theme={theme} />

                {step === 0 && <ComponentDetailsStep onNext={next} />}
                {step === 1 && <LandAreaDetailsStep onNext={next} onBack={back} />}
                {step === 2 && <LandLocationStep onNext={next} onBack={back} />}
                {step === 3 && <ReviewStep onBack={back} onStepEdit={onEdit} />}
            </View>
            
        </Animated.View>
    );
}

function StepperIndicator({
    currentStep,
    theme,
}: {
    currentStep: number;
    theme: ThemeType;
}) {
    const steps = [
        "Component",
        "Land Area",
        "Location",
        "Review",
    ];

    return (
        <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 16,
                paddingVertical: 14,
                backgroundColor: theme.surface,
                borderBottomWidth: 1,
                borderColor: theme.border,
            }}
        >
            {steps.map((label, index) => {
                const isActive = index === currentStep;
                const isCompleted = index < currentStep;

                return (
                    <View
                        key={index}
                        style={{ flex: 1, alignItems: "center" }}
                    >
                        {/* Connector Line */}
                        {index !== 0 && (
                            <View
                                style={{
                                    position: "absolute",
                                    left: -50,
                                    top: 14,
                                    width: 100,
                                    height: 2,
                                    backgroundColor:
                                        isCompleted
                                            ? theme.primary
                                            : theme.border,
                                }}
                            />
                        )}

                        {/* Circle */}
                        <View
                            style={{
                                width: 30,
                                height: 30,
                                borderRadius: 15,
                                justifyContent: "center",
                                alignItems: "center",
                                backgroundColor: isCompleted
                                    ? theme.primary
                                    : isActive
                                        ? theme.primary
                                        : theme.inputBg,
                                borderWidth: 2,
                                borderColor: isActive
                                    ? theme.primary
                                    : theme.border,
                            }}
                        >
                            <Text
                                style={{
                                    color:
                                        isCompleted || isActive
                                            ? "#fff"
                                            : theme.text,
                                    fontWeight: "700",
                                }}
                            >
                                {index + 1}
                            </Text>
                        </View>

                        {/* Label */}
                        <Text
                            style={{
                                marginTop: 6,
                                fontSize: 11,
                                fontWeight: isActive ? "700" : "500",
                                color: theme.text,
                                textAlign: "center",
                            }}
                        >
                            {label}
                        </Text>
                    </View>
                );
            })}
        </View>
    );
}