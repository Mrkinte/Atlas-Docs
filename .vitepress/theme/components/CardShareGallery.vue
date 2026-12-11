<script setup lang="ts">
import { onMounted, ref } from "vue";
import CardShareCard from "./CardShareCard.vue";

const ASSET_BASE = "https://share.mrkinte.dpdns.org/card-extensions";

// 开发环境直连共享站会被 CORS 拦截，目录与清单走本地代理；资源地址仍指向共享站
const DATA_BASE = import.meta.env.DEV ? "/card-extensions" : ASSET_BASE;

type Manifest = {
  name?: string;
  label?: string;
  version?: string;
  description?: string;
  author?: string;
  authorUrl?: string;
  screenshot?: string;
  archive?: string;
};

type CardEntry = {
  statsId: string;
  name: string;
  version?: string;
  description?: string;
  image?: string;
  author?: string;
  authorUrl?: string;
  download: string;
};

const entries = ref<CardEntry[]>([]);
const loading = ref(true);
const error = ref("");

function assetUrl(dir: string, file: string) {
  return `${ASSET_BASE}/${encodeURIComponent(dir)}/${encodeURIComponent(file)}`;
}

async function loadCard(dir: string): Promise<CardEntry | null> {
  try {
    const res = await fetch(
      `${DATA_BASE}/${encodeURIComponent(dir)}/manifest.json`,
    );
    if (!res.ok) return null;

    const manifest = (await res.json()) as Manifest;
    if (!manifest.archive) return null;

    return {
      statsId: dir,
      name: manifest.label || manifest.name || dir,
      version: manifest.version,
      description: manifest.description,
      image: manifest.screenshot
        ? assetUrl(dir, manifest.screenshot)
        : undefined,
      author: manifest.author,
      authorUrl: manifest.authorUrl,
      download: assetUrl(dir, manifest.archive),
    };
  } catch {
    return null;
  }
}

async function listDirs() {
  const res = await fetch(`${DATA_BASE}/`);
  if (!res.ok) throw new Error(`目录列表 ${res.status}`);

  const listing = await res.json();
  if (!Array.isArray(listing)) throw new Error("目录列表不是 JSON 数组");

  return listing
    .filter(
      (item) => item?.type === "directory" && typeof item.name === "string",
    )
    .map((item) => item.name as string)
    .filter((name) => !name.startsWith("."));
}

async function loadGallery() {
  loading.value = true;
  error.value = "";
  try {
    const dirs = await listDirs();
    const loaded = await Promise.all(dirs.map(loadCard));
    entries.value = loaded.filter((item): item is CardEntry => item !== null);
  } catch {
    error.value = "卡片列表加载失败";
  } finally {
    loading.value = false;
  }
}

onMounted(loadGallery);
</script>

<template>
  <div class="card-share-gallery">
    <p v-if="loading" class="card-share-status">加载中…</p>
    <p v-else-if="error" class="card-share-status card-share-status-error">
      {{ error }}
      <button type="button" @click="loadGallery">重试</button>
    </p>
    <div v-else-if="entries.length" class="card-share-grid">
      <CardShareCard v-for="entry in entries" :key="entry.statsId" v-bind="entry" />
    </div>
    <p v-else class="card-share-status">暂无卡片扩展</p>
  </div>
</template>
