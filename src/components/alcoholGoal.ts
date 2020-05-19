import { AlcoholLimits } from '../models/alcoholModels';

const template = `
    <div class="alcohol alcohol-goal">
        <div @click="onNoDrinkingButtonClick">
            <slot v-if="hasSlot('alcohol_goal_no_drinking_button')" name="alcohol_goal_no_drinking_button"></slot>
            <button v-else class="btn btn-block btn-primary">{{ labelNoDrinkingButton }}</button>
        </div>

        <div @click="onManagedDrinkingButtonClick">
            <slot v-if="hasSlot('alcohol_goal_managed_drinking_button')" name="alcohol_goal_managed_drinking_button"></slot>
            <button v-else class="btn btn-block btn-primary">{{ labelManagedDrinkingButton }}</button>
        </div>
    </div>
`;

type Data = {
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        labelNoDrinkingButton: {
            type: String,
            default: 'Inte dricka alls'
        },
        labelManagedDrinkingButton: {
            type: String,
            default: 'Kontrollerat drickande'
        },
    },
    template,
    data: (): Data => {
        return {
        }
    },
    created() {
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
        hasSlot(slotName: string): boolean {
            // @ts-ignore
            return !!this.$slots[slotName];
        },
        onNoDrinkingButtonClick() {
            const thatAny = this as any;

            const noDrinkingLimits: AlcoholLimits = {
                soberDaysPerWeek: 7,
                drinksPerWeek: 0,
                drinksPerDay: 0,
            }

            thatAny.$store.commit('alcohol/setLimits', noDrinkingLimits);
            thatAny.$store.commit('alcohol/updateGoal');
        },
        onManagedDrinkingButtonClick() {
            const thatAny = this as any;

            const managedDrinkingLimits: AlcoholLimits = {
                soberDaysPerWeek: undefined,
                drinksPerWeek: undefined,
                drinksPerDay: undefined,
            }

            thatAny.$store.commit('alcohol/setLimits', managedDrinkingLimits);
            thatAny.$store.commit('alcohol/updateGoal');
        },
    },
    computed: {
    },
    components: {
    },
};
