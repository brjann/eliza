import Vue from 'vue';
import Vuex from 'vuex';

// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';

import sleepWindowStore from './sleepWindowStore';
import problemSolvingStore from './problemSolvingStore';

Vue.use(Vuex);

const store = new Vuex.Store({
    modules: {
        sleepWindow: sleepWindowStore,
        problemSolving: problemSolvingStore,
    },
    state: {
        activeExerciseType: '',
    },
    getters: {
        getField,
    },
    mutations: {
        updateField,
    }
});

export default store;
