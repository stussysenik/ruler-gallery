import { type DimensionalSpec, type DimensionalSpecInput } from './dimensions.js';
import { type ScaleUnit, type ScaleUnitInput } from './scale-unit.js';
import { type Result } from './result.js';
import { type FamilyId, type MediaAsset, type Origin, type Provenance } from './taxonomy.js';
export interface RevisionEntry {
    readonly sequence: number;
    readonly recordedAt: string;
    readonly reason: string;
    readonly before: DimensionalSpec;
    readonly after: DimensionalSpec;
}
export interface Artifact {
    readonly id: string;
    readonly slug: string;
    readonly title: string;
    readonly subtitle: string;
    readonly blurb: string;
    readonly family: FamilyId;
    readonly disciplines: readonly string[];
    readonly tags: readonly string[];
    readonly materials: readonly string[];
    readonly origin: Origin;
    readonly scaleUnits: readonly ScaleUnit[];
    readonly dimensions: DimensionalSpec;
    readonly media: readonly MediaAsset[];
    readonly provenance: Provenance;
    readonly revisionLog: readonly RevisionEntry[];
}
export interface ArtifactInput {
    readonly id: string;
    readonly slug: string;
    readonly title: string;
    readonly subtitle: string;
    readonly blurb: string;
    readonly family: FamilyId;
    readonly disciplines: readonly string[];
    readonly tags: readonly string[];
    readonly materials: readonly string[];
    readonly origin: Origin;
    readonly scaleUnits: readonly ScaleUnitInput[];
    readonly dimensions: DimensionalSpecInput;
    readonly media: readonly MediaAsset[];
    readonly provenance: Provenance;
}
export interface InvariantViolation {
    readonly rule: string;
    readonly field: string;
    readonly message: string;
}
declare const RULE_TEXTS: {
    readonly SCALE_MULTIPLICITY: "INV-01 Scale Multiplicity — an artifact must carry at least one scale unit.";
    readonly DIMENSIONS: "INV-02 Dimensional Integrity — planar edges positive and normalised.";
    readonly MATERIAL_PRESENT: "INV-03 Material Trace — an artifact is made of something.";
    readonly SLUG_SHAPE: "INV-04 Addressability — every artifact is reachable by a stable slug.";
    readonly REVISION_LOG: "INV-05 Revision Ledger — verified dimensions are never silently mutated.";
    readonly TAXONOMY_CLOSED: "INV-06 Taxonomy Closure — families and tags are drawn from the registry.";
};
/** The published rule table, quoted verbatim in violation messages. */
export declare const RULES: Readonly<typeof RULE_TEXTS>;
/** Read-only view used by createArtifact. Deep-freezing keeps the aggregate honest. */
export declare function createArtifact(input: ArtifactInput): Result<Artifact, readonly InvariantViolation[]>;
export declare function validateArtifact(input: ArtifactInput): readonly InvariantViolation[];
export interface RevisionRequest {
    readonly recordedAt: string;
    readonly reason: string;
    readonly dimensions: DimensionalSpecInput;
}
/**
 * INV-05: physical properties of a published artifact are immutable.
 * The only legal path to a new measurement set is a ledgered revision.
 */
export declare function reviseDimensions(artifact: Artifact, request: RevisionRequest): Result<Artifact, readonly InvariantViolation[]>;
export declare function latestRevision(artifact: Artifact): RevisionEntry | null;
export declare function hasRevision(artifact: Artifact): boolean;
export {};
//# sourceMappingURL=artifact.d.ts.map