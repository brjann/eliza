// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';
import { DateTime } from 'luxon';
import uuid from 'uuid';

import contentService from '../services/contentService';
import { APIContent } from '../models';
import { SleepWindow, SleepWindowEstimate, SleepWindowState, SleepWindowEntry, ProblemSolvingContentIdentifiers } from '../models/sleepWindowModels';

const sleepWindowContentKeyPrefix = 'sleep-window_';
let loadedInstance = '';

function defaultState(): SleepWindowState {
    return {
        estimate: {
            goesToBed: '',
            goesOutOfBed: '',
            awakeInBed: '',
        },
        windows: [],
        activeWindowId: '',
        activeWindow: {
            id: '',
            inBed: '',
            outOfBed: '',
            startDate: '',
            endDate: '',
            entries: [],
        },
        fakeNow: DateTime.local().toISODate(),
    }
}

const sleepWindowStore = {
    namespaced: true,
    state: defaultState(),
    getters: {
        getField,

        datesToRegister(state: SleepWindowState): string[] {
            if (!state.activeWindow || !state.activeWindow.startDate) return [];

            // TODO: Fake now enabled to ease testing, disable when ready
            const now = state.fakeNow;
            //const now = DateTime.local().toISODate();
            const firstDate = DateTime.fromISO(DateTime.fromISO(state.activeWindow.startDate).toISODate()).plus({'days': 1});
            const lastDate = DateTime.fromISO(now);

            if (lastDate < firstDate) return [];

            const result = [];
            let nextDate = firstDate;
            while (nextDate.toISODate() <= lastDate.toISODate()) {
                const nextDateStr = nextDate.toISODate();
                if (!state.activeWindow.entries || !state.activeWindow.entries.some(entry => {
                    return entry.nightBefore === nextDateStr;
                })) {
                    result.push(nextDateStr);
                }

                nextDate = nextDate.plus({'days': 1});
            }

            return result;
        }
    },
    mutations: {
        updateField,

        resetState(state: SleepWindowState) {
            Object.assign(state, defaultState());
        },

        // SleepWindowEstimate
        updateEstimate(state: SleepWindowState, estimate: SleepWindowEstimate) {
            state.estimate = estimate;
        },
        updateEstimateGoesToBed(state: SleepWindowState, time: string) {
            state.estimate.goesToBed = time;
        },
        updateEstimateGoesOutOfBed(state: SleepWindowState, time: string) {
            state.estimate.goesOutOfBed = time;
        },
        updateEstimateAwakeInBed(state: SleepWindowState, time: string) {
            state.estimate.awakeInBed = time;
        },

        // SleepWindow
        updateActiveWindowId(state: SleepWindowState, windowId: string) {
            state.activeWindowId = windowId;
        },
        updateWindows(state: SleepWindowState, windows: SleepWindow[]) {
            state.windows = windows;
        },
        setActiveWindow(state: SleepWindowState) {
            let activeWindow = state.windows.find((window: SleepWindow) => window.id === state.activeWindowId);

            if (!state.activeWindowId || !activeWindow) {
                activeWindow = {
                    id: uuid.v4(),
                    inBed: '',
                    outOfBed: '',
                    startDate: DateTime.local().toISO(),
                    endDate: '',
                    entries: [],
                }
                state.windows.push(activeWindow);
                state.activeWindowId = activeWindow.id;
            }

            state.activeWindow = activeWindow;
        },

        // Entries
        addSleepWindowEntry(state: SleepWindowState, entry: SleepWindowEntry) {
            if (!state.activeWindow) return;
            if (!state.activeWindow.entries) state.activeWindow.entries = [];

            const existingEntry = state.activeWindow.entries.find(e => e.nightBefore === entry.nightBefore);
            if (existingEntry) {
                Object.assign(existingEntry, entry);
            } else {
                state.activeWindow.entries.push(entry);
            }
        }
    },
    actions: {
        async load(context: any, contentIdentifiers: ProblemSolvingContentIdentifiers) {
            const { namespace, instanceId } = contentIdentifiers;

            // Check if instance is already loaded (need to wait for loading in case multiple calls from different places should be allowed)
            if (loadedInstance === instanceId) return;

            const contentKey = `${sleepWindowContentKeyPrefix}_${namespace}_${instanceId}`;
            const apiContent = await contentService.getContent([contentKey]) || {} as APIContent;
            const instanceData = apiContent[contentKey];

            console.log('Loaded sleep window state: ' + JSON.stringify(instanceData));

			// No instance data to load
			if (!instanceData || !instanceData.state) {
                context.commit('resetState');
                context.commit('setActiveWindow');
                console.log(`No instance data found for instance: ${instanceId}`);
                return;
            }

            try {
                const state = JSON.parse(instanceData.state) as unknown as SleepWindowState;
                context.commit('updateEstimate', state.estimate || {
                    goesToBed: '',
                    goesOutOfBed: '',
                    awakeInBed: '',});
                context.commit('updateWindows', state.windows || []);
                context.commit('updateActiveWindowId', state.activeWindowId || '');
                context.commit('setActiveWindow');

            } catch (err) {
                console.log(`Failed to load sleep window data, err: ${err}`);
            }
        },
        async save(context: any, contentIdentifiers: ProblemSolvingContentIdentifiers) {
            const { namespace, instanceId } = contentIdentifiers;

            const apiContent: APIContent = {};
            const contentKey = `${sleepWindowContentKeyPrefix}_${namespace}_${instanceId}`;

            const stateToStore = JSON.parse(JSON.stringify(context.state));
            delete stateToStore.activeWindow;
            delete stateToStore.fakeNow;

			apiContent[contentKey] = {
				state: JSON.stringify(stateToStore)
			};

            console.log(`Storing sleep window state: ${JSON.stringify(apiContent)}`);
			await contentService.putContent(apiContent);
        }
    }
};

export default sleepWindowStore;
