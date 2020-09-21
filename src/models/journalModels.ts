export type JournalEntryTemplate = {
    resultsHeader: string,
    hasEntryInputName?: string,
    hasEntryInputIsInverted?: boolean,
    template: string,
    inputNames: string[],
};

export type JournalContentIdentifiers = {
    namespace: string,
    instanceId: string,
};

export type JournalEntryContent = {
    [name: string]: string
}

export type JournalEntry = {
    hasNoContent?: boolean,
    content: JournalEntryContent
};

export type JournalDay = {
    date: string,
    entries: JournalEntry[]
}

export type JournalWeek = {
    weekNumber: number,
    days: JournalDay[],
    review: string,
}

export type JournalWeekReview = {
    weekNumber: number,
    review: string
};

export type JournalConfig = {
    weeks: number,
    reviewEachWeek: boolean,
    autoExpandCurrentDay: boolean,
    displayTodayLabel: boolean,
    showMissingDayIcon: boolean,
    showRegisteredNothingIcon: boolean,
    labelWeekHeader: string,
    labelSaveButton: string,
    labelSaveReviewButton: string,
    labelPick: string,
    labelToday: string,
    labelReviewWeekButton: string,
    labelReviewWeek: string,
};

export type JournalState = {
    startDate: string,
    days: JournalDay[],
    durationInWeeks: number,
    weekReviews: JournalWeekReview[],
};
