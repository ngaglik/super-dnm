import { defineComponent, ref, computed, onMounted, h } from "vue";
import { useMessage } from "naive-ui";
import { apiFetch } from "@/services/apiClient";
import { Config } from "@/constant/config";

type DashboardData = {
  totalForms: number;
  thisMonthForms: number;
  thisYearForms: number;
  statusSummary: {
    draft: number;
    proses: number;
    approved: number;
  };
  complianceRates: {
    label: string;
    compliant: number;
    total: number;
    rate: number;
  }[];
  monthlyForms: {
    month: number;
    count: number;
  }[];
  roomStats: {
    ruangId: string;
    count: number;
    totalPasien: number;
    totalMeninggal: number;
  }[];
};

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

export default defineComponent({
  setup() {
    const message = useMessage();
    const loading = ref(false);
    const selectedYear = ref(new Date().getFullYear());
    const dashboard = ref<DashboardData | null>(null);

    const yearOptions = computed(() => {
      const y = new Date().getFullYear();
      return [
        { label: String(y - 1), value: y - 1 },
        { label: String(y), value: y },
        { label: String(y + 1), value: y + 1 },
      ];
    });

    const monthlyChartData = computed(() => {
      if (!dashboard.value) return [];
      const maxCount = Math.max(
        ...dashboard.value.monthlyForms.map((m) => m.count),
        1,
      );
      return dashboard.value.monthlyForms.map((m) => ({
        label: MONTHS_SHORT[m.month - 1],
        count: m.count,
        pct: (m.count / maxCount) * 100,
      }));
    });

    const complianceData = computed(() => {
      if (!dashboard.value) return [];
      return dashboard.value.complianceRates;
    });

    const roomColumns = [
      { title: "Ruangan", key: "ruangId", width: 180 },
      {
        title: "Formulir",
        key: "count",
        width: 100,
        render: (row: any) => String(row.count),
      },
      {
        title: "Total Pasien",
        key: "totalPasien",
        width: 120,
      },
      {
        title: "Meninggal",
        key: "totalMeninggal",
        width: 110,
        render: (row: any) =>
          row.totalMeninggal > 0
            ? h("span", { style: "color:#ef4444;font-weight:600;" }, String(row.totalMeninggal))
            : "0",
      },
    ];

    const loadData = async () => {
      loading.value = true;
      try {
        const params = new URLSearchParams();
        params.set("year", String(selectedYear.value));

        const res = (await apiFetch(
          `${Config.UrlBackend}/api/nurse/duty-nurse-managers/dashboard-summary?${params.toString()}`,
          { method: "GET" },
        )) as Response | void;

        if (!res) throw new Error("Unauthorized");
        if (!res.ok) throw new Error(`Server error (${res.status})`);

        const json: any = await res.json();
        dashboard.value = json.data ?? json.Data ?? null;
      } catch (e: any) {
        message.error(e?.message || "Gagal memuat data dashboard");
      } finally {
        loading.value = false;
      }
    };

    onMounted(() => {
      loadData();
    });

    return {
      loading,
      selectedYear,
      yearOptions,
      dashboard,
      monthlyChartData,
      complianceData,
      roomColumns,
      loadData,
    };
  },
});
