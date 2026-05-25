import { useState, useRef, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/hooks/use-translation";
import { uploadImage } from "@/lib/authAndBusinessService";
import { getGetHistoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button as ShadButton } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, Upload, Camera, CheckCircle2, AlertTriangle, AlertCircle, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type DetectionResult = {
  detectedDisease: string;
  confidence: number;
  urgencyLevel: number;
  recommendations: string[];
  treatmentSteps: string[];
  imageUrl?: string | null;
  recordId?: number | null;
};

// 1. نقل قاعدة البيانات خارج المكون تماماً (Global Scope) للحفاظ على الأداء وحماية الذاكرة
const diseaseKnowledgeBase: Record<string, { 
  urgency: number; 
  ar: { recs: string[]; steps: string[] }; 
  en: { recs: string[]; steps: string[] } 
}> = {
  "5. Leaf Spots": {
    urgency: 3,
    ar: {
      recs: ["إصابة بمرض بقع الأوراق الفطرية (Leaf Spots).", "تجنب الرش العلوي للمياه تماماً لتقليل الرطوبة ومنع انتشار الأبواغ الفطرية."],
      steps: ["قص السعف المصاب بحذر شديد والتخلص منه حرقاً بعيداً عن المزرعة.", "رش المجموع الخضري بمبيد فطري نحاسي معتمد بالتنسيق مع مهندس زراعي."]
    },
    en: {
      recs: ["Fungal Leaf Spots infection detected.", "Avoid overhead irrigation to restrict fungal spore spread through moisture."],
      steps: ["Prune heavily infected fronds carefully and incinerate them away from the farm.", "Spray with an approved copper-based fungicide under professional guidance."]
    }
  },
  "6. Fusarium Wilt": {
    urgency: 5,
    ar: {
      recs: ["تحذير: ذبول الفيوزاريوم (Fusarium Wilt) مرض وعائي خطير يهدد حياة النخلة.", "عزل المنطقة المصابة وفحص النخيل المحيط فوراً لمنع تفشي العدوى."],
      steps: ["التخلص الآمن والسريع من الأجزاء الميتة وتطهير المنشار بعد كل نخلة.", "حقن منطقة الجذور بمبيد فطري جهازي قوي مخصص لأمراض التربة."]
    },
    en: {
      recs: ["Warning: Serious vascular Fusarium Wilt detected, threatening palm survival.", "Isolate the immediate zone and screen adjacent palms to prevent widespread outbreak."],
      steps: ["Safely remove and destroy dead plant tissues; sterilize tools between trees.", "Apply or inject a potent systemic fungicide targeted at soil-borne pathogens."]
    }
  },
  "4. Black Scorch": {
    urgency: 4,
    ar: {
      recs: ["إصابة بمرض اللافحة السوداء / مجنون النخل (Black Scorch).", "المرض ينشط عند الجروح; تجنب التقليم خلال الفترات الرطبة أو الممطرة."],
      steps: ["كشط الأنسجة المصابة والمتفحمة على الجذع أو الراكوب حتى الوصول للأنسجة السليمة.", "دهان الجروح المصابة بعجينة بوردو أو رشها بمبيد فطري يحتوي على النحاس."]
    },
    en: {
      recs: ["Black Scorch (Medjnoon disease) fungal infection detected.", "The pathogen capitalizes on wounds; avoid pruning during humid or rainy weather."],
      steps: ["Scrape away charred and infected tissues on the trunk/fronds down to healthy layers.", "Coat the treated wounds with Bordeaux paste or spray a copper-based compound."]
    }
  },
  "7. Rachis Blight": {
    urgency: 3,
    ar: {
      recs: ["إصابة بلفحة عرق السعف (Rachis Blight).", "تحسين التهوية وتخفيف التزاحم بين السعف لتقليل الرطوبة الحاضنة للفطر."],
      steps: ["إزالة السعف السفلي المصاب وتهذيب النخلة جيداً.", "معاملة النخلة بمبيد فطري وقائي جهازي لوقف زحف الفطر نحو قلب النخلة."]
    },
    en: {
      recs: ["Rachis Blight infection identified on the frond midribs.", "Improve aeration and manage canopy density to lower local humidity levels."],
      steps: ["Remove lower infected fronds and clean up the palm base thoroughly.", "Treat the canopy with a replacement protective systemic fungicide to arrest fungal progression."]
    }
  },
  "2. Manganese Deficiency": {
    urgency: 2,
    ar: {
      recs: ["نقص في عنصر المنجنيز (Manganese Deficiency).", "يظهر على شكل اصفرار وضيق في الأوراق الحديثة (القلب)."],
      steps: ["إضافة كبريتات المنجنيز للتربة ضمن برنامج التسميد.", "رش الأوراق بـ منجنيز مخلبي لامتصاص أسرع وعلاج الأعراض الفورية."]
    },
    en: {
      recs: ["Manganese Deficiency identified.", "Commonly presents as chlorosis and frizzling on newly emerging fronds."],
      steps: ["Incorporate manganese sulfate into the soil fertilizer program.", "Apply a foliar spray of chelated manganese for rapid micronutrient uptake."]
    }
  },
  "1. Potassium Deficiency": {
    urgency: 2,
    ar: {
      recs: ["نقص في عنصر البوتاسيوم (Potassium Deficiency).", "يسبب جفاف واحتراق حواف السعف القديم أولاً."],
      steps: ["تعديل نسب التسميد وإضافة سلفات البوتاسيوم للتربة.", "تجنب الإفراط في التسميد النيتروجيني لأنه يعوق امتصاص البوتاسيوم."]
    },
    en: {
      recs: ["Potassium Deficiency detected.", "Typically causes necrosis and speckling starting at the tips of older fronds."],
      steps: ["Adjust the nutrition balance and apply potassium sulfate to the root zone.", "Avoid excessive nitrogen fertilization, which suppresses potassium absorption."]
    }
  },
  "3. Magnesium Deficiency": {
    urgency: 2,
    ar: {
      recs: ["نقص في عنصر الماغنسيوم (Magnesium Deficiency).", "يظهر على شكل اصفرار كامل للسعف الخارجي القديم مع بقاء العرق الوسطي أخضر."],
      steps: ["إضافة كبريتات الماغنسيوم (الملح الإنجليزي) للتربة حول النخلة.", "الري الجيد بعد التسميد لمساعدة الجذور على امتصاص العنصر بسلاسة."]
    },
    en: {
      recs: ["Magnesium Deficiency detected.", "Characterized by bright yellowing of older outer fronds while the midrib remains green."],
      steps: ["Apply magnesium sulfate (Epsom salts) to the soil matrix around the base.", "Ensure adequate irrigation post-application to facilitate nutrient availability."]
    }
  },
  "10. Dubas": {
    urgency: 4,
    ar: {
      recs: ["رصد نشاط لحشرة حشرة الدوباس (Dubas bug).", "تفرز الندوة العسلية التي تتسبب في نمو العفن الأسود على السعف وتدهور الثمار."],
      steps: ["غسيل النخلة المصابة بضغط مياه قوي لإزالة الندوة العسلية والعفن.", "المكافحة الحشرية بالرش بمبيد نيونيكوتينويد أو مبيدات متخصصة في مواسم الفقس."]
    },
    en: {
      recs: ["Dubas bug infestation/activity detected.", "Excretes honeydew leading to sooty mold formation, degrading fronds and yields."],
      steps: ["Wash the infested canopy with high-pressure water to clear honeydew residue.", "Apply an appropriate neonicotinoid or targeted insecticide during peak hatching seasons."]
    }
  },
  "8. Parlatoria Blanchardi": {
    urgency: 4,
    ar: {
      recs: ["إصابة بالحشرة القشرية البيضاء (White Date Palm Scale).", "تتجمع الحشرات على السعف وتمتص العصارة مما يؤدي لضعف النخلة الشديد."],
      steps: ["تقليم السعف شديد الإصابة وحرقه فوراً.", "الرش بالزيوت المعدنية الصيفية مخلوطة بمبيد حشري فسفوري لقمع القشور."]
    },
    en: {
      recs: ["White Date Palm Scale (Parlatoria blanchardi) infestation found.", "Insects cluster on fronds to suck sap, causing severe chlorosis and vigor loss."],
      steps: ["Prune and safely destroy heavily encrusted fronds.", "Spray with summer mineral oils combined with an authorized organophosphate insecticide."]
    }
  },
  "9. Healthy sample": {
    urgency: 1,
    ar: {
      recs: ["النخلة سليمة والحمد لله (Healthy Sample).", "استمر في جدول الري المتوازن وبرنامج التسميد العضوي الدوري."],
      steps: ["لا توجد خطوات علاجية مطلوبة. حافظ على الفحص الدوري الموسمي المعتاد."]
    },
    en: {
      recs: ["The sample is completely healthy.", "Maintain your optimized irrigation scheduling and routine organic fertilization."],
      steps: ["No treatment measures required. Continue standard seasonal monitoring."]
    }
  }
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

export default function DetectImage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { language } = useTranslation();
  const [, setLocation] = useLocation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPending, setIsPending] = useState(false); 
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) setLocation("/login");
  }, [isAuthenticated, authLoading, setLocation]);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  // 2. دالة الفحص مرتبة ومحمية بـ Try/Catch بشكل صحيح داخل جسم المكون
  const handleDetect = async () => {
    if (!selectedFile) return;
    
    setIsPending(true);
    try {
      const backendData = await uploadImage(selectedFile);
      console.log("الداتا اللي راجعة من الباك إند فعلياً:", backendData);

      // تأمين الكود من الـ Crash في حال رجوع داتا فارغة
      let highestDisease = (backendData && backendData.disease) || "9. Healthy sample";
      let highestConfidenceDecimal = 0.5;

      if (backendData && backendData.all_scores && backendData.all_scores.length > 0) {
        const topScore = backendData.all_scores.reduce((max: any, item: any) => 
          item.confidence > max.confidence ? item : max, 
          backendData.all_scores[0]
        );
        
        highestDisease = topScore.class;
        highestConfidenceDecimal = topScore.confidence / 100; 
      } else if (backendData && backendData.confidence_pct) {
        highestConfidenceDecimal = parseFloat(backendData.confidence_pct) / 100;
      }

      const diseaseDetails = diseaseKnowledgeBase[highestDisease] || {
        urgency: backendData?.is_healthy ? 1 : 3,
        ar: { recs: [`تم رصد إصابة بـ ${highestDisease}`], steps: ["يرجى مراجعة الإدارة الزراعية المختصة."] },
        en: { recs: [`Detected infection: ${highestDisease}`], steps: ["Please consult your local agricultural extension service."] }
      };

      const formattedResult = {
        detectedDisease: highestDisease, 
        confidence: highestConfidenceDecimal, 
        urgencyLevel: backendData?.is_healthy ? 1 : diseaseDetails.urgency,
        recommendations: language === "ar" ? diseaseDetails.ar.recs : diseaseDetails.en.recs,
        treatmentSteps: language === "ar" ? diseaseDetails.ar.steps : diseaseDetails.en.steps
      };

      try {
        queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey() });
      } catch (cacheErr) {
        console.warn("Cache invalidation issue ignored:", cacheErr);
      }

      setResult(formattedResult);

    } catch (error) {
      console.warn("Backend offline, providing local demo analysis.", error);
      
      setResult({
        detectedDisease: language === "ar" ? "معاينة: سوسة النخيل الحمراء" : "Demo: Red Palm Weevil",
        confidence: 0.92,
        urgencyLevel: 5,
        recommendations: language === "ar" 
          ? ["تنبيه: السيرفر المحلي مقفول حالياً. يتم عرض بيانات ديمو لعرض واجهة المستخدم.", "في الوضع الطبيعي، يتم سحب بيانات العلاج ديناميكياً من قاعدة البيانات المعرفية."]
          : ["Notice: Local backend server is offline. Displaying template UI demo.", "Under live conditions, proper steps are parsed from the system's knowledge base."],
        treatmentSteps: language === "ar"
          ? ["تأكد من تشغيل مشروع الـ .NET Core Web API.", "تحقق من مطابقة مسمى الحقل ليكون formFile."]
          : ["Ensure your .NET Core Web API project is running.", "Verify that the multipart identifier matches 'formFile'."]
      });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-1">{language === "ar" ? "الكشف بالصورة" : "Image Detection"}</h1>
        <p className="text-muted-foreground mb-8">{language === "ar" ? "ارفع صورة سعفة النخيل للتشخيص" : "Upload a palm frond or tree photo for AI diagnosis"}</p>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Upload Panel */}
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <div
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/60 hover:bg-muted/30"}`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="max-h-48 mx-auto rounded-lg object-contain mb-3" />
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-muted-foreground">
                      <Upload className="h-12 w-12" />
                      <div>
                        <p className="font-medium">{language === "ar" ? "اسحب الصورة هنا" : "Drop image here"}</p>
                        <p className="text-sm">{language === "ar" ? "أو انقر للاختيار" : "or click to browse"}</p>
                      </div>
                    </div>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" data-testid="input-image" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
                </div>

                {selectedFile && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">{selectedFile.name}</p>
                )}
              </CardContent>
            </Card>

            <ShadButton
              data-testid="button-detect"
              size="lg"
              className="w-full"
              disabled={!selectedFile || isPending}
              onClick={handleDetect}
            >
              {isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin mr-2" />{language === "ar" ? "جاري التحليل..." : "Analyzing..."}</>
              ) : (
                <><Camera className="h-4 w-4 mr-2" />{language === "ar" ? "تشخيص الصورة" : "Diagnose Image"}</>
              )}
            </ShadButton>
          </div>

          {/* Results Panel */}
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div key="result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <Card className="border-primary/20">
                  <CardContent className="space-y-4 pt-6">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{language === "ar" ? "المرض المكتشف" : "Detected Disease"}</p>
                      <p className="text-xl font-bold">{result.detectedDisease}</p>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm text-muted-foreground">{language === "ar" ? "الثقة" : "Confidence"}</p>
                        <span className="text-sm font-medium">{Math.round(result.confidence * 100)}%</span>
                      </div>
                      <Progress value={result.confidence * 100} className="h-2" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{language === "ar" ? "مستوى الإلحاح" : "Urgency Level"}</p>
                      <UrgencyBadge level={result.urgencyLevel} lang={language} />
                    </div>
                  /</CardContent>
                </Card>

                {result.recommendations.length > 0 && (
                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="font-bold mb-3 text-base">{language === "ar" ? "التوصيات" : "Recommendations"}</h3>
                      <ul className="space-y-2">
                        {result.recommendations.map((r, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                            {r}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {result.treatmentSteps.length > 0 && (
                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="font-bold mb-3 text-base">{language === "ar" ? "خطوات العلاج" : "Treatment Steps"}</h3>
                      <ol className="space-y-2">
                        {result.treatmentSteps.map((s, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <span className="w-5 h-5 rounded-full bg-secondary/20 text-secondary-foreground flex items-center justify-center text-xs flex-shrink-0 mt-0.5 font-bold">{i + 1}</span>
                            {s}
                          </li>
                        ))}
                      </ol>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            ) : (
              <motion.div key="placeholder" className="flex items-center justify-center h-full min-h-48">
                <div className="text-center text-muted-foreground">
                  <Camera className="h-16 w-16 mx-auto mb-4 opacity-30" />
                  <p>{language === "ar" ? "نتائج التشخيص ستظهر هنا" : "Detection results will appear here"}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}




//old
// import { useState, useRef, useCallback, useEffect } from "react";
// import { useLocation } from "wouter";
// import { useAuth } from "@/hooks/use-auth";
// import { useTranslation } from "@/hooks/use-translation";
// //import { useDetectByImage, getGetHistoryQueryKey } from "@workspace/api-client-react";
// import { useQueryClient } from "@tanstack/react-query";
// import { Button as ShadButton } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { Progress } from "@/components/ui/progress";
// import { Loader2, Upload, Camera, CheckCircle2, AlertTriangle, AlertCircle, Info } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";
// import { uploadImage } from "@/lib/authAndBusinessService";
// import { getGetHistoryQueryKey } from "@workspace/api-client-react"; 

// type DetectionResult = {
//   detectedDisease: string;
//   confidence: number;
//   urgencyLevel: number;
//   recommendations: string[];
//   treatmentSteps: string[];
//   imageUrl?: string | null;
//   recordId?: number | null;
// };

// function UrgencyBadge({ level, lang }: { level: number; lang: string }) {
//   const config = {
//     1: { en: "Healthy", ar: "سليمة", icon: CheckCircle2, cls: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200" },
//     2: { en: "Low", ar: "منخفض", icon: Info, cls: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200" },
//     3: { en: "Medium", ar: "متوسط", icon: AlertCircle, cls: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200" },
//     4: { en: "High", ar: "عالٍ", icon: AlertTriangle, cls: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200" },
//     5: { en: "Critical", ar: "حرج", icon: AlertTriangle, cls: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200" },
//   } as const;
//   const c = config[level as keyof typeof config] ?? config[3];
//   return (
//     <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-medium ${c.cls}`}>
//       <c.icon className="h-4 w-4" />
//       {lang === "ar" ? c.ar : c.en}
//     </span>
//   );
// }

// export default function DetectImage() {
//   const { isAuthenticated, isLoading: authLoading } = useAuth();
//   const { language } = useTranslation();
//   const [, setLocation] = useLocation();
//   const [selectedFile, setSelectedFile] = useState<File | null>(null);
//   const [previewUrl, setPreviewUrl] = useState<string | null>(null);
//   const [variety, setVariety] = useState<string>("");
//   const [result, setResult] = useState<DetectionResult | null>(null);
//   const [isDragging, setIsDragging] = useState(false);
//   const fileInputRef = useRef<HTMLInputElement>(null);
  
//   const queryClient = useQueryClient();
//   const detectMutation = useDetectByImage();

//   useEffect(() => {
//     if (!authLoading && !isAuthenticated) setLocation("/login");
//   }, [isAuthenticated, authLoading, setLocation]);

//   const handleFile = useCallback((file: File) => {
//     if (!file.type.startsWith("image/")) return;
//     setSelectedFile(file);
//     setPreviewUrl(URL.createObjectURL(file));
//     setResult(null);
//   }, []);

//   const handleDrop = useCallback((e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragging(false);
//     const file = e.dataTransfer.files[0];
//     if (file) handleFile(file);
//   }, [handleFile]);

//   const handleDetect = () => {
//     if (!selectedFile) return;
    
//     detectMutation.mutate({
//       data: {
//         image: selectedFile,
//         ...(variety ? { palmVariety: variety as "swessy" | "barhy" | "magdool" } : {}),
//       },
//     }, {
//       onSuccess: (data) => {
//         queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey() });
//         setResult(data);
//       },
//       onError: () => {
//         console.warn("Backend offline, providing local demo analysis.");
//         setResult({
//           detectedDisease: language === "ar" ? "سوسة النخيل الحمراء" : "Red Palm Weevil",
//           confidence: 0.92,
//           urgencyLevel: 5,
//           recommendations: [
//             language === "ar" ? "حقن الجذع بالمبيدات الموصى بها فوراً" : "Inject the trunk with recommended insecticides immediately.",
//             language === "ar" ? "عزل المنطقة المصابة لمنع انتشار العدوى" : "Isolate the infested zone to prevent further spreading."
//           ],
//           treatmentSteps: [
//             language === "ar" ? "تنظيف الفتحات التي صنعتها اليرقات" : "Clean out the cavities made by the larvae.",
//             language === "ar" ? "استخدام مركب الفوسفيد بالتنسيق مع مهندس زراعي" : "Apply phosphide compound carefully under expert supervision."
//           ]
//         });
//       }
//     });
//   };

//   const varieties = [
//     { value: "swessy", en: "Swessy (Sukkari)", ar: "سكري" },
//     { value: "barhy", en: "Barhi", ar: "برحي" },
//     { value: "magdool", en: "Medjool", ar: "مجدول" },
//   ];

//   return (
//     <div className="max-w-4xl mx-auto px-4 py-10">
//       <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
//         <h1 className="text-3xl font-bold mb-1">{language === "ar" ? "الكشف بالصورة" : "Image Detection"}</h1>
//         <p className="text-muted-foreground mb-8">{language === "ar" ? "ارفع صورة سعفة النخيل للتشخيص" : "Upload a palm frond or tree photo for AI diagnosis"}</p>

//         <div className="grid md:grid-cols-2 gap-6">
//           {/* Upload Panel */}
//           <div className="space-y-4">
//             <Card>
//               <CardContent className="p-4">
//                 <div
//                   className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/60 hover:bg-muted/30"}`}
//                   onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
//                   onDragLeave={() => setIsDragging(false)}
//                   onDrop={handleDrop}
//                   onClick={() => fileInputRef.current?.click()}
//                 >
//                   {previewUrl ? (
//                     <img src={previewUrl} alt="Preview" className="max-h-48 mx-auto rounded-lg object-contain mb-3" />
//                   ) : (
//                     <div className="flex flex-col items-center gap-3 text-muted-foreground">
//                       <Upload className="h-12 w-12" />
//                       <div>
//                         <p className="font-medium">{language === "ar" ? "اسحب الصورة هنا" : "Drop image here"}</p>
//                         <p className="text-sm">{language === "ar" ? "أو انقر للاختيار" : "or click to browse"}</p>
//                       </div>
//                     </div>
//                   )}
//                   <input ref={fileInputRef} type="file" accept="image/*" className="hidden" data-testid="input-image" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
//                 </div>

//                 {selectedFile && (
//                   <p className="text-xs text-muted-foreground mt-2 text-center">{selectedFile.name}</p>
//                 )}
//               </CardContent>
//             </Card>

//             <Card>
//               <CardContent className="p-4">
//                 <label className="text-sm font-medium mb-2 block">
//                   {language === "ar" ? "صنف النخلة (اختياري)" : "Palm Variety (optional)"}
//                 </label>
//                 <Select value={variety} onValueChange={setVariety}>
//                   <SelectTrigger data-testid="select-variety">
//                     <SelectValue placeholder={language === "ar" ? "اختر الصنف" : "Select variety"} />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {varieties.map((v) => (
//                       <SelectItem key={v.value} value={v.value}>
//                         {language === "ar" ? v.ar : v.en}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </CardContent>
//             </Card>

//             <ShadButton
//               data-testid="button-detect"
//               size="lg"
//               className="w-full"
//               disabled={!selectedFile || detectMutation.isPending}
//               onClick={handleDetect}
//             >
//               {detectMutation.isPending ? (
//                 <><Loader2 className="h-4 w-4 animate-spin mr-2" />{language === "ar" ? "جاري التحليل..." : "Analyzing..."}</>
//               ) : (
//                 <><Camera className="h-4 w-4 mr-2" />{language === "ar" ? "تشخيص الصورة" : "Diagnose Image"}</>
//               )}
//             </ShadButton>
//           </div>

//           {/* Results Panel */}
//           <AnimatePresence mode="wait">
//             {result ? (
//               <motion.div key="result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
//                 <Card className="border-primary/20">
//                   <CardHeader className="pb-3">
//                     <CardTitle className="text-base">{language === "ar" ? "نتيجة التشخيص" : "Diagnosis Result"}</CardTitle>
//                   </CardHeader>
//                   <CardContent className="space-y-4">
//                     <div>
//                       <p className="text-sm text-muted-foreground mb-1">{language === "ar" ? "المرض المكتشف" : "Detected Disease"}</p>
//                       <p className="text-xl font-bold">{result.detectedDisease}</p>
//                     </div>
//                     <div>
//                       <div className="flex items-center justify-between mb-1">
//                         <p className="text-sm text-muted-foreground">{language === "ar" ? "الثقة" : "Confidence"}</p>
//                         <span className="text-sm font-medium">{Math.round(result.confidence * 100)}%</span>
//                       </div>
//                       <Progress value={result.confidence * 100} className="h-2" />
//                     </div>
//                     <div>
//                       <p className="text-sm text-muted-foreground mb-1">{language === "ar" ? "مستوى الإلحاح" : "Urgency Level"}</p>
//                       <UrgencyBadge level={result.urgencyLevel} lang={language} />
//                     </div>
//                   </CardContent>
//                 </Card>

//                 {result.recommendations.length > 0 && (
//                   <Card>
//                     <CardHeader className="pb-3">
//                       <CardTitle className="text-base">{language === "ar" ? "التوصيات" : "Recommendations"}</CardTitle>
//                     </CardHeader>
//                     <CardContent>
//                       <ul className="space-y-2">
//                         {result.recommendations.map((r, i) => (
//                           <li key={i} className="flex items-start gap-2 text-sm">
//                             <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
//                             {r}
//                           </li>
//                         ))}
//                       </ul>
//                     </CardContent>
//                   </Card>
//                 )}

//                 {result.treatmentSteps.length > 0 && (
//                   <Card>
//                     <CardHeader className="pb-3">
//                       <CardTitle className="text-base">{language === "ar" ? "خطوات العلاج" : "Treatment Steps"}</CardTitle>
//                     </CardHeader>
//                     <CardContent>
//                       <ol className="space-y-2">
//                         {result.treatmentSteps.map((s, i) => (
//                           <li key={i} className="flex items-start gap-2 text-sm">
//                             <span className="w-5 h-5 rounded-full bg-secondary/20 text-secondary-foreground flex items-center justify-center text-xs flex-shrink-0 mt-0.5 font-bold">{i + 1}</span>
//                             {s}
//                           </li>
//                         ))}
//                       </ol>
//                     </CardContent>
//                   </Card>
//                 )}
//               </motion.div>
//             ) : (
//               <motion.div key="placeholder" className="flex items-center justify-center h-full min-h-48">
//                 <div className="text-center text-muted-foreground">
//                   <Camera className="h-16 w-16 mx-auto mb-4 opacity-30" />
//                   <p>{language === "ar" ? "نتائج التشخيص ستظهر هنا" : "Detection results will appear here"}</p>
//                 </div>
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </div>
//       </motion.div>
//     </div>
//   );
// }