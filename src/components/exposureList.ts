//@ts-ignore
import { mapMultiRowFields, mapFields } from 'vuex-map-fields';

import subSection from './subSection';
import exposureSituation from './exposureSituation';

const template = `
    <div class="exposure exposure-list">
        <sub-section v-for="(situation, index) in pickedSituations" :key="index" start-expanded>
            <exposure-situation class="py-3" :situation="situation" />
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
    },
    computed: {
        ...mapMultiRowFields('exposure', [
            'pickedSituations',
        ]),
    },
    components: {
        subSection,
        exposureSituation,
    },
};
