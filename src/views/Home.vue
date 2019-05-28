<template>
  <div>
    <div id="header">
      Huvudspår
    </div>
    <div class="container">
      <modules-list-view :modules="modules"></modules-list-view>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';

import ModulesListView from '@/components/ModulesListView.vue';
import modulesService from '@/services/modulesService';
import Module from '@/models/Module';

@Component({
  components: {
    ModulesListView,
  },
})
export default class Home extends Vue {
  private modules: Module[] = [];

  public async mounted() {
    this.modules = await modulesService.getAll();
  }
}
</script>

<style lang="scss">
@import '../assets/style.scss';

.icon-list {
  list-style: none;
  margin: 0 0 30px 0;
  padding: 0;
}

.icon-list li {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 30px;
  font-size: 14px;
  text-align: center;
}

.icon-list li a {
  display: flex;
  align-items: center;
  flex-direction: column;
  margin: 0 20px;
  color: #139CA6;
  width: 120px;
}

.icon-list li a.locked {
  color: #999;
}
</style>
