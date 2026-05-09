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

  const [formData, setFormData] = useState({
    _id: "",
    methodId: "",
    name: "",
    accountNumber: "",
    accountTitle: "",
    bankName: "",
    iban: "",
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
    setFormData(method);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      _id: "",
      methodId: "",
      name: "",
      accountNumber: "",
      accountTitle: "",
      bankName: "",
      iban: "",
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
        await api.post("/payment-methods", formData);
        setMessage("Payment method created.");
      }
      handleCancel();
      loadMethods();
    } catch (err) {
      setError(err.message || "Failed to save payment method");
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
    { key: "name", label: "Name", render: (row) => <span className="font-semibold">{row.name}</span> },
    { key: "methodId", label: "ID Code", render: (row) => <span className="text-xs uppercase">{row.methodId}</span> },
    { key: "accountNumber", label: "Account / IBAN", render: (row) => <div>{row.accountNumber}<br/><span className="text-xs text-gray-500">{row.iban}</span></div> },
    { key: "accountTitle", label: "Account Title" },
    { key: "isActive", label: "Status", render: (row) => row.isActive ? <span className="text-green-600">Active</span> : <span className="text-red-500">Hidden</span> },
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
        title="Payment Methods"
        description="Manage the payment options available to customers during checkout."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Form Column */}
        <div className="lg:col-span-1">
          <Card>
            <h3 className="text-lg font-semibold mb-4">{isEditing ? "Edit Method" : "Add New Method"}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label="System ID (e.g., nayapay, jazzcash)" name="methodId" value={formData.methodId} onChange={handleInputChange} required />
              <Input label="Display Name (e.g., NayaPay)" name="name" value={formData.name} onChange={handleInputChange} required />
              <Input label="Account Number" name="accountNumber" value={formData.accountNumber} onChange={handleInputChange} required />
              <Input label="Account Title" name="accountTitle" value={formData.accountTitle} onChange={handleInputChange} required />
              <Input label="Bank Name (Optional)" name="bankName" value={formData.bankName} onChange={handleInputChange} />
              <Input label="IBAN (Optional)" name="iban" value={formData.iban} onChange={handleInputChange} />
              
              <label className="flex items-center gap-2 text-sm mt-4">
                <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleInputChange} className="rounded border-gray-300" />
                Active (Visible to customers)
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
                {message && <p className="text-sm text-green-600 font-medium">{message}</p>}
                <Table columns={columns} data={items} emptyLabel="No payment methods configured." />
              </div>
            )}
          </Card>
        </div>

      </div>
    </div>
  );
}
