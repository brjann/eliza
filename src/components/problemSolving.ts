import Vue from 'vue';
import { DateTime } from 'luxon';
//@ts-ignore
import { mapMultiRowFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import bubble from './bubble';
import bubblePage from './bubblePage';
import popup from './popup';
import popupPage from './popupPage';
import { solutionHash, reviewHash } from '../other/problemSolvingHelpers';
import { ProblemSolvingSolution } from '../models/problemSolvingModels';

type Data = {
	index: number,
	reviewOptions: string[],
	templateRenderFns: any[],
	showPopup: string,
	solutionToDelete: ProblemSolvingSolution | null,
	isInEditMode: boolean,
	visibilityRoot: any,
	selectedSolutions: ProblemSolvingSolution[],
};

function createTemplate(problemSolvingComponent: any) : string {
	const problemSovlingTemplate = /*html*/`
		<div :id="id" class="problemsolving" v-observe-visibility="{
			callback: visibilityChanged,
			intersection: {
				root: visibilityRoot,
				rootMargin: '-20% 0%',
				threshold: 0,
			}
		}">
			<div class="solution" :class="{ expanded: solution.volatileData.show, 'in-edit': isInEditMode }" v-for="solution in pickedSolutions">
				<div @click="toggleSolution(solution)" class="solution-inner-div cursor-pointer" :class="[ ...solutionClasses(solution), { showing: solution.volatileData.show, 'solution-done': isReviewed(solution) }]">
					<img v-if="isInEditMode && selectedSolutions.includes(solution)" src="icons/checkBlack.svg" class="edit-select-icon"/>
					<img v-else-if="isInEditMode" src="icons/circleBlack.svg" class="edit-select-icon"/>

					<span v-if="!isInEditMode" class="solution-summary-expand d-flex align-items-center"><img class="icon-problemsolving-expand" :class="{ 'rotate-180': solution.volatileData.show }" src="icons/downArrowActive.svg" alt="Expandera"/></span>
					<span class="solution-summary py-2 px-4 w-75">{{ solution.summary }}</span>
					<span v-if="!solution.volatileData.show" class="solution-summary-icons">
						<span v-if="isReviewed(solution)" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/checkActive.svg" alt="Har utvärderat!"/></span>
						<span v-if="!isReviewed(solution) && solution.planned" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/clockActive.svg" alt="Planerad!"/></span>
					</span>
				</div>

				<div class="solution-content mt-3" v-if="solution.volatileData.show">
					<div class="problemsolving-plan-div">
						<label>
							<p>{{ labelSolutionPlan }}</p>
						</label>
						<textarea rows="3" :placeholder="labelSolutionPlanInput" v-model="solution.plan" :class="{'invalid-input': solution.volatileData.invalidPlan}"></textarea>

						<label v-if="!solution.planned || solution.volatileData.showWhen">
							<p>{{ labelSolutionPlanWhen }} <span v-if="solutionWhenMaxDays">(0 - {{ solutionWhenMaxDays }})</span></p>
						</label>

						<input v-if="!solution.planned || solution.volatileData.showWhen" type="number" v-model="solution.volatileData.whenInDays" @input="onSolutionWhenDaysChanged(solution)" :placeholder="labelSolutionPlanWhenInput" :class="{'invalid-input': solution.volatileData.invalidWhen}"/>
						<label v-if="solution.volatileData.whenInDays || solution.planned" @click="toggleShowWhen(solution)">
							<p class="d-flex">
								<img class="icon-problemsolving" src="icons/calendarBlueGreenDark.svg"/>&nbsp;&nbsp;
								<span v-if="solution.volatileData.whenInDays !== '' && (!solution.volatileData.whenInDays || isNaN(solution.volatileData.whenInDays) || Number(solution.volatileData.whenInDays) < 0 || (solutionWhenMaxDays && Number(solution.volatileData.whenInDays)) > Number(solutionWhenMaxDays))" class="text-danger">Felaktigt antal dagar</span></span>
								<span v-else>{{ labelSolutionPlannedWhen }} &nbsp;<span>{{ formatWhenDate(solution.when) }}</span></span>
							</p>
						</label>

						<button v-if="!solution.planned || hasSolutionChanged(solution)" class="btn btn-block btn-primary mt-4" @click="save(solution)">Spara</button>
						<button class="btn btn-block btn-primary mt-4" @click="review(solution)" v-if="solution.planned && !solution.volatileData.showReview && !isReviewed(solution)">Utvärdera</button>

						<div v-if="!solution.planned">${problemSolvingComponent.bubbleSolutionPlan}</div>
						<div v-if="solution.planned && !solution.volatileData.showReview && !isReviewed(solution)">${problemSolvingComponent.bubbleSolutionPlanned}</div>
					</div>

					<div v-if="solution.volatileData.showReview || isReviewed(solution)" class="problemsolving-review-div">
						<div class="position-relative" v-if="solution.volatileData.showReview && !isReviewed(solution)"><img class="icon-problemsolving icon-problemsolving-review-close" src="icons/problemsolving/close.svg" @click="solution.volatileData.showReview = false;"/></div>
						<div class="problemsolving-inner-review-div">
							<label class="pr-5">
								<p>{{ labelSolutionReviewEmotions }}</p>
							</label>
							<div class="review-group">
								<div class="review-group-item" :class="{ checked: isOptionSelected(reviewOption, solution) }" @click="toggleReviewOption(solution, reviewOption)" v-for="reviewOption in reviewOptions">
									<img v-if="!isOptionSelected(reviewOption, solution)" class="icon-review-option" src="icons/problemsolving/checkInactive.svg"/>
									<img v-if="isOptionSelected(reviewOption, solution)" class="icon-review-option" src="icons/problemsolving/checkActive.svg"/>
									<span class="align-middle">{{ reviewOption }}</span>
								</div>
							</div>

							<label>
								<p>{{ labelSolutionReviewText }}</p>
							</label>
							<textarea rows="3" :placeholder="labelSolutionReviewTextInput" v-model="solution.reviewText"></textarea>

							<button v-if="!isReviewed(solution) || hasReviewChanged(solution)" class="btn btn-block btn-primary" @click="saveReview(solution)">Spara</button>

							${problemSolvingComponent.bubbleSolutionReview}
						</div>
					</div>
				</div>
			</div>

			<!-- Review problem button -->
			<div v-if="hasReviewed()" class="mt-5 mb-3">
				<slot v-if="hasSlot('problem_solving_button_continue')" name="problem_solving_button_continue"></slot>
				<button v-else class="btn btn-block btn-primary" @click="next">{{ labelReviewProblemButton }}</button>
			</div>
		</div>`;

	return problemSovlingTemplate;
}

export default {
	props: {
		id: String,
		namespace: String,
		instanceId: String,
		sectionIndex: String,
		solutionWhenMaxDays: {
			type: String,
			default: ''
		},
		labelSolutionInput: {
			type: String,
			default: 'Skriv en lösning här'
		},
		labelSolutionPlan: {
			type: String,
			default: 'Jag ska:'
		},
		labelSolutionPlanInput: {
			type: String,
			default: 'Skriv din plan här'
		},
		labelSolutionPlanWhen: {
			type: String,
			default: 'Välj om hur många dagar du ska utvärdera:'
		},
		labelSolutionPlanWhenInput: {
			type: String,
			default: 'Skriv antal dagar här:'
		},
		labelSolutionPlannedWhen: {
			type: String,
			default: 'Utvärdering:'
		},
		labelSolutionReviewEmotions: {
			type: String,
			default: 'Hur kände du dig när du gjorde det?'
		},
		labelSolutionReviewText: {
			type: String,
			default: 'Utveckla gärna:'
		},
		labelSolutionReviewTextInput: {
			type: String,
			default: 'Skriv din text här'
		},
		labelReviewProblemButton: {
			type: String,
			default: 'Utvärdera problem'
		},
		bubbleSolutionPlan: {
			type: String,
			default: ''
		},
		bubbleSolutionPlanned: {
			type: String,
			default: ''
		},
		bubbleSolutionReview: {
			type: String,
			default: ''
		},
	},
	components: {
		bubble,
		bubblePage,
		popup,
		popupPage,
	},
	computed: {
		...mapMultiRowFields('problemSolving', [
			'solutions'
		]),
		pickedSolutions(): ProblemSolvingSolution[] {
			const solutions = this.solutions as unknown as ProblemSolvingSolution[];
			return solutions.filter(solution => solution.picked);
		},
	},
	render(h: any) {
		const that = this as any;

		if (!that.templateRenderer) {
			return h('div', '<p>Laddar...</p>');
		}

		return that.templateRenderer();
	},
	data: (): Data => {
		return {
			index: 0,
			reviewOptions: ['Glad', 'Ledsen', 'Hoppfull', 'Skeptisk', 'Lugn', 'Orolig', 'Fokuserad', 'Splittrad'],
			templateRenderFns: [],
			showPopup: '',
			solutionToDelete: null,
			isInEditMode: false,
			visibilityRoot: document.getElementById('app'),
			selectedSolutions: [],
		};
	},

	methods: {
		visibilityChanged(isVisible: boolean, entry: any) {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (!thatAny.isInEditMode) return;

			if (isVisible) {
				eventBus.$emit('deleteMenuSetVisible', that.index, true);
				this.emitDeleteActiveStatus();
			} else {
				eventBus.$emit('deleteMenuSetVisible', that.index, false);
			}
		},
		async save(solution: any) {
			const that = this as any;

			// Check that input is valid
			if (solution.volatileData.whenInDays !== '') {
				const inDays = solution.volatileData.whenInDays ? Number(solution.volatileData.whenInDays) : NaN;
				solution.volatileData.invalidWhen = (isNaN(inDays) || inDays < 0 || (that.solutionWhenMaxDays && inDays > Number(that.solutionWhenMaxDays)));
				solution.volatileData.invalidPlan = (solution.plan.trim() === '');

				if (solution.volatileData.invalidWhen || solution.volatileData.invalidPlan) {
					return;
				}
			}

			// Show popup
			if (!solution.planned) {
				that.$emit('action_popup', { popupid: 'problemsolving_planned' });
			}

			// Update solution
			solution.planned = true;
			solution.volatileData.solutionHash = solutionHash(solution);
			solution.volatileData.showWhen = false;

			that.hideAllSolutions();

			await this.saveState();
			eventBus.$emit('saved');
		},

		async saveReview(solution: any) {
			const that = this as any;

			solution.volatileData.reviewHash = reviewHash(solution);

			that.$emit('action_popup', { popupid: 'problemsolving_reviewed' });

			await this.saveState();
			eventBus.$emit('saved');

			that.hideAllSolutions();
			eventBus.$emit('scrollToSection', that.sectionIndex);
		},
		review(solution: any) {
			solution.volatileData.showReview = true;
		},
		toggleSolution(solutionToToggle: ProblemSolvingSolution) {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (that.isInEditMode) {
				const existingIndex = that.selectedSolutions.indexOf(solutionToToggle);
				if (existingIndex !== -1) {
					that.selectedSolutions.splice(existingIndex, 1);
				} else {
					that.selectedSolutions.push(solutionToToggle);
				}

				this.emitDeleteActiveStatus();
				return;
			}

			// Toggle current solution and hide all other
			for (const solution of thatAny.solutions) {
				if (solution === solutionToToggle && solutionToToggle.volatileData.show) {
					solutionToToggle.volatileData.show = false;
				} else if (solution === solutionToToggle) {
					solutionToToggle.volatileData.show = true;
				} else {
					solution.volatileData.show = false;
				}
			}
		},
		hideAllSolutions() {
			const that = this as any;

			for (const solution of that.solutions) {
				solution.volatileData.show = false;
			}
		},
		toggleReviewOption(solution: any, option: string) {
			const existingIndex = solution.reviewOptions.indexOf(option);

			if (existingIndex !== -1) {
				solution.reviewOptions.splice(existingIndex, 1);
			} else {
				solution.reviewOptions.push(option);
			}
		},
		isOptionSelected(option: string, solution:any) {
			return solution.reviewOptions.includes(option)
		},
		onSolutionWhenDaysChanged(solution: any) {
			if (!solution.volatileData.whenInDays) {
				solution.when = '';
				return;
			}

			solution.when = DateTime
				.local()
				.plus({'days': solution.volatileData.whenInDays})
				.toISO();

		},
		formatWhenDate(date: string) : string {
			if (!date) return '';

			return DateTime
				.fromISO(date)
				.toLocaleString({locale: 'sv-SE', day: 'numeric', month: 'long'});
		},
		isReviewed(solution: any): boolean {
			return (!!solution.reviewText || !!solution.reviewOptions.length);
		},
		hasReviewed(): boolean {
			const that = this as any;
			const pickedSolutions = that.pickedSolutions as unknown as ProblemSolvingSolution[];
			return pickedSolutions.some(solution => this.isReviewed(solution))
		},
		hasSolutionChanged(solution: any): boolean {
			return (solution.volatileData.solutionHash !== solutionHash(solution));
		},
		hasReviewChanged(solution: any): boolean {
			return (solution.volatileData.reviewHash !== reviewHash(solution));
		},
		onHidePopups() {
			// @ts-ignore
			this.showPopup = '';
		},
		toggleShowWhen(solution: any) {
			let whenInDays = '';

			if (solution.volatileData.showWhen) {
				solution.volatileData.showWhen = false;
				return;
			}

			if (solution.when) {
				const when = DateTime.fromISO(solution.when)
				let now = DateTime.local();

				let calculatedWhenInDays = DateTime
					.fromObject({
						year: when.year,
						month: when.month,
						day: when.day
					})
					.diff(DateTime.fromObject({
						year: now.year,
						month: now.month,
						day: now.day
					}), 'days')
					.days;

				whenInDays = calculatedWhenInDays < 0 ? '' : String(calculatedWhenInDays);
			}

			solution.volatileData.whenInDays = whenInDays;
			solution.volatileData.showWhen = true;

		},
		async onSave() { // TODO, Not sure which component to put this in
			await this.saveState();
		},
		async saveState() {
			// @ts-ignore
			await this.$store.dispatch('problemSolving/save', { namespace: this.namespace, instanceId: this.instanceId });
		},
		hasSlot(slotName: string): boolean {
			// @ts-ignore
			return !!this.$slots[slotName];
		},
		next() {
			const that = this as any;

			eventBus.$emit('next', {
				sectionIndex: that.sectionIndex
			});
			eventBus.$emit('save');
		},
		emitDeleteActiveStatus() {
			const that = this as unknown as Data;

			const deleteActive = that.selectedSolutions.length;
			eventBus.$emit('deleteMenuSetActive', that.index, deleteActive);
		},
		onSectionHeaderEditClick(sectionIndex: number) {
			const thatAny = this as any;
			if (String(thatAny.sectionIndex) !== String(sectionIndex)) return;

			thatAny.isInEditMode = !thatAny.isInEditMode;
		},
		solutionClasses(solution: ProblemSolvingSolution): string[] {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (thatAny.isInEditMode && that.selectedSolutions.includes(solution)) {
				return ['bg-c-blue-dark'];
			} else {
				return ['bg-c-blue-green-bright'];
			}
		},
		onDeleteMenuClicked() {
			const that = this as unknown as Data;

			if (!that.isInEditMode) return;

			this.deleteSelectedSolutions();
		},
		async deleteSelectedSolutions() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (!thatAny.selectedSolutions.length) return;

			for (const solution of that.selectedSolutions) {
				solution.picked = false;
			}
			that.selectedSolutions = [];

			await this.saveState();

			this.emitDeleteActiveStatus();
			thatAny.$forceUpdate();
		},
	},
	watch: {
		isInEditMode(newValue: boolean) {
			const that = this as unknown as Data;
			const thatAny = this as any;

			eventBus.$emit('sectionHeaderEditSetClicked', thatAny.sectionIndex, newValue);
			eventBus.$emit('sectionEditOverlaySetVisible', thatAny.sectionIndex, newValue);
			eventBus.$emit('deleteMenuSetVisible', that.index, newValue);
			thatAny.emitDeleteActiveStatus();
		},
	},

	async mounted() {
	},

	async created() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		that.index = thatAny.sectionIndex;

		const compiledTemplate = Vue.compile(createTemplate(thatAny));

		thatAny.$options.staticRenderFns = [];
		thatAny._staticTrees = []

		for (const staticRenderFn of compiledTemplate.staticRenderFns) {
			thatAny.$options.staticRenderFns.push(staticRenderFn);
		}

		thatAny.templateRenderer = compiledTemplate.render;

		eventBus.$on('hidepopups', thatAny.onHidePopups);
		eventBus.$on('action_save', thatAny.onSave);
		eventBus.$on('sectionHeaderEditClick', thatAny.onSectionHeaderEditClick);
		eventBus.$on('deleteMenuClicked', thatAny.onDeleteMenuClicked);
	},

	destroyed() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		eventBus.$emit('deleteMenuSetVisible', that.index, false);
		eventBus.$emit('sectionHeaderEditSetClicked', false);
		eventBus.$emit('sectionEditOverlaySetVisible', thatAny.sectionIndex, false);

		eventBus.$off('hidepopups', thatAny.onHidePopups);
		eventBus.$off('action_save', thatAny.onSave);
		eventBus.$off('sectionHeaderEditClick', thatAny.onSectionHeaderEditClick);
		eventBus.$off('deleteMenuClicked', thatAny.onDeleteMenuClicked);
	}
};
