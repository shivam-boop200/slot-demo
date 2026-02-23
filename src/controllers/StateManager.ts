

import { GameState } from '../types/enums';

export class StateManager {
    private _currentState: GameState;
    private readonly validTransitions: Map<GameState, GameState[]>;
    
    constructor() {
        this._currentState = GameState.IDLE;
        
        this.validTransitions = new Map<GameState, GameState[]>([
            [GameState.IDLE, [GameState.SPINNING]],
            [GameState.SPINNING, [GameState.STOPPING]],
            [GameState.STOPPING, [GameState.EVALUATING]],
            [GameState.EVALUATING, [GameState.PAYOUT, GameState.IDLE]],
            [GameState.PAYOUT, [GameState.IDLE]]
        ]);
    }
    
    public get currentState(): GameState {
        return this._currentState;
    }
    
    public transitionTo(newState: GameState): boolean {
        const allowedStates = this.validTransitions.get(this._currentState);
        
        if (!allowedStates) {
            console.error(`No transitions defined from state: ${this._currentState}`);
            return false;
        }
        
        if (!allowedStates.includes(newState)) {
            console.error(
                `Invalid transition from ${this._currentState} to ${newState}. ` +
                `Allowed: ${allowedStates.join(', ')}`
            );
            return false;
        }
        
        console.log(`State transition: ${this._currentState} -> ${newState}`);
        this._currentState = newState;
        return true;
    }
    
    public isInState(state: GameState): boolean {
        return this._currentState === state;
    }
    
    public canSpin(): boolean {
        return this._currentState === GameState.IDLE;
    }
}