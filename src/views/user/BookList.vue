<template>
  <div class="page">
    <!-- 搜索区 -->
    <el-card shadow="never" class="filter-card">
      <div class="filter-row">
        <el-select v-model="query.category" style="width: 130px" size="default" @change="handleSearch">
          <el-option label="全部" value=""/>
          <el-option v-for="item in categoryList" :label="item" :value="item"/>
        </el-select>
        <el-input
            v-model="query.keyword"
            class="keyword"
            placeholder="请输入书名 / 作者 / 类别，留空显示全部图书"
            clearable
            :prefix-icon="Search"
            @keyup.enter="handleSearch('')"
            @clear="handleSearch('')"
        />
        <el-button type="primary" :icon="Search" @click="handleSearch('')">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        <span class="total">共 <b>{{ total }}</b> 本图书</span>
      </div>
    </el-card>

    <!-- 图书列表：每页 20 条，超出在列表内滚动 -->
    <div v-loading="loading" class="list">
      <div v-for="book in books" :key="book.bookId" class="book-item" @click="goDetail(book.bookId)">
        <BookCover class="cover" :src="book.cover" :title="book.bookName"/>

        <div class="info">
          <div class="title-row">
            <span class="name">{{ book.bookName }}</span>
            <el-tag size="small" effect="plain" type="info">{{ book.category }}</el-tag>
          </div>

          <div class="meta">
            <span>作者：{{ book.author }}</span>
            <el-divider direction="vertical"/>
            <span>出版社：{{ book.publisher }}</span>
          </div>

          <div class="desc">{{ book.description }}</div>

          <div class="bottom">
            <span class="stock">可借数量：<b>{{ book.stock }}</b> 本</span>
            <el-button type="primary" link @click.stop="goDetail(book.bookId)">查看详情 →</el-button>
          </div>
        </div>
      </div>

      <el-empty v-if="!loading && !books.length" description="没有找到相关图书"/>
    </div>

    <!-- 分页 -->
    <!--  current-page:当前页  -->
    <!--  page-size:每页显示数量  -->
    <!--  total:总条数  -->
    <!--  page-sizes:每页显示可选数量  -->
    <div class="pager">
      <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.size"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @current-change="load"
          @size-change="handleSearch"
      />
    </div>
  </div>
</template>

<script setup>
import {onMounted, reactive, ref} from 'vue'
import {useRouter} from 'vue-router'
import {Refresh, Search} from '@element-plus/icons-vue'
import {BookApi} from '@/api/request.js'
import BookCover from '@/components/BookCover.vue'

const router = useRouter()
const loading = ref(false)
const books = ref([])
const total = ref(0)
const categoryList = ref([])

const query = reactive({
  page: 1,
  size: 20,
  category: '',
  keyword: ''
})

async function load() {
  loading.value = true
  try {
    const res = await BookApi.page({
      page: query.page,
      size: query.size,
      category: query.category,
      keyword: query.keyword
    })
    books.value = res.data?.list || []
    total.value = res.data?.total || 0
  } catch (err) {
    books.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

async function loadCategory() {
  try {
    categoryList.value = (await BookApi.category())?.data || []
  } catch (err) {
    console.log(err)
  }
}

function handleSearch(val) {
  query.page = 1
  query.category = val
  load()
}

function handleReset() {
  query.keyword = ''
  query.category = ''
  query.page = 1
  load()
}

function goDetail(id) {
  router.push(`/book/${id}`)
}

onMounted(() => {
  load()
  loadCategory()
})
</script>

<style scoped>
.page {
  /* 60px 顶部 + 16px * 2 内边距 */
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
  flex-wrap: wrap;
}

.keyword {
  flex: 1;
  min-width: 220px;
  max-width: 420px;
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

/* 列表容器：超出滚动 */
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

.book-item {
  display: flex;
  gap: 16px;
  padding: 14px 18px;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
}

.book-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(64, 158, 255, 0.16);
}

.cover {
  width: 76px;
  height: 104px;
  flex-shrink: 0;
  border-radius: 6px;
  overflow: hidden;
  background-color: #f5f7fa;
}

.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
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
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta {
  font-size: 13px;
  color: #909399;
}

/* 描述只显示两行，多出的用省略号 */
.desc {
  font-size: 13px;
  line-height: 20px;
  color: #606266;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bottom {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stock {
  font-size: 13px;
  color: #909399;
}

.stock b {
  color: #e6a23c;
  font-size: 14px;
}

.pager {
  flex-shrink: 0;
  display: flex;
  justify-content: flex-end;
  padding: 4px 0;
}
</style>
