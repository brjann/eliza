// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';
import { DateTime } from 'luxon';
import _ from 'lodash';

import eventBus from '../other/eventBus';
import contentService from '../services/contentService';
import { APIContent } from '../models';
import { JournalContentIdentifiers, JournalState, JournalEntry, JournalDay, JournalEntryTemplate, JournalEntryContent, JournalWeek, JournalWeekReview } from '../models/journalModels';

const contentKeyPrefix = '__journal_';
let loadedInstance = '';

function defaultState(): JournalState {
    return {
        startDate: '',
        days: [],
        durationInWeeks: 1,
        weekReviews: [],
    }
}

function calculateEndDate(dateInWeek: string, durationWeeks?: number): string {
    durationWeeks = durationWeeks || 1;
    const startOfFirstWeek = DateTime.fromISO(dateInWeek).startOf('week');
    const endDate = startOfFirstWeek.plus({ weeks: durationWeeks }).minus({ days: 1 });

    return endDate.toISODate();
}

const journalStore = {
    namespaced: true,
    state: defaultState(),
    getters: {
        getField,

        startDate(state: JournalState): string {
            return state.startDate;
        },
        endDate(state: JournalState): string {
            if (!state.startDate) return '';

            return calculateEndDate(state.startDate, state.durationInWeeks);
        },
        days(state: JournalState): JournalDay[] {
            return state.days;
        },
        isDurationOver(state: JournalState, getters: any, rootState: any, rootGetters: any): boolean {
            const now = rootGetters.now;
            const endDate = getters.endDate;
            const isDurationOver = (now > endDate);

            return isDurationOver;
        },
        weeks(state: JournalState, getters: any, rootState: any, rootGetters: any): JournalWeek[] {
            if (!getters.startDate) return [];

            const weeks: JournalWeek[] = [];
            const now = rootGetters.now;
            const endOfCurrentWeek = DateTime.fromISO(now).endOf('week');
            const days: JournalDay[] = getters.days;

            function weekFromDays(days: JournalDay[]): JournalWeek {
                const weekNumber = DateTime.fromISO(daysInWeek[0].date).weekNumber;
                const weekReview = state.weekReviews.find(review => review.weekNumber === weekNumber);
                const review = weekReview && weekReview.review ? weekReview.review : '';
                const week: JournalWeek = {
                    weekNumber,
                    days,
                    review
                };

                return week;
            }

            let daysInWeek: JournalDay[] = [];
            for (let i = 0; i < days.length; ++i) {
                const day = days[i];

                // Stop if we have reached end of current week
                if (day.date > endOfCurrentWeek.toISODate()) {
                    break;
                }

                // Add the day
                daysInWeek.push(day);

                // Check if week is complete and add it to result
                if (daysInWeek.length === 7) {
                    const week = weekFromDays(daysInWeek);
                    weeks.push(week);
                    daysInWeek = [];
                }
            }

            // Part of week to add to result?
            if (daysInWeek.length) {
                const week = weekFromDays(daysInWeek);
                weeks.push(week);
            }

            return weeks.reverse();
        }
    },
    mutations: {
        updateField,

        setDurationInWeeks(state: JournalState, weeks: number) {
            state.durationInWeeks = weeks;
        },
        setStartDate(state: JournalState, startDate: string) {
            state.startDate = startDate;
        },
        setDays(state: JournalState, days: JournalDay[]) {
            state.days = days;
        },
        addDays(state: JournalState, days: JournalDay[]) {
            state.days = [
                ...state.days,
                ...days
            ];
        },
        setWeekReviews(state: JournalState, reviews: JournalWeekReview[]) {
            state.weekReviews = reviews;
        },
        setWeekReview(state: JournalState, week: JournalWeek) {
            const existingReview = state.weekReviews.find(r => r.weekNumber === week.weekNumber);

            if (existingReview) {
                existingReview.review = week.review;
            } else {
                const newWeekReview: JournalWeekReview = {
                    weekNumber: week.weekNumber,
                    review: week.review
                };
                state.weekReviews.push(newWeekReview);
            }
        }
    },
    actions: {
        async setup(context: any, payload: { entryTemplates: JournalEntryTemplate[], durationInWeeks: number }) {
            context.commit('setDurationInWeeks', payload.durationInWeeks);

            // Make sure that we have all days
            const days: JournalDay[] = context.getters.days;
            const now = DateTime.fromISO(context.rootGetters.now);
            const startOfWeek = now.startOf('week');
            const startDate = context.getters.startDate || startOfWeek.toISODate();
            const end = DateTime.fromISO(calculateEndDate(startDate, payload.durationInWeeks));

            let date = startOfWeek;
            while (date <= end) {
                if (!days.find(d => d.date === date.toISODate())) {
                    const day: JournalDay = {
                        date: date.toISODate(),
                        entries: []
                    };
                    days.push(day);
                }

                date = date.plus({ days: 1 });
            }

            context.commit('setStartDate', startDate);
            context.commit('setDays', days);

            // Create entries if they do not exist (only idenfied by index for now, wipe if length differs)
            for (const day of days) {
                if (day.entries && day.entries.length === payload.entryTemplates.length) {
                    continue;
                }

                day.entries = [];
                for (let i = 0; i < payload.entryTemplates.length; ++i) {
                    const entry: JournalEntry = {
                        content: {}
                    };

                    day.entries.push(entry);
                }
            }
        },
        load: _.debounce(async (context: any, contentIdentifiers: JournalContentIdentifiers) => {
            const { namespace, instanceId } = contentIdentifiers;

            // Check if instance is already loaded (need to wait for loading in case multiple calls from different places should be allowed)
            if (loadedInstance === instanceId) return;

            const apiContent = await contentService.getContent([namespace]) || {} as APIContent;
            const instanceData = apiContent[namespace];

            let startDate = '';
            let days: JournalDay[] = [];
            let weekReviews: JournalWeekReview[] = [];

            // No instance data to load
            const contentKey = `${contentKeyPrefix}${instanceId}`;
            if (instanceData && instanceData[contentKey]) {
                try {
                    const state = JSON.parse(instanceData[contentKey]) as unknown as JournalState;

                    startDate = state.startDate;
                    days = state.days;
                    weekReviews = state.weekReviews;

                    console.log('Loaded Journal state: ' + JSON.stringify(state));

                } catch (err) {
                    console.log(`Failed to load Journal data, err: ${err}`);
                }
            }

            context.commit('setStartDate', startDate);
            context.commit('setDays', days);
            context.commit('setWeekReviews', weekReviews);

            eventBus.$emit('journalStoreLoaded');
        }, 500),
        save: _.debounce(async (context: any, contentIdentifiers: JournalContentIdentifiers) => {
            const { namespace, instanceId } = contentIdentifiers;

            const apiContent: APIContent = {};

            const stateToStore = JSON.parse(JSON.stringify(context.state)) as JournalState;

            const contentKey = `${contentKeyPrefix}${instanceId}`;
            apiContent[namespace] = {};
            apiContent[namespace][contentKey] = JSON.stringify(stateToStore);

            console.log(`Storing Journal state: ${JSON.stringify(apiContent)}`);
            await contentService.putContent(apiContent);
        }, 500),
    }
};

export default journalStore;
