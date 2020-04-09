export type ExposureContentIdentifiers = {
    namespace: string,
    instanceId: string,
};

export type Exposure = {
    description: string,
}

export type ExposureSituation = {
    description: string,
    exposures: Exposure[],
}

export type ExposureState = {
    pickedSituations: ExposureSituation[],
}
