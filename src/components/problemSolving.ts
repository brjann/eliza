import Vue from 'vue';
import { DateTime } from 'luxon';
//@ts-ignore
import { mapMultiRowFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import bubble from './bubble';
import bubblePage from './bubblePage';
import popup from './popup';
import popupPage from './popupPage';
import datePicker from './datePicker';
import alert from './alert';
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
			<div class="solution" :class="{ expanded: solution.volatileData.show, 'is-editing': isInEditMode }" v-for="solution in pickedSolutions">
				<div @click="toggleSolution(solution)" class="solution-inner-div cursor-pointer" :class="[ ...solutionClasses(solution), { showing: solution.volatileData.show, 'done': isReviewed(solution) }]">
					<img v-if="isInEditMode && selectedSolutions.includes(solution)" src="icons/selectedBlack.svg" class="icon selected-icon selected"/>
					<img v-else-if="isInEditMode" src="icons/unselectedBlack.svg" class="icon selected-icon unselected"/>

					<span v-if="!isInEditMode" class="solution-summary-expand d-flex align-items-center"><img class="icon-expand" :class="{ 'rotate-180': solution.volatileData.show }" src="icons/downArrowActive.svg" alt="Expandera"/></span>
					<span class="solution-summary py-2 px-4 w-75">{{ solution.summary }}</span>
					<span v-if="!solution.volatileData.show" class="solution-summary-icons">
						<span v-if="isReviewed(solution)" class="solution-summary-icon"><img class="icon-solution" src="icons/checkWhite.svg" alt="Har utvärderat!"/></span>
						<span v-if="!isReviewed(solution) && solution.planned" class="solution-summary-icon"><img class="icon-solution" src="icons/clockActive.svg" alt="Planerad!"/></span>
					</span>
				</div>

				<div class="solution-content mt-3" v-if="solution.volatileData.show">
					<div v-if="solution.volatileData.showPlannedAlert" class="overlay section-edit-overlay"></div>
					<div class="plan-div">
						<label>
							<p>{{ labelSolutionPlan }}</p>
						</label>
						<textarea rows="3" :placeholder="labelSolutionPlanInput" v-model="solution.plan" :class="{'invalid-input': solution.volatileData.invalidPlan}"></textarea>

						<label v-if="!solution.planned || solution.volatileData.showWhen">
							<p class="d-flex align-items-center">
								<span>{{ labelSolutionPlanWhenDate }}</span>
							</p>
						</label>

						<date-picker v-if="!solution.planned || solution.volatileData.showWhen" v-model="solution.when" :dates="solution.planned ? [] : planWhenDates" print-out-today />

						<label v-if="solution.planned && !solution.volatileData.showWhen" @click="toggleShowWhen(solution)">
							<p class="d-flex">
								<img class="icon-solution" src="icons/calendarBlueGreenDark.svg"/>&nbsp;&nbsp;
								<span>{{ labelSolutionPlannedWhen }} &nbsp;<span>{{ formatWhenDate(solution.when) }}</span></span>
							</p>
						</label>

						<div v-if="(!solution.planned || hasSolutionChanged(solution))" class="mt-5">
							<button v-if="!solution.planned || hasSolutionChanged(solution)" class="btn btn-block btn-primary" @click="save(solution)">Spara</button>
						</div>

						<div v-if="!solution.planned">${problemSolvingComponent.bubbleSolutionPlan}</div>
						<div v-else-if="solution.planned">${problemSolvingComponent.bubbleSolutionPlanned}</div>
					</div>

					<!-- Planned alert box -->
					<alert v-if="solution.volatileData.showPlannedAlert" :title="labelPlannedTitle" class="p-5 popup-style not-covered-by-overlay">
						<p>{{ labelPlannedText }}</p>
						<button class="btn btn-block btn-primary" @click="onPlannedAlertButtonClick(solution)">{{ labelPlannedButton }}</button>
					</alert>

					<div v-if="solution.planned || isReviewed(solution)" class="review-div">
						<div class="inner-review-div">
							<label class="pr-5">
								<p>{{ labelSolutionReviewEmotions }}</p>
							</label>
							<div class="review-group">
								<div class="review-group-item" :class="{ checked: isOptionSelected(reviewOption, solution) }" @click="toggleReviewOption(solution, reviewOption)" v-for="reviewOption in reviewOptions">
									<img v-if="!isOptionSelected(reviewOption, solution)" class="icon-review-option" src="icons/problemsolving/checkInactive.svg"/>
									<img v-if="isOptionSelected(reviewOption, solution)" class="icon-review-option" src="icons/checkWhite.svg"/>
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
		labelSolutionPlanWhenDate: {
			type: String,
			default: 'När ska du utvärdera?'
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
		labelPlannedTitle: {
            type: String,
            default: 'Nu är din lösning planerad!'
        },
        labelPlannedText: {
            type: String,
            default: 'När du är klar med det du ska göra - kom tillbaka hit för att utvärdera!'
        },
        labelPlannedButton: {
            type: String,
            default: 'Stäng lösning'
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
		datePicker,
		alert,
	},
	computed: {
		...mapMultiRowFields('problemSolving', [
			'solutions'
		]),
		pickedSolutions(): ProblemSolvingSolution[] {
			const solutions = this.solutions as unknown as ProblemSolvingSolution[];
			return solutions.filter(solution => solution.picked);
		},
		planWhenDates(): string[] {
			const thatAny = this as any;
			const firstDate = DateTime.local();
			const maxDays = Number(thatAny.solutionWhenMaxDays) || 14;
			const endDate = firstDate.plus({ days: Number(maxDays) });

			const result = [];
			for (let date = firstDate; date <= endDate; date = date.plus({ days: 1 })) {
				result.push(date.toISODate());
			}

			return result;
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
			const thatAny = this as any;

			// Check that input is valid
			solution.volatileData.invalidPlan = (solution.plan.trim() === '');
			if (solution.volatileData.invalidPlan) {
				return;
			}

			// Going from not planned to planned
			if (!solution.planned) {
				// Show popup
				eventBus.$emit('action', 'popup', { popupid: 'problemsolving_planned', sectionIndex: thatAny.sectionIndex });

				// Show alert info
				solution.volatileData.showPlannedAlert = true;
			}

			// Update solution
			solution.planned = true;
			solution.volatileData.solutionHash = solutionHash(solution);
			solution.volatileData.showWhen = false;

			await this.saveState();
			eventBus.$emit('saved');
		},
		onPlannedAlertButtonClick(solution: ProblemSolvingSolution) {
			solution.volatileData.showPlannedAlert = false;

			this.hideAllSolutions();
        },
		async saveReview(solution: any) {
			const that = this as any;
			const thatAny = this as any;

			solution.volatileData.reviewHash = reviewHash(solution);

			eventBus.$emit('action', 'popup', { popupid: 'problemsolving_reviewed', sectionIndex: thatAny.sectionIndex });

			await this.saveState();
			eventBus.$emit('saved');

			that.hideAllSolutions();
			eventBus.$emit('scrollToSection', that.sectionIndex);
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

				solutionToToggle.volatileData.showWhen = false;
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
			solution.volatileData.showWhen = !solution.volatileData.showWhen;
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
				return [];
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
