import contentService from '../services/contentService';
import eventBus from '../other/eventBus';
import { defaultInstanceId } from '../other/utils';
import formDataStore from '../store/formDataStore';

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
		async loadValues(event: { namespace: string, name: string }) {
			const thatAny = this as any;
			const { name } = event ?? {};

			if (!thatAny.namespace || !thatAny.name || (!!name && name !== thatAny.name)) {
				console.log(`LinkedInput: Skipping loadValues for namespace "${thatAny.namespace}" and name "${thatAny.name}"`);
				return;
			}

			thatAny.value = thatAny.formDataValues().join('\n');
		},
		formDataValues(): string[] {
			const thatAny = this as any;
			const formValue = formDataStore.getValueFromNamespace(thatAny.namespace, thatAny.name);

			const values: string[] = [];

			try {
				const parsed = JSON.parse(formValue);
				if (Array.isArray(parsed)) {
					values.push(...parsed);
				} else {
					values.push(parsed ?? formValue);
				}
			}
			catch (err) {
				values.push(formValue);
			}


			return values;
		},
	},
	async created() {
		const thatAny = this as any;
		eventBus.$on('formDataUpdated', thatAny.loadValues);
	},
	mounted() {
		const thatAny = this as any;
		thatAny.loadValues();
	},
	async destroyed() {
		const thatAny = this as any;
		eventBus.$off('formDataUpdated', thatAny.loadValues);
	},
};
