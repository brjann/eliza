export type ExposureContentIdentifiers = {
    namespace: string,
    instanceId: string,
};

export type Exposure = {
    description: string,
}

export type ExposureSituation = {
    description: string,
    availableExposures: Exposure[],
}

export type ExposureState = {
    pickedSituations: ExposureSituation[],
    situationAddingExposure?: ExposureSituation,
}
