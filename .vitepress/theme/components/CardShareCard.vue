<script setup lang="ts">
import { onMounted, ref } from "vue";

const props = defineProps<{
  name: string;
  version?: string;
  description?: string;
  image?: string;
  author?: string;
  authorUrl?: string;
  download: string;
  statsId: string;
}>();

const NAMESPACE = "atlas-docs";

const count = ref<number | null>(null);
const imageFailed = ref(false);

// Abacus 键只接受 [A-Za-z0-9_-.]，扩展名称可能包含大写字母与中文
function counterKey(source: string) {
  let hash = 2166136261;
  for (let i = 0; i < source.length; i++) {
    hash ^= source.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `card-${(hash >>> 0).toString(36)}`;
}

const key = counterKey(props.statsId);

function applyCount(data: { value?: unknown }) {
  if (typeof data.value === "number") count.value = data.value;
}

async function readCount() {
  try {
    const res = await fetch(
      `https://abacus.jasoncameron.dev/get/${NAMESPACE}/${key}`,
    );
    if (res.status === 404) {
      count.value = 0;
      return;
    }
    if (!res.ok) return;
    applyCount(await res.json());
  } catch {
    // 计数服务不可用时保持占位符，下载不受影响
  }
}

async function hitCount() {
  try {
    const res = await fetch(
      `https://abacus.jasoncameron.dev/hit/${NAMESPACE}/${key}`,
    );
    if (!res.ok) return;
    applyCount(await res.json());
  } catch {
    // 同上
  }
}

onMounted(readCount);
</script>

<template>
  <article class="card-share-card">
    <div class="card-share-cover">
      <img
        v-if="image && !imageFailed"
        :src="image"
        :alt="name"
        loading="lazy"
        @error="imageFailed = true"
      />
      <div v-else class="card-share-cover-fallback">
        {{ name.slice(0, 1) }}
      </div>
      <span v-if="version" class="card-share-version">v{{ version }}</span>
    </div>
    <div class="card-share-body">
      <span class="card-share-name" :title="description || name">
        {{ name }}
      </span>
      <a
        v-if="authorUrl"
        class="card-share-author"
        :href="authorUrl"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ author || authorUrl }}
      </a>
      <span v-else-if="author" class="card-share-author">{{ author }}</span>
      <div class="card-share-footer">
        <span class="card-share-count">
          {{ count === null ? "—" : `${count} 次下载` }}
        </span>
        <a
          class="card-share-download"
          :href="download"
          target="_blank"
          rel="noopener"
          @click="hitCount"
        >
          下载
        </a>
      </div>
    </div>
  </article>
</template>
