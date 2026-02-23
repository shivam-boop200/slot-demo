import { GameConfig, DEFAULT_GAME_CONFIG } from '../types/config';
import { SymbolType, GameState } from '../types/enums';
import { StateManager } from './StateManager';
import { BalanceManager } from './BalanceManager';
import { ReelManager } from './ReelManager';
import { WinEvaluator } from './WinEvaluator';
import { SpinResult } from '../types/WinTypes';

export type RenderCallback = (matrix: SymbolType[][], spinProgress: number) => void;
export type WinCallback = (spinResult: SpinResult) => void;
export type BalanceCallback = (balance: number, bet: number, win: number) => void;

export class GameController {
    private readonly _stateManager: StateManager;
    private readonly _balanceManager: BalanceManager;
    private readonly _reelManager: ReelManager;
    private readonly _winEvaluator: WinEvaluator;
    private readonly _config: GameConfig;
    
    private _renderCallback: RenderCallback | null = null;
    private _winCallback: WinCallback | null = null;
    private _balanceCallback: BalanceCallback | null = null;
    private _spinStartTime: number = 0;
    private _spinResult: SpinResult | null = null;
    private _animationFrame: number | null = null;
    
    constructor(config: GameConfig = DEFAULT_GAME_CONFIG) {
        this._config = config;
        this._stateManager = new StateManager();
        this._balanceManager = new BalanceManager(1000, config);
        this._reelManager = new ReelManager(config.reels, config.rows);
        this._winEvaluator = new WinEvaluator();
    }
    
    public get state(): GameState {
        return this._stateManager.currentState;
    }
    
    public get balance(): number {
        return this._balanceManager.balance;
    }
    
    public get currentBet(): number {
        return this._balanceManager.currentBet;
    }
    
    public get lastWin(): number {
        return this._balanceManager.lastWin;
    }
    
    public onRender(callback: RenderCallback): void {
        this._renderCallback = callback;
    }
    
    public onWin(callback: WinCallback): void {
        this._winCallback = callback;
    }
    
    public onBalanceUpdate(callback: BalanceCallback): void {
        this._balanceCallback = callback;
        this.triggerBalanceUpdate();
    }
    
    public spin(): void {
        if (!this._stateManager.canSpin()) {
            console.warn('Cannot spin while in state:', this.state);
            return;
        }
        
        if (!this._balanceManager.placeBet()) {
            console.warn('Insufficient balance');
            return;
        }
        
        if (!this._stateManager.transitionTo(GameState.SPINNING)) {
            return;
        }
        
        this._reelManager.spin();
        this._spinStartTime = Date.now();
        this._spinResult = null;
        
        this.startAnimationLoop();
        this.triggerBalanceUpdate();
    }
    
    private startAnimationLoop(): void {
        const animate = () => {
            const elapsed = Date.now() - this._spinStartTime;
            const progress = Math.min(elapsed / this._config.spinDuration, 1);
            
            const currentMatrix = this._reelManager.updateMatrix(progress);
            
            if (this._renderCallback) {
                this._renderCallback(currentMatrix, progress);
            }
            
            if (progress < 1) {
                this._animationFrame = requestAnimationFrame(animate);
            } else {
                this.completeSpin();
            }
        };
        
        this._animationFrame = requestAnimationFrame(animate);
    }
    
    private completeSpin(): void {
        if (this._animationFrame) {
            cancelAnimationFrame(this._animationFrame);
            this._animationFrame = null;
        }
        
        if (!this._stateManager.transitionTo(GameState.STOPPING)) {
            return;
        }
        
        const finalMatrix = this._reelManager.getCurrentMatrix();
        const spinResult = this._winEvaluator.evaluateWins(finalMatrix, this._balanceManager.currentBet);
        this._spinResult = spinResult;
        
        this._balanceManager.addWin(spinResult.totalWin);
        
        if (this._winCallback) {
            this._winCallback(spinResult);
        }
        
        if (this._stateManager.transitionTo(GameState.EVALUATING)) {
            setTimeout(() => {
                if (this._stateManager.transitionTo(GameState.PAYOUT)) {
                    setTimeout(() => {
                        this._stateManager.transitionTo(GameState.IDLE);
                        this.triggerBalanceUpdate();
                    }, 500);
                }
            }, 500);
        }
        
        this.triggerBalanceUpdate();
    }
    
    private triggerBalanceUpdate(): void {
        if (this._balanceCallback) {
            this._balanceCallback(
                this._balanceManager.balance,
                this._balanceManager.currentBet,
                this._balanceManager.lastWin
            );
        }
    }
    
    public setBet(bet: number): boolean {
        const success = this._balanceManager.setBet(bet);
        if (success) {
            this.triggerBalanceUpdate();
        }
        return success;
    }
}