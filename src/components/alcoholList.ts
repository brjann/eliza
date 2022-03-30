//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import alcoholEdit from './alcoholEdit';
import alcoholLimits from './alcoholLimits';
import alert from './alert';
import { AlcoholWeekResult, AlcoholDayResult, AlcoholResult, AlcoholEntry } from '../models/alcoholModels';
import { DateTime } from 'luxon';
import { TranslationKey } from '../models/translation';

const template = `
    <div class="alcohol alcohol-list">
        <alcohol-edit
            v-if="isInEditMode"
            @save="onEditSave"
            @cancel="onEditCancel"
            :labelStandardDrinksTitle="labelStandardDrinksTitle"
            :labelSaveButton="labelEditSaveButton"
            :labelCancelButton="labelEditCancelButton"
            :labelRegisteredDays="labelEditRegisteredDays"
        >
        </alcohol-edit>

        <div v-else>
            <div class="mb-5">
                <alert v-if="isBeforeStart" :title="labelBeforeStartTitle">
                    <p>{{ labelBeforeStartTextDisplay }}</p>
                </alert>

                <alert v-else-if="isDurationOver" :title="labelDurationOverTitleDisplay">
                    <p>{{ labelDurationOverText }}</p>
                    <button class="btn btn-block btn-primary" @click="onReviewExerciseClick">{{ labelReviewExercise }}</button>
                </alert>

                <alert v-else-if="!datesToRegister.length" :title="labelAllDaysRegisteredTitle">
                    <p>{{ labelAllDaysRegisteredText }}</p>
                </alert>

                <button v-else class="btn btn-block btn-primary" @click="onRegisterClick">{{ labelRegister }}</button>
            </div>

            <alcohol-limits class="pt-2"
                :title="labelLimitsTitle"
                :days-sober-label="labelLimitsDaysSober"
                :drinks-per-day-label="labelLimitsDrinksPerDay"
                :drinks-per-week-label="labelLimitsDrinksPerWeek"
            />

            <div class="alcohol-list-weeks">
                <div class="alcohol-list-week" v-for="week in weekResults">
                    <div>
                        <span class="title" v-html="weekTitleDisplay(week)"></span>
                    </div>

                    <div class="mt-2">
                        <table class="alcohol-results light-blue">
                            <tbody>
                                <!-- Drinks per day -->
                                <tr class="table-section">
                                    <td colspan="4">{{ labelDrinksPerDay }}</td>
                                    <td colspan="3">
                                        <div class="d-flex justify-content-end align-items-center">
                                            <div class="summary-icon" v-html="drinksPerDayresultIconHtml(week.dayResults)"></div>
                                        </div>
                                    </td>
                                </tr>

                                <tr>
                                    <th v-for="(day, index) in week.dayResults" class="text-center" :class="{ registered: isDayRegistered(day) }">
                                        <span>{{ weekDays[index] }}</span>
                                    </th>
                                </tr>

                                <tr>
                                    <td v-for="day in week.dayResults" class="drinks text-center">
                                        <div class="drinks-container d-flex align-items-center justify-content-center">
                                            <span v-if="isDayRegistered(day)">{{ drinksDisplay(day) }}</span>
                                            <span v-else-if="!isDayRegistrationRequired(day)"></span>
                                            <img v-else src="icons/missingDay.svg" class="icon" />
                                        </div>
                                    </td>
                                </tr>

                                <tr class="no-bottom-border">
                                    <td v-for="day in week.dayResults">
                                        <div class="drinks-container d-flex align-items-center justify-content-center">
                                            <img v-if="isDayRegistered(day) && isDayGoalMet(day)" class="icon success" src="icons/successBlack.svg" />
                                            <img v-else-if="isDayRegistered(day) && !isDayGoalMet(day)" class="icon failure" src="icons/failureBlack.svg" />
                                            <span v-else-if="!isDayRegistrationRequired(day)"></span>
                                            <img v-else="!isDayRegistered(day)" src="icons/missingDay.svg" class="icon" />
                                        </div>
                                    </td>
                                </tr>

                                <!-- Drinks / week -->
                                <tr class="table-section">
                                    <td colspan="4"><span>{{ labelDrinksPerWeek }}</span></td>
                                    <td colspan="3">
                                        <div class="d-flex justify-content-end align-items-center">
                                            <div class="d-flex align-items-center">
                                                <span class="summary">{{ drinksPerWeekDisplay(week) }}</span>
                                                <div v-if="resultIconHtml(week.drinksPerWeekResult)" class="summary-icon ml-3" v-html="resultIconHtml(week.drinksPerWeekResult)"></div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>

                                <!-- Days sober -->
                                <tr class="table-section">
                                    <td colspan="4"><span>{{ labelDaysSober }}</span></td>
                                    <td colspan="3">
                                        <div class="d-flex justify-content-end align-items-center">
                                            <div class="d-flex align-items-center">
                                                <span class="summary">{{ soberDaysDisplay(week) }}</span>
                                                <div v-if="resultIconHtml(week.daysSoberResult)" class="summary-icon ml-3" v-html="resultIconHtml(week.daysSoberResult)"></div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- NOW FEJKERI -->
            <div v-if="useFakeNow" class="p-3 mt-5 mb-5" style="border: 2px solid red">
                <strong>Fejka dagens datum:</strong>
                <input :value="now" disabled/>
                <span class="cursor-pointer no-select" style="color: green; font-size:5rem;" @click="decFakeNow">&#xab</span>
                <span class="cursor-pointer no-select" style="color: green; font-size:5rem; float: right" @click="incFakeNow">&#xbb</span>
            </div>
        </div>
    </div>
`;

type Data = {
    isInEditMode: boolean,
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        durationWeeks: {
            type: String,
            default: '4'
        },
        labelRegister: {
            type: String,
            default: 'Registrera enheter',
        },
        labelLimitsTitle: {
            type: String,
            default: 'Mina egna gränser per vecka'
        },
        labelLimitsDaysSober: {
            type: String,
            default: 'Dagar utan alkohol'
        },
        labelLimitsDrinksPerDay: {
            type: String,
            default: 'Max glas / dag'
        },
        labelLimitsDrinksPerWeek: {
            type: String,
            default: 'Max glas / vecka'
        },
        labelWeek: {
            type: String,
            default: 'Vecka'
        },
        labelDrinksPerDay: {
            type: String,
            default: 'Glas / dag'
        },
        labelDrinksPerWeek: {
            type: String,
            default: 'Glas / vecka'
        },
        labelDaysSober: {
            type: String,
            default: 'Dagar utan alkohol'
        },
        labelAllDaysRegisteredTitle: {
            type: String,
            default: 'Bra jobbat!'
        },
        labelAllDaysRegisteredText: {
            type: String,
            default: 'Nu har du registrerat all din alkoholkonsumtion fram till idag. Välkommen tillbaka imorgon för att registrera mer.'
        },
        labelDurationOverTitle: {
            type: String,
            default: 'Nu har du registrerat alkohol i {}!'
        },
        labelDurationOverText: {
            type: String,
            default: 'Prova gärna att göra nyckelövningen en gång till - då kan du prova med nya gränser för din alkoholkonsumtion.'
        },
        labelReviewExercise: {
            type: String,
            default: 'Utvärdera nyckelövning'
        },
        labelStandardDrinksTitle: {
            type: String,
            default: 'Vad är ett standardglas?'
        },
        labelEditSaveButton: {
            type: String,
            default: 'Spara'
        },
        labelEditCancelButton: {
            type: String,
            default: 'Avbryt'
        },
        labelEditRegisteredDays: {
            type: String,
            default: 'Registrerade dagar:'
        },
        labelBeforeStartTitle: {
            type: String,
            default: 'Bra jobbat!'
        },
        labelBeforeStartText: {
            type: String,
            default: 'Nu har du satt upp dina mål, välkommen tillbaka {} för att registrera din första dag.'
        },
        labelSummarPrefix: {
            type: String,
            default: 'Hittills'
        }
    },
    template,
    data: (): Data => {
        return {
            isInEditMode: false,
        }
    },
    created() {
        const thatAny = this as any;

        thatAny.durationWeeksStore = Number(thatAny.durationWeeks) || 4;

        eventBus.$on('sectionHeaderEditClick', thatAny.onSectionHeaderEditClick);
    },
    mounted() {
    },
    destroyed() {
        const thatAny = this as any;

        eventBus.$off('sectionHeaderEditClick', thatAny.onSectionHeaderEditClick);
    },
    methods: {
        onSectionHeaderEditClick() {
            const that = this as unknown as Data;

            that.isInEditMode = !that.isInEditMode;
        },
        decFakeNow() {
            const thatAny = this as any;
            const fakeNow = DateTime.fromISO(thatAny.fakeNow);

            thatAny.fakeNow = fakeNow.minus({'days': 1}).toISODate();
            thatAny.$store.dispatch('alcohol/updateWeekResults');
        },
        incFakeNow() {
            const thatAny = this as any;
            const fakeNow = DateTime.fromISO(thatAny.fakeNow);

            thatAny.fakeNow = fakeNow.plus({'days': 1}).toISODate();
            thatAny.$store.dispatch('alcohol/updateWeekResults');
        },
        onRegisterClick() {
            eventBus.$emit('alcoholRegister');
            eventBus.$emit('goto', {
                target: '<alcohol-register>'
            });
        },
        weekTitleDisplay(week: AlcoholWeekResult): string {
            const thatAny = this as any;
            const weekStart = DateTime.fromISO(week.weekStart);
            const weekNumber = weekStart.weekNumber;
            const weekEnd = weekStart.plus({ days: 6 });
            const locale = thatAny.$store.getters.getLocale();
            const weekStartStr = weekStart.toLocaleString({
                locale, day: 'numeric', month: 'short'
            });
            const weekEndStr = weekEnd.toLocaleString({
                locale, day: 'numeric', month: 'short'
            });

            return `<strong>${thatAny.labelWeek} ${weekNumber}.</strong> ${weekStartStr} - ${weekEndStr}`;
        },
        isDayRegistered(dayResult: AlcoholDayResult): boolean {
            return dayResult.result === AlcoholResult.GoalMet || dayResult.result === AlcoholResult.GoalNotMet;
        },
        isDayRegistrationRequired(dayResult: AlcoholDayResult): boolean {
            return dayResult.result === AlcoholResult.Unregistered;
        },
        isDayGoalMet(dayResult: AlcoholDayResult): boolean {
            return dayResult.result === AlcoholResult.GoalMet;
        },
        drinksDisplay(dayResult: AlcoholDayResult): string {
            if (this.isDayRegistered(dayResult)) {
                return dayResult.drinks.toString();
            } else {
                return ' ';
            }
        },
        soberDaysDisplay(weekResult: AlcoholWeekResult): string {
            const thatAny = this as any;
            const goal = thatAny.limits?.soberDaysPerWeek ?? 0;

            let prefix = '';
            if (weekResult.daysSoberResult !== AlcoholResult.GoalMet && weekResult.daysSoberResult !== AlcoholResult.GoalNotMet) {
                prefix = thatAny.labelSummarPrefix;
            }

            return `${prefix} ${weekResult.daysSober} st (${goal})`;
        },
        drinksPerWeekDisplay(weekResult: AlcoholWeekResult): string {
            const thatAny = this as any;
            const goal = thatAny.limits?.drinksPerWeek ?? 0;

            let prefix = '';
            if (weekResult.drinksPerWeekResult !== AlcoholResult.GoalMet && weekResult.drinksPerWeekResult !== AlcoholResult.GoalNotMet) {
                prefix = thatAny.labelSummarPrefix;
            }

            return `${prefix} ${weekResult.drinksPerWeek} st (${goal})`;
        },
        drinksPerDayresultIconHtml(result: AlcoholDayResult[]) {
            return this.resultIconHtml(result.map(x => x.result));
        },
        resultIconHtml(results: AlcoholResult | AlcoholResult[]): string {
            results = Array.isArray(results) ? results : [results];

            let accumulatedResult = AlcoholResult.GoalMet;
            for (const result of results) {
                if (result !== AlcoholResult.GoalMet && result !== AlcoholResult.GoalNotMet) {
                    return '';
                }

                if (result !== AlcoholResult.GoalMet) {
                    accumulatedResult = AlcoholResult.GoalNotMet;
                }
            }

            const fileName = accumulatedResult === AlcoholResult.GoalMet ? 'successBlack.svg' : 'failureBlack.svg';
            const iconClass = accumulatedResult === AlcoholResult.GoalMet ? 'success' : 'failure';
            const html = `<div class="d-flex icon-wrapper"><img src="icons/${fileName}" class="icon ${iconClass}" /></div>`

            return html;
        },
        onReviewExerciseClick() {
            eventBus.$emit('goto', { target: 'alcohol_review_section' });
        },
        async onEditSave(entries: AlcoholEntry[]) {
            const that = this as unknown as Data;
            const thatAny = this as any;

            that.isInEditMode = false;
            eventBus.$emit('sectionHeaderEditSetClicked', thatAny.sectionIndex, false);

            const entriesToSave = entries.filter(e => e.drinks !== undefined);
            thatAny.$store.commit('alcohol/setEntries', entriesToSave);
            thatAny.$store.dispatch('alcohol/updateWeekResults');
            await thatAny.$store.dispatch('alcohol/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });

            eventBus.$emit('saved');
        },
        onEditCancel() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            that.isInEditMode = false;
            eventBus.$emit('sectionHeaderEditSetClicked', thatAny.sectionIndex, false);
        },
    },
    computed: {
        ...mapFields([
            'fakeNow',
            'useFakeNow',
        ]),
        ...mapFields('alcohol', [
            'weekResults',
            'startDate',
            'entries',
            'limits'
        ]),
        ...mapFields('alcohol', {
            durationWeeksStore: 'durationWeeks',
        }),
        now(): string {
            const thatAny = this as any;

            return thatAny.$store.getters['now'];
        },
        datesToRegister(): string[] {
            const thatAny = this as any;
            const datesToRegister: string[] = thatAny.$store.getters['alcohol/datesToRegister'];

            return datesToRegister;
        },
        isDurationOver(): boolean {
            const thatAny = this as any;
            const isDurationOver = thatAny.$store.getters['alcohol/isDurationOver'];

            return isDurationOver && !thatAny.datesToRegister.length;
        },
        isBeforeStart(): boolean {
            const thatAny = this as any;
            const now: string = thatAny.now;
            const startDate: string = thatAny.startDate;

            const result = now < startDate;

            return result;
        },
        labelBeforeStartTextDisplay(): string {
            const thatAny = this as any;

            const startDate: string = thatAny.startDate;
            const locale = thatAny.$store.getters.getLocale();
            const dateStr = DateTime.fromISO(startDate).toLocaleString({ locale, weekday: 'short', day: 'numeric', month: 'short' });

            const template: string = thatAny.labelBeforeStartText;
            const result = template.replace('{}', dateStr);

            return result;
        },
        labelDurationOverTitleDisplay(): string {
            const thatAny = this as any;
            const numberMapping = [
                '',
                thatAny.$store.getters.getTranslation(TranslationKey.general_count_1_alt),
                thatAny.$store.getters.getTranslation(TranslationKey.general_count_2),
                thatAny.$store.getters.getTranslation(TranslationKey.general_count_3),
                thatAny.$store.getters.getTranslation(TranslationKey.general_count_4),
                thatAny.$store.getters.getTranslation(TranslationKey.general_count_5),
                thatAny.$store.getters.getTranslation(TranslationKey.general_count_6),
                thatAny.$store.getters.getTranslation(TranslationKey.general_count_7),
                thatAny.$store.getters.getTranslation(TranslationKey.general_count_8),
                thatAny.$store.getters.getTranslation(TranslationKey.general_count_9),
            ];
            const durationWeeks: number = Number(thatAny.durationWeeksStore) || 0;
            const durationStr = `${numberMapping[durationWeeks]?.toLowerCase() || durationWeeks} ${durationWeeks === 1 ? 'vecka' : 'veckor'}`;

            const template: string = thatAny.labelDurationOverTitle;
            const result = template.replace('{}', durationStr);

            return result;
        },
        weekDays(): string[] {
            const thatAny = this as any;

            return [
                thatAny.$store.getters.getTranslation(TranslationKey.general_MondayShort2),
                thatAny.$store.getters.getTranslation(TranslationKey.general_TuesdayShort2),
                thatAny.$store.getters.getTranslation(TranslationKey.general_WednesdayShort2),
                thatAny.$store.getters.getTranslation(TranslationKey.general_ThursdayShort2),
                thatAny.$store.getters.getTranslation(TranslationKey.general_FridayShort2),
                thatAny.$store.getters.getTranslation(TranslationKey.general_SaturdayShort2),
                thatAny.$store.getters.getTranslation(TranslationKey.general_SundayShort2),
            ];
        }
    },
    components: {
        alcoholEdit,
        alcoholLimits,
        alert,
    },
};
