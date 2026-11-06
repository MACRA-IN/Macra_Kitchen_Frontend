import React from "react";
import { View, Text } from "react-native";
import { styles } from "./SectionHeading.styles";

export default function SectionHeading({ title, subtitle, rightComponent, tag, style }) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.titleArea}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {tag ? <View style={styles.tag}>{tag}</View> : null}
        </View>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {rightComponent ? <View style={styles.rightArea}>{rightComponent}</View> : null}
    </View>
  );
}
