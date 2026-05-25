import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/hooks/use-translation";
import { useGetDashboardStats, useGetHistory, getGetDashboardStatsQueryKey, getGetHistoryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Camera, BarChart2, Activity, Clock, AlertTriangle, Link as LinkIcon } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useEffect } from "react";
import { formatDistanceToNow } from "date-fns";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }),
};

function urgencyColor(level: number) {
  if (level >= 4) return "destructive";
  if (level >= 3) return "outline";
  return "secondary";
}

function urgencyLabel(level: number, lang: string) {
  const map: Record<number, { en: string; ar: string }> = {
    1: { en: "None", ar: "لا يوجد" },
    2: { en: "Low", ar: "منخفض" },
    3: { en: "Medium", ar: "متوسط" },
    4: { en: "High", ar: "عالٍ" },
    5: { en: "Critical", ar: "حرج" },
  };
  return lang === "ar" ? (map[level]?.ar ?? level.toString()) : (map[level]?.en ?? level.toString());
}

export default function Dashboard() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { language } = useTranslation();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) setLocation("/login");
  }, [isAuthenticated, authLoading, setLocation]);

  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({
    query: { enabled: isAuthenticated, queryKey: getGetDashboardStatsQueryKey() },
  });
  const { data: history, isLoading: histLoading } = useGetHistory({
    query: { enabled: isAuthenticated, queryKey: getGetHistoryQueryKey() },
  });

  if (authLoading) return <div className="flex items-center justify-center min-h-[60vh]"><Skeleton className="h-10 w-48" /></div>;
   console.log("History Data Type:", typeof history, history);
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <motion.div initial="hidden" animate="visible" custom={0} variants={fadeUp}>
        <h1 className="text-3xl font-bold mb-1">{language === "ar" ? "لوحة القيادة" : "Dashboard"}</h1>
        <p className="text-muted-foreground mb-8">{language === "ar" ? "نظرة عامة على كشوفاتك" : "Overview of your detection activity"}</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { labelEn: "Total Detections", labelAr: "إجمالي الكشوفات", value: stats?.totalDetections, icon: Activity, color: "text-primary" },
          { labelEn: "Image Detections", labelAr: "كشوفات بالصورة", value: stats?.imageDetections, icon: Camera, color: "text-secondary" },
          { labelEn: "Feature Detections", labelAr: "كشوفات بالخصائص", value: stats?.featureDetections, icon: BarChart2, color: "text-primary" },
          { labelEn: "Recent (7d)", labelAr: "الأخيرة (7 أيام)", value: stats?.recentDetections?.length, icon: Clock, color: "text-secondary" },
        ].map((s, i) => (
          <motion.div key={s.labelEn} initial="hidden" animate="visible" custom={i + 1} variants={fadeUp}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <s.icon className={`h-5 w-5 ${s.color}`} />
                  <span className="text-xs text-muted-foreground">{language === "ar" ? s.labelAr : s.labelEn}</span>
                </div>
                {statsLoading ? <Skeleton className="h-7 w-12" /> : <p className="text-2xl font-bold">{s.value ?? 0}</p>}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Disease Breakdown */}
      {stats && stats.diseaseBreakdown?.length > 0 && (
        <motion.div initial="hidden" animate="visible" custom={5} variants={fadeUp} className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{language === "ar" ? "توزيع الأمراض المكتشفة" : "Disease Breakdown"}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {stats.diseaseBreakdown.map((d) => (
                  <div key={d.disease} className="flex items-center gap-2 bg-muted/60 rounded-lg px-3 py-1.5">
                    <span className="text-sm font-medium">{d.disease}</span>
                    <Badge variant="secondary">{d.count}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Quick Actions */}
      <motion.div initial="hidden" animate="visible" custom={6} variants={fadeUp} className="grid md:grid-cols-2 gap-4 mb-8">
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Camera className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">{language === "ar" ? "كشف بالصورة" : "Image Detection"}</h3>
              <p className="text-sm text-muted-foreground">{language === "ar" ? "ارفع صورة لسعفة النخيل" : "Upload a palm frond photo"}</p>
            </div>
            <Button asChild size="sm">
              <Link href="/detect/image">{language === "ar" ? "ابدأ" : "Start"}</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="border-secondary/30 bg-secondary/5">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center flex-shrink-0">
              <BarChart2 className="h-6 w-6 text-secondary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">{language === "ar" ? "كشف بالخصائص" : "Feature Detection"}</h3>
              <p className="text-sm text-muted-foreground">{language === "ar" ? "أدخل بيانات النخلة" : "Enter palm measurements"}</p>
            </div>
            <Button asChild variant="secondary" size="sm">
              <Link href="/detect/features">{language === "ar" ? "ابدأ" : "Start"}</Link>
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent History */}
      <motion.div initial="hidden" animate="visible" custom={7} variants={fadeUp}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">{language === "ar" ? "آخر الكشوفات" : "Recent Detections"}</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/history">{language === "ar" ? "عرض الكل" : "View All"}</Link>
          </Button>
        </div>
        {histLoading ? (
          <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
        ) : !history?.length ? (
          <Card>
            <CardContent className="p-8 text-center">
              <AlertTriangle className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">{language === "ar" ? "لا توجد كشوفات بعد. ابدأ بفحص نخيلك!" : "No detections yet. Start scanning your palms!"}</p>
              <Button asChild className="mt-4" size="sm">
                <Link href="/detect/image">{language === "ar" ? "أجرِ أول كشف" : "Run First Detection"}</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
          {Array.isArray(history) && history.slice(0, 5).map((record) => (
              <Link key={record.id} href={`/history/${record.id}`}>
                <Card className="hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${record.detectionType === "image" ? "bg-primary/10" : "bg-secondary/10"}`}>
                          {record.detectionType === "image" ? <Camera className="h-4 w-4 text-primary" /> : <BarChart2 className="h-4 w-4 text-secondary" />}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{record.detectedDisease}</p>
                          <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(record.createdAt), { addSuffix: true })}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge variant={urgencyColor(record.urgencyLevel)}>
                          {urgencyLabel(record.urgencyLevel, language)}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{Math.round(record.confidence * 100)}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
