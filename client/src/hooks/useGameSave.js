import { useState } from "react";
import { saveGame, loadGame } from "@/lib/gameService";
import { toast } from "sonner";

export function useGameSave(gameKey) {
  const [serverSaveData, setServerSaveData] = useState({ slots: {} });

  const fetchSaves = async () => {
    try {
      const data = await loadGame(gameKey);
      if (data && data.state_data && data.state_data.slots) {
        setServerSaveData(data.state_data);
      } else {
        setServerSaveData({ slots: {} });
      }
    } catch (err) {
      console.error("Failed to fetch saves", err);
      setServerSaveData({ slots: {} });
    }
  };

  const saveToSlot = async (
    slotIndex,
    gameState,
    preview,
    isCompleted = false,
    rows = null,
    cols = null,
  ) => {
    const newSlots = { ...serverSaveData.slots };
    newSlots[slotIndex] = {
      ...gameState,
      timestamp: new Date().toISOString(),
      preview,
    };

    const newData = { ...serverSaveData, slots: newSlots };

    try {
      await saveGame(gameKey, newData, isCompleted, rows, cols);
      setServerSaveData(newData);
      toast.success(`Game saved to Slot ${slotIndex + 1}`);
      return true;
    } catch (err) {
      toast.error("Failed to save game");
      return false;
    }
  };

  const loadFromSlot = (slotIndex, onSuccess) => {
    const slotData = serverSaveData.slots[slotIndex];
    if (slotData) {
      onSuccess(slotData);
      toast.success(`Loaded Game from Slot ${slotIndex + 1}`);
      return true;
    } else {
      toast.error("Slot is empty!");
      return false;
    }
  };

  return { serverSaveData, fetchSaves, saveToSlot, loadFromSlot };
}
