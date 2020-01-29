import Vue from 'vue';
import { DateTime } from 'luxon';
import contentService from '../services/contentService';
import { APIContent } from '../models';
import bubble from './bubble';
import bubblePage from './bubblePage';
import popup from './popup';
import popupPage from './popupPage';
import eventBus from '../other/eventBus';

const defaultVolatileData = {
	show: false,
	showReview: false,
	showWhen: false,
	whenInDays: '',
	solutionHash: '',
	reviewHash: '',
	invalidPlan: false,
	invalidWhen: false,
}

function createTemplate(problemSolvingComponent: any) : string {
	const problemSovlingTemplate = /*html*/`
		<div :id="id" class="problemsolving">
			<input ref="addSolutionInput" class="mb-2" type="text" :placeholder="labelSolutionInput" v-on:keypress.enter="addSolution"/>

			<div class="solution" :class="{expanded: solution.volatileData.show}" v-for="solution in solutions">
				<div @click="toggleSolution(solution)" class="solution-inner-div" :class="{ showing: solution.volatileData.show, 'solution-done': isReviewed(solution) }">
					<span class="solution-summary-expand d-flex align-items-center"><img class="icon-problemsolving-expand" :class="{ 'rotate-180': solution.volatileData.show }" src="icons/downArrowActive.svg" alt="Expandera"/></span>
					<span class="solution-summary">{{ solution.summary }}</span>
					<span v-if="!solution.volatileData.show" class="solution-summary-icons">
						<span v-if="isReviewed(solution)" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/doneActive.svg" alt="Har utvärderat!"/></span>
						<span v-if="!isReviewed(solution) && solution.planned" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/clockActive.svg" alt="Planerad!"/></span>
					</span>
					<span v-else class="solution-summary-icons">
						<span class="solution-summary-icon"><img class="icon-problemsolving" src="icons/delete.svg" alt="Radera lösning" @click.stop="deleteSolution(solution)"/></span>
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
								<span v-if="!solution.planned && (!solution.volatileData.whenInDays || isNaN(solution.volatileData.whenInDays) || Number(solution.volatileData.whenInDays) < 0 || (solutionWhenMaxDays && Number(solution.volatileData.whenInDays)) > Number(solutionWhenMaxDays))" class="text-danger">Felaktigt antal dagar</span></span>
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

			<popup id="confirmDelete" collapsable v-if="showPopup === 'confirmDelete'">
				<popup-page id="popup-page-0" slot=popupPageSlot>
					<p><strong>Ta bort lösning</strong></p>
					<p>
						Vill du verkligen ta bort din lösning?
					</p>
					<p>
						<button class="btn btn-block btn-primary" @click="confirmDeleteSolution">Ja</button>
						<button class="btn btn-block btn-primary" @click="onHidePopups">Nej</button>
					</p>
				</popup-page>
			</popup>
		</div>`;

	return problemSovlingTemplate;
}

export default {
	props: {
		id: String,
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
		}
	},
	components: {
		bubble,
		bubblePage,
		popup,
		popupPage,
	},
	computed: {
		psContentKey() {
			const that = this as any;
			return 'problemsolving_' + that.instanceId;
		}
	},
	render(h: any) {
		const that = this as any;

		if (!that.templateRenderer) {
			return h('div', '<p>Laddar...</p>');
		}

		return that.templateRenderer();
	},
	data: () => {
		return {
			solutions: [],
			reviewOptions: ['Glad', 'Ledsen', 'Hoppfull', 'Skeptisk', 'Lugn', 'Orolig', 'Fokuserad', 'Splittrad'],
			templateRenderFns: [],
			showPopup: '',
			solutionToDelete: null,
		};
	},

	methods: {
		async addSolution(event: any) {
			if (!event.srcElement.value || !event.srcElement.value.trim()) return;

			const newSolution = {
				summary: event.srcElement.value,
				plan: '',
				when: '',
				planned: false,
				reviewText: '',
				reviewOptions: [],
				volatileData: {
					...defaultVolatileData
				}
			};

			// @ts-ignore
			this.solutions.unshift(newSolution);

			event.srcElement.value = '';

			await this.putContent();
		},
		async clear() {
			const that = this as any;
			const apiContent: APIContent = {};
			apiContent[that.psContentKey] = { solutions: '' };
			await contentService.putContent(apiContent);

			for (let i = that.solutions.length; i !== -1; i--) {
				that.solutions.splice(i, 1);
			}
		},
		async deleteSolution(solution: any) {
			const that = this as any;
			const solutionIndex = that.solutions.indexOf(solution);
			if (solutionIndex === -1) return;

			that.solutionToDelete = solution;
			that.showPopup = 'confirmDelete';
		},
		async confirmDeleteSolution() {
			const that = this as any;

			if (!that.solutionToDelete) return;

			const solutionIndex = that.solutions.indexOf(that.solutionToDelete);
			if (solutionIndex === -1) return;

			that.solutions.splice(solutionIndex, 1);
			await that.putContent();
			that.hideAllSolutions();
			that.onHidePopups();
		},
		async save(solution: any) {
			const that = this as any;

			const inDays = solution.volatileData.whenInDays ? Number(solution.volatileData.whenInDays) : NaN;
			solution.volatileData.invalidWhen = !solution.when && (isNaN(inDays) || inDays < 0 || (that.solutionWhenMaxDays && inDays > Number(that.solutionWhenMaxDays)));
			solution.volatileData.invalidPlan = (solution.plan.trim() === '');

			if (solution.volatileData.invalidWhen || solution.volatileData.invalidPlan) {
				return;
			}

			if (that.solutions.length === 1 && !solution.planned) {
				that.$emit('action_popup', { popupid: 'problemsolving_first' });
			} else {
				eventBus.$emit('saved');
			}

			solution.planned = true;
			solution.volatileData.solutionHash = that.solutionHash(solution);
			solution.volatileData.showWhen = false;

			await that.putContent();
		},

		async saveReview(solution: any) {
			const that = this as any;

			solution.volatileData.reviewHash = that.reviewHash(solution);

			that.$emit('action_popup', { popupid: 'problemsolving_reviewed' });

			await that.putContent();
		},
		review(solution: any) {
			solution.volatileData.showReview = true;
		},
		async putContent() {
			const that = this as any;

			const apiContent: APIContent = {};
			const solutionsCopy = JSON.parse(JSON.stringify(that.solutions));

			delete solutionsCopy.volatileData;
			apiContent[that.psContentKey] = { solutions: JSON.stringify(solutionsCopy) };

			await contentService.putContent(apiContent);

			console.log('Stored problemsolving content: ' + JSON.stringify(apiContent));
		},
		toggleSolution(solutionToToggle: any) {
			const that = this as any;

			// Toggle current solution and hide all other
			for (const solution of that.solutions) {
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
		onEnterNewSolution() {
			const that = this as any;

			that.hideAllSolutions();
			eventBus.$emit('scrollToSection', that.sectionIndex);
			that.$refs.addSolutionInput.focus();
		},
		isReviewed(solution: any): boolean {
			return (!!solution.reviewText || !!solution.reviewOptions.length);
		},
		solutionHash(solution: any): string {
			// Not really a hash due to problems with getting builtins from node to work
			return solution.summary + solution.plan + solution.when;
		},
		reviewHash(solution: any): string {
			// Not really a hash due to problems with getting builtins from node to work
			return solution.reviewText + solution.reviewOptions.join();
		},
		hasSolutionChanged(solution: any): boolean {
			return (solution.volatileData.solutionHash !== this.solutionHash(solution));
		},
		hasReviewChanged(solution: any): boolean {
			return (solution.volatileData.reviewHash !== this.reviewHash(solution));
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
		}
	},

	async mounted() {
		const that = this as any;

		const apiContent = await contentService.getContent([that.psContentKey]) || {} as APIContent;
		console.log('Loaded problemsolving content: ' + JSON.stringify(apiContent));

		if (!apiContent[that.psContentKey]) {
			apiContent[that.psContentKey] = {
				solutions: '[]',
			};
		}

		const solutionsStr = apiContent[that.psContentKey].solutions;

		if (solutionsStr) {
			const solutions = JSON.parse(solutionsStr);

			solutions.forEach((solution: any) => {
				solution.volatileData = {
					...defaultVolatileData
				}

				solution.volatileData.solutionHash = that.solutionHash(solution);
				solution.volatileData.reviewHash = that.reviewHash(solution);
			});

			that.solutions = solutions;
		}

		// Subscribe to problemsovling actions
		eventBus.$on('action_problemsolving_enter_new_solution', that.onEnterNewSolution);

		eventBus.$on('hidepopups', that.onHidePopups);
	},

	async created() {
		const that = this as any;

		const compiledTemplate = Vue.compile(createTemplate(that));

		that.$options.staticRenderFns = [];
		that._staticTrees = []

		for (const staticRenderFn of compiledTemplate.staticRenderFns) {
			that.$options.staticRenderFns.push(staticRenderFn);
		}

		that.templateRenderer = compiledTemplate.render;
	},

	destroyed() {
		const that = this as any;

		eventBus.$off('action_problemsolving_enter_new_solution', that.onEnterNewSolution);
		eventBus.$off('hidepopups', that.onHidePopups);
	}
};
