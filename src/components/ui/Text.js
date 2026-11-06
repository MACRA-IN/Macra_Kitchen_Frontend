import { Text as _Text } from "react-native";
import { styles } from "./Text.styles";

/**
 * Enterprise Typography Text Primitive
 */
export default function Text({
  children,
  variant = "body",
  color,
  align,
  weight,
  style,
  ...props
}) {
  const variantStyle = styles[variant] || styles.body;
  const customStyle = {};

  if (color) customStyle.color = color;
  if (align) customStyle.textAlign = align;
  if (weight) customStyle.fontWeight = weight;

  return (
    <_Text style={[styles.base, variantStyle, customStyle, style]} {...props}>
      {children}
    </_Text>
  );
}
