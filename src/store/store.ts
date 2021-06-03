import Vue from 'vue';
import Vuex from 'vuex';
import { DateTime } from 'luxon';

// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';

import modulesService from '../services/modulesService';
import bassApi from '../services/bassApi';
import sleepWindowStore from './sleepWindowStore';
import problemSolvingStore from './problemSolvingStore';
import exposureStore from './exposureStore';
import alcoholStore from './alcoholStore';
import journalStore from './journalStore';
import { AppState, WorksheetOverview, WorksheetDetails, TreatmentInfo, AppMode } from '../models';

Vue.use(Vuex);

function getDefaultState(): AppState {
    return {
        loaded: false,
        mode: AppMode.Normal,
        activeExerciseType: '',
        specialContent: {
            myPage: null,
        },
        treatmentInfo: {
            startDate: '',
            endDate: '',
            lastLoginDate: '',
            limitedAccess: false,
            messaging: false,
            newMessage: false,
            sendMessages: false,
        },
        privacyNoticeHtml: '',
        fakeNow: DateTime.local().toISODate(),
        useFakeNow: false,
        isProfileMenuActive: false,
        numberOfNewMessages: 0,
    }
}

const store = new Vuex.Store({
    modules: {
        sleepWindow: sleepWindowStore,
        problemSolving: problemSolvingStore,
        exposure: exposureStore,
        alcohol: alcoholStore,
        journal: journalStore,
    },
    state: getDefaultState(),
    getters: {
        getField,

        now(state: AppState): string {
            if (state.useFakeNow) {
                return state.fakeNow;
            } else {
                return DateTime.local().toISODate();
            }
        },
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
        updatePrivacyNoticeHtml(state: AppState, notice: string) {
            state.privacyNoticeHtml = notice;
        },
        updateUseFakeNow(state: AppState, useFakeNow: boolean) {
            state.useFakeNow = useFakeNow;
        },
        updateNumberOfNewMessages(state: AppState, newMessages: number) {
            state.numberOfNewMessages = newMessages;
        },
    },
    actions: {
        async load(context: any) {
            if (context.state.loaded) return;

            const [specialModules, treatmentInfo, privacyNotice] = await Promise.all([
                modulesService.getAll({ tags: ['eliza-special-content'] }),
                bassApi.getTreatmentInfo(),
                bassApi.getPrivacyNoticeHtml(),
                context.dispatch('loadNewMessages'),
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

            // Privacy notice
            context.commit('updatePrivacyNoticeHtml', privacyNotice);

            context.commit('updateLoaded', true);
        },
        async loadTreatmentInfo(context: any) {
            const treatmentInfo = await bassApi.getTreatmentInfo();

            context.commit('updateTreatmentInfo', treatmentInfo);
        },
        async loadNewMessages(context: any) {
            const messages = await bassApi.getMessages();
            const numberOfNewMessages = messages.reduce((sum, message) => {
                const newSum = message.unread ? sum + 1 : sum;

                return newSum;
            }, 0);

            context.commit('updateNumberOfNewMessages', numberOfNewMessages);
        },
    }
});

export default store;
