//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';

const template = `
    <div class="alcohol alcohol-list">
    </div>
`;

type Data = {
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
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
            // const thatAny = this as any;

            // if (!data.sectionIndex || Number(data.sectionIndex) !== Number(thatAny.sectionIndex)) return;

            // await thatAny.$store.dispatch('alcohol/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });
        },
    },
    computed: {
        ...mapFields('alcohol', [
        ]),
    },
    components: {
    },
};
