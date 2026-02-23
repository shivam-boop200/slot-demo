import { SymbolType } from '../types/enums';
import { WinResult, SpinResult, PAYLINES, Payline } from '../types/WinTypes';

export class WinEvaluator {
    private readonly _symbolValues: Map<SymbolType, number>;
    private _winningPaylines: Payline[] = [];
    
    constructor() {
        this._symbolValues = new Map<SymbolType, number>();
        
        this._symbolValues.set(SymbolType.CHERRY, 10);
        this._symbolValues.set(SymbolType.LEMON, 20);
        this._symbolValues.set(SymbolType.ORANGE, 30);
        this._symbolValues.set(SymbolType.PLUM, 40);
        this._symbolValues.set(SymbolType.GRAPES, 50);
        this._symbolValues.set(SymbolType.WATERMELON, 60);
        this._symbolValues.set(SymbolType.SEVEN, 100);
        this._symbolValues.set(SymbolType.BAR, 80);
        this._symbolValues.set(SymbolType.SCATTER, 200);
        this._symbolValues.set(SymbolType.WILD, 0);
    }
    
    public evaluateWins(matrix: SymbolType[][], bet: number): SpinResult {
        const wins: WinResult[] = [];
        let totalWin = 0;
        let scatterCount = 0;
        this._winningPaylines = [];
        
        scatterCount = this.countScatters(matrix);
        if (scatterCount >= 3) {
            const scatterWin = this.calculateScatterWin(scatterCount, bet);
            wins.push({
                symbolType: SymbolType.SCATTER,
                positions: this.getScatterPositions(matrix),
                count: scatterCount,
                winAmount: scatterWin,
                winType: 'SCATTER'
            });
            totalWin += scatterWin;
        }
        
        const lineWins = this.evaluatePaylines(matrix, bet);
        wins.push(...lineWins);
        totalWin += lineWins.reduce((sum, win) => sum + win.winAmount, 0);
        
        return {
            matrix,
            wins,
            totalWin,
            scatterCount
        };
    }
    
    private evaluatePaylines(matrix: SymbolType[][], bet: number): WinResult[] {
        const wins: WinResult[] = [];
        
        for (const payline of PAYLINES) {
            const lineSymbols = payline.positions.map(([reel, row]) => matrix[reel][row]);
            const firstNonWild = this.findFirstNonWildSymbol(lineSymbols);
            
            if (firstNonWild === null || firstNonWild === SymbolType.SCATTER) continue;
            
            let matchCount = 1;
            for (let i = 1; i < lineSymbols.length; i++) {
                if (lineSymbols[i] === firstNonWild || lineSymbols[i] === SymbolType.WILD) {
                    matchCount++;
                } else {
                    break;
                }
            }
            
            if (matchCount >= 3) {
                const symbolValue = this._symbolValues.get(firstNonWild) || 0;
                const winAmount = symbolValue * matchCount * bet / 10;
                
                const winResult: WinResult = {
                    symbolType: firstNonWild,
                    positions: payline.positions.slice(0, matchCount),
                    count: matchCount,
                    winAmount,
                    winType: 'NORMAL'
                };
                
                wins.push(winResult);
                
                this._winningPaylines.push({
                    name: payline.name,
                    positions: payline.positions.slice(0, matchCount)
                });
            }
        }
        
        return wins;
    }
    
    private findFirstNonWildSymbol(symbols: SymbolType[]): SymbolType | null {
        for (const sym of symbols) {
            if (sym !== SymbolType.WILD && sym !== SymbolType.SCATTER) {
                return sym;
            }
        }
        return null;
    }
    
    public getWinningPaylines(): Payline[] {
        return this._winningPaylines;
    }
    
    private countScatters(matrix: SymbolType[][]): number {
        let count = 0;
        for (let reel = 0; reel < matrix.length; reel++) {
            for (let row = 0; row < matrix[reel].length; row++) {
                if (matrix[reel][row] === SymbolType.SCATTER) {
                    count++;
                }
            }
        }
        return count;
    }
    
    private getScatterPositions(matrix: SymbolType[][]): [number, number][] {
        const positions: [number, number][] = [];
        for (let reel = 0; reel < matrix.length; reel++) {
            for (let row = 0; row < matrix[reel].length; row++) {
                if (matrix[reel][row] === SymbolType.SCATTER) {
                    positions.push([reel, row]);
                }
            }
        }
        return positions;
    }
    
    private calculateScatterWin(scatterCount: number, bet: number): number {
        const multipliers: Record<number, number> = {
            3: 2,
            4: 5,
            5: 10
        };
        
        const multiplier = multipliers[scatterCount] || 0;
        return bet * multiplier;
    }
}