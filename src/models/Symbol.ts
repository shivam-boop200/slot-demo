import { SymbolType } from '../types/enums';

export class Symbol {
    private readonly _type: SymbolType;
    private readonly _value: number;
    private readonly _name: string;
    private readonly _isScatter: boolean;
    private readonly _isWild: boolean;
    private readonly _emoji: string;

    constructor(type: SymbolType, value: number, name: string, emoji: string) {
        this._type = type;
        this._value = value;
        this._name = name;
        this._emoji = emoji;
        this._isScatter = type === SymbolType.SCATTER;
        this._isWild = type === SymbolType.WILD;
    }

    get type(): SymbolType {
        return this._type;
    }

    get value(): number {
        return this._value;
    }

    get name(): string {
        return this._name;
    }
    
    get emoji(): string {
        return this._emoji;
    }

    isScatter(): boolean {
        return this._isScatter;
    }

    isWild(): boolean {
        return this._isWild;
    }

    toString(): string {
        return this._name;
    }
}