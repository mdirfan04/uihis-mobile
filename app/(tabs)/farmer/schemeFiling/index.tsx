import { SchemeFormProvider } from "@/components/context/SchemeFormContext";
import { useState } from "react";
import { View } from "react-native";

import ComponentDetailsStep from "../../../../components/compDtls";
import LandAreaStep from "../../../../components/LandAreaStep";
import LandLocationStep from "../../../../components/LandLocationStep";
import ReviewStep from "../../../../components/ReviewStep";

export default function SchemeFilingIndex() {
  const [step, setStep] = useState(0);

  const goNext = () => {
    setStep((prev) => prev + 1);
  };

  const goBack = () => {
    setStep((prev) => (prev > 0 ? prev - 1 : 0));
  };

  return (
    <SchemeFormProvider>
      <View style={{ flex: 1 }}>
        {step === 0 && (
          <ComponentDetailsStep
            onNext={goNext}
          />
        )}

        {step === 1 && (
          <LandAreaStep
            onNext={goNext}
            onBack={goBack}
          />
        )}

        {step === 2 && (
          <LandLocationStep
            onNext={goNext}
            onBack={goBack}
          />
        )}

        {step === 3 && (
          <ReviewStep
            onBack={goBack}
          />
        )}
      </View>
    </SchemeFormProvider>
  );
}