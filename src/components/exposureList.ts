//@ts-ignore
import { mapMultiRowFields } from 'vuex-map-fields';

import subSection from './subSection';

const template = `
    <div class="exposure exposure-list">
        <sub-section v-for="(situation, index) in pickedSituations" :key="index" start-expanded>
            <div>{{ situation.description }}</div>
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
    },
};
