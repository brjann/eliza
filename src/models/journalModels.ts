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
    days: JournalDay[],
}

export type JournalState = {
    startDate: string,
    days: JournalDay[],
    durationInWeeks: number,
};
