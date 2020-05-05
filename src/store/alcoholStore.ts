// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';
import _ from 'lodash';

import eventBus from '../other/eventBus';
import contentService from '../services/contentService';
import { APIContent } from '../models';
import { AlcoholContentIdentifiers, AlcoholState, AlcoholPeriod } from '../models/alcoholModels';

const contentKeyPrefix = '__alcohol_';
let loadedInstance = '';

function defaultState(): AlcoholState {
    return {
        periods: [],
        activePeriodId: '',
        activePeriod: {
            startDate: '',
            endDate: '',
            entries: [],
        }
    }
}

const alcoholStore = {
    namespaced: true,
    state: defaultState(),
    getters: {
        getField,

    },
    mutations: {
        updateField,

        setActivePeriod(state: AlcoholState) {
            // TODO
        },
        setPeriods(state: AlcoholState, periods: AlcoholPeriod[]) {
            state.periods = periods;
        },
    },
    actions: {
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
                context.commit('setActivePeriod');

                eventBus.$emit('alcoholStoreLoaded');
                return;
            }

            try {
                const state = JSON.parse(instanceData[contentKey]) as unknown as AlcoholState;

                context.commit('setPeriods', state.periods);
                context.commit('setActivePeriod');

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

            const contentKey = `${contentKeyPrefix}${instanceId}`;
            apiContent[namespace] = {};
            apiContent[namespace][contentKey] = JSON.stringify(stateToStore);

            console.log(`Storing Exposure state: ${JSON.stringify(apiContent)}`);
            await contentService.putContent(apiContent);
        }, 500),
    }
};

export default alcoholStore;
