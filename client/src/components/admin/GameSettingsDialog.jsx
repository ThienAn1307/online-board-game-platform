import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  getGameSettings,
  updateGameInfo,
  updateGameSettings,
  toggleGame,
} from "@/lib/api/admin";
import { clearGamesCache } from "@/lib/gamesCache";

// Available game categories
const GAME_CATEGORIES = ["Strategy", "Action", "Puzzle", "Creative"];

export function GameSettingsDialog({ game, open, onOpenChange, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    is_active: true,
    board_width: 10,
    board_height: 10,
  });

  const fetchGameSettings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getGameSettings(game.type);

      setFormData({
        name: data.game.name || "",
        description: data.game.description || "",
        category: data.game.category || "",
        is_active: data.game.is_active || false,
        board_width:
          data.settings?.board_size?.width ||
          data.default_board_size?.width ||
          10,
        board_height:
          data.settings?.board_size?.height ||
          data.default_board_size?.height ||
          10,
      });
    } catch (error) {
      console.error("Error fetching game settings:", error);
      toast.error(error.message || "Failed to load game settings");
    } finally {
      setLoading(false);
    }
  }, [game]);

  useEffect(() => {
    if (open && game) {
      fetchGameSettings();
    }
  }, [open, game, fetchGameSettings]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Game name is required");
      return;
    }

    if (formData.board_width < 3 || formData.board_height < 3) {
      toast.error("Board size must be at least 3x3");
      return;
    }

    if (formData.board_width > 30 || formData.board_height > 30) {
      toast.error("Board size cannot exceed 30x30");
      return;
    }

    try {
      setLoading(true);

      // Update game info (name, description, category)
      await updateGameInfo(game.type, {
        name: formData.name,
        description: formData.description,
        category: formData.category,
      });

      // Update game settings (board size)
      await updateGameSettings(game.type, {
        board_size: {
          width: parseInt(formData.board_width),
          height: parseInt(formData.board_height),
        },
      });

      // Update active status if changed
      if (formData.is_active !== game.is_active) {
        await toggleGame(game.type, formData.is_active);
      }

      // Clear games cache to force refresh
      clearGamesCache();

      toast.success(
        `Game settings updated successfully! Board size: ${formData.board_width}×${formData.board_height}`,
        {
          duration: 4000,
        },
      );
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Error updating game settings:", error);
      toast.error(error.message || "Failed to update game settings");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-125">
        <DialogHeader>
          <DialogTitle>Game Settings</DialogTitle>
          <DialogDescription>
            Update game configuration, name, and board size
          </DialogDescription>
        </DialogHeader>

        {loading && !formData.name ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Enable/Disable Toggle */}
            <div className="flex items-center justify-between">
              <Label htmlFor="is_active" className="text-base">
                Game status
              </Label>
              <div className="flex items-center gap-2">
                <span
                  className={`text-sm font-medium ${formData.is_active ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
                >
                  {formData.is_active ? "Enabled" : "Disabled"}
                </span>
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) =>
                    handleChange("is_active", checked)
                  }
                  className={
                    formData.is_active
                      ? "data-[state=checked]:bg-green-500"
                      : "data-[state=unchecked]:bg-red-500"
                  }
                />
              </div>
            </div>

            {/* Game Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Game Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter game name"
                required
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => handleChange("category", value)}
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {GAME_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Enter game description"
                rows={3}
              />
            </div>

            {/* Board Size */}
            <div className="space-y-2">
              <Label>Board Size</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="board_width"
                    className="text-sm text-muted-foreground"
                  >
                    Width
                  </Label>
                  <Input
                    id="board_width"
                    type="number"
                    min="3"
                    max="30"
                    value={formData.board_width}
                    onChange={(e) =>
                      handleChange("board_width", e.target.value)
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="board_height"
                    className="text-sm text-muted-foreground"
                  >
                    Height
                  </Label>
                  <Input
                    id="board_height"
                    type="number"
                    min="3"
                    max="30"
                    value={formData.board_height}
                    onChange={(e) =>
                      handleChange("board_height", e.target.value)
                    }
                    required
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Current: {formData.board_width} × {formData.board_height} (Min:
                3×3, Max: 30×30)
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
