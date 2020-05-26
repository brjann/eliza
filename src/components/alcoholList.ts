//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import alcoholLimits from './alcoholLimits';
import { AlcoholWeekResult } from '../models/alcoholModels';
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
                                <th>Må</th>
                                <th>Ti</th>
                                <th>On</th>
                                <th>To</th>
                                <th>Fr</th>
                                <th>Lö</th>
                                <th>Sö</th>
                            </tr>
                            <tr>
                                <td>?</td>
                                <td>?</td>
                                <td>?</td>
                                <td>?</td>
                                <td>?</td>
                                <td>?</td>
                                <td>?</td>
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
    </div>
`;

type Data = {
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
        }
    },
    created() {
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
        onRegisterClick() {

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
    },
    computed: {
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
