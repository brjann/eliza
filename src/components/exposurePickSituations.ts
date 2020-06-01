//@ts-ignore
import { mapFields } from 'vuex-map-fields';

import eventBus from '../other/eventBus';
import { ExposureSituation } from '../models/exposureModels';
import progressBar from './progressBar';

const template = `
    <div class="exposure exposure-pick-situations">
        <progress-bar :value="currentIndex" :count="availableSituations.length" />

        <div class="questions">
            <div class="description px-4">
                {{ currentDescription() }}
            </div>

            <div class="buttons mt-auto">
                <div v-if="!isDone()" class="d-flex justify-content-around mt-5">
                    <button class="btn btn-block btn-primary mb-0 mr-4" @click="answer(false)">{{ labelDisagreeButton }}</button>
                    <button class="btn btn-block btn-primary" @click="answer(true)">{{ labelAgreeButton }}</button>
                </div>
                <div v-else class="d-flex justify-content-around mt-5">
                    <button class="btn btn-block btn-primary" @click="reset()">{{ labelResetButton }}</button>
                </div>
            </div>
        </div>

        <div class="navigation d-flex">
            <div v-if="hasPrevNav" class="d-flex align-items-center no-select cursor-pointer mr-auto" @click="prev">
                <div><img src="icons/arrowRightBlack.svg" class="icon rotate-180 filter-bluegreen-dark mr-2" /></div>
                <div class="prev">{{ labelPreviousQuestion }}</div>
            </div>
            <div v-if="hasNextNav" class="d-flex align-items-center no-select cursor-pointer ml-auto" @click="next">
                <div class="next mr-2">{{ labelNextQuestion }}</div>
                <div><img src="icons/arrowRightBlack.svg" class="icon filter-bluegreen-dark" /></div>
            </div>
        </div>

        <br />
        <br />

        <div v-if="pickedSituations.length" class="mt-5">
            <slot v-if="hasSlot('exposure_pick_situations_button_continue')" name="exposure_pick_situations_button_continue"></slot>
            <button v-else class="btn btn-block btn-primary" @click="onDefaultContinueButton">{{ labelContinueButton }}</button>
        </div>
    </div>
`;

type Data = {
    availableSituations: ExposureSituation[],
    currentIndex: number,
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
        },
        labelPreviousQuestion: {
            type: String,
            default: 'Tillbaka'
        },
        labelNextQuestion: {
            type: String,
            default: 'Nästa'
        },
    },
    template,
    data: (): Data => {
        return {
            availableSituations: [],
            currentIndex: 0,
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
            const currentSituation = that.availableSituations[that.currentIndex];

            currentSituation.isPicked = isCorrect;

            this.next()
        },
        next() {
            const that = this as unknown as Data;

            that.currentIndex = Math.min(that.currentIndex + 1, that.availableSituations.length);
        },
        prev() {
            const that = this as unknown as Data;

            that.currentIndex = Math.max(that.currentIndex - 1, 0);
        },
        reset() {
            const that = this as unknown as Data;

            that.currentIndex = 0;
        },
        hasSlot(slotName: string): boolean {
			// @ts-ignore
			return !!this.$slots[slotName];
		},
        async onSave(data: any) {
            const thatAny = this as any;
            const that = this as unknown as Data;

            if (!data.sectionIndex || Number(data.sectionIndex) !== Number(thatAny.sectionIndex)) return;

            thatAny.$store.commit('exposure/setPickedSituations', that.availableSituations.filter(s => s.isPicked));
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
            const pickedSituations: ExposureSituation[] = thatAny.pickedSituations;

            for (const pickedSituation of pickedSituations.filter(s => s.isPicked)) {
                const situation = that.availableSituations.find(s => s.description === pickedSituation.description);
                if (situation) {
                    situation.isPicked = true;
                }
            }

            if (that.availableSituations.some(s => s.isPicked === undefined)) {
                that.currentIndex = 0;
            } else {
                that.currentIndex = that.availableSituations.length;
            }
        },
        answeredSituations(): ExposureSituation[] {
            const that = this as unknown as Data;

            return that.availableSituations.filter(s => s.isPicked !== undefined);
        },
        isDone(): boolean {
            const that = this as unknown as Data;
            return that.currentIndex === that.availableSituations.length &&
                that.availableSituations.length === that.availableSituations.filter(s => s.isPicked !== undefined).length;
        },
        currentDescription(): string {
            const that = this as unknown as Data;
            const thatAny = this as any;

            if (that.currentIndex === that.availableSituations.length) {
                if (that.availableSituations.filter(s => s.isPicked).length) {
                    return thatAny.labelDone;
                } else {
                    return thatAny.labelNoSituationsPicked;
                }
            } else {
                return that.availableSituations[that.currentIndex].description;
            }
        },
    },
    computed: {
        ...mapFields('exposure', [
            'pickedSituations'
        ]),
        pickedSituations(): ExposureSituation[] {
            const that = this as unknown as Data;

            return that.availableSituations.filter(s => s.isPicked);
        },
        hasPrevNav() {
            const that = this as unknown as Data;

            return that.currentIndex > 0;
        },
        hasNextNav() {
            const that = this as unknown as Data;

            return that.currentIndex < that.availableSituations.length &&
                that.availableSituations[that.currentIndex].isPicked !== undefined;
        },
    },
    components: {
        progressBar,
    },
};
