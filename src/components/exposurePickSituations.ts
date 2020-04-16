//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import { ExposureSituation } from '../models/exposureModels';
import progressBar from './progressBar';

const template = `
    <div class="exposure exposure-pick-situations">
        <div class="questions">
            <progress-bar v-model="decidedCount" :count="availableSituations.length" />

            <div class="description px-4">
                {{ currentDescription }}
            </div>

            <div class="buttons mt-auto">
                <div v-if="!isDone" class="d-flex justify-content-around mt-5">
                    <button class="btn btn-block btn-primary mb-0 mr-4" @click="answer(false)">{{ labelIncorrectButton }}</button>
                    <button class="btn btn-block btn-primary" @click="answer(true)">{{ labelCorrectButton }}</button>
                </div>
                <div v-else class="d-flex justify-content-around mt-5">
                    <button class="btn btn-block btn-primary" @click="reset()">{{ labelResetButton }}</button>
                </div>
            </div>
        </div>

        <div v-if="isDone" class="mt-5">
            <slot v-if="hasSlot('exposure_pick_situations_button_continue')" name="exposure_pick_situations_button_continue"></slot>
            <button v-else class="btn btn-block btn-primary" @click="next,save">{{ labelContinueButton }}</button>
        </div>
    </div>
`;

type Data = {
    availableSituations: ExposureSituation[],
    pickedSituations: ExposureSituation[],
    decidedCount: number,
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        situations: String,
        labelCorrectButton: {
            type: String,
            default: 'Stämmer',
        },
        labelIncorrectButton: {
            type: String,
            default: 'Stämmer ej',
        },
        labelContinueButton: {
            type: String,
            default: 'Till situationer & exponeringar',
        },
        labelResetButton: {
            type: String,
            default: 'Till början',
        },
        labelDone: {
            type: String,
            default: 'Toppen, nu har du gått igenom alla situationer! nu kan du börja jobba med exponeringar, eller kolla igenom alla situationer från början igen.',
        }
    },
    template,
    data: (): Data => {
        return {
            availableSituations: [],
            pickedSituations: [],
            decidedCount: 0,
        }
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;
        eventBus.$on('action_save', thatAny.onSave);

        that.availableSituations = [];
        try {
            that.availableSituations = JSON.parse(thatAny.situations);
        } catch (err) {
            console.log(`Failed to parse exposure situations, err: ${err}`);
        }
    },
    mounted() {
    },
    destroyed() {
        const thatAny = this as any;
        eventBus.$off('action_save', thatAny.onSave);
    },
    methods: {
        answer(isCorrect: boolean) {
            const that = this as unknown as Data;

            if (isCorrect) {
                that.pickedSituations.push(that.availableSituations[that.decidedCount]);
            }

            that.decidedCount = Math.min(that.decidedCount + 1, that.availableSituations.length);
        },
        reset() {
            const that = this as unknown as Data;

            that.pickedSituations = [];
            that.decidedCount = 0;
        },
        hasSlot(slotName: string): boolean {
			// @ts-ignore
			return !!this.$slots[slotName];
		},
        async onSave(data: any) {
            const thatAny = this as any;
            const that = this as unknown as Data;

            thatAny.$store.commit('exposure/setPickedSituations', that.pickedSituations);
            await thatAny.$store.dispatch('exposure/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });
        },
    },
    computed: {
        ...mapFields('exposure', [
        ]),
        isDone(): boolean {
            const that = this as unknown as Data;
            return that.decidedCount === that.availableSituations.length;
        },
        currentDescription(): string {
            const that = this as unknown as Data;
            const thatAny = this as any;

            return this.isDone ? thatAny.labelDone : that.availableSituations[that.decidedCount].description;
        }
    },
    components: {
        progressBar,
    },
};
