import Vue from 'vue';
import Vuex from 'vuex';

// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';

import modulesService from '../services/modulesService';
import sleepWindowStore from './sleepWindowStore';
import problemSolvingStore from './problemSolvingStore';
import { AppState, WorksheetOverview, WorksheetDetails } from '../models';

Vue.use(Vuex);

function getDefaultState(): AppState {
    return {
        loaded: false,
        activeExerciseType: '',
        specialContent: {
            myPage: null,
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
        }
    },
    actions: {
        async load(context: any) {
            if (context.state.loaded) return;

            const specialModules = await modulesService.getAll(['eliza-special-content']);

            // Only look for one special module
            if (specialModules.length < 1) {
                console.log('No special content module found');
                return;
            }

            const specialModule = specialModules[0];

            console.log('Loaded special content module: ' + JSON.stringify(specialModule, undefined, 4));

            // Set My Page content
            const myPageWs = specialModule.worksheets.find(ws => ws.tags.includes('my-page'));
            context.commit('updateMyPage', myPageWs || null);

            context.commit('updateLoaded', true);
        }
    }
});

export default store;
