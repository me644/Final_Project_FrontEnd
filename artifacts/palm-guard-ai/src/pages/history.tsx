import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/hooks/use-translation";
import { useGetHistory, getGetHistoryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Camera, BarChart2, History as HistoryIcon, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";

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

export default function History() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { language } = useTranslation();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) setLocation("/login");
  }, [isAuthenticated, authLoading, setLocation]);

  const { data: history, isLoading } = useGetHistory({
    query: { enabled: isAuthenticated, queryKey: getGetHistoryQueryKey() },
  });

  // تأمين مصفوفة السجل لضمان الحسابات والـ Rendering السليم
  const hasRecords = Array.isArray(history) && history.length > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <HistoryIcon className="h-7 w-7 text-primary" />
          <h1 className="text-3xl font-bold">{language === "ar" ? "سجل الكشوفات" : "Detection History"}</h1>
        </div>
        <p className="text-muted-foreground mb-8">{language === "ar" ? "جميع تشخيصاتك السابقة" : "All your past diagnoses"}</p>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-20 w-full" />)}
          </div>
        ) : !hasRecords ? (
          <Card>
            <CardContent className="p-12 text-center">
              <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-base font-medium text-foreground mb-1">
                {language === "ar" ? "لا توجد كشوفات بعد" : "No detections yet"}
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                {language === "ar" ? "ابدأ بفحص النخيل وحماية مزرعتك الآن" : "Start scanning your palms and protect your farm now."}
              </p>
              <div className="flex gap-3 justify-center">
                <Button asChild size="sm">
                  <Link href="/detect/image">{language === "ar" ? "كشف بصورة" : "Image Detection"}</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/detect/features">{language === "ar" ? "كشف بخصائص" : "Feature Detection"}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {history.map((record, i) => (
              <motion.div key={record.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link href={`/history/${record.id}`}>
                  <Card data-testid={`card-history-${record.id}`} className="hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${record.detectionType === "image" ? "bg-primary/10" : "bg-secondary/10"}`}>
                            {record.detectionType === "image" ? <Camera className="h-5 w-5 text-primary" /> : <BarChart2 className="h-5 w-5 text-secondary" />}
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{record.detectedDisease}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs text-muted-foreground capitalize">
                                {record.palmVariety ?? (language === "ar" ? "غير محدد" : "Unknown variety")}
                              </span>
                              <span className="text-xs text-muted-foreground">·</span>
                              <span className="text-xs text-muted-foreground">
                                {record.createdAt ? formatDistanceToNow(new Date(record.createdAt), { addSuffix: true }) : ""}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Badge variant={urgencyColor(record.urgencyLevel)} className="text-xs">
                            {urgencyLabel(record.urgencyLevel, language)}
                          </Badge>
                          <span className="text-xs font-medium text-muted-foreground">{Math.round((record.confidence ?? 0) * 100)}%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}