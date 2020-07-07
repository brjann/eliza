//@ts-ignore
import { mapMultiRowFields, mapFields } from 'vuex-map-fields';

import subSection from './subSection';
import exposureSituation from './exposureSituation';
import eventBus from '../other/eventBus';
import { ExposureSituation } from '../models/exposureModels';

const template = `
    <div class="exposure exposure-list">
        <div v-if="!isInEditMode">
            <sub-section v-for="(situation, index) in pickedSituations()" :key="index" start-expanded>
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
                    :labelPlannedTitle="labelPlannedTitle"
                    :labelPlannedText="labelPlannedText"
                    :labelPlannedButton="labelPlannedButton"
                    :resistanceMin="resistanceMin"
                    :resistanceMax="resistanceMax"
                />
            </sub-section>
        </div>

        <div v-else class="mt-5">
            <div class="solution" :class="{ 'is-editing': isInEditMode }" v-for="situation in pickedSituations()">
                <div class="solution-inner-div justify-content-start" :class="[ { 'cursor-pointer': isInEditMode, selected: selectedSituations.includes(situation) } ]" @click="onEditClick(situation)">
                    <img v-if="isInEditMode && selectedSituations.includes(situation)" src="icons/selectedBlack.svg" class="icon selected-icon selected"/>
                    <img v-else-if="isInEditMode" src="icons/unselectedBlack.svg" class="icon selected-icon unselected"/>

                    <span class="solution-summary py-2 px-4">{{ situation.description }}</span>
                </div>
            </div>
        </div>
    </div>
`;

type Data = {
    isInEditMode: boolean,
    selectedSituations: ExposureSituation[],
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
        labelPlannedTitle: String,
        labelPlannedText: String,
        labelPlannedButton: String,
        resistanceMin: String,
        resistanceMax: String,
    },
    template,
    data: (): Data => {
        return {
            isInEditMode: false,
            selectedSituations: [],
        }
    },
    created() {
        const thatAny = this as any;

        eventBus.$on('sectionHeaderEditClick', thatAny.onSectionHeaderEditClick);
        eventBus.$on('deleteMenuClicked', thatAny.onDeleteMenuClicked);
    },
    mounted() {
    },
    destroyed() {
        const thatAny = this as any;

        thatAny.$store.commit('exposure/clear');

        eventBus.$off('sectionHeaderEditClick', thatAny.onSectionHeaderEditClick);
        eventBus.$off('deleteMenuClicked', thatAny.onDeleteMenuClicked);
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
        onSectionHeaderEditClick(sectionIndex: number) {
			const that = this as unknown as Data;
            const thatAny = this as any;

			if (String(thatAny.sectionIndex) !== String(sectionIndex)) return;

			that.isInEditMode = !that.isInEditMode;
        },
        onEditClick(situation: ExposureSituation) {
			const that = this as unknown as Data;

			if (that.isInEditMode) {
				const existingIndex = that.selectedSituations.indexOf(situation);
				if (existingIndex !== -1) {
					that.selectedSituations.splice(existingIndex, 1);
				} else {
					that.selectedSituations.push(situation);
				}

				this.emitDeleteActiveStatus();
			}
        },
        onDeleteMenuClicked() {
			const that = this as unknown as Data;

			if (!that.isInEditMode) return;

			const selectedCount = that.selectedSituations.length;

			this.deleteSelectedSituations();

			// Close edit mode after deletion
			if (selectedCount) {
				that.isInEditMode = false;
			}
        },
        async deleteSelectedSituations() {
            const thatAny = this as any;
            const that = this as unknown as Data;

            if (!that.selectedSituations.length) return;

			for (const solution of that.selectedSituations) {
				solution.isPicked = undefined;
			}
			that.selectedSituations = [];

			await this.saveState();

			this.emitDeleteActiveStatus();
            thatAny.$forceUpdate();

            if (!this.pickedSituations().length) {
                eventBus.$emit('goto', { target: 'exposure-pick-situations' });
                eventBus.$emit('save');
            }
		},
        emitDeleteActiveStatus() {
            const that = this as unknown as Data;
            const thatAny = this as any;

			const deleteActive = that.selectedSituations.length;
			eventBus.$emit('deleteMenuSetActive', thatAny.sectionIndex, deleteActive);
        },
        pickedSituations(): ExposureSituation[] {
            const thatAny = this as any;
            const situations: ExposureSituation[] = thatAny.situations;
            const pickedSituations = situations.filter(s => s.isPicked);

            return pickedSituations;
        },
    },
    computed: {
        ...mapMultiRowFields('exposure', [
            'situations',
        ]),
    },
    components: {
        subSection,
        exposureSituation,
    },
    watch: {
		isInEditMode(newValue: boolean) {
			const thatAny = this as any;

			eventBus.$emit('sectionHeaderEditSetClicked', thatAny.sectionIndex, newValue);
			eventBus.$emit('sectionEditOverlaySetVisible', thatAny.sectionIndex, newValue);
			eventBus.$emit('deleteMenuSetVisible', thatAny.sectionIndex, newValue);
			thatAny.emitDeleteActiveStatus();
		},
	},
};
