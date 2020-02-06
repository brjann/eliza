import Vue from 'vue';
import Vuex from 'vuex';

import sleepWindowStore from './sleepWindowStore';
import problemSolvingStore from './problemSolvingStore';

Vue.use(Vuex);

const store = new Vuex.Store({
    modules: {
        sleepWindow: sleepWindowStore,
        problemSolving: problemSolvingStore,
    }
});

export default store;
