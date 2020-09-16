import Vue from 'vue';

import genericComponents from './genericComponents';
import { JournalEntryTemplate } from '../models/journalModels';

function createTemplate(entryTemplate: string) {
	const template = `
		<div class="journal-entry">
			${entryTemplate}
		</div>
	`;

	return template;
}

type Data = {
	templateRenderFns: any[],
	formData: { [key: string]: string },
	formDataInvalid: {}, // no support yet
	test: { [key: string]: string },
}

export default {
	props: {
		entryTemplate: {
			type: Object as () => JournalEntryTemplate,
		},
		date: String,
		index: Number,
		content: Object,
	},
	data(): Data {
		return {
			templateRenderFns: [],
			formData: {},
			formDataInvalid: {},
			test: {},
		};
	},
	created() {
		const that = this as unknown as Data;
		const thatAny = this as any;
		const entryTemplate: JournalEntryTemplate = thatAny.entryTemplate;

		// Compile template
		const compiledTemplate = Vue.compile(createTemplate(thatAny.entryTemplate.template));

		thatAny.$options.staticRenderFns = [];
		thatAny._staticTrees = []

		for (const staticRenderFn of compiledTemplate.staticRenderFns) {
			thatAny.$options.staticRenderFns.push(staticRenderFn);
		}

		thatAny.templateRenderer = compiledTemplate.render;

		// Setup input handling
		that.formData = thatAny.content;
		for (const inputName of entryTemplate.inputNames) {
			const value = that.formData[inputName] || '';
			Vue.set(that.formData, inputName, value);
		}

	},
	destroyed() {
	},
	methods: {
		hasSlot(slotName: string): boolean {
			// @ts-ignore
			return !!this.$slots[slotName];
		},
		onFormDataInput(inputName: string, value: string) {
			const thatAny = this as any;

			thatAny.$emit('input', thatAny.date, thatAny.index, inputName, value);
		},
	},
	computed: {
		areTemplateElementsVisible(): boolean {
			const that = this as unknown as Data;
			const thatAny = this as any;
			const entryTemplate: JournalEntryTemplate = thatAny.entryTemplate;
			const hasEntryInputName = entryTemplate.hasEntryInputName;
			const hasEntryInputIsInverted = entryTemplate.hasEntryInputIsInverted;

			if (!hasEntryInputName) return true;

			const hasEntryInputValue = that.formData[hasEntryInputName];
			const hasEntry = hasEntryInputValue === 'true' ? true : false;
			const result = hasEntryInputIsInverted ? !hasEntry : hasEntry;

			return result;
		}
	},
	components: {
		...genericComponents
	},

	render(h: any) {
		const that = this as any;

		if (!that.templateRenderer) {
			return h('div', '<p>Laddar...</p>');
		}

		return that.templateRenderer();
	},
};
