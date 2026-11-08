import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  TextInput as _TextInput,
  useWindowDimensions,
  Pressable as _Pressable,
  ActivityIndicator as _ActivityIndicator,
} from "react-native";
import { COLORS } from "../../theme/colors";
import { SHADOWS } from "../../theme/shadows";
import SectionHeading from "../../components/ui/SectionHeading";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import EmptyState from "../../components/ui/EmptyState";
import LoadingState from "../../components/ui/LoadingState";
import { useStores } from "./hooks/useStores";
import StoreCard from "./components/StoreCard";
import StoreCreateModal from "./components/StoreCreateModal";
import StoreEditModal from "./components/StoreEditModal";
import StoreDetailModal from "./components/StoreDetailModal";
import { styles } from "./StoresScreen.styles";

export default function StoresScreen({ selectedStore = "ALL", onSelectStore, onNavigateModule }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;
  const isTablet = width >= 640 && width < 992;

  const {
    stores,
    loading,
    error,
    refreshing,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    createModalOpen,
    setCreateModalOpen,
    editModalOpen,
    setEditModalOpen,
    detailModalOpen,
    setDetailModalOpen,
    activeStore,
    formName,
    setFormName,
    formAddress,
    setFormAddress,
    formLat,
    setFormLat,
    formLng,
    setFormLng,
    formIsActive,
    setFormIsActive,
    formError,
    isSubmitting,
    feedbackToast,
    setFeedbackToast,
    loadData,
    handleRefresh,
    openCreateModal,
    openEditModal,
    openDetailModal,
    handleCreateSubmit,
    handleEditSubmit,
    filteredStores,
  } = useStores();

  if (loading && !refreshing) {
    return <LoadingState message="Loading dark stores from database..." />;
  }

  if (error && stores.length === 0) {
    return (
      <_View style={styles.errorContainer}>
        <Icon name="alert-triangle" size={36} color={COLORS.critical} />
        <_Text style={styles.errorTitle}>Failed to Connect to Database API</_Text>
        <_Text style={styles.errorMessage}>{error}</_Text>
        <Button
          title="Retry Loading"
          variant="primary"
          size="md"
          onPress={loadData}
          style={styles.retryBtn}
        />
      </_View>
    );
  }

  return (
    <_ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={true}
    >
      {/* Toast */}
      {feedbackToast ? (
        <_View style={styles.toast}>
          <Icon name="check-circle" size={15} color={COLORS.success} />
          <_Text style={styles.toastText}>{feedbackToast}</_Text>
          <_Pressable onPress={() => setFeedbackToast(null)}>
            <Icon name="close" size={13} color={COLORS.textSecondary} />
          </_Pressable>
        </_View>
      ) : null}

      {/* Header Banner */}
      <_View style={[styles.headerCard, SHADOWS.sm]}>
        <_View style={styles.headerTextGroup}>
          <_View style={styles.tagRow}>
            <_View style={styles.accentDot} />
            <_Text style={styles.eyebrow}>FACILITY MANAGEMENT</_Text>
            <_Text style={styles.divider}>·</_Text>
            <_Text style={styles.location}>
              {stores.length} {stores.length === 1 ? "Dark Store" : "Dark Stores"} Active
            </_Text>
          </_View>
          <_Text style={styles.title}>Kitchens & Dark Stores</_Text>
          <_Text style={styles.subtitle}>
            Manage production kitchens, cloud delivery hubs, geolocation coordinates, and dispatch
            facilities.
          </_Text>
        </_View>

        <_View style={styles.headerActionRow}>
          <Button
            title="+ Add Dark Store"
            variant="primary"
            size="md"
            iconLeft="plus"
            onPress={openCreateModal}
          />
          <_Pressable
            onPress={handleRefresh}
            style={({ hovered, pressed }) => [
              styles.iconBtn,
              hovered && styles.iconBtnHovered,
              pressed && styles.iconBtnPressed,
            ]}
          >
            {refreshing ? (
              <_ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <Icon name="refresh" size={16} color={COLORS.textSecondary} />
            )}
          </_Pressable>
        </_View>
      </_View>

      {/* Search & Filter Bar */}
      <_View style={styles.filterBar}>
        <_View style={styles.searchBox}>
          <Icon name="search" size={15} color={COLORS.textMuted} />
          <_TextInput
            style={styles.searchInput}
            placeholder="Search stores by name, code, or address..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <_Pressable onPress={() => setSearchQuery("")}>
              <Icon name="close" size={14} color={COLORS.textMuted} />
            </_Pressable>
          ) : null}
        </_View>

        <_View style={styles.statusChips}>
          {["ALL", "ACTIVE", "INACTIVE"].map((status) => {
            const isSel = statusFilter === status;
            return (
              <_Pressable
                key={status}
                onPress={() => setStatusFilter(status)}
                style={[styles.statusChip, isSel && styles.statusChipSelected]}
              >
                <_Text style={[styles.statusChipText, isSel && styles.statusChipTextSelected]}>
                  {status === "ALL"
                    ? "All Statuses"
                    : status === "ACTIVE"
                      ? "Operational"
                      : "Inactive"}
                </_Text>
              </_Pressable>
            );
          })}
        </_View>
      </_View>

      {/* Stores List */}
      <SectionHeading
        title="Registered Dark Stores"
        subtitle={`Showing ${filteredStores.length} of ${stores.length} stores`}
      />

      {filteredStores.length === 0 ? (
        <Card style={styles.emptyCard}>
          <EmptyState
            title={searchQuery ? "No matching stores found" : "No dark stores in database"}
            subtitle={
              searchQuery
                ? `No stores match your search for "${searchQuery}". Clear query to see all.`
                : "No store records exist in PostgreSQL yet. Click '+ Add Dark Store' to create your first store."
            }
            actionTitle={searchQuery ? "Clear Search" : "+ Create Dark Store"}
            onAction={searchQuery ? () => setSearchQuery("") : openCreateModal}
          />
        </Card>
      ) : (
        <_View
          style={[
            styles.storesGrid,
            isDesktop && styles.storesGridDesktop,
            isTablet && styles.storesGridTablet,
          ]}
        >
          {filteredStores.map((store) => {
            const isSelected =
              String(selectedStore) === String(store.id) || selectedStore === store.storeCode;

            return (
              <StoreCard
                key={store.id}
                store={store}
                isSelected={isSelected}
                onSelectStore={onSelectStore}
                onNavigateModule={onNavigateModule}
                onEdit={openEditModal}
                onDetail={openDetailModal}
              />
            );
          })}
        </_View>
      )}

      {/* CREATE STORE MODAL */}
      <StoreCreateModal
        visible={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateSubmit}
        isSubmitting={isSubmitting}
        formName={formName}
        setFormName={setFormName}
        formAddress={formAddress}
        setFormAddress={setFormAddress}
        formLat={formLat}
        setFormLat={setFormLat}
        formLng={formLng}
        setFormLng={setFormLng}
        formError={formError}
      />

      {/* EDIT STORE MODAL */}
      <StoreEditModal
        visible={editModalOpen}
        activeStore={activeStore}
        onClose={() => setEditModalOpen(false)}
        onSubmit={handleEditSubmit}
        isSubmitting={isSubmitting}
        formName={formName}
        setFormName={setFormName}
        formAddress={formAddress}
        setFormAddress={setFormAddress}
        formLat={formLat}
        setFormLat={setFormLat}
        formLng={formLng}
        setFormLng={setFormLng}
        formIsActive={formIsActive}
        setFormIsActive={setFormIsActive}
        formError={formError}
      />

      {/* STORE DETAILS MODAL */}
      <StoreDetailModal
        visible={detailModalOpen}
        activeStore={activeStore}
        onClose={() => setDetailModalOpen(false)}
      />
    </_ScrollView>
  );
}
