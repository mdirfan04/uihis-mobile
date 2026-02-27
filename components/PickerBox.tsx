import { View, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { ThemeType } from "@/theme/colors";

const PickerBox = ({
  value,
  onChange,
  items,
  disabled,
  themedStyles,
}: {
  value: string;
  onChange: (v: string) => void;
  items: [string, string][];
  disabled?: boolean;
  themedStyles: any;
}) => (
  <View style={[themedStyles.pickerWrapper, disabled && { opacity: 0.6 }]}>
    <Picker
      selectedValue={value}
      onValueChange={onChange}
      enabled={!disabled}
    >
      {items.map(([val, label]) => (
        <Picker.Item key={val} label={label} value={val} />
      ))}
    </Picker>
  </View>
);

export default PickerBox

const styles = (theme: ThemeType) => StyleSheet.create({
    pickerWrapper: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      backgroundColor: theme.inputBg,
      overflow: "hidden",
    },
})