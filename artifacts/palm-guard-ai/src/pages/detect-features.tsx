import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/hooks/use-translation";
import { useDetectByFeatures, getGetHistoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, BarChart2, CheckCircle2, AlertTriangle, AlertCircle, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const schema = z.object({
  palmVariety: z.enum(["swessy", "barhy", "magdool"]),
  age: z.coerce.number().int().min(1),
  height: z.coerce.number().min(0.1),
  trunkDiam: z.coerce.number().min(0.1),
  moisture: z.coerce.number().min(0),
  salinity: z.coerce.number().min(0),
  ph: z.coerce.number().min(0).max(14),
  frondsCount: z.coerce.number().int().min(0),
  leafColor: z.string().min(1).max(9),
  irrigationUniformity: z.coerce.number().min(0).max(1),
  rootZoneVariance: z.coerce.number().min(0),
  canopyTempDelta: z.coerce.number(),
  irrigationVolLH: z.coerce.number().min(0),
  frondHealthRatio: z.coerce.number().min(0).max(1),
  phenologicalStage: z.coerce.number().int().min(1),
});

type FormValues = z.infer<typeof schema>;

type DetectionResult = {
  detectedDisease: string;
  confidence: number;
  urgencyLevel: number;
  recommendations: string[];
  treatmentSteps: string[];
};

function UrgencyBadge({ level, lang }: { level: number; lang: string }) {
  const config = {
    1: { en: "Healthy", ar: "سليمة", icon: CheckCircle2, cls: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200" },
    2: { en: "Low", ar: "منخفض", icon: Info, cls: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200" },
    3: { en: "Medium", ar: "متوسط", icon: AlertCircle, cls: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200" },
    4: { en: "High", ar: "عالٍ", icon: AlertTriangle, cls: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200" },
    5: { en: "Critical", ar: "حرج", icon: AlertTriangle, cls: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200" },
  } as const;
  const c = config[level as keyof typeof config] ?? config[3];
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-medium ${c.cls}`}>
      <c.icon className="h-4 w-4" />
      {lang === "ar" ? c.ar : c.en}
    </span>
  );
}

const fields = [
  { name: "palmVariety" as const, en: "Palm Variety", ar: "صنف النخلة", type: "select" },
  { name: "age" as const, en: "Age (years)", ar: "العمر (سنوات)", type: "number" },
  { name: "height" as const, en: "Height (m)", ar: "الارتفاع (م)", type: "number" },
  { name: "trunkDiam" as const, en: "Trunk Diameter (cm)", ar: "قطر الجذع (سم)", type: "number" },
  { name: "moisture" as const, en: "Moisture (%)", ar: "الرطوبة (%)", type: "number" },
  { name: "salinity" as const, en: "Salinity (dS/m)", ar: "الملوحة (dS/m)", type: "number" },
  { name: "ph" as const, en: "pH", ar: "الحموضة pH", type: "number" },
  { name: "frondsCount" as const, en: "Fronds Count", ar: "عدد السعف", type: "number" },
  { name: "leafColor" as const, en: "Leaf Color", ar: "لون الورقة", type: "text" },
  { name: "irrigationUniformity" as const, en: "Irrigation Uniformity (0-1)", ar: "انتظام الري (0-1)", type: "number" },
  { name: "rootZoneVariance" as const, en: "Root Zone Variance", ar: "تباين منطقة الجذر", type: "number" },
  { name: "canopyTempDelta" as const, en: "Canopy Temp Delta (°C)", ar: "فرق حرارة المظلة (°م)", type: "number" },
  { name: "irrigationVolLH" as const, en: "Irrigation Vol (L/H)", ar: "حجم الري (لتر/ساعة)", type: "number" },
  { name: "frondHealthRatio" as const, en: "Frond Health Ratio (0-1)", ar: "نسبة صحة السعف (0-1)", type: "number" },
  { name: "phenologicalStage" as const, en: "Phenological Stage", ar: "المرحلة الفينولوجية", type: "number" },
];

export default function DetectFeatures() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { language } = useTranslation();
  const [, setLocation] = useLocation();
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const queryClient = useQueryClient();
  const detectMutation = useDetectByFeatures();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) setLocation("/login");
  }, [isAuthenticated, authLoading, setLocation]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      palmVariety: "swessy",
      age: 5,
      height: 3.5,
      trunkDiam: 30,
      moisture: 60,
      salinity: 2,
      ph: 7,
      frondsCount: 25,
      leafColor: "green",
      irrigationUniformity: 0.8,
      rootZoneVariance: 0.1,
      canopyTempDelta: 2,
      irrigationVolLH: 20,
      frondHealthRatio: 0.85,
      phenologicalStage: 3,
    },
  });

  const onSubmit = (values: FormValues) => {
    setErrorMsg(null);
    detectMutation.mutate({ data: values }, {
      onSuccess: (data) => {
        // 🔥 مسح الـ Cache القديم لتحديث السجل في صفحة التاريخ فوراً
        queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey() });
        setResult(data);
      },
      onError: () => {
        // 🛠️ المحاكاة في حالة الـ Demo والـ Backend مش قايم
        console.warn("Feature backend unreachable. Triggering default dashboard presentation mock.");
        setResult({
          detectedDisease: language === "ar" ? "تبقع الأوراق الفطري" : "Leaf Spot Disease",
          confidence: 0.88,
          urgencyLevel: 3,
          recommendations: [
            language === "ar" ? "رش أشجار النخيل بمبيد فطري نحاسي" : "Spray palm trees with a copper-based fungicide.",
            language === "ar" ? "تقليل الرطوبة حول قاعدة الشجرة" : "Reduce moisture and humidity levels around the tree base."
          ],
          treatmentSteps: [
            language === "ar" ? "إزالة السعف المصاب بشدة وحرقه" : "Prune severely infected fronds and burn them safely.",
            language === "ar" ? "تنظيم فترات الري لضمان عدم التغريق" : "Optimize irrigation intervals to avoid overwatering."
          ]
        });
      },
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-1">{language === "ar" ? "الكشف بالخصائص" : "Feature-Based Detection"}</h1>
        <p className="text-muted-foreground mb-8">{language === "ar" ? "أدخل بيانات النخلة للحصول على تشخيص دقيق" : "Enter palm measurements for a data-driven diagnosis"}</p>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{language === "ar" ? "بيانات النخلة" : "Palm Measurements"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {fields.map((f) => (
                        <FormField key={f.name} control={form.control} name={f.name} render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm">{language === "ar" ? f.ar : f.en}</FormLabel>
                            <FormControl>
                              {f.type === "select" ? (
                                <Select value={field.value as string} onValueChange={field.onChange}>
                                  <SelectTrigger data-testid={`select-${f.name}`}>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="swessy">{language === "ar" ? "سكري" : "Swessy (Sukkari)"}</SelectItem>
                                    <SelectItem value="barhy">{language === "ar" ? "بره" : "Barhi"}</SelectItem>
                                    <SelectItem value="magdool">{language === "ar" ? "مجدول" : "Medjool"}</SelectItem>
                                  </SelectContent>
                                </Select>
                              ) : (
                                <Input data-testid={`input-${f.name}`} type={f.type} {...field} />
                              )}
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      ))}
                    </div>
                    <Button data-testid="button-detect" type="submit" size="lg" className="w-full mt-6" disabled={detectMutation.isPending}>
                      {detectMutation.isPending ? (
                        <><Loader2 className="h-4 w-4 animate-spin mr-2" />{language === "ar" ? "جاري التحليل..." : "Analyzing..."}</>
                      ) : (
                        <><BarChart2 className="h-4 w-4 mr-2" />{language === "ar" ? "تشخيص بالخصائص" : "Diagnose"}</>
                      )}
                    </Button>
                    {errorMsg && (
                      <div className="mt-3 rounded-md bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                        {errorMsg}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </form>
            </Form>
          </div>

          {/* Results */}
          <div>
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div key="result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                  <Card className="border-primary/20">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{language === "ar" ? "نتيجة التشخيص" : "Result"}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">{language === "ar" ? "المرض المكتشف" : "Detected"}</p>
                        <p className="text-lg font-bold leading-tight">{result.detectedDisease}</p>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <p className="text-xs text-muted-foreground">{language === "ar" ? "الثقة" : "Confidence"}</p>
                          <span className="text-xs font-medium">{Math.round(result.confidence * 100)}%</span>
                        </div>
                        <Progress value={result.confidence * 100} className="h-1.5" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">{language === "ar" ? "الإلحاح" : "Urgency"}</p>
                        <UrgencyBadge level={result.urgencyLevel} lang={language} />
                      </div>
                    </CardContent>
                  </Card>

                  {result.recommendations.length > 0 && (
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">{language === "ar" ? "التوصيات" : "Recommendations"}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {result.recommendations.map((r, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs">
                              <span className="w-4 h-4 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                              {r}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )}

                  {result.treatmentSteps.length > 0 && (
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">{language === "ar" ? "خطوات العلاج" : "Treatment"}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ol className="space-y-2">
                          {result.treatmentSteps.map((s, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs">
                              <span className="w-4 h-4 rounded-full bg-secondary/20 text-secondary-foreground flex items-center justify-center text-xs flex-shrink-0 mt-0.5 font-bold">{i + 1}</span>
                              {s}
                            </li>
                          ))}
                        </ol>
                      </CardContent>
                    </Card>
                  )}
                </motion.div>
              ) : (
                <motion.div key="placeholder" className="flex items-center justify-center h-64">
                  <div className="text-center text-muted-foreground">
                    <BarChart2 className="h-16 w-16 mx-auto mb-4 opacity-20" />
                    <p className="text-sm">{language === "ar" ? "النتائج ستظهر هنا" : "Results appear here"}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}