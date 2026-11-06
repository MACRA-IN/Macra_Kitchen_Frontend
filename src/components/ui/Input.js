import { useState } from "react";
import { View as _View, Text as _Text, TextInput as _TextInput } from "react-native";
import { COLORS } from "../../theme/colors";
import { styles } from "./Input.styles";

/**
 * Enterprise Form Input Component
 */
export default function Input({
  label,
  required = false,
  error,
  helperText,
  value,
  onChangeText,
  placeholder,
  containerStyle,
  style,
  onFocus,
  onBlur,
  ...props
}) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <_View style={[styles.container, containerStyle]}>
      {label ? (
        <_Text style={styles.label}>
          {label} {required ? <_Text style={styles.requiredStar}>*</_Text> : null}
        </_Text>
      ) : null}
      <_TextInput
        style={[
          styles.input,
          isFocused ? styles.inputFocused : null,
          error ? styles.inputError : null,
          style,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        onFocus={(e) => {
          setIsFocused(true);
          if (onFocus) onFocus(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          if (onBlur) onBlur(e);
        }}
        {...props}
      />
      {error ? (
        <_Text style={styles.errorText}>{error}</_Text>
      ) : helperText ? (
        <_Text style={styles.helperText}>{helperText}</_Text>
      ) : null}
    </_View>
  );
}
