//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import subSection from './subSection';
import valueView from './valueView';
import counter from './counter';
import { AlcoholEntry } from '../models/alcoholModels';
import { DateTime } from 'luxon';

const template = `
    <div class="alcohol alcohol-register">
        <!-- Missing days intro text -->
        <sub-section style="border-top: none;">
            <p>{{ labelMissingDays }}</p>
        </sub-section>

        <!-- Missing days -->
        <sub-section collapsable v-for="entry in entries" :key="entry.date">
            <template v-slot:headerSlot>
                <div class="d-flex flex-grow-1 align-items-center justify-content-between mr-2">
                    <div>{{ dateDisplay(entry.date) }}</div>
                    <value-view v-model="entry.drinks" :pick-str="labelPick" />
                </div>
            </template>

            <counter v-model="entry.drinks" horizontal :min="0" :default="0" class="mt-4 mb-5"/>
        </sub-section>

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
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        labelMissingDays: {
            type: String,
            default: 'Dagar du inte har registrerat din alkoholkonsumtion:'
        },
        labelPick: {
            type: String,
            default: 'Välj'
        },
        labelSaveButton: {
            type: String,
            default: 'Spara'
        },
        labelCancelButton: {
            type: String,
            default: 'Avbryt'
        },
    },
    template,
    data: (): Data => {
        return {
            entries: [],
        }
    },
    created() {
        const thatAny = this as any;
        eventBus.$on('alcoholRegister', thatAny.onAlcoholRegister);
    },
    mounted() {
    },
    destroyed() {
        const thatAny = this as any;
        eventBus.$off('alcoholRegister', thatAny.onAlcoholRegister);
    },
    methods: {
        async onSave()  {
            const that = this as unknown as Data;
            const thatAny = this as any;

            const entries = that.entries.filter(e => e.drinks !== undefined);
            await thatAny.$store.dispatch('alcohol/register', entries);
            await thatAny.$store.dispatch('alcohol/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });

            eventBus.$emit('saved');
            eventBus.$emit('goto', { target: '<alcohol-list>' });
        },
        onCancel() {
            eventBus.$emit('goto', { target: '<alcohol-list>' });
        },
        async onAlcoholRegister() {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const datesToRegister: string[] = thatAny.$store.getters['alcohol/datesToRegister'];

            that.entries = datesToRegister.map(d => {
                return { date: d, drinks: undefined }
            });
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
        ...mapFields('alcohol', [
        ]),
        now() {
            const thatAny = this as any;

            return thatAny.$store.getters['now'];
        },
    },
    components: {
        subSection,
        valueView,
        counter,
    },
};
