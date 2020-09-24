//@ts-ignore
import Vue from 'vue';
import { DateTime } from 'luxon';

import eventBus from '../other/eventBus';
import subSection from './subSection';
import checkbox from './checkbox';
import journalEntry from './journalEntry';
import { JournalEntry, JournalEntryTemplate, JournalDay, JournalWeek, JournalConfig } from '../models/journalModels';
import { isoToShortWeekdayDateShortMonth, isoToDateShortMonth } from '../other/utils';

const template = `
    <div class="journal-week">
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
                        <div v-else-if="hasNoEntryData(day) && isToday(day)">{{ config.labelPick }}</div>
                        <div v-else class="d-flex">
                            <div v-for="entry in day.entries">
                                <div v-if="!hasEntryAnswer(entry)"><img v-if="config.showMissingDayIcon" class="icon status-icon" src="icons/missingDay.svg" /></div>
                                <img v-else-if="hasPositiveEntryAnswer(entry)" class="icon status-icon success" src="icons/successBlack.svg" :title="entry.productive" />
                                <div v-else><img v-if="config.showRegisteredNothingIcon" class="icon status-icon failure" src="icons/failureBlack.svg" /></div>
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
                <button class="btn btn-block btn-primary" @click="onSaveDay(day)">{{ config.labelSaveButton }}</button>
            </div>
        </sub-section>

        <!-- Review week -->
        <div v-if="config.reviewEachWeek" class="review-week mt-5">
            <button
                v-if="!isReviewVisible"
                class="btn btn-block btn-primary"
                @click="onReviewClick"
            >{{ config.labelReviewWeekButton }}</button>

            <div v-else>
                <label><strong>{{ config.labelReviewWeek }}</strong></label>
                <textarea v-model="review"></textarea>

                <button v-if="hasReviewChanged" class="btn btn-block btn-primary" @click="onSaveReview(week)">{{ config.labelSaveReviewButton }}</button>
            </div>
        </div>
    </div>
`;

type Data = {
    storeLoaded: boolean,
    showReview: boolean,
    reviewHash: string,
    review: string,
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        week: {
            type: Object as () => JournalWeek,
        },
        journalEntryTemplates: Array,
        config: {
            type: Object as () => JournalConfig,
        },
    },
    template,
    data: (): Data => {
        return {
            storeLoaded: false,
            showReview: false,
            reviewHash: '',
            review: '',
        }
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;

        that.review = thatAny.week.review;
        that.reviewHash = thatAny.hashReview(that.review);
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
        async onSaveDay(day: JournalDay) {
            const thatAny = this as any;

            await thatAny.$store.dispatch('journal/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });

            eventBus.$emit('subSectionCollapse', this.dayId(day));
            eventBus.$emit('saved');
        },
        async onSaveReview(week: JournalWeek) {
            const that = this as unknown as Data;
            const thatAny = this as any;

            thatAny.week.review = that.review;
            thatAny.$store.commit('journal/setWeekReview', week);
            await thatAny.$store.dispatch('journal/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });
            that.reviewHash = this.hashReview(that.review);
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
            const todayFormatted = thatAny.config.labelToday.replace('{}', isoToDateShortMonth(isoDate));
            const isToday = isoDate === thatAny.now;
            const formattedDate = isToday && thatAny.config.displayTodayLabel ? todayFormatted : dateAsShortWeekdayDateShortMonth;

            return formattedDate;
        },
        hasNoEntryData(day: JournalDay): boolean {
            const thatAny = this as any;

            for (const entry of day.entries) {
                if (entry.hasNoContent) return false;

                const hasValueData = Object.entries(entry.content).some(([name, value]) => {
                    // Ignore input that controls if there are input data or not
                    const entryTemplates: JournalEntryTemplate[] = thatAny.journalEntryTemplates;
                    if (entryTemplates.some(j => j.hasEntryInputName === name)) return false;

                    return !!value;
                });

                if (hasValueData) return false;
            }

            return true;
        },
        hasPositiveEntryAnswer(entry: JournalEntry): boolean {
            const thatAny = this as any;

            const hasContentData = Object.entries(entry.content).some(([name, value]) => {
                // Ignore input that controls if there are input data or not
                const entryTemplates: JournalEntryTemplate[] = thatAny.journalEntryTemplates;
                if (entryTemplates.some(j => j.hasEntryInputName === name)) return false;

                return !!value;
            });

            return !entry.hasNoContent && hasContentData;
        },
        hasEntryAnswer(entry: JournalEntry): boolean {
            const thatAny = this as any;

            const hasContentData = Object.entries(entry.content).some(([name, value]) => {
                // Ignore input that controls if there are input data or not
                const entryTemplates: JournalEntryTemplate[] = thatAny.journalEntryTemplates;
                if (entryTemplates.some(j => j.hasEntryInputName === name)) return false;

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

            return thatAny.config.autoExpandCurrentDay && thatAny.now === day.date;
        },
        handleInput(date: string, index: number, name: string, value: string) {
            const thatAny = this as any;

            const days: JournalDay[] = thatAny.week.days;
            const day = days.find(day => day.date === date);
            if (day && index < day.entries.length) {
                Vue.set(day.entries[index].content, name, value);

                // Handle has-no-content inputs
                const entryTemplate = thatAny.journalEntryTemplates[index];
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
            const formattedString = thatAny.config.labelWeekHeader.replace('{}', weekNumber);

            return formattedString;
        },
        onReviewClick() {
            const that = this as unknown as Data;

            that.showReview = true;
        },
        hashReview(review: string): string {
            // Not really a hash, just using the plain text should be fine
            return review;
        },
    },
    computed: {
        now() {
            const thatAny = this as any;

            return thatAny.$store.getters['now'];
        },
        resultHeaders(): string[] {
            const thatAny = this as any;
            const entryTemplates: JournalEntryTemplate[] = thatAny.journalEntryTemplates;
            const headers = entryTemplates.map(entry => entry.resultsHeader);

            return headers;
        },
        isReviewVisible(): boolean {
            const that = this as unknown as Data;
            const thatAny = this as any;

            return that.showReview || !!thatAny.week.review;
        },
        hasReviewChanged(): boolean {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const hasChanged = that.reviewHash !== thatAny.hashReview(that.review);

            return hasChanged;
        },
    },
    components: {
        subSection,
        checkbox,
        journalEntry,
    },
};
