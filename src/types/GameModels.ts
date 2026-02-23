import { SymbolType } from './enums';

export interface SymbolData {
    readonly type: SymbolType;
    readonly name: string;
    readonly value: number;
    readonly color: number;
    readonly isScatter: boolean;
}

export type ReelStrip = readonly SymbolType[];

export const REEL_STRIPS: ReelStrip[] = [
    [
        SymbolType.CHERRY, SymbolType.LEMON, SymbolType.ORANGE, SymbolType.PLUM,
        SymbolType.GRAPES, SymbolType.WATERMELON, SymbolType.SEVEN, SymbolType.BAR,
        SymbolType.CHERRY, SymbolType.LEMON, SymbolType.ORANGE, SymbolType.SCATTER
    ],
    [
        SymbolType.LEMON, SymbolType.ORANGE, SymbolType.PLUM, SymbolType.GRAPES,
        SymbolType.WATERMELON, SymbolType.SEVEN, SymbolType.BAR, SymbolType.CHERRY,
        SymbolType.LEMON, SymbolType.ORANGE, SymbolType.PLUM, SymbolType.SCATTER
    ],
    [
        SymbolType.ORANGE, SymbolType.PLUM, SymbolType.GRAPES, SymbolType.WATERMELON,
        SymbolType.SEVEN, SymbolType.BAR, SymbolType.CHERRY, SymbolType.LEMON,
        SymbolType.ORANGE, SymbolType.PLUM, SymbolType.GRAPES, SymbolType.SCATTER
    ],
    [
        SymbolType.PLUM, SymbolType.GRAPES, SymbolType.WATERMELON, SymbolType.SEVEN,
        SymbolType.BAR, SymbolType.CHERRY, SymbolType.LEMON, SymbolType.ORANGE,
        SymbolType.PLUM, SymbolType.GRAPES, SymbolType.WATERMELON, SymbolType.SCATTER
    ],
    [
        SymbolType.GRAPES, SymbolType.WATERMELON, SymbolType.SEVEN, SymbolType.BAR,
        SymbolType.CHERRY, SymbolType.LEMON, SymbolType.ORANGE, SymbolType.PLUM,
        SymbolType.GRAPES, SymbolType.WATERMELON, SymbolType.SEVEN, SymbolType.SCATTER
    ]
] as const;