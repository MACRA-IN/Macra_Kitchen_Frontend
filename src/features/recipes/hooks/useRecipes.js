import { useState, useEffect, useCallback } from "react";
import {
  fetchRecipes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  toggleRecipeStatus,
} from "../../../services/recipes.service";
import { fetchItems } from "../../../services/inventory.service";
import { fetchStores } from "../../../services/stores.service";

export default function useRecipes({ selectedStore = "ALL", onSelectStore: _onSelectStore } = {}) {
  // Data states
  const [loading, setLoading] = useState(true);
  const [recipes, setRecipes] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [errorMessage, setErrorMessage] = useState(null);

  // Available inventory items & stores
  const [inventoryItems, setInventoryItems] = useState([]);
  const [stores, setStores] = useState([]);

  // Detail Modal state (Read/View)
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Create Modal state (Create)
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Edit Modal state (Update)
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);

  // Delete Modal state (Delete)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingRecipe, setDeletingRecipe] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Form Submission feedback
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
  const effectiveStoreId = selectedStore || "ALL";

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

  // View Recipe Details (READ)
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

  // Add / Remove ingredient row in form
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

  // Open Create Modal
  const handleOpenCreate = () => {
    setFormError(null);
    setFormSuccess(null);
    setFormData({
      productName: "",
      storeId:
        selectedStore !== "ALL" ? String(selectedStore) : stores[0]?.id ? String(stores[0].id) : "",
      portionSize: "1",
      preparationTimeMinutes: "",
      estimatedFoodCost: "",
      preparationInstructions: "",
      isActive: true,
      ingredients: [{ itemId: "", quantityRequired: "", unit: "kg" }],
    });
    setCreateModalOpen(true);
  };

  // Submit new recipe formulation (CREATE)
  const handleCreateSubmit = async () => {
    setFormError(null);
    setFormSuccess(null);

    if (!formData.productName.trim()) {
      setFormError("Please enter a product / recipe name.");
      return;
    }

    if (!formData.storeId) {
      setFormError("Kitchen store assignment is mandatory. Please select a kitchen.");
      return;
    }

    const validIngredients = formData.ingredients.filter(
      (ing) => ing.itemId && Number(ing.quantityRequired) > 0
    );

    const payload = {
      productName: formData.productName.trim(),
      storeId: formData.storeId,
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
      setFormSuccess("Recipe formulated and saved to kitchen successfully!");
      setTimeout(() => {
        setCreateModalOpen(false);
        setFormSuccess(null);
        loadRecipes();
      }, 700);
    } catch (err) {
      setFormError(err.message || "Failed to create recipe formulation");
    } finally {
      setSubmitting(false);
    }
  };

  // Open Edit Modal (UPDATE)
  const handleOpenEdit = async (recipe) => {
    try {
      setFormError(null);
      setFormSuccess(null);
      let full = recipe;
      if (!recipe.ingredients || recipe.ingredients.length === 0) {
        full = await getRecipe(recipe.id);
      }
      setEditingRecipe(full);
      setFormData({
        productName: full.productName || full.product?.name || "",
        storeId: full.storeId ? String(full.storeId) : "",
        portionSize: full.portionSize ? String(full.portionSize) : "1",
        preparationTimeMinutes: full.preparationTimeMinutes
          ? String(full.preparationTimeMinutes)
          : "",
        estimatedFoodCost: full.estimatedFoodCost ? String(full.estimatedFoodCost) : "",
        preparationInstructions: full.preparationInstructions || "",
        isActive: full.isActive !== undefined ? full.isActive : true,
        ingredients:
          full.ingredients && full.ingredients.length > 0
            ? full.ingredients.map((ing) => ({
                itemId: String(ing.itemId),
                quantityRequired: String(ing.quantityRequired),
                unit: ing.unit || "kg",
              }))
            : [{ itemId: "", quantityRequired: "", unit: "kg" }],
      });
      setEditModalOpen(true);
    } catch (err) {
      alert("Error preparing recipe for edit: " + err.message);
    }
  };

  // Submit recipe edit (UPDATE)
  const handleEditSubmit = async () => {
    if (!editingRecipe) return;
    setFormError(null);
    setFormSuccess(null);

    if (!formData.productName.trim()) {
      setFormError("Please enter a product / recipe name.");
      return;
    }

    if (!formData.storeId) {
      setFormError("Kitchen store assignment is mandatory. Please select a kitchen.");
      return;
    }

    const validIngredients = formData.ingredients.filter(
      (ing) => ing.itemId && Number(ing.quantityRequired) > 0
    );

    const payload = {
      ...(editingRecipe?.catalogueProductId
        ? { catalogueProductId: editingRecipe.catalogueProductId }
        : {}),
      productName: formData.productName.trim(),
      storeId: formData.storeId,
      portionSize: Number(formData.portionSize) || 1,
      ...(formData.preparationTimeMinutes
        ? { preparationTimeMinutes: Number(formData.preparationTimeMinutes) }
        : {}),
      ...(formData.estimatedFoodCost
        ? { estimatedFoodCost: Number(formData.estimatedFoodCost) }
        : {}),
      ...(formData.preparationInstructions.trim()
        ? { preparationInstructions: formData.preparationInstructions.trim() }
        : {}),
      isActive: formData.isActive,
      ingredients: validIngredients.map((i) => ({
        itemId: i.itemId,
        quantityRequired: Number(i.quantityRequired),
        unit: i.unit.trim() || "kg",
      })),
    };

    try {
      setSubmitting(true);
      const updated = await updateRecipe(editingRecipe.id, payload);
      setFormSuccess("Recipe updated successfully!");
      if (selectedRecipe && selectedRecipe.id === editingRecipe.id) {
        setSelectedRecipe(updated);
      }
      setTimeout(() => {
        setEditModalOpen(false);
        setFormSuccess(null);
        setEditingRecipe(null);
        loadRecipes();
      }, 700);
    } catch (err) {
      setFormError(err.message || "Failed to update recipe");
    } finally {
      setSubmitting(false);
    }
  };

  // Open Delete Confirmation Modal (DELETE)
  const handleOpenDelete = (recipe) => {
    setDeletingRecipe(recipe);
    setDeleteModalOpen(true);
  };

  // Confirm Delete (DELETE)
  const handleConfirmDelete = async () => {
    if (!deletingRecipe) return;
    try {
      setDeleteLoading(true);
      await deleteRecipe(deletingRecipe.id);
      setDeleteModalOpen(false);
      setDeletingRecipe(null);
      if (selectedRecipe && selectedRecipe.id === deletingRecipe.id) {
        setDetailModalOpen(false);
        setSelectedRecipe(null);
      }
      loadRecipes();
    } catch (err) {
      alert("Failed to delete recipe: " + err.message);
    } finally {
      setDeleteLoading(false);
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
    stores,
    errorMessage,
    inventoryItems,
    selectedRecipe,
    detailLoading,
    detailModalOpen,
    setDetailModalOpen,
    createModalOpen,
    setCreateModalOpen,
    editModalOpen,
    setEditModalOpen,
    editingRecipe,
    deleteModalOpen,
    setDeleteModalOpen,
    deletingRecipe,
    deleteLoading,
    submitting,
    formError,
    formSuccess,
    formData,
    setFormData,
    loadRecipes,
    handleViewRecipe,
    handleToggleStatus,
    handleOpenCreate,
    handleOpenEdit,
    handleEditSubmit,
    handleOpenDelete,
    handleConfirmDelete,
    addIngredientRow,
    removeIngredientRow,
    updateIngredientRow,
    handleCreateSubmit,
  };
}
