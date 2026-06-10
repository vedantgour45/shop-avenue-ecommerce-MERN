import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, Package, ImagePlus } from "lucide-react";
import { useCategories } from "@/hooks/useQueries";
import { queryClient } from "@/providers/QueryProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { IconPicker } from "@/components/admin/IconPicker";
import { getErrorMessage } from "@/utils";
import * as api from "@/api/services";
import { showSuccess, showError } from "@/lib/toast";

function CategoryForm({ category, onClose }) {
  const isEdit = !!category;
  const [name, setName] = useState(category?.name || "");
  const [icon, setIcon] = useState(category?.icon || "");
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(category?.coverImage || "");

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return showError("Please select an image file");
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const mutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      fd.append("name", name.trim());
      fd.append("icon", icon);
      if (imageFile) fd.append("coverImage", imageFile);
      return isEdit
        ? api.updateCategory(category._id, fd)
        : api.createCategory(fd);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      showSuccess(isEdit ? "Category updated" : "Category created");
      onClose();
    },
    onError: (err) => {
      const message = getErrorMessage(err);
      showError(message);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }
    setError("");
    mutation.mutate();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Category Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={error}
        placeholder="e.g. Electronics"
        autoFocus
      />

      {/* Icon (chosen by admin, used across the app) */}
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <label className="text-sm font-medium text-(--text-primary)">
            Icon
          </label>
          {icon && (
            <span className="inline-flex items-center gap-1.5 text-xs text-(--accent)">
              <CategoryIcon name={icon} className="h-4 w-4" />
              {icon.replace(/-/g, " ")}
            </span>
          )}
        </div>
        <IconPicker value={icon} onChange={setIcon} />
      </div>

      {/* Cover image (used for the editorial category banner) */}
      <div>
        <label className="text-sm font-medium text-(--text-primary) mb-1.5 block">
          Cover image
        </label>
        <div className="flex items-center gap-4">
          <div className="h-20 w-32 rounded-lg border border-(--border-strong) bg-(--bg-secondary) overflow-hidden flex items-center justify-center shrink-0">
            {preview ? (
              <img
                src={preview}
                alt="cover preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <ImagePlus className="h-5 w-5 text-(--text-muted)" />
            )}
          </div>
          <label className="flex-1">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-(--border-strong) bg-(--bg-card) text-sm text-(--text-secondary) cursor-pointer hover:border-(--accent) transition-colors">
              <ImagePlus className="h-4 w-4" />{" "}
              {preview ? "Change cover" : "Upload cover"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImage}
              className="hidden"
            />
            <p className="text-xs text-(--text-muted) mt-2">
              Wide landscape image works best for the category banner.
            </p>
          </label>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          {isEdit ? "Save Changes" : "Create Category"}
        </Button>
      </div>
    </form>
  );
}

export default function CategoryManagement() {
  const { data, isLoading } = useCategories();
  const categories = data?.data || [];
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      showSuccess("Category deleted");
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
  const openEdit = (c) => {
    setEditing(c);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-(--text-primary)">
            Categories
          </h1>
          <p className="text-sm text-(--text-muted) mt-1">
            {categories.length} categories.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-28 rounded-2xl" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-(--border) bg-(--bg-card) py-16 text-center">
          <Package className="h-10 w-10 text-(--text-muted) mx-auto mb-3 opacity-40" />
          <p className="text-(--text-secondary) mb-4">No categories yet.</p>
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Create your first category
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="group rounded-2xl border border-(--border) bg-(--bg-card) p-5 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="h-10 w-10 rounded-xl bg-(--accent-subtle) flex items-center justify-center mb-3">
                  <CategoryIcon
                    name={c.icon}
                    className="h-5 w-5 text-(--accent)"
                  />
                </div>
                <h3 className="font-semibold text-(--text-primary) truncate">
                  {c.name}
                </h3>
                <p className="flex items-center gap-1.5 text-sm text-(--text-muted) mt-1">
                  <Package className="h-3.5 w-3.5" /> {c.productsCount ?? 0}{" "}
                  products
                </p>
              </div>
              <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(c)}
                  className="p-2 rounded-lg text-(--text-muted) hover:text-(--accent) hover:bg-(--accent-subtle) transition-colors"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setDeleteTarget(c)}
                  className="p-2 rounded-lg text-(--text-muted) hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Category" : "Add Category"}
        size="md"
      >
        {modalOpen && (
          <CategoryForm
            category={editing}
            onClose={() => setModalOpen(false)}
          />
        )}
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        title="Delete Category"
        message={
          deleteTarget?.productsCount > 0
            ? `"${deleteTarget?.name}" has ${deleteTarget?.productsCount} product(s). You must remove or reassign them before deleting.`
            : `Are you sure you want to delete "${deleteTarget?.name}"?`
        }
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
