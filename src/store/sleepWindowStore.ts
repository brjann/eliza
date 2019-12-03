import { SleepWindowState, SleepWindowDuration } from '../models/sleepWindowModels';

const state: SleepWindowState = {
    suggestedWindowDuration: { hours: 0, minutes: 0 },
};

const sleepWindowStore = {
    namespaced: true,
    state,
    getters: {

    },
    mutations: {
        storeSuggestedWindow(state: SleepWindowState, duration: SleepWindowDuration) {
            state.suggestedWindowDuration = duration;
        }
    },
    actions: {
        storeSuggestedWindow(context: any, duration: SleepWindowDuration) {
            context.commit('storeSuggestedWindow', duration);
        }
    }
};

export default sleepWindowStore;
