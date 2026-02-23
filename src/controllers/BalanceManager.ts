import { GameConfig, DEFAULT_GAME_CONFIG } from '../types/config';

export class BalanceManager {
    private _balance: number;
    private _currentBet: number;
    private _lastWin: number = 0;
    private readonly _config: GameConfig;
    
    constructor(initialBalance: number = 1000, config: GameConfig = DEFAULT_GAME_CONFIG) {
        this._balance = Math.max(initialBalance, config.minBalance);
        this._currentBet = config.baseBet;
        this._config = config;
    }
    
    public get balance(): number {
        return this._balance;
    }
    
    public get currentBet(): number {
        return this._currentBet;
    }
    
    public get lastWin(): number {
        return this._lastWin;
    }
    
    public canPlaceBet(bet?: number): boolean {
        const betAmount = bet ?? this._currentBet;
        return this._balance - betAmount >= this._config.minBalance;
    }
    
    public placeBet(bet?: number): boolean {
        const betAmount = bet ?? this._currentBet;
        
        if (!this.canPlaceBet(betAmount)) {
            console.warn('Insufficient balance for bet');
            return false;
        }
        
        this._balance -= betAmount;
        this._currentBet = betAmount;
        return true;
    }
    
    public addWin(amount: number): void {
        if (amount < 0) {
            console.warn('Cannot add negative win amount');
            return;
        }
        
        this._balance += amount;
        this._lastWin = amount;
    }
    
    public resetLastWin(): void {
        this._lastWin = 0;
    }
    
    public setBet(bet: number): boolean {
        if (bet <= 0) {
            console.warn('Bet must be positive');
            return false;
        }
        
        if (this.canPlaceBet(bet)) {
            this._currentBet = bet;
            return true;
        }
        
        return false;
    }
}