import {
  View as _View,
  Text as _Text,
  ScrollView as _ScrollView,
  TextInput as _TextInput,
  Pressable as _Pressable,
  ActivityIndicator as _ActivityIndicator,
  Platform,
} from "react-native";
import { COLORS } from "../../theme/colors";
import _Icon from "../../components/ui/Icon";
import _Badge from "../../components/ui/Badge";
import _Button from "../../components/ui/Button";
import _Card from "../../components/ui/Card";
import _Modal from "../../components/ui/Modal";
import _EmptyState from "../../components/ui/EmptyState";
import _LoadingState from "../../components/ui/LoadingState";
import useRecipes from "./hooks/useRecipes";
import styles from "./RecipesScreen.styles";

export default function RecipesScreen({ onNavigateModule: _onNavigateModule }) {
  const {
    loading,
    recipes,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    storeFilter,
    setStoreFilter,
    stores,
    errorMessage,
    inventoryItems,
    selectedRecipe,
    detailLoading,
    detailModalOpen,
    setDetailModalOpen,
    createModalOpen,
    setCreateModalOpen,
    submitting,
    formError,
    formSuccess,
    formData,
    setFormData,
    loadRecipes,
    handleViewRecipe,
    handleToggleStatus,
    addIngredientRow,
    removeIngredientRow,
    updateIngredientRow,
    handleCreateSubmit,
  } = useRecipes();

  return (
    <_ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Top Banner & Control Bar */}
      <_View style={styles.headerRow}>
        <_View style={styles.titleArea}>
          <_Text style={styles.screenTitle}>Standardized Recipes & Formulations</_Text>
          <_Text style={styles.screenSubtitle}>
            Master recipe bills of materials, versioned instructions, yields, and database-backed
            food costing.
          </_Text>
        </_View>

        <_View style={styles.headerActions}>
          <_Button
            title="+ Formulate Recipe"
            variant="primary"
            size="md"
            icon="plus"
            onPress={() => {
              setCreateModalOpen(true);
            }}
          />
        </_View>
      </_View>

      {/* Filter and Search Bar */}
      <_Card style={styles.filterCard}>
        <_View style={styles.filterBar}>
          <_View style={styles.searchBox}>
            <_Icon name="search" size={16} color={COLORS.textSecondary} />
            <_TextInput
              style={styles.searchInput}
              placeholder="Search recipes by code, dish name..."
              placeholderTextColor={COLORS.textMuted}
              value={search}
              onChangeText={setSearch}
            />
            {search ? (
              <_Pressable onPress={() => setSearch("")}>
                <_Icon name="close" size={14} color={COLORS.textMuted} />
              </_Pressable>
            ) : null}
          </_View>

          {/* Status Filter Buttons */}
          <_View style={styles.statusButtons}>
            {[
              { id: "ALL", label: "All Formulations" },
              { id: "ACTIVE", label: "Active" },
              { id: "DRAFT", label: "Inactive / Draft" },
            ].map((btn) => {
              const selected = statusFilter === btn.id;
              return (
                <_Pressable
                  key={btn.id}
                  style={[styles.filterChip, selected && styles.filterChipSelected]}
                  onPress={() => setStatusFilter(btn.id)}
                >
                  <_Text style={[styles.filterChipText, selected && styles.filterChipTextSelected]}>
                    {btn.label}
                  </_Text>
                </_Pressable>
              );
            })}
          </_View>
        </_View>

        {/* Store Scope Tabs: All Kitchens, All Stores Common, and specific Dark Stores */}
        <_View style={styles.storeFilterBar}>
          <_Text style={styles.storeFilterLabel}>Store Scope:</_Text>
          <_Pressable
            style={[styles.filterChip, storeFilter === "ALL" && styles.filterChipSelected]}
            onPress={() => setStoreFilter("ALL")}
          >
            <_Text
              style={[
                styles.filterChipText,
                storeFilter === "ALL" && styles.filterChipTextSelected,
              ]}
            >
              All Kitchens
            </_Text>
          </_Pressable>
          <_Pressable
            style={[styles.filterChip, storeFilter === "COMMON" && styles.filterChipSelected]}
            onPress={() => setStoreFilter("COMMON")}
          >
            <_Text
              style={[
                styles.filterChipText,
                storeFilter === "COMMON" && styles.filterChipTextSelected,
              ]}
            >
              All Stores Common
            </_Text>
          </_Pressable>
          {stores.map((store) => {
            const isSelected = storeFilter === store.id.toString();
            return (
              <_Pressable
                key={store.id}
                style={[styles.filterChip, isSelected && styles.filterChipSelected]}
                onPress={() => setStoreFilter(store.id.toString())}
              >
                <_Text style={[styles.filterChipText, isSelected && styles.filterChipTextSelected]}>
                  {store.storeName}
                </_Text>
              </_Pressable>
            );
          })}
        </_View>
      </_Card>

      {/* Content Rendering: Loading, Error, Empty, or Recipes List */}
      {loading ? (
        <_LoadingState message="Loading recipes from PostgreSQL database..." />
      ) : errorMessage ? (
        <_Card style={styles.errorCard}>
          <_Icon name="alert-triangle" size={20} color={COLORS.critical} />
          <_Text style={styles.errorText}>{errorMessage}</_Text>
          <_Button
            title="Retry"
            variant="secondary"
            size="sm"
            onPress={loadRecipes}
            style={styles.retryBtn}
          />
        </_Card>
      ) : recipes.length === 0 ? (
        <_EmptyState
          icon="book-open"
          title="No Master Recipes Found"
          subtitle="There are no standardized recipes recorded for this scope. Formulate your recipe using verified inventory catalog ingredients."
          actionTitle="+ Formulate Recipe"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <_View style={styles.recipesGrid}>
          {recipes.map((r) => {
            const ingCount = r.ingredients ? r.ingredients.length : 0;
            const productName = r.productName || r.product?.name || "Unnamed Formulation";
            const productCode = r.product?.productCode || "-";
            const isCommon = !r.storeId;
            const storeLabel = isCommon ? "All Stores Common" : r.storeName || "Store Specific";

            return (
              <_Card key={r.id} style={styles.recipeCard}>
                <_View style={styles.cardHeader}>
                  <_View style={styles.codeRow}>
                    <_Text style={styles.recipeCode}>{r.recipeCode}</_Text>
                    <_Badge
                      label={`v${r.versionNumber}`}
                      variant="info"
                      size="sm"
                      style={styles.badgeSpacing}
                    />
                    <_Badge
                      label={r.isActive ? "ACTIVE" : "INACTIVE"}
                      variant={r.isActive ? "success" : "neutral"}
                      size="sm"
                      style={styles.badgeSpacing}
                    />
                    <_Badge
                      label={storeLabel}
                      variant={isCommon ? "info" : "primary"}
                      size="sm"
                      style={styles.badgeSpacing}
                    />
                  </_View>
                  <_Text style={styles.dishName} numberOfLines={1}>
                    {productName}
                  </_Text>
                  <_Text style={styles.productCodeMeta}>SKU: {productCode}</_Text>
                </_View>

                {/* Key Recipe Metrics */}
                <_View style={styles.statsRow}>
                  <_View style={styles.statItem}>
                    <_Text style={styles.statLabel}>Portion Yield</_Text>
                    <_Text style={styles.statValue}>
                      {r.portionSize
                        ? `${Number(r.portionSize).toFixed(1)} Portions`
                        : "1.0 Portion"}
                    </_Text>
                  </_View>

                  <_View style={styles.statItem}>
                    <_Text style={styles.statLabel}>Prep Time</_Text>
                    <_Text style={styles.statValue}>
                      {r.preparationTimeMinutes ? `${r.preparationTimeMinutes} min` : "—"}
                    </_Text>
                  </_View>

                  <_View style={styles.statItem}>
                    <_Text style={styles.statLabel}>Est. Cost</_Text>
                    <_Text style={styles.statValue}>
                      {r.estimatedFoodCost ? `₹${Number(r.estimatedFoodCost).toFixed(2)}` : "—"}
                    </_Text>
                  </_View>

                  <_View style={styles.statItem}>
                    <_Text style={styles.statLabel}>BOM Items</_Text>
                    <_Text style={styles.statValue}>{ingCount} SKUs</_Text>
                  </_View>
                </_View>

                {/* Instructions snippet */}
                {r.preparationInstructions ? (
                  <_View style={styles.instructionsPreview}>
                    <_Text style={styles.instructionsText} numberOfLines={2}>
                      {r.preparationInstructions}
                    </_Text>
                  </_View>
                ) : null}

                {/* Card Footer Actions */}
                <_View style={styles.cardFooter}>
                  <_Button
                    title="View Ingredients"
                    variant="secondary"
                    size="sm"
                    icon="book-open"
                    onPress={() => handleViewRecipe(r.id)}
                  />
                  <_Button
                    title={r.isActive ? "Deactivate" : "Activate"}
                    variant={r.isActive ? "neutral" : "primary"}
                    size="sm"
                    onPress={() => handleToggleStatus(r)}
                  />
                </_View>
              </_Card>
            );
          })}
        </_View>
      )}

      {/* ================= RECIPE DETAILS MODAL ================= */}
      <_Modal
        visible={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={selectedRecipe?.productName || selectedRecipe?.product?.name || "Recipe Details"}
        subtitle={`Recipe Code: ${selectedRecipe?.recipeCode || ""} • Version ${selectedRecipe?.versionNumber || 1}`}
        maxWidth={620}
        secondaryActionTitle="Close"
      >
        {detailLoading || !selectedRecipe ? (
          <_ActivityIndicator size="small" color={COLORS.primary} style={styles.indicatorSpacing} />
        ) : (
          <_View style={styles.modalBody}>
            {/* Meta Row */}
            <_View style={styles.metaBadgeRow}>
              <_Badge
                label={selectedRecipe.isActive ? "ACTIVE MASTER RECIPE" : "INACTIVE FORMULATION"}
                variant={selectedRecipe.isActive ? "success" : "neutral"}
              />
              <_Badge
                label={
                  selectedRecipe.storeId
                    ? `Store: ${selectedRecipe.storeName || selectedRecipe.store?.storeName || "Store Specific"}`
                    : "Scope: All Stores Common (Central)"
                }
                variant={selectedRecipe.storeId ? "primary" : "info"}
              />
              <_Text style={styles.metaAuthor}>
                Formulated by:{" "}
                {selectedRecipe.staffName || selectedRecipe.createdBy?.name || "Kitchen Chef"} (
                {selectedRecipe.createdBy?.role || "CHEF"})
              </_Text>
            </_View>

            {/* Metrics Bar */}
            <_View style={styles.detailStatsBar}>
              <_View style={styles.detailStatBox}>
                <_Text style={styles.detailStatTitle}>Portion Yield</_Text>
                <_Text style={styles.detailStatNum}>
                  {Number(selectedRecipe.portionSize || 1).toFixed(1)} Portions
                </_Text>
              </_View>
              <_View style={styles.detailStatBox}>
                <_Text style={styles.detailStatTitle}>Prep Time</_Text>
                <_Text style={styles.detailStatNum}>
                  {selectedRecipe.preparationTimeMinutes
                    ? `${selectedRecipe.preparationTimeMinutes} min`
                    : "Not set"}
                </_Text>
              </_View>
              <_View style={styles.detailStatBox}>
                <_Text style={styles.detailStatTitle}>Est. Food Cost</_Text>
                <_Text style={styles.detailStatNum}>
                  {selectedRecipe.estimatedFoodCost
                    ? `₹${Number(selectedRecipe.estimatedFoodCost).toFixed(2)}`
                    : "Not calculated"}
                </_Text>
              </_View>
            </_View>

            {/* Instructions */}
            {selectedRecipe.preparationInstructions ? (
              <_View style={styles.instructionsSection}>
                <_Text style={styles.sectionHeaderTitle}>Standard Operating Instructions</_Text>
                <_Text style={styles.fullInstructionsText}>
                  {selectedRecipe.preparationInstructions}
                </_Text>
              </_View>
            ) : null}

            {/* Bill of Materials (Ingredients) Table */}
            <_View style={styles.ingredientsSection}>
              <_Text style={styles.sectionHeaderTitle}>
                Bill of Materials ({selectedRecipe.ingredients?.length || 0} Ingredients)
              </_Text>

              {!selectedRecipe.ingredients || selectedRecipe.ingredients.length === 0 ? (
                <_Text style={styles.noIngredientsText}>
                  No specific ingredients mapped to this formulation.
                </_Text>
              ) : (
                <_View style={styles.tableBox}>
                  <_View style={styles.tableHeaderRow}>
                    <_Text style={[styles.tableTh, styles.colCode]}>Item Code</_Text>
                    <_Text style={[styles.tableTh, styles.colName]}>Ingredient Name</_Text>
                    <_Text style={[styles.tableTh, styles.colQty]}>Quantity</_Text>
                    <_Text style={[styles.tableTh, styles.colUnit]}>Unit</_Text>
                  </_View>

                  {selectedRecipe.ingredients.map((ing) => (
                    <_View key={ing.id} style={styles.tableRow}>
                      <_Text style={[styles.tableTd, styles.codeFont, styles.colCode]}>
                        {ing.item?.itemCode || `IT${ing.itemId}`}
                      </_Text>
                      <_Text style={[styles.tableTdBold, styles.colName]} numberOfLines={1}>
                        {ing.itemName || ing.item?.itemName || `Item #${ing.itemId}`}
                      </_Text>
                      <_Text style={[styles.tableTd, styles.colQty]}>
                        {Number(ing.quantityRequired).toFixed(3)}
                      </_Text>
                      <_Text style={[styles.tableTdMuted, styles.colUnit]}>{ing.unit}</_Text>
                    </_View>
                  ))}
                </_View>
              )}
            </_View>

            {/* Version History if available */}
            {selectedRecipe.product?.recipes && selectedRecipe.product.recipes.length > 1 ? (
              <_View style={styles.historySection}>
                <_Text style={styles.sectionHeaderTitle}>Formulation Revision History</_Text>
                {selectedRecipe.product.recipes.map((v) => (
                  <_View key={v.id} style={styles.versionRow}>
                    <_Text style={styles.versionCode}>
                      {v.recipeCode} (v{v.versionNumber})
                    </_Text>
                    <_Badge
                      label={v.isActive ? "CURRENT ACTIVE" : "ARCHIVED"}
                      variant={v.isActive ? "success" : "neutral"}
                      size="sm"
                    />
                    <_Text style={styles.versionDate}>
                      {new Date(v.createdAt).toLocaleDateString()}
                    </_Text>
                  </_View>
                ))}
              </_View>
            ) : null}
          </_View>
        )}
      </_Modal>

      {/* ================= CREATE RECIPE MODAL ================= */}
      <_Modal
        visible={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Formulate Standard Recipe"
        subtitle="Define yield, instructions, and map real catalog ingredients."
        maxWidth={640}
        primaryActionTitle={submitting ? "Saving..." : "Save Formulation"}
        onPrimaryAction={handleCreateSubmit}
        secondaryActionTitle="Cancel"
      >
        <_ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
          {formError ? (
            <_View style={styles.formAlertError}>
              <_Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <_Text style={styles.formAlertText}>{formError}</_Text>
            </_View>
          ) : null}

          {formSuccess ? (
            <_View style={styles.formAlertSuccess}>
              <_Icon name="check-square" size={16} color={COLORS.success} />
              <_Text style={styles.formAlertSuccessText}>{formSuccess}</_Text>
            </_View>
          ) : null}

          {/* Product Name */}
          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Dish / Product Name *</_Text>
            <_TextInput
              style={styles.formInput}
              placeholder="e.g. Hyderabad Special Brown Rice Bowl"
              placeholderTextColor={COLORS.textMuted}
              value={formData.productName}
              onChangeText={(text) => setFormData((p) => ({ ...p, productName: text }))}
            />
          </_View>

          {/* Kitchen Store Scope Picker */}
          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Kitchen Store Scope</_Text>
            {Platform.OS === "web" ? (
              <select
                style={styles.webSelect}
                value={formData.storeId}
                onChange={(e) => setFormData((p) => ({ ...p, storeId: e.target.value }))}
              >
                <option value="">-- All Stores (Common Commissary Recipe) --</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.storeName} ({s.storeCode})
                  </option>
                ))}
              </select>
            ) : (
              <_TextInput
                style={styles.formInput}
                placeholder="Store ID (blank for common)"
                value={formData.storeId}
                onChangeText={(val) => setFormData((p) => ({ ...p, storeId: val }))}
              />
            )}
          </_View>

          {/* Portion Size, Prep Time & Cost Row */}
          <_View style={styles.formRow}>
            <_View style={[styles.formGroup, styles.formColThird]}>
              <_Text style={styles.formLabel}>Portion Yield *</_Text>
              <_TextInput
                style={styles.formInput}
                keyboardType="numeric"
                placeholder="1"
                placeholderTextColor={COLORS.textMuted}
                value={formData.portionSize}
                onChangeText={(text) => setFormData((p) => ({ ...p, portionSize: text }))}
              />
            </_View>

            <_View style={[styles.formGroup, styles.formColThird]}>
              <_Text style={styles.formLabel}>Prep Time (mins)</_Text>
              <_TextInput
                style={styles.formInput}
                keyboardType="numeric"
                placeholder="e.g. 25"
                placeholderTextColor={COLORS.textMuted}
                value={formData.preparationTimeMinutes}
                onChangeText={(text) =>
                  setFormData((p) => ({ ...p, preparationTimeMinutes: text }))
                }
              />
            </_View>

            <_View style={[styles.formGroup, styles.formColThirdLast]}>
              <_Text style={styles.formLabel}>Est. Food Cost (₹)</_Text>
              <_TextInput
                style={styles.formInput}
                keyboardType="numeric"
                placeholder="e.g. 45.00"
                placeholderTextColor={COLORS.textMuted}
                value={formData.estimatedFoodCost}
                onChangeText={(text) => setFormData((p) => ({ ...p, estimatedFoodCost: text }))}
              />
            </_View>
          </_View>

          {/* Instructions */}
          <_View style={styles.formGroup}>
            <_Text style={styles.formLabel}>Preparation Instructions & Standard Procedure</_Text>
            <_TextInput
              style={[styles.formInput, styles.formTextArea]}
              multiline
              numberOfLines={3}
              placeholder="Step-by-step SOP: Rinse grains, cook for 20 mins at medium flame..."
              placeholderTextColor={COLORS.textMuted}
              value={formData.preparationInstructions}
              onChangeText={(text) => setFormData((p) => ({ ...p, preparationInstructions: text }))}
            />
          </_View>

          {/* Active Status Switch */}
          <_Pressable
            style={styles.toggleRow}
            onPress={() => setFormData((p) => ({ ...p, isActive: !p.isActive }))}
          >
            <_View style={[styles.checkbox, formData.isActive && styles.checkboxActive]}>
              {formData.isActive ? <_Icon name="check-square" size={14} color="#FFF" /> : null}
            </_View>
            <_Text style={styles.toggleText}>Set as Active Master Formulation for Kitchens</_Text>
          </_Pressable>

          {/* Ingredients Builder */}
          <_View style={styles.ingredientsBuilder}>
            <_View style={styles.builderHeader}>
              <_Text style={styles.builderTitle}>Ingredient Bill of Materials</_Text>
              <_Button
                title="+ Add Item"
                variant="secondary"
                size="sm"
                onPress={addIngredientRow}
              />
            </_View>

            {formData.ingredients.map((ing, idx) => (
              <_View key={idx} style={styles.ingredientRow}>
                {/* Item Select Dropdown */}
                <_View style={styles.ingredientItemCol}>
                  {Platform.OS === "web" ? (
                    <select
                      style={styles.webSelect}
                      value={ing.itemId}
                      onChange={(e) => updateIngredientRow(idx, "itemId", e.target.value)}
                    >
                      <option value="">-- Select Master Ingredient --</option>
                      {inventoryItems.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.itemName} ({item.itemCode}) [{item.stockUnit}]
                        </option>
                      ))}
                    </select>
                  ) : (
                    <_TextInput
                      style={styles.formInput}
                      placeholder="Item ID"
                      value={ing.itemId}
                      onChangeText={(val) => updateIngredientRow(idx, "itemId", val)}
                    />
                  )}
                </_View>

                {/* Quantity */}
                <_View style={styles.ingredientQtyCol}>
                  <_TextInput
                    style={styles.formInput}
                    placeholder="Qty"
                    keyboardType="numeric"
                    placeholderTextColor={COLORS.textMuted}
                    value={ing.quantityRequired}
                    onChangeText={(val) => updateIngredientRow(idx, "quantityRequired", val)}
                  />
                </_View>

                {/* Unit */}
                <_View style={styles.ingredientUnitCol}>
                  <_TextInput
                    style={styles.formInput}
                    placeholder="Unit"
                    placeholderTextColor={COLORS.textMuted}
                    value={ing.unit}
                    onChangeText={(val) => updateIngredientRow(idx, "unit", val)}
                  />
                </_View>

                {/* Delete row */}
                {formData.ingredients.length > 1 ? (
                  <_Pressable style={styles.deleteRowBtn} onPress={() => removeIngredientRow(idx)}>
                    <_Icon name="close" size={14} color={COLORS.critical} />
                  </_Pressable>
                ) : null}
              </_View>
            ))}
          </_View>
        </_ScrollView>
      </_Modal>
    </_ScrollView>
  );
}
