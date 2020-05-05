export type AlcoholContentIdentifiers = {
    namespace: string,
    instanceId: string,
};

export type AlcoholEntry = {
    date: string,
    drinks: number,
}

export type AlcoholPeriod = {
    startDate: string,
    endDate: string,
    entries: AlcoholEntry[],
}

export type AlcoholState = {
    periods: AlcoholPeriod[],
    activePeriod?: AlcoholPeriod,
    activePeriodId: string,
}
