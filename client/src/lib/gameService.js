const API_BASE = "/api";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
};

export const saveGame = async (
  gameType,
  stateData,
  isCompleted,
  rows,
  cols,
) => {
  const response = await fetch(`${API_BASE}/games/save`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      game_type: gameType,
      state_data: stateData,
      board_size: rows && cols ? `${rows}x${cols}` : undefined,
      is_completed: isCompleted,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to save game");
  }

  return response.json();
};

export const loadGame = async (gameType) => {
  const response = await fetch(`${API_BASE}/games/load/${gameType}`, {
    headers: getHeaders(),
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to load game");
  }

  const data = await response.json();
  return data.game_state; // Returns the full game state object including state_data
};
