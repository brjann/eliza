//@ts-ignore
import { mapFields, mapMultiRowFields } from 'vuex-map-fields';
import { DateTime } from 'luxon';

import eventBus from '../other/eventBus';
import subSection from './subSection';
import checkbox from './checkbox';
import { ActivationEntry } from '../models/activationModels';
import { isoToShortWeekdayDateShortMonth, isoToDateShortMonth } from '../other/utils';

const template = `
    <div class="activation">
        <!-- Headers -->
        <div class="headers d-flex flex-row justify-content-between">
            <span>{{ weekHeadersDisplay }}</span>
            <div class="d-flex flex-row">
                <span v-for="header in resultHeaders" class="mr-1">{{ header }}</span>
            </div>
        </div>

        <!-- Entries -->
        <sub-section
            v-for="entry in entries"
            :key="entry.date"
            collapsable
            class="entry with-card-padding"
            :disabled="isInTheFuture(entry)"
            :id="entryId(entry)"
            :start-expanded="isExpanded(entry)"
        >
            <template v-slot:headerSlot>
                <div class="entry-header d-flex flex-grow-1 align-items-center justify-content-between mr-2">
                    <div>{{ dateDisplay(entry.date) }}</div>
                    <div>
                        <div v-if="isInTheFuture(entry)"></div>
                        <div v-else-if="hasNoEntryData(entry) && isToday(entry)">{{ labelPick }}</div>
                        <div v-else class="d-flex">
                            <div>
                                <img v-if="hasProductiveAnswer(entry)" class="icon" src="icons/missingDay.svg" />
                                <img v-else-if="hasDoneProductive(entry)" class="icon success" src="icons/successBlack.svg" :title="entry.productive" />
                                <img v-else class="icon failure" src="icons/failureBlack.svg" :title="labelNoActivity" />
                            </div>

                            <div class="ml-2">
                                <img v-if="hasComfortableAnswer(entry)" class="icon" src="icons/missingDay.svg" />
                                <img v-else-if="hasDoneComfortable(entry)" class="icon success" src="icons/successBlack.svg" :title="entry.comfortable" />
                                <img v-else class="icon failure" src="icons/failureBlack.svg" :title="labelNoActivity" />
                            </div>

                            <div class="ml-2">
                                <img v-if="hasPhysicalAnswer(entry)" class="icon" src="icons/missingDay.svg" />
                                <img v-else-if="hasDonePhysical(entry)" class="icon success" src="icons/successBlack.svg" :title="entry.physical" />
                                <img v-else class="icon failure" src="icons/failureBlack.svg" :title="labelNoActivity" />
                            </div>
                        </div>
                    </div>
                </div>
            </template>

            <sub-section class="entry-section with-card-padding mt-0">
                <div class="activation-header mt-0">{{ labelProductiveQuestion }}</div>
                <textarea class="mt-2" :placeholder="labelInput" v-model="entry.productive" :disabled="entry.nothingProductive">
                </textarea>
                <checkbox v-model="entry.nothingProductive">{{ labelNoActivity }}</checkbox>
            </sub-section>

            <sub-section class="entry-section with-card-padding">
                <div class="activation-header">{{ labelComfortableQuestion }}</div>
                <textarea class="mt-2" :placeholder="labelInput" v-model="entry.comfortable" :disabled="entry.nothingComfortable">
                </textarea>
                <checkbox v-model="entry.nothingComfortable">{{ labelNoActivity }}</checkbox>
            </sub-section>

            <sub-section class="entry-section with-card-padding">
                <div class="activation-header">{{ labelPhysicalQuestion }}</div>
                <textarea class="mt-2" :placeholder="labelInput" v-model="entry.physical" :disabled="entry.nothingPhysical">
                </textarea>
                <checkbox v-model="entry.nothingPhysical">{{ labelNoActivity }}</checkbox>
            </sub-section>

            <div class="mt-5">
                <button class="btn btn-block btn-primary" @click="onSave(entry)">{{ labelSaveButton }}</button>
            </div>
        </sub-section>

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
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        autoExpandCurrentDay: {
            type: Boolean,
            default: true,
        },
        displayTodayLabel: {
            type: Boolean,
            default: true
        },
        labelWeekHeader: {
            type: String,
            default: 'Vecka {}'
        },
        labelSaveButton: {
            type: String,
            default: 'Spara'
        },
        labelResultHeaders: {
            type: String,
            default: 'Produktivt,Behagligt,Fysiskt'
        },
        labelProductiveQuestion: {
            type: String,
            default: 'Vad har jag gjort idag som är produktivt?'
        },
        labelComfortableQuestion: {
            type: String,
            default: 'Vad har jag gjort idag som är behagligt?'
        },
        labelPhysicalQuestion: {
            type: String,
            default: 'Vad har jag gjort idag som är fysiskt?'
        },
        labelPick: {
            type: String,
            default: 'Välj'
        },
        labelInput: {
            type: String,
            default: 'Skriv ditt svar här'
        },
        labelNoActivity: {
            type: String,
            default: 'Inget tyvärr'
        },
        labelToday: {
            type: String,
            default: 'Idag {}'
        }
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
        async onSave(entry: ActivationEntry)  {
            const thatAny = this as any;

            await thatAny.$store.dispatch('activation/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });

            eventBus.$emit('subSectionCollapse', this.entryId(entry));
            eventBus.$emit('saved');
        },
        hasNoEntryData(entry: ActivationEntry): boolean {
            const hasNoEntryData = (!entry.comfortable && !entry.nothingComfortable) &&
                            (!entry.productive && !entry.nothingProductive) &&
                            (!entry.physical && !entry.nothingPhysical);

            return hasNoEntryData;
        },
        isToday(entry: ActivationEntry): boolean {
            const thatAny = this as any;
            return entry.date === thatAny.now;
        },
        isInTheFuture(entry: ActivationEntry): boolean {
            const thatAny = this as any;
            return entry.date > thatAny.now;
        },
        dateDisplay(isoDate: string): string {
            const thatAny = this as any;
            const dateAsShortWeekdayDateShortMonth = isoToShortWeekdayDateShortMonth(isoDate);
            const todayFormatted = thatAny.labelToday.replace('{}', isoToDateShortMonth(isoDate));
            const isToday = isoDate === thatAny.now;
            const formattedDate = isToday && thatAny.displayTodayLabel ? todayFormatted : dateAsShortWeekdayDateShortMonth;

            return formattedDate;
        },
        hasDonePhysical(entry: ActivationEntry): boolean {
            return !entry.nothingPhysical && !!entry.physical;
        },
        hasDoneComfortable(entry: ActivationEntry): boolean {
            return !entry.nothingComfortable && !!entry.comfortable;
        },
        hasDoneProductive(entry: ActivationEntry): boolean {
            return !entry.nothingProductive && !!entry.productive;
        },
        hasProductiveAnswer(entry: ActivationEntry): boolean {
            return !entry.nothingProductive && !entry.productive;
        },
        hasComfortableAnswer(entry: ActivationEntry): boolean {
            return !entry.nothingComfortable && !entry.comfortable;
        },
        hasPhysicalAnswer(entry: ActivationEntry): boolean {
            return !entry.nothingPhysical && !entry.physical;
        },
        entryId(entry: ActivationEntry): string {
            return `activation_entry_${entry.date}`;
        },
        isExpanded(entry: ActivationEntry): boolean {
            const thatAny = this as any;

            return thatAny.autoExpandCurrentDay && thatAny.now === entry.date;
        }
    },
    computed: {
        ...mapFields([
            'fakeNow',
            'useFakeNow'
        ]),
        ...mapMultiRowFields('activation', [
            'entries'
        ]),
        now() {
            const thatAny = this as any;

            return thatAny.$store.getters['now'];
        },
        weekHeadersDisplay(): string {
            const thatAny = this as any;
            const weekNumber = DateTime.fromISO(thatAny.now).weekNumber;
            const formattedString = thatAny.labelWeekHeader.replace('{}', weekNumber);

            return formattedString;
        },
        resultHeaders(): string[] {
            const thatAny = this as any;
            const headers = thatAny.labelResultHeaders
                .split(',')
                .map((header: string) => header.trim());

            return headers;
        },
    },
    components: {
        subSection,
        checkbox,
    },
};
