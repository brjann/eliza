//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import subSection from './subSection';
import counter from './counter';
import datePicker from './datePicker';
import valueView from './valueView';
import alcoholLimits from './alcoholLimits';
import { AlcoholLimits, AlcoholGoal } from '../models/alcoholModels';
import { areLimitsNoDrinking, AlcoholLimitsValidationResult, validateLimits } from '../other/alcoholHelpers';
import { DateTime } from 'luxon';
import { DateDisplay } from '../models';

const template = `
    <div class="alcohol alcohol-configuration">
        <sub-section style="border-top: 0;">
            <p>{{ displayIntoText }}</p>

            <alcohol-limits class="pt-2"
                v-if="noDrinking"
                :title="labelLimitsTitle"
                :days-sober-label="labelLimitsDaysSober"
                :drinks-per-day-label="labelLimitsDrinksPerDay"
                :drinks-per-week-label="labelLimitsDrinksPerWeek"
            />
        </sub-section>

        <slot></slot>

        <div v-if="!noDrinking">
            <!-- Drinks per day -->
            <sub-section collapsable :class="{ 'invalid-input': !validationResult.drinksPerDay }">
                <template v-slot:headerSlot>
                    <div class="d-flex flex-grow-1 align-items-center justify-content-between mr-2">
                        <div class="pr-3">{{ labelDrinksPerDayTitle }}</div>
                        <value-view v-model="drinksPerDay" :pick-str="labelPick" />
                    </div>
                </template>

                <counter v-model="drinksPerDay" horizontal :min="0" :default="0" @input="onLimitsChange" class="my-4"/>
                <div>
                    {{ labelDrinksPerDayText }}
                </div>
            </sub-section>

            <!-- Drinks per week -->
            <sub-section collapsable :class="{ 'invalid-input': !validationResult.drinksPerWeek }">
                <template v-slot:headerSlot>
                    <div class="d-flex flex-grow-1 align-items-center justify-content-between mr-2">
                        <div class="pr-3">{{ labelDrinksPerWeekTitle }}</div>
                        <value-view v-model="drinksPerWeek" :pick-str="labelPick" />
                    </div>
                </template>

                <counter v-model="drinksPerWeek" horizontal :min="0" :default="0" @input="onLimitsChange" class="my-4"/>
                <div>
                    {{ labelDrinksPerWeekText }}
                </div>
            </sub-section>

            <!-- Sober days per week -->
            <sub-section collapsable :class="{ 'invalid-input': !validationResult.soberDaysPerWeek }">
                <template v-slot:headerSlot>
                    <div class="d-flex flex-grow-1 align-items-center justify-content-between mr-2">
                        <div class="pr-3">{{ labelSoberDaysPerWeekTitle }}</div>
                        <value-view v-model="soberDaysPerWeek" :pick-str="labelPick" />
                    </div>
                </template>

                <counter v-model="soberDaysPerWeek" horizontal :min="0" :max="7" :default="7" @input="onLimitsChange" class="my-4"/>
                <div>
                    {{ labelSoberDaysPerWeekText }}
                </div>
            </sub-section>
        </div>

        <!-- Start date -->
        <sub-section>
            <div>
                <strong>{{ labelStartDateTitle }}</strong>
            </div>
            <date-picker v-model="localStartDate" :dates="startDates" horizontal class="my-4"/>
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
    localStartDate: string,
    noDrinkingToManagedPopupSeen: boolean,
    validationResult: AlcoholLimitsValidationResult,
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
            default: 'Lättaste sättet att få en överblick är att börja med en måndag, välj därför om du vill börja registrera från och med måndag denna vecka eller nästa vecka.'
        },
        labelStartDateThisWeek: {
            type: String,
            default: 'Denna vecka ({})'
        },
        labelStartDateNextWeek: {
            type: String,
            default: 'Nästa vecka ({})'
        },
        labelPick: {
            type: String,
            default: 'välj'
        },
        labelIntoNoDrinking: {
            type: String,
            default: 'Du har valt att inte dricka alls de kommande veckorna'
        },
        labelIntroManagedDrinking: {
            type: String,
            default: 'Du ska nu få sätta dina egna gränser för din alkoholkonsumption'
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
    },
    template,
    data: (): Data => {
        return {
            soberDaysPerWeek: undefined,
            drinksPerDay: undefined,
            drinksPerWeek : undefined,
            localStartDate: '',
            noDrinkingToManagedPopupSeen: false,
            validationResult: {
                drinksPerDay: true,
                drinksPerWeek: true,
                soberDaysPerWeek: true,
            },
        }
    },
    created() {
        const thatAny = this as any;
        eventBus.$on('action_save', thatAny.onSave);
        eventBus.$on('alcoholStoreLoaded', thatAny.onAlcoholStoreLoaded);
        eventBus.$on('alcoholLimitsUpdated', thatAny.onAlcoholLimitsUpdated);
    },
    mounted() {
    },
    destroyed() {
        const thatAny = this as any;
        eventBus.$off('action_save', thatAny.onSave);
        eventBus.$off('alcoholStoreLoaded', thatAny.onAlcoholStoreLoaded);
        eventBus.$off('alcoholLimitsUpdated', thatAny.onAlcoholLimitsUpdated);
    },
    methods: {
        async onSave(data: any) {
            const that = this as unknown as Data;
            const thatAny = this as any;

            if (!data.sectionIndex || Number(data.sectionIndex) !== Number(thatAny.sectionIndex)) return;

            const limits: AlcoholLimits = {
                soberDaysPerWeek: that.soberDaysPerWeek,
                drinksPerWeek: that.drinksPerWeek,
                drinksPerDay: that.drinksPerDay,
            };

            that.validationResult = validateLimits(limits);
            if (Object.values(that.validationResult).includes(false)) {
                eventBus.$emit('setActiveSection', thatAny.sectionIndex);
                eventBus.$emit('action', 'popup', { popupid: 'alcohol_invalid_limits', sectionIndex: thatAny.sectionIndex });

                return;
            };

            eventBus.$emit('subSectionCollapse');
            thatAny.$store.commit('alcohol/setLimits', limits);
            thatAny.$store.commit('alcohol/updateGoal');
            thatAny.$store.commit('alcohol/setStartDate', that.localStartDate);
            thatAny.$store.dispatch('alcohol/updateWeekResults');
            thatAny.$store.dispatch('alcohol/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });
        },
        updateLimits() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            const limits: AlcoholLimits = thatAny.$store.getters['alcohol/limits'];

            that.soberDaysPerWeek = limits.soberDaysPerWeek;
            that.drinksPerWeek = limits.drinksPerWeek;
            that.drinksPerDay = limits.drinksPerDay;
        },
        onAlcoholStoreLoaded() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            that.localStartDate = thatAny.startDate || thatAny.now;

            this.updateLimits();
        },
        onAlcoholLimitsUpdated() {
            this.updateLimits();
        },
        onLimitsChange() {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const limit: AlcoholLimits = thatAny.$store.getters['alcohol/limits'];

            // Show popup if goal is no drinking and user changes limits from no drinking
            if (thatAny.goal === AlcoholGoal.NoDrinking && areLimitsNoDrinking(limit) && !that.noDrinkingToManagedPopupSeen) {
                eventBus.$emit('action', 'popup', { popupid: 'alcohol_limit_change_when_no_drinking_popup', sectionIndex: thatAny.sectionIndex });
                that.noDrinkingToManagedPopupSeen = true;
            }
        }
    },
    computed: {
        ...mapFields('alcohol', [
            'startDate',
        ]),
        now(): string {
            const thatAny = this as any;

            return thatAny.$store.getters['now'];
        },
        goal(): AlcoholGoal {
            const thatAny = this as any;

            return thatAny.$store.getters['alcohol/goal'];
        },
        noDrinking(): boolean {
            const thatAny = this as any;

            return thatAny.goal === AlcoholGoal.NoDrinking;
        },
        startDates(): DateDisplay[] {
            const thatAny = this as any;
            const now: string = thatAny.now;
            const thisMonday = DateTime.fromISO(now).startOf('week');
            const nextMonday = thisMonday.plus({ weeks: 1 });

            return [
                {
                    date: thisMonday.toISODate(),
                    display: thatAny.labelStartDateThisWeek
                },
                {
                    date: nextMonday.toISODate(),
                    display: thatAny.labelStartDateNextWeek
                },
            ];
        },
        displayIntoText(): string {
            const thatAny = this as any;
            const result = thatAny.noDrinking ? thatAny.labelIntoNoDrinking : thatAny.labelIntroManagedDrinking;

            return result;
        }
    },
    components: {
        alcoholLimits,
        subSection,
        counter,
        datePicker,
        valueView,
    },
};
