<template>
  <div class="layout">
    <!-- 顶部导航 -->
    <header class="header">
      <div class="brand" @click="router.push('/books')">
        <el-icon class="brand-icon">
          <Reading/>
        </el-icon>
        <span class="brand-text">图书管理系统</span>
      </div>

      <div class="header-right">
        <!-- 鼠标悬停展开：修改信息 / 退出登录 -->
        <el-dropdown trigger="hover" @command="handleCommand">
          <div class="user-trigger">
            <el-avatar :size="34" :src="userStore.avatar">
              <el-icon>
                <UserFilled/>
              </el-icon>
            </el-avatar>
            <span class="nickname">{{ userStore.nickname }}</span>
            <el-tag v-if="userStore.isAdmin" size="small" type="warning" effect="plain">管理员</el-tag>
            <el-icon class="caret">
              <CaretBottom/>
            </el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile" :icon="User">修改信息</el-dropdown-item>
              <el-dropdown-item command="logout" :icon="SwitchButton" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>

    <div class="body">
      <!-- 左侧菜单 -->
      <aside class="aside">
        <el-menu :default-active="activeMenu" router class="menu">
          <el-menu-item index="/books">
            <el-icon>
              <Reading/>
            </el-icon>
            <span>借阅图书</span>
          </el-menu-item>
          <el-menu-item index="/my-borrows">
            <el-icon>
              <Collection/>
            </el-icon>
            <span>管理我的借阅</span>
          </el-menu-item>
          <el-menu-item index="/my-collection">
            <el-icon>
              <Star/>
            </el-icon>
            <span>我的收藏</span>
          </el-menu-item>
          <el-menu-item index="/profile">
            <el-icon>
              <User/>
            </el-icon>
            <span>我的信息</span>
          </el-menu-item>

          <!-- 管理员菜单：在普通用户菜单基础上追加 -->
          <template v-if="userStore.isAdmin">
            <div class="menu-divider">管理员功能</div>
            <el-menu-item index="/admin/books">
              <el-icon>
                <Notebook/>
              </el-icon>
              <span>图书管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/users">
              <el-icon>
                <UserFilled/>
              </el-icon>
              <span>用户管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/tickets">
              <el-icon>
                <ChatDotSquare/>
              </el-icon>
              <span>申诉 / 举报处理</span>
            </el-menu-item>
          </template>
        </el-menu>
      </aside>

      <!-- 右侧功能区 -->
      <main class="main">
        <router-view/>
      </main>
    </div>
  </div>
</template>

<script setup>
import {computed} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {ElMessage, ElMessageBox} from 'element-plus'
import {
  User,
  SwitchButton,
  Reading,
  UserFilled,
  CaretBottom,
  Collection,
  ChatDotSquare,
  Notebook, Star
} from '@element-plus/icons-vue'
import {useUserStore} from '@/stores/user.js'

const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

// 图书详情页 /book/:id 也让「借阅图书」保持高亮
const activeMenu = computed(() => (route.path.startsWith('/book/') ? '/books' : route.path))

function handleCommand(command) {
  if (command === 'profile') {
    router.push('/profile')
    return
  }
  if (command === 'logout') {
    // 退出登录：清除 localStorage 中的 token，跳回登录页
    ElMessageBox.confirm(
        '确认退出？',
        '提示',
        {
          confirmButtonText:'确认',
          cancelButtonText:'取消',
          type:'warning'
        }
    ).then(() => {
      ElMessage.success({message: '已退出登录', showClose: true})
      userStore.logout()
      router.push('/login')
    }).catch(() => {
      ElMessage({type:'info',message:'取消'})
    })

  }
}
</script>

<style scoped>
.layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

/* ---------- 顶部 ---------- */
.header {
  height: 60px;
  flex-shrink: 0;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #fff;
  border-bottom: 1px solid #ebeef5;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.04);
  z-index: 10;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;
}

.brand-icon {
  font-size: 24px;
  color: #409eff;
}

.brand-text {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  letter-spacing: 1px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px;
  border-radius: 20px;
  cursor: pointer;
  outline: none;
  transition: background-color 0.2s;
}

.user-trigger:hover {
  background-color: #f5f7fa;
}

.nickname {
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  color: #303133;
}

.caret {
  font-size: 12px;
  color: #909399;
}

/* ---------- 主体 ---------- */
.body {
  flex: 1;
  display: flex;
  min-height: 0;
}

.aside {
  width: 210px;
  flex-shrink: 0;
  background-color: #fff;
  border-right: 1px solid #ebeef5;
  overflow-y: auto;
}

.menu {
  border-right: none;
  padding-top: 8px;
}

.menu-divider {
  padding: 16px 20px 8px;
  font-size: 12px;
  color: #c0c4cc;
  letter-spacing: 1px;
}

.main {
  flex: 1;
  min-width: 0;
  padding: 16px;
  overflow-y: auto;
}
</style>
