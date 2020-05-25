//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import alcoholLimits from './alcoholLimits';

const template = `
    <div class="alcohol alcohol-list">
        <button class="btn btn-block btn-primary" @click="onRegisterClick">{{ labelRegister }}</button>

        <alcohol-limits class="pt-2"
            :title="labelLimitsTitle"
            :days-sober-label="labelLimitsDaysSober"
            :drinks-per-day-label="labelLimitsDrinksPerDay"
            :drinks-per-week-label="labelLimitsDrinksPerWeek"
        />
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
    },
    template,
    data: (): Data => {
        return {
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

            await thatAny.$store.dispatch('alcohol/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });
        },
        onRegisterClick() {

        },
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
        alcoholLimits,
    },
};
