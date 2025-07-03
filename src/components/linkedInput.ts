import contentService from '../services/contentService';
import eventBus from '../other/eventBus';
import { defaultInstanceId } from '../other/utils';

const template = /*html*/`
<div class="linked-input">
	<textarea v-if="nodeName === 'TEXTAREA'" v-model="value" :rows="textareaRows" disabled></textarea>

	<input v-else-if="nodeName === 'INPUT'" v-model="value" disabled />
</div>`;

type Data = {
	value: string,
}

export default {
	props: {
		nodeName: String,
		name: String,
		namespace: String,
		instanceId: {
			type: String,
			default: defaultInstanceId,
		},
		textareaRows: {
			type: String,
			default: "3",
		},
	},
	template,
	data(): Data {
		return {
			value: '',
		};
	},
	methods: {
		async loadValue() {
			const thatAny = this as any;
			const values = (await contentService.getFormFields(thatAny.namespace, thatAny.name, thatAny.instanceId))
				.map(val => {
					try {
						const parsed = JSON.parse(val);
						if (Array.isArray(parsed)) {
							return parsed.join('\n');
						}

						return parsed;
					}
					catch (err) {
						return val;
					}
				});

			thatAny.value = values.join('\n');
		}
	},
	async created() {
		const thatAny = this as any;
		await thatAny.loadValue();

		eventBus.$on('formDataUpdated', thatAny.loadValue);
	},
	async destroyed() {
		const thatAny = this as any;
		eventBus.$off('formDataUpdated', thatAny.loadValue);
	},
};
