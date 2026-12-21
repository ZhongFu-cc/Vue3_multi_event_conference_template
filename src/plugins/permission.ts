import router from "@/router";
import { useUserStore, usePermissionStore } from "@/store";
import NProgress from "@/utils/nprogress";
import { tryCatch } from "@/utils/tryCatch";
import { RouteRecordRaw } from "vue-router";
import { existEvent } from "@/api/event";
import { ElNotification } from "element-plus";
import { existMemberTypeApi } from "@/api/memberType";
import { useCheckStateStore } from "@/store/modules/checkState";
import { existPricingRuleApi } from "@/api/pricingRule";

let hasAddDynamicRoutes = false;
let isAddingRoutes = false;
export async function setupPermission() {
  // 白名单路由
  const whiteList = ["/login", "/reviewer-login"];
  await initializeRoutes();



  router.beforeEach(async (to, from, next) => {
    NProgress.start();

    const isAdminLogin = localStorage.getItem("Authorization") ? true : false;
    const isReviewerLogin = localStorage.getItem("Authorization-paper-reviewer") ? true : false;
    const hasToken = isAdminLogin || isReviewerLogin;

    const userStore = useUserStore();
    const permissionStore = usePermissionStore();

    if (!hasToken) {
      if (whiteList.some(path => to.path.startsWith(path))) {
        next();
      } else {
        // 不在白名單且沒有token
        if (localStorage.getItem("paper-reviewer-logout") === "true") {
          next(`/reviewer-login?redirect=${to.path}`);
          localStorage.removeItem("paper-reviewer-logout");
        } else {
          next(`/login?redirect=${to.path}`);
        }
      }


      NProgress.done();
      return;
    }

    if (to.path === "/login" || to.path === "/reviewer-login") {
      NProgress.done();
      next({ path: "/" });
      return;
    }




    // 如果正在添加路由，等待完成
    if (isAddingRoutes) {
      // 等待一小段時間後重新嘗試
      setTimeout(() => {
        next({ ...to, replace: true });
      }, 100);
      NProgress.done();
      return;
    }
    const needInit = !userStore.user.roleList || userStore.user.roleList.length === 0 || !hasAddDynamicRoutes;

    if (needInit) {
      try {

        await initializeRoutes();
        const resolvedRoute = router.resolve(to.fullPath);

        if (resolvedRoute.matched.length === 0 && to.path !== '/404') {
          // 如果仍然沒有匹配到路由，且目標不是 404 頁面本身，則跳轉到 404
          next({ path: "/404", replace: true });
        } else {
          // 路由可能已經成功添加，重新導航以匹配新路由
          next({ ...to, replace: true });
        }
        // return next({ ...to, replace: true });
      } catch (error) {

      }
      NProgress.done();
      return;
    }

    try {
      const checkResult = await checkRequiredStatus(to);

      if (checkResult === true) {
        next();
      } else if (typeof checkResult === "string") {
        next(checkResult);
      } else {
        // 安全機制：以防 checkRequiredStatus 回傳了非預期的東西
        next();
      }
    } catch (error) {
      // 💥 這裡會印出真正導致崩潰的原因（例如：API 噴錯、Pinia 還沒註冊、某個變數是 undefined）
      console.error("【路由守衛 checkRequiredStatus 發生錯誤】:", error);

      // 發生錯誤時的保底策略：通常是直接放行，或者導向首頁/錯誤頁，避免畫面完全卡死
      next();
    }
    NProgress.done();
  });

  router.afterEach(() => {
    NProgress.done();
  });
}

async function initializeRoutes() {
  if (hasAddDynamicRoutes) return;

  isAddingRoutes = true;

  try {
    const userStore = useUserStore();
    const permissionStore = usePermissionStore();

    const isAdminLogin = localStorage.getItem("Authorization") ? true : false;
    const isReviewerLogin = localStorage.getItem("Authorization-paper-reviewer") ? true : false;

    // 获取用户信息
    if (!userStore.user.roleList || userStore.user.roleList.length === 0) {
      if (isReviewerLogin) {
        await userStore.getReviewerInfo();
      } else if (isAdminLogin) {
        await userStore.getUserInfo();
      }
    }

    // 生成并添加动态路由
    if (userStore.user.roleList && userStore.user.roleList.length > 0) {
      const accessedRoutes = await permissionStore.generateRoutes(userStore.user.roleList);

      accessedRoutes.forEach((route: RouteRecordRaw) => {
        if (route.name && !router.hasRoute(route.name)) {
          router.addRoute(route);
        } else {
        }
      });

      hasAddDynamicRoutes = true;
    }
  } finally {
    isAddingRoutes = false;
  }
}

async function checkRequiredStatus(to: any) {
  const store = useCheckStateStore();

  const tasks = [];

  const shouldCheckEvent = !store.isEventChecked;
  if (shouldCheckEvent) {
    tasks.push(tryCatch(existEvent()));
  }

  const shouldCheckMemberType = !store.isMemberTypeChecked;
  if (shouldCheckMemberType) {
    tasks.push(tryCatch(existMemberTypeApi()));
  }

  const shouldCheckPricingRule = !store.isPricingRuleChecked;
  if (shouldCheckPricingRule) {
    tasks.push(tryCatch(existPricingRuleApi()));
  }

  if (tasks.length === 0) {
    return true;
  }

  const results = await Promise.all(tasks);
  let resultIndex = 0;

  if (shouldCheckEvent) {
    const { res, error }: any = results[resultIndex++];
    if (error || res.code !== 200) {
      ElNotification.error({
        title: "錯誤",
        message: res.meg || "無法獲取活動信息，請稍後再試",
        duration: 5000,
      });
      store.clearEventNotification();
      return false;
    }

    if (!res.data) {
      store.eventNotification = ElNotification.warning({
        title: "提示",
        message: "當前沒有活動，請創建活動",
        duration: 0, // 改為 0，除非使用者手動關閉或去新增，否則不消失
        showClose: true,
      });

      // 如果當前不在活動頁，強制導向活動頁
      if (to.path !== "/event-page") {
        return "/event-page";
      }
    }
  }

  if (shouldCheckMemberType) {
    const { res, error }: any = results[resultIndex++];
    store.isMemberTypeChecked = true; // 標記已檢查

    if (error || res.code !== 200) {
      ElNotification.error({
        title: "錯誤",
        message: res.meg || "無法獲取會員類型信息，請稍後再試",
        duration: 5000,
      });
      store.isMemberTypeChecked = false;
    } else if (!res.data) {
      // 沒資料，跳出通知並記錄實例
      store.memberTypeNotification = ElNotification.warning({
        title: "提示",
        message: "當前沒有會員類型，請創建會員類型",
        duration: 0, // 改為 0
        showClose: true,
        position: "bottom-right"
      });
    }
  }

  if (shouldCheckPricingRule) {
    const { res, error }: any = results[resultIndex++];
    store.isPricingRuleChecked = true; // 標記已檢查
    if (error || res.code !== 200) {
      ElNotification.error({
        title: "錯誤",
        message: res.meg || "無法獲取價格策略信息，請稍後再試",
        duration: 5000,
      });
      store.isPricingRuleChecked = false;
    } else if (!res.data) {
      store.pricingRuleNotification = ElNotification.warning({
        title: "提示",
        message: "當前沒有價格策略，請創建價格策略",
        duration: 0,
        showClose: false,
        position: "bottom-right"
      });
    }
  }

  return true;
}

// async function checkExistEvent(to: any, next: any) {
//   const isChecked = ref(false);

//   if (isChecked.value) {
//     return;
//   }

//   const { res, error }: any = await tryCatch(existEvent());
//   isChecked.value = true;
//   console.log("existEvent res:", res, "error:", error);
//   if (error || res.code !== 200) {
//     ElNotification.error({
//       title: "錯誤",
//       message: res.meg || "無法獲取活動信息，請稍後再試",
//       duration: 5000,
//     })
//     isChecked.value = false; // 允許重新檢查
//     return;
//   }

//   if (!res.data) {
//     ElNotification.warning({
//       title: "提示",
//       message: "當前沒有活動，請創建活動",
//       duration: 5000,
//     })
//     isChecked.value = false; // 允許重新檢查

//     if (to.path !== "/event-page") {
//       next("/event-page");
//     }
//   }
// }

// async function checkExistMemberType(to: any, next: any) {
//   const isChecked = ref(false);

//   if (isChecked.value) {
//     return;
//   }

//   const { res, error }: any = await tryCatch(existMemberTypeApi());
//   isChecked.value = true;
//   console.log("existMemberTypeApi res:", res, "error:", error);
//   if (error || res.code !== 200) {
//     ElNotification.error({
//       title: "錯誤",
//       message: res.meg || "無法獲取會員類型信息，請稍後再試",
//       duration: 5000,
//     })
//     isChecked.value = false; // 允許重新檢查
//     return;
//   }

//   if (!res.data) {
//     ElNotification.warning({
//       title: "提示",
//       message: "當前沒有會員類型，請創建會員類型",
//       duration: 0,
//       showClose: false,
//       position: "bottom-right"
//     })
//     isChecked.value = false; // 允許重新檢查
//   }
// }

// Authorization
// Bearer 5a151e77-bf5d-4422-80a8-1960716060e0