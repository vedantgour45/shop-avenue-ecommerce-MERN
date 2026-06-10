import { useState, useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
import { Plus, Search, Pencil, Trash2, ImagePlus } from "lucide-react";
import { useProducts, useCategories } from "@/hooks/useQueries";
import { queryClient } from "@/providers/QueryProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Select";
import { SelectMenu } from "@/components/ui/SelectMenu";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { formatCurrency, getErrorMessage } from "@/utils";
import * as api from "@/api/services";
import { showSuccess, showError } from '@/lib/toast'
import fallbackImg from "@/assets/productFallback.png";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  stock: "",
  category: "",
};

function ProductForm({ product, categories, onClose }) {
  const isEdit = !!product;
  const [form, setForm] = useState(
    product
      ? {
          name: product.name,
          description: product.description,
          price: String(product.price),
          stock: String(product.stock),
          category: product.category?._id || product.category || "",
        }
      : EMPTY_FORM,
  );
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(product?.imageUrl || "");
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return showError("Please select an image file");
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const mutation = useMutation({
    mutationFn: (formData) =>
      isEdit
        ? api.updateProduct(product._id, formData)
        : api.createProduct(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      showSuccess(isEdit ? "Product updated" : "Product created");
      onClose();
    },
    onError: (err) => {
      showError(getErrorMessage(err));
    },
  });

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.description.trim()) e.description = "Description is required";
    if (form.price === "" || Number(form.price) < 0)
      e.price = "Valid price required";
    if (form.stock === "" || Number(form.stock) < 0)
      e.stock = "Valid stock required";
    if (!form.category) e.category = "Select a category";
    // if (!isEdit && !imageFile) e.image = "Product image is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("description", form.description);
    fd.append("price", form.price);
    fd.append("stock", form.stock);
    fd.append("category", form.category);
    if (imageFile) fd.append("image", imageFile);
    mutation.mutate(fd);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Image */}
      <div>
        <label className="text-sm font-medium text-(--text-primary) mb-1.5 block">
          Product Image
        </label>
        <div className="flex items-center gap-4">
          <div className="h-24 w-24 rounded-xl border border-(--border) bg-(--bg-secondary) overflow-hidden flex items-center justify-center shrink-0">
            {preview ? (
              <img
                src={preview}
                alt="preview"
                onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null; }}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImagePlus className="h-6 w-6 text-(--text-muted)" />
            )}
          </div>
          <label className="flex-1">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-(--border) bg-(--bg-card) text-sm text-(--text-secondary) cursor-pointer hover:border-(--accent) transition-colors">
              <ImagePlus className="h-4 w-4" />{" "}
              {preview ? "Change image" : "Upload image"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImage}
              className="hidden"
            />
            {errors.image && (
              <p className="text-xs text-red-500 mt-1.5">{errors.image}</p>
            )}
          </label>
        </div>
      </div>

      <Input
        label="Name"
        value={form.name}
        onChange={set("name")}
        error={errors.name}
        placeholder="Wireless Headphones"
      />
      <Textarea
        label="Description"
        value={form.description}
        onChange={set("description")}
        error={errors.description}
        rows={3}
        placeholder="Describe the product..."
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Price (₹)"
          type="number"
          min="0"
          value={form.price}
          onChange={set("price")}
          error={errors.price}
          placeholder="1999"
        />
        <Input
          label="Stock"
          type="number"
          min="0"
          value={form.stock}
          onChange={set("stock")}
          error={errors.stock}
          placeholder="50"
        />
      </div>

      <SelectMenu
        label="Category"
        placeholder="Select a category"
        value={form.category}
        onChange={(val) => setForm((f) => ({ ...f, category: val }))}
        error={errors.category}
        isSearchable
        options={categories.map((c) => ({ value: c._id, label: c.name }))}
      />

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          {isEdit ? "Save Changes" : "Create Product"}
        </Button>
      </div>
    </form>
  );
}

export default function ProductManagement() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useProducts({
    page,
    search,
    limit,
    sortBy: "name",
    sortOrder: "asc",
  });
  const { data: categoriesData } = useCategories();
  const categories = useMemo(
    () => categoriesData?.data || [],
    [categoriesData],
  );

  const products = data?.data || [];
  const pagination = data?.pagination || {};

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      showSuccess("Product deleted");
      setDeleteTarget(null);
    },
    onError: (err) => {
      showError(getErrorMessage(err));
      setDeleteTarget(null);
    },
  });

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (p) => {
    setEditing(p);
    setModalOpen(true);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  const columns = [
    {
      name: "Product",
      grow: 2,
      cell: (p) => (
        <div className="flex items-center gap-3 py-1">
          <img
            src={p.imageUrl || fallbackImg}
            alt={p.name}
            onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null; }}
            className="h-11 w-11 rounded-lg object-cover bg-(--bg-secondary) shrink-0"
          />
          <span className="font-medium text-(--text-primary) line-clamp-1">
            {p.name}
          </span>
        </div>
      ),
    },
    {
      name: "Category",
      cell: (p) => (
        <span className="text-(--text-secondary)">
          {p.category?.name || "—"}
        </span>
      ),
    },
    {
      name: "Price",
      cell: (p) => (
        <span className="font-medium text-(--text-primary)">
          {formatCurrency(p.price)}
        </span>
      ),
      width: "120px",
    },
    {
      name: "Stock",
      width: "150px",
      cell: (p) =>
        p.stock === 0 ? (
          <Badge variant="error">Out of stock</Badge>
        ) : p.stock <= 10 ? (
          <Badge variant="warning">{p.stock} left</Badge>
        ) : (
          <Badge variant="success">{p.stock} in stock</Badge>
        ),
    },
    {
      name: "",
      right: true,
      width: "110px",
      cell: (p) => (
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={() => openEdit(p)}
            aria-label="Edit"
            className="p-2 rounded-lg text-(--text-muted) hover:text-(--accent) hover:bg-(--accent-subtle) transition-colors cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => setDeleteTarget(p)}
            aria-label="Delete"
            className="p-2 rounded-lg text-(--text-muted) hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-(--text-primary)">Products</h1>
          <p className="text-sm text-(--text-muted) mt-1">
            {pagination.totalRecords ?? 0} products in your catalogue.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="max-w-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--text-muted)" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-(--border-strong) bg-(--bg-card) text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none focus:ring-1 focus:ring-(--accent) focus:border-(--accent) text-sm"
          />
        </div>
      </form>

      <DataTable
        columns={columns}
        data={products}
        keyField="_id"
        progressPending={isLoading}
        pagination
        paginationServer
        paginationTotalRows={pagination.totalRecords || 0}
        paginationPerPage={limit}
        onChangeRowsPerPage={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        paginationDefaultPage={page}
        onChangePage={(p) => setPage(p)}
        noDataComponent="No products found."
      />

      {/* Create / Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Product" : "Add Product"}
        size="lg"
      >
        {modalOpen && (
          <ProductForm
            product={editing}
            categories={categories}
            onClose={() => setModalOpen(false)}
          />
        )}
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
