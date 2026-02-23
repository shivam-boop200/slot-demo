export interface GameConfig {
    readonly reels: number;
    readonly rows: number;
    readonly symbolSize: number;
    readonly reelSpacing: number;
    readonly spinDuration: number;
    readonly baseBet: number;
    readonly minBalance: number;
}

export const DEFAULT_GAME_CONFIG: GameConfig = {
    reels: 5,
    rows: 3,
    symbolSize: 100,
    reelSpacing: 10,
    spinDuration: 2000,
    baseBet: 10,
    minBalance: 0
} as const;