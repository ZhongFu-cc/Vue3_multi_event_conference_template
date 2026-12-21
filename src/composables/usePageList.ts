import { ref, type Ref } from "vue";
import type { AxiosPromise } from "axios";
import { tryCatch } from "@/utils/tryCatch";

/**
 * 分頁列表共用邏輯
 * API 失敗的提示由 request 攔截器統一處理
 */
export function usePageList<T>(fetcher: (page: number, size: number) => AxiosPromise, size = 10) {
  const records = ref([]) as Ref<T[]>;
  const total = ref(0);
  const currentPage = ref(1);
  const isLoading = ref(false);
  let requestId = 0;

  const load = async () => {
    const id = ++requestId;
    isLoading.value = true;
    const { res, error }: any = await tryCatch(fetcher(currentPage.value, size));
    // 只採用最後一次查詢的結果
    if (id !== requestId) return;
    isLoading.value = false;
    if (error || !res) return;

    records.value = res.data.records;
    total.value = Number(res.data.total);

    // 刪除或審核後最後一頁可能變空, 退回最後一個有資料的頁
    const lastPage = Math.max(1, Math.ceil(total.value / size));
    if (currentPage.value > lastPage) {
      currentPage.value = lastPage;
      await load();
    }
  };

  /** 條件改變時回到第一頁 */
  const search = () => {
    currentPage.value = 1;
    return load();
  };

  return { records, total, currentPage, size, isLoading, load, search };
}
