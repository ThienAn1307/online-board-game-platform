import { useState } from 'react';
import { MatrixBoard } from '../components/game/MatrixBoard';
import MoveEnterControlPanel from '@/components/game/MoveEnterControlPanel';
import { useGameController } from '@/hooks/useGameController';
import { createInitialBoard, match3ControllerAction, GRID_SIZE } from '../lib/games/match3';

export default function Match3() {
  const [state, setState] = useState({
    gridData: createInitialBoard(),
    cursor: { row: 0, col: 0 }
  });

  const handleAction = (action) => {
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

  const renderCell = (cell) => {
    const { data } = cell;
    if (!data) return null;

    return (
      <div 
        className="w-full h-full rounded-lg transition-all"
        style={getCandyStyle(data)}
      />
    );
  };

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-4">Match 3 Game</h1>
        <div className="text-sm text-slate-500">
          Match 3 or more candies in a row!
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-12 items-center">
        <MatrixBoard
          rows={GRID_SIZE}
          cols={GRID_SIZE}
          cursorPosition={state.cursor}
          gridData={state.gridData}
          renderCell={renderCell}
        />

        <MoveEnterControlPanel onAction={controllerAction} />
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Current Cursor: {state.cursor.row}, {state.cursor.col}
      </div>
    </div>
  );
}
