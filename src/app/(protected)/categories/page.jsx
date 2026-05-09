"use client";

import { useEffect, useState } from "react";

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
  name: "",
  description: "",
  sortOrder: "",
  isVisible: true
};

export default function CategoriesPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const isEditing = Boolean(editingId);
  const pageSize = 10;

  const loadCategories = async (options = {}) => {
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
      const response = await api.get(`/categories?${query.toString()}`, {
        cacheTtl: 15000,
        ...options
      });
      const data = response.data || [];
      setItems(data.map((item) => ({ id: item._id, ...item })));
      setTotalPages(response.meta?.totalPages || 1);
    } catch (err) {
      setMessage(err.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, [page, search]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const resetForm = () => {
    setForm(defaultForm);
    setEditingId(null);
  };

  const startEdit = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      description: category.description || "",
      sortOrder: category.sortOrder?.toString() || "",
      isVisible: category.isVisible !== false
    });
  };

  const submitCategory = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const payload = {
        name: form.name,
        description: form.description,
        sortOrder: form.sortOrder ? Number(form.sortOrder) : 0,
        isVisible: form.isVisible
      };

      if (isEditing) {
        await api.put(`/categories/${editingId}`, payload);
        setMessage("Category updated.");
      } else {
        await api.post("/categories", payload);
        setMessage("Category created.");
      }

      resetForm();
      await loadCategories({ cache: false });
    } catch (err) {
      setMessage(err.message || "Failed to save category");
    }
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete ${category.name}?`)) {
      return;
    }

    try {
      await api.del(`/categories/${category.id}`);
      setMessage("Category deleted.");
      await loadCategories({ cache: false });
    } catch (err) {
      setMessage(err.message || "Failed to delete category");
    }
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "description", label: "Description" },
    {
      key: "isVisible",
      label: "Visible",
      render: (row) => (row.isVisible ? "Yes" : "No")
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
            onClick={() => deleteCategory(row)}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];

  const emptyLabel = search.trim()
    ? "No matching categories."
    : "No categories.";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Categories"
        description="Organize your collections with clear categories."
        action={
          <div className="flex flex-wrap items-end gap-3">
            <Input
              label="Search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search categories..."
              className="w-56"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => loadCategories({ cache: false })}
            >
              Refresh
            </Button>
          </div>
        }
      />

      <Card>
        <form className="grid gap-4 lg:grid-cols-2" onSubmit={submitCategory}>
          <Input
            label="Name"
            name="name"
            value={form.name}
            onChange={updateField}
            required
          />
          <Input
            label="Sort Order"
            name="sortOrder"
            type="number"
            value={form.sortOrder}
            onChange={updateField}
          />
          <Input
            label="Description"
            name="description"
            value={form.description}
            onChange={updateField}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isVisible"
              checked={form.isVisible}
              onChange={updateField}
            />
            Visible on site
          </label>

          <div className="lg:col-span-2 flex items-center justify-between">
            <p className="text-sm text-sand-500">{message}</p>
            <div className="flex items-center gap-3">
              {isEditing ? (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              ) : null}
              <Button type="submit">
                {isEditing ? "Update Category" : "Create Category"}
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
            title="No categories yet"
            description="Start with your first collection category."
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
