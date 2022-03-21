import { SleepWindowEstimate, SleepWindowDuration, SleepWindowEntry, EntriesAverage, SleepWindow } from '../models/sleepWindowModels';

import { DateTime, Duration } from 'luxon';

export function isWithinSleepWindow(time: string, window: SleepWindow) {
    const timeObj = DateTime.fromISO(time);
    let windowStart = DateTime.fromISO(window.inBed);
    let windowEnd = DateTime.fromISO(window.outOfBed);
    const nextDayHoursLimit = 12;

    const diffHoursFromStart = Math.abs(timeObj.diff(windowStart, [ 'hours' ]).hours);
    const diffHoursFromEnd = Math.abs(timeObj.diff(windowEnd, [ 'hours' ]).hours);


    if (diffHoursFromStart > nextDayHoursLimit) {
        if (timeObj > windowStart) {
            windowStart = windowStart.plus({ days: 1 });
        } else {
            windowStart = windowStart.minus({ days: 1 });
        }
    } else if (diffHoursFromEnd > nextDayHoursLimit) {
        if (timeObj > windowEnd) {
            windowEnd = windowEnd.plus({ days: 1 });
        } else {
            windowEnd = windowEnd.minus({ days: 1 });
        }
    }

    return timeObj >= windowStart && timeObj <= windowEnd;
}

export function getDuration(startTimeStr: string, endTimeStr: string, options: { subtractTime?: string, ignoreDaylightSaving?: boolean, startTimeDate?: string } = { }): SleepWindowDuration {
    if (!startTimeStr || !endTimeStr) {
        return {};
    }

    options.startTimeDate = options.startTimeDate || DateTime.local().toISODate();

    const dateNotAffectedByDayligtSaving = '2021-01-01';
    const startDate = DateTime.fromISO(options.ignoreDaylightSaving ? dateNotAffectedByDayligtSaving : options.startTimeDate);
    let startTime: DateTime;
    let endTime: DateTime;

    try {
        startTime = DateTime.fromObject({
            hour: Number(startTimeStr.split(':')[0] || 0),
            minute: Number(startTimeStr.split(':')[1] || 0),
            year: startDate.year,
            month: startDate.month,
            day: startDate.day,
        });

        // Use start date, one day will be added blow if starTime > endTime
        endTime = DateTime.fromObject({
            hour: Number(endTimeStr.split(':')[0] || 0),
            minute: Number(endTimeStr.split(':')[1] || 0),
            year: startDate.year,
            month: startDate.month,
            day: startDate.day,
        });
    } catch (_err) {
        const err = _err as Error;
        console.log('Error when getting duration', { err: err.message });

        return {};
    }

    if (startTime > endTime) {
        endTime = endTime.plus({'days': 1});
    }

    const diff = endTime.diff(startTime, ['hours', 'minutes']).toObject();

    if (!options.subtractTime) return diff;

    const subtractHours = Number(options.subtractTime.split(':')[0]) || 0;
    const subtractMinutes = Number(options.subtractTime.split(':')[1]) || 0;
    const minutesAsleep = ((diff.hours || 0) - subtractHours) * 60 + ((diff.minutes || 0) - subtractMinutes);

    const totalDuration: SleepWindowDuration = {
        hours: Math.floor(minutesAsleep / 60),
        minutes: minutesAsleep % 60,
    };

    return totalDuration;
}

export function addMinuesToDuration(duration: SleepWindowDuration, minutes: number): SleepWindowDuration {
    const durationAsMinutes = Duration.fromObject(duration).as('minutes');
    const resultAsMinutes = durationAsMinutes + minutes;
    const resultAsDuration = Duration.fromObject({
        minutes: resultAsMinutes
    }).shiftTo('hours', 'minutes');

    return resultAsDuration.toObject();
}

export function timeInBed(estimate: SleepWindowEstimate): SleepWindowDuration {
    return getDuration(estimate.goesToBed, estimate.goesOutOfBed);
}

export function asleepInBed(estimate: SleepWindowEstimate): SleepWindowDuration {
    return getDuration(estimate.goesToBed, estimate.goesOutOfBed, { subtractTime: estimate.awakeInBed });
}

export function isDate(date: string) {
    const asDate = DateTime.fromISO(date);
    return asDate.isValid;
}

export function isTime(time: string) {
    if (!time) return false;

    const [hour, minute] = time.split(':').map(timeStr => Number(timeStr));
    if (isNaN(hour) || hour < 0 || hour > 24) return false; // Both 00 and 24 are ok
    if (isNaN(minute) || minute < 0 || minute > 59) return false;

    return true;
}

export type SleepWindowEntryValidationResult = {
    nightBefore: boolean,
    toBed: boolean,
    outOfBed: boolean,
    awake: boolean,
    quality: boolean,
}

export function validateSleepWindowEntry(entry: SleepWindowEntry): SleepWindowEntryValidationResult {
    const result: SleepWindowEntryValidationResult = {
        nightBefore: isDate(entry.nightBefore),
        toBed: isTime(entry.toBed),
        outOfBed: isTime(entry.outOfBed),
        awake: isTime(entry.awake),
        quality: entry.quality >= 1 && entry.quality <= 5
    };

    return result;
}

export function isSleepWindowEntryValid(validationResult: SleepWindowEntryValidationResult) {
    return !Object.values(validationResult).includes(false);
}

export function entriesAverage(entries: SleepWindowEntry[]): EntriesAverage {
    let qualitySum = 0;
    let effectivitySum = 0;
    for (const entry of entries) {
        qualitySum += entry.quality;
        effectivitySum += entry.effectivity;
    };

    let denominator = entries.length || 1;

    const result: EntriesAverage = {
        quality: Math.round(10 * (qualitySum / denominator)) / 10,
        effectivity: Math.round(effectivitySum / denominator),
    }

    return result;
}