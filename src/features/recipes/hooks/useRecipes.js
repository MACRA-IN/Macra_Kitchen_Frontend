import { useState, useEffect, useCallback } from "react";
import {
  fetchRecipes,
  getRecipe,
  createRecipe,
  toggleRecipeStatus,
} from "../../../services/recipes.service";
import { fetchItems } from "../../../services/inventory.service";
import { fetchStores } from "../../../services/stores.service";

export default function useRecipes({ selectedStore = "ALL", onSelectStore } = {}) {
  // Data states
  const [loading, setLoading] = useState(true);
  const [recipes, setRecipes] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [scopeFilter, setScopeFilter] = useState("ALL"); // "ALL" | "COMMON"
  const [errorMessage, setErrorMessage] = useState(null);

  // Available inventory items & stores
  const [inventoryItems, setInventoryItems] = useState([]);
  const [stores, setStores] = useState([]);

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
    storeId: selectedStore !== "ALL" ? String(selectedStore) : "",
    portionSize: "1",
    preparationTimeMinutes: "",
    estimatedFoodCost: "",
    preparationInstructions: "",
    isActive: true,
    ingredients: [{ itemId: "", quantityRequired: "", unit: "kg" }],
  });

  // Sync default storeId in create form whenever selectedStore changes
  useEffect(() => {
    if (selectedStore && selectedStore !== "ALL") {
      setFormData((p) => ({ ...p, storeId: String(selectedStore) }));
    }
  }, [selectedStore]);

  // Effective storeId for querying backend
  const effectiveStoreId = scopeFilter === "COMMON" ? "COMMON" : selectedStore || "ALL";

  // Load recipes from live backend database
  const loadRecipes = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const res = await fetchRecipes({
        search,
        status: statusFilter,
        storeId: effectiveStoreId,
      });
      setRecipes(res.recipes || []);
      setTotalCount(res.total || 0);
    } catch (err) {
      console.warn("Failed to load recipes:", err.message);
      setErrorMessage(err.message || "Failed to load recipes from backend");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, effectiveStoreId]);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  // Load stores and inventory catalog
  useEffect(() => {
    Promise.all([fetchStores().catch(() => []), fetchItems().catch(() => [])]).then(
      ([fetchedStores, fetchedItems]) => {
        if (Array.isArray(fetchedStores)) setStores(fetchedStores);
        if (Array.isArray(fetchedItems)) setInventoryItems(fetchedItems);
      }
    );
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
      storeId: formData.storeId ? formData.storeId : null,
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
          storeId: selectedStore !== "ALL" ? String(selectedStore) : "",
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

  return {
    loading,
    recipes,
    totalCount,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    scopeFilter,
    setScopeFilter,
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
  };
}
