import { useState, useEffect, useRef } from 'react';
import { submitScore } from '@/lib/api/scores';
import { MatrixBoard } from '../components/game/MatrixBoard';
import MoveEnterControlPanel from '@/components/game/MoveEnterControlPanel';
import { useGameController } from '@/hooks/useGameController';
import { initMatch3Game, match3ControllerAction, handleCellClick } from '../lib/games/match3';
import { toast, Toaster } from 'sonner';

export default function Match3() {
  const [state, setState] = useState(() => initMatch3Game());
  const [running, setRunning] = useState(false);
  const submittedRef = useRef(false);
  const startRef = useRef(null);

  const handleAction = (action) => {
    // Nhấn Back để khởi động lại trò chơi
    if (action === 'BACK') {
      const newGame = initMatch3Game();
      setState(newGame);
      setRunning(false); // Init game không chạy ngay lập tức
      return newGame;
    }

    // Nếu trò chơi chưa chạy, chỉ cho phép nhấn Enter để bắt đầu
    if (!running) {
      if (action === 'ENTER') {
        if (state.timeLeft && state.timeLeft > 0) {
          setRunning(true);
          if (!startRef.current) startRef.current = Date.now();
        }
      }
      return state;
    }

    if ((state.timeLeft || 0) <= 0) return state;
    const newState = match3ControllerAction(state, action);
    setState(newState);
  };

  const { handleAction: controllerAction } = useGameController(handleAction);

  const getCandyStyle = (color) => {
    const colorMap = {
      red: '#EF4444',
      blue: '#3B82F6',
      green: '#10B981',
      yellow: '#F59E0B',
      purple: '#A855F7',
      orange: '#F97316'
    };
    return { backgroundColor: colorMap[color] || '#000' };
  };

  const onCellClick = (row, col) => {
    if (!running || (state.timeLeft || 0) <= 0) return;
    const newState = handleCellClick(state, { row, col });
    setState(newState);
  };

  // Timer đếm ngược
  const intervalRef = useRef(null);
  useEffect(() => {
    if (running) {
      if (intervalRef.current) return;
      intervalRef.current = setInterval(() => {
        setState(prev => {
          if (!prev || (prev.timeLeft || 0) <= 0) return prev;
          const next = { ...prev, timeLeft: Math.max(0, (prev.timeLeft || 0) - 1) };
            if (next.timeLeft === 0) {
            toast(`Hết giờ! Điểm đạt được: ${next.score || 0}`);
            setRunning(false);
            // submit score when time runs out
            if (!submittedRef.current) {
              submittedRef.current = true;
              const elapsed = startRef.current ? Math.round((Date.now() - startRef.current) / 1000) : 0;
              submitScore("match3", next.score || 0, { time_elapsed: elapsed }).catch(() => {});
            }
          }
          return next;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running]);

  // Reset start/submitted when new game initialized
  useEffect(() => {
    // If timeLeft equals initial value (60) and not running, treat as reset
    if (!running && state.timeLeft === 60) {
      submittedRef.current = false;
      startRef.current = null;
    }
  }, [state.timeLeft, running]);

  const renderCell = (cell) => {
    const { data, row, col } = cell;
    if (!data) return null;

    const isSelected = state.selectedCell?.row === row && state.selectedCell?.col === col;

    return (
      <div
        className={`w-full h-full rounded-lg transition-all cursor-pointer ${
          isSelected ? 'ring-2 ring-yellow-400 scale-125 shadow-lg' : ''
        }`}
        style={getCandyStyle(data)}
        onClick={(e) => {
          e.stopPropagation();
          onCellClick(row, col);
        }}
      />
    );
  };

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-4">Match 3 Game</h1>
        <div className="text-sm text-slate-500">
          {!running ? (
            (state.timeLeft && state.timeLeft > 0) ? (
              <span>Nhấn Enter để bắt đầu</span>
            ) : (
              <span>Nhấn Back/Space để chơi lại</span>
            )
          ) : (
            <span>Sử dụng các phím mũi tên để di chuyển, Enter để chọn/hoán đổi</span>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-12 items-center">
        <MatrixBoard
          rows={state.rows}
          cols={state.cols}
          cursorPosition={state.cursor}
          gridData={state.gridData}
          renderCell={renderCell}
        />

        <MoveEnterControlPanel onAction={controllerAction} />
      </div>

      <Toaster position="top-center" richColors />
      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Score: {state.score || 0}
        <div>Time: {state.timeLeft ?? 0}s</div>
        <div>Current Cursor: {state.cursor.row}, {state.cursor.col}</div>
        {state.selectedCell && (
          <div className="mt-1">
            Selected: {state.selectedCell.row}, {state.selectedCell.col}
          </div>
        )}
      </div>
    </div>
  );
}
