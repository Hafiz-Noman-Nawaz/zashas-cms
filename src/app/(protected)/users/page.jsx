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
  email: "",
  password: "",
  role: "manager",
  isActive: true
};

export default function UsersPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 10;

  const loadUsers = async (options = {}) => {
    setLoading(true);
    setMessage("");
    try {
      const query = new URLSearchParams();
      query.append("page", page.toString());
      query.append("limit", pageSize.toString());
      if (search.trim()) {
        query.append("search", search.trim());
      }
      const response = await api.get(`/users?${query.toString()}`, {
        cacheTtl: 10000,
        ...options
      });
      const data = response.data || [];
      setItems(data.map((item) => ({ id: item.id || item._id, ...item })));
      setTotalPages(response.meta?.totalPages || 1);
    } catch (err) {
      setMessage(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [page, search]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const submitUser = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      await api.post("/users", form);
      setForm(defaultForm);
      setMessage("User created.");
      await loadUsers({ cache: false });
    } catch (err) {
      setMessage(err.message || "Failed to create user");
    }
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role" },
    {
      key: "isActive",
      label: "Active",
      render: (row) => (row.isActive ? "Yes" : "No")
    }
  ];

  const emptyLabel = search.trim() ? "No matching users." : "No users.";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Users"
        description="Manage admin access to the CMS."
        action={
          <div className="flex flex-wrap items-end gap-3">
            <Input
              label="Search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search users..."
              className="w-56"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => loadUsers({ cache: false })}
            >
              Refresh
            </Button>
          </div>
        }
      />

      <Card>
        <form className="grid gap-4 lg:grid-cols-2" onSubmit={submitUser}>
          <Input
            label="Name"
            name="name"
            value={form.name}
            onChange={updateField}
            required
          />
          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={updateField}
            required
          />
          <Input
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={updateField}
            required
          />
          <Input
            label="Role (admin/manager)"
            name="role"
            value={form.role}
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
            <Button type="submit">Create User</Button>
          </div>
        </form>
      </Card>

      <Card>
        {loading ? (
          <LoadingSpinner />
        ) : items.length === 0 && !search.trim() ? (
          <EmptyState
            title="No users yet"
            description="Add a manager to help with uploads."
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
