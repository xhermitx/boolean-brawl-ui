import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TicTacToeBoard } from "@/components/games/TicTacToeBoard";
import { CodeEditor } from "@/components/games/CodeEditor";
import { Play, RotateCcw, Info, Trophy, Zap, Users } from "lucide-react";
import {
    getTicTacToeInfo,
    simulateTicTacToeMatch,
    TicTacToeGameInfo,
    TicTacToeState,
    TicTacToeSimulation,
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const DEFAULT_CODE = `// Write your Tic-Tac-Toe AI here!
// The function receives the board and your player number.
// Return an object with row and col (0-2) for your move.

function makeMove(board, myPlayer) {
  // board: 2D array where 0=empty, 1=X, 2=O
  // myPlayer: 1 (X) or 2 (O)
  
  // Example: Find first empty cell
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      if (board[row][col] === 0) {
        return { row, col };
      }
    }
  }
}
`;

export const TicTacToePage = () => {
    const navigate = useNavigate();
    const [gameInfo, setGameInfo] = useState<TicTacToeGameInfo | null>(null);
    const [code, setCode] = useState(DEFAULT_CODE);
    const [simulation, setSimulation] = useState<TicTacToeSimulation | null>(null);
    const [currentStateIndex, setCurrentStateIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    // Fetch game info on mount
    useEffect(() => {
        getTicTacToeInfo()
            .then(setGameInfo)
            .catch(() => {
                toast({
                    title: "Connection Error",
                    description: "Could not connect to game server. Make sure the backend is running.",
                    variant: "destructive",
                });
            });
    }, [toast]);

    // Auto-play simulation
    useEffect(() => {
        if (!isPlaying || !simulation?.states) return;

        if (currentStateIndex >= simulation.states.length - 1) {
            setIsPlaying(false);
            return;
        }

        const timer = setTimeout(() => {
            setCurrentStateIndex((prev) => prev + 1);
        }, 800);

        return () => clearTimeout(timer);
    }, [isPlaying, currentStateIndex, simulation?.states]);

    const handleRunSimulation = async () => {
        setIsLoading(true);
        try {
            const result = await simulateTicTacToeMatch(code, "");
            setSimulation(result);
            setCurrentStateIndex(0);
            setIsPlaying(true);

            if (result.error) {
                toast({
                    title: "Simulation Error",
                    description: result.error,
                    variant: "destructive",
                });
            }
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to run simulation. Check your code and try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setSimulation(null);
        setCurrentStateIndex(0);
        setIsPlaying(false);
    };

    const currentState: TicTacToeState = simulation?.states?.[currentStateIndex] ?? {
        board: [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
        currentTurn: 1,
        status: "in_progress",
        winner: 0,
        history: [],
        turnCount: 0,
    };

    const getWinnerText = () => {
        if (!simulation || simulation.result.status !== "complete") return null;
        if (simulation.result.winner === 1) return "Player 1 (X) Wins!";
        if (simulation.result.winner === 2) return "Player 2 (O) Wins!";
        return "It's a Draw!";
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />

            {/* Hero Section */}
            <section className="pt-24 pb-8 px-4">
                <div className="container mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
                                <Zap className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-4xl font-bold">Tic-Tac-Toe</h1>
                                <p className="text-muted-foreground">
                                    {gameInfo?.description ?? "Write an AI to battle!"}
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
                                <Info className="w-5 h-5 text-primary" />
                                Your AI Code
                            </h2>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={handleReset}>
                                    <RotateCcw className="w-4 h-4" />
                                    Reset
                                </Button>
                                <Button
                                    variant="hero"
                                    size="sm"
                                    onClick={handleRunSimulation}
                                    disabled={isLoading}
                                >
                                    <Play className="w-4 h-4" />
                                    {isLoading ? "Running..." : "Run Battle"}
                                </Button>
                            </div>
                        </div>

                        <CodeEditor
                            value={code}
                            onChange={(value) => setCode(value ?? "")}
                            height="400px"
                        />

                        {/* Rules Card */}
                        <Card className="p-4 bg-card border-border">
                            <h3 className="font-semibold mb-2 text-primary">Game Rules</h3>
                            <p className="text-sm text-muted-foreground whitespace-pre-line">
                                {gameInfo?.rules ?? "Loading rules..."}
                            </p>
                        </Card>
                    </div>

                    {/* Game Board Panel */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold flex items-center gap-2">
                                <Trophy className="w-5 h-5 text-secondary" />
                                Battle Arena
                            </h2>
                            {simulation && (
                                <span className="text-sm text-muted-foreground">
                                    Turn {currentStateIndex} / {(simulation.states?.length ?? 1) - 1}
                                </span>
                            )}
                        </div>

                        {/* Game Board */}
                        <div className="flex justify-center">
                            <TicTacToeBoard
                                board={currentState.board}
                                disabled={true}
                                lastMove={
                                    currentState.history.length > 0
                                        ? (currentState.history[currentState.history.length - 1]?.position as { row: number; col: number })
                                        : undefined
                                }
                            />
                        </div>

                        {/* Game Status */}
                        <Card className="p-6 bg-card border-border text-center">
                            {simulation ? (
                                <div className="space-y-2">
                                    {currentStateIndex < (simulation.states?.length ?? 0) - 1 ? (
                                        <>
                                            <p className="text-lg font-semibold">
                                                {currentState.currentTurn === 1 ? "Player 1 (X)" : "Player 2 (O)"}'s Turn
                                            </p>
                                            <div className="flex justify-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setIsPlaying(!isPlaying)}
                                                >
                                                    {isPlaying ? "Pause" : "Play"}
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setCurrentStateIndex((prev) => Math.min(prev + 1, (simulation.states?.length ?? 1) - 1))}
                                                    disabled={currentStateIndex >= (simulation.states?.length ?? 1) - 1}
                                                >
                                                    Next Move
                                                </Button>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="space-y-3">
                                            <p className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                                                {getWinnerText()}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                Game completed in {simulation.result.turns} turns
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <p className="text-lg font-semibold text-muted-foreground">
                                        Ready to Battle
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Write your AI code and click "Run Battle" to start!
                                    </p>
                                </div>
                            )}
                        </Card>

                        {/* Move History */}
                        {simulation && simulation.result.history.length > 0 && (
                            <Card className="p-4 bg-card border-border">
                                <h3 className="font-semibold mb-3 text-sm text-muted-foreground">Move History</h3>
                                <div className="flex flex-wrap gap-2">
                                    {simulation.result.history.map((move, index) => (
                                        <button
                                            key={index}
                                            onClick={() => setCurrentStateIndex(index + 1)}
                                            className={`px-3 py-1 rounded text-xs font-mono transition-colors ${index + 1 === currentStateIndex
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-muted text-muted-foreground hover:bg-muted/80"
                                                }`}
                                        >
                                            {move.player === 1 ? "X" : "O"}: ({move.position.row}, {move.position.col})
                                        </button>
                                    ))}
                                </div>
                            </Card>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default TicTacToePage;
