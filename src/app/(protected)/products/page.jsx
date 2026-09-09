"use client";

import { useEffect, useRef, useState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Pagination from "@/components/ui/Pagination";
import PageHeader from "@/components/layout/PageHeader";
import Table from "@/components/ui/Table";
import { api } from "@/lib/api";

const defaultForm = {
  title: "",
  category: "",
  price: "",
  discountedPrice: "",
  stock: "",
  images: "",
  tags: "",
  fabric: "",
  colors: "",
  isFeatured: false,
  isOnSale: false,
  isNewArrival: false,
  isVisible: true
};

const badgeTags = [
  { key: "best-seller", label: "Best Seller" },
  { key: "hot", label: "Hot" },
  { key: "best-value", label: "Best Value" },
  { key: "sale", label: "Sale" }
];

export default function ProductsPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [isDragActive, setIsDragActive] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const fileInputRef = useRef(null);
  const isEditing = Boolean(editingId);
  const pageSize = 10;

  const loadProducts = async (options = {}) => {
    setLoading(true);
    setMessage("");
    try {
      const query = new URLSearchParams();
      query.append("page", page.toString());
      query.append("limit", pageSize.toString());
      query.append("includeHidden", "true");
      if (search.trim()) {
        query.append("search", search.trim());
      }
      const response = await api.get(`/products?${query.toString()}`, {
        cacheTtl: 15000,
        ...options
      });
      const data = response.data || [];
      setItems(data.map((item) => ({ id: item._id, ...item })));
      setTotalPages(response.meta?.totalPages || 1);
    } catch (err) {
      setMessage(err.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [page, search]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const appendImageUrl = (url) => {
    setForm((prev) => {
      const current = prev.images.trim();
      const next = current ? `${current}, ${url}` : url;
      return { ...prev, images: next };
    });
  };

  const parsedImages = form.images
    ? form.images.split(",").map((item) => item.trim()).filter(Boolean)
    : [];

  const tagList = form.tags
    ? form.tags.split(",").map((item) => item.trim()).filter(Boolean)
    : [];
  const tagSet = new Set(tagList);

  const toggleTag = (tag) => {
    const next = new Set(tagSet);
    if (next.has(tag)) {
      next.delete(tag);
    } else {
      next.add(tag);
    }
    setForm((prev) => ({ ...prev, tags: Array.from(next).join(", ") }));
  };

  const removeImage = (index) => {
    setForm((prev) => {
      const list = prev.images
        ? prev.images.split(",").map((item) => item.trim()).filter(Boolean)
        : [];
      list.splice(index, 1);
      return { ...prev, images: list.join(", ") };
    });
  };

  const moveImage = (fromIndex, toIndex) => {
    setForm((prev) => {
      const list = prev.images
        ? prev.images.split(",").map((item) => item.trim()).filter(Boolean)
        : [];
      if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) {
        return prev;
      }
      const [moved] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, moved);
      return { ...prev, images: list.join(", ") };
    });
  };

  const uploadFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setUploadMessage("");

    try {
      const formData = new FormData();
      formData.append("image", file);
      const response = await api.upload("/upload/image", formData);
      const url = response?.data?.url;

      if (!url) {
        throw new Error("Upload succeeded but no URL returned");
      }

      appendImageUrl(url);
      setUploadMessage("Image uploaded and added to list.");
    } catch (err) {
      setUploadMessage(err.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const onFileChange = (event) => {
    const file = event.target.files?.[0];
    uploadFile(file);
  };

  const onDrop = (event) => {
    event.preventDefault();
    setIsDragActive(false);
    const file = event.dataTransfer.files?.[0];
    uploadFile(file);
  };

  const resetForm = () => {
    setForm(defaultForm);
    setEditingId(null);
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setForm({
      title: product.title || "",
      category: product.category || "",
      price: product.price?.toString() || "",
      discountedPrice: product.discountedPrice?.toString() || "",
      stock: product.stock?.toString() || "",
      images: product.images?.join(", ") || "",
      tags: product.tags?.join(", ") || "",
      fabric: product.fabric || "",
      colors: product.colors?.join(", ") || "",
      isFeatured: Boolean(product.isFeatured),
      isOnSale: Boolean(product.isOnSale),
      isNewArrival: Boolean(product.isNewArrival),
      isVisible: product.isVisible !== false
    });
  };

  const submitProduct = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const payload = {
      title: form.title,
      category: form.category,
      price: Number(form.price || 0),
      discountedPrice: form.discountedPrice
        ? Number(form.discountedPrice)
        : undefined,
      stock: form.stock ? Number(form.stock) : 0,
      images: form.images
        ? form.images.split(",").map((item) => item.trim()).filter(Boolean)
        : [],
      tags: form.tags
        ? form.tags.split(",").map((item) => item.trim()).filter(Boolean)
        : [],
      fabric: form.fabric || undefined,
      colors: form.colors
        ? form.colors.split(",").map((item) => item.trim()).filter(Boolean)
        : [],
      isFeatured: form.isFeatured,
      isOnSale: form.isOnSale,
      isNewArrival: form.isNewArrival,
      isVisible: form.isVisible
    };

    try {
      if (isEditing) {
        await api.put(`/products/${editingId}`, payload);
        setMessage("Product updated successfully.");
      } else {
        await api.post("/products", payload);
        setMessage("Product created successfully.");
      }
      resetForm();
      await loadProducts({ cache: false });
    } catch (err) {
      setMessage(err.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete ${product.title}?`)) {
      return;
    }

    try {
      await api.del(`/products/${product.id}`);
      setMessage("Product deleted.");
      await loadProducts({ cache: false });
    } catch (err) {
      setMessage(err.message || "Failed to delete product");
    }
  };

  const columns = [
    { key: "title", label: "Title" },
    { key: "category", label: "Category" },
    {
      key: "price",
      label: "Price",
      render: (row) => `PKR ${row.price}`
    },
    {
      key: "stock",
      label: "Stock",
      render: (row) => {
        const s = Number(row.stock || 0);
        if (s <= 0) {
          return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-800">Out of Stock</span>;
        }
        if (s <= 3) {
          return (
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-semibold text-amber-700">{s} pcs</span>
              <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-pulse" title="Low Stock Warning" />
            </div>
          );
        }
        return <span className="font-mono text-xs text-sand-700">{s} pcs</span>;
      }
    },
    {
      key: "flags",
      label: "Tags",
      render: (row) =>
        [
          row.isFeatured ? "Featured" : null,
          row.isOnSale ? "Sale" : null,
          row.isNewArrival ? "New" : null
        ]
          .filter(Boolean)
          .join(", ") || "-"
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => startEdit(row)}
          >
            Edit
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-ember-600"
            onClick={() => deleteProduct(row)}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];

  const emptyLabel = search.trim()
    ? "No matching products."
    : "No products.";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Products"
        description="Create and manage product inventory."
        action={
          <div className="flex flex-wrap items-end gap-3">
            <Input
              label="Search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search products..."
              className="w-64"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => loadProducts({ cache: false })}
            >
              Refresh
            </Button>
          </div>
        }
      />

      <Card>
        <form className="grid gap-4 lg:grid-cols-2" onSubmit={submitProduct}>
          <Input
            label="Title"
            name="title"
            value={form.title}
            onChange={updateField}
            required
          />
          <Input
            label="Category"
            name="category"
            value={form.category}
            onChange={updateField}
            required
          />
          <Input
            label="Price"
            name="price"
            type="number"
            value={form.price}
            onChange={updateField}
            required
          />
          <Input
            label="Discounted Price"
            name="discountedPrice"
            type="number"
            value={form.discountedPrice}
            onChange={updateField}
          />
          <Input
            label="Stock"
            name="stock"
            type="number"
            value={form.stock}
            onChange={updateField}
          />
          <div className="lg:col-span-2 space-y-3">
            <Input
              label="Images (comma separated URLs)"
              name="images"
              value={form.images}
              onChange={updateField}
            />
            {parsedImages.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {parsedImages.map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    className={`relative h-20 w-20 overflow-hidden rounded-2xl border bg-sand-50 transition ${
                      dragIndex === index
                        ? "border-ink-900/50 opacity-70"
                        : "border-sand-200"
                    }`}
                    draggable
                    onDragStart={() => setDragIndex(index)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      if (dragIndex === null) return;
                      moveImage(dragIndex, index);
                      setDragIndex(null);
                    }}
                    onDragEnd={() => setDragIndex(null)}
                  >
                    <img
                      src={url}
                      alt="Product"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => moveImage(index, 0)}
                      className="absolute left-1 top-1 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-ink-900 shadow"
                    >
                      Cover
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute right-1 top-1 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-ember-600 shadow"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <div className="lg:col-span-2">
            <div
              onDrop={onDrop}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragActive(true);
              }}
              onDragLeave={() => setIsDragActive(false)}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-3xl border border-dashed px-6 py-5 text-sm transition ${
                isDragActive
                  ? "border-ink-900 bg-sand-100"
                  : "border-sand-200 bg-sand-50"
              }`}
            >
              <p className="font-medium text-ink-900">
                Drag and drop to upload product images
              </p>
              <p className="mt-1 text-xs text-sand-500">
                or click to choose a file (JPG, PNG, WEBP)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onFileChange}
              />
            </div>
            <p className="mt-2 text-xs text-sand-500">
              {uploading ? "Uploading..." : uploadMessage}
            </p>
          </div>
          <Input
            label="Tags (comma separated)"
            name="tags"
            value={form.tags}
            onChange={updateField}
          />
          <div className="lg:col-span-2">
            <p className="text-xs uppercase tracking-[0.3em] text-sand-500">
              Badges
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {badgeTags.map((badge) => (
                <button
                  key={badge.key}
                  type="button"
                  onClick={() => toggleTag(badge.key)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    tagSet.has(badge.key)
                      ? "bg-ink-900 text-sand-50"
                      : "border border-sand-200 bg-white text-sand-700"
                  }`}
                >
                  {badge.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-sand-500">
              Badges are saved as tags and can be filtered on the storefront.
            </p>
          </div>
          <Input
            label="Fabric"
            name="fabric"
            value={form.fabric}
            onChange={updateField}
          />
          <Input
            label="Colors (comma separated)"
            name="colors"
            value={form.colors}
            onChange={updateField}
          />

          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isFeatured"
                checked={form.isFeatured}
                onChange={updateField}
              />
              Featured
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isOnSale"
                checked={form.isOnSale}
                onChange={updateField}
              />
              On Sale
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isNewArrival"
                checked={form.isNewArrival}
                onChange={updateField}
              />
              New Arrival
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isVisible"
                checked={form.isVisible}
                onChange={updateField}
              />
              Visible
            </label>
          </div>

          <div className="lg:col-span-2 flex items-center justify-between">
            <p className="text-sm text-sand-500">{message}</p>
            <div className="flex items-center gap-3">
              {isEditing ? (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              ) : null}
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : isEditing
                  ? "Update Product"
                  : "Create Product"}
              </Button>
            </div>
          </div>
        </form>
      </Card>

      <Card>
        {loading ? (
          <LoadingSpinner />
        ) : items.length === 0 && !search.trim() ? (
          <EmptyState
            title="No products yet"
            description="Add your first luxury item to get started."
          />
        ) : (
          <div className="space-y-4">
            <Table columns={columns} data={items} emptyLabel={emptyLabel} />
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
