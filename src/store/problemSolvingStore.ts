// @ts-ignore
import { getField, updateField } from 'vuex-map-fields';
import uuid from 'uuid';

import contentService from '../services/contentService';
import { APIContent } from '../models';
import { ProblemSolvingState, ProblemSolvingContentIdentifiers, ProblemSolvingSolutionVolatileData, ProblemSolvingSolution } from '../models/problemSolvingModels';
import { solutionHash, reviewHash } from '../other/problemSolvingHelpers';

const problemSolvingContentKeyPrefix = 'problemsolving_';
let loadedInstance = '';

function defaultState(): ProblemSolvingState {
    return {
        solutions: []
    };
}

function defaultVolatileData(): ProblemSolvingSolutionVolatileData {
    return {
        show: false,
        showReview: false,
        showWhen: false,
        whenInDays: '',
        solutionHash: '',
        reviewHash: '',
        prosHash: '',
        consHash: '',
        invalidPlan: false,
        invalidWhen: false,
        editSelected: false,
    };
}

const problemSolvingStore = {
    namespaced: true,
    state: defaultState(),
    getters: {
        getField,
    },
    mutations: {
        updateField,
        resetState(state: ProblemSolvingState) {
            Object.assign(state, defaultState());
        },
        updateSolutions(state: ProblemSolvingState, solutions: ProblemSolvingSolution[]) {
            state.solutions = solutions;
        },
        addSolution(state: ProblemSolvingState, summary: string) {
            const newSolution: ProblemSolvingSolution = {
                id: uuid.v4(),
				summary,
				plan: '',
				when: '',
				planned: false,
				reviewText: '',
                reviewOptions: [],
                pros: '',
                cons: '',
                picked: false,
                deletedFromList: false,
				volatileData: {
					...defaultVolatileData()
				}
			};

            state.solutions.unshift(newSolution);
        },
        deleteSolution(state: ProblemSolvingState, solutionToDelete: ProblemSolvingSolution) {
            const solutionIndex = state.solutions.findIndex(solution => solution.id === solutionToDelete.id);
			if (solutionIndex === -1) return;

			state.solutions.splice(solutionIndex, 1);
        },
    },
    actions: {
        async load(context: any, contentIdentifiers: ProblemSolvingContentIdentifiers) {
            const { namespace, instanceId } = contentIdentifiers;

            // Check if instance is already loaded (need to wait for loading in case multiple calls from different places should be allowed)
            if (loadedInstance === instanceId) return;

            const contentKey = `${problemSolvingContentKeyPrefix}_${namespace}_${instanceId}`;
            const apiContent = await contentService.getContent([contentKey]) || {} as APIContent;
            const instanceData = apiContent[contentKey];

            console.log('Loaded problem solving state: ' + JSON.stringify(instanceData));

			// No instance data to load
			if (!instanceData || !instanceData.state) {
                context.commit('resetState');
                console.log(`No instance data found for instance: ${instanceId}`);
                return;
            }

            try {
                const state = JSON.parse(instanceData.state) as unknown as ProblemSolvingState;

                for (const solution of state.solutions) {
                    solution.volatileData = {
                        ...defaultVolatileData()
                    }

                    solution.volatileData.solutionHash = solutionHash(solution);
                    solution.volatileData.reviewHash = reviewHash(solution);
                    solution.volatileData.prosHash = solution.pros;
                    solution.volatileData.consHash = solution.cons;
                }

                context.commit('updateSolutions', state.solutions || []);
            } catch (err) {
                console.log(`Failed to load problem solving data, err: ${err}`);
            }
        },
        async save(context: any, contentIdentifiers: ProblemSolvingContentIdentifiers) {
            const { namespace, instanceId } = contentIdentifiers;

            const apiContent: APIContent = {};
            const contentKey = `${problemSolvingContentKeyPrefix}_${namespace}_${instanceId}`;

            const stateToStore = JSON.parse(JSON.stringify(context.state)) as unknown as ProblemSolvingState;
            for (const solution of stateToStore.solutions) {
                delete solution.volatileData;
            }

			apiContent[contentKey] = {
				state: JSON.stringify(stateToStore)
			};

            console.log(`Storing problem solving state: ${JSON.stringify(apiContent)}`);
			await contentService.putContent(apiContent);
        }
    }
};

export default problemSolvingStore;
