<template>
  <div class="admin-page">
    <!-- 工具栏 -->
    <el-card shadow="never" class="filter-card">
      <div class="filter-row">
        <el-input
            v-model="query.keyword"
            class="keyword"
            placeholder="按账号 / 昵称搜索"
            clearable
            :prefix-icon="Search"
            @keyup.enter="handleSearch"
            @clear="handleSearch"
        />
        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        <span class="total">共 <b>{{ total }}</b> 位用户</span>
      </div>
    </el-card>

    <!-- 用户表格 -->
    <el-card shadow="never" class="table-card">
      <el-table v-loading="loading" :data="rows" max-height="calc(100vh - 300px)" border stripe>
        <el-table-column label="头像" width="80" align="center">
          <template #default="{ row }">
            <el-avatar :size="36" :src="row.avatar">
              {{ (row.nickname || row.account || '?').slice(0, 1) }}
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="account" label="账号" min-width="130"/>
        <el-table-column prop="nickname" label="昵称" min-width="130"/>
        <el-table-column label="角色" width="110" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="isAdmin(row) ? 'warning' : 'primary'" effect="plain">
              {{ isAdmin(row) ? '管理员' : '普通用户' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="isBanned(row) ? 'danger' : 'success'" effect="light">
              {{ row.status === 1 ? '正常' : '已封禁' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="注册时间" min-width="170"/>
        <el-table-column label="操作" width="130" fixed="right" align="center">
          <template #default="{ row }">
            <el-button
                v-if="isBanned(row)"
                type="success"
                link
                :icon="Unlock"
                :loading="pendingId === row.userId"
                :disabled="isAdmin(row)"
                @click="handleSetStatus(row, '1')"
            >解封
            </el-button>
            <el-button
                v-else
                type="danger"
                link
                :icon="Lock"
                :loading="pendingId === row.userId"
                :disabled="isAdmin(row)"
                @click="handleSetStatus(row, '0')"
            >封禁
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无用户数据" :image-size="80"/>
        </template>
      </el-table>

      <div class="pager">
        <el-pagination
            v-model:current-page="query.page"
            v-model:page-size="query.size"
            :total="total"
            layout="total, prev, pager, next, jumper"
            background
            @current-change="load"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import {onMounted, reactive, ref} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {Lock, Refresh, Search, Unlock} from '@element-plus/icons-vue'
import {AdminUserApi} from '@/api/request.js'

const loading = ref(false)
const rows = ref([])
const total = ref(0)
const pendingId = ref(null)

const query = reactive({
  page: 1,
  size: 20,
  keyword: ''
})

const isBanned = row => row.status === 0
const isAdmin = row => String(row.role || '').toUpperCase() === 'ADMIN'

async function load() {
  loading.value = true
  try {
    const res = await AdminUserApi.page({
      page: query.page,
      size: query.size,
      keyword: query.keyword
    })
    rows.value = res.data?.list || []

    console.log(rows.value)
    total.value = res.data?.total || 0
  } catch (err) {
    rows.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  load()
}

function handleReset() {
  query.keyword = ''
  query.page = 1
  load()
}

async function handleSetStatus(row, status) {
  const action = status === '0' ? '封禁' : '解封'
  try {
    await ElMessageBox.confirm(`确定${action}用户「${row.nickname || row.account}」吗？`, `${action}确认`, {
      type: 'warning',
      confirmButtonText: `确定${action}`,
      cancelButtonText: '取消'
    })
  } catch (e) {
    return
  }

  pendingId.value = row.userId
  try {
    const res = await AdminUserApi.setStatus({ userId: row.userId, status })
    if (res.code !== 200) {
      ElMessage.error({message: res.message || `${action}失败`, showClose: true})
      return
    }
    ElMessage.success({message: res.message || `已${action}该用户`, showClose: true})
    await load()
  } catch (err) {
    // ignore
  } finally {
    pendingId.value = null
  }
}

onMounted(load)
</script>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-card,
.table-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.filter-card :deep(.el-card__body) {
  padding: 14px 18px;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.keyword {
  width: 280px;
}

.total {
  margin-left: auto;
  font-size: 13px;
  color: #909399;
}

.total b {
  color: #409eff;
  font-weight: 600;
}

.pager {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}
</style>
