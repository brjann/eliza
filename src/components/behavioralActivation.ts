//@ts-ignore
import { mapMultiRowFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import subSection from './subSection';
import { ActivationEntry } from '../models/activationModels';
import { DateTime } from 'luxon';
import { isoToShortWeekdayDateShortMonth } from '../other/utils';

const template = `
    <div class="activation">
        <!-- Headers -->
        <div class="headers d-flex flex-row justify-content-between">
            <span>Dag</span>
            <div class="d-flex flex-row">
                <span class="mr-1">{{ labelProductive }}</span>
                <span class="mx-1">{{ labelComfortable }}</span>
                <span class="ml-1">{{ labelPhysical }}</span>
            </div>
        </div>

        <!-- Entries -->
        <sub-section collapsable v-for="entry in entries" :key="entry.date" class="entry with-card-padding">
            <template v-slot:headerSlot>
                <div class="d-flex flex-grow-1 align-items-center justify-content-between mr-2">
                    <div>{{ dateDisplay(entry.date) }}</div>
                    <div>
                        <div v-if="hasEmptyEntryData(entry)">{{ labelPick }}</div>
                        <div v-else class="d-flex">
                            <div>
                                <img v-if="hasDoneProductive(entry)" class="icon success" src="icons/successBlack.svg" :title="entry.productive" />
                                <img v-else class="icon failure" src="icons/failureBlack.svg" :title="labelNoActivity" />
                            </div>

                            <div class="ml-2">
                                <img v-if="hasDoneComfortable(entry)" class="icon success" src="icons/successBlack.svg" :title="entry.comfortable" />
                                <img v-else class="icon failure" src="icons/failureBlack.svg" :title="labelNoActivity" />
                            </div>

                            <div class="ml-2">
                                <img v-if="hasDonePhysical(entry)" class="icon success" src="icons/successBlack.svg" :title="entry.physical" />
                                <img v-else class="icon failure" src="icons/failureBlack.svg" :title="labelNoActivity" />
                            </div>
                        </div>
                    </div>
                </div>
            </template>

            <sub-section class="entry-section with-card-padding mt-0">
                <div class="entry-header mt-0">{{ labelProductiveQuestion }}</div>
                <textarea class="mt-2" :placeholder="labelInput" v-model="entry.productive">
                </textarea>
            </sub-section>

            <sub-section class="entry-section with-card-padding">
                <div class="entry-header">{{ labelComfortableQuestion }}</div>
                <textarea class="mt-2" :placeholder="labelInput" v-model="entry.comfortable">
                </textarea>
            </sub-section>

            <sub-section class="entry-section with-card-padding">
                <div class="entry-header">{{ labelPhysicalQuestion }}</div>
                <textarea class="mt-2" :placeholder="labelInput" v-model="entry.physical">
                </textarea>
            </sub-section>

            <div class="mt-5">
                <button class="btn btn-block btn-primary" @click="onSave">{{ labelSaveButton }}</button>
            </div>
        </sub-section>
    </div>
`;

type Data = {
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        labelSaveButton: {
            type: String,
            default: 'Spara'
        },
        labelProductive: {
            type: String,
            default: 'Produktivt'
        },
        labelComfortable: {
            type: String,
            default: 'Behagligt'
        },
        labelPhysical: {
            type: String,
            default: 'Fysiskt'
        },
        labelProductiveQuestion: {
            type: String,
            default: 'Vad har jag gjort idag som är produktivt?'
        },
        labelComfortableQuestion: {
            type: String,
            default: 'Vad har jag gjort idag som är behagligt'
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
        async onSave()  {
            const thatAny = this as any;

            await thatAny.$store.dispatch('activation/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });

            eventBus.$emit('saved');
        },
        hasEmptyEntryData(entry: ActivationEntry): boolean {
            const hasEmptyEntryData = (!entry.comfortable && !entry.nothingComfortable) ||
                            (!entry.productive && !entry.nothingProductive) ||
                            (!entry.physical && !entry.nothingPhysical);

            return hasEmptyEntryData;
        },
        dateDisplay(isoDate: string): string {
            return isoToShortWeekdayDateShortMonth(isoDate);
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
    },
    computed: {
        ...mapMultiRowFields('activation', [
            'entries'
        ]),
        now() {
            const thatAny = this as any;

            return thatAny.$store.getters['now'];
        },
    },
    components: {
        subSection,
    },
};
