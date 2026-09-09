"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import PageHeader from "@/components/layout/PageHeader";
import Table from "@/components/ui/Table";
import { api } from "@/lib/api";

export default function PaymentMethodsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const [formData, setFormData] = useState({
    _id: "",
    methodId: "",
    name: "",
    type: "manual",
    provider: "custom",
    accountNumber: "",
    accountTitle: "",
    bankName: "",
    iban: "",
    instructions: "",
    isActive: true,
  });

  const loadMethods = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/payment-methods", { cache: false });
      setItems(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to load payment methods");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMethods();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleEdit = (method) => {
    setFormData({
      _id: method._id || "",
      methodId: method.methodId || "",
      name: method.name || "",
      type: method.type || "manual",
      provider: method.provider || "custom",
      accountNumber: method.accountNumber || "",
      accountTitle: method.accountTitle || "",
      bankName: method.bankName || "",
      iban: method.iban || "",
      instructions: method.instructions || "",
      isActive: method.isActive !== undefined ? method.isActive : true,
    });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      _id: "",
      methodId: "",
      name: "",
      type: "manual",
      provider: "custom",
      accountNumber: "",
      accountTitle: "",
      bankName: "",
      iban: "",
      instructions: "",
      isActive: true,
    });
    setIsEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      if (formData._id) {
        await api.put(`/payment-methods/${formData._id}`, formData);
        setMessage("Payment method updated.");
      } else {
        const { _id, ...createPayload } = formData;
        await api.post("/payment-methods", createPayload);
        setMessage("Payment method created.");
      }
      handleCancel();
      loadMethods();
    } catch (err) {
      setError(err.message || "Failed to save payment method");
    }
  };

  const handleToggle = async (method) => {
    setTogglingId(method._id);
    setMessage("");
    setError("");
    try {
      await api.patch(`/payment-methods/${method._id}/toggle`, {
        isActive: !method.isActive
      });
      setMessage(`Updated ${method.name} status.`);
      await loadMethods();
    } catch (err) {
      setError(err.message || "Failed to toggle status");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this payment method?")) return;
    try {
      await api.del(`/payment-methods/${id}`);
      setMessage("Payment method deleted.");
      loadMethods();
    } catch (err) {
      setError(err.message || "Failed to delete");
    }
  };

  const columns = [
    { 
      key: "name", 
      label: "Name & Provider", 
      render: (row) => (
        <div>
          <span className="font-semibold text-sand-900">{row.name}</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-sand-100 text-sand-700">
              {row.provider || "custom"}
            </span>
            <span className={`text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded ${row.type === 'gateway' ? 'bg-indigo-100 text-indigo-700' : row.type === 'cod' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {row.type || "manual"}
            </span>
          </div>
        </div>
      ) 
    },
    { key: "methodId", label: "ID Code", render: (row) => <span className="text-xs uppercase font-mono">{row.methodId}</span> },
    { 
      key: "accountNumber", 
      label: "Account Details", 
      render: (row) => (
        row.type === 'cod' ? (
          <span className="text-xs text-sand-500 italic">Doorstep cash (No account)</span>
        ) : (
          <div className="text-xs">
            <p className="font-medium text-sand-900">{row.accountTitle || "No title"}</p>
            <p className="font-mono text-sand-600">{row.accountNumber || "—"}</p>
            {row.iban && <span className="text-[11px] font-mono text-sand-400">{row.iban}</span>}
          </div>
        )
      ) 
    },
    { 
      key: "isActive", 
      label: "Checkout Visibility", 
      render: (row) => (
        <button
          onClick={() => handleToggle(row)}
          disabled={togglingId === row._id}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
            row.isActive ? "bg-emerald-600" : "bg-sand-300"
          }`}
          title={row.isActive ? "Click to deactivate" : "Click to activate"}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
              row.isActive ? "translate-x-4" : "translate-x-1"
            }`}
          />
        </button>
      ) 
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => handleEdit(row)}>Edit</Button>
          <Button size="sm" variant="ghost" className="text-red-600" onClick={() => handleDelete(row._id)}>Delete</Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Payment Methods Manager"
        description="Configure account numbers, IBANs, providers, and instructions for checkout."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Form Column */}
        <div className="lg:col-span-1">
          <Card>
            <h3 className="text-lg font-serif font-semibold mb-4 text-sand-900">
              {isEditing ? "Edit Method" : "Add New Method"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input 
                label="System ID (e.g., jazzcash, easypaisa, nayapay)" 
                name="methodId" 
                value={formData.methodId} 
                onChange={handleInputChange} 
                required 
              />
              <Input 
                label="Display Name (e.g., JazzCash, Easypaisa)" 
                name="name" 
                value={formData.name} 
                onChange={handleInputChange} 
                required 
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-sand-700 mb-1">Provider</label>
                  <select 
                    name="provider" 
                    value={formData.provider} 
                    onChange={handleInputChange}
                    className="w-full text-sm rounded-md border border-sand-300 px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-sand-800"
                  >
                    <option value="cod">Cash on Delivery (COD)</option>
                    <option value="jazzcash">JazzCash</option>
                    <option value="easypaisa">Easypaisa</option>
                    <option value="bank">Bank</option>
                    <option value="custom">Custom (NayaPay/Other)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-sand-700 mb-1">Type</label>
                  <select 
                    name="type" 
                    value={formData.type} 
                    onChange={handleInputChange}
                    className="w-full text-sm rounded-md border border-sand-300 px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-sand-800"
                  >
                    <option value="manual">Manual Transfer</option>
                    <option value="gateway">Direct Gateway</option>
                    <option value="cod">Cash on Delivery</option>
                  </select>
                </div>
              </div>

              {formData.type !== "cod" && (
                <>
                  <Input 
                    label="Account Number (Mobile or Bank Number)" 
                    name="accountNumber" 
                    value={formData.accountNumber} 
                    onChange={handleInputChange} 
                  />
                  <Input 
                    label="Account Title (Beneficiary Name)" 
                    name="accountTitle" 
                    value={formData.accountTitle} 
                    onChange={handleInputChange} 
                  />
                  <Input 
                    label="Bank Name (Optional)" 
                    name="bankName" 
                    value={formData.bankName} 
                    onChange={handleInputChange} 
                  />
                  <Input 
                    label="IBAN (Optional)" 
                    name="iban" 
                    value={formData.iban} 
                    onChange={handleInputChange} 
                  />
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-sand-700 mb-1">Customer Instructions</label>
                <textarea
                  name="instructions"
                  value={formData.instructions}
                  onChange={handleInputChange}
                  rows={2}
                  className="w-full text-sm rounded-md border border-sand-300 px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-sand-800"
                  placeholder="Special instructions displayed to the customer at checkout..."
                />
              </div>
              
              <label className="flex items-center gap-2 text-sm mt-4 text-sand-800">
                <input 
                  type="checkbox" 
                  name="isActive" 
                  checked={formData.isActive} 
                  onChange={handleInputChange} 
                  className="rounded border-sand-300 text-sand-900" 
                />
                Active (Visible to customers on checkout)
              </label>

              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">{isEditing ? "Update" : "Create"}</Button>
                {isEditing && <Button type="button" variant="outline" onClick={handleCancel}>Cancel</Button>}
              </div>
            </form>
          </Card>
        </div>

        {/* Table Column */}
        <div className="lg:col-span-2">
          <Card>
            {loading ? (
              <LoadingSpinner />
            ) : error && !items.length ? (
              <EmptyState title="Error" description={error} />
            ) : (
              <div className="space-y-3">
                {message && <p className="text-sm text-emerald-700 font-medium">{message}</p>}
                <Table columns={columns} data={items} emptyLabel="No payment methods configured." />
              </div>
            )}
          </Card>
        </div>

      </div>
    </div>
  );
}
