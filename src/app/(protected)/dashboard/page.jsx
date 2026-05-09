"use client";

import { useEffect, useState } from "react";

import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import PageHeader from "@/components/layout/PageHeader";
import StatCard from "@/components/ui/StatCard";
import { api } from "@/lib/api";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0
  }).format(value || 0);

export default function DashboardPage() {
  const [summary, setSummary] = useState({ sales: 0, revenue: 0 });
  const [topCategories, setTopCategories] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [salesRes, revenueRes, categoriesRes, activityRes] =
          await Promise.all([
            api.get("/analytics/sales"),
            api.get("/analytics/revenue"),
            api.get("/analytics/top-categories?limit=5"),
            api.get("/analytics/activity?limit=6")
          ]);

        setSummary({
          sales: salesRes.data?.salesCount || 0,
          revenue: revenueRes.data?.revenue || 0
        });
        setTopCategories(categoriesRes.data?.data || []);
        setActivity(activityRes.data?.data || []);
      } catch (err) {
        setError(err.message || "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Overview"
        description="Real-time snapshot of sales and inventory health."
      />

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <EmptyState title="Unable to load" description={error} />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <StatCard label="Total Sales" value={summary.sales} />
            <StatCard
              label="Total Revenue"
              value={formatCurrency(summary.revenue)}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <p className="text-xs uppercase tracking-[0.3em] text-sand-500">
                Top Categories
              </p>
              {topCategories.length === 0 ? (
                <p className="mt-4 text-sm text-sand-500">
                  No category data yet.
                </p>
              ) : (
                <ul className="mt-4 space-y-3 text-sm text-ink-900">
                  {topCategories.map((item) => (
                    <li
                      key={item._id}
                      className="flex items-center justify-between"
                    >
                      <span>{item._id}</span>
                      <span className="text-sand-600">
                        {formatCurrency(item.revenue)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <p className="text-xs uppercase tracking-[0.3em] text-sand-500">
                Recent Activity
              </p>
              {activity.length === 0 ? (
                <p className="mt-4 text-sm text-sand-500">
                  No activity logged yet.
                </p>
              ) : (
                <ul className="mt-4 space-y-4 text-sm text-ink-900">
                  {activity.map((item) => (
                    <li key={item._id} className="space-y-1">
                      <p className="font-medium">{item.message}</p>
                      <p className="text-xs text-sand-500">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
