import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TicTacToeBoard } from "@/components/games/TicTacToeBoard";
import { CodeEditor } from "@/components/games/CodeEditor";
import { Users, Clock, Send, CheckCircle, XCircle, Trophy } from "lucide-react";
import { useGameRoom, RoomState } from "@/hooks/useGameRoom";
import { getTicTacToeInfo, TicTacToeGameInfo, TicTacToeState } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const DEFAULT_CODE = `// Write your Tic-Tac-Toe AI here!
// The function receives the board and your player number.
// Return an object with row and col (0-2) for your move.

function makeMove(board, myPlayer) {
  // board: 2D array where 0=empty, 1=X, 2=O
  // myPlayer: 1 (X) or 2 (O)
  
  // Strategy: Try center, then corners, then edges
  if (board[1][1] === 0) return { row: 1, col: 1 };
  
  const corners = [[0,0], [0,2], [2,0], [2,2]];
  for (const [row, col] of corners) {
    if (board[row][col] === 0) return { row, col };
  }
  
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      if (board[row][col] === 0) return { row, col };
    }
  }
}
`;

export const TicTacToeRoomPage = () => {
    const { roomId } = useParams<{ roomId: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();

    const [gameInfo, setGameInfo] = useState<TicTacToeGameInfo | null>(null);
    const [code, setCode] = useState(DEFAULT_CODE);
    const [gameState, setGameState] = useState<TicTacToeState | null>(null);
    const [codeSubmitted, setCodeSubmitted] = useState(false);
    const [validationResult, setValidationResult] = useState<{ success: boolean; errors: string[] } | null>(null);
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
        onRoomJoined: (room, joinedPlayerNum) => {
            toast({ title: "Joined room!", description: `You are Player ${joinedPlayerNum}` });
        },
        onPlayerJoined: (_, name) => {
            toast({ title: "Opponent joined!", description: `${name} has entered the arena.` });
        },
        onCodingStarted: (timeLimit) => {
            toast({ title: "Battle begins!", description: `You have ${timeLimit} seconds to write your AI.` });
        },
        onCodeReceived: () => {
            setCodeSubmitted(true);
            toast({ title: "Code submitted!", description: "Waiting for opponent..." });
        },
        onValidationResult: (success, errors) => {
            setValidationResult({ success, errors });
            if (!success) {
                toast({
                    title: "Validation failed!",
                    description: errors[0] || "Your code has errors.",
                    variant: "destructive",
                });
            }
        },
        onGameStarted: (state) => {
            setGameState(state as TicTacToeState);
            toast({ title: "Battle started!", description: "Watch your AIs fight!" });
        },
        onMoveMade: (_, __, state) => {
            setGameState(state as TicTacToeState);
        },
        onGameComplete: (winner, reason) => {
            setGameResult({ winner, reason });
            const isWinner = winner === playerNum;
            toast({
                title: isWinner ? "🎉 You won!" : winner === 0 ? "🤝 Draw!" : "😢 You lost!",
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
            navigate("/games/tictactoe");
            return;
        }

        getTicTacToeInfo().then(setGameInfo).catch(console.error);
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

    const currentBoard = gameState?.board || [[0, 0, 0], [0, 0, 0], [0, 0, 0]];

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />

            {/* Header */}
            <section className="pt-24 pb-4 px-4">
                <div className="container mx-auto">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold">Tic-Tac-Toe Battle</h1>
                            <p className="text-muted-foreground">Room: {roomId}</p>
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
                                <div className="flex items-center gap-2 px-4 py-2 bg-primary/20 rounded-lg border border-primary/30">
                                    <Clock className="w-5 h-5 text-primary" />
                                    <span className="text-xl font-mono font-bold text-primary">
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
                            <div className="flex items-center gap-3">
                                <Users className="w-5 h-5 text-primary" />
                                <div>
                                    <p className="font-semibold">
                                        Player 1 (X) {playerNum === 1 && <span className="text-primary">(You)</span>}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {room?.player1 ? room.player1.name : "Waiting..."}
                                        {room?.player1?.ready && " ✓"}
                                    </p>
                                </div>
                            </div>
                        </Card>
                        <Card className={`flex-1 p-4 ${playerNum === 2 ? "border-secondary" : "border-border"}`}>
                            <div className="flex items-center gap-3">
                                <Users className="w-5 h-5 text-secondary" />
                                <div>
                                    <p className="font-semibold">
                                        Player 2 (O) {playerNum === 2 && <span className="text-secondary">(You)</span>}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {room?.player2 ? room.player2.name : "Waiting..."}
                                        {room?.player2?.ready && " ✓"}
                                    </p>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="pb-20 px-4">
                <div className="container mx-auto grid lg:grid-cols-2 gap-8">
                    {/* Code Editor */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold">Your AI Code</h2>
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
                            height="400px"
                            readOnly={codeSubmitted || room?.phase === "playing" || room?.phase === "complete" || room?.phase === "validating"}
                        />

                        {/* Validation Result */}
                        {validationResult && !validationResult.success && (
                            <Card className="p-4 bg-destructive/10 border-destructive/30">
                                <div className="flex items-start gap-3">
                                    <XCircle className="w-5 h-5 text-destructive mt-0.5" />
                                    <div>
                                        <p className="font-semibold text-destructive">Validation Failed</p>
                                        <ul className="text-sm text-destructive/80 mt-1">
                                            {validationResult.errors.map((err, i) => (
                                                <li key={i}>• {err}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </Card>
                        )}

                        {/* Rules */}
                        <Card className="p-4 bg-card border-border">
                            <h3 className="font-semibold mb-2 text-primary">Game Rules</h3>
                            <p className="text-sm text-muted-foreground whitespace-pre-line">
                                {gameInfo?.rules || "Loading..."}
                            </p>
                        </Card>
                    </div>

                    {/* Game Board */}
                    <div className="space-y-6">
                        <h2 className="text-xl font-semibold flex items-center gap-2">
                            <Trophy className="w-5 h-5 text-secondary" />
                            Battle Arena
                        </h2>

                        {/* Phase Indicator */}
                        <Card className="p-4 bg-card border-border text-center">
                            <p className="text-lg font-semibold capitalize">
                                {room?.phase === "waiting" && "Waiting for opponent..."}
                                {room?.phase === "coding" && "Write your AI code!"}
                                {room?.phase === "validating" && "Validating code..."}
                                {room?.phase === "playing" && `Turn ${gameState?.turnCount || 0}`}
                                {room?.phase === "complete" && "Battle Complete!"}
                            </p>
                        </Card>

                        {/* Board */}
                        <div className="flex justify-center">
                            <TicTacToeBoard
                                board={currentBoard}
                                disabled={true}
                                lastMove={
                                    gameState?.history?.length
                                        ? gameState.history[gameState.history.length - 1]?.position as { row: number; col: number }
                                        : undefined
                                }
                            />
                        </div>

                        {/* Game Result */}
                        {gameResult && (
                            <Card className={`p-6 text-center ${gameResult.winner === playerNum
                                ? "bg-green-500/10 border-green-500/30"
                                : gameResult.winner === 0
                                    ? "bg-yellow-500/10 border-yellow-500/30"
                                    : "bg-red-500/10 border-red-500/30"
                                }`}>
                                <p className="text-2xl font-bold mb-2">
                                    {gameResult.winner === playerNum && "🎉 Victory!"}
                                    {gameResult.winner === 0 && "🤝 Draw!"}
                                    {gameResult.winner !== playerNum && gameResult.winner !== 0 && "😢 Defeat"}
                                </p>
                                <p className="text-muted-foreground">{gameResult.reason}</p>
                                <Button
                                    variant="outline"
                                    className="mt-4"
                                    onClick={() => navigate("/games/tictactoe")}
                                >
                                    Play Again
                                </Button>
                            </Card>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default TicTacToeRoomPage;
