import Vue from 'vue';
import { DateTime } from 'luxon';
import contentService from '../services/contentService';
import { APIContent } from '../models';
import bubble from './bubble';
import bubblePage from './bubblePage';
import eventBus from '../other/eventBus';

const defaultVolatileData = {
	show: false,
	showReview: false,
	whenInDays: ''
}

function createTemplate(problemSolvingComponent: any) : string {
	const problemSovlingTemplate = /*html*/`
		<div :id="id" class="problemsolving">
			<p>{{ labelIntro }}</p>
			<input ref="addSolutionInput" class="mb-1" type="text" :placeholder="labelSolutionInput" v-on:keypress.enter="addSolution"/>

			<div class="solution" v-for="solution in solutions">
				<p @click="toggleSolution(solution)" :class="{ showing: solution.volatileData.show }">
					<span class="solution-summary-expand"><img class="icon-problemsolving-expand" :class="{ rotate180: solution.volatileData.show }" src="icons/downArrowActive.svg" alt="Expandera"/></span>
					<span class="solution-summary">{{ solution.summary }}</span>
					<span class="solution-summary-icons">
						<span class="solution-try-count solution-summary-icon" v-if="solution.tryCount">{{ solution.tryCount }}x</span>
						<span v-if="solution.tryCount" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/doneActive.svg" alt="Har testat!"/></span>
						<span v-if="!solution.tryCount" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/doneInactive.svg" alt="Ej testat"/></span>
						<span v-if="solution.planned" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/clockActive.svg" alt="Planerad!"/></span>
						<span v-if="!solution.planned" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/clockInactive.svg" alt="Ej planerad"/></span>
					</span>
				</p>

				<div class="solution-content" v-if="solution.volatileData.show">
					<label>
						<p v-if="!solution.planned">{{ labelSolutionPlan }}</p>
						<p v-if="solution.planned">{{ labelSolutionPlanned }}</p>
					</label>
					<textarea rows="3" :placeholder="labelSolutionPlanInput" v-model="solution.plan"></textarea>

					<div v-if="!solution.volatileData.showReview" id="planningAndTryingDiv">
						<label v-if="!solution.planned">
							<p>{{ labelSolutionPlanWhen }} <span v-if="solutionWhenMaxDays">(0 - {{ solutionWhenMaxDays }})</span></p>
						</label>

						<input v-if="!solution.planned" type="number" v-model="solution.volatileData.whenInDays" @input="onSolutionWhenDaysChanged(solution)" :placeholder="labelSolutionPlanWhenInput"/>
						<label v-if="solution.volatileData.whenInDays">
							<p v-if="!solution.volatileData.whenInDays || isNaN(solution.volatileData.whenInDays) || Number(solution.volatileData.whenInDays) < 0 || (solutionWhenMaxDays && Number(solution.volatileData.whenInDays)) > Number(solutionWhenMaxDays)" class="text-danger">Felaktigt antal dagar</span></p>
							<p v-else>{{ labelSolutionPlannedWhen }} <span>{{ formatWhenDate(solution.when) }}</span></p>
						</label>

						<p v-if="!solution.planned"><button class="btn btn-block btn-primary" @click="save(solution)">Spara</button></p>
						<p v-if="solution.planned && !solution.tryCount"><button class="btn btn-block btn-primary" @click="trySolution(solution)">Har testat</button></p>

						<div class="horizontal-button-group">
							<div><button class="btn btn-block btn-secondary" @click="trySolution(solution)" v-if="solution.tryCount">Testa igen</button></div>
							<div><button class="btn btn-block btn-primary" @click="review(solution)" v-if="solution.tryCount">Utvärdera</button></div>
						</div>

						<div v-if=!solution.planned>${problemSolvingComponent.bubbleSolutionPlan}</div>
						<div v-if=solution.planned>${problemSolvingComponent.bubbleSolutionPlanned}</div>
					</div>

					<div v-if="solution.volatileData.showReview" id="reviewDiv">
						<label>
							<p>{{ labelSolutionReviewEmotions }}</p>
						</label>
						<div class="review-group">
							<div class="review-group-item" :class="{ checked: isOptionSelected(reviewOption, solution) }" @click="toggleReviewOption(solution, reviewOption)" v-for="reviewOption in reviewOptions">
								<img v-if="!isOptionSelected(reviewOption, solution)" class="icon-review-option" src="icons/problemsolving/checkInactive.svg"/>
								<img v-if="isOptionSelected(reviewOption, solution)" class="icon-review-option" src="icons/problemsolving/checkActive.svg"/>
								<label>{{ reviewOption }}</label>
							</div>
						</div>

						<label>
							<p>{{ labelSolutionReviewText }}</p>
						</label>
						<textarea rows="3" :placeholder="labelSolutionReviewTextInput" v-model="solution.reviewText"></textarea>

						<p><button class="btn btn-block btn-primary" @click="saveReview(solution)">Spara</button></p>

						${problemSolvingComponent.bubbleSolutionReview}
					</div>

					<button class="btn btn-block btn-secondary" @click="deleteSolution(solution)">Radera lösning</button>
				</div>
			</div>
		</div>`;

	return problemSovlingTemplate;
}

export default {
	props: {
		id: String,
		namespace: String,
		sectionIndex: String,
		solutionWhenMaxDays: {
			type: String,
			default: ''
		},
		labelIntro: {
			type: String,
			default: 'Skriv ned så många förslag du bara kan på lösningar till ditt problem.'
		},
		labelSolutionInput: {
			type: String,
			default: 'Skriv en lösning här'
		},
		labelSolutionPlan: {
			type: String,
			default: 'Planera när, var och hur det ska göras:'
		},
		labelSolutionPlanInput: {
			type: String,
			default: 'Skriv din plan här'
		},
		labelSolutionPlanned: {
			type: String,
			default: 'Jag ska:'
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
			default: 'Utvärdering'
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
		bubblePage
	},
	computed: {
		contentKey() {
			const that = this as any;
			return 'problemsolving_' + that.namespace;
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
			reviewOptions: ['Glad', 'Hoppfull', 'Ledsen', 'Skeptisk', 'Lugn', 'Fokuserad', 'Orolig', 'Splittrad'],
			templateRenderFns: []
		};
	},

	methods: {
		async addSolution(event: any) {
			const newSolution = {
				summary: event.srcElement.value,
				plan: '',
				when: '',
				tryCount: 0,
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
			apiContent[that.contentKey] = { solutions: '' };
			await contentService.putContent(apiContent);

			for (let i = that.solutions.length; i !== -1; i--) {
				that.solutions.splice(i, 1);
			}
		},
		async deleteSolution(solution: any) {
			const that = this as any;
			const solutionIndex = that.solutions.indexOf(solution);
			if (solutionIndex === -1) return;

			if (confirm("Vill du verkligen ta bort din lösning?")) {
				that.solutions.splice(solutionIndex, 1);
				await that.putContent();
			}
		},
		async save(solution: any) {
			const that = this as any;

			const inDays = solution.volatileData.whenInDays ? Number(solution.volatileData.whenInDays) : NaN;

			if (isNaN(inDays) || inDays < 0 || (that.solutionWhenMaxDays && inDays > Number(that.solutionWhenMaxDays))) {
				return;
			}

			solution.planned = true;

			if (that.solutions.length === 1) {
				that.$emit('action_popup', { popupid: 'problemsolving_first' });
			} else {
				eventBus.$emit('saved');
			}

			await that.putContent();
		},

		async saveReview(solution: any) {
			const that = this as any;

			solution.volatileData.showReview = false;

			that.$emit('action_popup', { popupid: 'problemsolving_reviewed' });

			await that.putContent();
		},
		async trySolution(solution: any) {
			const that = this as any;

			solution.tryCount += 1;
			that.$emit('action_popup', { popupid: 'problemsolving_tried' });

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
			apiContent[that.contentKey] = { solutions: JSON.stringify(solutionsCopy) };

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
		}
	},

	async mounted() {
		const that = this as any;

		const apiContent = await contentService.getContent([that.contentKey]) || {} as APIContent;
		console.log('Loaded problemsolving content: ' + JSON.stringify(apiContent));

		if (!apiContent[that.contentKey]) {
			apiContent[that.contentKey] = {
				solutions: '[]',
			};
		}

		const solutionsStr = apiContent[that.contentKey].solutions;

		if (solutionsStr) {
			const solutions = JSON.parse(solutionsStr);

			solutions.forEach((solution: any) => {
				solution.volatileData = {
					...defaultVolatileData
				}
			});

			that.solutions = solutions;
		}

		// Subscribe to problemsovling actions
		eventBus.$on('action_problemsolving_enter_new_solution', that.onEnterNewSolution);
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
	}
};
