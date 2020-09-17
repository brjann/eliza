//@ts-ignore
import Vue from 'vue';
import { mapFields, mapMultiRowFields } from 'vuex-map-fields';
import { DateTime } from 'luxon';

import eventBus from '../other/eventBus';
import subSection from './subSection';
import checkbox from './checkbox';
import journalEntry from './journalEntry';
import { JournalEntry, JournalEntryTemplate, JournalDay, JournalWeek } from '../models/journalModels';
import { isoToShortWeekdayDateShortMonth, isoToDateShortMonth } from '../other/utils';

const template = `
    <div class="journal">
        <div v-for="week in journalWeeks" class="week">
            <!-- Headers -->
            <div class="headers d-flex flex-row justify-content-between">
                <span>{{ weekHeadersDisplay(week) }}</span>
                <div class="d-flex flex-row">
                    <span v-for="header in resultHeaders" class="mr-1">{{ header }}</span>
                </div>
            </div>

            <!-- Days -->
            <sub-section
                v-for="day in week.days"
                :key="day.date"
                collapsable
                class="entry with-card-padding"
                :disabled="isInTheFuture(day)"
                :id="dayId(day)"
                :start-expanded="isExpanded(day)"
            >
                <template v-slot:headerSlot>
                    <div class="day-header d-flex flex-grow-1 align-items-center justify-content-between mr-2">
                        <div>{{ dateDisplay(day.date) }}</div>
                        <div>
                            <div v-if="isInTheFuture(day)"></div>
                            <div v-else-if="hasNoEntryData(day) && isToday(day)">{{ labelPick }}</div>
                            <div v-else class="d-flex">
                                <div v-for="entry in day.entries">
                                    <div v-if="!hasEntryAnswer(entry)"><img v-if="showMissingDayIcon" class="icon status-icon" src="icons/missingDay.svg" /></div>
                                    <img v-else-if="hasPositiveEntryAnswer(entry)" class="icon status-icon success" src="icons/successBlack.svg" :title="entry.productive" />
                                    <div v-else><img v-if="showRegisteredNothingIcon" class="icon status-icon failure" src="icons/failureBlack.svg" /></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </template>

                <journal-entry
                    v-for="(entry, index) of journalEntryTemplates"
                    :key="day.date + '_' + index"
                    :date="day.date"
                    :index="index"
                    :entry-template="entry"
                    :content="day.entries[index].content"
                    @input="handleInput"
                >
                </journal-entry>

                <div class="mt-5">
                    <button class="btn btn-block btn-primary" @click="onSave(day)">{{ labelSaveButton }}</button>
                </div>
            </sub-section>
        </div>

        <!-- NOW FEJKERI -->
        <div v-if="useFakeNow" class="p-3 mt-5 mb-5" style="border: 2px solid red">
            <strong>Fejka dagens datum:</strong>
            <input :value="now" disabled/>
            <span class="cursor-pointer no-select" style="color: green; font-size:5rem;" @click="decFakeNow">&#xab</span>
            <span class="cursor-pointer no-select" style="color: green; font-size:5rem; float: right" @click="incFakeNow">&#xbb</span>
        </div>
    </div>
`;

type Data = {
    journalEntryTemplates: JournalEntryTemplate[],
    storeLoaded: boolean,
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        entryTemplates: String,
        weeks: {
            type: String,
            default: '1'
        },
        autoExpandCurrentDay: {
            type: Boolean,
            default: true,
        },
        displayTodayLabel: {
            type: Boolean,
            default: true
        },
        showMissingDayIcon: {
            type: Boolean,
            default: false
        },
        showRegisteredNothingIcon: {
            type: Boolean,
            default: false
        },
        labelWeekHeader: {
            type: String,
            default: 'Vecka {}'
        },
        labelSaveButton: {
            type: String,
            default: 'Spara'
        },
        labelPick: {
            type: String,
            default: 'Välj'
        },
        labelToday: {
            type: String,
            default: 'Idag {}'
        }
    },
    template,
    data: (): Data => {
        return {
            journalEntryTemplates: [],
            storeLoaded: false,
        }
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;

        eventBus.$on('journalStoreLoaded', thatAny.onJournalStoreLoaded);

        try {
            that.journalEntryTemplates = JSON.parse(thatAny.entryTemplates);
        } catch (err) {
            console.log(`Failed to parse journal entry templates, err: ${err}, data: ${thatAny.entryTemplates}`);
            return;
        }
    },
    mounted() {
    },
    destroyed() {
        const thatAny = this as any;

        eventBus.$off('journalStoreLoaded', thatAny.onJournalStoreLoaded);
    },
    methods: {
        async onJournalStoreLoaded() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            await thatAny.$store.dispatch('journal/setup', { entryTemplates: that.journalEntryTemplates, durationInWeeks: thatAny.weeks });

            that.storeLoaded = true;
        },
        decFakeNow() {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const fakeNow = DateTime.fromISO(thatAny.fakeNow);

            thatAny.fakeNow = fakeNow.minus({'days': 1}).toISODate();
            thatAny.$store.dispatch('journal/setup', { entryTemplates: that.journalEntryTemplates, durationInWeeks: thatAny.weeks });
        },
        incFakeNow() {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const fakeNow = DateTime.fromISO(thatAny.fakeNow);

            thatAny.fakeNow = fakeNow.plus({'days': 1}).toISODate();
            thatAny.$store.dispatch('journal/setup', { entryTemplates: that.journalEntryTemplates, durationInWeeks: thatAny.weeks });
        },
        async onSave(day: JournalDay)  {
            const thatAny = this as any;

            await thatAny.$store.dispatch('journal/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });

            eventBus.$emit('subSectionCollapse', this.dayId(day));
            eventBus.$emit('saved');
        },
        isToday(day: JournalDay): boolean {
            const thatAny = this as any;
            return day.date === thatAny.now;
        },
        isInTheFuture(day: JournalDay): boolean {
            const thatAny = this as any;
            return day.date > thatAny.now;
        },
        dateDisplay(isoDate: string): string {
            const thatAny = this as any;
            const dateAsShortWeekdayDateShortMonth = isoToShortWeekdayDateShortMonth(isoDate);
            const todayFormatted = thatAny.labelToday.replace('{}', isoToDateShortMonth(isoDate));
            const isToday = isoDate === thatAny.now;
            const formattedDate = isToday && thatAny.displayTodayLabel ? todayFormatted : dateAsShortWeekdayDateShortMonth;

            return formattedDate;
        },
        hasNoEntryData(day: JournalDay): boolean {
            const that = this as unknown as Data;

            for (const entry of day.entries) {
                if (entry.hasNoContent) return false;

                const hasValueData = Object.entries(entry.content).some(([name, value]) => {
                    // Ignore input that controls if there are input data or not
                    if (that.journalEntryTemplates.some(j => j.hasEntryInputName === name)) return false;

                    return !!value;
                });

                if (hasValueData) return false;
            }

            return true;
        },
        hasPositiveEntryAnswer(entry: JournalEntry): boolean {
            const that = this as unknown as Data;

            const hasContentData = Object.entries(entry.content).some(([name, value]) => {
                // Ignore input that controls if there are input data or not
                if (that.journalEntryTemplates.some(j => j.hasEntryInputName === name)) return false;

                return !!value;
            });

            return !entry.hasNoContent && hasContentData;
        },
        hasEntryAnswer(entry: JournalEntry): boolean {
            const that = this as unknown as Data;

            const hasContentData = Object.entries(entry.content).some(([name, value]) => {
                // Ignore input that controls if there are input data or not
                if (that.journalEntryTemplates.some(j => j.hasEntryInputName === name)) return false;

                return !!value;
            });

            const hasAnswer = entry.hasNoContent || hasContentData;

            return hasAnswer;
        },
        dayId(day: JournalDay): string {
            return `journal_day_${day.date}`;
        },
        isExpanded(day: JournalDay): boolean {
            const thatAny = this as any;

            return thatAny.autoExpandCurrentDay && thatAny.now === day.date;
        },
        handleInput(date: string, index: number, name: string, value: string) {
            const that = this as unknown as Data;
            const thatAny = this as any;

            const days: JournalDay[] = thatAny.journalDays;
            const day = days.find(day => day.date === date);
            if (day && index < day.entries.length) {
                Vue.set(day.entries[index].content, name, value);

                // Handle has-no-content inputs
                const entryTemplate = that.journalEntryTemplates[index];
                if (entryTemplate && entryTemplate.hasEntryInputName === name) {
                    const booleanValue = value === 'true' ? true : false;
                    const hasContent = entryTemplate.hasEntryInputIsInverted ? !booleanValue : booleanValue;

                    day.entries[index].hasNoContent = !hasContent;
                }
            }
        },
        weekHeadersDisplay(week: JournalWeek): string {
            const thatAny = this as any;

            if (!week.days.length) return '?'

            const weekNumber = DateTime.fromISO(week.days[0].date).weekNumber;
            const formattedString = thatAny.labelWeekHeader.replace('{}', weekNumber);

            return formattedString;
        },
    },
    computed: {
        ...mapFields([
            'fakeNow',
            'useFakeNow'
        ]),
        ...mapMultiRowFields('journal', [
            'days'
        ]),
        journalDays(): JournalDay[] {
            const that = this as unknown as Data;

            if (!that.storeLoaded) return [];

            return this.days;
        },
        journalWeeks(): JournalWeek[] {
            const that = this as unknown as Data;
            const thatAny = this as any;

            if (!that.storeLoaded) return [];

            const weeks = thatAny.$store.getters['journal/weeks'];

            return weeks;
        },
        now() {
            const thatAny = this as any;

            return thatAny.$store.getters['now'];
        },
        resultHeaders(): string[] {
            const that = this as unknown as Data;
            const headers = that.journalEntryTemplates.map(entry => entry.resultsHeader);

            return headers;
        },
    },
    components: {
        subSection,
        checkbox,
        journalEntry,
    },
};
