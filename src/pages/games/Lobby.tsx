import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Plus, Users, Clock, Gamepad2, ArrowRight, RefreshCw } from "lucide-react";
import { createRoom, listRooms, Room } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export const GameLobbyPage = () => {
    const navigate = useNavigate();
    const { toast } = useToast();

    const [rooms, setRooms] = useState<Room[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    // Create room form state
    const [gameType, setGameType] = useState<"tictactoe" | "sudoku">("tictactoe");
    const [timeLimit, setTimeLimit] = useState(120); // 2 minutes default

    const fetchRooms = async () => {
        setIsLoading(true);
        try {
            const result = await listRooms();
            setRooms(result.rooms || []);
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to fetch rooms. Is the server running?",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
        // Refresh every 5 seconds
        const interval = setInterval(fetchRooms, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleCreateRoom = async () => {
        setIsCreating(true);
        try {
            const result = await createRoom(gameType, timeLimit);
            toast({
                title: "Room created!",
                description: `Room ID: ${result.roomId}`,
            });
            // Navigate to the room
            navigate(`/games/${gameType}/room/${result.roomId}`);
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to create room",
                variant: "destructive",
            });
        } finally {
            setIsCreating(false);
        }
    };

    const handleJoinRoom = (roomId: string, roomGameType: string) => {
        navigate(`/games/${roomGameType}/room/${roomId}`);
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />

            {/* Hero */}
            <section className="pt-24 pb-8 px-4">
                <div className="container mx-auto">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
                            <Gamepad2 className="w-8 h-8 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold">Game Lobby</h1>
                            <p className="text-muted-foreground">
                                Create or join a multiplayer room
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="pb-20 px-4">
                <div className="container mx-auto grid lg:grid-cols-3 gap-8">
                    {/* Create Room */}
                    <Card className="p-6 bg-card border-border">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <Plus className="w-5 h-5 text-primary" />
                            Create Room
                        </h2>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="gameType">Game</Label>
                                <Select
                                    value={gameType}
                                    onValueChange={(val) => setGameType(val as "tictactoe" | "sudoku")}
                                >
                                    <SelectTrigger id="gameType">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="tictactoe">Tic-Tac-Toe</SelectItem>
                                        <SelectItem value="sudoku">Sudoku</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="timeLimit">Coding Time (seconds)</Label>
                                <Input
                                    id="timeLimit"
                                    type="number"
                                    min={30}
                                    max={1800}
                                    value={timeLimit}
                                    onChange={(e) => setTimeLimit(parseInt(e.target.value) || 120)}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Min: 30s, Max: 30 minutes
                                </p>
                            </div>

                            <Button
                                variant="hero"
                                className="w-full"
                                onClick={handleCreateRoom}
                                disabled={isCreating}
                            >
                                {isCreating ? (
                                    <>Creating...</>
                                ) : (
                                    <>
                                        <Plus className="w-4 h-4" />
                                        Create Room
                                    </>
                                )}
                            </Button>
                        </div>
                    </Card>

                    {/* Available Rooms */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold flex items-center gap-2">
                                <Users className="w-5 h-5 text-secondary" />
                                Available Rooms
                            </h2>
                            <Button variant="ghost" size="sm" onClick={fetchRooms} disabled={isLoading}>
                                <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                                Refresh
                            </Button>
                        </div>

                        {rooms.length === 0 ? (
                            <Card className="p-8 bg-card border-border text-center">
                                <p className="text-muted-foreground">
                                    No rooms available. Create one to get started!
                                </p>
                            </Card>
                        ) : (
                            <div className="grid gap-4">
                                {rooms.map((room) => (
                                    <Card
                                        key={room.id}
                                        className="p-4 bg-card border-border hover:border-primary/50 transition-colors"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className={`p-2 rounded-lg ${room.gameType === "tictactoe"
                                                        ? "bg-primary/10 text-primary"
                                                        : "bg-secondary/10 text-secondary"
                                                    }`}>
                                                    <Gamepad2 className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold capitalize">
                                                        {room.gameType === "tictactoe" ? "Tic-Tac-Toe" : "Sudoku"}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Room: {room.id}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    <Users className="w-4 h-4" />
                                                    {room.playerCount}/2
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    <Clock className="w-4 h-4" />
                                                    {Math.floor(room.timeLimit / 60)}:{(room.timeLimit % 60).toString().padStart(2, "0")}
                                                </div>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleJoinRoom(room.id, room.gameType)}
                                                >
                                                    Join
                                                    <ArrowRight className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default GameLobbyPage;
