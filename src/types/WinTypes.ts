import { SymbolType } from './enums';

export type WinType = 'NORMAL' | 'SCATTER' | 'BONUS';

export interface WinResult {
    readonly symbolType: SymbolType;
    readonly positions: [number, number][];
    readonly count: number;
    readonly winAmount: number;
    readonly winType: WinType;
    readonly multiplier?: number;
}

export interface SpinResult {
    readonly matrix: SymbolType[][];
    readonly wins: WinResult[];
    readonly totalWin: number;
    readonly scatterCount: number;
}

export interface Payline {
    readonly name: string;
    readonly positions: [number, number][];
}

export const PAYLINES: Payline[] = [
    { name: 'Top Line', positions: [[0,0], [1,0], [2,0], [3,0], [4,0]] },
    { name: 'Middle Line', positions: [[0,1], [1,1], [2,1], [3,1], [4,1]] },
    { name: 'Bottom Line', positions: [[0,2], [1,2], [2,2], [3,2], [4,2]] },
    { name: 'V Shape', positions: [[0,0], [1,1], [2,2], [3,1], [4,0]] },
    { name: 'Inverse V', positions: [[0,2], [1,1], [2,0], [3,1], [4,2]] }
] as const;