/**
 * Root component for Worksheet (not in the main menu though...)
 */
import Vue from 'vue';
import VueScrollTo from 'vue-scrollto';

import { DateTime } from 'luxon';
import * as uuid from 'uuid'

import bassApi from '../services/bassApi';
import { FormDataPrefix, WorksheetDetails } from '../models';
import worksheetsService from '../services/worksheetsService';
import { formatWorksheetText } from '../other/worksheet';
import contentService from '../services/contentService';
import progressDataService from '../services/progressDataService';
import sectionHeader from './sectionHeader';
import sectionFooterMenu from './sectionFooterMenu';
import sectionEditOverlay from './sectionEditOverlay';
import problemSolving from './problemSolving';
import problemSolvingList from './problemSolvingList';
import sleepWindowEstimate from './sleepWindowEstimate';
import sleepWindowConfiguration from './sleepWindowConfiguration';
import sleepWindowList from './sleepWindowList';
import sleepWindowRegister from './sleepWindowRegister';
import exposurePickSituations from './exposurePickSituations';
import exposureList from './exposureList';
import alcoholConfiguration from './alcoholConfiguration';
import alcoholGoal from './alcoholGoal';
import alcoholList from './alcoholList';
import alcoholRegister from './alcoholRegister';
import journal from './journal';
import instructionsOverlay from './instructionsOverlay';
import genericComponents from './genericComponents';
import eventBus from '../other/eventBus';
import { logout, createWorksheetContentKey, getTagValue } from '../other/utils';


// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import inputValidator from '../other/inputValidator';
import formDataStore from '../store/formDataStore';

Vue.use(VueScrollTo);

type Metadata = {
	type: string;
	icon: string;
	group?: string;
};

type WorksheetData = {
	formData: any;
	formDataInvalid: Map<string, 'NoValue' | 'Invalid' | 'Valid'>;
	sectionCount: number;
	sectionIndex: number;
	sectionViewIndex: number;
	previewSectionIndex: number | null;
	showPopup: string;
	popupFromSectionId: string;
	worksheet: WorksheetDetails;
	metadata: Metadata;
	instanceId: string;
	instanceName: string;
	swipingSection: number;
	scrollingXOffset: number;
	scrollingY: boolean;
	isSpecialContent: boolean;
};

function scrollToSection(sectionIndex: number, durationMs: number = 500) {
	// @ts-ignore
	VueScrollTo.scrollTo('#section_' + Number(sectionIndex), durationMs, { container: '#content' })
}

function findSectionIndex(target: string): number | null {
	// First look for section with target name
	const sectionWithName = document.querySelector(`.section[name="${target}"]`);
	if (sectionWithName) {
		const sectionIndex = Number(sectionWithName.id.replace('section_', ''));
		return sectionIndex;
	}

	// Else look for element with target name
	const targetElement = document.querySelector(`.${target.replace('<', '').replace('>', '')}`);
	if (!targetElement) {
		console.log(`findSectionIndex(), could not find target: ${target}`);
		return null;
	}

	let parent = targetElement.parentElement;
	let sectionIndex = null;
	while (parent) {
		if (parent.classList.contains('section')) {
			sectionIndex = Number(parent.id.replace('section_', ''));
			break;
		}

		parent = parent.parentElement;
	}

	return sectionIndex;
}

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

		created() {
			// @ts-ignore
			eventBus.$on('action', this.action);
			// @ts-ignore
			eventBus.$on('save', this.action_save);
			// @ts-ignore
			eventBus.$on('next', this.action_next);
			// @ts-ignore
			eventBus.$on('previous', this.action_previous);
			// @ts-ignore
			eventBus.$on('scrollTo', this.onScrollTo);
			// @ts-ignore
			eventBus.$on('scrollToSection', this.onScrollToSection);
			// @ts-ignore
			eventBus.$on('setActiveSection', this.onSetActiveSection);
			// @ts-ignore
			eventBus.$on('hidepopups', this.onHidePopups);
			// @ts-ignore
			eventBus.$on('goto', this.action_goto);
		},

		async mounted() {
			const that = this as unknown as WorksheetData;
			const thatAny = this as any;

			// Update store with active exercise type
			if (!thatAny.isSpecialContent) {
				thatAny.activeExerciseType = that.metadata.type;
			}

			// Load form data from API
			// and load store, store load should maybe be done in each component but there is a problem with scroll to when setting active section if we do that
			const [apiData] = await Promise.all([
				contentService.getContent([that.worksheet.namespace]),
				// @ts-ignore
				this.$store.dispatch('problemSolving/load', { namespace: that.worksheet.namespace, instanceId: that.instanceId }),
				//@ts-ignore
				this.$store.dispatch('sleepWindow/load', { namespace: that.worksheet.namespace, instanceId: that.instanceId }),
				//@ts-ignore
				this.$store.dispatch('exposure/load', { namespace: that.worksheet.namespace, instanceId: that.instanceId }),
				//@ts-ignore
				this.$store.dispatch('alcohol/load', { namespace: that.worksheet.namespace, instanceId: that.instanceId }),
				//@ts-ignore
				this.$store.dispatch('journal/load', { namespace: that.worksheet.namespace, instanceId: that.instanceId }),
			]);

			const contentData = apiData ? apiData[that.worksheet.namespace] || {} : {};

			const contentKey = createWorksheetContentKey(that.instanceId);
			if (contentData[contentKey]) {
				let instanceData: any = {};
				try {
					instanceData = JSON.parse(contentData[contentKey]);
				} catch (_err) {
					const err = _err as Error;
					console.log('Badly formated instance content data: ' + contentData[contentKey] + ', err: ' + err.message);
				}

				Object.keys(instanceData).forEach(formFieldKey => {
					if (that.worksheet === undefined || !formFieldKey.includes(FormDataPrefix)) { return; } // Stoopid TypeScript
					const formFieldName = formFieldKey.replace(FormDataPrefix, '');
					that.formData[formFieldName] = instanceData[formFieldKey];
					formDataStore.setValue(formFieldName, instanceData[formFieldKey]);
				});

				eventBus.$emit('formDataUpdated');

				// Scroll to last section index
				if (instanceData.currentSectionIndex) {
					if (that.metadata.type === 'key-exercise' || that.metadata.type === 'progress-key-exercise') {
						// @ts-ignore
						this.setActiveSection(Number(instanceData.currentSectionIndex), 1);
					}
				}

				// Set instance name if loaded
				if (instanceData.instanceName) {
					that.instanceName = instanceData.instanceName;
				}

				// tslint:disable-next-line
				console.log('Content data loaded from server: ', contentData);
			}
		},

		destroyed() {
			const thatAny = this as any;

			// @ts-ignore
			eventBus.$off('action', this.action);
			// @ts-ignore
			eventBus.$off('save', this.action_save);
			// @ts-ignore
			eventBus.$off('next', this.action_next);
			// @ts-ignore
			eventBus.$off('previous', this.action_previous);
			// @ts-ignore
			eventBus.$off('scrollTo', this.onScrollTo);
			// @ts-ignore
			eventBus.$off('scrollToSection', this.onScrollToSection);
			// @ts-ignore
			eventBus.$off('setActiveSection', this.onSetActiveSection);
			// @ts-ignore
			eventBus.$off('hidepopups', this.onHidePopups);
			// @ts-ignore
			eventBus.$off('goto', this.action_goto);

			// Reset store with active exercise type
			thatAny.activeExerciseType = '';
		},
		computed: {
			...mapFields([
				'activeExerciseType',
				'specialContent.myPage'
			]),
		},
		methods: {
			isSectionEnabled(sectionId: number): boolean {
				const that = this as unknown as WorksheetData;

				if (that.metadata.type === 'progress-key-exercise') {
					if (that.worksheet.tags.includes('edit-only-active-section')) {
						return sectionId === that.sectionIndex;
					} else {
						return sectionId <= that.sectionIndex;
					}
				} else {
					return true;
				}
			},
			isSectionVisible(sectionId: number, viewIndex: number): boolean {
				const that = this as unknown as WorksheetData;

				if (that.metadata.type === 'carousel') {
					return sectionId === that.sectionIndex || sectionId === that.previewSectionIndex;
				} else {
					return viewIndex === that.sectionViewIndex;
				}
			},
			isLastVisibleSection(sectionId: number): boolean {
				const that = this as unknown as WorksheetData;

				if (that.metadata.type === 'key-exercise' || that.metadata.type === 'progress-key-exercise') {
					return sectionId === that.sectionIndex;
				}

				return false;
			},
			isAtFirstSection(): boolean {
				const that = this as unknown as WorksheetData;

				if (Number(that.sectionIndex) === 0) {
					return true;
				}

				return false;
			},
			isAtLastSection(): boolean {
				const that = this as unknown as WorksheetData;

				if (Number(that.sectionIndex) === that.sectionCount - 1) {
					return true;
				}

				return false;
			},
			setActiveSection(activeCardIndex: number, scrollDurationMs: number = 500) {
				const that = this as unknown as WorksheetData;
				const sectionEl = document.querySelector(`div[id=section_${activeCardIndex}]`) as HTMLDivElement;

				that.sectionIndex = activeCardIndex;
				that.sectionViewIndex = sectionEl ? Number(sectionEl.dataset.viewIndex) : 0;

				eventBus.$emit('activeSectionIndex', that.sectionIndex);

				if (that.metadata.type === 'key-exercise' || that.metadata.type === 'progress-key-exercise') {
					Promise.resolve().then(() => scrollToSection(Number(that.sectionIndex), scrollDurationMs));
				} else if (that.metadata.type === 'carousel') {
					Promise.resolve().then(() => VueScrollTo.scrollTo('#carousel-container', scrollDurationMs, { container: '#content' }));
				}
			},

			// Button actions
			async action(actionNames: string, actionDataJsonStr: string) {
				const that = this as any;

				// Parse action data
				let actionData: any = {};
				if (typeof actionDataJsonStr === 'string') {
					try {
						actionData = actionDataJsonStr ? JSON.parse(actionDataJsonStr) : {};
					} catch (err) {
						console.log('Badly formated action data: ' + actionDataJsonStr + ', err: ' + err);
						return;
					}
				} else {
					// actionDataJsonStr is actually an object already
					actionData = actionDataJsonStr;
				}

				// Input validation
				that.formDataInvalid = {};
				if (actionData.validate) {
					actionData.validate.split(',').forEach((inputName: string) => {
						that.validateInput(inputName);
					});
				}

				// Run actions
				if (!Object.keys(that.formDataInvalid).length) {
					for (const actionName of actionNames.split(',')) {
						if (that['action_' + actionName]) {
							await that['action_' + actionName](actionData);
						}

						eventBus.$emit(`action_${actionName}`, actionData);
					}
				} else {
					// VueScrollTo.scrollTo(`#${Object.keys(that.formDataInvalid)[0]}`, 500, { container: '#content', force: true });
				}
			},
			validateInput(inputName: string): void {
				const that = this as any;

				const customIsValid = inputValidator.validate(that.worksheet.namespace, inputName, that.formData[inputName]);

				// invalid input handled by each component, don't do anything more here
				if (!customIsValid) {
					that.formDataInvalid[inputName] = 'Invalid';
					return;
				}

				const hasValue = that.formData[inputName] && that.formData[inputName].trim().length;
				if (!hasValue) {
					that.formDataInvalid[inputName] = 'NoValue';
				}
			},
			async action_save() {
				const that = this as unknown as WorksheetData;
				const instanceData: any = {};

				// Save form data
				// TODO: Actually use the store for formData instead of this.formData.. requires some more work though, keep store in sync for now
				for (const fieldName in that.formData) {
					formDataStore.setValue(fieldName, that.formData[fieldName]);
					instanceData[FormDataPrefix + fieldName] = that.formData[fieldName];
				}

				// Save current section index
				instanceData.currentSectionIndex = that.sectionIndex;

				// Save instance name
				instanceData.instanceName = that.instanceName;

				// Save new instance data
				const contentData = {} as any;
				const contentKey = createWorksheetContentKey(that.instanceId);
				contentData[that.worksheet.namespace] = {};
				contentData[that.worksheet.namespace][contentKey] = JSON.stringify(instanceData);

				await Promise.all([
					contentService.putContent(contentData),
					progressDataService.updateInstance(that.worksheet, that.instanceId, that.instanceName),
				]);

				console.log('Content data written to server:', JSON.stringify(contentData));

				eventBus.$emit('saved');
			},
			async action_complete(data: any) {
				const that = this as unknown as WorksheetData;

				await progressDataService.completeInstance(that.worksheet, that.instanceId, that.instanceName);

				const dataNextPage = data.nextPage;
				let routeTarget = (that.metadata.type === 'key-exercise' || that.metadata.type === 'progress-key-exercise') ? '/key-exercises' : '/';
				if (dataNextPage === 'main_menu') {
					routeTarget = '/';
				} else if (dataNextPage === 'key_exercises') {
					routeTarget = '/key-exercises';
				}

				// @ts-ignore
				this.$router.push(routeTarget);
			},
			action_next(data: any) {
				const that = this as unknown as WorksheetData;

				const sectionIndex = (data ? data.sectionIndex : undefined) || that.sectionIndex;
				const srcSectionId = (data && data.fromPopupId ? that.popupFromSectionId || sectionIndex : sectionIndex);

				if (that.metadata.type === 'carousel') {
					if (that.sectionIndex >= that.sectionCount - 1) return;

					this.setActiveSection(that.sectionIndex + 1);
				} else if (that.metadata.type === 'key-exercise' || that.metadata.type === 'progress-key-exercise') {
					this.setActiveSection(Number(srcSectionId) + 1);
				}
			},
			action_previous(data: any) {
				const that = this as unknown as WorksheetData;

				const sectionIndex = (data ? data.sectionIndex : undefined) || that.sectionIndex
				const srcSectionId = (data && data.fromPopupId ? that.popupFromSectionId || sectionIndex : sectionIndex);

				if (that.metadata.type === 'carousel') {
					if (that.sectionIndex === 0) return;

					this.setActiveSection(that.sectionIndex - 1);
				} else if (that.metadata.type === 'key-exercise' || that.metadata.type === 'progress-key-exercise') {
					this.setActiveSection(Number(srcSectionId) - 1);
				}
			},
			action_popup(data: any) {
				const that = this as unknown as WorksheetData;

				if (!data.popupid) throw new Error('Missing valid action data popupid');

				that.showPopup = data.popupid || '';
				that.popupFromSectionId = data.sectionIndex || that.sectionIndex;
			},
			action_hidepopups() {
				// @ts-ignore
				this.showPopup = '';
			},
			async action_logout() {
				await logout();
			},
			action_messages() {
				// @ts-ignore
				this.$router.push('/profile/messages');
			},
			action_collapse_sub_sections() {
				eventBus.$emit('subSectionCollapse');
			},
			async action_send_support_request(data: any) {
				const message = data.supportMessage || 'Användaren har begärt att få kontakt med handläggare';
				await bassApi.postErrorReport(message);
			},
			action_goto(data: any) {
				const target = data.target;
				if (!target) {
					console.log('action_goto(), target not specified');
					return;
				};

				const sectionIndex = findSectionIndex(target);
				if (!sectionIndex) {
					console.log(`action_goto(), could not find section parent to target: ${target}`);
					return;
				}

				this.setActiveSection(sectionIndex);
			},
			onScrollTo(destination: string) {
				VueScrollTo.scrollTo(destination, 500, { container: '#content', force: true });
			},
			onScrollToSection(sectionIndex: string) {
				scrollToSection(Number(sectionIndex));
			},
			onSetActiveSection(sectionIndex: number) {
				this.setActiveSection(Number(sectionIndex));
			},
			onHidePopups() {
				this.action_hidepopups();
			},
			onFormDataInput(inputName: string, value: string) {
				const that = this as unknown as WorksheetData;

				that.formData[inputName] = value;
				formDataStore.setValue(inputName, value);
			},
			onInstanceNameInput(instanceName: string) {
				const that = this as unknown as WorksheetData;

				that.instanceName = instanceName;
			},
			// @ts-ignore
			onDragged({ el, offsetX, offsetY, first, last }) {
				const that = this as unknown as WorksheetData;
				const scrollOffsetThreshold = 15;

				if (first) return;
				if (!that.scrollingY && !that.scrollingXOffset && Math.abs(offsetX) > scrollOffsetThreshold) {
					that.scrollingXOffset = offsetX;
					that.swipingSection = that.sectionIndex;
				}

				if (!that.scrollingXOffset && Math.abs(offsetY) > scrollOffsetThreshold) that.scrollingY = true;

				if (that.scrollingY && last) {
					that.scrollingY = false;
					return;
				}

				if (that.swipingSection === -1) return;

				const element = document.querySelector(`#section_${that.swipingSection}`) as HTMLElement;

				// Ignore in desktop mode
				const sectionBoundingRect = element.getBoundingClientRect();
				const sectionWidth = sectionBoundingRect ? sectionBoundingRect.width : 0;
				if (sectionWidth >= 996) return;

				// Reset when swipe is stopped
				if (last) {
					if (that.previewSectionIndex !== null) {
						const previewEl = document.querySelector(`#section_${that.previewSectionIndex}`) as HTMLElement;
						if (previewEl) {
							previewEl.style.left = '';
						}
					}

					that.swipingSection = -1;
					that.scrollingXOffset = 0;
					that.scrollingY = false;

					element.style.left = '';
					that.previewSectionIndex = null;
					return;
				}

				// Prevent X and Y scrolling from interfereing
				if (that.scrollingY || !that.scrollingXOffset) return;

				// Start counting offset from threashold offset that initiated the swipe
				offsetX -= that.scrollingXOffset;

				const nextSign: number = (offsetX <= 0 ? 1 : -1);

				// Check if there is a prev or next section card
				const previewSectionIndex = that.swipingSection + nextSign;

				// TODO: Preview is disabled for now (commented out below) since margin auto doesn't work
				// for the previewed section and left position of the currently swiping section get messed up

				// if (previewSectionIndex !== that.previewSectionIndex) {
				// 	const oldPreview = document.querySelector(`#section_${that.previewSectionIndex}`) as HTMLElement;
				// 	if (oldPreview) {
				// 		oldPreview.style.left = '';
				// 	}
				// }

				if (previewSectionIndex < 0 || previewSectionIndex >= that.sectionCount) {
					that.previewSectionIndex = null;
					return;
				}

				// that.previewSectionIndex = previewSectionIndex;
				//const width = element.getBoundingClientRect().width;

				// Calc offset
				const offsetMultiplier = 1;
				if (nextSign === -1) {
					// element.style.left = `${-width + offsetX * offsetMultiplier}px`; - when preview is used
					element.style.left = `${offsetX * offsetMultiplier}px`;
				} else {
					element.style.left = `${offsetX * offsetMultiplier}px`;
				}

				// // Show and tranform prev or next section card
				// const previewEl = document.querySelector(`#section_${previewSectionIndex}`) as HTMLElement;
				// if (previewEl) {
				// 	const gap = width * 0.1;

				// 	if (nextSign === 1) {
				// 		previewEl.style.left = `${offsetX * offsetMultiplier + gap}px`;
				// 	} else {
				// 		previewEl.style.left = `${offsetX * offsetMultiplier - width - gap}px`;
				// 	}
				// }
			},
			swipeLeftHandler() {
				this.action_next({});
			},
			swipeRightHandler() {
				this.action_previous({});
			},
		},

		components: {
			sectionHeader,
			sectionFooterMenu,
			sectionEditOverlay,
			problemSolving,
			problemSolvingList,
			sleepWindowEstimate,
			sleepWindowConfiguration,
			sleepWindowList,
			sleepWindowRegister,
			exposurePickSituations,
			exposureList,
			alcoholConfiguration,
			alcoholGoal,
			alcoholList,
			alcoholRegister,
			journal,
			instructionsOverlay,
			...genericComponents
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
	props: {
		moduleId: {
			type: String,
			default: '',
		},
		worksheetId: {
			type: String,
			default: '',
		},
		instanceId: {
			type: String,
			default: '',
		}
	},
	async created() {
		const thatAny = this as any;

		const moduleId = this.$route.params.moduleId || this.moduleId;
		const worksheetId = this.$route.params.worksheetId || this.worksheetId;
		const instanceId = this.$route.params.instanceId || this.instanceId;

		this.worksheet = await worksheetsService.getById(Number(moduleId), Number(worksheetId));

		this.$store.commit('updateCurrentNamespace', this.worksheet.namespace);

		formDataStore.clear();
		formDataStore.setCurrentNamespace(this.worksheet.namespace);

		this.isSpecialContent = this.$store.getters.isSpecialContent(this.worksheet);

		// Create new instance if not specified
		this.currentInstanceId = instanceId || uuid.v4();

		const [namespaceProgressData, progressData] = await Promise.all([
			progressDataService.getNamespaceProgressData(this.worksheet),
			progressDataService.getInstance(this.worksheet, this.instanceId)
		]);

		if (!progressData || !progressData.instanceName) {
			const instanceNameFromTag = getTagValue('instance-name', this.worksheet.tags);

			if (instanceNameFromTag) {
				this.instanceName = instanceNameFromTag;

				if (this.worksheet.tags.includes('instance-name-incremental')) {
					const count = namespaceProgressData.instanceCounter ? namespaceProgressData.instanceCounter + 1 : 1;

					if (count !== 1 || this.worksheet.tags.includes('instance-name-incremental-include-1')) {
						this.instanceName = `${this.instanceName} ${count}`
					}
				}
			} else if (this.worksheet.tags.includes('instance-name-week')) {
				this.instanceName = `v.${DateTime.local().weekNumber}`;
			} else {
				const locale = thatAny.$store.getters.getLocale();
				this.instanceName = DateTime.local().toLocaleString({ locale, day: 'numeric', month: 'short', year: 'numeric' });
			}
		}

		// Get metadata from worksheet tags
		this.metadata = this.worksheet.tags.reduce((acc: any, curr: any) => {
			const t = curr.split('=');
			acc[t[0]] = t[1];
			return acc;
		}, {});

		// If type is unknown set it
		if (!['carousel', 'key-exercise', 'progress-key-exercise'].includes(this.metadata.type)) {
			this.metadata.type = 'key-exercise';
		}

		this.wsTemplate = await formatWorksheetText(this.worksheet, this.metadata.type, this.currentInstanceId);

		// Get the amount of "cards"/sections
		const templateDOM = document.createElement('div');
		templateDOM.innerHTML = this.wsTemplate;
		this.sectionCount = templateDOM.querySelectorAll('.section').length;

		// We must set all form data element names to make Vue reactivity work
		this.emptyFormData = {} as any;
		this.emptyFormDataInvalid = {} as any;
		const namedElements = templateDOM.querySelectorAll('[name]');
		for (let i = 0; namedElements.length !== i; i++) {
			const el = namedElements[i] as HTMLInputElement;
			const elName = el.getAttribute('name');

			if (elName) {
				this.emptyFormData[elName] = '';
				this.emptyFormDataInvalid[elName] = 'Valid';
			}
		}

		// Set whether "fake now" should be enabled
		this.$store.commit('updateUseFakeNow', this.worksheet.tags.includes('fake-date'));

		// Set custom template stuff depending on "type" fetched from the API
		if (this.metadata.type === 'carousel') {
			this.wsTemplate = /*html*/`
				<div class="d-flex flex-column flex-grow-1" id="carousel-container">
					${this.wsTemplate}
					<div class="eliza-carousel-selectors p-3 d-flex justify-content-center">
						<div class="card-chooser-div" v-for="index in sectionCount" ><button class="mx-1 card-chooser" @click="setActiveSection(index - 1)" :class="{active: sectionIndex === index - 1}">&bullet;</button></div>
					</div>
				</div>`;
		} else if (this.metadata.type === 'key-exercise' || this.metadata.type === 'progress-key-exercise' || this.metadata.type === 'page') {
			this.wsTemplate = /*html*/`
				<div class="key-exercise-content">
					${this.wsTemplate}
				</div>`;
		} else {
			this.wsTemplate = /*html*/`<div>Type "${this.metadata.type}" is not supported, please use "carousel", "key-exercise" or "progress-key-exercise".</div>`;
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
				formDataInvalid: this.emptyFormDataInvalid,
				sectionCount: this.sectionCount,
				sectionIndex: 0,
				sectionViewIndex: 0,
				previewSectionIndex: null,
				showPopup: '',
				popupFromSectionId: '',
				worksheet: this.worksheet,
				metadata: this.metadata,
				instanceId: this.currentInstanceId,
				instanceName: this.instanceName,
				swipingSection: -1,
				scrollingXOffset: 0,
				scrollingY: false,
				isSpecialContent: this.isSpecialContent,
			};

			worksheetComponent.template = this.wsTemplate;
			worksheetComponent.data = () => {
				return worksheetData;
			};

			// @ts-ignore
			return h(worksheetComponent);
		} else {
			return h({ template: '<p>Laddar...</p>' });
		}

	},
} as any;

export default wrapperComponent;
