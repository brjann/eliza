//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import alcoholLimits from './alcoholLimits';
import { AlcoholWeekResult, AlcoholDayResult, AlcoholResult } from '../models/alcoholModels';
import { DateTime } from 'luxon';

const template = `
    <div class="alcohol alcohol-list">
        <button class="btn btn-block btn-primary" @click="onRegisterClick">{{ labelRegister }}</button>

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
                    <table class="alcohol-results">
                        <tbody>
                            <tr class="table-section">
                                <td colspan="7">{{ labelDrinksPerDay }}</td>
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
                            <tr>
                                <td v-for="day in week.dayResults">
                                    <div class="drinks-container d-flex align-items-center justify-content-center">
                                        <img v-if="isDayRegistered(day) && isDayGoalMet(day)" class="icon success" src="icons/successBlack.svg" />
                                        <img v-else-if="isDayRegistered(day) && !isDayGoalMet(day)" class="icon failure" src="icons/failureBlack.svg" />
                                        <span v-else-if="!isDayRegistrationRequired(day)"></span>
                                        <img v-else="!isDayRegistered(day)" src="icons/missingDay.svg" class="icon" />
                                    </div>
                                </td>
                            </tr>

                            <tr class="table-section">
                                <td colspan="5"><span>{{ labelDaysSober }}</span></td>
                                <td colspan="2"><span>-</span></td>
                            </tr>
                            <tr class="table-section">
                                <td colspan="5"><span>{{ labelDrinksPerWeek }}</span></td>
                                <td colspan="2"><span>-</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- NOW FEJKERI -->
        <div class="p-3 mt-5 mb-5" style="border: 2px solid red">
            <strong>Fejka dagens datum:</strong>
            <input :value="now" disabled/>
            <span class="cursor-pointer no-select" style="color: green; font-size:5rem;" @click="decFakeNow">&#xab</span>
            <span class="cursor-pointer no-select" style="color: green; font-size:5rem; float: right" @click="incFakeNow">&#xbb</span>
        </div>
    </div>
`;

type Data = {
    weekDays: string[]
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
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
    },
    template,
    data: (): Data => {
        return {
            weekDays: [ 'Må', 'Ti', 'On', 'To', 'Fr', 'Lö', 'Sö' ],
        }
    },
    created() {
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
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
            const weekStartStr = weekStart.toLocaleString({
                locale: 'sv-SE', day: 'numeric', month: 'short'
            });
            const weekEndStr = weekEnd.toLocaleString({
                locale: 'sv-SE', day: 'numeric', month: 'short'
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
    },
    computed: {
        ...mapFields(['fakeNow']),
        ...mapFields('alcohol', [
            'weekResults'
        ]),
        now() {
            const thatAny = this as any;

            return thatAny.$store.getters['now'];
        },
    },
    components: {
        alcoholLimits,
    },
};
