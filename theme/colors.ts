// colors.ts

export const lightTheme = {
  background: "#acd4a3",
  surface: "#F3F4F6",
  text: "#000000",
  inputBg: "#F9FAFB",
  placeholder: "#6B7280",
  border: "#D1D5DB",
  primary: "#1B5E20",
  accent: "#DC2626",
  warning: "#DC2626",
  headerBar: "#e8f5e9",
  headerBorder: "#c8e6c9",
  menu: "#afebb1",
};

export const darkTheme = {
  background: "#2b3d2a",
  surface: "#0E2A1D",
  text: "#E6F4EA",
  inputBg: "#123524",
  placeholder: "#94A3B8",
  border: "#1F4D35",
  primary: "#2ECC71",
  accent: "#F4B400",
  warning: "#F87171" ,
  headerBar: "#1d311f",
  headerBorder: "#2E7D32",
  menu: "#357855",
  // button: "#1B2A19"
};

// 🔥 This is what was missing
export type ThemeType = {
  background: string;
  surface: string;
  inputBg: string;
  text: string;
  placeholder: string;
  border: string;
  primary: string;
  accent: string;
  warning?: string;
  headerBar: string;
  headerBorder: string;
  menu: string;
};
