import React from "react";
import { View as _View, Text as _Text, Pressable as _Pressable } from "react-native";
import SectionHeading from "../../../components/ui/SectionHeading";
import Badge from "../../../components/ui/Badge";
import Icon from "../../../components/ui/Icon";
import { OPERATIONS } from "../hooks/useStockOperations";
import { styles } from "../StockOperationsScreen.styles";

export default function OperationTypeSelector({ activeType, onSelectType }) {
  return (
    <>
      <SectionHeading
        title="1. Select Operation Type"
        subtitle="Choose the inventory movement transaction you wish to record"
      />

      <_View style={styles.operationsGrid}>
        {OPERATIONS.map((op) => {
          const isSelected = activeType === op.type;
          return (
            <_Pressable
              key={op.type}
              onPress={() => onSelectType(op.type)}
              style={[styles.opCard, isSelected && styles.opCardSelected]}
            >
              <_View style={[styles.opIconCircle, { backgroundColor: op.bgColor }]}>
                <Icon name={op.icon} size={18} color={op.color} strokeWidth={2} />
              </_View>

              <_View style={styles.opTextGroup}>
                <_View style={styles.opTitleRow}>
                  <_Text style={[styles.opTitle, isSelected && styles.opTitleSelected]}>
                    {op.title}
                  </_Text>
                  <Badge variant={op.badgeVariant} size="sm">
                    {op.type}
                  </Badge>
                </_View>
                <_Text style={styles.opDesc} numberOfLines={2}>
                  {op.desc}
                </_Text>
              </_View>
            </_Pressable>
          );
        })}
      </_View>
    </>
  );
}
