import { createRouter, createWebHistory } from "vue-router";
import Dashboard from "@/container/dashboard/Dashboard.vue";
import DutyNurseManager from "@/container/admin/DutyNurseManager.vue";
import ApprovalDnm from "@/container/admin/ApprovalDnm.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      component: Dashboard,
    },
    {
      path: "/dashboard",
      component: Dashboard,
    },
    {
      path: "/duty-nurse-manager",
      component: DutyNurseManager,
    },
    {
      path: "/approval-dnm",
      component: ApprovalDnm,
    },
  ],
});

export default router;
