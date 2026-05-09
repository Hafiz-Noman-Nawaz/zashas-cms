"use client";

import { useState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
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

export default function AnalyticsPage() {
  const [range, setRange] = useState({ startDate: "", endDate: "" });
  const [summary, setSummary] = useState({ sales: 0, revenue: 0 });
  const [message, setMessage] = useState("");
  const [activePreset, setActivePreset] = useState("");
  const [loading, setLoading] = useState(false);

  const toInputDate = (date) => {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 10);
  };

  const setPresetRange = (label, start, end) => {
    setActivePreset(label);
    const nextRange = {
      startDate: start ? toInputDate(start) : "",
      endDate: end ? toInputDate(end) : ""
    };
    setRange(nextRange);
    loadSummary(nextRange);
  };

  const presets = [
    {
      label: "1 Day",
      run: () => setPresetRange("1 Day", new Date(), null)
    },
    {
      label: "3 Days",
      run: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 2);
        setPresetRange("3 Days", start, end);
      }
    },
    {
      label: "Week",
      run: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 6);
        setPresetRange("Week", start, end);
      }
    },
    {
      label: "Month",
      run: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 29);
        setPresetRange("Month", start, end);
      }
    },
    {
      label: "3 Months",
      run: () => {
        const end = new Date();
        const start = new Date();
        start.setMonth(start.getMonth() - 3);
        setPresetRange("3 Months", start, end);
      }
    },
    {
      label: "6 Months",
      run: () => {
        const end = new Date();
        const start = new Date();
        start.setMonth(start.getMonth() - 6);
        setPresetRange("6 Months", start, end);
      }
    },
    {
      label: "1 Year",
      run: () => {
        const end = new Date();
        const start = new Date();
        start.setFullYear(start.getFullYear() - 1);
        setPresetRange("1 Year", start, end);
      }
    },
    {
      label: "Last Year",
      run: () => {
        const now = new Date();
        const start = new Date(now.getFullYear() - 1, 0, 1);
        const end = new Date(now.getFullYear() - 1, 11, 31);
        setPresetRange("Last Year", start, end);
      }
    }
  ];

  const updateField = (event) => {
    const { name, value } = event.target;
    setRange((prev) => ({ ...prev, [name]: value }));
    setActivePreset("");
  };

  const loadSummary = async (overrideRange) => {
    setMessage("");
    setLoading(true);
    const selected = overrideRange || range;
    const query = new URLSearchParams();
    if (selected.startDate) query.append("startDate", selected.startDate);
    if (selected.endDate) query.append("endDate", selected.endDate);

    try {
      const response = await api.get(`/analytics/custom-range?${query.toString()}`);
      setSummary({
        sales: response.data?.salesCount || 0,
        revenue: response.data?.revenue || 0
      });
    } catch (err) {
      setMessage(err.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Analytics"
        description="Filter revenue and sales by date range."
      />

      <Card className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <Button
              key={preset.label}
              type="button"
              size="sm"
              variant={activePreset === preset.label ? "primary" : "outline"}
              onClick={preset.run}
            >
              {preset.label}
            </Button>
          ))}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setActivePreset("");
              setRange({ startDate: "", endDate: "" });
              setSummary({ sales: 0, revenue: 0 });
            }}
          >
            Reset
          </Button>
        </div>

        <div className="flex flex-wrap items-end gap-4">
        <Input
          label="Start Date"
          name="startDate"
          type="date"
          value={range.startDate}
          onChange={updateField}
        />
        <Input
          label="End Date"
          name="endDate"
          type="date"
          value={range.endDate}
          onChange={updateField}
        />
        <Button onClick={loadSummary} disabled={loading}>
          {loading ? "Loading..." : "Apply"}
        </Button>
        {message ? <p className="text-sm text-ember-600">{message}</p> : null}
        </div>
      </Card>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <StatCard label="Sales" value={summary.sales} />
          <StatCard label="Revenue" value={formatCurrency(summary.revenue)} />
        </div>
      )}
    </div>
  );
}
