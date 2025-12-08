import { useEffect, useRef, useState, useCallback } from "react";

// Message types matching backend
export type MessageType =
    | "join_room"
    | "leave_room"
    | "submit_code"
    | "player_ready"
    | "room_joined"
    | "player_joined"
    | "player_left"
    | "coding_started"
    | "code_received"
    | "validation_result"
    | "game_started"
    | "move_made"
    | "board_update"
    | "game_complete"
    | "timer_update"
    | "error"
    | "room_update";

export interface WSMessage {
    type: MessageType;
    payload?: unknown;
    error?: string;
}

export interface RoomState {
    id: string;
    gameType: "tictactoe" | "sudoku";
    phase: "waiting" | "coding" | "validating" | "playing" | "complete";
    timeLimit: number;
    phaseEndsAt?: string;
    player1?: { id: string; name: string; ready: boolean };
    player2?: { id: string; name: string; ready: boolean };
    gameState?: unknown;
    winner?: number;
    winReason?: string;
}

interface UseGameRoomOptions {
    onRoomJoined?: (room: RoomState, playerNum: number, playerId: string) => void;
    onPlayerJoined?: (playerId: string, name: string) => void;
    onPlayerLeft?: (playerId: string) => void;
    onCodingStarted?: (timeLimit: number, endsAt: string) => void;
    onCodeReceived?: () => void;
    onValidationResult?: (success: boolean, errors: string[]) => void;
    onGameStarted?: (gameState: unknown) => void;
    onMoveMade?: (player: number, move: unknown, gameState: unknown, turnNum: number) => void;
    onBoardUpdate?: (player1Board: unknown, player2Board: unknown) => void;
    onGameComplete?: (winner: number, reason: string, finalState?: unknown) => void;
    onTimerUpdate?: (secondsRemaining: number) => void;
    onError?: (message: string) => void;
    onRoomUpdate?: (room: RoomState) => void;
}

export function useGameRoom(options: UseGameRoomOptions = {}) {
    const wsRef = useRef<WebSocket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [room, setRoom] = useState<RoomState | null>(null);
    const [playerId, setPlayerId] = useState<string | null>(null);
    const [playerNum, setPlayerNum] = useState<number | null>(null);
    const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            return;
        }

        const ws = new WebSocket(`ws://localhost:8080/ws`);

        ws.onopen = () => {
            setIsConnected(true);
            console.log("WebSocket connected");
        };

        ws.onclose = () => {
            setIsConnected(false);
            setRoom(null);
            console.log("WebSocket disconnected");
        };

        ws.onerror = (error) => {
            console.error("WebSocket error:", error);
            options.onError?.("Connection error");
        };

        ws.onmessage = (event) => {
            try {
                const msg: WSMessage = JSON.parse(event.data);
                handleMessage(msg);
            } catch (err) {
                console.error("Failed to parse message:", err);
            }
        };

        wsRef.current = ws;
    }, []);

    const handleMessage = useCallback((msg: WSMessage) => {
        console.log("WS Message:", msg.type, msg.payload);

        switch (msg.type) {
            case "room_joined": {
                const payload = msg.payload as {
                    room: RoomState;
                    playerNum: number;
                    playerId: string;
                };
                setRoom(payload.room);
                setPlayerNum(payload.playerNum);
                setPlayerId(payload.playerId);
                options.onRoomJoined?.(payload.room, payload.playerNum, payload.playerId);
                break;
            }
            case "player_joined": {
                const payload = msg.payload as { playerId: string; name: string };
                // Update room state with the new player
                setRoom((prevRoom) => {
                    if (!prevRoom) return prevRoom;
                    // If player1 exists, this must be player2
                    if (prevRoom.player1 && !prevRoom.player2) {
                        return {
                            ...prevRoom,
                            player2: { id: payload.playerId, name: payload.name, ready: false },
                        };
                    }
                    // If player2 exists, this must be player1
                    if (prevRoom.player2 && !prevRoom.player1) {
                        return {
                            ...prevRoom,
                            player1: { id: payload.playerId, name: payload.name, ready: false },
                        };
                    }
                    return prevRoom;
                });
                options.onPlayerJoined?.(payload.playerId, payload.name);
                break;
            }
            case "player_left": {
                const payload = msg.payload as { playerId: string };
                options.onPlayerLeft?.(payload.playerId);
                break;
            }
            case "coding_started": {
                const payload = msg.payload as { timeLimit: number; endsAt: string };
                setSecondsRemaining(payload.timeLimit);
                // Update room phase to coding
                setRoom((prevRoom) => {
                    if (!prevRoom) return prevRoom;
                    return { ...prevRoom, phase: "coding" as const, phaseEndsAt: payload.endsAt };
                });
                options.onCodingStarted?.(payload.timeLimit, payload.endsAt);
                break;
            }
            case "code_received": {
                options.onCodeReceived?.();
                break;
            }
            case "validation_result": {
                const payload = msg.payload as { success: boolean; errors?: string[] };
                options.onValidationResult?.(payload.success, payload.errors || []);
                break;
            }
            case "game_started": {
                const payload = msg.payload as { gameState: unknown };
                options.onGameStarted?.(payload.gameState);
                break;
            }
            case "move_made": {
                const payload = msg.payload as {
                    player: number;
                    move: unknown;
                    gameState: unknown;
                    turnNum: number;
                };
                options.onMoveMade?.(payload.player, payload.move, payload.gameState, payload.turnNum);
                break;
            }
            case "board_update": {
                const payload = msg.payload as {
                    player1Board: unknown;
                    player2Board: unknown;
                };
                options.onBoardUpdate?.(payload.player1Board, payload.player2Board);
                break;
            }
            case "game_complete": {
                const payload = msg.payload as {
                    winner: number;
                    reason: string;
                    finalState?: unknown;
                };
                options.onGameComplete?.(payload.winner, payload.reason, payload.finalState);
                break;
            }
            case "timer_update": {
                const payload = msg.payload as { secondsRemaining: number };
                setSecondsRemaining(payload.secondsRemaining);
                options.onTimerUpdate?.(payload.secondsRemaining);
                break;
            }
            case "room_update": {
                const payload = msg.payload as RoomState;
                setRoom(payload);
                options.onRoomUpdate?.(payload);
                break;
            }
            case "error": {
                options.onError?.(msg.error || "Unknown error");
                break;
            }
        }
    }, [options]);

    const disconnect = useCallback(() => {
        wsRef.current?.close();
        wsRef.current = null;
    }, []);

    const send = useCallback((type: MessageType, payload?: unknown) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type, payload }));
        }
    }, []);

    const joinRoom = useCallback((roomId: string, name: string) => {
        send("join_room", { roomId, name });
    }, [send]);

    const leaveRoom = useCallback(() => {
        send("leave_room");
        setRoom(null);
        setPlayerNum(null);
    }, [send]);

    const submitCode = useCallback((code: string) => {
        send("submit_code", { code });
    }, [send]);

    const setReady = useCallback(() => {
        send("player_ready");
    }, [send]);

    useEffect(() => {
        return () => {
            disconnect();
        };
    }, [disconnect]);

    return {
        isConnected,
        connect,
        disconnect,
        joinRoom,
        leaveRoom,
        submitCode,
        setReady,
        room,
        playerId,
        playerNum,
        secondsRemaining,
    };
}
