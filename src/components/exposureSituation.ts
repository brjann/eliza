import eventBus from '../other/eventBus';
import { ExposureSituation, Exposure } from "../models/exposureModels";
import exposure from './exposure';

const template = `
    <div class="exposure-situation d-flex flex-column">
        <div class="description d-flex justify-content-between no-select cursor-pointer" @click="onClick">
            <div class="mr-4">{{ situation.description }}</div>
            <img v-if="isEditing" class="icon cursor-pointer filter-bluegreen-medium" src="icons/minusBlack.svg" />
            <img v-else class="icon cursor-pointer filter-bluegreen-medium" src="icons/plusSmallBlack.svg" />
        </div>

        <div v-if="visibleExposures.length || isEditing" class="exposures d-flex flex-column">
            <div>
                <exposure v-for="(exposure, index) in visibleExposures"
                    @save="onSave"
                    :exposure="exposure"
                    :key="index"
                    :isEditing="isEditing"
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
                    :labelReviewTitle="labelReviewTitle"
                    :labelPlannedTitle="labelPlannedTitle"
                    :labelPlannedText="labelPlannedText"
                    :labelPlannedButton="labelPlannedButton"
                    :resistanceMin="resistanceMin"
                    :resistanceMax="resistanceMax"
                />

                <exposure v-if="isEditing"
                    :exposure="newExposure"
                    :placeHolder="labelAddOwnExposure"
                    :isEditing="isEditing"
                    @next="onNewExposureNext"
                />
            </div>

            <div v-if="isEditing">
                <button ref="saveButtonRef" class="btn btn-block btn-primary" @click="onEditSaveClick">{{ labelSaveButton }}</button>
            </div>
        </div>
    </div>
`;

type Data = {
    isEditing: boolean,
    newExposure: Exposure,
    lastSavedExposures: Exposure[],
};

function newExposureDefault(): Exposure {
    return  {
        description: '',
        count: 0,
        isPicked: false,
        isPlanned: false,
        isReviewed: false,
    };
}

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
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
        labelReviewTitle: String,
        labelAddOwnExposure: {
            type: String,
            default: 'Skriv en egen exponering',
        },
        labelPlannedTitle: String,
        labelPlannedText: String,
        labelPlannedButton: String,
        resistanceMin: String,
        resistanceMax: String,
    },
    template,
    data: (): Data => {
        return {
            isEditing: false,
            newExposure: newExposureDefault(),
            lastSavedExposures: [],
        }
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;

        that.lastSavedExposures = JSON.parse(JSON.stringify(thatAny.situation.exposures));
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
        onClick() {
            const that = this as unknown as Data;

            Object.assign(that.newExposure, newExposureDefault());
            that.isEditing = !that.isEditing;
        },
        onSave() {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const situation: ExposureSituation = thatAny.situation;

            // Show popup if first exposure was planned
            const hadPlannedExposures = that.lastSavedExposures && that.lastSavedExposures.some(e => e.isPlanned);
            const hasPlannedExposures = situation && situation.exposures && situation.exposures.some(e => e.isPlanned);
            if (!hadPlannedExposures && hasPlannedExposures) {
                eventBus.$emit('action', 'popup', { popupid: 'exposure_first' });
            }
            that.lastSavedExposures = JSON.parse(JSON.stringify(thatAny.situation.exposures));

            thatAny.$emit('save');
        },
        onEditSaveClick() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            if (that.newExposure.description) {
                const situation: ExposureSituation = thatAny.situation;
                const exposureToSave = JSON.parse(JSON.stringify(that.newExposure));

                exposureToSave.isPicked = true;
                situation.exposures.push(exposureToSave);
                Object.assign(that.newExposure, newExposureDefault());
            }

            thatAny.isEditing = false;
            thatAny.$emit('save');
        },
        onNewExposureNext() {
            const thatAny = this as any;

            thatAny.$refs.saveButtonRef.focus();
        },
    },
    computed: {
        visibleExposures(): Exposure[] {
            const that = this as unknown as Data;
            const thatAny = this as any;
            const situation: ExposureSituation = thatAny.situation;

            if (that.isEditing) {
                return situation.exposures;
            } else {
                return situation.exposures.filter(e => e.isPicked);
            }
        }
    },
    components: {
        exposure,
    },
};
