import { cn } from "@/lib/utils";

interface SudokuGridProps {
    board: number[][];
    originalBoard?: number[][];
    selectedCell?: { row: number; col: number } | null;
    onCellClick?: (row: number, col: number) => void;
    errorCells?: { row: number; col: number }[];
    disabled?: boolean;
}

export const SudokuGrid = ({
    board,
    originalBoard,
    selectedCell,
    onCellClick,
    errorCells = [],
    disabled = false,
}: SudokuGridProps) => {
    const isOriginalCell = (row: number, col: number) => {
        return originalBoard?.[row]?.[col] !== 0 && originalBoard?.[row]?.[col] !== undefined;
    };

    const isErrorCell = (row: number, col: number) => {
        return errorCells.some((e) => e.row === row && e.col === col);
    };

    const isSelectedCell = (row: number, col: number) => {
        return selectedCell?.row === row && selectedCell?.col === col;
    };

    const isSameRowOrCol = (row: number, col: number) => {
        if (!selectedCell) return false;
        return selectedCell.row === row || selectedCell.col === col;
    };

    const isSameBox = (row: number, col: number) => {
        if (!selectedCell) return false;
        const boxRow = Math.floor(selectedCell.row / 3);
        const boxCol = Math.floor(selectedCell.col / 3);
        const cellBoxRow = Math.floor(row / 3);
        const cellBoxCol = Math.floor(col / 3);
        return boxRow === cellBoxRow && boxCol === cellBoxCol;
    };

    const isSameValue = (row: number, col: number) => {
        if (!selectedCell || board[selectedCell.row][selectedCell.col] === 0) return false;
        return board[row][col] === board[selectedCell.row][selectedCell.col];
    };

    return (
        <div className="p-4 bg-card rounded-xl border border-border shadow-neon">
            <div className="grid grid-cols-9 gap-0 border-2 border-primary/50 rounded-lg overflow-hidden">
                {board.map((row, rowIndex) =>
                    row.map((cell, colIndex) => (
                        <button
                            key={`${rowIndex}-${colIndex}`}
                            onClick={() => onCellClick?.(rowIndex, colIndex)}
                            disabled={disabled || isOriginalCell(rowIndex, colIndex)}
                            className={cn(
                                "relative w-10 h-10 md:w-12 md:h-12 flex items-center justify-center",
                                "text-lg md:text-xl font-semibold transition-all duration-200",
                                "border-r border-b border-border/50",
                                "focus:outline-none focus:z-10",
                                // Box borders (thicker for 3x3 divisions)
                                colIndex % 3 === 2 && colIndex !== 8 && "border-r-2 border-r-primary/40",
                                rowIndex % 3 === 2 && rowIndex !== 8 && "border-b-2 border-b-primary/40",
                                // Remove right border on last column
                                colIndex === 8 && "border-r-0",
                                // Remove bottom border on last row
                                rowIndex === 8 && "border-b-0",
                                // Default cell background
                                "bg-muted/20",
                                // Highlight related cells
                                (isSameRowOrCol(rowIndex, colIndex) || isSameBox(rowIndex, colIndex)) &&
                                !isSelectedCell(rowIndex, colIndex) &&
                                "bg-primary/5",
                                // Highlight same value
                                isSameValue(rowIndex, colIndex) &&
                                !isSelectedCell(rowIndex, colIndex) &&
                                "bg-primary/20",
                                // Selected cell
                                isSelectedCell(rowIndex, colIndex) && [
                                    "bg-primary/30 ring-2 ring-primary ring-inset z-10",
                                ],
                                // Original (clue) cells
                                isOriginalCell(rowIndex, colIndex) && [
                                    "text-foreground font-bold cursor-default",
                                ],
                                // User-filled cells
                                !isOriginalCell(rowIndex, colIndex) && cell !== 0 && [
                                    "text-primary cursor-pointer hover:bg-primary/20",
                                ],
                                // Empty cells
                                cell === 0 && !disabled && [
                                    "cursor-pointer hover:bg-primary/10",
                                ],
                                // Error cells
                                isErrorCell(rowIndex, colIndex) && [
                                    "bg-destructive/20 text-destructive ring-2 ring-destructive/50 ring-inset",
                                ],
                                // Disabled state
                                disabled && !isOriginalCell(rowIndex, colIndex) && "cursor-not-allowed opacity-60"
                            )}
                        >
                            {cell !== 0 && (
                                <span
                                    className={cn(
                                        "transition-all duration-200",
                                        !isOriginalCell(rowIndex, colIndex) && "animate-in fade-in zoom-in-75 duration-200"
                                    )}
                                >
                                    {cell}
                                </span>
                            )}
                        </button>
                    ))
                )}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-6 mt-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-muted/50 rounded border border-border" />
                    <span>Given</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-primary/20 rounded border border-primary/30" />
                    <span>Your Entry</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-destructive/20 rounded border border-destructive/30" />
                    <span>Error</span>
                </div>
            </div>
        </div>
    );
};
