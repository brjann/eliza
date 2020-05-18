//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import subSection from './subSection';
import counter from './counter';
import datePicker from './datePicker';
import valueView from './valueView';
import { AlcoholLimits } from '../models/alcoholModels';

const template = `
    <div class="alcohol alcohol-configuration">
        <!-- Sober days per week -->
        <sub-section style="border-top: 0;" collapsable>
            <template v-slot:headerSlot>
                <div class="d-flex flex-grow-1 align-items-center justify-content-between mr-2">
                    <div>{{ labelSoberDaysPerWeekTitle }}</div>
                    <value-view v-model="soberDaysPerWeek" :pick-str="labelPick" />
                </div>
            </template>

            <counter v-model="soberDaysPerWeek" horizontal :min="0" :max="7" :default="7" class="my-4"/>
            <div>
                {{ labelSoberDaysPerWeekText }}
            </div>
        </sub-section>

        <!-- Drinks per day -->
        <sub-section collapsable>
            <template v-slot:headerSlot>
                <div class="d-flex flex-grow-1 align-items-center justify-content-between mr-2">
                    <div>{{ labelDrinksPerDayTitle }}</div>
                    <value-view v-model="drinksPerDay" :pick-str="labelPick" />
                </div>
            </template>

            <counter v-model="drinksPerDay" horizontal :min="0" :default="0" class="my-4"/>
            <div>
                {{ labelDrinksPerDayText }}
            </div>
        </sub-section>

        <!-- Drinks per week -->
        <sub-section collapsable>
            <template v-slot:headerSlot>
                <div class="d-flex flex-grow-1 align-items-center justify-content-between mr-2">
                    <div>{{ labelDrinksPerWeekTitle }}</div>
                    <value-view v-model="drinksPerWeek" :pick-str="labelPick" />
                </div>
            </template>

            <counter v-model="drinksPerWeek" horizontal :min="0" :default="0" class="my-4"/>
            <div>
                {{ labelDrinksPerWeekText }}
            </div>
        </sub-section>

        <!-- Start date -->
        <sub-section>
            <div>
                <strong>{{ labelStartDateTitle }}</strong>
            </div>
            <date-picker v-model="startDate" horizontal class="my-4"/>
            <div>
                {{ labelStartDateText }}
            </div>
        </sub-section>
    </div>
`;

type Data = {
    soberDaysPerWeek: number | undefined,
    drinksPerDay: number | undefined,
    drinksPerWeek: number | undefined,
    startDate: string,
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        labelSoberDaysPerWeekTitle: {
            type: String,
            default: 'Hur många dagar per vecka helt utan alkohol?'
        },
        labelSoberDaysPerWeekText: {
            type: String,
            default: 'Riskabel alkoholkonsumtion är om du dricker 14 eller fler glas per vecka om du är man eller 9 eller fler glas per vecka om du är kvinna. Att dricka sig berusad innebär också alltid en risk.'
        },
        labelDrinksPerDayTitle: {
            type: String,
            default: 'Hur många standardglas är max på en dag?'
        },
        labelDrinksPerDayText: {
            type: String,
            default: 'Om du dricker fler än 4 glas som man, flera än 3 glas som kvinna vid ett och samma tillfälle, eller om du har över 0,6 promille i blodet räknas det som berusning oavsett om du känner dig berusad eller inte. Om du dricker mindre än detta räknas det som måttlig alkoholkonsumtion.'
        },
        labelDrinksPerWeekTitle: {
            type: String,
            default: 'Hur många standardglas är max på en vecka?'
        },
        labelDrinksPerWeekText: {
            type: String,
            default: 'Riskabel alkoholkonsumtion är om du dricker 14 eller fler glas per vecka om du är man eller 9 eller fler glas per vecka om du är kvinna. Att dricka sig berusad innebär också alltid en risk.'
        },
        labelStartDateTitle: {
            type: String,
            default: 'Från när vill du börja registerara din alkoholkonsumtion?'
        },
        labelStartDateText: {
            type: String,
            default: 'Tänk på att lättaste sättet att få en överblick är att börja med en måndag!'
        },
        labelPick: {
            type: String,
            default: 'välj'
        },
    },
    template,
    data: (): Data => {
        return {
            soberDaysPerWeek: undefined,
            drinksPerDay: undefined,
            drinksPerWeek : undefined,
            startDate: '',
        }
    },
    created() {
        const thatAny = this as any;
        eventBus.$on('action_save', thatAny.onSave);
    },
    mounted() {
    },
    destroyed() {
        const thatAny = this as any;
        eventBus.$off('action_save', thatAny.onSave);
    },
    methods: {
        async onSave(data: any) {
            const that = this as unknown as Data;
            const thatAny = this as any;

            if (!data.sectionIndex || Number(data.sectionIndex) !== Number(thatAny.sectionIndex)) return;

            // TODO: Validation
            if (!that.soberDaysPerWeek || !that.drinksPerWeek || !that.drinksPerDay) return;

            const limits: AlcoholLimits = {
                soberDaysPerWeek: that.soberDaysPerWeek,
                drinksPerWeek: that.drinksPerWeek,
                drinksPerDay: that.drinksPerDay,
            };

            thatAny.$store.commit('alcohol/setLimits', limits);
            thatAny.$store.commit('alcohol/setStartRegisterDate', that.startDate);
            await thatAny.$store.dispatch('alcohol/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });
        },
    },
    computed: {
        ...mapFields('alcohol', [
        ]),
    },
    components: {
        subSection,
        counter,
        datePicker,
        valueView,
    },
};
