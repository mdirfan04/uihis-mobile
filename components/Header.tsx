import { View, Image, StyleSheet, TouchableOpacity, Text } from "react-native";
import { useTheme } from "./serviceFolder/ThemeContext";
import { darkTheme } from "@/theme/colors";

type HeaderProps = {
  onMenuPress?: () => void;
};

export default function Header({ onMenuPress }: HeaderProps) {
  const { theme } = useTheme();

  return (
    <View>
      {/* Header Image */}
      <Image
        source={require("../assets/images/header-banner.jpg")}
        style={[
          styles.image,
          (theme==darkTheme) && { opacity: 0.8 }
        ]}
        resizeMode="cover"
      />

      {/* Menu Bar (below image) */}
      {onMenuPress && (
        <View style={[
          styles.menuBar,
          {
            backgroundColor: theme.headerBar,
            borderColor: theme.headerBorder,
          },
        ]}>
          <TouchableOpacity onPress={onMenuPress} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={[styles.menuIcon, { color: theme.primary }]}>Menu</Text>
            <Text style={[styles.menuIcon, { color: theme.primary }]}> ☰</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: 110,
  },
  menuBar: {
    height: 44,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  menuIcon: {
    textAlign: "right",
    fontSize: 22,
    fontWeight: "700",
  },
});
