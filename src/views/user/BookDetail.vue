<template>
  <div v-loading="loading" class="detail-page">
    <el-card shadow="never" class="card">
      <div class="back-row">
        <el-button :icon="ArrowLeft" text @click="router.back()">返回</el-button>
      </div>

      <div v-if="book" class="book-head">
        <BookCover class="cover" :src="book.cover" :title="book.bookName"/>

        <div class="head-info">
          <h2 class="name">{{ book.bookName }}</h2>

          <el-descriptions :column="2" class="desc-table">
            <el-descriptions-item label="作者">{{ book.author }}</el-descriptions-item>
            <el-descriptions-item label="出版社">{{ book.publisher }}</el-descriptions-item>
            <el-descriptions-item label="类别">
              <el-tag size="small" effect="plain" type="info">{{ book.category }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="可借数量">
              <span class="stock">{{ book.stock }} 本</span>
            </el-descriptions-item>
          </el-descriptions>

          <div class="actions">
            <el-button v-if="!isBorrowed"
                       type="primary"
                       :icon="Reading"
                       :loading="borrowing"
                       :disabled="book.stock <= 0"
                       @click="handleBorrow(book)">
              {{ book.stock > 0 ? '借阅本书' : '暂无可借' }}
            </el-button>
            <el-button v-else type="info" :icon="Reading" disabled>
              已借阅
            </el-button>
            <el-button :icon="Star"
                       @click="handleCollection(!isCollected)"
                       :loading="collecting"
                       :type="isCollected ? 'primary' : 'default'"
            >{{ isCollected ? '已收藏' : '收藏本书' }}</el-button>
          </div>
        </div>
      </div>

      <el-skeleton v-if="!book && !loading" :rows="3" animated/>
    </el-card>

    <!-- 详细描述 -->
    <el-card v-if="book" shadow="never" class="card">
      <template #header>
        <span class="card-title">内容简介</span>
      </template>
      <p class="full-desc">{{ book.description }}</p>
    </el-card>

    <!-- 评论 -->
    <el-card shadow="never" class="card">
      <template #header>
        <div class="comment-header">
          <span class="card-title">评论（{{ comments.length }}）</span>
        </div>
      </template>

      <div class="comment-editor">
        <el-avatar :size="34" :src="userStore.avatar">
          <el-icon>
            <UserFilled/>
          </el-icon>
        </el-avatar>
        <el-input
            v-model="commentText"
            type="textarea"
            :rows="2"
            maxlength="300"
            show-word-limit
            resize="none"
            placeholder="说点什么吧…"
        />
        <el-button type="primary" :loading="submitting" @click="submitComment">发表</el-button>
      </div>

      <el-divider/>

      <div v-if="comments.length" class="comment-list">
        <div v-for="item in comments" :key="item.id" class="comment-item">
          <el-avatar :size="34" :src="item.avatar">
            {{ (item.nickname || '?').slice(0, 1) }}
          </el-avatar>
          <div class="comment-body">
            <div class="comment-top">
              <span class="comment-name">{{ item.nickname }}</span>
              <span class="comment-time">{{ item.createTime }}</span>
            </div>
            <div class="comment-content">{{ item.content }}</div>
            <div class="comment-actions">
              <el-button v-if="isMine(item)" type="danger" link :icon="Delete" @click="handleDeleteComment(item)">
                删除
              </el-button>
              <el-button v-if="!isMine(item)" type="warning" link :icon="Warning"
                         @click="openReport(item.commentId)">举报
              </el-button>
            </div>
          </div>
        </div>
      </div>
      <el-empty v-else description="还没有评论，来抢沙发吧" :image-size="80"/>
    </el-card>

    <!-- 举报弹窗（图书、评论共用） -->
    <el-dialog v-model="reportVisible" title="举报" width="480px" :close-on-click-modal="false">
      <el-form label-position="top">
        <el-form-item label="举报对象">
          <el-input :model-value="reportTargetName" disabled/>
        </el-form-item>
        <el-form-item label="举报描述" required>
          <el-input
              v-model="reportForm.content"
              type="textarea"
              :rows="4"
              maxlength="300"
              show-word-limit
              placeholder="请描述举报原因，例如：包含广告、辱骂、与内容无关等"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reportVisible = false">取消</el-button>
        <el-button type="primary" :loading="reportSubmitting" @click="submitReport">提交举报</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {computed, onMounted, reactive, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {ElMessage, ElMessageBox} from 'element-plus'
import {ArrowLeft, Delete, Reading, Star, UserFilled, Warning} from '@element-plus/icons-vue'
import {BookApi, BorrowApi, CollectionApi, CommentApi, ReportApi} from '@/api/request.js'
import {useUserStore} from '@/stores/user.js'
import BookCover from '@/components/BookCover.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const bookId = computed(() => route.params.id)
const userId = ref(userStore.userInfo?.userId)
const book = ref(null)
const comments = ref([])
const loading = ref(false)
const borrowing = ref(false)
const isBorrowed = ref(false)
const isCollected = ref(false)

const commentText = ref('')
const submitting = ref(false)
const collecting = ref(false)

const reportVisible = ref(false)
const reportSubmitting = ref(false)
const targetId = ref(0)
const reportForm = reactive({content: ''})

const reportTargetName = computed(() => {
  const target = comments.value.find(c => c.id === targetId.value.id)
  return `评论：${target?.nickname || ''} 的评论`
})

async function loadBook() {
  loading.value = true
  try {
    const res = await BookApi.detail(bookId.value)
    const borrowStatus = await BorrowApi.getStatus(bookId.value, userId.value);
    const collectionStatus = await CollectionApi.isCollected({
      bookId: bookId.value,
      userId: userId.value
    })
    book.value = res.data
    isCollected.value = collectionStatus.data

    isBorrowed.value = borrowStatus.data === 'UNRETURNED'

  } catch (err) {
    book.value = null
  } finally {
    loading.value = false
  }
}

async function loadComments() {
  try {
    const res = await CommentApi.page(bookId.value)
    comments.value = res.data || []
  } catch (err) {
    comments.value = []
  }
}

async function handleBorrow(item) {
  borrowing.value = true
  try {
    await ElMessageBox.confirm(
        `确定《${item.bookName}》吗？`,
        '提示',
        {
          type: 'warning',
          confirmButtonText: '确定借阅',
          cancelButtonText: '取消'
        }
    )
  } catch (e) {
    return
  }

  try {
    const res = await BorrowApi.borrow(bookId.value, userId.value)
    if (res.code !== 200) {
      ElMessage.error({message: res.message || '借阅失败', showClose: true})
      return
    }
    ElMessage.success({message: res.message || '借阅成功', showClose: true})
    loadBook()
  } catch (err) {
    // 错误提示已在拦截器里统一处理
  } finally {
    borrowing.value = false
  }
}

function isMine(comment) {
  return comment.userId === userId.value
}

async function submitComment() {
  if (!commentText.value.trim()) {
    ElMessage.warning({message: '请输入评论内容', showClose: true})
    return
  }
  submitting.value = true
  try {
    const res = await CommentApi.create({
      userId: userId.value,
      bookId: bookId.value,
      content: commentText.value
    })

    if (res.code !== 200) {
      ElMessage.error({message: res.message || '评论失败', showClose: true})
      return
    }
    ElMessage.success({message: res.message || '评论成功', showClose: true})
    commentText.value = ''
    await loadComments()
  } catch (err) {
    // ignore
  } finally {
    submitting.value = false
  }
}

async function handleDeleteComment(comment) {
  try {
    await ElMessageBox.confirm('确定要删除这条评论吗？', '提示', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    })
  } catch (e) {
    return
  }
  try {
    const res = await CommentApi.remove(comment.commentId)
    if (res.code !== 200) {
      ElMessage.error({message: res.message || '删除失败', showClose: true})
      return
    }
    ElMessage.success({message: res.message || '删除成功', showClose: true})
    await loadComments()
  } catch (err) {
    // ignore
  }
}

function openReport(id) {
  targetId.value = id
  reportForm.content = ''
  reportVisible.value = true
}

async function submitReport() {
  if (!reportForm.content.trim()) {
    ElMessage.warning({message: '请填写举报描述', showClose: true})
    return
  }
  reportSubmitting.value = true
  try {
    const res = await ReportApi.submit({
      reporterId: userId.value,
      targetId: targetId.value,
      reason: reportForm.content
    })
    if (res.code !== 200) {
      ElMessage.error({message: res.message || '举报失败', showClose: true})
      return
    }
    ElMessage.success({message: res.message || '举报已提交', showClose: true})
    reportVisible.value = false
  } catch (err) {
    // ignore
  } finally {
    reportSubmitting.value = false
  }
}

async function handleCollection(val){
  collecting.value = true

  try {
    const res = await CollectionApi.collect({
      bookId:bookId.value,
      userId:userId.value,
      collected:val
    })
    ElMessage.success({message:res.message,showClose:true})
    await loadBook()
  }catch (err){

  }finally {
    collecting.value = false
  }

}

onMounted(() => {
  loadBook()
  loadComments()
})
</script>

<style scoped>
.detail-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 1000px;
}

.card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.back-row {
  margin-bottom: 4px;
}

.book-head {
  display: flex;
  gap: 22px;
}

.cover {
  width: 170px;
  height: 232px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f5f7fa;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12);
}

.head-info {
  flex: 1;
  min-width: 0;
}

.name {
  margin: 4px 0 14px;
  font-size: 22px;
  font-weight: 600;
  color: #303133;
}

.desc-table {
  margin-bottom: 6px;
}

.desc-table :deep(.el-descriptions__label) {
  color: #909399;
}

.stock {
  color: #e6a23c;
  font-weight: 600;
}

.actions {
  margin-top: 16px;
  display: flex;
  gap: 10px;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.full-desc {
  margin: 0;
  font-size: 14px;
  line-height: 26px;
  color: #606266;
  text-indent: 2em;
  white-space: pre-line;
}

/* ---------- 评论 ---------- */
.comment-editor {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.comment-editor .el-button {
  flex-shrink: 0;
  height: 54px;
}

.comment-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.comment-item {
  display: flex;
  gap: 12px;
}

.comment-body {
  flex: 1;
  min-width: 0;
  padding-bottom: 14px;
  border-bottom: 1px dashed #ebeef5;
}

.comment-top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.comment-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.comment-time {
  font-size: 12px;
  color: #c0c4cc;
}

.comment-content {
  font-size: 14px;
  line-height: 22px;
  color: #606266;
  white-space: pre-wrap;
  word-break: break-word;
}

.comment-actions {
  margin-top: 6px;
  display: flex;
  gap: 4px;
}
</style>
