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
    drinks: number | undefined,
};

export enum AlcoholGoal {
    Undefined,
    NoDrinking,
    ManagedDrinking,
};

export enum AlcoholResult {
    UnregisteredBeforeStart,
    Unregistered,
    UnregisteredInFuture,
    GoalMet,
    GoalNotMet,
};

export type AlcoholDayResult = {
    date: string,
    drinks: number,
    result: AlcoholResult,
};

export type AlcoholWeekResult = {
    weekStart: string,
    dayResults: AlcoholDayResult[],
    daysSober: number,
    daysSoberResult: AlcoholResult,
    drinksPerWeek: number,
    drinksPerWeekResult: AlcoholResult,
};

export type AlcoholState = {
    goal: AlcoholGoal,
    limits: AlcoholLimits,
    startDate: string,
    entries: AlcoholEntry[],
    weekResults: AlcoholWeekResult[],
    durationWeeks: number,
};