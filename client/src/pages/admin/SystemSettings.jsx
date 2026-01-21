import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { getSettings, updateSetting } from "@/lib/api/admin";
import { Save, RefreshCw, Settings } from "lucide-react";

export default function SystemSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({});
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const data = await getSettings();

      // Convert settings array to object
      const settingsObj = {};
      data.settings.forEach((s) => {
        try {
          settingsObj[s.key] = JSON.parse(s.value);
        } catch {
          settingsObj[s.key] = s.value;
        }
      });

      setSettings(settingsObj);
      setFormData(settingsObj);
    } catch (error) {
      toast.error(error.message || "Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Save all changed settings
      const promises = Object.entries(formData).map(([key, value]) => {
        if (JSON.stringify(value) !== JSON.stringify(settings[key])) {
          return updateSetting(key, value);
        }
        return Promise.resolve();
      });

      await Promise.all(promises);

      toast.success("Settings saved successfully");
      fetchSettings();
    } catch (error) {
      toast.error(error.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setFormData(settings);
    toast.info("Changes reset");
  };

  const hasChanges = JSON.stringify(formData) !== JSON.stringify(settings);

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-12rem)] items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  // Check if there are any settings
  const hasSettings = Object.keys(formData).length > 0;
  const gameSettings = Object.entries(formData).filter(
    ([key]) => key.startsWith("game_") && key.endsWith("_enabled"),
  );
  const otherSettings = Object.entries(formData).filter(
    ([key]) => !key.startsWith("game_"),
  );

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">System Settings</h2>
          <p className="text-muted-foreground">
            Configure system-wide settings and preferences
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasChanges && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                disabled={saving}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving}>
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </>
          )}
        </div>
      </div>

      {!hasSettings ? (
        <Card className="p-12">
          <div className="text-center space-y-4">
            <Settings className="h-12 w-12 text-muted-foreground mx-auto" />
            <div>
              <h3 className="text-lg font-semibold">No Settings Found</h3>
              <p className="text-sm text-muted-foreground mt-2">
                No system settings are currently configured in the database.
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* Game Settings */}
          {gameSettings.length > 0 && (
            <Card className="p-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">Game Settings</h3>
                  <p className="text-sm text-muted-foreground">
                    Enable or disable individual games
                  </p>
                </div>

                <div className="space-y-3">
                  {gameSettings.map(([key, value]) => {
                    const gameName = key
                      .replace("game_", "")
                      .replace("_enabled", "")
                      .replace(/_/g, " ");

                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between p-3 rounded-lg border border-border"
                      >
                        <Label
                          htmlFor={key}
                          className="text-sm font-medium capitalize cursor-pointer"
                        >
                          {gameName}
                        </Label>
                        <input
                          id={key}
                          type="checkbox"
                          checked={value}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              [key]: e.target.checked,
                            })
                          }
                          className="h-4 w-4 cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          )}

          {/* Other Settings */}
          {otherSettings.length > 0 && (
            <Card className="p-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">
                    System Configuration
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    General system settings
                  </p>
                </div>

                <div className="space-y-4">
                  {otherSettings.map(([key, value]) => {
                    const label = key.replace(/_/g, " ");
                    const isBoolean = typeof value === "boolean";
                    const isNumber = typeof value === "number";

                    return (
                      <div key={key} className="space-y-2">
                        <Label htmlFor={key} className="capitalize">
                          {label}
                        </Label>
                        {isBoolean ? (
                          <div className="flex items-center space-x-2">
                            <input
                              id={key}
                              type="checkbox"
                              checked={value}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  [key]: e.target.checked,
                                })
                              }
                              className="h-4 w-4"
                            />
                            <Label
                              htmlFor={key}
                              className="text-sm text-muted-foreground cursor-pointer"
                            >
                              {value ? "Enabled" : "Disabled"}
                            </Label>
                          </div>
                        ) : (
                          <Input
                            id={key}
                            type={isNumber ? "number" : "text"}
                            value={value}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                [key]: isNumber
                                  ? Number(e.target.value)
                                  : e.target.value,
                              })
                            }
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
