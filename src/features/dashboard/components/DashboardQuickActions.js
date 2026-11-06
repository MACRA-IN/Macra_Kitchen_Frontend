import { View as _View, Text as _Text, Pressable as _Pressable } from "react-native";
import { COLORS } from "../../../theme/colors";
import _SectionHeading from "../../../components/ui/SectionHeading";
import _Icon from "../../../components/ui/Icon";
import { styles } from "../DashboardScreen.styles";

export default function DashboardQuickActions({
  quickActions = [],
  navigate,
  onCloseQuickActionModal,
}) {
  return (
    <>
      <_SectionHeading
        title="Quick Operational Actions"
        subtitle="Direct pathways to ledger mutations and inventory workflows"
      />

      <_View style={styles.quickActionsGrid}>
        {quickActions.map((action) => (
          <_Pressable
            key={action.id}
            onPress={() => {
              if (onCloseQuickActionModal) onCloseQuickActionModal();
              if (navigate) navigate(action.moduleId, action.operation);
            }}
            style={({ hovered, pressed }) => [
              styles.quickActionCard,
              hovered && styles.quickActionCardHovered,
              pressed && styles.quickActionCardPressed,
            ]}
            accessibilityRole="button"
          >
            <_View style={[styles.quickActionIconBox, { backgroundColor: action.bgColor }]}>
              <_Icon name={action.icon} size={16} color={action.color} strokeWidth={2} />
            </_View>
            <_View style={styles.quickActionTextGroup}>
              <_Text style={styles.quickActionTitle}>{action.label}</_Text>
              <_Text style={styles.quickActionDesc} numberOfLines={1}>
                {action.description}
              </_Text>
            </_View>
            <_Icon
              name="chevronRight"
              size={13}
              color={COLORS.textMuted}
              style={styles.quickActionChevron}
            />
          </_Pressable>
        ))}
      </_View>
    </>
  );
}
