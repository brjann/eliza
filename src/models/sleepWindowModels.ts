export type SleepWindowContentIdentifiers = {
    namespace: string,
    instanceId: string,
};

export type SleepWindowConfig = {
    // sleep window
    days: number,
    goodSleepPercentage: number,
    minutesIncrease: number,
    minutesDecrease: number,

    // timepicker
    timePickerMinutesStep: number,
    timePickerToBedDefault: string,
    timePickerOutOfBedDefault: string,
};

export type SleepWindow = {
	id: string;
	inBed: string;
	outOfBed: string;
	startDate: string;
    entries?: SleepWindowEntry[];
}

export type SleepWindowEntry = {
    nightBefore: string,
    toBed: string,
    outOfBed: string,
    awake: string,
    quality: number,
    effectivity: number,
}

export type SleepWindowEstimate = {
    goesToBed: string;
	goesOutOfBed: string;
    awakeInBed: string;
}

export type SleepWindowDuration = {
    hours?: number,
    minutes?: number,
};

export type SleepWindowState = {
    config: SleepWindowConfig,
    estimate: SleepWindowEstimate,
    windows: SleepWindow[],
    activeWindowId: string,
    activeWindow?: SleepWindow,
    fakeNow: string,
}

export type EntriesAverage = {
    quality: number,
    effectivity: number,
}
