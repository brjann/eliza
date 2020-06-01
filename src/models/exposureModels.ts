export type ExposureContentIdentifiers = {
    namespace: string,
    instanceId: string,
};

export type Exposure = {
    description: string,
    isPicked: boolean,
    plan?: string,
    planResistance?: number,
    isPlanned: boolean,
    count: number,
    isReviewed: boolean,
    reviewSummary?: string,
    reviewResistance?: number,
}

export type ExposureSituation = {
    description: string,
    exposures: Exposure[],
    isPicked?: boolean,
}

export type ExposureState = {
    pickedSituations: ExposureSituation[],
    situationAddingExposure?: ExposureSituation,
}
