import { ExposureSituation, Exposure } from "../models/exposureModels";
import exposure from './exposure';
import eventBus from '../other/eventBus';

const template = `
    <div class="exposure-situation d-flex flex-column">
        <div class="d-flex justify-content-between">
            <div class="mr-4">{{ situation.description }}</div>
            <button class="no-button" @click="onAddExposure">
                <img class="icon cursor-pointer filter-bluegreen-medium" src="icons/plusSmallBlack.svg" />
            </button>
        </div>

        <div class="d-flex flex-column">
            <div v-if="pickedExposures.length" class="mt-5">
                <exposure v-for="(exposure, index) in pickedExposures"
                    @save="onSave"
                    :exposure="exposure"
                    :key="index"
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
                    :resistanceMin="resistanceMin"
                    :resistanceMax="resistanceMax"
                />
            </div>
        </div>
    </div>
`;

type Data = {
};

export default {
    props: {
        situation: {
            type: Object as () => ExposureSituation,
        },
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
    },
    methods: {
        onAddExposure() {
            const thatAny = this as any;

            const situation: ExposureSituation = {
                description: thatAny.situation.description,
                exposures: thatAny.situation.exposures,
            };

            eventBus.$emit('goto', {
                target: '<add-exposure>'
            });
            eventBus.$emit('addExposure', situation);
        },
        onSave() {
            const thatAny = this as any;

            thatAny.$emit('save');
        }
    },
    computed: {
        pickedExposures(): Exposure[] {
            const thatAny = this as any;
            const situation: ExposureSituation = thatAny.situation;

            return situation.exposures.filter(e => e.isPicked);
        }
    },
    components: {
        exposure,
    },
};
