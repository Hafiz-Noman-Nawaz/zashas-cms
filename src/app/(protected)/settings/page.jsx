"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/layout/PageHeader";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { api } from "@/lib/api";
import Link from "next/link";

export default function SettingsPage() {
  const [methods, setMethods] = useState([]);
  const [gateways, setGateways] = useState(null);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadData = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const [methodsRes, gatewayRes] = await Promise.all([
        api.get("/payment-methods", { cache: false }),
        api.get("/payment-methods/gateways/status", { cache: false }).catch(() => ({ data: null }))
      ]);
      setMethods(methodsRes.data || []);
      setGateways(gatewayRes?.data || null);
    } catch (err) {
      setErrorMessage(err.message || "Failed to load payment settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggle = async (method) => {
    setTogglingId(method._id);
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.patch(`/payment-methods/${method._id}/toggle`, {
        isActive: !method.isActive
      });
      setStatusMessage(`Updated ${method.name} status.`);
      await loadData();
    } catch (err) {
      setErrorMessage(err.message || "Failed to toggle status");
    } finally {
      setTogglingId(null);
    }
  };

  const handleSwitchType = async (method, newType) => {
    if (method.type === newType) return;
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.put(`/payment-methods/${method._id}`, {
        ...method,
        type: newType
      });
      setStatusMessage(`Changed ${method.name} mode to ${newType.toUpperCase()}.`);
      await loadData();
    } catch (err) {
      setErrorMessage(err.message || "Failed to change mode");
    }
  };

  // Find key methods for spotlight controls
  const codMethod = methods.find((m) => m.provider === "cod" || m.methodId === "cod");
  const jazzCashMethod = methods.find((m) => m.provider === "jazzcash" || m.methodId === "jazzcash");
  const easyPaisaMethod = methods.find((m) => m.provider === "easypaisa" || m.methodId === "easypaisa");
  const bankMethod = methods.find((m) => m.provider === "bank" || m.methodId === "bank_transfer");

  return (
    <div className="space-y-8">
      <PageHeader
        title="Payment & Store Settings"
        description="Activate or deactivate Pakistani payment methods, switch between Direct Gateway vs Manual Transfer, and verify credentials."
      />

      {statusMessage && (
        <div className="p-4 rounded-lg bg-emerald-50 text-emerald-800 text-sm font-medium border border-emerald-200">
          ✓ {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-lg bg-rose-50 text-rose-800 text-sm font-medium border border-rose-200">
          ✕ {errorMessage}
        </div>
      )}

      {loading ? (
        <div className="py-12 flex justify-center">
          <LoadingSpinner />
        </div>
      ) : (
        <>
          {/* Main Activation Hub */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* CASH ON DELIVERY */}
            <Card className="border border-sand-200">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">💵</span>
                    <h3 className="text-lg font-serif font-semibold text-sand-900">Cash on Delivery (COD)</h3>
                  </div>
                  <p className="text-xs text-sand-500 mt-1">
                    Customers pay with cash at their doorstep upon receiving package.
                  </p>
                </div>
                {codMethod && (
                  <button
                    onClick={() => handleToggle(codMethod)}
                    disabled={togglingId === codMethod._id}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      codMethod.isActive ? "bg-emerald-600" : "bg-sand-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        codMethod.isActive ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-sand-100 flex items-center justify-between text-xs">
                <span className="text-sand-600">Status in Checkout:</span>
                <span className={`font-semibold px-2 py-0.5 rounded ${codMethod?.isActive ? "bg-emerald-100 text-emerald-800" : "bg-sand-100 text-sand-600"}`}>
                  {codMethod?.isActive ? "ACTIVE & VISIBLE" : "DISABLED"}
                </span>
              </div>
            </Card>

            {/* JAZZCASH */}
            <Card className="border border-sand-200">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">📱</span>
                    <h3 className="text-lg font-serif font-semibold text-sand-900">JazzCash</h3>
                  </div>
                  <p className="text-xs text-sand-500 mt-1">
                    Pakistan's leading mobile wallet & merchant gateway.
                  </p>
                </div>
                {jazzCashMethod && (
                  <button
                    onClick={() => handleToggle(jazzCashMethod)}
                    disabled={togglingId === jazzCashMethod._id}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      jazzCashMethod.isActive ? "bg-emerald-600" : "bg-sand-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        jazzCashMethod.isActive ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                )}
              </div>

              {jazzCashMethod && (
                <div className="mt-4 pt-4 border-t border-sand-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-sand-600">Operation Mode:</span>
                    <div className="inline-flex rounded-md shadow-sm">
                      <button
                        type="button"
                        onClick={() => handleSwitchType(jazzCashMethod, "manual")}
                        className={`px-3 py-1 text-xs font-medium rounded-l-md border ${
                          jazzCashMethod.type === "manual"
                            ? "bg-sand-900 text-white border-sand-900"
                            : "bg-white text-sand-700 border-sand-300 hover:bg-sand-50"
                        }`}
                      >
                        Manual Transfer
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchType(jazzCashMethod, "gateway")}
                        className={`px-3 py-1 text-xs font-medium rounded-r-md border-t border-b border-r ${
                          jazzCashMethod.type === "gateway"
                            ? "bg-sand-900 text-white border-sand-900"
                            : "bg-white text-sand-700 border-sand-300 hover:bg-sand-50"
                        }`}
                      >
                        Direct Gateway
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-sand-600">Gateway API Status:</span>
                    <span className={`px-2 py-0.5 rounded font-mono ${gateways?.jazzcash?.isConfigured ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                      {gateways?.jazzcash?.isConfigured ? "Configured in .env" : "Mock Sandbox / Pending .env"}
                    </span>
                  </div>

                  {jazzCashMethod.type === "gateway" && (
                    <div className="text-[11px] text-sand-500 bg-sand-50 p-2 rounded border border-sand-200">
                      ⚡ <strong>Auto-Replacement Active:</strong> Manual JazzCash account details are automatically hidden on checkout when Gateway mode is active.
                    </div>
                  )}
                </div>
              )}
            </Card>

            {/* EASYPAISA */}
            <Card className="border border-sand-200">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">💳</span>
                    <h3 className="text-lg font-serif font-semibold text-sand-900">Easypaisa</h3>
                  </div>
                  <p className="text-xs text-sand-500 mt-1">
                    Telenor Easypaisa wallet & EasyPay online checkout.
                  </p>
                </div>
                {easyPaisaMethod && (
                  <button
                    onClick={() => handleToggle(easyPaisaMethod)}
                    disabled={togglingId === easyPaisaMethod._id}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      easyPaisaMethod.isActive ? "bg-emerald-600" : "bg-sand-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        easyPaisaMethod.isActive ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                )}
              </div>

              {easyPaisaMethod && (
                <div className="mt-4 pt-4 border-t border-sand-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-sand-600">Operation Mode:</span>
                    <div className="inline-flex rounded-md shadow-sm">
                      <button
                        type="button"
                        onClick={() => handleSwitchType(easyPaisaMethod, "manual")}
                        className={`px-3 py-1 text-xs font-medium rounded-l-md border ${
                          easyPaisaMethod.type === "manual"
                            ? "bg-sand-900 text-white border-sand-900"
                            : "bg-white text-sand-700 border-sand-300 hover:bg-sand-50"
                        }`}
                      >
                        Manual Transfer
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchType(easyPaisaMethod, "gateway")}
                        className={`px-3 py-1 text-xs font-medium rounded-r-md border-t border-b border-r ${
                          easyPaisaMethod.type === "gateway"
                            ? "bg-sand-900 text-white border-sand-900"
                            : "bg-white text-sand-700 border-sand-300 hover:bg-sand-50"
                        }`}
                      >
                        Direct Gateway
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-sand-600">Gateway API Status:</span>
                    <span className={`px-2 py-0.5 rounded font-mono ${gateways?.easypaisa?.isConfigured ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                      {gateways?.easypaisa?.isConfigured ? "Configured in .env" : "Mock Sandbox / Pending .env"}
                    </span>
                  </div>

                  {easyPaisaMethod.type === "gateway" && (
                    <div className="text-[11px] text-sand-500 bg-sand-50 p-2 rounded border border-sand-200">
                      ⚡ <strong>Auto-Replacement Active:</strong> Manual Easypaisa account details are automatically hidden on checkout when Gateway mode is active.
                    </div>
                  )}
                </div>
              )}
            </Card>

            {/* DIRECT BANK TRANSFER */}
            <Card className="border border-sand-200">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🏦</span>
                    <h3 className="text-lg font-serif font-semibold text-sand-900">Direct Bank Transfer</h3>
                  </div>
                  <p className="text-xs text-sand-500 mt-1">
                    Direct IBAN/Online Banking transfers (Meezan, HBL, etc.).
                  </p>
                </div>
                {bankMethod && (
                  <button
                    onClick={() => handleToggle(bankMethod)}
                    disabled={togglingId === bankMethod._id}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      bankMethod.isActive ? "bg-emerald-600" : "bg-sand-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        bankMethod.isActive ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-sand-100 flex items-center justify-between text-xs">
                <span className="text-sand-600">Account Configured:</span>
                <span className="font-mono text-sand-800">
                  {bankMethod?.accountNumber ? `${bankMethod.bankName || "Bank"} (${bankMethod.accountNumber})` : "Not set"}
                </span>
              </div>
            </Card>

          </div>

          {/* Quick Links & Manual Account Detail Manager */}
          <Card className="border border-sand-200 bg-sand-50">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-serif font-semibold text-sand-900">Need to edit account numbers or add custom accounts?</h4>
                <p className="text-xs text-sand-600 mt-0.5">
                  Update bank account numbers, IBANs, account titles, or add NayaPay/SadaPay accounts in the detailed manager.
                </p>
              </div>
              <Link href="/payment-methods">
                <Button variant="outline" size="sm">
                  Manage Account Details &rarr;
                </Button>
              </Link>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
