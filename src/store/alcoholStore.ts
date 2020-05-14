// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';
import { DateTime } from 'luxon';
import uuid from 'uuid';
import _ from 'lodash';

import eventBus from '../other/eventBus';
import contentService from '../services/contentService';
import { APIContent } from '../models';
import { AlcoholContentIdentifiers, AlcoholState, AlcoholPeriod, AlcoholLimits } from '../models/alcoholModels';

const contentKeyPrefix = '__alcohol_';
let loadedInstance = '';

function defaultState(): AlcoholState {
    return {
        periods: [],
        activePeriodId: '',
        limits: {
            soberDaysPerWeek: 7,
            drinksPerWeek: 0,
            drinksPerDay: 0,
        },
        startRegisterDate: '',
        activePeriod: {
            id: '',
            startDate: '',
            startRegisterDate: '',
            endDate: '',
            limits: {
                soberDaysPerWeek: 7,
                drinksPerWeek: 0,
                drinksPerDay: 0,
            },
            entries: [],
        },
        fakeNow: DateTime.local().toISODate(),
    }
}

const alcoholStore = {
    namespaced: true,
    state: defaultState(),
    getters: {
        getField,

        now(state: AlcoholState): string {
            // TODO: return DateTime.local().toISODate();
            return state.fakeNow;
        },
        activePeriodId(state: AlcoholState): string {
            return state.activePeriodId;
        },
        findPeriodById(state: AlcoholState, id: string): AlcoholPeriod | undefined {
            return state.periods.find((period: AlcoholPeriod) => period.id === id);
        },
        limits(state: AlcoholState): AlcoholLimits {
            return state.limits;
        },
        periods(state: AlcoholState): AlcoholPeriod[] {
            return state.periods;
        },
        startRegisterDate(state: AlcoholState): string {
            return state.startRegisterDate;
        },
    },
    mutations: {
        updateField,

        setPeriods(state: AlcoholState, periods: AlcoholPeriod[]) {
            state.periods = periods;
        },
        setLimits(state: AlcoholState, limits: AlcoholLimits) {
            state.limits = limits;
        },
        setStartRegisterDate(state: AlcoholState, startRegisterDate: string) {
            state.startRegisterDate = startRegisterDate;
        },
        setActivePeriodId(state: AlcoholState, id: string) {
            state.activePeriodId = id;
        },
        setActivePeriod(state: AlcoholState, period: AlcoholPeriod) {
            state.activePeriod = period;
        },
        addPeriod(state: AlcoholState, period: AlcoholPeriod) {
            state.periods.push(period);
        },
    },
    actions: {
        async setActivePeriod(context: any) {
            const activePeriodId = context.getters('activePeriodId');

            let activePeriod = context.getters('findPeriodById', activePeriodId);

            if (!activePeriodId || !activePeriod) {
                activePeriod = await context.dispatch('addNewPeriod');
                console.log(`No active alcohol period, created a new one: ${JSON.stringify(activePeriod)}`);

                context.commit('setActivePeriodId', activePeriod.id);
            }

            context.commit('setActivePeriod', activePeriod);
        },
        async addNewPeriod(context: any): Promise<AlcoholPeriod> {
            const now = context.getters('now');
            const limits = context.getters('limits');
            const periods: AlcoholPeriod[] = context.getters('periods');
            const firstStartRegisterDate = context.getters('startRegisterDate');

            // TODO: Look at end date in previous period or use todays date?
            const startDate = now;
            const startRegisterDate = periods.length ? now : firstStartRegisterDate;

            const period: AlcoholPeriod = {
                id: uuid.v4(),
                startDate: startDate,
                startRegisterDate,
                endDate: DateTime.fromISO(startDate).plus({ days: 6 }).toISODate(),
                limits: JSON.parse(JSON.stringify(limits)),
                entries: [],
            }

            context.commit('addPeriod', period);

            return period;
        },
        load: _.debounce(async (context: any, contentIdentifiers: AlcoholContentIdentifiers) => {
            const { namespace, instanceId } = contentIdentifiers;

            // Check if instance is already loaded (need to wait for loading in case multiple calls from different places should be allowed)
            if (loadedInstance === instanceId) return;

            const apiContent = await contentService.getContent([namespace]) || {} as APIContent;
            const instanceData = apiContent[namespace];

            // No instance data to load
            const contentKey = `${contentKeyPrefix}${instanceId}`;
            if (!instanceData || !instanceData[contentKey]) {
                console.log('New Alcohol instance');

                context.commit('setPeriods', []);
                await context.dispatch('setActivePeriod');

                eventBus.$emit('alcoholStoreLoaded');
                return;
            }

            try {
                const state = JSON.parse(instanceData[contentKey]) as unknown as AlcoholState;

                context.commit('setPeriods', state.periods);
                await context.dispatch('setActivePeriod');

                console.log('Loaded Alcohol state: ' + JSON.stringify(state));

            } catch (err) {
                console.log(`Failed to load Alcohol data, err: ${err}`);
            }

            eventBus.$emit('alcoholStoreLoaded');
        }, 500),
        save: _.debounce(async (context: any, contentIdentifiers: AlcoholContentIdentifiers) => {
            const { namespace, instanceId } = contentIdentifiers;

            const apiContent: APIContent = {};

            const stateToStore = JSON.parse(JSON.stringify(context.state)) as AlcoholState;
            delete stateToStore.activePeriod;
            delete stateToStore.fakeNow;

            const contentKey = `${contentKeyPrefix}${instanceId}`;
            apiContent[namespace] = {};
            apiContent[namespace][contentKey] = JSON.stringify(stateToStore);

            console.log(`Storing Exposure state: ${JSON.stringify(apiContent)}`);
            await contentService.putContent(apiContent);
        }, 500),
    }
};

export default alcoholStore;
