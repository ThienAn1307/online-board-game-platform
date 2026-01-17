const pieces = [
  "🐶",
  "🐱",
  "🐭",
  "🐹",
  "🐰",
  "🦊",
  "🐻",
  "🐼",
  "🐨",
  "🐯",
  "🦁",
  "🐮",
  "�",
  "🐽",
  "🐸",
  "🐵",
  "🙈",
  "🙉",
  "🙊",
  "🐒",
  "🐔",
  "🐧",
  "🐦",
  "🐤",
  "�",
  "🐥",
  "🦆",
  "🦅",
  "🦉",
  "🦇",
  "🐺",
  "🐗",
  "🐴",
  "🦄",
  "🐝",
  "🐛",
  "🦋",
  "�",
  "🐞",
  "🐜",
  "🦟",
  "🦗",
  "🕷",
  "🕸",
  "🐢",
  "🐍",
  "🦎",
  "🦖",
  "🦕",
  "�",
  "🦑",
  "🦐",
  "🦞",
  "🦀",
  "🐡",
  "🐠",
  "🐟",
  "🐬",
  "🐳",
  "🐋",
  "🦈",
  "🐊",
  "🐅",
  "🐆",
  "🦓",
  "🦍",
  "🦧",
  "🦣",
  "🐘",
  "🦛",
  "�",
  "🐪",
  "🐫",
  "🦒",
  "🦘",
  "🦬",
  "🐃",
  "🐂",
  "🐄",
  "🐎",
  "🐖",
  "🐏",
  "🐑",
  "🐐",
  "🦌",
  "🐕",
  "🐩",
  "🦮",
  "🐕‍🦺",
  "🐈",
  "🐈‍⬛",
  "🐓",
  "🦃",
  "🦚",
  "🦜",
  "🦢",
  "🦩",
  "🕊",
  "🐇",
  "🦝",
  "🦨",
  "🦡",
  "🦫",
  "🦦",
  "🦥",
  "🐁",
  "🐀",
  "🐿",
  "�",
  "🐾",
  "💐",
  "🌸",
  "�",
  "🌹",
  "🌺",
  "🌻",
  "🌼",
  "🌷",
  "🌱",
  "🌲",
];

export const pieceRevealedDurationMilisecs = 750;

/**
 *
 * @param {number} rows
 * @param {number} cols
 * @returns {Object} Initial game state
 */
export function initMemoryGame(rows, cols, availablePieces = pieces) {
  if ((rows * cols) % 2 !== 0) {
    throw new Error("Rows * Cols must be even to form pairs");
  }

  const totalPairs = (rows * cols) / 2;
  // Shuffle pieces and take needed amount
  const selectedPieces = [...availablePieces]
    .sort(() => 0.5 - Math.random())
    .slice(0, totalPairs);

  // Create pairs
  const gamePieces = [...selectedPieces, ...selectedPieces].sort(
    () => 0.5 - Math.random()
  );

  const gridData = {};
  let index = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      gridData[`${r}-${c}`] = {
        piece: gamePieces[index],
        isRevealed: false,
        isMatched: false,
      };
      index++;
    }
  }

  return {
    rows,
    cols,
    gridData,
    cursor: { row: 0, col: 0 },
    matchedPieces: 0,
    score: 0,
    timeLeft: 60,
    isHiding: false,
    pendingHide: null,
  };
}

/**
 * Logic for Memory Game
 *
 * @param {Object} state - Current game state
 * @param {Record<string, {piece: string, isRevealed: boolean, isMatched: boolean}>} state.gridData - 'row-col': Piece
 * @param {{row: number, col: number}} state.cursor - Current cursor position
 * @param {number} state.rows - Board rows
 * @param {number} state.cols - Board cols
 * @param {number} state.matchedPieces - Number of matched pieces
 * @param {string} action - 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'ENTER' | 'BACK' | 'HINT'
 * @param {Function} setState - Function to update the state, used to hide the revealed but unmatched pieces after 1 second
 *
 * @returns {Object} New state (shallow copy of changed fields)
 */
export function memoryControllerAction(state, action) {
  const {
    gridData,
    cursor,
    rows,
    cols,
    matchedPieces = 0,
    timeLeft = 0,
    score = 0,
    isHiding = false,
  } = state;

  // If we're currently waiting to hide two unmatched pieces, block input
  if (isHiding) return state;

  let newCursor = { ...cursor };
  let newGridData = { ...gridData };
  let newMatchedPieces = matchedPieces;
  let newScore = score;

  switch (action) {
    case "UP":
      newCursor.row = Math.max(0, newCursor.row - 1);
      break;
    case "DOWN":
      newCursor.row = Math.min(rows - 1, newCursor.row + 1);
      break;
    case "LEFT":
      newCursor.col = Math.max(0, newCursor.col - 1);
      break;
    case "RIGHT":
      newCursor.col = Math.min(cols - 1, newCursor.col + 1);
      break;
    case "ENTER":
      try {
        // Prevent revealing more than 2 pieces at once (debounce/wait)
        const currentRevealed = getRevealedPieces(newGridData);
        if (currentRevealed.length >= 2) {
          return state; // Ignore input while waiting
        }

        newGridData = revealPiece(newGridData, newCursor.row, newCursor.col);

        const revealedPieces = getRevealedPieces(newGridData);

        if (revealedPieces.length === 2) {
          if (isMatching(revealedPieces[0], revealedPieces[1])) {
            // Mark as matched
            newGridData = markMatched(
              newGridData,
              revealedPieces[0],
              revealedPieces[1]
            );
            newMatchedPieces = matchedPieces + 2;
            // Award score based on remaining time (higher remaining time => more points)
            const pointsPerPair = Math.max(1, Math.ceil(timeLeft));
            newScore = (score || 0) + pointsPerPair;
          } else {
            // No match - mark pending hide so caller (UI) can schedule the timeout.
            const firstPos = revealedPieces[0]?.position;
            const secondPos = revealedPieces[1]?.position;

            return {
              cursor: newCursor,
              gridData: newGridData,
              rows,
              cols,
              matchedPieces: newMatchedPieces,
              score: newScore,
              timeLeft,
              isHiding: true,
              pendingHide: { firstPos, secondPos },
            };
          }
        }
      } catch (error) {
        throw error;
      }
      break;
    case "BACK":
      break;
    case "HINT":
      break;
  }

  return {
    cursor: newCursor,
    gridData: newGridData,
    rows,
    cols,
    matchedPieces: newMatchedPieces,
    score: newScore,
    timeLeft,
  };
}

function revealPiece(gridData, row, col) {
  const key = `${row}-${col}`;
  const piece = gridData[key];

  if (!piece) {
    throw new Error("Invalid piece");
  }

  if (piece.isRevealed) {
    throw new Error("Piece is already revealed");
  }

  return {
    ...gridData,
    [key]: { ...piece, isRevealed: true },
  };
}

function hidePieces(gridData, firstRevealedPiece, secondRevealedPiece) {
  const firstKey = firstRevealedPiece.position;
  const secondKey = secondRevealedPiece.position;
  return {
    ...gridData,
    [firstKey]: { ...gridData[firstKey], isRevealed: false },
    [secondKey]: { ...gridData[secondKey], isRevealed: false },
  };
}

function markMatched(gridData, firstPiece, secondPiece) {
  const firstKey = firstPiece.position;
  const secondKey = secondPiece.position;
  return {
    ...gridData,
    [firstKey]: { ...gridData[firstKey], isMatched: true },
    [secondKey]: { ...gridData[secondKey], isMatched: true },
  };
}

function getRevealedPieces(gridData) {
  let revealedPieces = [];

  for (const key in gridData) {
    if (gridData[key].isRevealed && !gridData[key].isMatched) {
      revealedPieces.push({ ...gridData[key], position: key });
    }
  }

  return revealedPieces;
}

function isMatching(firstRevealedPiece, secondRevealedPiece) {
  return firstRevealedPiece.piece === secondRevealedPiece.piece;
}
