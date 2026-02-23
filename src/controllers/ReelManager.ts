import { SymbolType } from '../types/enums';
import { REEL_STRIPS } from '../types/GameModels';

export class ReelManager {
    private readonly _reelStrips: readonly SymbolType[][];
    private readonly _reelCount: number;
    private readonly _rowCount: number;
    private _currentMatrix: SymbolType[][] = [];
    private _targetMatrix: SymbolType[][] = [];
    
    constructor(reelCount: number = 5, rowCount: number = 3) {
        this._reelStrips = REEL_STRIPS as unknown as SymbolType[][];
        this._reelCount = reelCount;
        this._rowCount = rowCount;
        this.initializeMatrix();
    }
    
    private initializeMatrix(): void {
        this._currentMatrix = Array(this._reelCount).fill(null)
            .map(() => Array(this._rowCount).fill(SymbolType.CHERRY));
        
        for (let reel = 0; reel < this._reelCount; reel++) {
            const strip = this._reelStrips[reel % this._reelStrips.length];
            const startPos = Math.floor(Math.random() * strip.length);
            
            for (let row = 0; row < this._rowCount; row++) {
                const symbolIndex = (startPos + row) % strip.length;
                this._currentMatrix[reel][row] = strip[symbolIndex];
            }
        }
        
        this._targetMatrix = this._currentMatrix.map(reel => [...reel]);
    }
    
    public getCurrentMatrix(): SymbolType[][] {
        return this._currentMatrix.map(reel => [...reel]);
    }
    
    public generateRandomMatrix(): SymbolType[][] {
        const matrix: SymbolType[][] = [];
        
        for (let reel = 0; reel < this._reelCount; reel++) {
            const strip = this._reelStrips[reel % this._reelStrips.length];
            const reelSymbols: SymbolType[] = [];
            
            for (let row = 0; row < this._rowCount; row++) {
                const randomIndex = Math.floor(Math.random() * strip.length);
                reelSymbols.push(strip[randomIndex]);
            }
            
            matrix.push(reelSymbols);
        }
        
        return matrix;
    }
    
    public updateMatrix(progress: number): SymbolType[][] {
        if (progress >= 1) {
            this._currentMatrix = this._targetMatrix.map(reel => [...reel]);
            return this.getCurrentMatrix();
        }
        return this.getCurrentMatrix();
    }
    
    public spin(): void {
        this._targetMatrix = this.generateRandomMatrix();
    }
}