import { useRouter } from "expo-router";
import { Linking, StyleSheet, Text, TouchableOpacity, View, Switch } from "react-native";
import { useTheme } from "./serviceFolder/ThemeContext";

type Props = {
  visible: boolean;
  onClose: () => void;
};

type AppRoute =
  | "/";
export default function Menu({ visible, onClose }: Props) {
  const router = useRouter();

  if (!visible) return null;
  const { mode, toggleTheme, theme } = useTheme();

  const navigate = (path: AppRoute) => {
    onClose();
    router.push(path);
  };

  const openPortal = (url: string) => {
      Linking.openURL(url);
    };

  return ( 
    <View style={[styles.menu, { backgroundColor: theme.menu, borderColor: theme.headerBorder }]}>
      <MenuItem title="Home" onPress={() => navigate("/")} />
      <MenuItem title="About Us" onPress={() => openPortal('https://hortharyana.gov.in/')}/>
      <MenuItem title="Operational Guidelines (2025–26)" onPress={()=> openPortal('https://hortnet.hortharyana.gov.in/assets/pdfs/MIDHGuidelines-OperationalGuideLines(2025-26).pdf')} />
      <MenuItem title="Cost Norms (2025–26)" onPress={()=>openPortal('https://hortnet.hortharyana.gov.in/assets/pdfs/MIDHGuidelines-CostNorms(2025-26).pdf')} />
      <MenuItem title="Components" onPress={() => navigate("/")}/>
      <MenuItem title="News / Events / Photos" onPress={() => navigate("/")}/>
      <MenuItem title="Contact" onPress={() => openPortal('https://hortharyana.gov.in/')}/>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
      <Text style={{ color: theme.text, marginLeft: 20, fontSize: 15, fontWeight: "700" }}>
        {mode === "dark" ? "Dark" : "Light"}
      </Text>
      <Switch value={mode === "dark"} onValueChange={toggleTheme} />
    </View>
    </View>
  );
}

function MenuItem({ title, onPress }: any) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity style={[styles.item]} onPress={onPress}>
      <Text style={[styles.text, { color: theme.text }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  menu: {
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  item: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  text: {
    fontSize: 15,
    fontWeight: "500",
  },
});
