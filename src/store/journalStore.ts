// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';
import { DateTime } from 'luxon';
import _ from 'lodash';

import eventBus from '../other/eventBus';
import contentService from '../services/contentService';
import { APIContent } from '../models';
import { JournalContentIdentifiers, JournalState, JournalEntry, JournalDay, JournalEntryTemplate, JournalEntryContent } from '../models/journalModels';

const contentKeyPrefix = '__journal_';
let loadedInstance = '';

function defaultState(): JournalState {
    return {
        startDate: '',
        days: [],
    }
}

function calculateEndDate(dateInWeek: string): string {
    const durationWeeks: number = 1; // Always one week for now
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

            return calculateEndDate(state.startDate);
        },
        days(state: JournalState): JournalDay[] {
            return state.days;
        }
    },
    mutations: {
        updateField,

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
    },
    actions: {
        async setup(context: any, payload: { entryTemplates: JournalEntryTemplate[] }) {
            if (!context.getters.startDate) {
                const days = [];
                const now = DateTime.fromISO(context.rootGetters.now);
                const startOfWeek = now.startOf('week');
                const end = DateTime.fromISO(calculateEndDate(now.toISODate()));
                const startDate = startOfWeek.toISODate();

                let date = startOfWeek;
                while (date <= end) {
                    const day: JournalDay = {
                        date: date.toISODate(),
                        entries: []
                    };
                    days.push(day);
                    date = date.plus({ days: 1 });
                }

                context.commit('setStartDate', startDate);
                context.commit('setDays', days);
            }

            // Create entries if they do not exist (only idenfied by index for now, wipe if length differs)
            const days: JournalDay[] = context.getters.days;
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

            // No instance data to load
            const contentKey = `${contentKeyPrefix}${instanceId}`;
            if (instanceData && instanceData[contentKey]) {
                try {
                    const state = JSON.parse(instanceData[contentKey]) as unknown as JournalState;

                    startDate = state.startDate;
                    days = state.days;

                    console.log('Loaded Journal state: ' + JSON.stringify(state));

                } catch (err) {
                    console.log(`Failed to load Journal data, err: ${err}`);
                }
            }

            context.commit('setStartDate', startDate);
            context.commit('setDays', days);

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
