<template>
  <div class="page">
    <!-- 筛选 -->
    <el-card shadow="never" class="filter-card">
      <div class="filter-row">
        <el-radio-group v-model="query.status" @change="handleFilterChange">
          <el-radio-button value="unreturned">未归还</el-radio-button>
          <el-radio-button value="">全部借阅记录</el-radio-button>
        </el-radio-group>
        <span class="total">共 <b>{{ total }}</b> 条记录</span>
      </div>
    </el-card>

    <!-- 借阅列表 -->
    <div v-loading="loading" class="list">
      <div v-for="item in list" :key="item.id" class="borrow-item">
        <BookCover class="cover" :src="item.cover" :title="item.bookName" @click="goDetail(item.bookId)"/>

        <div class="info">
          <div class="title-row">
            <span class="name" @click="goDetail(item.bookId)">{{ item.bookName }}</span>
            <el-tag :type="isReturned(item.status) ? 'info' : 'success'" size="small" effect="plain">
              {{ isReturned((item.status)) ? '已归还' : '借阅中' }}
            </el-tag>
          </div>

          <div class="meta">
            <span>作者：{{ item.author }}</span>
            <el-divider direction="vertical"/>
            <span>出版社：{{ item.publisher }}</span>
            <el-divider direction="vertical"/>
            <span>类别：{{ item.category }}</span>
          </div>

          <div class="time-row">
            <span>借阅时间：{{ item.createTime }}</span>
            <span>应还时间：{{ item.shouldReturnTime }}</span>
            <span v-if="isReturned((item.status))">归还时间：{{ item.returnTime }}</span>
          </div>
        </div>

        <div class="ops">
          <el-button
              v-if="!isReturned(item.status)"
              type="primary"
              :loading="returningId === item.id"
              @click="handleReturn(item)"
          >还书
          </el-button>
          <el-tag v-else type="info" effect="plain">已归还</el-tag>
        </div>
      </div>

      <el-empty
          v-if="!loading && !list.length"
          :description="query.status === 'unreturned' ? '当前没有未归还的图书' : '还没有借阅记录'"
      />
    </div>

    <!-- 分页 -->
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
  </div>
</template>

<script setup>
import {onMounted, reactive, ref} from 'vue'
import {useRouter} from 'vue-router'
import {ElMessage, ElMessageBox} from 'element-plus'
import {BorrowApi} from '@/api/request.js'
import BookCover from '@/components/BookCover.vue'
import {useUserStore} from "@/stores/user.js";

const userStore = useUserStore()
const router = useRouter()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const returningId = ref(null)
const userId = ref(userStore.userId)

const query = reactive({
  page: 1,
  size: 20,
  status: 'unreturned'
})

async function load() {
  loading.value = true
  try {
    const res = await BorrowApi.mine({
      userId:userId.value,
      page: query.page,
      size: query.size,
      status: query.status
    })
    list.value = res.data?.list || []
    console.log(list.value)
    total.value = res.data?.total || 0
  } catch (err) {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function handleFilterChange() {
  query.page = 1
  load()
}

function isReturned(status){
  return status === 'RETURNED'
}

async function handleReturn(item) {
  try {
    await ElMessageBox.confirm(`确定归还《${item.bookName}》吗？`, '还书确认', {
      type: 'warning',
      confirmButtonText: '确定归还',
      cancelButtonText: '取消'
    })
  } catch (e) {
    return
  }

  returningId.value = item.borrowId
  try {
    const res = await BorrowApi.returnBook(item.borrowId)
    if (res.code !== 200) {
      ElMessage.error({message: res.message || '还书失败', showClose: true})
      return
    }
    ElMessage.success({message: res.message || '还书成功', showClose: true})
    load()
  } catch (err) {
    // ignore
  } finally {
    returningId.value = null
  }
}

function goDetail(bookId) {
  router.push(`/book/${bookId}`)
}

onMounted(load)
</script>

<style scoped>
.page {
  height: calc(100vh - 92px);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-card {
  flex-shrink: 0;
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

.total {
  margin-left: auto;
  font-size: 13px;
  color: #909399;
}

.total b {
  color: #409eff;
  font-weight: 600;
}

.list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-right: 4px;
}

.list::-webkit-scrollbar {
  width: 6px;
}

.list::-webkit-scrollbar-thumb {
  background-color: #dcdfe6;
  border-radius: 3px;
}

.borrow-item {
  display: flex;
  gap: 16px;
  padding: 14px 18px;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.cover {
  width: 76px;
  height: 104px;
  flex-shrink: 0;
  border-radius: 6px;
  overflow: hidden;
  background-color: #f5f7fa;
  cursor: pointer;
}

.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.name:hover {
  color: #409eff;
}

.meta {
  font-size: 13px;
  color: #909399;
}

.time-row {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  font-size: 13px;
  color: #606266;
}

.ops {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.pager {
  flex-shrink: 0;
  display: flex;
  justify-content: flex-end;
  padding: 4px 0;
}
</style>
