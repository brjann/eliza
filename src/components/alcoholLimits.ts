//@ts-ignore
import { mapFields } from 'vuex-map-fields';

const template = `
    <div class="alcohol alcohol-limits">
        <table class="results-table simple">
            <tr>
                <td class="py-2 px-3" colspan="2">{{ title }}</td>
            </tr>
            <tr>
                <td class="px-3 pt-3">{{ drinksPerDayLabel }}</td>
                <td class="px-3 pt-3">{{ limits.drinksPerDay }}</td>
            </tr>
            <tr>
                <td class="px-3">{{ drinksPerWeekLabel }}</td>
                <td class="px-3">{{ limits.drinksPerWeek }}</td>
            </tr>
            <tr>
                <td class="px-3 pb-3">{{ daysSoberLabel }}</td>
                <td class="px-3 pb-3">{{ limits.soberDaysPerWeek }}</td>
            </tr>
        </table>
    </div>
`;

type Data = {
};

export default {
    props: {
        instanceId: String,
        namespace: String,
        sectionIndex: String,
        title: String,
        daysSoberLabel: String,
        drinksPerDayLabel: String,
        drinksPerWeekLabel: String,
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
    },
    computed: {
        ...mapFields('alcohol', [
            'limits'
        ]),
    },
    components: {
    },
};
