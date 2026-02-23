import * as PIXI from 'pixi.js';
import { SymbolType } from '../types/enums';
import { GameConfig, DEFAULT_GAME_CONFIG } from '../types/config';

export class SlotRenderer {
    private readonly _app!: PIXI.Application;
    private readonly _config: GameConfig;
    private readonly _symbolContainers: PIXI.Container[][] = [];
    private readonly _symbolSize: number;
    private readonly _reelSpacing: number;
    private _spinTextures: Map<SymbolType, PIXI.RenderTexture> = new Map();
    private _isSpinning: boolean = false;
    private _spinOffsets: number[] = [];
    private _lastTime: number = 0;
    
    constructor(canvasId: string, config: GameConfig = DEFAULT_GAME_CONFIG) {
        this._config = config;
        this._symbolSize = config.symbolSize || 100;
        this._reelSpacing = config.reelSpacing || 10;
        
        const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
        if (!canvas) {
            console.error(`Canvas element with id "${canvasId}" not found`);
            return;
        }
        
        this._app = new PIXI.Application({
            view: canvas,
            width: config.reels * (this._symbolSize + this._reelSpacing) + this._reelSpacing,
            height: config.rows * (this._symbolSize + this._reelSpacing) + this._reelSpacing,
            backgroundColor: 0x2c3e50,
            antialias: true
        });
        
        for (let i = 0; i < config.reels; i++) {
            this._spinOffsets[i] = 0;
        }
        
        this.createSymbolContainers();
        this.preCreateTextures();
        
        this._app.ticker.add(this.updateSpin.bind(this));
    }
    
    private preCreateTextures(): void {
        const symbolTypes = Object.values(SymbolType).filter(v => typeof v === 'number') as SymbolType[];
        
        symbolTypes.forEach(type => {
            const container = this.createSymbolGraphics(type);
            const texture = this._app.renderer.generateTexture(container);
            this._spinTextures.set(type, texture);
        });
    }
    
    private createSymbolContainers(): void {
        for (let reel = 0; reel < this._config.reels; reel++) {
            this._symbolContainers[reel] = [];
            
            for (let row = 0; row < this._config.rows; row++) {
                const container = new PIXI.Container();
                
                container.x = reel * (this._symbolSize + this._reelSpacing) + this._reelSpacing;
                container.y = row * (this._symbolSize + this._reelSpacing) + this._reelSpacing;
                
                const bg = new PIXI.Graphics();
                bg.beginFill(0x34495e);
                bg.drawRoundedRect(0, 0, this._symbolSize, this._symbolSize, 10);
                bg.endFill();
                
                const shadow = new PIXI.Graphics();
                shadow.lineStyle(2, 0x000000, 0.3);
                shadow.drawRoundedRect(2, 2, this._symbolSize - 4, this._symbolSize - 4, 8);
                container.addChild(bg);
                container.addChild(shadow);
                
                const mask = new PIXI.Graphics();
                mask.beginFill(0xffffff);
                mask.drawRect(0, 0, this._symbolSize, this._symbolSize);
                mask.endFill();
                container.addChild(mask);
                container.mask = mask;
                
                this._app.stage.addChild(container);
                this._symbolContainers[reel][row] = container;
            }
        }
    }
    
    private createSymbolGraphics(type: SymbolType): PIXI.Container {
        const container = new PIXI.Container();
        
        const colors: Record<SymbolType, number> = {
            [SymbolType.CHERRY]: 0xff0000,
            [SymbolType.LEMON]: 0xffff00,
            [SymbolType.ORANGE]: 0xffa500,
            [SymbolType.PLUM]: 0x800080,
            [SymbolType.GRAPES]: 0x6f00ff,
            [SymbolType.WATERMELON]: 0x00ff00,
            [SymbolType.SEVEN]: 0xffd700,
            [SymbolType.BAR]: 0x000000,
            [SymbolType.SCATTER]: 0x00ffff,
            [SymbolType.WILD]: 0xffffff
        };
        
        const symbolText: Record<SymbolType, string> = {
            [SymbolType.CHERRY]: '🍒',
            [SymbolType.LEMON]: '🍋',
            [SymbolType.ORANGE]: '🍊',
            [SymbolType.PLUM]: '🍑',
            [SymbolType.GRAPES]: '🍇',
            [SymbolType.WATERMELON]: '🍉',
            [SymbolType.SEVEN]: '7',
            [SymbolType.BAR]: 'BAR',
            [SymbolType.SCATTER]: '⭐',
            [SymbolType.WILD]: 'WILD'
        };
        
        const bg = new PIXI.Graphics();
        bg.beginFill(colors[type] || 0xcccccc);
        bg.drawRoundedRect(0, 0, this._symbolSize, this._symbolSize, 10);
        bg.endFill();
        container.addChild(bg);
        
        const highlight = new PIXI.Graphics();
        highlight.lineStyle(3, 0xffffff, 0.8);
        highlight.drawRoundedRect(2, 2, this._symbolSize - 4, this._symbolSize - 4, 8);
        container.addChild(highlight);
        
        const text = new PIXI.Text(symbolText[type], {
            fontSize: Math.floor(this._symbolSize * 0.5),
            fill: 0xffffff,
            fontWeight: 'bold',
            dropShadow: true,
            dropShadowColor: '#000000',
            dropShadowBlur: 4,
            dropShadowDistance: 2
        });
        
        text.x = (this._symbolSize - text.width) / 2;
        text.y = (this._symbolSize - text.height) / 2;
        container.addChild(text);
        
        if (type !== SymbolType.SEVEN && type !== SymbolType.BAR && 
            type !== SymbolType.WILD && type !== SymbolType.SCATTER) {
            const label = new PIXI.Text(type.toString().charAt(0) + type.toString().slice(1).toLowerCase(), {
                fontSize: Math.floor(this._symbolSize * 0.15),
                fill: 0xffffff,
                align: 'center',
                dropShadow: true,
                dropShadowColor: '#000000',
                dropShadowBlur: 2,
                dropShadowDistance: 1
            });
            label.x = (this._symbolSize - label.width) / 2;
            label.y = this._symbolSize - label.height - 5;
            container.addChild(label);
        }
        
        return container;
    }
    
    private createSpinningSymbol(type: SymbolType, yOffset: number): PIXI.Sprite {
        const texture = this._spinTextures.get(type);
        if (!texture) {
            const container = this.createSymbolGraphics(type);
            const newTexture = this._app.renderer.generateTexture(container);
            this._spinTextures.set(type, newTexture);
            const sprite = new PIXI.Sprite(newTexture);
            sprite.y = yOffset;
            return sprite;
        }
        
        const sprite = new PIXI.Sprite(texture);
        sprite.y = yOffset;
        return sprite;
    }
    
    private updateSpin(): void {
        if (!this._isSpinning) return;
        
        const currentTime = Date.now();
        const deltaTime = Math.min(16, currentTime - (this._lastTime || currentTime));
        this._lastTime = currentTime;
        
        const spinSpeed = 0.8 * deltaTime;
        
        for (let reel = 0; reel < this._config.reels; reel++) {
            const reelDelay = reel * 50;
            
            this._spinOffsets[reel] = (this._spinOffsets[reel] + spinSpeed) % this._symbolSize;
        }
    }
    
    public render(matrix: SymbolType[][], spinProgress: number = 0): void {
        if (!matrix || matrix.length !== this._config.reels) {
            console.error('Invalid matrix dimensions');
            return;
        }
        
        this._isSpinning = spinProgress > 0 && spinProgress < 1;
        
        if (this._isSpinning && this._lastTime === 0) {
            this._lastTime = Date.now();
        } else if (!this._isSpinning) {
            this._lastTime = 0;
            for (let reel = 0; reel < this._config.reels; reel++) {
                this._spinOffsets[reel] = 0;
            }
        }
        
        for (let reel = 0; reel < this._config.reels; reel++) {
            for (let row = 0; row < this._config.rows; row++) {
                const container = this._symbolContainers[reel][row];
                while (container.children.length > 2) {
                    container.removeChildAt(2);
                }
            }
        }
        
        for (let reel = 0; reel < matrix.length; reel++) {
            const reelData = matrix[reel];
            if (!reelData || reelData.length !== this._config.rows) continue;
            
            for (let row = 0; row < reelData.length; row++) {
                const symbolType = reelData[row];
                const container = this._symbolContainers[reel][row];
                
                if (container && symbolType !== undefined) {
                    if (this._isSpinning) {
                        const offset = this._spinOffsets[reel];
                        
                        const currentSymbol = this.createSpinningSymbol(symbolType, -offset);
                        container.addChild(currentSymbol);
                        
                        const nextRowSymbol = reelData[(row + 1) % reelData.length];
                        const nextSymbol = this.createSpinningSymbol(nextRowSymbol, this._symbolSize - offset);
                        container.addChild(nextSymbol);
                        
                        const blurFilter = new PIXI.filters.BlurFilter();
                        blurFilter.blur = 3;
                        blurFilter.quality = 2;
                        currentSymbol.filters = [blurFilter];
                        nextSymbol.filters = [blurFilter];
                        
                        currentSymbol.scale.y = 1.1;
                        nextSymbol.scale.y = 1.1;
                    } else {
                        const symbol = this.createSymbolGraphics(symbolType);
                        container.addChild(symbol);
                    }
                }
            }
        }
    }
    
    public highlightWins(wins: any[]): void {
        if (!wins || wins.length === 0) return;
        
        this.clearHighlights();
        
        wins.forEach((win, _winIndex) => {
            if (!win.positions) return;
            
            win.positions.forEach((pos: [number, number]) => {
                const [reel, row] = pos;
                
                if (reel >= 0 && reel < this._config.reels && 
                    row >= 0 && row < this._config.rows) {
                    
                    const container = this._symbolContainers[reel][row];
                    if (container) {
                        const glow = new PIXI.Graphics();
                        glow.name = 'winGlow';
                        (glow as any).isGlow = true;
                        
                        glow.lineStyle(4, 0xffd700, 0.8);
                        glow.beginFill(0xffd700, 0.2);
                        glow.drawRoundedRect(-3, -3, this._symbolSize + 6, this._symbolSize + 6, 12);
                        glow.endFill();
                        
                        container.addChildAt(glow, 2);
                        
                        let elapsed = 0;
                        const animate = () => {
                            elapsed += 0.05;
                            if (glow.parent) {
                                glow.alpha = 0.5 + Math.sin(elapsed * 3) * 0.3;
                                requestAnimationFrame(animate);
                            }
                        };
                        animate();
                    }
                }
            });
            
            if (win.winAmount > 0 && win.positions.length > 0) {
                const firstPos = win.positions[0];
                const [reel, row] = firstPos;
                
                const container = this._symbolContainers[reel][row];
                if (container) {
                    const winText = new PIXI.Text(`+${win.winAmount}`, {
                        fontSize: 28,
                        fill: 0xffd700,
                        fontWeight: 'bold',
                        stroke: 0x000000,
                        strokeThickness: 4,
                        dropShadow: true,
                        dropShadowColor: '#000000',
                        dropShadowBlur: 4,
                        dropShadowDistance: 2
                    });
                    
                    winText.x = this._symbolSize + 10;
                    winText.y = -5;
                    winText.name = 'winText';
                    
                    container.addChild(winText);
                    
                    let scale = 0;
                    const animateText = () => {
                        scale += 0.05;
                        if (scale < 1) {
                            winText.scale.set(scale);
                            requestAnimationFrame(animateText);
                        }
                    };
                    animateText();
                    
                    setTimeout(() => {
                        if (winText.parent) {
                            winText.parent.removeChild(winText);
                        }
                    }, 2000);
                }
            }
        });
    }
    
    public clearHighlights(): void {
        for (let reel = 0; reel < this._config.reels; reel++) {
            for (let row = 0; row < this._config.rows; row++) {
                const container = this._symbolContainers[reel][row];
                for (let i = container.children.length - 1; i >= 0; i--) {
                    const child = container.children[i];
                    if (child.name === 'winGlow' || child.name === 'winText' || (child as any).isGlow) {
                        container.removeChild(child);
                    }
                }
            }
        }
    }
    
    public destroy(): void {
        this._spinTextures.forEach(texture => texture.destroy());
        this._spinTextures.clear();
        this._app.destroy(true);
    }
}