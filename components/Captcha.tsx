import React, { useMemo } from "react";
import { View } from "react-native";
import Svg, { Line, Text as SvgText } from "react-native-svg";
import { useTheme } from "./serviceFolder/ThemeContext";
import { Rect } from "react-native-svg";

type Props = {
  value: string;
};

export default function Captcha({ value }: Props) {
  const { theme, mode } = useTheme();

  const width = 210;
  const height = 45;

  const randomLines = useMemo(
    () =>
      Array.from({ length: 15 }).map(() => ({
        x1: Math.random() * width,
        y1: Math.random() * height,
        x2: Math.random() * width,
        y2: Math.random() * height,
      })),
    []
  );

  return (
    <View
      style={{
        backgroundColor: theme.surface,
        borderRadius: 14,
        padding: 10,
        borderWidth: 1,
        borderColor: theme.border,
        alignItems: "center",
      }}
    >
      <Svg width={width} height={height}>
        {/* Subtle Background Rectangle */}
        <Rect
          x="0"
          y="0"
          width={width}
          height={height}
          rx="12"
          fill={theme.inputBg}
        />

        {/* Random Lines */}
        {randomLines.map((line, index) => (
          <Line
            key={index}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke={mode === "dark" ? "#2ECC71" : "#2aa198"}
            strokeWidth={1}
            opacity={0.4}
          />
        ))}

        {/* Captcha Text */}
        <SvgText
          x={width / 2}
          y={height / 2 + 12}
          fontSize={30}
          fontWeight="bold"
          fill={theme.text}
          textAnchor="middle"
          letterSpacing={8}
          transform={`rotate(${Math.random() * 6 - 3}, ${width / 2}, ${height / 2})`}
        >
          {value}
        </SvgText>
      </Svg>
    </View>
  );
}
