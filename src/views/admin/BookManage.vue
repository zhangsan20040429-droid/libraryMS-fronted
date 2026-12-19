<template>
  <div class="admin-page">
    <!-- 工具栏 -->
    <el-card shadow="never" class="filter-card">
      <div class="filter-row">
        <el-select v-model="query.category" size="default" style="width: 130px" @change="handleSearch">
          <el-option label="全部" value=""/>
          <el-option v-for="item in categories" :label="item" :value="item"/>
        </el-select>
        <el-input
            v-model="query.keyword"
            class="keyword"
            placeholder="按书名 / 作者搜索"
            clearable
            :prefix-icon="Search"
            @keyup.enter="handleSearch('')"
            @clear="handleSearch('')"
        />
        <el-button type="primary" :icon="Search" @click="handleSearch('')">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        <div class="spacer"/>
        <el-button type="primary" :icon="Plus" @click="openCreate">新增图书</el-button>
      </div>
    </el-card>

    <!-- 图书表格 -->
    <el-card shadow="never" class="table-card">
      <el-table v-loading="loading" :data="rows" max-height="calc(100vh - 300px)" border stripe>
        <el-table-column label="封面" width="86" align="center">
          <template #default="{ row }">
            <BookCover class="cover" :src="row.cover" :title="row.bookName"/>
          </template>
        </el-table-column>
        <el-table-column prop="bookName" label="图书名称" min-width="180" show-overflow-tooltip/>
        <el-table-column prop="author" label="作者" min-width="120" show-overflow-tooltip/>
        <el-table-column prop="publisher" label="出版社" min-width="150" show-overflow-tooltip/>
        <el-table-column label="类别" width="100" align="center">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" type="info">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="可借数量" width="100" align="center"/>
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip/>
        <el-table-column label="操作" width="150" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit" @click="openEdit(row)">修改</el-button>
            <el-button type="danger" link :icon="Delete" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无图书数据" :image-size="80"/>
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

    <!-- 新增 / 修改弹窗 -->
    <el-dialog
        class="custom-dragging-style"
        v-model="dialogVisible"
        :title="isEdit ? '修改图书' : '新增图书'"
        width="600px"
        :close-on-click-modal="false"
        @closed="handleDialogClosed"
        draggable
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="图书名称" prop="bookName">
          <el-input v-model="form.bookName" placeholder="请输入图书名称" clearable/>
        </el-form-item>

        <el-form-item label="图书图片" prop="cover">
          <div class="cover-editor">
            <BookCover class="cover-preview" :src="form.cover" :title="form.bookName"/>
            <el-input v-model="form.cover" placeholder="请输入图片地址，左侧实时预览" clearable/>
          </div>
        </el-form-item>

        <el-form-item label="出版社" prop="publisher">
          <el-input v-model="form.publisher" placeholder="请输入出版社" clearable/>
        </el-form-item>

        <el-form-item label="作者" prop="author">
          <el-input v-model="form.author" placeholder="请输入作者" clearable/>
        </el-form-item>

        <el-form-item label="类别" prop="category">
          <el-select v-model="form.category" placeholder="请选择或输入类别" filterable allow-create default-first-option
                     style="width: 100%">
            <el-option v-for="item in categories" :key="item" :label="item" :value="item"/>
          </el-select>
        </el-form-item>

        <el-form-item label="可借数量" prop="stock">
          <el-input-number v-model="form.stock" :min="0" :max="999" controls-position="right"/>
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" maxlength="2000" show-word-limit
                    placeholder="请输入图书描述"/>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isEdit ? '保存修改' : '确认新增' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {onMounted, reactive, ref} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {Delete, Edit, Plus, Refresh, Search} from '@element-plus/icons-vue'
import {AdminBookApi, BookApi} from '@/api/request.js'
import BookCover from '@/components/BookCover.vue'

const loading = ref(false)
const rows = ref([])
const total = ref(0)

const query = reactive({
  page: 1,
  size: 20,
  category: '',
  field: ''
})

const categories = ref([])

/* ---------------- 列表 ---------------- */
async function load() {
  loading.value = true
  try {
    const res = await BookApi.page({
      page: query.page,
      size: query.size,
      keyword: query.keyword,
      category: query.category
    })

    const response = await BookApi.category()
    categories.value = response.data

    rows.value = res.data?.list || []

    total.value = res.data?.total || 0
  } catch (err) {
    rows.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function handleSearch(category) {
  query.page = 1
  query.category = category
  load()
}

function handleReset() {
  query.keyword = ''
  query.page = 1
  load()
}

/* ---------------- 新增 / 修改 ---------------- */
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref(null)

const emptyForm = () => ({
  bookId: null,
  bookName: '',
  cover: '',
  publisher: '',
  author: '',
  category: '',
  description: '',
  stock: 1
})

const form = reactive(emptyForm())

const rules = {
  bookName: [{required: true, message: '请输入图书名称', trigger: 'blur'}],
  author: [{required: true, message: '请输入作者', trigger: 'blur'}],
  publisher: [{required: true, message: '请输入出版社', trigger: 'blur'}],
  category: [{required: true, message: '请选择或输入类别', trigger: 'change'}]
}

function fillForm(data) {
  Object.assign(form, emptyForm(), data)
}

function openCreate() {
  isEdit.value = false
  fillForm({})
  dialogVisible.value = true
}

function openEdit(row) {
  isEdit.value = true
  // 弹窗里填充该图书的原有信息
  fillForm({
    bookId: row.bookId,
    bookName: row.bookName,
    cover: row.cover,
    publisher: row.publisher,
    author: row.author,
    category: row.category,
    description: row.description,
    stock: row.stock
  })
  dialogVisible.value = true
}

function handleDialogClosed() {
  formRef.value?.clearValidate()
}

async function handleSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch (e) {
    return
  }
  submitting.value = true
  try {
    const res = isEdit.value ? await AdminBookApi.updateBook({
          bookId: form.bookId,
          bookName: form.bookName,
          cover: form.cover,
          publisher: form.publisher,
          author: form.author,
          category: form.category,
          description: form.description,
          stock: form.stock
        })
        : await AdminBookApi.addBook({
          bookId: form.bookId,
          bookName: form.bookName,
          cover: form.cover,
          publisher: form.publisher,
          author: form.author,
          category: form.category,
          description: form.description,
          stock: form.stock
        })

    if (res.code !== 200) {
      ElMessage.error({message: res.message || '操作失败', showClose: true})
      return
    }
    ElMessage.success({message: res.message || (isEdit.value ? '修改成功' : '新增成功'), showClose: true})
    dialogVisible.value = false
    await load()
  } catch (err) {
    // ignore
  } finally {
    submitting.value = false
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除《${row.bookName}》吗？删除后不可恢复。`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    })
  } catch (e) {
    return
  }
  try {
    const res = await AdminBookApi.remove(row.bookId)
    if (res.code !== 200) {
      ElMessage.error({message: res.message || '删除失败', showClose: true})
      return
    }
    ElMessage.success({message: res.message || '删除成功', showClose: true})
    // 删掉当前页最后一条时回到上一页
    if (rows.value.length === 1 && query.page > 1) query.page -= 1
    await load()
  } catch (err) {
    // ignore
  }
}

onMounted(load)
</script>

<style scoped>
:global(.custom-dragging-style.is-dragging) {
  border: 2px dashed var(--el-color-primary);
  opacity: 0.65;
}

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

.spacer {
  flex: 1;
}

.keyword {
  width: 280px;
}

.cover {
  width: 44px;
  height: 60px;
  border-radius: 4px;
  overflow: hidden;
}

.cover-editor {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
}

.cover-preview {
  width: 66px;
  height: 90px;
  flex-shrink: 0;
  border-radius: 6px;
  overflow: hidden;
  background-color: #f5f7fa;
  border: 1px solid #ebeef5;
}

.pager {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}
</style>
