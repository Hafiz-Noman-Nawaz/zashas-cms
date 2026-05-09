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

const statusOptions = [
  "pending",
  "processing",
  "paid",
  "shipped",
  "delivered",
  "cancelled"
];

export default function OrdersPage() {
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [statusUpdates, setStatusUpdates] = useState({});
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 10;

  const loadOrders = async (options = {}) => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams();
      query.append("page", page.toString());
      query.append("limit", pageSize.toString());
      if (search.trim()) {
        query.append("search", search.trim());
      }
      const response = await api.get(`/orders?${query.toString()}`, {
        cacheTtl: 10000,
        ...options
      });
      const data = response.data || [];
      const mapped = data.map((item) => ({ id: item._id, ...item }));
      setItems(mapped);
      setStatusUpdates(
        mapped.reduce((acc, item) => {
          acc[item.id] = item.status;
          return acc;
        }, {})
      );
      setTotalPages(response.meta?.totalPages || 1);
    } catch (err) {
      setError(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [page, search]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const updateStatus = async (orderId) => {
    const status = statusUpdates[orderId];
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      setMessage("Order status updated.");
      setItems((prev) =>
        prev.map((item) =>
          item.id === orderId ? { ...item, status } : item
        )
      );
    } catch (err) {
      setError(err.message || "Failed to update status");
    }
  };

  const deleteOrder = async (order) => {
    if (!window.confirm(`Delete order ${order.id}?`)) {
      return;
    }

    try {
      await api.del(`/orders/${order.id}`);
      setMessage("Order deleted.");
      await loadOrders({ cache: false });
    } catch (err) {
      setError(err.message || "Failed to delete order");
    }
  };

  const columns = [
    { key: "_id", label: "Order ID", render: (row) => <span className="font-mono text-xs">{row.id}</span> },
    {
      key: "customerDetails",
      label: "Customer",
      render: (row) => row.customerDetails ? (
        <div className="text-xs space-y-1">
          <p className="font-semibold text-sand-900">{row.customerDetails.fullName}</p>
          <p className="text-sand-600">{row.customerDetails.phone}</p>
          <p className="text-sand-600">{row.customerDetails.city}</p>
        </div>
      ) : <span className="text-sand-400">N/A</span>
    },
    {
      key: "payment",
      label: "Payment",
      render: (row) => row.paymentDetails ? (
        <span className="uppercase text-xs font-medium text-sand-700">{row.paymentDetails.method}</span>
      ) : <span className="text-sand-400">-</span>
    },
    {
      key: "totalAmount",
      label: "Total",
      render: (row) => <span className="font-medium">PKR {row.totalAmount}</span>
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <select
          className="rounded-full border border-sand-200 bg-white px-3 py-1 text-xs"
          value={statusUpdates[row.id] || row.status}
          onChange={(event) =>
            setStatusUpdates((prev) => ({
              ...prev,
              [row.id]: event.target.value
            }))
          }
        >
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      )
    },
    {
      key: "createdAt",
      label: "Created",
      render: (row) => new Date(row.createdAt).toLocaleDateString()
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
            onClick={() => updateStatus(row.id)}
          >
            Save
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-ember-600"
            onClick={() => deleteOrder(row)}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];

  const emptyLabel = search.trim() ? "No matching orders." : "No orders.";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Orders"
        description="Track recent orders and fulfillment status."
        action={
          <div className="flex flex-wrap items-end gap-3">
            <Input
              label="Search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search orders..."
              className="w-56"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => loadOrders({ cache: false })}
            >
              Refresh
            </Button>
          </div>
        }
      />

      <Card>
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <EmptyState title="Orders" description={error} />
        ) : items.length === 0 && !search.trim() ? (
          <EmptyState title="No orders yet" description="Await your first sale." />
        ) : (
          <div className="space-y-3">
            {message ? (
              <p className="text-sm text-sand-600">{message}</p>
            ) : null}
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
