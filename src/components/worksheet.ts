/**
 * Root component for Worksheet (not in the main menu though...)
 */

import worksheetsService from '../services/worksheetsService';
import { formatWorksheetText } from '../other/worksheet';
import contentService from '../services/contentService';
import progressDataService from '../services/progressDataService';
import alert from './alert';
import bubble from './bubble';
import popup from './popup';
import problemSolving from './problemSolving';
import range from './range';
import VueScrollTo from 'vue-scrollto';
import Vue from 'vue';

Vue.use(VueScrollTo);

type Metadata = {
	type: string;
	icon: string;
	group?: string;
};

type WorksheetData = {
	formData: any;
	sectionCount: number;
	sectionIndex: number;
	showPopup: string;
	popupFromSectionId: string;
	worksheet: any;
	metadata: Metadata;
};

/**
 * Worksheet component
 *
 * Here all methods, reactivity etc lives.
 * The reason it is a function returning an object is that we
 * want a fresh instance each time we run getWorksheetComponent()
 */
function getWorksheetComponent() {
	return {
		// data() must be constructed at runtime, see the wrapper component if you want to add data
		// This is just a placeholder for TypeScript to be happy
		data() { return {}; },

		template: '<p>Laddar...</p>',

		async mounted() {
			const that = this as unknown as WorksheetData;

			// Load form data from API
			const formData = await worksheetsService.getContentData(that.worksheet.moduleId, that.worksheet.id);
			if (formData && formData[that.worksheet.namespace]) {
				Object.keys(formData[that.worksheet.namespace]).forEach(formFieldName => {
					if (that.worksheet === undefined) { return; } // Stoopid TypeScript
					that.formData[formFieldName] = formData[that.worksheet.namespace][formFieldName];
				});

				// tslint:disable-next-line
				console.log('Form Data loaded from server: ', that.formData);
			}
		},

		methods: {
			setActiveCard(activeCardIndex: number) {
				const that = this as unknown as WorksheetData;
				that.sectionIndex = activeCardIndex;
			},

			// Button actions
			async action(actionNames: string, fromSectionIndex: string, data: string) {
				actionNames.split(',').forEach(async actionName => {
					try {
						// @ts-ignore
						await this['action_' + actionName](fromSectionIndex, data);
					} catch (err) {
						throw new Error('Could not run action: "' + actionName + '", err: ' + err.message);
					}
				});
			},
			async action_save() {
				const that = this as unknown as WorksheetData;

				const contentData = {} as any;
				contentData[that.worksheet.namespace] = that.formData;

				// tslint:disable-next-line
				console.log('Form data written to server:', that.formData);

				await contentService.putContent(contentData);
			},
			async action_complete() {
				const that = this as unknown as WorksheetData;
				await progressDataService.unlock(that.worksheet.moduleId, that.worksheet.namespace);
				// @ts-ignore
				this.$router.push('/');
			},
			action_next(sectionId: string) {
				const that = this as unknown as WorksheetData;
				if (that.metadata.type === 'carousel') {
					that.sectionIndex++;
				} else if (that.metadata.type === 'key-exercise') {
					console.log('popupFrom: ' + that.popupFromSectionId + ', sectionId: ' + sectionId);
					const srcSectionId = that.popupFromSectionId || sectionId;

					VueScrollTo.scrollTo('#section_heading_' + (Number(srcSectionId) + 1), 500, { container: '#content' });
					that.popupFromSectionId = '';
				}
			},
			action_previous(sectionId: string) {
				const that = this as unknown as WorksheetData;
				if (that.metadata.type === 'carousel') {
					that.sectionIndex--;
				} else if (that.metadata.type === 'key-exercise') {
					const srcSectionId = that.popupFromSectionId || sectionId;

					VueScrollTo.scrollTo('#section_heading_' + (Number(srcSectionId) - 1), 500, { container: '#content' });
					that.popupFromSectionId = '';
				}
			},
			action_popup(fromSectionId: string, popupid: string) {
				console.log('** Pop up! : ' + popupid);
				// @ts-ignore
				this.showPopup = popupid;
				this.popupFromSectionId = fromSectionId;
			},
			action_hidepopups() {
				// @ts-ignore
				this.showPopup = '';
			},
		},

		components: {
			alert,
			bubble,
			popup,
			problemsolving: problemSolving,
			range,
		},
	};
}

/**
 * Wrapper component.
 *
 * Loads worksheet data to build the template for the worksheet,
 * initializes and loads the worksheet component
 */
const wrapperComponent = {
	async created() {
		const { moduleId, worksheetId } = this.$route.params;

		this.worksheet = await worksheetsService.getById(Number(moduleId), Number(worksheetId));

		// Get metadata from worksheet tags
		this.metadata = this.worksheet.tags.reduce((acc: any, curr: any) => {
			const t = curr.split('=');
			acc[t[0]] = t[1];
			return acc;
		}, {});

		this.wsTemplate = await formatWorksheetText(this.worksheet.text, this.metadata.type);

		// Get the amount of "cards"/sections
		const templateDOM = document.createElement('div');
		templateDOM.innerHTML = this.wsTemplate;
		this.sectionCount = templateDOM.querySelectorAll('.eliza-carousel-item').length;

		// We must set all form data element names to make Vue reactivity work
		this.emptyFormData = {} as any;
		const namedElements = templateDOM.querySelectorAll('[name]');
		for (let i = 0; namedElements.length !== i; i++) {
			const el = namedElements[i] as HTMLInputElement;
			const elName = el.getAttribute('name');

			if (elName) {
				this.emptyFormData[elName] = '';
			}
		}

		// Set custom template stuff depending on "type" fetched from the API
		if (this.metadata.type === 'carousel') {
			this.wsTemplate = /*html*/`
				<div class="d-flex flex-column h-100" id="cards-container">
					${this.wsTemplate}
					<div class="eliza-carousel-selectors p-3 d-flex justify-content-center">
						<button class="mx-1 card-chooser" v-for="index in sectionCount" @click="setActiveCard(index)" :class="{active: sectionIndex === index}">&bullet;</button>
					</div>
				</div>`;
		} else if (this.metadata.type === 'key-exercise') {
			this.wsTemplate = /*html*/`<div>${this.wsTemplate}</div>`;
		} else {
			this.wsTemplate = /*html*/`<div>Type "${this.metadata.type}" is not supported, please use "carousel" or "key-exercise".</div>`;
		}

		this.wsDataLoaded = true;

		// Make sure the new wsData is actually used to create the new component
		this.$forceUpdate();
	},

	// We must do this to dynamically create the component
	render(h: (component: Vue.Component) => string) {
		// We can only build the worksheetComponent once we have this.wsTemplate complete,
		// otherwise Vue will cache the render of the old component.... that sucks
		if (this.wsDataLoaded) {
			const worksheetComponent = getWorksheetComponent();

			const worksheetData: WorksheetData = {
				formData: this.emptyFormData,
				sectionCount: this.sectionCount,
				sectionIndex: 1,
				showPopup: '',
				popupFromSectionId: '',
				worksheet: this.worksheet,
				metadata: this.metadata,
			};

			worksheetComponent.template = this.wsTemplate;
			worksheetComponent.data = () => {
				return worksheetData;
			};

			return h(worksheetComponent);
		} else {
			return h({ template: '<p>Laddar...</p>' });
		}

	},
} as any;

export default wrapperComponent;
