import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SudokuGrid } from "@/components/games/SudokuGrid";
import { CodeEditor } from "@/components/games/CodeEditor";
import { Users, Clock, Send, CheckCircle, Trophy, Grid3x3 } from "lucide-react";
import { useGameRoom } from "@/hooks/useGameRoom";
import { getSudokuInfo, SudokuGameInfo } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const DEFAULT_CODE = `// Write your Sudoku solver here!
// Return the next cell to fill: { row, col, value }
// Return null when the puzzle is complete.

function getNextMove(board) {
  // Find the first empty cell and try valid numbers
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        // Find a valid number for this cell
        for (let num = 1; num <= 9; num++) {
          if (isValid(board, row, col, num)) {
            return { row, col, value: num };
          }
        }
      }
    }
  }
  return null; // Puzzle complete or stuck
}

function isValid(board, row, col, num) {
  // Check row
  for (let c = 0; c < 9; c++) {
    if (board[row][c] === num) return false;
  }
  // Check column
  for (let r = 0; r < 9; r++) {
    if (board[r][col] === num) return false;
  }
  // Check 3x3 box
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (board[r][c] === num) return false;
    }
  }
  return true;
}
`;

export const SudokuRoomPage = () => {
    const { roomId } = useParams<{ roomId: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();

    const [gameInfo, setGameInfo] = useState<SudokuGameInfo | null>(null);
    const [code, setCode] = useState(DEFAULT_CODE);
    const [originalBoard, setOriginalBoard] = useState<number[][]>(Array(9).fill(null).map(() => Array(9).fill(0)));
    const [player1Board, setPlayer1Board] = useState<number[][]>(Array(9).fill(null).map(() => Array(9).fill(0)));
    const [player2Board, setPlayer2Board] = useState<number[][]>(Array(9).fill(null).map(() => Array(9).fill(0)));
    const [codeSubmitted, setCodeSubmitted] = useState(false);
    const [gameResult, setGameResult] = useState<{ winner: number; reason: string } | null>(null);
    const [playerName] = useState(() => `Player_${Math.random().toString(36).slice(2, 6)}`);

    const {
        isConnected,
        connect,
        joinRoom,
        submitCode,
        room,
        playerNum,
        secondsRemaining,
    } = useGameRoom({
        onRoomJoined: () => {
            toast({ title: "Joined room!", description: "Waiting for opponent..." });
        },
        onPlayerJoined: (_, name) => {
            toast({ title: "Opponent joined!", description: `${name} is ready to solve!` });
        },
        onCodingStarted: (timeLimit) => {
            toast({ title: "Challenge begins!", description: `You have ${timeLimit} seconds to write your solver.` });
        },
        onCodeReceived: () => {
            setCodeSubmitted(true);
            toast({ title: "Code submitted!", description: "Waiting for opponent..." });
        },
        onGameStarted: (state) => {
            const puzzle = state as { Board?: number[][]; board?: number[][] };
            const board = puzzle.Board || puzzle.board || [];
            if (board.length === 9) {
                setOriginalBoard(board);
                setPlayer1Board(board.map(row => [...row]));
                setPlayer2Board(board.map(row => [...row]));
            }
            toast({ title: "Race started!", description: "Watch both solvers compete!" });
        },
        onBoardUpdate: (p1Board, p2Board) => {
            if (Array.isArray(p1Board)) setPlayer1Board(p1Board as number[][]);
            if (Array.isArray(p2Board)) setPlayer2Board(p2Board as number[][]);
        },
        onGameComplete: (winner, reason) => {
            setGameResult({ winner, reason });
            const isWinner = winner === playerNum;
            toast({
                title: isWinner ? "🎉 You won!" : winner === 0 ? "🤝 Tie!" : "😢 You lost!",
                description: reason,
            });
        },
        onError: (message) => {
            toast({ title: "Error", description: message, variant: "destructive" });
        },
    });

    // Connect and join room on mount
    useEffect(() => {
        if (!roomId) {
            navigate("/games/sudoku");
            return;
        }

        getSudokuInfo().then(setGameInfo).catch(console.error);
        connect();
    }, [roomId, connect, navigate]);

    // Join room once connected
    useEffect(() => {
        if (isConnected && roomId && !room) {
            joinRoom(roomId, playerName);
        }
    }, [isConnected, roomId, room, joinRoom, playerName]);

    const handleSubmitCode = useCallback(() => {
        if (code.trim()) {
            submitCode(code);
        }
    }, [code, submitCode]);

    const formatTime = (seconds: number | null) => {
        if (seconds === null) return "--:--";
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    const countFilled = (board: number[][]) => {
        let count = 0;
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (board[i][j] !== 0) count++;
            }
        }
        return count;
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />

            {/* Header */}
            <section className="pt-24 pb-4 px-4">
                <div className="container mx-auto">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Grid3x3 className="w-8 h-8 text-secondary" />
                            <div>
                                <h1 className="text-3xl font-bold">Sudoku Race</h1>
                                <p className="text-muted-foreground">Room: {roomId}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            {/* Connection Status */}
                            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${isConnected ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                                }`}>
                                <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-400" : "bg-red-400"}`} />
                                {isConnected ? "Connected" : "Disconnected"}
                            </div>

                            {/* Timer */}
                            {room?.phase === "coding" && (
                                <div className="flex items-center gap-2 px-4 py-2 bg-secondary/20 rounded-lg border border-secondary/30">
                                    <Clock className="w-5 h-5 text-secondary" />
                                    <span className="text-xl font-mono font-bold text-secondary">
                                        {formatTime(secondsRemaining)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Players Status */}
            <section className="pb-4 px-4">
                <div className="container mx-auto">
                    <div className="flex gap-4">
                        <Card className={`flex-1 p-4 ${playerNum === 1 ? "border-primary" : "border-border"}`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Users className="w-5 h-5 text-primary" />
                                    <div>
                                        <p className="font-semibold">
                                            Player 1 {playerNum === 1 && <span className="text-primary">(You)</span>}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {room?.player1 ? room.player1.name : "Waiting..."}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-primary">{countFilled(player1Board)}/81</p>
                                    <p className="text-xs text-muted-foreground">cells filled</p>
                                </div>
                            </div>
                        </Card>
                        <Card className={`flex-1 p-4 ${playerNum === 2 ? "border-secondary" : "border-border"}`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Users className="w-5 h-5 text-secondary" />
                                    <div>
                                        <p className="font-semibold">
                                            Player 2 {playerNum === 2 && <span className="text-secondary">(You)</span>}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {room?.player2 ? room.player2.name : "Waiting..."}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-secondary">{countFilled(player2Board)}/81</p>
                                    <p className="text-xs text-muted-foreground">cells filled</p>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="pb-20 px-4">
                <div className="container mx-auto">
                    {/* Coding Phase - show when waiting, coding, or room not yet loaded */}
                    {(!room || room?.phase === "waiting" || room?.phase === "coding") && (
                        <div className="grid lg:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-semibold">Your Solver Code</h2>
                                    {!codeSubmitted && room?.phase !== "playing" && room?.phase !== "complete" && room?.phase !== "validating" && (
                                        <Button variant="hero" onClick={handleSubmitCode}>
                                            <Send className="w-4 h-4" />
                                            Submit Code
                                        </Button>
                                    )}
                                    {codeSubmitted && (
                                        <div className="flex items-center gap-2 text-green-400">
                                            <CheckCircle className="w-5 h-5" />
                                            Code Submitted
                                        </div>
                                    )}
                                </div>

                                <CodeEditor
                                    value={code}
                                    onChange={(val) => setCode(val || "")}
                                    height="500px"
                                    readOnly={codeSubmitted}
                                />
                            </div>

                            <div className="space-y-4">
                                <h2 className="text-xl font-semibold">Game Rules</h2>
                                <Card className="p-4 bg-card border-border">
                                    <p className="text-sm text-muted-foreground whitespace-pre-line">
                                        {gameInfo?.rules || "Loading..."}
                                    </p>
                                </Card>
                                <Card className="p-4 bg-card border-border">
                                    <h3 className="font-semibold mb-2 text-secondary">Multiplayer Rules</h3>
                                    <ul className="text-sm text-muted-foreground space-y-1">
                                        <li>• Both players solve the same puzzle</li>
                                        <li>• Your solver returns one cell at a time</li>
                                        <li>• Watch both boards update in real-time</li>
                                        <li>• First to complete wins!</li>
                                    </ul>
                                </Card>
                            </div>
                        </div>
                    )}

                    {/* Playing Phase - Show Both Boards */}
                    {(room?.phase === "playing" || room?.phase === "complete") && (
                        <div className="space-y-6">
                            <div className="text-center">
                                <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
                                    <Trophy className="w-6 h-6 text-secondary" />
                                    {room?.phase === "playing" ? "Race in Progress!" : "Race Complete!"}
                                </h2>
                            </div>

                            {/* Dual Board Display */}
                            <div className="grid md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className={`text-lg font-semibold ${playerNum === 1 ? "text-primary" : ""}`}>
                                            Player 1 {playerNum === 1 && "(You)"}
                                        </h3>
                                        <span className="text-lg font-mono">{countFilled(player1Board)}/81</span>
                                    </div>
                                    <div className="flex justify-center transform scale-90 origin-top">
                                        <SudokuGrid
                                            board={player1Board}
                                            originalBoard={originalBoard}
                                            disabled={true}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className={`text-lg font-semibold ${playerNum === 2 ? "text-secondary" : ""}`}>
                                            Player 2 {playerNum === 2 && "(You)"}
                                        </h3>
                                        <span className="text-lg font-mono">{countFilled(player2Board)}/81</span>
                                    </div>
                                    <div className="flex justify-center transform scale-90 origin-top">
                                        <SudokuGrid
                                            board={player2Board}
                                            originalBoard={originalBoard}
                                            disabled={true}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Game Result */}
                            {gameResult && (
                                <Card className={`p-6 text-center max-w-md mx-auto ${gameResult.winner === playerNum
                                    ? "bg-green-500/10 border-green-500/30"
                                    : gameResult.winner === 0
                                        ? "bg-yellow-500/10 border-yellow-500/30"
                                        : "bg-red-500/10 border-red-500/30"
                                    }`}>
                                    <p className="text-2xl font-bold mb-2">
                                        {gameResult.winner === playerNum && "🎉 Victory!"}
                                        {gameResult.winner === 0 && "🤝 Tie!"}
                                        {gameResult.winner !== playerNum && gameResult.winner !== 0 && "😢 Defeat"}
                                    </p>
                                    <p className="text-muted-foreground">{gameResult.reason}</p>
                                    <Button
                                        variant="outline"
                                        className="mt-4"
                                        onClick={() => navigate("/games/sudoku")}
                                    >
                                        Play Again
                                    </Button>
                                </Card>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default SudokuRoomPage;
