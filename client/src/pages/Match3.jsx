import { useState } from 'react';
import { MatrixBoard } from '../components/game/MatrixBoard';
import MoveEnterControlPanel from '@/components/game/MoveEnterControlPanel';
import { useGameController } from '@/hooks/useGameController';
import { initMatch3Game, match3ControllerAction, handleCellClick } from '../lib/games/match3';

export default function Match3() {
  const [state, setState] = useState(() => initMatch3Game());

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

  const onCellClick = (row, col) => {
    const newState = handleCellClick(state, { row, col });
    setState(newState);
  };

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
          Match 3 or more candies in a row!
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

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Current Cursor: {state.cursor.row}, {state.cursor.col}
        {state.selectedCell && (
          <div className="mt-1">
            Selected: {state.selectedCell.row}, {state.selectedCell.col}
          </div>
        )}
      </div>
    </div>
  );
}
