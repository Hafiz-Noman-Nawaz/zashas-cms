"use client";

import { useEffect, useState } from "react";
import { 
  Eye, 
  Trash2, 
  Check, 
  X, 
  Phone, 
  MessageSquare, 
  MapPin, 
  FileText, 
  CreditCard, 
  Package, 
  Clock, 
  Copy 
} from "lucide-react";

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

const statusBadgeStyles = {
  pending: "bg-amber-100 text-amber-800 border-amber-300",
  processing: "bg-blue-100 text-blue-800 border-blue-300",
  paid: "bg-emerald-100 text-emerald-800 border-emerald-300",
  shipped: "bg-purple-100 text-purple-800 border-purple-300",
  delivered: "bg-green-100 text-green-800 border-green-300",
  cancelled: "bg-rose-100 text-rose-800 border-rose-300"
};

export default function OrdersPage() {
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [statusUpdates, setStatusUpdates] = useState({});
  const [selectedOrder, setSelectedOrder] = useState(null);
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
      
      // If modal is open, keep selected order updated
      if (selectedOrder) {
        const fresh = mapped.find((m) => m.id === selectedOrder.id);
        if (fresh) setSelectedOrder(fresh);
      }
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

  const updateStatus = async (orderId, forcedStatus = null, courierDetails = null) => {
    const status = forcedStatus || statusUpdates[orderId];
    try {
      const payload = { status };
      if (courierDetails) {
        payload.courierDetails = courierDetails;
      }
      await api.put(`/orders/${orderId}/status`, payload);
      setMessage(`Order status updated to ${status}.`);
      setItems((prev) =>
        prev.map((item) =>
          item.id === orderId ? { ...item, status, ...(courierDetails ? { courierDetails } : {}) } : item
        )
      );
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, status, ...(courierDetails ? { courierDetails } : {}) }));
      }
    } catch (err) {
      setError(err.message || "Failed to update status");
    }
  };

  const saveCourierDetails = async (orderId, courierData) => {
    try {
      const currentStatus = statusUpdates[orderId] || selectedOrder?.status || "shipped";
      await api.put(`/orders/${orderId}/status`, {
        status: currentStatus,
        courierDetails: courierData
      });
      setMessage("Courier dispatch details saved successfully!");
      setItems((prev) =>
        prev.map((item) =>
          item.id === orderId ? { ...item, courierDetails: courierData } : item
        )
      );
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, courierDetails: courierData }));
      }
    } catch (err) {
      setError(err.message || "Failed to save courier details");
    }
  };

  const deleteOrder = async (order) => {
    if (!window.confirm(`Are you sure you want to delete order ${order.id}?`)) {
      return;
    }

    try {
      await api.del(`/orders/${order.id}`);
      setMessage("Order deleted successfully.");
      if (selectedOrder && selectedOrder.id === order.id) {
        setSelectedOrder(null);
      }
      await loadOrders({ cache: false });
    } catch (err) {
      setError(err.message || "Failed to delete order");
    }
  };

  const copyAddress = (order) => {
    if (!order.customerDetails) return;
    const c = order.customerDetails;
    const addr = `${c.fullName}\nPhone: ${c.phone}\n${c.address}\n${c.city}${c.province ? `, ${c.province}` : ""}${c.postalCode ? ` ${c.postalCode}` : ""}`;
    navigator.clipboard.writeText(addr);
    setMessage("Customer delivery address copied to clipboard!");
  };

  const columns = [
    {
      key: "_id",
      label: "Order ID",
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-sand-800">
          #{row.id.slice(-6).toUpperCase()}
        </span>
      )
    },
    {
      key: "customerDetails",
      label: "Customer Details",
      render: (row) => row.customerDetails ? (
        <div className="text-xs space-y-0.5">
          <p className="font-semibold text-ink-900">{row.customerDetails.fullName}</p>
          <p className="text-sand-600 font-mono">{row.customerDetails.phone}</p>
          <p className="text-sand-500">{row.customerDetails.city}</p>
        </div>
      ) : <span className="text-sand-400">N/A</span>
    },
    {
      key: "itemsCount",
      label: "Items",
      render: (row) => (
        <span className="text-xs font-medium text-sand-700">
          {row.items?.reduce((acc, it) => acc + it.quantity, 0) || 0} pcs
        </span>
      )
    },
    {
      key: "payment",
      label: "Payment",
      render: (row) => row.paymentDetails ? (
        <span className="uppercase text-[11px] font-semibold tracking-wider text-sand-700 bg-sand-200/50 px-2 py-0.5 rounded">
          {row.paymentDetails.method}
        </span>
      ) : <span className="text-sand-400">-</span>
    },
    {
      key: "totalAmount",
      label: "Total Amount",
      render: (row) => (
        <span className="font-serif font-bold text-ink-900">
          PKR {Number(row.totalAmount || 0).toLocaleString()}
        </span>
      )
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <select
          className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize outline-none cursor-pointer transition-colors ${
            statusBadgeStyles[statusUpdates[row.id] || row.status] || "border-sand-200 bg-white text-sand-700"
          }`}
          value={statusUpdates[row.id] || row.status}
          onChange={(event) => {
            const nextStatus = event.target.value;
            setStatusUpdates((prev) => ({
              ...prev,
              [row.id]: nextStatus
            }));
            updateStatus(row.id, nextStatus);
          }}
        >
          {statusOptions.map((status) => (
            <option key={status} value={status} className="bg-white text-ink-900">
              {status}
            </option>
          ))}
        </select>
      )
    },
    {
      key: "createdAt",
      label: "Date",
      render: (row) => (
        <span className="text-xs text-sand-500 font-mono">
          {new Date(row.createdAt).toLocaleDateString("en-PK", {
            day: "numeric",
            month: "short",
            year: "numeric"
          })}
        </span>
      )
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="text-xs px-2.5 py-1 flex items-center gap-1 hover:border-sand-400"
            onClick={() => setSelectedOrder(row)}
            title="Inspect Full Order Details"
          >
            <Eye size={14} />
            Details
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-rose-600 hover:bg-rose-50 p-1.5"
            onClick={() => deleteOrder(row)}
            title="Delete Order"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      )
    }
  ];

  const emptyLabel = search.trim() ? "No matching orders found." : "No orders recorded yet.";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Customer Orders"
        description="Monitor real-time customer purchases, dispatch statuses, and payment proofs."
        action={
          <div className="flex flex-wrap items-end gap-3">
            <Input
              label="Search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search by customer, city, ID..."
              className="w-64"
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

      {message && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-xs text-emerald-800">
          <span>{message}</span>
          <button onClick={() => setMessage("")}><X size={14} /></button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between rounded-xl bg-rose-500/10 border border-rose-500/20 px-4 py-3 text-xs text-rose-800">
          <span>{error}</span>
          <button onClick={() => setError("")}><X size={14} /></button>
        </div>
      )}

      <Card>
        {loading ? (
          <LoadingSpinner />
        ) : items.length === 0 ? (
          <EmptyState title="No orders" description={emptyLabel} />
        ) : (
          <Table columns={columns} data={items} />
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </Card>

      {/* Slide-over Order Detail Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" 
            onClick={() => setSelectedOrder(null)} 
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-xl bg-white shadow-2xl flex flex-col">
              
              {/* Drawer Header */}
              <div className="px-6 py-5 border-b border-sand-200 flex items-center justify-between bg-sand-50">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif text-xl font-bold text-ink-900">
                      Order #{selectedOrder.id.slice(-6).toUpperCase()}
                    </h3>
                    <span className={`text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full border ${statusBadgeStyles[selectedOrder.status]}`}>
                      {selectedOrder.status}
                    </span>
                  </div>
                  <p className="text-xs text-sand-500 mt-1 flex items-center gap-1.5 font-mono">
                    <Clock size={12} />
                    Placed on {new Date(selectedOrder.createdAt).toLocaleString("en-PK")}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg p-2 text-sand-500 hover:bg-sand-200 transition-colors"
                  aria-label="Close drawer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Quick Status Bar */}
                <div className="p-4 rounded-xl border border-sand-200 bg-sand-50/50 flex items-center justify-between">
                  <span className="text-xs font-semibold text-sand-700">Update Order Status:</span>
                  <select
                    className="rounded-lg border border-sand-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink-900 outline-none cursor-pointer"
                    value={selectedOrder.status}
                    onChange={(e) => updateStatus(selectedOrder.id, e.target.value)}
                  >
                    {statusOptions.map((st) => (
                      <option key={st} value={st}>{st.toUpperCase()}</option>
                    ))}
                  </select>
                </div>

                {/* Customer Details Card */}
                <div className="rounded-xl border border-sand-200 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-sand-500 flex items-center gap-1.5">
                      <MapPin size={14} /> Shipping Information
                    </h4>
                    <button
                      onClick={() => copyAddress(selectedOrder)}
                      className="text-xs text-amber-700 hover:text-amber-900 flex items-center gap-1 font-medium"
                      title="Copy Address for Shipping Label"
                    >
                      <Copy size={13} /> Copy Address
                    </button>
                  </div>

                  {selectedOrder.customerDetails ? (
                    <div className="text-sm space-y-1 text-ink-900">
                      <p className="font-bold text-base">{selectedOrder.customerDetails.fullName}</p>
                      <p className="text-sand-700 leading-relaxed">{selectedOrder.customerDetails.address}</p>
                      <p className="text-sand-700">
                        {selectedOrder.customerDetails.city}
                        {selectedOrder.customerDetails.province ? `, ${selectedOrder.customerDetails.province}` : ""}
                        {selectedOrder.customerDetails.postalCode ? ` - ${selectedOrder.customerDetails.postalCode}` : ""}
                      </p>

                      {/* Contact Channels */}
                      <div className="pt-3 flex flex-wrap gap-2">
                        {selectedOrder.customerDetails.phone && (
                          <a
                            href={`tel:${selectedOrder.customerDetails.phone}`}
                            className="inline-flex items-center gap-1.5 text-xs bg-sand-100 hover:bg-sand-200 text-sand-800 px-3 py-1.5 rounded-lg font-mono transition-colors"
                          >
                            <Phone size={13} /> {selectedOrder.customerDetails.phone}
                          </a>
                        )}

                        {selectedOrder.customerDetails.phone && (
                          <a
                            href={`https://wa.me/${selectedOrder.customerDetails.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${selectedOrder.customerDetails.fullName}! This is Zasha's Collection regarding your order #${selectedOrder.id.slice(-6).toUpperCase()}.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
                          >
                            <MessageSquare size={13} /> WhatsApp Customer
                          </a>
                        )}
                      </div>

                      {/* COURIER & SHIPMENT DISPATCH MANAGER */}
                      <div className="mt-4 pt-4 border-t border-sand-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-sand-700 flex items-center gap-1">
                            <Truck size={14} className="text-amber-600" /> Courier Dispatch & Tracking
                          </span>
                          {selectedOrder.courierDetails?.trackingNumber && (
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">
                              DISPATCH LOGGED
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <label className="block text-[11px] text-sand-600 mb-0.5">Courier Service</label>
                            <select
                              defaultValue={selectedOrder.courierDetails?.courierName || "Trax"}
                              id={`courier-name-${selectedOrder.id}`}
                              className="w-full rounded border border-sand-300 p-1.5 bg-white text-ink-900 text-xs"
                            >
                              <option value="Trax">Trax Logistics</option>
                              <option value="TCS">TCS Courier</option>
                              <option value="Leopards">Leopards Courier</option>
                              <option value="PostEx">PostEx</option>
                              <option value="Call Courier">Call Courier</option>
                              <option value="M&P">M&P Express</option>
                              <option value="Rider">Direct Rider</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] text-sand-600 mb-0.5">Tracking Number / CN</label>
                            <input
                              type="text"
                              id={`courier-tracking-${selectedOrder.id}`}
                              defaultValue={selectedOrder.courierDetails?.trackingNumber || ""}
                              placeholder="e.g. TRX12345678"
                              className="w-full rounded border border-sand-300 p-1.5 bg-white text-ink-900 text-xs font-mono"
                            />
                          </div>
                        </div>

                        <div className="mt-2 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const courierName = document.getElementById(`courier-name-${selectedOrder.id}`)?.value;
                              const trackingNumber = document.getElementById(`courier-tracking-${selectedOrder.id}`)?.value;
                              saveCourierDetails(selectedOrder.id, {
                                courierName,
                                trackingNumber
                              });
                            }}
                            className="text-xs bg-ink-900 hover:bg-ink-800 text-white px-3 py-1.5 rounded font-medium transition-colors"
                          >
                            Save Tracking ID
                          </button>

                          {selectedOrder.customerDetails?.phone && (
                            <a
                              href={`https://wa.me/${selectedOrder.customerDetails.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                                `Salam ${selectedOrder.customerDetails.fullName}! ✨\n\nGreat news! Your order from *Zasha's Collection* has been dispatched! 📦\n\nOrder ID: #${selectedOrder.id.slice(-6).toUpperCase()}\nCourier: ${selectedOrder.courierDetails?.courierName || 'Courier'}\nTracking Number: ${selectedOrder.courierDetails?.trackingNumber || 'Available shortly'}\nParcel Amount: PKR ${Number(selectedOrder.totalAmount || 0).toLocaleString()}\n\nYou can track your parcel on our website at https://zashas.vercel.app/track-order or directly via the courier portal.\n\nThank you for shopping with Zasha's!`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 rounded font-medium transition-colors"
                            >
                              <MessageSquare size={12} /> Send Tracking on WhatsApp
                            </a>
                          )}
                        </div>
                      </div>

                      {selectedOrder.customerDetails.notes && (
                        <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200/60 text-xs text-amber-900">
                          <strong className="block mb-0.5">Special Instructions:</strong>
                          {selectedOrder.customerDetails.notes}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-sand-400">No customer details available.</p>
                  )}
                </div>

                {/* Ordered Items Table */}
                <div className="rounded-xl border border-sand-200 overflow-hidden">
                  <div className="p-4 bg-sand-50 border-b border-sand-200 flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-sand-500 flex items-center gap-1.5">
                      <Package size={14} /> Purchased Pieces
                    </h4>
                    <span className="text-xs font-medium text-sand-600">
                      {selectedOrder.items?.length || 0} line items
                    </span>
                  </div>

                  <div className="divide-y divide-sand-100">
                    {selectedOrder.items?.map((item, idx) => (
                      <div key={idx} className="p-4 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-serif font-bold text-ink-900">{item.title}</p>
                          <div className="flex items-center gap-2 mt-0.5 text-xs text-sand-500">
                            {item.category && <span>{item.category}</span>}
                            {item.selectedVariant && (
                              <span className="bg-sand-100 text-sand-800 px-1.5 py-0.2 rounded font-medium">
                                {item.selectedVariant}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs text-sand-500 font-mono">
                            {item.quantity} × PKR {Number(item.price).toLocaleString()}
                          </p>
                          <p className="text-sm font-bold text-ink-900 font-mono">
                            PKR {(item.quantity * item.price).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pricing Total Breakdown */}
                  <div className="p-4 bg-sand-50/70 border-t border-sand-200 space-y-1.5 text-xs">
                    <div className="flex justify-between text-sand-600">
                      <span>Payment Gateway:</span>
                      <span className="font-semibold uppercase text-ink-900">{selectedOrder.paymentDetails?.method || "N/A"}</span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-ink-900 pt-2 border-t border-sand-200">
                      <span>Total Amount:</span>
                      <span className="font-serif text-lg text-amber-700">
                        PKR {Number(selectedOrder.totalAmount || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Drawer Footer Actions */}
              <div className="p-5 border-t border-sand-200 bg-sand-50 flex items-center justify-between">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => deleteOrder(selectedOrder)}
                  className="text-rose-600 hover:border-rose-300 hover:bg-rose-50"
                >
                  Delete Order
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setSelectedOrder(null)}
                >
                  Done
                </Button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
