//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import { ExposureSituation } from '../models/exposureModels';
import progressBar from './progressBar';

const template = `
    <div class="exposure exposure-pick-situations">
        <div class="questions">
            <progress-bar v-model="decidedCount" :count="availableSituations.length" class="px-3 pt-3" />

            <div class="description px-4">
                {{ currentDescription }}
            </div>

            <div class="buttons mt-auto">
                <div v-if="!isDone" class="d-flex justify-content-around mt-5">
                    <button class="btn btn-block btn-primary mb-0 mr-4" @click="answer(false)">{{ labelDisagreeButton }}</button>
                    <button class="btn btn-block btn-primary" @click="answer(true)">{{ labelAgreeButton }}</button>
                </div>
                <div v-else class="d-flex justify-content-around mt-5">
                    <button class="btn btn-block btn-primary" @click="reset()">{{ labelResetButton }}</button>
                </div>
            </div>
        </div>

        <br />
        <br />

        <div v-if="localPickedSituations.length" class="mt-5">
            <slot v-if="hasSlot('exposure_pick_situations_button_continue')" name="exposure_pick_situations_button_continue"></slot>
            <button v-else class="btn btn-block btn-primary" @click="onDefaultContinueButton">{{ labelContinueButton }}</button>
        </div>
    </div>
`;

type Data = {
    availableSituations: ExposureSituation[],
    localPickedSituations: ExposureSituation[],
    decidedCount: number,
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        situations: String,
        labelAgreeButton: {
            type: String,
            default: 'Stämmer',
        },
        labelDisagreeButton: {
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
            default: 'Toppen, nu har du gått igenom alla situationer! Nu kan du börja jobba med exponeringar, eller kolla igenom alla situationer från början igen.',
        },
        labelNoSituationsPicked: {
            type: String,
            default: 'Du har inte valt några situationer. Gå igenom situationerna igen och välj en eller flera som närmast passar för dig.'
        }
    },
    template,
    data: (): Data => {
        return {
            availableSituations: [],
            localPickedSituations: [],
            decidedCount: 0,
        }
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;
        eventBus.$on('action_save', thatAny.onSave);
        eventBus.$on('exposureStoreLoaded', thatAny.onExposureStoreLoaded);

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
        eventBus.$off('exposureStoreLoaded', thatAny.onExposureStoreLoaded);
    },
    methods: {
        answer(isCorrect: boolean) {
            const that = this as unknown as Data;

            if (isCorrect) {
                that.localPickedSituations.push(that.availableSituations[that.decidedCount]);
            }

            that.decidedCount = Math.min(that.decidedCount + 1, that.availableSituations.length);
        },
        reset() {
            const that = this as unknown as Data;

            that.localPickedSituations = [];
            that.decidedCount = 0;
        },
        hasSlot(slotName: string): boolean {
			// @ts-ignore
			return !!this.$slots[slotName];
		},
        async onSave(data: any) {
            const thatAny = this as any;
            const that = this as unknown as Data;

            if (!data.sectionIndex || Number(data.sectionIndex) !== Number(thatAny.sectionIndex)) return;

            thatAny.$store.commit('exposure/setPickedSituations', that.localPickedSituations);
            await thatAny.$store.dispatch('exposure/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });
        },
        onDefaultContinueButton() {
            const thatAny = this as any;

            eventBus.$emit('next', { sectionIndex: thatAny.sectionIndex });
            eventBus.$emit('action', 'save', { sectionIndex: thatAny.sectionIndex });
        },
        onExposureStoreLoaded() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            if (thatAny.pickedSituations.length) {
                that.localPickedSituations = JSON.parse(JSON.stringify(thatAny.pickedSituations));
                that.decidedCount = that.availableSituations.length;
            }
        }
    },
    computed: {
        ...mapFields('exposure', [
            'pickedSituations'
        ]),
        isDone(): boolean {
            const that = this as unknown as Data;
            return (that.decidedCount === that.availableSituations.length);
        },
        currentDescription(): string {
            const that = this as unknown as Data;
            const thatAny = this as any;

            if (this.isDone) {
                if (that.localPickedSituations.length) {
                    return thatAny.labelDone;
                } else {
                    return thatAny.labelNoSituationsPicked;
                }
            } else {
                return that.availableSituations[that.decidedCount].description;
            }
        }
    },
    components: {
        progressBar,
    },
};
