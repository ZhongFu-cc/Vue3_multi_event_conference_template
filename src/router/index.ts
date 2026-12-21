import { tr } from "element-plus/es/locale";
import {
  createRouter,
  createWebHashHistory,
  createWebHistory,
  RouteRecordRaw,
} from "vue-router";

export const Layout = () => import("@/layout/index.vue");

// 静态路由
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: "/redirect",
    component: Layout,
    meta: { hidden: true },
    children: [
      {
        path: "/redirect/:path(.*)",
        component: () => import("@/views/redirect/index.vue"),
      },
    ],
  },

  {
    path: "/login",
    component: () => import("@/views/login/index.vue"),
    meta: { hidden: true },
  },
  {
    path: "/reviewer-login",
    component: () => import("@/views/login/reviewerLogin.vue"),
    meta: { hidden: true },
  },

  {
    path: "/",
    name: "/",
    component: Layout,
    redirect: "/dashboard",
    children: [
      //儀錶板
      {
        path: "dashboard",
        component: () => import("@/views/dashboard/index.vue"),
        name: "Dashboard", // 用于 keep-alive, 必须与SFC自动推导或者显示声明的组件name一致
        // https://cn.vuejs.org/guide/built-ins/keep-alive.html#include-exclude
        meta: {
          title: "dashboard",
          icon: "homepage",
          affix: true,
          keepAlive: true,
          alwaysShow: false,
        },
      },

      //401錯誤
      {
        path: "401",
        component: () => import("@/views/error-page/401.vue"),
        meta: { hidden: true },
      },
      //404錯誤
      {
        path: "404",
        component: () => import("@/views/error-page/404.vue"),
        meta: { hidden: true },
      },
    ],
  },
];

export const adminDynamicRoutes: RouteRecordRaw[] = [
  {
    path: "/member",
    component: Layout,
    name: "member",

    meta: {
      title: "會員管理",
      icon: "el-icon-Avatar",
      keepAlive: true,
      alwaysShow: false,
    },
    children: [
      {
        path: "/member-page",
        component: () => import("@/views/member/index.vue"),
        name: "memberPage",
        meta: {
          title: "會員列表",
          icon: "el-icon-Avatar",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      // {
      //   path: "review",
      //   component: () => import("@/views/member/review.vue"),
      //   name: "memberReview",
      //   meta: {
      //     title: "繳費審核",
      //     icon: "el-icon-Finished",
      //     hidden: false,
      //     roles: ["ADMIN"],
      //     keepAlive: true,
      //   },
      // },
      {
        path: "attendees",
        component: () => import("@/views/member/attendees.vue"),
        name: "attendees",
        meta: {
          title: "與會者管理",
          icon: "el-icon-Finished",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "identity-review",
        component: () => import("@/views/member/identity-review.vue"),
        name: "memberIdentityReview",
        meta: {
          title: "身分審核",
          icon: "el-icon-Checked",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: false,
        },
      },
      {
        path: "society-member",
        component: () => import("@/views/society-member/index.vue"),
        name: "societyMember",
        meta: {
          title: "學會會員名單",
          icon: "el-icon-Tickets",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "legacy-member",
        component: () => import("@/views/legacy-member/index.vue"),
        name: "legacyMember",
        meta: {
          title: "往年報名者",
          icon: "el-icon-Clock",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ]
  },
  {
    path: "/sponsor",
    component: Layout,
    name: "sponsorManage",
    meta: {
      title: "贊助商管理",
      icon: "el-icon-Medal",
      keepAlive: true,
      alwaysShow: false,
    },
    children: [
      {
        path: "/sponsor-page",
        component: () => import("@/views/sponsor/index.vue"),
        name: "sponsorPage",
        meta: {
          title: "贊助商列表",
          icon: "el-icon-Medal",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/payment-center",
    component: Layout,
    name: "paymentCenter",
    meta: {
      title: "繳費管理",
      icon: "el-icon-Finished",
      keepAlive: true,
      alwaysShow: false,
    },
    children: [
      {
        path: "orders",
        component: () => import("@/views/orders/index.vue"),
        name: "ordersPage",
        meta: {
          title: "訂單管理",
          icon: "el-icon-Finished",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "payments",
        component: () => import("@/views/payment/index.vue"),
        name: "paymentPage",
        meta: {
          title: "付款紀錄",
          icon: "el-icon-Finished",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/event",
    component: Layout,
    name: "event",

    meta: {
      title: "活動管理",
      icon: "el-icon-Avatar",
      keepAlive: true,
      alwaysShow: false,
    },
    children: [
      {
        path: "/event-page",
        component: () => import("@/views/event/index.vue"),
        name: "eventList",
        meta: {
          title: "活動列表",
          icon: "el-icon-Edit",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/member-type",
    component: Layout,
    name: "memberType",

    meta: {
      title: "會員類型管理",
      icon: "el-icon-Avatar",
      keepAlive: true,
      alwaysShow: false,
    },
    children: [
      {
        path: "/member-type-page",
        component: () => import("@/views/member-type/index.vue"),
        name: "memberTypeList",
        meta: {
          title: "會員類型列表",
          icon: "el-icon-Edit",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/promo-campaign",
    component: Layout,
    name: "promoCampaign",

    meta: {
      title: "優惠碼管理",
      icon: "el-icon-Avatar",
      keepAlive: true,
      alwaysShow: false,
    },
    children: [
      {
        path: "/promo-campaign-page",
        component: () => import("@/views/promo-campaign/index.vue"),
        name: "promoCampaignList",
        meta: {
          title: "優惠碼列表",
          icon: "el-icon-Edit",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/pricing-rule",
    component: Layout,
    name: "pricingRule",

    meta: {
      title: "價格策略管理",
      icon: "el-icon-Avatar",
      keepAlive: true,
      alwaysShow: false,
      hidden: true,
    },
    children: [
      {
        path: "/pricing-rule-page/:eventId",
        component: () => import("@/views/pricing-rule/index.vue"),
        name: "pricingRuleList",
        meta: {
          title: "價格策略列表",
          icon: "el-icon-Edit",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/group-discount-rule",
    component: Layout,
    name: "groupDiscountRule",
    meta: {
      title: "團體優惠管理",
      icon: "el-icon-Avatar",
      keepAlive: true,
      alwaysShow: false,
      hidden: true,
    },
    children: [
      {
        path: "/group-discount-rule-page/:eventId",
        component: () => import("@/views/group-discount-rule/index.vue"),
        name: "groupDiscountRuleList",
        meta: {
          title: "團體優惠列表",
          icon: "el-icon-Edit",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/mail-center",
    component: Layout,
    name: "mailCenter", // 用于 keep-alive, 必须与SFC自动推导或者显示声明的组件name一致
    // https://cn.vuejs.org/guide/built-ins/keep-alive.html#include-exclude
    meta: {
      title: "E-Mail 中心",
      icon: "el-icon-Message",
      //affix: true,
      keepAlive: true,
      alwaysShow: false,
      hidden: false,
    },
    children: [
      {
        path: "",
        component: () => import("@/views/email-center/index.vue"),
        name: "emailTemplate",
        meta: {
          title: "E-Mail模板",
          icon: "el-icon-Grid",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "/schedule-manage",
        component: () => import("@/views/email-center/emailScheduleManage.vue"),
        name: "emailTaskManage",
        meta: {
          title: "E-Mail任務管理",
          icon: "el-icon-Grid",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: ":id",
        component: () => import("@/views/email-center/emailTemplateItem.vue"),
        name: "EmailTemplateItem",
        props: true,
        meta: {
          title: "信件模板編輯",
          icon: "menu",
          hidden: true,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "email-send/:id",
        component: () => import("@/views/email-center/send.vue"),
        name: "emailSend",
        props: true,
        meta: {
          title: "信件發送",
          icon: "el-icon-Position",
          hidden: true,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/tags",
    component: Layout,
    name: "tags", // 用于 keep-alive, 必须与SFC自动推导或者显示声明的组件name一致
    // https://cn.vuejs.org/guide/built-ins/keep-alive.html#include-exclude
    meta: {
      title: "標籤管理",
      icon: "el-icon-Message",
      //affix: true,
      keepAlive: true,
      alwaysShow: false,
      hidden: false,
    },
    children: [
      {
        path: "/tag-manage",
        component: () => import("@/views/tags/index.vue"),
        name: "tags-manage",
        meta: {
          title: "標籤管理",
          icon: "el-icon-PriceTag",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      }
    ],
  },
  {
    path: "/abstract",
    component: Layout,
    name: "abstract", // 用于 keep-alive, 必须与SFC自动推导或者显示声明的组件name一致
    // https://cn.vuejs.org/guide/built-ins/keep-alive.html#include-exclude
    meta: {
      title: "稿件管理",
      icon: "el-icon-Message",
      //affix: true,
      keepAlive: true,
      alwaysShow: false,
      hidden: false,
    },
    children: [
      {
        path: "/abstract-manage",
        // component: () => import("@/views/abstract/index.vue"),
        component: () => import("@/views/abstract/paperList.vue"),
        name: "abstract-manage",
        meta: {
          title: "稿件列表",
          icon: "el-icon-PriceTag",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "/distribution",
        // component: () => import("@/views/abstract/distribution.vue"),
        component: () => import("@/views/abstract/assign.vue"),
        name: "abstract-distribution1",
        meta: {
          title: "稿件分發",
          icon: "el-icon-PriceTag",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/abstract-reviewer",
    component: Layout,
    name: "abstract-reviewer", // 用于 keep-alive, 必须与SFC自动推导或者显示声明的组件name一致
    // https://cn.vuejs.org/guide/built-ins/keep-alive.html#include-exclude
    meta: {
      title: "審稿委員管理",
      icon: "el-icon-Message",
      //affix: true,
      keepAlive: true,
      alwaysShow: false,
    },
    children: [
      {
        path: "/abstract-reviewer-manage",
        component: () => import("@/views/abstract-reviewer/index.vue"),
        name: "abstract-reviewer-manage",
        meta: {
          title: "審稿委員列表",
          icon: "el-icon-PriceTag",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "/review-status",
        component: () => import("@/views/abstract/reviewStatus.vue"),
        name: "abstract-reviewer-status",
        meta: {
          title: "審稿狀態",
          icon: "el-icon-PriceTag",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      }
    ],
  },
  {
    path: "/test",
    component: Layout,
    name: "test", // 用于 keep-alive, 必须与SFC自动推导或者显示声明的组件name一致
    // https://cn.vuejs.org/guide/built-ins/keep-alive.html#include-exclude
    meta: {
      title: "測試",
      icon: "el-icon-Message",
      //affix: true,
      keepAlive: true,
      alwaysShow: false,
      hidden: true,
    },
    children: [
      {
        path: "",
        component: () => import("@/views/test-upload/index.vue"),
        name: "test1",
        meta: {
          title: "",
          icon: "el-icon-PriceTag",
          hidden: true,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/speaker",
    component: Layout,
    name: "speaker", // 用于 keep-alive, 必须与SFC自动推导或者显示声明的组件name一致
    // https://cn.vuejs.org/guide/built-ins/keep-alive.html#include-exclude
    meta: {
      title: "受邀講者列表",
      icon: "el-icon-Message",
      //affix: true,
      keepAlive: true,
      alwaysShow: false,
      hidden: false,
    },
    children: [
      {
        path: "/speaker-list",
        component: () => import("@/views/invited-speaker/index.vue"),
        name: "speaker-list",
        meta: {
          title: "受邀講者列表",
          icon: "el-icon-Message",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },


  {
    path: "/news-content",
    component: Layout,
    redirect: "/news-content/news",
    name: "NewsContent",
    meta: {
      title: "信息看板-內容管理",
      icon: "el-icon-EditPen",
      hidden: false,
      roles: ["ADMIN"],
    },
    children: [
      /**最新消息路由,以及其編輯路由 */
      {
        path: "news",
        component: () => import("@/views/content/news/index.vue"),
        name: "NewsContentNews",
        meta: {
          title: "最新消息",
          icon: "menu",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "news/:id",
        component: () => import("@/views/content/news/NewsItem.vue"),
        name: "NewsContentNewsItem",
        props: true,
        meta: {
          title: "最新消息編輯",
          icon: "menu",
          hidden: true,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },

  //--------- 檔案中心 ------------------
  {
    path: "/file-center",
    component: Layout,
    redirect: "/file-center/achievements",
    name: "FileCenter",
    meta: {
      title: "檔案管理",
      icon: "el-icon-EditPen",
      hidden: false,
      roles: ["ADMIN"],
    },
    children: [
      /**歷年成果(簽卡分析) 路由 */
      {
        path: "achievements",
        component: () => import("@/views/file-center/achievements/index.vue"),
        name: "FileCenterAchievements",
        meta: {
          title: "歷年成果(簽卡分析)",
          icon: "menu",
          hidden: true,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      /**器捐會刊路由 */
      {
        path: "journal",
        component: () => import("@/views/file-center/journal/index.vue"),
        name: "FileCenterJournal",
        meta: {
          title: "器捐會刊",
          icon: "menu",
          hidden: true,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "sponsor",
        component: () => import("@/views/file-center/sponsor/index.vue"),
        name: "FileCenterSponsor",
        meta: {
          title: "贊助廠商",
          icon: "menu",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "agenda",
        component: () => import("@/views/file-center/agenda/index.vue"),
        name: "FileCenterAgendal",
        meta: {
          title: "Agenda",
          icon: "menu",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "download-center",
        component: () => import("@/views/file-center/download-center/index.vue"),
        name: "FileCenterDownloadCenter",
        meta: {
          title: "下載中心",
          icon: "menu",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "program-book",
        component: () => import("@/views/file-center/program-book/index.vue"),
        name: "FileCenterProgramBook",
        meta: {
          title: "電子議程",
          icon: "menu",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/registration",
    component: Layout,
    name: "Registration",
    meta: {
      title: "報到管理",
      icon: "el-icon-EditPen",
      hidden: false,
      roles: ["ADMIN"],
    },
    children: [
      {
        path: "registration-system",
        component: () => import("@/views/attendee-check/index.vue"),
        name: "RegistrationSystem",
        meta: {
          title: "報到系統",
          icon: "menu",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      {
        path: "barcode-gun-registration",
        component: () => import("@/views/barcode-gun-registration/index.vue"),
        name: "BarcodeGunRegistration",
        meta: {
          title: "掃碼槍報到系統",
          icon: "menu",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
    ],
  },

  /**--------------- 自定義表單 -----------------  */
  {
    path: "/form",
    component: Layout,
    name: "Form",
    meta: {
      title: "表單管理",
      icon: "el-icon-EditPen",
      hidden: false,
      roles: ["ADMIN"],
    },
    children: [
      /** 表單管理 路由 */
      {
        // 沿用 /form 當作 index , 記住只能有一個
        path: "",
        component: () => import("@/views/form/index.vue"),
        name: "FormIndex",
        meta: {
          title: "表單基本管理",
          icon: "menu",
          hidden: true,
          roles: ["ADMIN"],
          keepAlive: true,
        },
      },
      /** 表單欄位 路由 */
      {
        path: ":formId/field",
        component: () => import("@/views/form/field.vue"),
        name: "FormFieldEditor",
        meta: {
          title: "表單欄位管理",
          icon: "menu",
          hidden: true,
          roles: ["ADMIN"],
          keepAlive: true,
        },
        props: true,
      },
      /** 表單回覆 路由 */
      {
        path: ":formId/response",
        component: () => import("@/views/form/response.vue"),
        name: "FormResponse",
        meta: {
          title: "表單回覆管理",
          icon: "menu",
          hidden: true,
          roles: ["ADMIN"],
          keepAlive: true,
        },
        props: true,
      },
      /** 表單修改 路由 */
      {
        path: "response/:responseId",
        component: () => import("@/views/form/editResponse.vue"),
        name: "EditResponse",
        meta: {
          title: "表單回覆修改",
          icon: "menu",
          hidden: true,
          roles: ["ADMIN"],
          keepAlive: true,
        },
        props: true,
      }

    ]

  }

]

export const reviewerDynamicRoutes: RouteRecordRaw[] = [
  {
    path: "/abstract",
    component: Layout,
    name: "abstract",

    meta: {
      title: "稿件審核",
      icon: "el-icon-Avatar",
      keepAlive: true,
      alwaysShow: false,
    },
    children: [
      {
        path: "/abstract-review",
        component: () => import("@/views/abstract-review/index.vue"),
        name: "abstractReview",
        meta: {
          title: "摘要審稿",
          icon: "el-icon-Avatar",
          hidden: false,
          roles: ["ADMIN"],
          keepAlive: true,
        },
        props: true,
      },
    ]
  },
]






/**
 * 创建路由
 */
const router = createRouter({
  //此框架預設使用Hash模式
  //history: createWebHashHistory(),import.meta.env.BASE_URL

  //改用歷史模式,但要套入當前的baseURL,且Nginx要記得做設定
  history: createWebHistory(import.meta.env.BASE_URL),
  //剛剛的路由
  routes: constantRoutes,
  //移除多餘的斜線,保持乾淨
  strict: true,
  // 刷新时，滚动条位置还原
  scrollBehavior: () => ({ left: 0, top: 0 }),
});


/**
 * 重置路由
 */
export function resetRouter() {
  router.replace({ path: "/login" });
}

export function resetReviewerRouter() {
  router.replace({
    path: "/reviewer-login"
  });
};

export default router;
