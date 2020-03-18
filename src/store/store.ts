import Vue from 'vue';
import Vuex from 'vuex';

// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';

import modulesService from '../services/modulesService';
import bassApi from '../services/bassApi';
import sleepWindowStore from './sleepWindowStore';
import problemSolvingStore from './problemSolvingStore';
import { AppState, WorksheetOverview, WorksheetDetails, TreatmentInfo } from '../models';

Vue.use(Vuex);

function getDefaultState(): AppState {
    return {
        loaded: false,
        activeExerciseType: '',
        specialContent: {
            myPage: null,
        },
        treatmentInfo: {
            startDate: '',
            endDate: '',
            lastLoginDate: '',
        }
    }
}

const store = new Vuex.Store({
    modules: {
        sleepWindow: sleepWindowStore,
        problemSolving: problemSolvingStore,
    },
    state: getDefaultState(),
    getters: {
        getField,

        isSpecialContent: state => (ws: WorksheetDetails): boolean => {
            if (state.specialContent.myPage &&
                state.specialContent.myPage.moduleId === ws.moduleId &&
                state.specialContent.myPage.id === ws.id) {
                    return true;
                }

            return false;
        },
    },
    mutations: {
        updateField,

        updateLoaded(state: AppState, loaded: boolean) {
            state.loaded = loaded;
        },
        updateMyPage(state: AppState, ws: WorksheetOverview) {
            state.specialContent.myPage = ws;
        },
        updateTreatmentInfo(state: AppState, info: TreatmentInfo) {
            Object.assign(state.treatmentInfo, info);
        },
    },
    actions: {
        async load(context: any) {
            if (context.state.loaded) return;

            const [specialModules, treatmentInfo] = await Promise.all([
                await modulesService.getAll(['eliza-special-content']),
                await bassApi.getTreatmentInfo(),
            ]);

            // Special module content
            if (specialModules.length > 0) {
                const specialModule = specialModules[0];

                // Set My Page content
                const myPageWs = specialModule.worksheets.find(ws => ws.tags.includes('my-page'));
                context.commit('updateMyPage', myPageWs || null);
            }

            // Treatment info
            context.commit('updateTreatmentInfo', treatmentInfo);

            context.commit('updateLoaded', true);
        }
    }
});

export default store;
