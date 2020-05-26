export type AlcoholContentIdentifiers = {
    namespace: string,
    instanceId: string,
};

export type AlcoholLimits = {
    soberDaysPerWeek?: number,
    drinksPerDay?: number,
    drinksPerWeek?: number,
};

export type AlcoholEntry = {
    date: string,
    drinks: number,
};

export enum AlcoholGoal {
    Undefined,
    NoDrinking,
    ManagedDrinking,
};

export type AlcoholWeekResult = {
    weekStart: string,
};

export type AlcoholState = {
    goal: AlcoholGoal,
    limits: AlcoholLimits,
    startDate: string,
    entries: AlcoholEntry[],
    weekResults: AlcoholWeekResult[],
};