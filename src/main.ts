import { GameController } from './controllers/GameController';
import { SlotRenderer } from './renderer/GameRenderer';
import { DEFAULT_GAME_CONFIG } from './types/config';
import { GameState } from './types/enums';
import { SpinResult } from './types/WinTypes';

class SlotGame {
    private readonly _controller: GameController;
    private readonly _renderer: SlotRenderer;
    
    constructor() {
        this._controller = new GameController(DEFAULT_GAME_CONFIG);
        this._renderer = new SlotRenderer('game-canvas', DEFAULT_GAME_CONFIG);
        
        this.setupCallbacks();
        this.setupUI();
        
        setTimeout(() => {
            const matrix = (this._controller as any)._reelManager.getCurrentMatrix();
            this._renderer.render(matrix);
        }, 100);
    }
    
    private setupCallbacks(): void {
        this._controller.onRender((matrix, progress) => {
            this._renderer.render(matrix, progress);
        });
        
        this._controller.onWin((spinResult: SpinResult) => {
            console.log('Spin Result:', spinResult);
            
            if (spinResult.wins.length > 0) {
                this._renderer.highlightWins(spinResult.wins);
            }
            
            const winElement = document.getElementById('win-value');
            if (winElement) {
                winElement.textContent = spinResult.totalWin.toString();
            }
        });
        
        this._controller.onBalanceUpdate((balance, bet, win) => {
            const balanceElement = document.getElementById('balance-value');
            const betElement = document.getElementById('bet-value');
            const winElement = document.getElementById('win-value');
            
            if (balanceElement) balanceElement.textContent = balance.toString();
            if (betElement) betElement.textContent = bet.toString();
            if (winElement) winElement.textContent = win.toString();
        });
    }
    
    private setupUI(): void {
        const spinButton = document.getElementById('spin-button');
        
        if (spinButton) {
            spinButton.addEventListener('click', () => {
                if (this._controller.state === GameState.IDLE) {
                    this._controller.spin();
                }
            });
            
            setInterval(() => {
                if (spinButton) {
                    switch(this._controller.state) {
                        case GameState.IDLE:
                            spinButton.textContent = 'SPIN';
                            break;
                        case GameState.SPINNING:
                            spinButton.textContent = 'SPINNING...';
                            break;
                        case GameState.STOPPING:
                            spinButton.textContent = 'STOPPING...';
                            break;
                        default:
                            spinButton.textContent = 'SPIN';
                    }
                }
            }, 100);
        }
        
        const betInput = document.getElementById('bet-input') as HTMLInputElement;
        const decreaseBet = document.getElementById('decrease-bet');
        const increaseBet = document.getElementById('increase-bet');
        
        if (betInput) {
            betInput.value = this._controller.currentBet.toString();
            
            betInput.addEventListener('change', () => {
                const newBet = parseInt(betInput.value) || 10;
                if (this._controller.setBet(newBet)) {
                    betInput.value = newBet.toString();
                } else {
                    betInput.value = this._controller.currentBet.toString();
                }
            });
            
            if (decreaseBet) {
                decreaseBet.addEventListener('click', () => {
                    const newBet = Math.max(10, this._controller.currentBet - 10);
                    if (this._controller.setBet(newBet)) {
                        betInput.value = newBet.toString();
                    }
                });
            }
            
            if (increaseBet) {
                increaseBet.addEventListener('click', () => {
                    const newBet = this._controller.currentBet + 10;
                    if (this._controller.setBet(newBet)) {
                        betInput.value = newBet.toString();
                    }
                });
            }
        }
    }
}

function createGameHTML() {
    if (!document.getElementById('game-container')) {
        const container = document.createElement('div');
        container.id = 'game-container';
        container.innerHTML = `
            <canvas id="game-canvas"></canvas>
            <div class="controls">
                <div class="balance">Balance: <span id="balance-value">1000</span></div>
                <div class="bet">
                    Bet: 
                    <button id="decrease-bet">-</button>
                    <input type="number" id="bet-input" value="10" min="10" step="10">
                    <button id="increase-bet">+</button>
                </div>
                <div class="win">Win: <span id="win-value">0</span></div>
                <button id="spin-button">SPIN</button>
            </div>
        `;
        document.body.appendChild(container);
        
        const style = document.createElement('style');
        style.textContent = `
            #game-container {
                display: flex;
                flex-direction: column;
                align-items: center;
                padding: 20px;
                font-family: Arial, sans-serif;
            }
            .controls {
                margin-top: 20px;
                display: flex;
                gap: 20px;
                align-items: center;
                flex-wrap: wrap;
                justify-content: center;
            }
            .controls > div {
                padding: 10px 20px;
                background: #f0f0f0;
                border-radius: 5px;
                min-width: 120px;
                text-align: center;
            }
            #spin-button {
                padding: 10px 30px;
                font-size: 18px;
                font-weight: bold;
                cursor: pointer;
                background: #4CAF50;
                color: white;
                border: none;
                border-radius: 5px;
                transition: background 0.3s;
            }
            #spin-button:hover:not(:disabled) {
                background: #45a049;
            }
            #spin-button:disabled {
                background: #cccccc;
                cursor: not-allowed;
            }
            #bet-input {
                width: 80px;
                text-align: center;
                padding: 5px;
                border: 1px solid #ddd;
                border-radius: 3px;
            }
            .bet button {
                padding: 5px 10px;
                margin: 0 5px;
                cursor: pointer;
                background: #007bff;
                color: white;
                border: none;
                border-radius: 3px;
            }
            .bet button:hover {
                background: #0056b3;
            }
            #win-value, #balance-value {
                font-weight: bold;
                color: #28a745;
            }
        `;
        document.head.appendChild(style);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    createGameHTML();
    new SlotGame();
});