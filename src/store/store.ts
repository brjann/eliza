import Vue from 'vue';
import Vuex from 'vuex';
import { DateTime } from 'luxon';

// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';

import modulesService from '../services/modulesService';
import bassApi from '../services/bassApi';
import sleepWindowStore from './sleepWindowStore';
import eventBus from '../other/eventBus';
import problemSolvingStore from './problemSolvingStore';
import exposureStore from './exposureStore';
import alcoholStore from './alcoholStore';
import journalStore from './journalStore';
import { AppState, WorksheetOverview, WorksheetDetails, TreatmentInfo, AppMode, Settings, AssessmentFeedbackQuestion, AssessmentFeedbackMapping, AssessmentFeedback } from '../models';
import { DefaultSettings } from './defaultSettings';
import worksheetsService from '../services/worksheetsService';
import { TranslationKey } from '../models/translation';
import { setStore } from '../other/utils';
import _ from 'lodash';
import { assembleAssessmentFeedback, getRankedValueByKey, getRankedValuesByKey } from '../other/assessmentFeedback';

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
        settings: DefaultSettings,
        assessmentFeedbacks: [],
        currentNamespace: '',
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
        getLocale: state => (): string => {
            if (state.settings.language === 'en') {
                return 'en-US';
            }

            return 'sv-SE'
        },
        getTranslation: state => (key: TranslationKey): string => {
            try {
                const { language, translations } = state.settings;
                const translated = translations[key][language] ?? translations[key]['sv']; // Fallback to sv if translation is not available
                return translated;
            } catch (_err) {
                const err = _err as Error;
                throw new Error(`Failed to get translation for key: "${key}", err: ${err.message}`);
            }
        },
        getAssessmentValue: state => (assessmentId: string, dataKey: string, dataIndex: string): string => {
            const assessment = state.assessmentFeedbacks.find(a => a.name === assessmentId);
            const indexAsRank = parseInt(dataIndex, 10) + 1;

            if (!assessment) {
                console.warn(`No assessment found with id: ${assessmentId}`);
                return '';
            }

            return getRankedValueByKey(assessment, indexAsRank, dataKey as keyof AssessmentFeedbackQuestion);
        },
        getAssessmentValues: state => (assessmentId: string, dataKey: string, dataIndexLow: string, dataIndexHigh: string): string[] => {
            const assessment = state.assessmentFeedbacks.find(a => a.name === assessmentId);
            const indexLowAsRank = parseInt(dataIndexLow, 10) + 1;
            const indexHighAsRank = parseInt(dataIndexHigh, 10) + 1;

            if (!assessment) {
                console.warn(`No assessment found with id: ${assessmentId}`);
                return [];
            }

            if (!dataKey) {
                console.warn(`No data key provided for assessment: ${assessmentId}`);
                return [];
            }

            if (indexLowAsRank < 1) {
                console.warn(`Invalid data index low: ${dataIndexLow} for assessment: ${assessmentId}`);
                return [];
            }

            if (indexHighAsRank < 1) {
                console.warn(`Invalid data index high: ${dataIndexHigh} for assessment: ${assessmentId}`);
                return [];
            }

            if (indexLowAsRank > assessment.questions.length) {
                console.warn(`Data index low: ${dataIndexLow} exceeds number of questions in assessment: ${assessmentId}`);
                return [];
            }

            if (indexHighAsRank > assessment.questions.length) {
                console.warn(`Data index high: ${dataIndexHigh} exceeds number of questions in assessment: ${assessmentId}`);
                return [];
            }

            if (indexLowAsRank > indexHighAsRank) {
                console.warn(`Data index low: ${dataIndexLow} is greater than data index high: ${dataIndexHigh} for assessment: ${assessmentId}`);
                return [];
            }

            if (!assessment.questions?.[0].hasOwnProperty(dataKey)) {
                console.warn(`Data key: ${dataKey} does not exist in assessment: ${assessmentId}`);
                return [];
            }

            return getRankedValuesByKey(assessment, indexLowAsRank, indexHighAsRank, dataKey as keyof typeof assessment.questions[0]);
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
        updateSettings(state: AppState, settings: Settings) {
            state.settings = settings;
        },
        updateAssessmentFeedback(state: AppState, feedback: AssessmentFeedback) {
            state.assessmentFeedbacks.push(feedback);
            eventBus.$emit('assessmentFeedbackUpdated', feedback);
        },
        updateCurrentNamespace(state: AppState, namespace: string) {
            state.currentNamespace = namespace;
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

                // Set Eliza settings
                const settingsWsInfo = specialModule.worksheets.find(ws => ws.tags.includes('eliza-settings'));
                if (settingsWsInfo) {
                    try {
                        const settingsWs = await worksheetsService.getById(settingsWsInfo.moduleId, settingsWsInfo.id);
                        const settingsFromWs = JSON.parse(settingsWs.text);
                        const settings = { ...DefaultSettings };
                        _.merge(settings, settingsFromWs);
                        context.commit('updateSettings', settings);
                        // console.log(`Updated settings from BASS: ${JSON.stringify(settings, undefined, 2)}`);
                    } catch (_err) {
                        const err = _err as Error;
                        console.error(`Failed get settings from worksheet with tag "eliza-settings", err: ${err.message}`);
                    }
                }

                // Load assessment feedback maps
                const assessmentWsMappings = specialModule.worksheets.filter(ws => ws.tags.includes('eliza-assessment-mapping'));
                if (assessmentWsMappings && assessmentWsMappings.length) {
                    for (const assessmentFeedbackWsInfo of assessmentWsMappings) {
                        try {
                            const assessmentFeedbackWs = await worksheetsService.getById(assessmentFeedbackWsInfo.moduleId, assessmentFeedbackWsInfo.id);
                            const mapping: AssessmentFeedbackMapping = JSON.parse(assessmentFeedbackWs.text);

                            context.dispatch('loadAssessmentFeedback', { mapping });
                        } catch (_err) {
                            const err = _err as Error;
                            console.error(`Failed get assessment feedback mapping from worksheet with tag "eliza-assessment-mapping", err: ${err.message}`);
                        }
                    }
                }
            }

            // Treatment info
            context.commit('updateTreatmentInfo', treatmentInfo);

            // Privacy notice
            context.commit('updatePrivacyNoticeHtml', privacyNotice);

            context.commit('updateLoaded', true);
        },
        async loadTreatmentInfo(context: any, payload: { isPoll: boolean }) {
            const treatmentInfo = await bassApi.getTreatmentInfo(payload);

            context.commit('updateTreatmentInfo', treatmentInfo);
        },
        async loadNewMessages(context: any, payload: { isPoll: boolean }) {
            const messages = await bassApi.getMessages(payload);
            const numberOfNewMessages = messages.reduce((sum, message) => {
                const newSum = message.unread ? sum + 1 : sum;

                return newSum;
            }, 0);

            context.commit('updateNumberOfNewMessages', numberOfNewMessages);
        },
        async loadAssessmentFeedback(context: any, payload: { mapping: AssessmentFeedbackMapping }) {
            const { mapping } = payload;
            const { assessmentLabel, instrumentId } = mapping;
            const feedbackResponse = await bassApi.getAssessmentFeedback(assessmentLabel, instrumentId);
            if (!feedbackResponse) {
                console.log(`No feedback response found for assessment: ${assessmentLabel}, instrument: ${instrumentId}`);
                return;
            }
            const feedback = assembleAssessmentFeedback(mapping, feedbackResponse);
            console.log(`Loaded assessment feedback for assessment: ${assessmentLabel}, instrument: ${instrumentId}`, feedback);
            context.commit('updateAssessmentFeedback', feedback);
        }
    }
});

setStore(store);

export default store;
