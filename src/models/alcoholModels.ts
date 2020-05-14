export type AlcoholContentIdentifiers = {
    namespace: string,
    instanceId: string,
};

export type AlcoholLimits = {
    soberDaysPerWeek: number,
    drinksPerDay: number,
    drinksPerWeek: number,
}

export type AlcoholEntry = {
    date: string,
    drinks: number,
}

export type AlcoholPeriod = {
    id: string,
    startDate: string,
    startRegisterDate: string,
    endDate: string,
    limits: AlcoholLimits,
    entries: AlcoholEntry[],
}

export type AlcoholState = {
    limits: AlcoholLimits,
    startRegisterDate: string,
    periods: AlcoholPeriod[],
    activePeriod?: AlcoholPeriod,
    activePeriodId: string,
    fakeNow: string,
}
