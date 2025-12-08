import { useState } from "react";
import { cn } from "@/lib/utils";

interface TicTacToeBoardProps {
    board: number[][];
    onCellClick?: (row: number, col: number) => void;
    disabled?: boolean;
    winningLine?: [number, number][];
    lastMove?: { row: number; col: number };
}

export const TicTacToeBoard = ({
    board,
    onCellClick,
    disabled = false,
    winningLine,
    lastMove,
}: TicTacToeBoardProps) => {
    const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);

    const isWinningCell = (row: number, col: number) => {
        return winningLine?.some(([r, c]) => r === row && c === col);
    };

    const isLastMove = (row: number, col: number) => {
        return lastMove?.row === row && lastMove?.col === col;
    };

    const getCellSymbol = (value: number) => {
        if (value === 1) return "X";
        if (value === 2) return "O";
        return "";
    };

    return (
        <div className="relative">
            {/* Grid Container */}
            <div className="grid grid-cols-3 gap-2 p-4 bg-card rounded-xl border border-border shadow-neon">
                {board.map((row, rowIndex) =>
                    row.map((cell, colIndex) => (
                        <button
                            key={`${rowIndex}-${colIndex}`}
                            onClick={() => onCellClick?.(rowIndex, colIndex)}
                            onMouseEnter={() => setHoveredCell({ row: rowIndex, col: colIndex })}
                            onMouseLeave={() => setHoveredCell(null)}
                            disabled={disabled || cell !== 0}
                            className={cn(
                                "relative w-24 h-24 rounded-lg border-2 transition-all duration-300",
                                "flex items-center justify-center text-5xl font-bold",
                                "focus:outline-none focus:ring-2 focus:ring-primary/50",
                                // Empty cell styles
                                cell === 0 && !disabled && [
                                    "border-border hover:border-primary/50",
                                    "bg-muted/30 hover:bg-primary/10",
                                    "cursor-pointer",
                                ],
                                // X player styles
                                cell === 1 && [
                                    "border-primary/50 bg-primary/10",
                                    "text-primary",
                                ],
                                // O player styles
                                cell === 2 && [
                                    "border-secondary/50 bg-secondary/10",
                                    "text-secondary",
                                ],
                                // Disabled empty cell
                                cell === 0 && disabled && [
                                    "border-border/50 bg-muted/20",
                                    "cursor-not-allowed opacity-60",
                                ],
                                // Winning cell glow
                                isWinningCell(rowIndex, colIndex) && [
                                    "shadow-neon-strong animate-pulse",
                                    cell === 1 && "border-primary shadow-[0_0_30px_hsl(187_100%_50%/0.6)]",
                                    cell === 2 && "border-secondary shadow-[0_0_30px_hsl(280_100%_60%/0.6)]",
                                ],
                                // Last move indicator
                                isLastMove(rowIndex, colIndex) && "ring-2 ring-offset-2 ring-offset-background ring-primary/70"
                            )}
                        >
                            {/* Cell content */}
                            <span
                                className={cn(
                                    "transition-all duration-200",
                                    cell !== 0 && "animate-in zoom-in-50 duration-300"
                                )}
                            >
                                {getCellSymbol(cell)}
                            </span>

                            {/* Hover preview for empty cells */}
                            {cell === 0 && !disabled && hoveredCell?.row === rowIndex && hoveredCell?.col === colIndex && (
                                <span className="absolute inset-0 flex items-center justify-center text-primary/30 text-5xl font-bold">
                                    X
                                </span>
                            )}
                        </button>
                    ))
                )}
            </div>

            {/* Grid lines overlay for aesthetics */}
            <div className="absolute inset-4 pointer-events-none">
                {/* Vertical lines */}
                <div className="absolute left-1/3 top-0 bottom-0 w-0.5 bg-gradient-to-b from-transparent via-primary/20 to-transparent" />
                <div className="absolute left-2/3 top-0 bottom-0 w-0.5 bg-gradient-to-b from-transparent via-primary/20 to-transparent" />
                {/* Horizontal lines */}
                <div className="absolute top-1/3 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
                <div className="absolute top-2/3 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
            </div>
        </div>
    );
};
