<template>
  <div class="admin-page">
    <!-- 分类 + 筛选 -->
    <el-card shadow="never" class="filter-card">
      <div class="filter-row">
        <el-radio-group v-model="query.type" @change="handleTypeChange">
          <el-radio-button value="APPEAL">申诉处理</el-radio-button>
          <el-radio-button value="REPORT">举报处理</el-radio-button>
        </el-radio-group>

        <el-select v-model="query.status" style="width: 140px" @change="handleTypeChange">
          <el-option label="待处理" value="PENDING"/>
          <el-option label="已通过" value="APPROVED"/>
          <el-option label="已驳回" value="REJECTED"/>
          <el-option label="全部状态" value=""/>
        </el-select>

        <el-button :icon="Refresh" @click="load">刷新</el-button>
        <span class="total">共 <b>{{ total }}</b> 条{{ query.type === 'APPEAL' ? '申诉' : '举报' }}记录</span>
      </div>
    </el-card>

    <!-- 列表 -->
    <el-card shadow="never" class="table-card">
      <el-table :key="query.type" v-loading="loading" :data="rows" max-height="calc(100vh - 300px)" border stripe>
        <template v-if="query.type === 'APPEAL'">
          <el-table-column label="申诉人" width="140">
            <template #default="{ row }">
              <div class="user-cell">
                <el-avatar :size="26" :src="row.avatar">
                  {{ (row.nickname || '?').slice(0, 1) }}
                </el-avatar>
                <span>{{ row.nickname }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="account" label="申诉账号" width="140"/>
          <el-table-column prop="reason" label="申诉内容" min-width="320" show-overflow-tooltip/>
        </template>

        <template v-else>
          <el-table-column label="举报人" width="130">
            <template #default="{ row }">
              <div class="user-cell">
                <el-avatar :size="26" :src="row.avatar">
                  {{ (row.nickname || '?').slice(0, 1) }}
                </el-avatar>
                <span>{{ row.nickname }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="account" label="举报人账号" min-width="180" show-overflow-tooltip/>
          <el-table-column prop="targetName" label="举报内容" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.targetName }}
            </template>
          </el-table-column>
          <el-table-column prop="reason" label="举报理由" min-width="300" show-overflow-tooltip/>
        </template>

        <el-table-column prop="createTime" label="提交时间" width="170"/>
        <el-table-column label="状态" width="110" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="statusType(row.status)" effect="light">{{ row.status === 'APPROVED' ? '已审核' : '未审核' }}</el-tag>
          </template>
        </el-table-column>
        <!--        <el-table-column prop="remark" label="处理留言" min-width="160" show-overflow-tooltip>-->
        <!--          <template #default="{ row }">-->
        <!--            <span v-if="row.remark">{{ row.remark }}</span>-->
        <!--            <span v-else class="placeholder">—</span>-->
        <!--          </template>-->
        <!--        </el-table-column>-->
        <el-table-column label="操作" width="170" fixed="right" align="center">
          <template #default="{ row }">
            <template v-if="row.status === 'PENDING'">
              <el-button type="success" link :icon="Select" @click="openHandle(row, 'APPROVED')">通过</el-button>
              <el-button type="danger" link :icon="CloseBold" @click="openHandle(row, 'REJECTED')">驳回</el-button>
            </template>
            <span v-else class="placeholder">已处理</span>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty :description="`暂无${query.type === 'APPEAL' ? '申诉' : '举报'}记录`" :image-size="80"/>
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

    <!-- 处理弹窗：通过 / 驳回 + 可选留言 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px" :close-on-click-modal="false">
      <el-descriptions v-if="current" :column="1" border size="small" class="detail">
        <el-descriptions-item label="提交人">
          {{ current.nickname }}（{{ current.account }}）
        </el-descriptions-item>
        <el-descriptions-item v-if="query.type === 'REPORT'" label="举报对象">
          {{ current.targetName }}
        </el-descriptions-item>
        <el-descriptions-item :label="query.type === 'APPEAL' ? '申诉内容' : '举报信息'">
          <div class="content-text">{{ current.reason }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ current.createTime }}</el-descriptions-item>
      </el-descriptions>

      <el-form label-position="top" class="handle-form">
        <el-form-item label="处理结果">
          <el-radio-group v-model="handleForm.result">
            <el-radio-button value="APPROVED">通过</el-radio-button>
            <el-radio-button value="REJECTED">驳回</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="留言（可选）">
          <el-input
              v-model="handleForm.remark"
              type="textarea"
              :rows="3"
              maxlength="200"
              show-word-limit
              placeholder="可以填写处理说明，将反馈给用户"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitHandle">确认提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {computed, onMounted, reactive, ref} from 'vue'
import {ElMessage} from 'element-plus'
import {CloseBold, Refresh, Select} from '@element-plus/icons-vue'
import {AdminAppealApi, AdminReportApi} from '@/api/request.js'

const loading = ref(false)
const rows = ref([])
const total = ref(0)

// 分页参数
const query = reactive({
  type: 'APPEAL',
  status: 'PENDING',
  page: 1,
  size: 20
})

// 处理申诉/举报所需参数
const request = reactive({
  appealId: 0,
  reportId: 0,
  userId: 0
})

const statusType = status => {
  if (status === 'PENDING') return 'warning'
  if (status === 'APPROVED') return 'success'
  if (status === 'REJECTED') return 'danger'
  return 'info'
}

async function load() {
  loading.value = true

  try {
    const res = query.type === 'APPEAL' ? await AdminAppealApi.page({
          status: query.status,
          page: query.page,
          size: query.size
        })
        : await AdminReportApi.page({
          status: query.status,
          page: query.page,
          size: query.size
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

function handleTypeChange() {
  query.page = 1
  load()
}

/* ---------------- 处理 ---------------- */
const dialogVisible = ref(false)
const submitting = ref(false)
const current = ref(null)
const handleForm = reactive({result: '已通过', remark: ''})

const dialogTitle = computed(() =>
    query.type === 'APPEAL' ? '处理申诉' : '处理举报'
)

function openHandle(row, result) { // 打开通过/驳回弹窗数据回填
  const isAppeal = query.type === 'APPEAL'
  isAppeal ? request.appealId = row.appealId : request.reportId = row.reportId

  request.userId = row.userId
  current.value = row
  handleForm.result = result
  handleForm.remark = ''
  dialogVisible.value = true
}

async function submitHandle() {

  submitting.value = true
  try {
    console.log(current.value)
    const res = query.type === 'APPEAL' ? await AdminAppealApi.handle({
      appealId: request.appealId,
      userId: request.userId,
      status: handleForm.result
    }) : await AdminReportApi.handle({
      reportId: current.value.reportId,
      status: handleForm.result
    })
    if (res.code !== 200) {
      ElMessage.error({message: res.message || '处理失败', showClose: true})
      return
    }
    ElMessage.success({message: res.message || '处理完成', showClose: true})
    dialogVisible.value = false
    await load()
  } catch (err) {
    // ignore
  } finally {
    submitting.value = false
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

.total {
  margin-left: auto;
  font-size: 13px;
  color: #909399;
}

.total b {
  color: #409eff;
  font-weight: 600;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.placeholder {
  color: #c0c4cc;
}

.detail {
  margin-bottom: 16px;
}

.content-text {
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 22px;
}

.handle-form {
  margin-top: 4px;
}

.pager {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}
</style>
