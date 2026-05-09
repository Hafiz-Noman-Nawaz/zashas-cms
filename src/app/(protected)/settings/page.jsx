import Card from "@/components/ui/Card";
import PageHeader from "@/components/layout/PageHeader";

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Settings"
        description="Configure CMS preferences and integrations."
      />

      <Card>
        <p className="text-sm text-sand-600">
          Settings management will be added here, including Cloudinary
          configuration and notification preferences.
        </p>
      </Card>
    </div>
  );
}
