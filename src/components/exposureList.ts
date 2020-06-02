//@ts-ignore
import { mapMultiRowFields, mapFields } from 'vuex-map-fields';

import subSection from './subSection';
import exposureSituation from './exposureSituation';
import eventBus from '../other/eventBus';
import { ExposureSituation } from '../models/exposureModels';

const template = `
    <div class="exposure exposure-list">
        <sub-section v-for="(situation, index) in pickedSituations" :key="index" start-expanded>
            <exposure-situation
                @save="onSave"
                :instanceId="instanceId"
                :namespace="namespace"
                :sectionIndex="sectionIndex"
                :situation="situation"
                :labelPlan="labelPlan"
                :labelPlanInput="labelPlanInput"
                :labelPlanResistance="labelPlanResistance"
                :labelResistanceLow="labelResistanceLow"
                :labelResistanceHigh="labelResistanceHigh"
                :labelCount="labelCount"
                :labelSaveButton="labelSaveButton"
                :labelReviewButton="labelReviewButton"
                :labelReviewSummary="labelReviewSummary"
                :labelReviewSummaryInput="labelReviewSummaryInput"
                :labelReviewResistance="labelReviewResistance"
                :labelAddOwnExposure="labelAddOwnExposure"
                :labelReviewTitle="labelReviewTitle"
                :resistanceMin="resistanceMin"
                :resistanceMax="resistanceMax"
            />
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
        labelPlan: String,
        labelPlanInput: String,
        labelPlanResistance: String,
        labelResistanceLow: String,
        labelResistanceHigh: String,
        labelCount: String,
        labelSaveButton: String,
        labelReviewButton: String,
        labelReviewSummary: String,
        labelReviewSummaryInput: String,
        labelReviewResistance: String,
        labelAddOwnExposure: String,
        labelReviewTitle: String,
        resistanceMin: String,
        resistanceMax: String,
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
        const thatAny = this as any;

        thatAny.$store.commit('exposure/clear');
    },
    methods: {
        onSave() {
            this.saveState();
        },
        async saveState() {
            const thatAny = this as any;

            await thatAny.$store.dispatch('exposure/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });
            eventBus.$emit('saved');
        },
    },
    computed: {
        ...mapMultiRowFields('exposure', [
            'situations',
        ]),
        pickedSituations(): ExposureSituation[] {
            const thatAny = this as any;
            const situations: ExposureSituation[] = thatAny.situations;

            return situations.filter(s => s.isPicked);
        },
    },
    components: {
        subSection,
        exposureSituation,
    },
};
