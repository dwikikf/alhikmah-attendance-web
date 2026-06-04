import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/utils/api";
import type { 
  DailyReport, 
  MonthlyReport, 
  SemesterReport,
  ReportQueryParams 
} from "@/types";

/**
 * Fetch daily report
 */
export const useDailyReport = (params: ReportQueryParams) => {
  return useQuery({
    queryKey: ["report", "daily", params.class_id, params.date, params.subject, params.academic_year],
    queryFn: async () => {
      if (!params.class_id || !params.date) return null;
      let url = `/reports/daily?class_id=${params.class_id}&date=${params.date}`;
      if (params.subject) url += `&subject=${encodeURIComponent(params.subject)}`;
      if (params.academic_year) url += `&academic_year=${encodeURIComponent(params.academic_year)}`;
      
      const res = await api.get<{ success: boolean; data: DailyReport }>(url);
      return res.data.data;
    },
    enabled: !!params.class_id && !!params.date,
  });
};

/**
 * Fetch monthly report
 */
export const useMonthlyReport = (params: ReportQueryParams) => {
  return useQuery({
    queryKey: ["report", "monthly", params.class_id, params.month, params.subject, params.academic_year],
    queryFn: async () => {
      if (!params.class_id || !params.month) return null;
      let url = `/reports/monthly?class_id=${params.class_id}&month=${params.month}`;
      if (params.subject) url += `&subject=${encodeURIComponent(params.subject)}`;
      if (params.academic_year) url += `&academic_year=${encodeURIComponent(params.academic_year)}`;
      
      const res = await api.get<{ success: boolean; data: MonthlyReport }>(url);
      return res.data.data;
    },
    enabled: !!params.class_id && !!params.month,
  });
};

/**
 * Fetch semester report
 */
export const useSemesterReport = (params: ReportQueryParams) => {
  return useQuery({
    queryKey: ["report", "semester", params.class_id, params.semester, params.academic_year, params.subject],
    queryFn: async () => {
      if (!params.class_id || !params.semester || !params.academic_year) return null;
      let url = `/reports/semester?class_id=${params.class_id}&semester=${params.semester}&academic_year=${encodeURIComponent(params.academic_year)}`;
      if (params.subject) url += `&subject=${encodeURIComponent(params.subject)}`;
      
      const res = await api.get<{ success: boolean; data: SemesterReport }>(url);
      return res.data.data;
    },
    enabled: !!params.class_id && !!params.semester && !!params.academic_year,
  });
};

/**
 * Force refresh mutations
 */
export const useRefreshDailyReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { class_id: string; date: string; subject?: string; academic_year?: string }) => {
      let url = `/reports/daily?class_id=${params.class_id}&date=${params.date}&force_refresh=true`;
      if (params.subject) url += `&subject=${encodeURIComponent(params.subject)}`;
      if (params.academic_year) url += `&academic_year=${encodeURIComponent(params.academic_year)}`;
      
      const res = await api.get<{ success: boolean; data: DailyReport }>(url);
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["report", "daily", variables.class_id, variables.date]
      });
    }
  });
};
export const useRefreshMonthlyReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { class_id: string; month: string; subject?: string; academic_year?: string }) => {
      let url = `/reports/monthly?class_id=${params.class_id}&month=${params.month}&force_refresh=true`;
      if (params.subject) url += `&subject=${encodeURIComponent(params.subject)}`;
      if (params.academic_year) url += `&academic_year=${encodeURIComponent(params.academic_year)}`;
      
      const res = await api.get<{ success: boolean; data: MonthlyReport }>(url);
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["report", "monthly", variables.class_id, variables.month]
      });
    }
  });
};

export const useRefreshSemesterReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { class_id: string; semester: string; academic_year: string; subject?: string }) => {
      let url = `/reports/semester?class_id=${params.class_id}&semester=${params.semester}&academic_year=${encodeURIComponent(params.academic_year)}&force_refresh=true`;
      if (params.subject) url += `&subject=${encodeURIComponent(params.subject)}`;
      
      const res = await api.get<{ success: boolean; data: SemesterReport }>(url);
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["report", "semester", variables.class_id, variables.semester, variables.academic_year]
      });
    }
  });
};
