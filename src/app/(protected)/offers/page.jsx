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
  title: "",
  discountPercentage: "",
  startsAt: "",
  endsAt: "",
  isActive: true
};

export default function OffersPage() {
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

  const loadOffers = async (options = {}) => {
    setLoading(true);
    setMessage("");
    try {
      const query = new URLSearchParams();
      query.append("page", page.toString());
      query.append("limit", pageSize.toString());
      if (search.trim()) {
        query.append("search", search.trim());
      }
      const response = await api.get(`/offers?${query.toString()}`, {
        cacheTtl: 15000,
        ...options
      });
      const data = response.data || [];
      setItems(data.map((item) => ({ id: item._id, ...item })));
      setTotalPages(response.meta?.totalPages || 1);
    } catch (err) {
      setMessage(err.message || "Failed to load offers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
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

  const startEdit = (offer) => {
    setEditingId(offer.id);
    setForm({
      title: offer.title || "",
      discountPercentage: offer.discountPercentage?.toString() || "",
      startsAt: offer.startsAt ? offer.startsAt.slice(0, 10) : "",
      endsAt: offer.endsAt ? offer.endsAt.slice(0, 10) : "",
      isActive: offer.isActive !== false
    });
  };

  const submitOffer = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const payload = {
        title: form.title,
        discountPercentage: Number(form.discountPercentage || 0),
        startsAt: form.startsAt || undefined,
        endsAt: form.endsAt || undefined,
        isActive: form.isActive
      };

      if (isEditing) {
        await api.put(`/offers/${editingId}`, payload);
        setMessage("Offer updated.");
      } else {
        await api.post("/offers", payload);
        setMessage("Offer created.");
      }

      resetForm();
      await loadOffers({ cache: false });
    } catch (err) {
      setMessage(err.message || "Failed to save offer");
    }
  };

  const deleteOffer = async (offer) => {
    if (!window.confirm(`Delete ${offer.title}?`)) {
      return;
    }

    try {
      await api.del(`/offers/${offer.id}`);
      setMessage("Offer deleted.");
      await loadOffers({ cache: false });
    } catch (err) {
      setMessage(err.message || "Failed to delete offer");
    }
  };

  const columns = [
    { key: "title", label: "Title" },
    {
      key: "discountPercentage",
      label: "Discount",
      render: (row) => `${row.discountPercentage}%`
    },
    {
      key: "isActive",
      label: "Active",
      render: (row) => (row.isActive ? "Yes" : "No")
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
            onClick={() => deleteOffer(row)}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];

  const emptyLabel = search.trim() ? "No matching offers." : "No offers.";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Offers"
        description="Launch promotional campaigns and luxury discounts."
        action={
          <div className="flex flex-wrap items-end gap-3">
            <Input
              label="Search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search offers..."
              className="w-56"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => loadOffers({ cache: false })}
            >
              Refresh
            </Button>
          </div>
        }
      />

      <Card>
        <form className="grid gap-4 lg:grid-cols-2" onSubmit={submitOffer}>
          <Input
            label="Title"
            name="title"
            value={form.title}
            onChange={updateField}
            required
          />
          <Input
            label="Discount Percentage"
            name="discountPercentage"
            type="number"
            value={form.discountPercentage}
            onChange={updateField}
            required
          />
          <Input
            label="Start Date"
            name="startsAt"
            type="date"
            value={form.startsAt}
            onChange={updateField}
          />
          <Input
            label="End Date"
            name="endsAt"
            type="date"
            value={form.endsAt}
            onChange={updateField}
          />

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={updateField}
            />
            Active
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
                {isEditing ? "Update Offer" : "Create Offer"}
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
            title="No offers yet"
            description="Create a premium offer to boost sales."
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
