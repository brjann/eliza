// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';
import { DateTime } from 'luxon';
import * as uuid from 'uuid'
import _ from 'lodash';

import eventBus from '../other/eventBus';
import contentService from '../services/contentService';
import { APIContent } from '../models';
import { SleepWindow, SleepWindowEstimate, SleepWindowState, SleepWindowEntry, SleepWindowContentIdentifiers, SleepWindowConfig } from '../models/sleepWindowModels';
import { isoToDayOfMonthShortMonth } from '../other/utils';

const sleepWindowContentKeyPrefix = '__sleep-window_';
let loadedInstance = '';

function defaultState(): SleepWindowState {
    return {
        config: {
            days: 6,
            goodSleepPercentage: 85,
            minutesIncrease: 30,
            minutesDecrease: 30,
            timePickerMinutesStep: 15,
            timePickerToBedDefault: '22:00',
            timePickerOutOfBedDefault: '07:00',
        },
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
            entries: [],
        },
    }
}

const sleepWindowStore = {
    namespaced: true,
    state: defaultState(),
    getters: {
        getField,

        activeWindowId(state: SleepWindowState): string {
            return state.activeWindowId;
        },
        activeWindow(state: SleepWindowState): SleepWindow | undefined {
            return state.windows.find((window: SleepWindow) => window.id === state.activeWindowId)
        },
        isFirstWindow(state: SleepWindowState): boolean {
            return state.windows.length === 1;
        },
        timeForNewWindow(state: SleepWindowState, getters: any, rootState: any, rootGetters: any): boolean {
            if (!state.activeWindow || !state.activeWindow.startDate) return false;

            const endDate = DateTime.fromISO(getters.endDate);
            const now = rootGetters.now;
            const nowDate = DateTime.fromISO(now).startOf('day');

            // Compare on DateTime object doesn't work when constructed as they are here, convert to ISO and compare instead
            return nowDate >= endDate;
        },
        endDate(state: SleepWindowState): string {
            if (!state.activeWindow || !state.activeWindow.startDate) return DateTime.local().toISODate();

            const endDate = DateTime.fromISO(state.activeWindow.startDate)
                .startOf('day')
                .plus({ 'days': state.config.days })
                .toISO();

            return endDate;
        },
        daysLeft(state: SleepWindowState, getters: any, rootState: any, rootGetters: any): number {
            if (!state.activeWindow || !state.activeWindow.startDate) return 0;

            const daysLeft = DateTime.fromISO(getters.endDate)
                .diff(DateTime.fromISO(rootGetters.now), 'days')
                .days;

            return Math.min(daysLeft, state.config.days);
        },
        activeWindowStr(state: SleepWindowState, getters: any, rootState: any, rootGetters: any): string {
            if (!state.activeWindow || !state.activeWindow.startDate) return '';

            function toStr(date: any): string{
                return isoToDayOfMonthShortMonth(date);
            }

            const now = DateTime.fromISO(rootGetters.now);
            const endDate = now.startOf('day');
            const startDate = DateTime.fromISO(state.activeWindow.startDate);
            const resultStr = `${toStr(startDate)} - ${toStr(endDate)}`;

            return resultStr;
        },
        datesToRegister(state: SleepWindowState, getters: any, rootState: any, rootGetters: any): string[] {
            if (!state.activeWindow || !state.activeWindow.startDate) return [];

            const now = rootGetters.now;
            const firstDate = DateTime.fromISO(DateTime.fromISO(state.activeWindow.startDate)
                .startOf('day')
                .toISODate())
                .plus({'days': 1});
            let lastDate = DateTime.fromISO(now).startOf('day');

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

        setConfig(state: SleepWindowState, config: SleepWindowConfig) {
            Object.assign(state.config, config);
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
        addNewWindow(state: SleepWindowState, window: SleepWindow) {
            state.windows.push(window);
            state.activeWindowId = window.id;
            state.activeWindow = window;
        },
        setActiveWindow(state: SleepWindowState, window: SleepWindow) {
            state.activeWindowId = window.id;
            state.activeWindow = window;
        },

        // Entries
        addSleepWindowEntry(state: SleepWindowState, entry: SleepWindowEntry) {
            if (!state.activeWindow) return;
            if (!state.activeWindow.entries) state.activeWindow.entries = [];

            if (entry.nightBefore <= state.activeWindow.startDate) return;

            const existingEntry = state.activeWindow.entries.find(e => e.nightBefore === entry.nightBefore);
            if (existingEntry) {
                Object.assign(existingEntry, entry);
            } else {
                state.activeWindow.entries.push(entry);
            }
        }
    },
    actions: {
        async setActiveWindow(context: any) {
            const activeWindowId = context.getters.activeWindowId;
            let activeWindow = context.getters.activeWindow;

            if (!activeWindowId || !activeWindow) {
                await context.dispatch('newWindow', {
                    inBed: '',
                    outOfBed: '',
                });

                return;
            }

            context.commit('setActiveWindow', activeWindow);
        },
        async newWindow(context: any, payload: any) {
            const now = context.rootGetters.now;

            const { inBed, outOfBed } = payload;
            const newWindow = {
                id: uuid.v4(),
                inBed,
                outOfBed,
                startDate: now,
                entries: [],
            }

            context.commit('addNewWindow', newWindow);
        },

        async load(context: any, contentIdentifiers: SleepWindowContentIdentifiers) {
            const { namespace, instanceId } = contentIdentifiers;

            // Check if instance is already loaded (need to wait for loading in case multiple calls from different places should be allowed)
            if (loadedInstance === instanceId) return;

            const apiContent = await contentService.getContent([namespace]) || {} as APIContent;
            const instanceData = apiContent[namespace];

            // No instance data to load
            const contentKey = `${sleepWindowContentKeyPrefix}${instanceId}`;
            if (!instanceData || !instanceData[contentKey]) {
                context.commit('resetState');
                await context.dispatch('setActiveWindow');
                eventBus.$emit('sleepWindowStoreLoaded');
                console.log(`No instance data found for instance: ${instanceId}`);
                return;
            }

            try {
                const state = JSON.parse(instanceData[contentKey]) as unknown as SleepWindowState;
                context.commit('updateEstimate', state.estimate || {
                    goesToBed: '',
                    goesOutOfBed: '',
                    awakeInBed: '',});
                context.commit('updateWindows', state.windows || []);
                context.commit('updateActiveWindowId', state.activeWindowId || '');
                await context.dispatch('setActiveWindow');

                console.log('Loaded sleep window state: ' + JSON.stringify(state));

            } catch (err) {
                console.log(`Failed to load sleep window data, err: ${err}`);
            }

            eventBus.$emit('sleepWindowStoreLoaded');
        },
        save: _.debounce(async (context: any, contentIdentifiers: SleepWindowContentIdentifiers) => {
            const { namespace, instanceId } = contentIdentifiers;

            const apiContent: APIContent = {};

            const stateToStore = JSON.parse(JSON.stringify(context.state)) as Partial<SleepWindowState>;
            delete stateToStore.activeWindow;
            delete stateToStore.config;

            const contentKey = `${sleepWindowContentKeyPrefix}${instanceId}`;
            apiContent[namespace] = {};
            apiContent[namespace][contentKey] = JSON.stringify(stateToStore);

            console.log(`Storing sleep window state: ${JSON.stringify(apiContent)}`);
            await contentService.putContent(apiContent);
        }, 500),
    }
};

export default sleepWindowStore;
