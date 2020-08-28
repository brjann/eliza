// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';
import { DateTime } from 'luxon';
import _ from 'lodash';

import eventBus from '../other/eventBus';
import contentService from '../services/contentService';
import { APIContent } from '../models';
import { ActivationContentIdentifiers, ActivationState, ActivationEntry } from '../models/activationModels';

const contentKeyPrefix = '__activation_';
let loadedInstance = '';

function defaultState(): ActivationState {
    return {
        startDate: '',
        entries: [],
    }
}

function calculateEndDate(dateInWeek: string): string {
    const durationWeeks: number = 1; // Always one week for now
    const startOfFirstWeek = DateTime.fromISO(dateInWeek).startOf('week');
    const endDate = startOfFirstWeek.plus({ weeks: durationWeeks }).minus({ days: 1 });

    return endDate.toISODate();
}

const activationStore = {
    namespaced: true,
    state: defaultState(),
    getters: {
        getField,

        startDate(state: ActivationState): string {
            return state.startDate;
        },
        endDate(state: ActivationState): string {
            if (!state.startDate) return '';

            return calculateEndDate(state.startDate);
        },
    },
    mutations: {
        updateField,

        setStartDate(state: ActivationState, startDate: string) {
            state.startDate = startDate;
        },
        setEntries(state: ActivationState, entries: ActivationEntry[]) {
            state.entries = entries;
        },
    },
    actions: {
        load: _.debounce(async (context: any, contentIdentifiers: ActivationContentIdentifiers) => {
            const { namespace, instanceId } = contentIdentifiers;

            // Check if instance is already loaded (need to wait for loading in case multiple calls from different places should be allowed)
            if (loadedInstance === instanceId) return;

            const apiContent = await contentService.getContent([namespace]) || {} as APIContent;
            const instanceData = apiContent[namespace];

            let startDate = '';
            let entries: ActivationEntry[] = [];

            // No instance data to load
            const contentKey = `${contentKeyPrefix}${instanceId}`;
            if (!instanceData || !instanceData[contentKey]) {
                console.log('New Activation instance');

                const now = DateTime.fromISO(context.rootGetters.now);
                const startOfWeek = now.startOf('week');
                const end = DateTime.fromISO(calculateEndDate(now.toISODate()));
                startDate = startOfWeek.toISODate();

                let date = startOfWeek;
                while (date <= end) {
                    const entry: ActivationEntry = {
                        date: date.toISODate(),
                        productive: '',
                        comfortable: '',
                        physical: '',
                        nothingProductive: false,
                        nothingComfortable: false,
                        nothingPhysical: false
                    };
                    entries.push(entry);
                    date = date.plus({ days: 1 });
                }
            } else {
                try {
                    const state = JSON.parse(instanceData[contentKey]) as unknown as ActivationState;

                    startDate = state.startDate;
                    entries = state.entries;

                    console.log('Loaded Activation state: ' + JSON.stringify(state));

                } catch (err) {
                    console.log(`Failed to load Activation data, err: ${err}`);
                }
            }

            context.commit('setStartDate', startDate);
            context.commit('setEntries', entries);

            eventBus.$emit('activationStoreLoaded');
        }, 500),
        save: _.debounce(async (context: any, contentIdentifiers: ActivationContentIdentifiers) => {
            const { namespace, instanceId } = contentIdentifiers;

            const apiContent: APIContent = {};

            const stateToStore = JSON.parse(JSON.stringify(context.state)) as ActivationState;

            const contentKey = `${contentKeyPrefix}${instanceId}`;
            apiContent[namespace] = {};
            apiContent[namespace][contentKey] = JSON.stringify(stateToStore);

            console.log(`Storing Activation state: ${JSON.stringify(apiContent)}`);
            await contentService.putContent(apiContent);
        }, 500),
    }
};

export default activationStore;
