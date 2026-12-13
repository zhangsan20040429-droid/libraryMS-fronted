<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView />
</template>

<style>
/* 全局基础样式：页面背景 / 字体 / 盒模型 */
* {
  box-sizing: border-box;
}

html,
body,
#app {
  height: 100%;
}

body {
  margin: 0;
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Microsoft YaHei", Arial, sans-serif;
  color: #303133;
  background-color: #f5f7fa;
  -webkit-font-smoothing: antialiased;
}

/* 统一卡片圆角 */
.el-card {
  border-radius: 12px;
}
</style>
