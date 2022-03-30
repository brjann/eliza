//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import { parseMarkdown } from '../other/utils';
import subSection from './subSection';
import counter from './counter';
import { AlcoholEntry } from '../models/alcoholModels';
import { DateTime } from 'luxon';

const template = `
    <div class="alcohol-edit">
        <!-- Standard drinks info -->
        <sub-section :title="labelStandardDrinksTitle" top-image="icons/standardDrinks.svg" collapsable style="border-top: none;">
            <div class="alcohol-standard-drinks" v-html="standardDrinksHtml">
            </div>
        </sub-section>

        <!-- Intro -->
        <sub-section>
            <p>{{ labelRegisteredDays }}</p>
        </sub-section>

        <!-- Editable entries -->
        <sub-section v-for="entry in entries" :key="entry.date">
            <div class="d-flex justify-content-between align-items-center">
                <div class="flex-shrink-0">{{ dateDisplay(entry.date) }}</div>
                <counter v-model="entry.drinks" horizontal :min="0" class="flex-shrink-1"/>
            </div>
        </sub-section>

        <!-- Buttons -->
        <div class="mt-5">
            <button class="btn btn-block btn-primary" @click="onSave">{{ labelSaveButton }}</button>
            <button class="btn btn-block btn-secondary" @click="onCancel">{{ labelCancelButton }}</button>
        </div>
    </div>
`;

type Data = {
    entries: AlcoholEntry[]
};

export default {
    props: {
        labelStandardDrinksTitle: String,
        labelSaveButton: String,
        labelCancelButton: String,
        labelRegisteredDays: String,
    },
    template,
    data: (): Data => {
        return {
            entries: [],
        }
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;
        const entries: AlcoholEntry[] = thatAny.$store.getters['alcohol/editableEntries'];

        // Take a local copy of the entries so that we can cancel
        that.entries = JSON.parse(JSON.stringify(entries));
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
        onSave()  {
            const that = this as unknown as Data;
            const thatAny = this as any;

            thatAny.$emit('save', that.entries);
        },
        onCancel() {
            const thatAny = this as any;

            thatAny.$emit('cancel');
        },
        dateDisplay(isoDate: string): string {
            const thatAny = this as any;

            const date = DateTime.fromISO(isoDate);
            const locale = thatAny.$store.getters.getLocale();
            const dateStr = date.toLocaleString({ locale, weekday: 'short', day: 'numeric', month: 'short' });
            const result = dateStr[0].toUpperCase() + dateStr.slice(1);

            return result;
        }
    },
    computed: {
        standardDrinksHtml(): string {
            const standardDrinksTableMd = `
                | Enhet | Antal standardglas |
                | ----- | ------------------ |
                | En liten starköl (33 cl) | 1 st |
                | Ett glas vin (10-15 cl) | 1 st |
                | Drink/shot på 4 cl sprit | 1 st |
                | Ett litet glas starkvin (8 cl) | 1 st |
                | En halvliter starköl (50 cl) | 1.5 st |
                | Ett glas vin på restaurang | 1.5 st |
                | En flaska vin (75 cl) | 6 st |
                | En flaska sprit (70 cl) | 18 st |
            `;

            const dummyRoot = document.createElement('div');
            dummyRoot.innerHTML = standardDrinksTableMd;

            const html = parseMarkdown(dummyRoot);

            return html;
        },
    },
    components: {
        subSection,
        counter,
    },
};
