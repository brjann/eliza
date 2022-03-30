//@ts-ignore
import { mapMultiRowFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import popup from './popup';
import popupPage from './popupPage';
import instructionsOverlay from './instructionsOverlay';
import { ProblemSolvingSolution } from '../models/problemSolvingModels';
import { SectionFooterMenuItem, SectionFooterMenuItemId } from '../models';
import { TranslationKey } from '../models/translation';

enum FooterMenuItem {
	List,
	Pick,
};

type Data = {
	index: number,
	selectedFooterMenuItemId: SectionFooterMenuItemId,
	solutionToDelete: ProblemSolvingSolution | null,
	visibilityRoot: Element | null,
	isInEditMode: boolean,
	showInstructions: boolean,
	addSolutionInputText: string,
	selectedSolutions: ProblemSolvingSolution[],
	solutionsTryPickValidation: Set<ProblemSolvingSolution>,
};

function createFooterMenuItems(labelList: string, labelPick: string): SectionFooterMenuItem[] {
	return [
		{
			id: FooterMenuItem.List,
			displayText: labelList,
			displayIcon: 'icons/listBlack.svg'
		},
		{
			id: FooterMenuItem.Pick,
			displayText: labelPick,
			displayIcon: 'icons/checkBlack.svg'
		}
	];
}

function createTemplate() : string {
	const problemSovlingTemplate = /*html*/`
		<div :id="id" class="problemsolving" v-observe-visibility="{
			callback: visibilityChanged,
			intersection: {
				root: visibilityRoot,
				rootMargin: '-20% 0%',
				threshold: 0,
			}
		}">

			<instructions-overlay v-if="showInstructions" id="problemSolvingListPickInstructions" once>
				<div class="font-weight-bold c-white text-center d-flex flex-column justify-content-center flex-grow-1">
					<span class="mb-5 mt-auto">{{ instructionOverlayText }}</span>
					<div class="d-flex flex-row justify-content-between mt-auto" style="margin-bottom: 15rem;">
						<div class="d-flex flex-column">
							<span class="mb-3">{{ instructionOverlayList }}</span>
							<img src="icons/arrowBlack.svg" class="filter-white" style="width: 9rem; height: 9rem;"/>
						</div>
						<div class="d-flex flex-column">
							<span class="mb-3">{{ instructionOverlayPick }}</span>
							<img src="icons/arrowBlack.svg" class="filter-white" style="width: 9rem; height: 9rem;"/>
						</div>
					</div>
				</div>
			</instructions-overlay>

			<div v-if="isListSelected()">
				<p class="mb-5">
					{{ labelListIntro }}
				</p>

				<div class="mb-3"><strong>{{ labelSolutionInputHeader }}</strong></div>

				<div class="add-solution-form">
					<input v-model="addSolutionInputText" ref="addSolutionInput" class="add-solution-input" type="text" :placeholder="labelSolutionInput" v-on:keypress.enter="addSolution"/>
					<button class="add-solution-button btn btn-primary" type="button" @click="addSolution"><img class="filter-white" src="icons/enterBlack.svg" /></button>
				</div>
			</div>

			<div v-else>
				<div v-if="visibleSolutions().length">
					<p class="mb-5">
						{{ labelPickIntro }}
					</p>

					<div class="mb-3"><strong>{{ labelSolutionPickHeader }}</strong></div>
				</div>

				<div v-else class="pinapple-circle d-flex flex-row justify-content-center align-items-center mx-auto">
					<img class="float-left filter-grey-bright mr-2" src="icons/pinappleBlack.svg" />
					<span style="max-width: 9rem;">{{ noSolutionsListedText }}</span>
				</div>
			</div>

			<div class="solution" :class="{ expanded: !isListSelected(), 'is-editing': isInEditMode, 'is-picking': !isListSelected() }" v-for="solution in visibleSolutions()">
				<div class="solution-inner-div justify-content-start" :class="[ ...solutionClasses(solution), { 'cursor-pointer': isInEditMode } ]" @click="onSolutionClick(solution)">
					<img v-if="isInEditMode && selectedSolutions.includes(solution)" src="icons/selectedBlack.svg" class="icon selected-icon selected"/>
					<img v-else-if="isInEditMode" src="icons/unselectedBlack.svg" class="icon selected-icon unselected"/>

					<span class="solution-summary py-2 px-4">{{ solution.summary }}</span>
				</div>

				<div v-if="!isListSelected()" class="solution-content mt-3">
					<div class="plan-div">
						<label>
							<p>{{ labelSolutionPros }}</p>
						</label>
						<input :placeholder="labelSolutionProsInput" v-model="solution.pros" :class="{ 'invalid-input': invalidPickInput(solution, 'pros') }"/>

						<label class="mt-3">
							<p>{{ labelSolutionCons }}</p>
						</label>
						<input :placeholder="labelSolutionConsInput" v-model="solution.cons" :class="{'invalid-input': invalidPickInput(solution, 'cons')}"/>

						<button v-if="hasSolutionChanged(solution)" class="btn btn-block btn-primary mt-4" @click="save(solution)">{{ labelSolutionSaveButton }}</button>
						<button v-if="!solution.picked" class="btn btn-block btn-primary mt-4" @click="pick(solution)">{{ labelSolutionPickButton }}</button>
						<div v-if="solution.picked" class="p-4 text-center bg-c-grey-bright">
							<span class="c-blue-dark button-text">{{ labelSolutionPicked }}</span>
						</div>
					</div>
				</div>
			</div>

			<div v-if="hasPickedSolutions()" class="mt-5 mb-3">
				<slot v-if="hasSlot('problem_solving_list_button_continue')" name="problem_solving_list_button_continue"></slot>
				<button v-else class="btn btn-block btn-primary" @click="next">{{ labelContinueButton }}</button>
			</div>

			<!-- No solutions selected popup -->
			<popup id="editNoSolutions">
				<popup-page id="popup-page-0" slot=popupPageSlot>
					<p>
						{{ labelPopupEditNoSolutions }}
					</p>
					<p>
						<button class="btn btn-block btn-primary" @click="onHidePopups">{{ closeLabel }}</button>
					</p>
				</popup-page>
			</popup>
		</div>`;

	return problemSovlingTemplate;
}

export default {
	template: createTemplate(),
	props: {
		id: String,
		namespace: String,
		instanceId: String,
		sectionIndex: String,
		labelListIntro: {
			type: String,
			default: 'Skriv ned så många förslag du bara kan på lösningar till ditt problem.'
		},
		labelPickIntro: {
			type: String,
			default: 'Lista fördelar och nackdelar med de lösningar du har föreslagit, välj sen vilka du vill jobba vidare med!'
		},
		labelSolutionInputHeader: {
			type: String,
			default: 'Skriv förslag på lösningar här:'
		},
		labelSolutionInput: {
			type: String,
			default: 'Skriv en lösning här'
		},
		labelSolutionPickHeader: {
			type: String,
			default: 'Skriv för- och nackdelar med dina lösningar här och välj sedan en lösning du vill prova:'
		},
		labelSolutionPros: {
			type: String,
			default: 'Fördelar'
		},
		labelSolutionCons: {
			type: String,
			default: 'Fördelar'
		},
		labelSolutionProsInput: {
			type: String,
			default: 'Skriv fördelar här'
		},
		labelSolutionConsInput: {
			type: String,
			default: 'Skriv nackdelar här'
		},
		labelMenuList: {
			type: String,
			default: 'Lista'
		},
		labelMenuPick: {
			type: String,
			default: 'Välj'
		},
		labelSolutionSaveButton: {
			type: String,
			default: 'Spara'
		},
		labelSolutionPickButton: {
			type: String,
			default: 'Välj'
		},
		labelSolutionPicked: {
			type: String,
			default: 'Lösning tillagd'
		},
		labelContinueButton: {
			type: String,
			default: 'Gå vidare till testa & utvärdera!'
		},
		labelPopupEditNoSolutions: {
			type: String,
			default: 'När du har skrivit lösningar kan du ändra dem här.',
		}
	},
	components: {
		popup,
		popupPage,
		instructionsOverlay,
	},
	computed: {
		...mapMultiRowFields('problemSolving', [
			'solutions'
		]),
		instructionOverlayText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.problemSolving_instructionsOverlayText);
		},
		instructionOverlayList(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.problemSolving_instructionsOverlayListSolutions);
		},
		instructionOverlayPick(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.problemSolving_instructionsOverlayPickSolutions);
		},
		noSolutionsListedText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.problemSolving_noSolutionsListed);
		},
		closeLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.general_close);
		},
	},
	data: () : Data => {
		return {
			index: 0,
			selectedFooterMenuItemId: FooterMenuItem.List,
			solutionToDelete: null,
			visibilityRoot: document.getElementById('app'),
			isInEditMode: false,
			showInstructions: false,
			addSolutionInputText: '',
			selectedSolutions: [],
			solutionsTryPickValidation: new Set(),
		};
	},
	methods: {
		visibleSolutions(): ProblemSolvingSolution[] {
			const thatAny = this as any;
			const solutions = thatAny.solutions as unknown as ProblemSolvingSolution[];
			return solutions.filter(solution => !solution.deletedFromList);
		},
		async addSolution(event: any) {
			const that = this as unknown as Data;
			const thatAny = this as any;

			const summary = that.addSolutionInputText;
			if (!summary || !summary.trim()) return;

			// @ts-ignore
			this.$store.commit('problemSolving/addSolution', summary);
			await this.saveState();

			that.addSolutionInputText = '';

			setTimeout(() => thatAny.$refs.addSolutionInput.focus(), 1);
		},
		async save(solution: ProblemSolvingSolution) {
			solution.volatileData.prosHash = solution.pros;
			solution.volatileData.consHash = solution.cons;
			await this.saveState();
		},
		async pick(solution: ProblemSolvingSolution) {
			const that = this as unknown as Data;
			const thatAny = this as any;

			that.solutionsTryPickValidation.add(solution);

			// Validation
			if (!solution.pros.trim() || !solution.cons.trim()) {
				thatAny.$forceUpdate();
				return;
			}

			// Check if this is the first solution to be picked
			if (!this.hasPickedSolutions()) {
				eventBus.$emit('action', 'popup', { popupid: 'problemsolving_first', sectionIndex: thatAny.sectionIndex });
			}

			// Pick the solution
			solution.picked = true;
			that.solutionsTryPickValidation.delete(solution);

			await this.save(solution);
		},
		next() {
			const that = this as any;

			eventBus.$emit('next', {
				sectionIndex: that.sectionIndex
			});
			eventBus.$emit('save');
		},
		hasPickedSolutions(): boolean {
			// @ts-ignore
			const solutions = this.solutions as unknown as ProblemSolvingSolution[];
			return solutions.some(solution => solution.picked);
		},
		onEnterNewSolution() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			that.selectedFooterMenuItemId = FooterMenuItem.List;

			eventBus.$emit('scrollToSection', thatAny.sectionIndex);
			setTimeout(() => thatAny.$refs.addSolutionInput.focus(), 1);
		},
		onHidePopups() {
			eventBus.$emit('hidepopups');
		},
		onFooterMenuSelected(menuItemId: SectionFooterMenuItemId) {
			const that = this as unknown as Data;
			that.selectedFooterMenuItemId = menuItemId;

			// @ts-ignore
			eventBus.$emit('scrollToSection', this.sectionIndex);
		},
		onSectionHeaderEditClick(sectionIndex: number) {
			const that = this as unknown as Data;
			const thatAny = this as any;
			if (String(thatAny.sectionIndex) !== String(sectionIndex)) return;

			if (!this.visibleSolutions().length) {
				eventBus.$emit('showPopup', 'editNoSolutions');
				setTimeout(() => eventBus.$emit('sectionHeaderEditSetClicked', that.index, false), 0);
			} else {
				that.isInEditMode = !that.isInEditMode;
			}
		},
		onSolutionClick(solution: ProblemSolvingSolution) {
			const that = this as unknown as Data;

			if (that.isInEditMode) {
				const existingIndex = that.selectedSolutions.indexOf(solution);
				if (existingIndex !== -1) {
					that.selectedSolutions.splice(existingIndex, 1);
				} else {
					that.selectedSolutions.push(solution);
				}

				this.emitDeleteActiveStatus();
			}
		},
		onDeleteMenuClicked() {
			const that = this as unknown as Data;

			if (!that.isInEditMode) return;

			const selectedCount = that.selectedSolutions.length;

			this.deleteSelectedSolutions();

			// Close edit mode after deletion
			if (selectedCount) {
				that.isInEditMode = false;
			}
		},
		onActiveSectionIndex(sectionIndex: number) {
			const that = this as unknown as Data;
			if (String(that.index) === String(sectionIndex)) {
				that.showInstructions = true;
			}
		},
		emitDeleteActiveStatus() {
			const that = this as unknown as Data;

			const deleteActive = that.selectedSolutions.length;
			eventBus.$emit('deleteMenuSetActive', that.index, deleteActive);
		},
		async saveState() {
			// @ts-ignore
			await this.$store.dispatch('problemSolving/save', { namespace: this.namespace, instanceId: this.instanceId });
			eventBus.$emit('saved');
		},
		isListSelected(): boolean {
			// Cannot check this in template for some reason
			const that = this as unknown as Data;
			return that.selectedFooterMenuItemId === FooterMenuItem.List;
		},
		isPickable(solution: ProblemSolvingSolution): boolean {
			return !solution.picked && (!!solution.pros.trim() || !!solution.cons.trim());
		},
		hasSolutionChanged(solution: ProblemSolvingSolution): boolean {
			if (solution.volatileData.prosHash !== solution.pros || solution.volatileData.consHash !== solution.cons) {
				return true;
			}

			return false;
		},
		visibilityChanged(isVisible: boolean, entry: any) {
			const that = this as unknown as Data;

			if (!that.isInEditMode) return;

			if (isVisible) {
				eventBus.$emit('deleteMenuSetVisible', that.index, true);
				this.emitDeleteActiveStatus();
			} else {
				eventBus.$emit('deleteMenuSetVisible', that.index, false);
			}
		},
		solutionClasses(solution: ProblemSolvingSolution): string[] {
			const that = this as unknown as Data;

			if (that.isInEditMode && that.selectedSolutions.includes(solution)) {
				return ['bg-c-blue-dark'];
			} else {
				return ['bg-c-blue-green-bright'];
			}
		},
		async deleteSelectedSolutions() {
			const thatAny = this as any;
			if (!thatAny.selectedSolutions.length) return;

			for (const solution of thatAny.selectedSolutions) {
				solution.deletedFromList = true;
			}
			thatAny.selectedSolutions = [];

			await this.saveState();

			this.emitDeleteActiveStatus();
			thatAny.$forceUpdate();
		},
		hasSlot(slotName: string): boolean {
			// @ts-ignore
			return !!this.$slots[slotName];
		},
		invalidPickInput(solution: ProblemSolvingSolution, input: string): boolean {
			const that = this as unknown as Data;

			// @ts-ignore
			return that.solutionsTryPickValidation.has(solution) && !solution[input].trim();
		}
	},
	watch: {
		isInEditMode(newValue: boolean) {
			const that = this as unknown as Data;
			const thatAny = this as any;

			eventBus.$emit('sectionHeaderEditSetClicked', that.index, newValue);
			eventBus.$emit('sectionEditOverlaySetVisible', that.index, newValue);
			eventBus.$emit('deleteMenuSetVisible', that.index, newValue);
			thatAny.emitDeleteActiveStatus();
		},
	},
	async mounted() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		const footerMenuItems = createFooterMenuItems(thatAny.labelMenuList, thatAny.labelMenuPick);
		eventBus.$emit('sectionFooterMenuSet', that.index, footerMenuItems, that.selectedFooterMenuItemId);
	},
	async created() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		that.index = thatAny.sectionIndex;

		eventBus.$on('action_problemsolving_enter_new_solution', thatAny.onEnterNewSolution);
		eventBus.$on('sectionFooterMenuSelected', thatAny.onFooterMenuSelected);
		eventBus.$on('sectionHeaderEditClick', thatAny.onSectionHeaderEditClick);
		eventBus.$on('deleteMenuClicked', thatAny.onDeleteMenuClicked);
		eventBus.$on('activeSectionIndex', thatAny.onActiveSectionIndex);
	},
	destroyed() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		eventBus.$emit('deleteMenuSetVisible', that.index, false);
		eventBus.$emit('sectionHeaderEditSetClicked', that.index, false);
		eventBus.$emit('sectionEditOverlaySetVisible', that.index, false);

		eventBus.$off('action_problemsolving_enter_new_solution', thatAny.onEnterNewSolution);
		eventBus.$off('sectionFooterMenuSelected', thatAny.onFooterMenuSelected);
		eventBus.$off('sectionHeaderEditClick', thatAny.onSectionHeaderEditClick);
		eventBus.$off('deleteMenuClicked', thatAny.onDeleteMenuClicked);
		eventBus.$off('activeSectionIndex', thatAny.onActiveSectionIndex);
	}
};
