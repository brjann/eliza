// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';
import _ from 'lodash';

import eventBus from '../other/eventBus';
import contentService from '../services/contentService';
import { APIContent } from '../models';
import { ExposureSituation, ExposureState, ExposureContentIdentifiers } from '../models/exposureModels';

const contentKeyPrefix = '__exposure_';
let loadedInstance = '';

function defaultState(): ExposureState {
    return {
        pickedSituations: [],
    }
}

const exposureStore = {
    namespaced: true,
    state: defaultState(),
    getters: {
        getField,

    },
    mutations: {
        updateField,

        setPickedSituations(state: ExposureState, situations: ExposureSituation[]) {
            state.pickedSituations = [
                ...situations
            ];
        },
        updateSituation(state: ExposureState, situation: ExposureSituation) {
            const situationInStore = state.pickedSituations.find(s => s.description === situation.description);
            if (situationInStore) {
                situationInStore.exposures = situation.exposures;
            }
        },
        clear(state: ExposureState) {
            state.pickedSituations = [];
        }
    },
    actions: {
        load: _.debounce(async (context: any, contentIdentifiers: ExposureContentIdentifiers) => {
            const { namespace, instanceId } = contentIdentifiers;

            // Check if instance is already loaded (need to wait for loading in case multiple calls from different places should be allowed)
            if (loadedInstance === instanceId) return;

            const apiContent = await contentService.getContent([namespace]) || {} as APIContent;
            const instanceData = apiContent[namespace];

            // No instance data to load
            const contentKey = `${contentKeyPrefix}${instanceId}`;
            if (!instanceData || !instanceData[contentKey]) {
                console.log('New Exposure instance');

                context.commit('setPickedSituations', []);

                eventBus.$emit('exposureStoreLoaded');
                return;
            }

            try {
                const state = JSON.parse(instanceData[contentKey]) as unknown as ExposureState;

                context.commit('setPickedSituations', state.pickedSituations);

                console.log('Loaded Exposure state: ' + JSON.stringify(state));

            } catch (err) {
                console.log(`Failed to load Exposure data, err: ${err}`);
            }

            eventBus.$emit('exposureStoreLoaded');
        }, 500),
        save: _.debounce(async (context: any, contentIdentifiers: ExposureContentIdentifiers) => {
            const { namespace, instanceId } = contentIdentifiers;

            const apiContent: APIContent = {};

            const stateToStore = JSON.parse(JSON.stringify(context.state)) as ExposureState;

            const contentKey = `${contentKeyPrefix}${instanceId}`;
            apiContent[namespace] = {};
            apiContent[namespace][contentKey] = JSON.stringify(stateToStore);

            console.log(`Storing Exposure state: ${JSON.stringify(apiContent)}`);
            await contentService.putContent(apiContent);
        }, 500),
    }
};

export default exposureStore;
