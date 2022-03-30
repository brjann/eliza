//@ts-ignore
import Vue from 'vue';
//@ts-ignore
import { mapFields } from 'vuex-map-fields';
import { DateTime } from 'luxon';

import eventBus from '../other/eventBus';
import journalWeek from './journalWeek';
import alert from './alert';
import { JournalEntryTemplate, JournalWeek, JournalConfig } from '../models/journalModels';

const template = `
    <div class="journal">
        <alert v-if="isDurationOver && !doNotShowAlertWhenDone" :title="labelDurationOverTitle" class="mb-5">
            <p>{{ labelDurationOverText }}</p>
        </alert>

        <journal-week
            v-for="(week, index) in journalWeeks"
            :key="index"
            :instanceId="instanceId"
            :namespace="namespace"
            :sectionIndex="sectionIndex"
            :week="week"
            :config="config"
            :journalEntryTemplates="journalEntryTemplates"
        >
        </journal-week>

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
    config?: JournalConfig,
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
        reviewEachWeek: {
            type: Boolean,
            default: false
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
        doNotShowAlertWhenDone: {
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
        labelSaveReviewButton: {
            type: String,
            default: 'Spara utvärdering'
        },
        labelPick: {
            type: String,
            default: 'Välj'
        },
        labelToday: {
            type: String,
            default: 'Idag {}'
        },
        labelReviewWeekButton: {
            type: String,
            default: 'Utvärdera veckan'
        },
        labelReviewWeek: {
            type: String,
            default: 'Vad tycker du om veckan som gått?'
        },
        labelDurationOverTitle: {
            type: String,
            default: 'Färdig med övningen!'
        },
        labelDurationOverText: {
            type: String,
            default: 'Du är nu färdig med övningen, bra jobbat! Du kan välja att starta en ny övning i menyn om du vill.'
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

        // Parse journal entry templates
        try {
            that.journalEntryTemplates = JSON.parse(thatAny.entryTemplates);
        } catch (err) {
            console.log(`Failed to parse journal entry templates, err: ${err}, data: ${thatAny.entryTemplates}`);
            return;
        }

        // Read config from props
        that.config = {
            autoExpandCurrentDay: thatAny.autoExpandCurrentDay,
            displayTodayLabel: thatAny.displayTodayLabel,
            reviewEachWeek: thatAny.reviewEachWeek,
            weeks: thatAny.weeks,
            showMissingDayIcon: thatAny.showMissingDayIcon,
            showRegisteredNothingIcon: thatAny.showRegisteredNothingIcon,
            labelPick: thatAny.labelPick,
            labelReviewWeek: thatAny.labelReviewWeek,
            labelReviewWeekButton: thatAny.labelReviewWeekButton,
            labelSaveButton: thatAny.labelSaveButton,
            labelSaveReviewButton: thatAny.labelSaveReviewButton,
            labelToday: thatAny.labelToday,
            labelWeekHeader: thatAny.labelWeekHeader,
        };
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
    },
    computed: {
        ...mapFields([
            'fakeNow',
            'useFakeNow'
        ]),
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
        isDurationOver(): boolean {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const isDurationOver = that.storeLoaded && thatAny.$store.getters['journal/isDurationOver'];

            return isDurationOver;
        }
    },
    components: {
        journalWeek,
        alert,
    },
};
