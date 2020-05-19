import { AlcoholLimits } from "../models/alcoholModels";

export function customizeStandardDrinksTable(htmlTable: HTMLTableElement) {
    const firstHeader = htmlTable.querySelector('th:nth-child(1)');
    const secondHeader = htmlTable.querySelector('th:nth-child(2)');
    const firstColumns = htmlTable.querySelectorAll('td:nth-child(1)');
    const secondColumns = htmlTable.querySelectorAll('td:nth-child(2)');

    const smallColspan = '3';
    const largeColspan = '7';

    if (firstHeader) {
        firstHeader.setAttribute('colspan', smallColspan);
    }

    if (secondHeader) {
        secondHeader.setAttribute('colspan', largeColspan);
    }

    firstColumns.forEach(column => {
        column.setAttribute('colspan', largeColspan);
    });

    secondColumns.forEach(column => {
        column.setAttribute('colspan', smallColspan);
    });
}

export function areLimitsNoDrinking(limits: AlcoholLimits) {
    return limits.soberDaysPerWeek === 7 && limits.drinksPerDay === 0 && limits.drinksPerWeek === 0;
}

export type AlcoholLimitsValidationResult = {
    soberDaysPerWeek: boolean,
    drinksPerDay: boolean,
    drinksPerWeek: boolean,
};

export function validateLimits(limits: AlcoholLimits): AlcoholLimitsValidationResult {
    const result: AlcoholLimitsValidationResult = {
        soberDaysPerWeek: true,
        drinksPerDay: true,
        drinksPerWeek: true,
    };

    // Check if any is undefined (not picked)
    if (limits.soberDaysPerWeek === undefined ||
        limits.drinksPerDay === undefined ||
        limits.drinksPerWeek === undefined)  {
            result.soberDaysPerWeek = (limits.soberDaysPerWeek !== undefined);
            result.drinksPerDay = (limits.drinksPerDay !== undefined);
            result.drinksPerWeek = (limits.drinksPerWeek !== undefined);

            return result;
        }

    // Check if picked values doesn't add up
    if (limits.soberDaysPerWeek === 7 && limits.drinksPerDay > 0 && limits.drinksPerWeek > 0) {
        result.soberDaysPerWeek = false;
    } else if (limits.soberDaysPerWeek === 7 && limits.drinksPerDay > 0) {
        result.drinksPerDay = false;
    } else if (limits.soberDaysPerWeek === 7 && limits.drinksPerWeek > 0) {
        result.drinksPerWeek = false;
    } else if (limits.drinksPerDay > limits.drinksPerWeek) {
        result.drinksPerDay = false;
    }

    return result;
}