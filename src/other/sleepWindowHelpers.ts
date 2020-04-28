import { SleepWindowEstimate, SleepWindowDuration, SleepWindowEntry, EntriesAverage, SleepWindow } from '../models/sleepWindowModels';

import { DateTime, Duration } from 'luxon';

export function isWithinSleepWindow(time: string, window: SleepWindow) {
    let timeObj = DateTime.fromISO(time);
    const windowStart = DateTime.fromISO(window.inBed);
    const windowEnd = DateTime.fromISO(window.outOfBed);
    const nextDayHoursLimit = 12;

    const diffHoursFromStart = Math.abs(timeObj.diff(windowStart, [ 'hours' ]).hours);
    const diffHoursFromEnd = Math.abs(timeObj.diff(windowEnd, [ 'hours' ]).hours);

    console.log(`Diff from start: ${diffHoursFromStart}`);
    console.log(`Diff from end: ${diffHoursFromEnd}`);

    if (diffHoursFromStart > nextDayHoursLimit) {
        if (timeObj > windowStart) {
            timeObj = timeObj.minus({ days: 1 });
        } else {
            timeObj = timeObj.plus({ days: 1 });
        }
    } else if (diffHoursFromEnd > nextDayHoursLimit) {
        if (timeObj > windowEnd) {
            timeObj = timeObj.minus({ days: 1 });
        } else {
            timeObj = timeObj.plus({ days: 1 });
        }
    }

    console.log(`ToBed: ${timeObj.toISODate()} ${timeObj.toISOTime()}`);
    console.log(`Start: ${windowStart.toISODate()} ${windowStart.toISOTime()}`);
    console.log(`End  : ${windowEnd.toISODate()} ${windowEnd.toISOTime()}`);

    return timeObj >= windowStart && timeObj <= windowEnd;
}

export function getDuration(startTimeStr: string, endTimeStr: string, subtractTime: string = ''): SleepWindowDuration {
    if (!startTimeStr || !endTimeStr) {
        return {};
    }

    let startTime;
    let endTime;

    try {
        startTime = DateTime.fromObject({
            hour: Number(startTimeStr.split(':')[0] || 0),
            minute: Number(startTimeStr.split(':')[1] || 0)
        });

        endTime = DateTime.fromObject({
            hour: Number(endTimeStr.split(':')[0] || 0),
            minute: Number(endTimeStr.split(':')[1] || 0)
        });
    } catch (err) {
        return {};
    }

    if (startTime > endTime) {
        endTime = endTime.plus({'days': 1});
    }

    const diff = endTime.diff(startTime, ['hours', 'minutes']).toObject();

    if (!subtractTime) return diff;

    const subtractHours = Number(subtractTime.split(':')[0]) || 0;
    const subtractMinutes = Number(subtractTime.split(':')[1]) || 0;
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
    return getDuration(estimate.goesToBed, estimate.goesOutOfBed, estimate.awakeInBed);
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

export function isSleepWindowEntryValid(entry: SleepWindowEntry) {
    if (!isDate(entry.nightBefore) ||
        !isTime(entry.toBed) ||
        !isTime(entry.outOfBed) ||
        !isTime(entry.awake) ||
        entry.quality < 1 || entry.quality > 5) {
            return false;
        }

    return true;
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