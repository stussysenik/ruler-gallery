export type FamilyId = 'slide-rule' | 'linear-rule' | 'proportional' | 'typo-gauge' | 'electronics' | 'angle-protractor' | 'curve-flex' | 'e-ink' | 'haptic-dial' | 'spatial-marker' | 'tactile-logic';
export interface Family {
    readonly id: FamilyId;
    readonly label: string;
    readonly blurb: string;
    /** Glyph used in the dense matrix as a fallback when no photograph exists. */
    readonly glyph: string;
}
export declare const FAMILIES: readonly Family[];
export declare const DISCIPLINES: readonly string[];
export declare const TAGS: readonly string[];
export declare function familyById(id: FamilyId): Family;
export type MediaKind = 'MacroPhoto' | 'LineDrawing' | 'ThreeDModel' | 'TrueSizeOverlay' | 'Scan';
export interface MediaAsset {
    readonly id: string;
    readonly kind: MediaKind;
    readonly caption: string;
    /** Aspect ratio (w/h) — containers are pre-allocated from this so CLS stays at zero. */
    readonly aspect: number;
    readonly focalPoint: {
        readonly x: number;
        readonly y: number;
    };
    readonly href?: string;
}
export interface Origin {
    readonly maker: string;
    readonly year: number | null;
    readonly place?: string;
}
export interface Provenance {
    readonly sourceName: string;
    readonly sourceUrl: string;
    readonly retrievedAt: string;
    readonly license: string;
}
//# sourceMappingURL=taxonomy.d.ts.map