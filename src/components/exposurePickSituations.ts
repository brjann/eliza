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

            <div v-if="isCurrentInProgress()" class="situation-in-progress">
                <span>{{ labelSituationInProgress }}</span>
            </div>

            <div class="buttons mt-auto">
                <div v-if="!isDone()" class="d-flex mt-5">
                    <div class="position-relative d-flex justify-content-center mr-4 w-50">
                        <button class="btn btn-block btn-primary mb-0" @click="answer(false)" :class="{ 'picked-failure': isCurrentNotPicked(), 'disabled': isCurrentPicked() && isCurrentInProgress() }">{{ labelDisagreeButton }}</button>
                        <div class="icon-wrapper" :class="{ picked: isCurrentNotPicked() }"><img class="icon failure" src="icons/failureBlack.svg" /></div>
                    </div>

                    <div class="position-relative d-flex justify-content-center w-50">
                        <button class="btn btn-block btn-primary mb-0" @click="answer(true)" :class="{ 'picked-success': isCurrentPicked() }">{{ labelAgreeButton }}</button>
                        <div class="icon-wrapper" :class="{ picked: isCurrentPicked() }"><img class="icon success" src="icons/successBlack.svg" /></div>
                    </div>
                </div>
                <div v-else class="d-flex justify-content-around mt-5">
                    <button class="btn btn-block btn-primary" @click="reset()">{{ labelResetButton }}</button>
                </div>
            </div>
        </div>

        <div v-if="!isDone()" class="navigation d-flex">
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

        <div v-if="isDone()" class="mt-5">
            <slot v-if="hasSlot('exposure_pick_situations_button_continue')" name="exposure_pick_situations_button_continue"></slot>
            <button v-else class="btn btn-block btn-primary" @click="onDefaultContinueButton">{{ labelContinueButton }}</button>
        </div>
    </div>
`;

type Data = {
    availableSituations: ExposureSituation[],
    currentIndex: number,
    answerInProgress: boolean,
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        exerciseSituations: String,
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
        labelSituationInProgress: {
            type: String,
            default: 'Exponering påbörjad'
        }
    },
    template,
    data: (): Data => {
        return {
            availableSituations: [],
            currentIndex: 0,
            answerInProgress: false,
        }
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;
        eventBus.$on('action_save', thatAny.onSave);
        eventBus.$on('exposureStoreLoaded', thatAny.onExposureStoreLoaded);

        that.availableSituations = [];
        try {
            that.availableSituations = JSON.parse(thatAny.exerciseSituations);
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
            const thatAny = this as any;
            const currentSituation = that.availableSituations[that.currentIndex];

            // Do nothing if answer is in progress (delay) or if
            // situations is progress (has exposures) and user tries do un-pick it
            if (that.answerInProgress || (!isCorrect && currentSituation.isPicked && this.isCurrentInProgress())) return;

            const delayMs = currentSituation.isPicked === isCorrect ? 0 : 500;

            currentSituation.isPicked = isCorrect;

            thatAny.$forceUpdate();
            that.answerInProgress = true;

            setTimeout(() => {
                that.answerInProgress = false;
                this.next();

                if (this.isDone()) {
                    this.save();
                    eventBus.$emit('saved');
                }
            }, delayMs);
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

            if (!data.sectionIndex || Number(data.sectionIndex) !== Number(thatAny.sectionIndex)) return;

            await this.save();
        },
        async save() {
            const that = this as unknown as Data;
            const thatAny = this as any;

            thatAny.$store.commit('exposure/setSituations', that.availableSituations);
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
            const storedSituations: ExposureSituation[] = thatAny.situations;

            for (const storedSituation of storedSituations) {
                const situationIndex = that.availableSituations.findIndex(s => s.description === storedSituation.description);
                if (situationIndex !== -1) {
                    that.availableSituations[situationIndex] = storedSituation;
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
        isCurrentPicked(): boolean {
            const that = this as unknown as Data;

            return that.availableSituations[that.currentIndex].isPicked === true;
        },
        isCurrentNotPicked(): boolean {
            const that = this as unknown as Data;

            return that.availableSituations[that.currentIndex].isPicked === false;
        },
        isCurrentInProgress(): boolean {
            const that = this as unknown as Data;

            if (this.isDone()) return false;

            return !!that.availableSituations[that.currentIndex].exposures.filter(e => e.isPicked).length;
        },
    },
    computed: {
        ...mapFields('exposure', [
            'situations'
        ]),
        pickedSituations(): ExposureSituation[] {
            const thatAny = this as any;
            const situations: ExposureSituation[] = thatAny.situations;

            return situations.filter(s => s.isPicked);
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
