import Vue from 'vue';
import Vuex from 'vuex';

import sleepWindowStore from './sleepWindowStore';

Vue.use(Vuex);

const store = new Vuex.Store({
    modules: {
        sleepWindow: sleepWindowStore,
    }
});

export default store;
