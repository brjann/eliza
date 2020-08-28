export type ActivationContentIdentifiers = {
    namespace: string,
    instanceId: string,
};

export type ActivationEntry = {
    date: string,
    productive?: string,
    comfortable?: string,
    physical?: string,
    nothingProductive?: boolean,
    nothingComfortable?: boolean,
    nothingPhysical?: boolean,
};

export type ActivationState = {
    startDate: string,
    entries: ActivationEntry[],
};
