import { expect } from 'chai';
import { createLocalVue, shallowMount } from '@vue/test-utils';
import ModulesListView from '@/components/ModulesListView.vue';
import VueRouter from 'vue-router';

const localVue = createLocalVue();
localVue.use(VueRouter);
const router = new VueRouter();

describe('ModulesListView.vue', () => {
  it('renders modules and worksheets', () => {
    const wrapper = shallowMount(ModulesListView, {
      localVue,
      router,
      propsData: {
        modules: [
          {
            name: 'Module #1',
            worksheets: [
              {
                name: 'WS1',
                tags: [ 'group=1', 'icon=key' ],
              },
              {
                name: 'WS2',
                tags: [ 'group=2', 'icon=paperclip' ],
              },
            ],
          },
          {
            name: 'Module #2',
            worksheets: [
              {
                name: 'WS1',
                tags: [ 'group=1', 'icon=sun' ],
              },
            ],
          },
        ],
      },
    });

    expect(wrapper.findAll('.card').length).to.equal(2);
  });
});
