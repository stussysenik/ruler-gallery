import { createDimensions, validateDimensions } from './dimensions.js';
import { createScaleUnit, validateScaleUnit } from './scale-unit.js';
import { deepFreeze, fail, ok } from './result.js';
import { FAMILIES } from './taxonomy.js';
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RULE_TEXTS = {
    SCALE_MULTIPLICITY: 'INV-01 Scale Multiplicity — an artifact must carry at least one scale unit.',
    DIMENSIONS: 'INV-02 Dimensional Integrity — planar edges positive and normalised.',
    MATERIAL_PRESENT: 'INV-03 Material Trace — an artifact is made of something.',
    SLUG_SHAPE: 'INV-04 Addressability — every artifact is reachable by a stable slug.',
    REVISION_LOG: 'INV-05 Revision Ledger — verified dimensions are never silently mutated.',
    TAXONOMY_CLOSED: 'INV-06 Taxonomy Closure — families and tags are drawn from the registry.',
};
/** The published rule table, quoted verbatim in violation messages. */
export const RULES = RULE_TEXTS;
/** Read-only view used by createArtifact. Deep-freezing keeps the aggregate honest. */
export function createArtifact(input) {
    const violations = validateArtifact(input);
    if (violations.length > 0)
        return fail(violations);
    const artifact = {
        id: input.id,
        slug: input.slug,
        title: input.title,
        subtitle: input.subtitle,
        blurb: input.blurb,
        family: input.family,
        disciplines: [...input.disciplines],
        tags: [...input.tags],
        materials: [...input.materials],
        origin: { maker: input.origin.maker, year: input.origin.year, ...(input.origin.place === undefined ? {} : { place: input.origin.place }) },
        scaleUnits: input.scaleUnits.map(createScaleUnit),
        dimensions: createDimensions(input.dimensions),
        media: input.media.map((m) => deepFreeze({ ...m })),
        provenance: { ...input.provenance },
        revisionLog: [],
    };
    return ok(deepFreeze(artifact));
}
export function validateArtifact(input) {
    const violations = [];
    if (input.scaleUnits.length === 0) {
        violations.push({ rule: 'INV-01', field: 'scaleUnits', message: RULES.SCALE_MULTIPLICITY });
    }
    for (const [index, scale] of input.scaleUnits.entries()) {
        for (const v of validateScaleUnit(scale)) {
            violations.push({ rule: `INV-01/${v.rule}`, field: `scaleUnits[${index}].${v.field}`, message: v.message });
        }
    }
    for (const v of validateDimensions(input.dimensions)) {
        violations.push({ rule: `INV-02/${v.rule}`, field: `dimensions.${v.field}`, message: v.message });
    }
    if (input.materials.length === 0) {
        violations.push({ rule: 'INV-03', field: 'materials', message: RULES.MATERIAL_PRESENT });
    }
    if (!SLUG_PATTERN.test(input.slug)) {
        violations.push({ rule: 'INV-04', field: 'slug', message: RULES.SLUG_SHAPE });
    }
    const knownFamilies = new Set(FAMILIES.map((f) => f.id));
    if (!knownFamilies.has(input.family)) {
        violations.push({ rule: 'INV-06', field: 'family', message: `Family "${input.family}" is not in the registry.` });
    }
    return Object.freeze(violations);
}
/**
 * INV-05: physical properties of a published artifact are immutable.
 * The only legal path to a new measurement set is a ledgered revision.
 */
export function reviseDimensions(artifact, request) {
    for (const v of validateDimensions(request.dimensions)) {
        return fail([{ rule: `INV-02/${v.rule}`, field: `dimensions.${v.field}`, message: v.message }]);
    }
    const before = artifact.dimensions;
    const after = createDimensions(request.dimensions);
    const entry = {
        sequence: artifact.revisionLog.length + 1,
        recordedAt: request.recordedAt,
        reason: request.reason,
        before,
        after,
    };
    return ok(deepFreeze({ ...artifact, dimensions: after, revisionLog: [...artifact.revisionLog, entry] }));
}
export function latestRevision(artifact) {
    return artifact.revisionLog[artifact.revisionLog.length - 1] ?? null;
}
export function hasRevision(artifact) {
    return artifact.revisionLog.length > 0;
}
//# sourceMappingURL=artifact.js.map