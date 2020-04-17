import { ExposureSituation, Exposure } from "../models/exposureModels";
import eventBus from '../other/eventBus';

const template = `
	<div class="exposure add-exposure">
		<div v-if="situation" class="situation-description small-text">
			<span class="font-weight-bold">{{ labelSituation }} </span>{{ situation.description }}
		</div>

		<div v-if="situation" class="available-situations d-flex flex-column mt-5">
			<div class="solution" v-for="exposure in situation.availableExposures">
				<div class="solution-inner-div justify-content-start no-select" :class="{ 'picked': isPicked(exposure) }" @click="onExposureClick(exposure)">
					<img v-if="isPicked(exposure)" src="icons/checkBlack.svg" class="edit-select-icon"/>
					<img v-else src="icons/circleBlack.svg" class="edit-select-icon"/>
					<span class="solution-summary py-2 px-4">{{ exposure.description }}</span>
				</div>
			</div>
		</div>
	</div>
`;

type Data = {
	situation: ExposureSituation | undefined,
	pickedExposures: Exposure[],
};

export default {
    props: {
		labelSituation: {
			type: String,
			default: 'Situation: '
		},
	},
	template,
	data: (): Data => {
		return {
			situation: undefined,
			pickedExposures: [],
		}
	},
	created() {
		const thatAny = this as any;

		eventBus.$on('addExposure', thatAny.onAddExposure);
	},
	mounted() {
	},
	destroyed() {
		const thatAny = this as any;

		eventBus.$off('addExposure', thatAny.onAddExposure);
	},
	methods: {
		onAddExposure(situation: ExposureSituation) {
			const that = this as unknown as Data;

			that.situation = situation;
		},
		onExposureClick(exposure: Exposure) {
			this.toggleExposure(exposure);
		},
		toggleExposure(exposure: Exposure) {
			const that = this as unknown as Data;

			if (this.isPicked(exposure)) {
				that.pickedExposures = that.pickedExposures.filter(e => e !== exposure);
			} else {
				that.pickedExposures.push(exposure);
			}
		},
		isPicked(exposure: Exposure): boolean {
			const that = this as unknown as Data;

			return that.pickedExposures.includes(exposure);
		},
	},
	computed: {
	},
	components: {
	},
};
