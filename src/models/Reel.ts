import { Symbol } from './Symbol';

export interface ReelStrip {
    readonly symbols: Symbol[];
    readonly id: number;
    readonly name?: string;
}

export class Reel {
    private readonly _strip: ReelStrip;
    private _currentOffset: number = 0;
    private _targetOffset: number = 0;
    private _isSpinning: boolean = false;
    private _animationFrame: number | null = null;
    private _spinSpeed: number = 0.5; 
    private _onUpdate: (() => void) | null = null;
    private _lastTimestamp: number = 0;
    private _spinCycles: number = 0;
    private readonly _maxSpinCycles: number = 50; 

    constructor(strip: ReelStrip) {
        this._strip = strip;
    }

    get strip(): ReelStrip {
        return this._strip;
    }

    get currentOffset(): number {
        return this._currentOffset;
    }
    
    get isSpinning(): boolean {
        return this._isSpinning;
    }

    setOnUpdate(callback: (() => void) | null): void {
        this._onUpdate = callback;
    }

    spin(): void {
        if (this._isSpinning) return;
        
        this._isSpinning = true;
        this._spinCycles = 0;
        this._lastTimestamp = 0;
        
        this._targetOffset = Math.floor(Math.random() * this._strip.symbols.length);
        
        this.animate();
    }

    private animate = (timestamp: number = 0): void => {
        if (!this._isSpinning) return;

        if (this._lastTimestamp === 0) {
            this._lastTimestamp = timestamp;
            this._animationFrame = requestAnimationFrame(this.animate);
            return;
        }

        const deltaTime = timestamp - this._lastTimestamp;
        this._lastTimestamp = timestamp;

        this._currentOffset += this._spinSpeed * (deltaTime / 16); 
        
        if (this._currentOffset >= this._strip.symbols.length) {
            this._spinCycles++;
            this._currentOffset = this._currentOffset % this._strip.symbols.length;
        }

        if (this._spinCycles >= this._maxSpinCycles) {
            this._spinSpeed *= 0.98; 
            
            const distanceToTarget = Math.abs(this._currentOffset - this._targetOffset);
            if (this._spinSpeed < 0.1 && distanceToTarget < 0.5) {
                this.stop();
                return;
            }
        }

        if (this._onUpdate) {
            this._onUpdate();
        }

        this._animationFrame = requestAnimationFrame(this.animate);
    };

    stop(): void {
        this._isSpinning = false;
        this._currentOffset = this._targetOffset;
        this._spinSpeed = 0.5; // Reset speed
        
        if (this._animationFrame !== null) {
            cancelAnimationFrame(this._animationFrame);
            this._animationFrame = null;
        }

        if (this._onUpdate) {
            this._onUpdate();
        }
    }

    getVisibleSymbols(count: number): Symbol[] {
        const symbols: Symbol[] = [];
        const symbolCount = this._strip.symbols.length;
        
        const intPos = Math.floor(this._currentOffset) % symbolCount;
        const fractionalOffset = this._currentOffset - Math.floor(this._currentOffset);
        
        for (let i = 0; i < count + 1; i++) { 
            const index = (intPos + i) % symbolCount;
            symbols.push(this._strip.symbols[index]);
        }
        
        return symbols;
    }

    getSymbolAtPosition(position: number): Symbol | null {
        if (position >= 0 && position < this._strip.symbols.length) {
            return this._strip.symbols[position];
        }
        return null;
    }

    getStripLength(): number {
        return this._strip.symbols.length;
    }
    
    destroy(): void {
        if (this._animationFrame !== null) {
            cancelAnimationFrame(this._animationFrame);
            this._animationFrame = null;
        }
    }
}