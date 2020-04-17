import { ExposureSituation } from "../models/exposureModels";
import eventBus from '../other/eventBus';

const template = `
	<div class="exposure-situation">
		<div class="mr-4">{{ situation.description }}</div>
		<button class="no-button" @click="onAddExposure">
			<img class="icon cursor-pointer filter-bluegreen-medium" src="icons/plusSmallBlack.svg" />
		</button>
	</div>
`;

type Data = {
};

export default {
    props: {
		situation: {
			type: Object as () => ExposureSituation,
		},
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
				availableExposures: thatAny.situation.availableExposures,
			};

			eventBus.$emit('goto', {
                target: '<add-exposure>'
            });
            eventBus.$emit('addExposure', situation);
		},
	},
	computed: {
	},
	components: {
	},
};
