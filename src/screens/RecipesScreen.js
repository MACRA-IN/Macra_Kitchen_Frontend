import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
} from "react-native";
import { COLORS } from "../theme/colors";
import { TYPOGRAPHY } from "../theme/typography";
import Icon from "../components/common/Icon";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Modal from "../components/common/Modal";
import EmptyState from "../components/common/EmptyState";
import LoadingState from "../components/common/LoadingState";
import {
  fetchRecipes,
  getRecipe,
  createRecipe,
  toggleRecipeStatus,
} from "../services/recipes.service";
import { fetchItems } from "../services/inventory.service";

export default function RecipesScreen({ onNavigateModule }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 992;

  // Data states
  const [loading, setLoading] = useState(true);
  const [recipes, setRecipes] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [errorMessage, setErrorMessage] = useState(null);

  // Available inventory items for ingredient selection
  const [inventoryItems, setInventoryItems] = useState([]);

  // Detail Modal state
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Create Modal state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    productName: "",
    portionSize: "1",
    preparationTimeMinutes: "",
    estimatedFoodCost: "",
    preparationInstructions: "",
    isActive: true,
    ingredients: [{ itemId: "", quantityRequired: "", unit: "kg" }],
  });

  // Load recipes from live backend database
  const loadRecipes = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const res = await fetchRecipes({ search, status: statusFilter });
      setRecipes(res.recipes || []);
      setTotalCount(res.total || 0);
    } catch (err) {
      console.warn("Failed to load recipes:", err.message);
      setErrorMessage(err.message || "Failed to load recipes from backend");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  // Load inventory catalog for ingredient picker
  useEffect(() => {
    fetchItems()
      .then((data) => {
        if (Array.isArray(data)) setInventoryItems(data);
      })
      .catch((err) => console.warn("Failed to load inventory items:", err.message));
  }, []);

  // View Recipe Details
  const handleViewRecipe = async (recipeId) => {
    try {
      setDetailLoading(true);
      setDetailModalOpen(true);
      const fullRecipe = await getRecipe(recipeId);
      setSelectedRecipe(fullRecipe);
    } catch (err) {
      console.warn("Failed to fetch recipe details:", err.message);
      alert("Error loading recipe details: " + err.message);
      setDetailModalOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  // Toggle Recipe Active Status
  const handleToggleStatus = async (recipe) => {
    try {
      const nextActive = !recipe.isActive;
      await toggleRecipeStatus(recipe.id, nextActive);
      loadRecipes();
      if (selectedRecipe && selectedRecipe.id === recipe.id) {
        setSelectedRecipe((prev) => ({ ...prev, isActive: nextActive }));
      }
    } catch (err) {
      alert("Status update failed: " + err.message);
    }
  };

  // Add / Remove ingredient row in create form
  const addIngredientRow = () => {
    setFormData((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, { itemId: "", quantityRequired: "", unit: "kg" }],
    }));
  };

  const removeIngredientRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index),
    }));
  };

  const updateIngredientRow = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.ingredients];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, ingredients: updated };
    });
  };

  // Submit new recipe formulation
  const handleCreateSubmit = async () => {
    setFormError(null);
    setFormSuccess(null);

    if (!formData.productName.trim()) {
      setFormError("Please enter a product / recipe name.");
      return;
    }

    const validIngredients = formData.ingredients.filter(
      (ing) => ing.itemId && Number(ing.quantityRequired) > 0
    );

    const payload = {
      productName: formData.productName.trim(),
      portionSize: Number(formData.portionSize) || 1,
      preparationTimeMinutes: formData.preparationTimeMinutes
        ? Number(formData.preparationTimeMinutes)
        : undefined,
      estimatedFoodCost: formData.estimatedFoodCost
        ? Number(formData.estimatedFoodCost)
        : undefined,
      preparationInstructions: formData.preparationInstructions.trim() || undefined,
      isActive: formData.isActive,
      ingredients: validIngredients.map((i) => ({
        itemId: i.itemId,
        quantityRequired: Number(i.quantityRequired),
        unit: i.unit.trim() || "kg",
      })),
    };

    try {
      setSubmitting(true);
      await createRecipe(payload);
      setFormSuccess("Recipe formulated and saved to PostgreSQL successfully!");
      setTimeout(() => {
        setCreateModalOpen(false);
        setFormSuccess(null);
        setFormData({
          productName: "",
          portionSize: "1",
          preparationTimeMinutes: "",
          estimatedFoodCost: "",
          preparationInstructions: "",
          isActive: true,
          ingredients: [{ itemId: "", quantityRequired: "", unit: "kg" }],
        });
        loadRecipes();
      }, 700);
    } catch (err) {
      setFormError(err.message || "Failed to create recipe formulation");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Top Banner & Control Bar */}
      <View style={styles.headerRow}>
        <View style={styles.titleArea}>
          <Text style={styles.screenTitle}>Standardized Recipes & Formulations</Text>
          <Text style={styles.screenSubtitle}>
            Master recipe bills of materials, versioned instructions, yields, and database-backed
            food costing.
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Button
            title="+ Formulate Recipe"
            variant="primary"
            size="md"
            icon="plus"
            onPress={() => {
              setFormError(null);
              setFormSuccess(null);
              setCreateModalOpen(true);
            }}
          />
        </View>
      </View>

      {/* Filter and Search Bar */}
      <Card style={styles.filterCard}>
        <View style={styles.filterBar}>
          <View style={styles.searchBox}>
            <Icon name="search" size={16} color={COLORS.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search recipes by code, dish name..."
              placeholderTextColor={COLORS.textMuted}
              value={search}
              onChangeText={setSearch}
            />
            {search ? (
              <Pressable onPress={() => setSearch("")}>
                <Icon name="close" size={14} color={COLORS.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {/* Status Filter Buttons */}
          <View style={styles.statusButtons}>
            {[
              { id: "ALL", label: "All Formulations" },
              { id: "ACTIVE", label: "Active" },
              { id: "DRAFT", label: "Inactive / Draft" },
            ].map((btn) => {
              const selected = statusFilter === btn.id;
              return (
                <Pressable
                  key={btn.id}
                  style={[styles.filterChip, selected && styles.filterChipSelected]}
                  onPress={() => setStatusFilter(btn.id)}
                >
                  <Text style={[styles.filterChipText, selected && styles.filterChipTextSelected]}>
                    {btn.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Card>

      {/* Content Rendering: Loading, Error, Empty, or Recipes List */}
      {loading ? (
        <LoadingState message="Loading recipes from PostgreSQL database..." />
      ) : errorMessage ? (
        <Card style={styles.errorCard}>
          <Icon name="alert-triangle" size={20} color={COLORS.critical} />
          <Text style={styles.errorText}>{errorMessage}</Text>
          <Button
            title="Retry"
            variant="secondary"
            size="sm"
            onPress={loadRecipes}
            style={{ marginTop: 8 }}
          />
        </Card>
      ) : recipes.length === 0 ? (
        <EmptyState
          icon="book-open"
          title="No Master Recipes Found"
          subtitle="There are no standardized recipes recorded in the database yet. Formulate your first recipe using verified inventory catalog ingredients."
          actionTitle="+ Formulate First Recipe"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <View style={styles.recipesGrid}>
          {recipes.map((r) => {
            const ingCount = r.ingredients ? r.ingredients.length : 0;
            const productName = r.product ? r.product.name : "Unnamed Formulation";
            const productCode = r.product ? r.product.productCode : "-";

            return (
              <Card key={r.id} style={styles.recipeCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.codeRow}>
                    <Text style={styles.recipeCode}>{r.recipeCode}</Text>
                    <Badge
                      label={`v${r.versionNumber}`}
                      variant="info"
                      size="sm"
                      style={{ marginLeft: 6 }}
                    />
                    <Badge
                      label={r.isActive ? "ACTIVE" : "INACTIVE"}
                      variant={r.isActive ? "success" : "neutral"}
                      size="sm"
                      style={{ marginLeft: 6 }}
                    />
                  </View>
                  <Text style={styles.dishName} numberOfLines={1}>
                    {productName}
                  </Text>
                  <Text style={styles.productCodeMeta}>SKU: {productCode}</Text>
                </View>

                {/* Key Recipe Metrics */}
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Portion Yield</Text>
                    <Text style={styles.statValue}>
                      {r.portionSize
                        ? `${Number(r.portionSize).toFixed(1)} Portions`
                        : "1.0 Portion"}
                    </Text>
                  </View>

                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Prep Time</Text>
                    <Text style={styles.statValue}>
                      {r.preparationTimeMinutes ? `${r.preparationTimeMinutes} min` : "—"}
                    </Text>
                  </View>

                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Est. Cost</Text>
                    <Text style={styles.statValue}>
                      {r.estimatedFoodCost ? `₹${Number(r.estimatedFoodCost).toFixed(2)}` : "—"}
                    </Text>
                  </View>

                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>BOM Items</Text>
                    <Text style={styles.statValue}>{ingCount} SKUs</Text>
                  </View>
                </View>

                {/* Instructions snippet */}
                {r.preparationInstructions ? (
                  <View style={styles.instructionsPreview}>
                    <Text style={styles.instructionsText} numberOfLines={2}>
                      {r.preparationInstructions}
                    </Text>
                  </View>
                ) : null}

                {/* Card Footer Actions */}
                <View style={styles.cardFooter}>
                  <Button
                    title="View Ingredients"
                    variant="secondary"
                    size="sm"
                    icon="book-open"
                    onPress={() => handleViewRecipe(r.id)}
                  />
                  <Button
                    title={r.isActive ? "Deactivate" : "Activate"}
                    variant={r.isActive ? "neutral" : "primary"}
                    size="sm"
                    onPress={() => handleToggleStatus(r)}
                  />
                </View>
              </Card>
            );
          })}
        </View>
      )}

      {/* ================= RECIPE DETAILS MODAL ================= */}
      <Modal
        visible={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={selectedRecipe?.product?.name || "Recipe Details"}
        subtitle={`Recipe Code: ${selectedRecipe?.recipeCode || ""} • Version ${selectedRecipe?.versionNumber || 1}`}
        maxWidth={620}
        secondaryActionTitle="Close"
      >
        {detailLoading || !selectedRecipe ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: 24 }} />
        ) : (
          <View style={styles.modalBody}>
            {/* Meta Row */}
            <View style={styles.metaBadgeRow}>
              <Badge
                label={selectedRecipe.isActive ? "ACTIVE MASTER RECIPE" : "INACTIVE FORMULATION"}
                variant={selectedRecipe.isActive ? "success" : "neutral"}
              />
              <Text style={styles.metaAuthor}>
                Formulated by: {selectedRecipe.createdBy?.name || "Kitchen Chef"} (
                {selectedRecipe.createdBy?.role || "CHEF"})
              </Text>
            </View>

            {/* Metrics Bar */}
            <View style={styles.detailStatsBar}>
              <View style={styles.detailStatBox}>
                <Text style={styles.detailStatTitle}>Portion Yield</Text>
                <Text style={styles.detailStatNum}>
                  {Number(selectedRecipe.portionSize || 1).toFixed(1)} Portions
                </Text>
              </View>
              <View style={styles.detailStatBox}>
                <Text style={styles.detailStatTitle}>Prep Time</Text>
                <Text style={styles.detailStatNum}>
                  {selectedRecipe.preparationTimeMinutes
                    ? `${selectedRecipe.preparationTimeMinutes} min`
                    : "Not set"}
                </Text>
              </View>
              <View style={styles.detailStatBox}>
                <Text style={styles.detailStatTitle}>Est. Food Cost</Text>
                <Text style={styles.detailStatNum}>
                  {selectedRecipe.estimatedFoodCost
                    ? `₹${Number(selectedRecipe.estimatedFoodCost).toFixed(2)}`
                    : "Not calculated"}
                </Text>
              </View>
            </View>

            {/* Instructions */}
            {selectedRecipe.preparationInstructions ? (
              <View style={styles.instructionsSection}>
                <Text style={styles.sectionHeaderTitle}>Standard Operating Instructions</Text>
                <Text style={styles.fullInstructionsText}>
                  {selectedRecipe.preparationInstructions}
                </Text>
              </View>
            ) : null}

            {/* Bill of Materials (Ingredients) Table */}
            <View style={styles.ingredientsSection}>
              <Text style={styles.sectionHeaderTitle}>
                Bill of Materials ({selectedRecipe.ingredients?.length || 0} Ingredients)
              </Text>

              {!selectedRecipe.ingredients || selectedRecipe.ingredients.length === 0 ? (
                <Text style={styles.noIngredientsText}>
                  No specific ingredients mapped to this formulation.
                </Text>
              ) : (
                <View style={styles.tableBox}>
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableTh, { flex: 1.2 }]}>Item Code</Text>
                    <Text style={[styles.tableTh, { flex: 2 }]}>Ingredient Name</Text>
                    <Text style={[styles.tableTh, { flex: 1, textAlign: "right" }]}>Quantity</Text>
                    <Text style={[styles.tableTh, { flex: 0.8, textAlign: "right" }]}>Unit</Text>
                  </View>

                  {selectedRecipe.ingredients.map((ing) => (
                    <View key={ing.id} style={styles.tableRow}>
                      <Text style={[styles.tableTd, styles.codeFont, { flex: 1.2 }]}>
                        {ing.item?.itemCode || `IT${ing.itemId}`}
                      </Text>
                      <Text
                        style={[styles.tableTd, { flex: 2, fontWeight: "500" }]}
                        numberOfLines={1}
                      >
                        {ing.item?.itemName || `Item #${ing.itemId}`}
                      </Text>
                      <Text style={[styles.tableTd, { flex: 1, textAlign: "right" }]}>
                        {Number(ing.quantityRequired).toFixed(3)}
                      </Text>
                      <Text
                        style={[
                          styles.tableTd,
                          { flex: 0.8, textAlign: "right", color: COLORS.textSecondary },
                        ]}
                      >
                        {ing.unit}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Version History if available */}
            {selectedRecipe.product?.recipes && selectedRecipe.product.recipes.length > 1 ? (
              <View style={styles.historySection}>
                <Text style={styles.sectionHeaderTitle}>Formulation Revision History</Text>
                {selectedRecipe.product.recipes.map((v) => (
                  <View key={v.id} style={styles.versionRow}>
                    <Text style={styles.versionCode}>
                      {v.recipeCode} (v{v.versionNumber})
                    </Text>
                    <Badge
                      label={v.isActive ? "CURRENT ACTIVE" : "ARCHIVED"}
                      variant={v.isActive ? "success" : "neutral"}
                      size="sm"
                    />
                    <Text style={styles.versionDate}>
                      {new Date(v.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        )}
      </Modal>

      {/* ================= CREATE RECIPE MODAL ================= */}
      <Modal
        visible={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Formulate Standard Recipe"
        subtitle="Define yield, instructions, and map real catalog ingredients."
        maxWidth={640}
        primaryActionTitle={submitting ? "Saving..." : "Save Formulation"}
        onPrimaryAction={handleCreateSubmit}
        secondaryActionTitle="Cancel"
      >
        <ScrollView style={{ maxHeight: 480 }} showsVerticalScrollIndicator={false}>
          {formError ? (
            <View style={styles.formAlertError}>
              <Icon name="alert-triangle" size={16} color={COLORS.critical} />
              <Text style={styles.formAlertText}>{formError}</Text>
            </View>
          ) : null}

          {formSuccess ? (
            <View style={styles.formAlertSuccess}>
              <Icon name="check-square" size={16} color={COLORS.success} />
              <Text style={styles.formAlertSuccessText}>{formSuccess}</Text>
            </View>
          ) : null}

          {/* Product Name */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Dish / Product Name *</Text>
            <TextInput
              style={styles.formInput}
              placeholder="e.g. Hyderabad Special Brown Rice Bowl"
              placeholderTextColor={COLORS.textMuted}
              value={formData.productName}
              onChangeText={(text) => setFormData((p) => ({ ...p, productName: text }))}
            />
          </View>

          {/* Portion Size, Prep Time & Cost Row */}
          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.formLabel}>Portion Yield *</Text>
              <TextInput
                style={styles.formInput}
                keyboardType="numeric"
                placeholder="1"
                placeholderTextColor={COLORS.textMuted}
                value={formData.portionSize}
                onChangeText={(text) => setFormData((p) => ({ ...p, portionSize: text }))}
              />
            </View>

            <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.formLabel}>Prep Time (mins)</Text>
              <TextInput
                style={styles.formInput}
                keyboardType="numeric"
                placeholder="e.g. 25"
                placeholderTextColor={COLORS.textMuted}
                value={formData.preparationTimeMinutes}
                onChangeText={(text) =>
                  setFormData((p) => ({ ...p, preparationTimeMinutes: text }))
                }
              />
            </View>

            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.formLabel}>Est. Food Cost (₹)</Text>
              <TextInput
                style={styles.formInput}
                keyboardType="numeric"
                placeholder="e.g. 45.00"
                placeholderTextColor={COLORS.textMuted}
                value={formData.estimatedFoodCost}
                onChangeText={(text) => setFormData((p) => ({ ...p, estimatedFoodCost: text }))}
              />
            </View>
          </View>

          {/* Instructions */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Preparation Instructions & Standard Procedure</Text>
            <TextInput
              style={[styles.formInput, styles.formTextArea]}
              multiline
              numberOfLines={3}
              placeholder="Step-by-step SOP: Rinse grains, cook for 20 mins at medium flame..."
              placeholderTextColor={COLORS.textMuted}
              value={formData.preparationInstructions}
              onChangeText={(text) => setFormData((p) => ({ ...p, preparationInstructions: text }))}
            />
          </View>

          {/* Active Status Switch */}
          <Pressable
            style={styles.toggleRow}
            onPress={() => setFormData((p) => ({ ...p, isActive: !p.isActive }))}
          >
            <View style={[styles.checkbox, formData.isActive && styles.checkboxActive]}>
              {formData.isActive ? <Icon name="check-square" size={14} color="#FFF" /> : null}
            </View>
            <Text style={styles.toggleText}>Set as Active Master Formulation for Kitchens</Text>
          </Pressable>

          {/* Ingredients Builder */}
          <View style={styles.ingredientsBuilder}>
            <View style={styles.builderHeader}>
              <Text style={styles.builderTitle}>Ingredient Bill of Materials</Text>
              <Button title="+ Add Item" variant="secondary" size="sm" onPress={addIngredientRow} />
            </View>

            {formData.ingredients.map((ing, idx) => (
              <View key={idx} style={styles.ingredientRow}>
                {/* Item Select Dropdown (Native select / clickable list) */}
                <View style={{ flex: 2, marginRight: 6 }}>
                  {Platform.OS === "web" ? (
                    <select
                      style={{
                        height: 38,
                        borderRadius: 6,
                        borderColor: COLORS.border,
                        borderWidth: 1,
                        paddingHorizontal: 8,
                        fontSize: 13,
                        color: COLORS.textPrimary,
                        backgroundColor: COLORS.surface,
                      }}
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
                    <TextInput
                      style={styles.formInput}
                      placeholder="Item ID"
                      value={ing.itemId}
                      onChangeText={(val) => updateIngredientRow(idx, "itemId", val)}
                    />
                  )}
                </View>

                {/* Quantity */}
                <View style={{ flex: 1, marginRight: 6 }}>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Qty"
                    keyboardType="numeric"
                    placeholderTextColor={COLORS.textMuted}
                    value={ing.quantityRequired}
                    onChangeText={(val) => updateIngredientRow(idx, "quantityRequired", val)}
                  />
                </View>

                {/* Unit */}
                <View style={{ flex: 0.8, marginRight: 6 }}>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Unit"
                    placeholderTextColor={COLORS.textMuted}
                    value={ing.unit}
                    onChangeText={(val) => updateIngredientRow(idx, "unit", val)}
                  />
                </View>

                {/* Delete row */}
                {formData.ingredients.length > 1 ? (
                  <Pressable style={styles.deleteRowBtn} onPress={() => removeIngredientRow(idx)}>
                    <Icon name="close" size={14} color={COLORS.critical} />
                  </Pressable>
                ) : null}
              </View>
            ))}
          </View>
        </ScrollView>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
  },
  titleArea: {
    flex: 1,
    minWidth: 260,
  },
  screenTitle: {
    ...TYPOGRAPHY.pageTitle,
    fontSize: 20,
    color: COLORS.textPrimary,
  },
  screenSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  filterCard: {
    padding: 12,
    marginBottom: 16,
  },
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    height: 36,
    flex: 1,
    minWidth: 220,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
    marginLeft: 8,
    outlineWidth: 0,
  },
  statusButtons: {
    flexDirection: "row",
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  filterChipSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
  },
  filterChipText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  filterChipTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  recipesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  recipeCard: {
    flex: 1,
    minWidth: 320,
    maxWidth: 540,
    padding: 16,
    justifyContent: "space-between",
  },
  cardHeader: {
    marginBottom: 12,
  },
  codeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  recipeCode: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  dishName: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  productCodeMeta: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
  },
  statItem: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: 2,
    textTransform: "uppercase",
    fontWeight: "600",
  },
  statValue: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  instructionsPreview: {
    backgroundColor: "#F8FAFC",
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
    padding: 8,
    borderRadius: 4,
    marginBottom: 12,
  },
  instructionsText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  errorCard: {
    padding: 20,
    alignItems: "center",
  },
  errorText: {
    fontSize: 13,
    color: COLORS.critical,
    marginTop: 6,
    textAlign: "center",
  },

  // Modal Styles
  modalBody: {
    gap: 12,
  },
  metaBadgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  metaAuthor: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  detailStatsBar: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
  },
  detailStatBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceSubtle,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  detailStatTitle: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    fontWeight: "600",
    marginBottom: 2,
  },
  detailStatNum: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  sectionHeaderTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  instructionsSection: {
    marginTop: 6,
    backgroundColor: "#F8FAFC",
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  fullInstructionsText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  ingredientsSection: {
    marginTop: 6,
  },
  noIngredientsText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontStyle: "italic",
  },
  tableBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    overflow: "hidden",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceSubtle,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableTh: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    backgroundColor: COLORS.surface,
  },
  tableTd: {
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  codeFont: {
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    color: COLORS.primary,
    fontWeight: "600",
  },
  historySection: {
    marginTop: 8,
  },
  versionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  versionCode: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textPrimary,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  versionDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },

  // Form Styles
  formGroup: {
    marginBottom: 12,
  },
  formRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  formInput: {
    height: 38,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    fontSize: 13,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
    outlineWidth: 0,
  },
  formTextArea: {
    height: 72,
    textAlignVertical: "top",
    paddingTop: 8,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  checkboxActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  toggleText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  ingredientsBuilder: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  builderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  builderTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  deleteRowBtn: {
    padding: 6,
    borderRadius: 4,
    backgroundColor: COLORS.dangerBg,
  },
  formAlertError: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
    gap: 8,
  },
  formAlertText: {
    fontSize: 12,
    color: COLORS.dangerText,
    flex: 1,
  },
  formAlertSuccess: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
    gap: 8,
  },
  formAlertSuccessText: {
    fontSize: 12,
    color: COLORS.successText,
    flex: 1,
  },
});
