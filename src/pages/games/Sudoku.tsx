import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SudokuGrid } from "@/components/games/SudokuGrid";
import { CodeEditor } from "@/components/games/CodeEditor";
import {
    RefreshCw,
    CheckCircle,
    Info,
    Grid3x3,
    Sparkles,
    Users,
} from "lucide-react";
import {
    getSudokuInfo,
    getSudokuPuzzle,
    validateSudokuSolution,
    SudokuGameInfo,
    SudokuPuzzle,
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const DEFAULT_CODE = `// Write your Sudoku solver here!
// The function receives a 9x9 board where 0 = empty cell.
// Return the completed 9x9 board.

function solveSudoku(board) {
  // Clone the board to avoid modifying the original
  const grid = board.map(row => [...row]);
  
  // Helper: Check if placing num at (row, col) is valid
  function isValid(row, col, num) {
    // Check row
    for (let c = 0; c < 9; c++) {
      if (grid[row][c] === num) return false;
    }
    // Check column
    for (let r = 0; r < 9; r++) {
      if (grid[r][col] === num) return false;
    }
    // Check 3x3 box
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let r = boxRow; r < boxRow + 3; r++) {
      for (let c = boxCol; c < boxCol + 3; c++) {
        if (grid[r][c] === num) return false;
      }
    }
    return true;
  }
  
  // Backtracking solver
  function solve() {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (isValid(row, col, num)) {
              grid[row][col] = num;
              if (solve()) return true;
              grid[row][col] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }
  
  solve();
  return grid;
}
`;

export const SudokuPage = () => {
    const navigate = useNavigate();
    const [gameInfo, setGameInfo] = useState<SudokuGameInfo | null>(null);
    const [puzzle, setPuzzle] = useState<SudokuPuzzle | null>(null);
    const [userBoard, setUserBoard] = useState<number[][]>([]);
    const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
    const [errorCells, setErrorCells] = useState<{ row: number; col: number }[]>([]);
    const [code, setCode] = useState(DEFAULT_CODE);
    const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
    const [isLoading, setIsLoading] = useState(false);
    const [validationResult, setValidationResult] = useState<{ valid: boolean; message: string } | null>(null);
    const { toast } = useToast();

    // Fetch game info on mount
    useEffect(() => {
        getSudokuInfo()
            .then(setGameInfo)
            .catch(() => {
                toast({
                    title: "Connection Error",
                    description: "Could not connect to game server. Make sure the backend is running.",
                    variant: "destructive",
                });
            });
    }, [toast]);

    // Load puzzle when difficulty changes or on initial load
    useEffect(() => {
        loadNewPuzzle();
    }, [difficulty]);

    const loadNewPuzzle = async () => {
        setIsLoading(true);
        setValidationResult(null);
        setErrorCells([]);
        try {
            const newPuzzle = await getSudokuPuzzle(difficulty);
            setPuzzle(newPuzzle);
            setUserBoard(newPuzzle.board.map(row => [...row]));
        } catch (error) {
            toast({
                title: "Error",
                description: "Could not load puzzle. Make sure the backend is running.",
                variant: "destructive",
            });
            // Create empty board as fallback
            setPuzzle(null);
            setUserBoard(Array(9).fill(null).map(() => Array(9).fill(0)));
        } finally {
            setIsLoading(false);
        }
    };

    const handleCellClick = (row: number, col: number) => {
        // Don't allow editing original clues
        if (puzzle && puzzle.board[row][col] !== 0) return;
        setSelectedCell({ row, col });
    };

    const handleNumberInput = (num: number) => {
        if (!selectedCell) return;
        const { row, col } = selectedCell;

        // Don't allow editing original clues
        if (puzzle && puzzle.board[row][col] !== 0) return;

        const newBoard = userBoard.map(r => [...r]);
        newBoard[row][col] = num;
        setUserBoard(newBoard);

        // Clear error for this cell
        setErrorCells(prev => prev.filter(e => e.row !== row || e.col !== col));
        setValidationResult(null);
    };

    const handleValidate = async () => {
        if (!puzzle) return;

        setIsLoading(true);
        try {
            const result = await validateSudokuSolution(puzzle.puzzleId, userBoard, puzzle.board);
            setValidationResult(result);
            setErrorCells(result.errors ?? []);

            if (result.valid) {
                toast({
                    title: "🎉 Congratulations!",
                    description: result.message,
                });
            }
        } catch (error) {
            toast({
                title: "Error",
                description: "Could not validate solution.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleRunSolver = () => {
        if (!puzzle) return;

        try {
            // Create the solver function from user code
            // eslint-disable-next-line no-new-func
            const solverFn = new Function(code + "\nreturn solveSudoku;")();

            // Run the solver
            const solution = solverFn(puzzle.board.map(row => [...row]));

            if (Array.isArray(solution) && solution.length === 9) {
                setUserBoard(solution);
                toast({
                    title: "Solver Complete",
                    description: "Your solver has filled in the board. Click 'Check Solution' to validate!",
                });
            }
        } catch (error) {
            toast({
                title: "Solver Error",
                description: error instanceof Error ? error.message : "Failed to run solver",
                variant: "destructive",
            });
        }
    };

    // Handle keyboard input for numbers
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!selectedCell) return;

            const num = parseInt(e.key);
            if (num >= 1 && num <= 9) {
                handleNumberInput(num);
            } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
                handleNumberInput(0);
            } else if (e.key === "ArrowUp" && selectedCell.row > 0) {
                setSelectedCell({ ...selectedCell, row: selectedCell.row - 1 });
            } else if (e.key === "ArrowDown" && selectedCell.row < 8) {
                setSelectedCell({ ...selectedCell, row: selectedCell.row + 1 });
            } else if (e.key === "ArrowLeft" && selectedCell.col > 0) {
                setSelectedCell({ ...selectedCell, col: selectedCell.col - 1 });
            } else if (e.key === "ArrowRight" && selectedCell.col < 8) {
                setSelectedCell({ ...selectedCell, col: selectedCell.col + 1 });
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedCell]);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />

            {/* Hero Section */}
            <section className="pt-24 pb-8 px-4">
                <div className="container mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-lg bg-secondary/10 border border-secondary/30">
                                <Grid3x3 className="w-8 h-8 text-secondary" />
                            </div>
                            <div>
                                <h1 className="text-4xl font-bold">Sudoku Solver</h1>
                                <p className="text-muted-foreground">
                                    {gameInfo?.description ?? "Write an algorithm to solve puzzles!"}
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => navigate("/lobby")}
                            className="flex items-center gap-2"
                        >
                            <Users className="w-4 h-4" />
                            Multiplayer
                        </Button>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="pb-20 px-4">
                <div className="container mx-auto grid lg:grid-cols-2 gap-8">
                    {/* Code Editor Panel */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold flex items-center gap-2">
                                <Info className="w-5 h-5 text-secondary" />
                                Your Solver Code
                            </h2>
                            <Button
                                variant="hero"
                                size="sm"
                                onClick={handleRunSolver}
                                disabled={isLoading || !puzzle}
                            >
                                <Sparkles className="w-4 h-4" />
                                Run Solver
                            </Button>
                        </div>

                        <CodeEditor
                            value={code}
                            onChange={(value) => setCode(value ?? "")}
                            height="450px"
                        />

                        {/* Rules Card */}
                        <Card className="p-4 bg-card border-border">
                            <h3 className="font-semibold mb-2 text-secondary">Game Rules</h3>
                            <p className="text-sm text-muted-foreground whitespace-pre-line">
                                {gameInfo?.rules ?? "Loading rules..."}
                            </p>
                        </Card>
                    </div>

                    {/* Puzzle Panel */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold">Puzzle</h2>
                            <div className="flex items-center gap-3">
                                <Select
                                    value={difficulty}
                                    onValueChange={(value) => setDifficulty(value as "easy" | "medium" | "hard")}
                                >
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="easy">Easy</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="hard">Hard</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button variant="outline" size="sm" onClick={loadNewPuzzle} disabled={isLoading}>
                                    <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                                    New Puzzle
                                </Button>
                            </div>
                        </div>

                        {/* Sudoku Grid */}
                        <div className="flex justify-center">
                            <SudokuGrid
                                board={userBoard}
                                originalBoard={puzzle?.board}
                                selectedCell={selectedCell}
                                onCellClick={handleCellClick}
                                errorCells={errorCells}
                                disabled={isLoading}
                            />
                        </div>

                        {/* Number Pad */}
                        <Card className="p-4 bg-card border-border">
                            <p className="text-sm text-muted-foreground mb-3 text-center">
                                Click a cell, then press a number (or use the buttons below)
                            </p>
                            <div className="flex justify-center gap-2 flex-wrap">
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                                    <Button
                                        key={num}
                                        variant="outline"
                                        className="w-10 h-10 text-lg font-semibold"
                                        onClick={() => handleNumberInput(num)}
                                        disabled={!selectedCell}
                                    >
                                        {num}
                                    </Button>
                                ))}
                                <Button
                                    variant="ghost"
                                    className="w-10 h-10 text-lg"
                                    onClick={() => handleNumberInput(0)}
                                    disabled={!selectedCell}
                                >
                                    ✕
                                </Button>
                            </div>
                        </Card>

                        {/* Validation */}
                        <div className="flex justify-center">
                            <Button
                                variant="hero"
                                size="lg"
                                onClick={handleValidate}
                                disabled={isLoading}
                                className="w-full max-w-xs"
                            >
                                <CheckCircle className="w-5 h-5" />
                                Check Solution
                            </Button>
                        </div>

                        {/* Validation Result */}
                        {validationResult && (
                            <Card
                                className={`p-4 text-center ${validationResult.valid
                                    ? "bg-green-500/10 border-green-500/30 text-green-400"
                                    : "bg-destructive/10 border-destructive/30 text-destructive"
                                    }`}
                            >
                                <p className="font-semibold">{validationResult.message}</p>
                            </Card>
                        )}

                        {/* Puzzle Info */}
                        {puzzle && (
                            <Card className="p-4 bg-card border-border">
                                <div className="flex items-center justify-between text-sm text-muted-foreground">
                                    <span>Difficulty: <span className="text-foreground capitalize">{puzzle.difficulty}</span></span>
                                    <span>Clues: <span className="text-foreground">{puzzle.clues}</span></span>
                                </div>
                            </Card>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default SudokuPage;
