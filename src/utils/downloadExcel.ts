import type { AxiosResponse } from "axios";

/**
 * 將 responseType 為 arraybuffer 的回應存成檔案。
 * 後端出錯時一樣以 HTTP 200 回傳 JSON, 不能當成 Excel 存檔, 這裡解析後拋出錯誤訊息
 */
export function saveExcelResponse(res: AxiosResponse, filename: string) {
  if (String(res.headers["content-type"] ?? "").includes("application/json")) {
    const body = JSON.parse(new TextDecoder().decode(res.data));
    throw new Error(body.msg || "下載失敗");
  }
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
}
