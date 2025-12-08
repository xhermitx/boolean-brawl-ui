const API_BASE = "http://localhost:8080/api";

// Tic-Tac-Toe Types
export interface TicTacToeState {
    board: number[][];
    currentTurn: number;
    status: string;
    winner: number;
    history: GameMove[];
    turnCount: number;
}

export interface GameMove {
    player: number;
    position: { row: number; col: number };
    turn: number;
}

export interface TicTacToeGameInfo {
    name: string;
    description: string;
    rules: string;
    boardSize: number;
    example: string;
}

export interface TicTacToeSimulation {
    result: {
        winner: number;
        status: string;
        turns: number;
        history: GameMove[];
    };
    states: TicTacToeState[];
    error?: string;
}

// Sudoku Types
export interface SudokuPuzzle {
    puzzleId: string;
    board: number[][];
    difficulty: string;
    clues: number;
}

export interface SudokuValidation {
    valid: boolean;
    message: string;
    errors?: { row: number; col: number }[];
}

export interface SudokuGameInfo {
    name: string;
    description: string;
    rules: string;
    boardSize: number;
    example: string;
}

// Room Types
export interface Room {
    id: string;
    gameType: "tictactoe" | "sudoku";
    phase: string;
    timeLimit: number;
    playerCount: number;
}

export interface CreateRoomResponse {
    roomId: string;
    gameType: string;
    timeLimit: number;
    joinUrl: string;
}

export interface RoomDetail {
    room: {
        id: string;
        gameType: string;
        phase: string;
        timeLimit: number;
        createdAt: string;
        player1?: { id: string; name: string; ready: boolean };
        player2?: { id: string; name: string; ready: boolean };
    };
}

// API Functions

// Tic-Tac-Toe
export async function getTicTacToeInfo(): Promise<TicTacToeGameInfo> {
    const res = await fetch(`${API_BASE}/games/tictactoe/`);
    if (!res.ok) throw new Error("Failed to fetch game info");
    return res.json();
}

export async function createTicTacToeGame(): Promise<{ gameId: string; state: TicTacToeState }> {
    const res = await fetch(`${API_BASE}/games/tictactoe/new`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error("Failed to create game");
    return res.json();
}

export async function makeTicTacToeMove(
    gameState: TicTacToeState,
    position: { row: number; col: number },
    player: number
): Promise<{ state: TicTacToeState; valid: boolean; message?: string }> {
    const res = await fetch(`${API_BASE}/games/tictactoe/move`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameState, position, player }),
    });
    if (!res.ok) throw new Error("Failed to make move");
    return res.json();
}

export async function simulateTicTacToeMatch(
    player1Code: string,
    player2Code: string
): Promise<TicTacToeSimulation> {
    const res = await fetch(`${API_BASE}/games/tictactoe/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ player1Code, player2Code }),
    });
    if (!res.ok) throw new Error("Failed to simulate match");
    return res.json();
}

// Sudoku
export async function getSudokuInfo(): Promise<SudokuGameInfo> {
    const res = await fetch(`${API_BASE}/games/sudoku/`);
    if (!res.ok) throw new Error("Failed to fetch game info");
    return res.json();
}

export async function getSudokuPuzzle(difficulty: "easy" | "medium" | "hard" = "easy"): Promise<SudokuPuzzle> {
    const res = await fetch(`${API_BASE}/games/sudoku/puzzle?difficulty=${difficulty}`);
    if (!res.ok) throw new Error("Failed to fetch puzzle");
    return res.json();
}

export async function validateSudokuSolution(
    puzzleId: string,
    solution: number[][],
    original: number[][]
): Promise<SudokuValidation> {
    const res = await fetch(`${API_BASE}/games/sudoku/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ puzzleId, solution, original }),
    });
    if (!res.ok) throw new Error("Failed to validate solution");
    return res.json();
}

// Room Management
export async function createRoom(
    gameType: "tictactoe" | "sudoku",
    timeLimit: number
): Promise<CreateRoomResponse> {
    const res = await fetch(`${API_BASE}/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameType, timeLimit }),
    });
    if (!res.ok) throw new Error("Failed to create room");
    return res.json();
}

export async function listRooms(): Promise<{ rooms: Room[] }> {
    const res = await fetch(`${API_BASE}/rooms`);
    if (!res.ok) throw new Error("Failed to list rooms");
    return res.json();
}

export async function getRoom(roomId: string): Promise<RoomDetail> {
    const res = await fetch(`${API_BASE}/rooms/${roomId}`);
    if (!res.ok) throw new Error("Failed to get room");
    return res.json();
}
