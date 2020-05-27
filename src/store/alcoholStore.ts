// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';
import { DateTime } from 'luxon';
import _ from 'lodash';

import eventBus from '../other/eventBus';
import contentService from '../services/contentService';
import { APIContent } from '../models';
import { AlcoholContentIdentifiers, AlcoholState, AlcoholGoal, AlcoholLimits, AlcoholEntry, AlcoholWeekResult, AlcoholDayResult, AlcoholResult } from '../models/alcoholModels';
import { areLimitsNoDrinking } from '../other/alcoholHelpers';

const contentKeyPrefix = '__alcohol_';
let loadedInstance = '';

function defaultState(): AlcoholState {
    return {
        goal: AlcoholGoal.Undefined,
        startDate: '',
        limits: {
            soberDaysPerWeek: undefined,
            drinksPerDay: undefined,
            drinksPerWeek: undefined,
        },
        entries: [],
        weekResults: [],
    }
}

const alcoholStore = {
    namespaced: true,
    state: defaultState(),
    getters: {
        getField,

        goal(state: AlcoholState): AlcoholGoal {
            return state.goal;
        },
        limits(state: AlcoholState): AlcoholLimits | undefined {
            return state.limits;
        },
        entries(state: AlcoholState): AlcoholEntry[] {
            return state.entries;
        },
        startDate(state: AlcoholState): string {
            return state.startDate;
        },
    },
    mutations: {
        updateField,

        setGoal(state: AlcoholState, goal: AlcoholGoal) {
            state.goal = goal;
        },
        setLimits(state: AlcoholState, limits: AlcoholLimits) {
            state.limits = limits;
            eventBus.$emit('alcoholLimitsUpdated');
        },
        setStartDate(state: AlcoholState, startDate: string) {
            state.startDate = startDate;
        },
        setEntries(state: AlcoholState, entries: AlcoholEntry[]) {
            state.entries = entries;
        },
        addPeriod(state: AlcoholState, entry: AlcoholEntry) {
            state.entries.push(entry);
        },
        updateGoal(state: AlcoholState) {
            const limits = state.limits;
            if (limits.soberDaysPerWeek === undefined || limits.drinksPerDay === undefined || limits.drinksPerWeek === undefined) {
                state.goal = AlcoholGoal.Undefined;
            } else if (areLimitsNoDrinking(limits)) {
                state.goal = AlcoholGoal.NoDrinking;
            } else {
                state.goal = AlcoholGoal.ManagedDrinking;
            }
        },
    },
    actions: {
        async updateWeekResults(context: any) {
            const state: AlcoholState = context.state;
            if (!state.startDate) return;

            const result: AlcoholWeekResult[] = [];
            const now = DateTime.fromISO(context.rootGetters.now);
            const start = DateTime.fromISO(state.startDate);

            // Go through all weeks from start week to today
            const firstMonday = start.startOf('week');
            let weekStart = firstMonday;
            while (weekStart <= now) {
                const weekResult: AlcoholWeekResult = {
                    weekStart: weekStart.toISODate(),
                    dayResults: []
                };

                // Go through each day of the week
                for (let day = weekStart; day < weekStart.plus({ days: 7 }); day = day.plus({ days: 1 })) {
                    const isoDay = day.toISODate();
                    const dayResult: AlcoholDayResult = {
                        date: isoDay,
                        drinks: 0,
                        result: AlcoholResult.Unregistered
                    };

                    const entry = state.entries.find(e => e.date === isoDay);
                    if (day < start) {
                        dayResult.result = AlcoholResult.UnregisteredBeforeStart;
                    } else if (day > now) {
                        dayResult.result = AlcoholResult.UnregisteredInFuture;
                    } else if (!entry || entry.drinks === undefined) {
                        dayResult.result = AlcoholResult.Unregistered;
                    } else {
                        dayResult.drinks = entry.drinks;
                        dayResult.result = (entry.drinks > (state.limits.drinksPerDay || 0)) ? AlcoholResult.GoalNotMet : AlcoholResult.GoalMet;
                    }

                    weekResult.dayResults.push(dayResult);
                }

                result.push(weekResult);
                weekStart = weekStart.plus({weeks: 1});
            }

            context.state.weekResults = result.reverse();
        },
        async datesToRegister(context: any): Promise<string[]> {
            const state: AlcoholState = context.state;
            if (!state.startDate) return [];

            const result: string[] = [];

            const now = DateTime.fromISO(context.rootGetters.now);
            let date =  DateTime.fromISO(state.startDate);
            while (date <= now) {
                const isoDate = date.toISODate();
                if (!state.entries.find(d => d.date === isoDate)) {
                    result.push(isoDate);
                }
                date = date.plus({ days: 1 });
            }

            return result;
        },
        async register(context: any, entries: AlcoholEntry[]) {
            const state: AlcoholState = context.state;

            for (const entry of entries) {
                const existingIndex = state.entries.findIndex(e => e.date === entry.date);
                if (existingIndex !== -1) {
                    state.entries[existingIndex] = entry;
                } else {
                    state.entries.push(entry);
                }
            }

            context.dispatch('updateWeekResults');
        },
        load: _.debounce(async (context: any, contentIdentifiers: AlcoholContentIdentifiers) => {
            const { namespace, instanceId } = contentIdentifiers;

            // Check if instance is already loaded (need to wait for loading in case multiple calls from different places should be allowed)
            if (loadedInstance === instanceId) return;

            const apiContent = await contentService.getContent([namespace]) || {} as APIContent;
            const instanceData = apiContent[namespace];

            let goal = AlcoholGoal.Undefined;
            let startDate = '';
            let entries: AlcoholEntry[] = [];
            let limits: AlcoholLimits = {};

            // No instance data to load
            const contentKey = `${contentKeyPrefix}${instanceId}`;
            if (!instanceData || !instanceData[contentKey]) {
                console.log('New Alcohol instance');
            } else {
                try {
                    const state = JSON.parse(instanceData[contentKey]) as unknown as AlcoholState;

                    goal = state.goal;
                    startDate = state.startDate;
                    limits = state.limits;
                    entries = state.entries;

                    console.log('Loaded Alcohol state: ' + JSON.stringify(state));

                } catch (err) {
                    console.log(`Failed to load Alcohol data, err: ${err}`);
                }
            }

            context.commit('setGoal', goal);
            context.commit('setStartDate', startDate);
            context.commit('setEntries', entries);
            context.commit('setLimits', limits);

            await context.dispatch('updateWeekResults');

            eventBus.$emit('alcoholStoreLoaded');
        }, 500),
        save: _.debounce(async (context: any, contentIdentifiers: AlcoholContentIdentifiers) => {
            const { namespace, instanceId } = contentIdentifiers;

            const apiContent: APIContent = {};

            const stateToStore = JSON.parse(JSON.stringify(context.state)) as AlcoholState;
            delete stateToStore.weekResults;

            const contentKey = `${contentKeyPrefix}${instanceId}`;
            apiContent[namespace] = {};
            apiContent[namespace][contentKey] = JSON.stringify(stateToStore);

            console.log(`Storing Alcohol state: ${JSON.stringify(apiContent)}`);
            await contentService.putContent(apiContent);
        }, 500),
    }
};

export default alcoholStore;
