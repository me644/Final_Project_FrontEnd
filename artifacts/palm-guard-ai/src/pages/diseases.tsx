import { useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "@/hooks/use-translation";
import { useGetDiseases, getGetDiseasesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Search, AlertTriangle, Leaf } from "lucide-react";
import { motion } from "framer-motion";

export interface DiseaseItem {
  id: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  severity: "low" | "medium" | "high" | "critical";
  affectedVarieties: string[];
}

export const localDiseases: DiseaseItem[] = [
  {
    id: "1",
    nameEn: "Potassium Deficiency",
    nameAr: "نقص البوتاسيوم",
    descriptionEn: "Translocation of potassium from older to newer fronds, causing necrotic spotting and tip curling.",
    descriptionAr: "انتقال عنصر البوتاسيوم من السعف القديم إلى الحديث، مما يسبب ظهور بقع ميتة وتجعد أطراف الأوراق.",
    severity: "medium",
    affectedVarieties: ["سيوي (Siwi)", "مجدول (Medjool)", "برحي (Barhi)"]
  },
  {
    id: "2",
    nameEn: "Manganese Deficiency",
    nameAr: "نقص المنجنيز",
    descriptionEn: "Commonly known as 'Frizzle Leaf', causing chlorosis and a frizzled appearance on newly emerging fronds.",
    descriptionAr: "يعرف بـ 'تجعيد السعف'، ويسبب اصفراراً شديداً ومظهراً مجعداً أو متآكلاً على السعف الجديد الخارجي من القلب.",
    severity: "medium",
    affectedVarieties: ["برحي (Barhi)", "سيوي (Siwi)"]
  },
  {
    id: "3",
    nameEn: "Magnesium Deficiency",
    nameAr: "نقص الماغنسيوم",
    descriptionEn: "Bright lemon-yellow bands on the outer edges of older fronds while the center remains green.",
    descriptionAr: "ظهور شريط أصفر ليموني ناصع على الحواف الخارجية للسعف القديم، مع بقاء وسط السعفة أخضر اللون.",
    severity: "low",
    affectedVarieties: ["مجدول (Medjool)", "حياني (Hayany)"]
  },
  {
    id: "4",
    nameEn: "Black Scorch",
    nameAr: "مرض التفحم الأسود (المجنونة)",
    descriptionEn: "Fungal infection causing black, scorched appearance on fronds, inflorescence blight, and heart rot.",
    descriptionAr: "إصابة فطرية تسبب مظهرًا أسود متفحماً كالمحروق على السعف، ولفحة للشماريخ الزهرية وعفن القمة النامية.",
    severity: "critical",
    affectedVarieties: ["برحي (Barhi)", "حياني (Hayany)", "سيوي (Siwi)"]
  },
  {
    id: "5",
    nameEn: "Leaf Spots",
    nameAr: "تبقعات الأوراق",
    descriptionEn: "Fungal leaf spots (Graphiola/Alternaria) forming brown or black lesions that lower photosynthetic efficiency.",
    descriptionAr: "بقع فطرية تتكون على الخوص وتسبب قروحاً بنية أو سوداء تقلل من كفاءة التمثيل الضوئي وصحة النخلة.",
    severity: "low",
    affectedVarieties: ["جميع الأصناف (All Varieties)"]
  },
  {
    id: "6",
    nameEn: "Fusarium Wilt",
    nameAr: "الذبول الفيوزاريومي / البيوض الكاذب",
    descriptionEn: "Dangerous vascular fungus causing progressive wilting, drying of pinnae on one side, and eventual frond death.",
    descriptionAr: "فطر وعائي خطير يسبب ذبولاً تدريجياً، حيث يجف الخوص من جانب واحد من الجريدة أولاً ثم تموت السعفة بالكامل.",
    severity: "critical",
    affectedVarieties: ["مجدول (Medjool)", "سيوي (Siwi)"]
  },
  {
    id: "7",
    nameEn: "Rachis Blight",
    nameAr: "لفحة عرق السعف (الراشس)",
    descriptionEn: "Fungal blight causing dark streaks on the frond midrib and premature death of lower leaves.",
    descriptionAr: "لفحة فطرية تصيب العرق الوسطي (الجريدة)، وتسبب خطوطاً داكنة وجفافاً وموتاً مبكراً للسعف السفلي.",
    severity: "high",
    affectedVarieties: ["برحي (Barhi)", "مجدول (Medjool)"]
  },
  {
    id: "8",
    nameEn: "Parlatoria Blanchardi",
    nameAr: "الحشرة القشرية البيضاء",
    descriptionEn: "Small armored scale insects covering fronds and fruits, sucking sap and causing yellowing and crusts.",
    descriptionAr: "حشرات قشرية صغيرة تغطي الخوص والثمار، تمتص العصارة النباتية وتسبب اصفراراً وتكون قشرة بيضاء دقيقة.",
    severity: "high",
    affectedVarieties: ["سيوي (Siwi)", "حياني (Hayany)", "صعيدي (Saidy)"]
  },
  {
    id: "9",
    nameEn: "Healthy sample",
    nameAr: "عينة سليمة تامة الصحّة",
    descriptionEn: "Optimal nutritional status and free from any pathogenic or insect infestations. Shiny green fronds.",
    descriptionAr: "حالة غذائية ممتازة وخالية تماماً من أي إصابات فطرية أو حشرية. السعف أخضر ناضر ومستقر.",
    severity: "low",
    affectedVarieties: []
  },
  {
    id: "10",
    nameEn: "Dubas bug",
    nameAr: "حشرة الدوباس (حشرة النخيل الماصة)",
    descriptionEn: "Sucking insect emitting massive amounts of honeydew, causing sooty mold development and frond suffocation.",
    descriptionAr: "حشرة ماصة تفرز كميات هائلة من الندوة العسلية اللزجة، مما يسبب نمو الفطر الأسود (الهباب) واختناق السعف.",
    severity: "high",
    affectedVarieties: ["برحي (Barhi)", "سيوي (Siwi)", "مجدول (Medjool)"]
  }
];

const severityConfig = {
  low: { en: "Low", ar: "منخفض", cls: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200" },
  medium: { en: "Medium", ar: "متوسط", cls: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200" },
  high: { en: "High", ar: "عالٍ", cls: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200" },
  critical: { en: "Critical", ar: "حرج", cls: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200" },
} as const;

export default function Diseases() {
  const { language } = useTranslation();
  const [query, setQuery] = useState("");
  const { data: diseases, isLoading: apiLoading } = useGetDiseases({ query: { queryKey: getGetDiseasesQueryKey() } });
  const isLoading = false; 

  const filtered = localDiseases.filter((d: DiseaseItem) => {
    const q = query.toLowerCase();
    return (
      d.nameEn.toLowerCase().includes(q) ||
      d.nameAr.includes(q) ||
      d.descriptionEn.toLowerCase().includes(q) ||
      d.descriptionAr.includes(q)
    );
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <BookOpen className="h-7 w-7 text-primary" />
          <h1 className="text-3xl font-bold">{language === "ar" ? "دليل أمراض نخيل التمر" : "Date Palm Disease Guide"}</h1>
        </div>
        <p className="text-muted-foreground mb-8">
          {language === "ar"
            ? "دليل شامل للأمراض الشائعة ونواقص العناصر التي تصيب نخيل التمر وفقاً لنموذج الذكاء الاصطناعي"
            : "A comprehensive guide to common date palm diseases and deficiencies according to the AI Model"}
        </p>

        {/* Search */}
        <div className="relative mb-8 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="input-search"
            className="pl-10"
            placeholder={language === "ar" ? "ابحث عن حالة أو مرض..." : "Search diseases or status..."}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
          </div>
        ) : !filtered?.length ? (
          <div className="text-center py-20">
            <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">{language === "ar" ? "لا توجد نتائج" : "No results found"}</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((d, i) => {
              const sev = severityConfig[d.severity as keyof typeof severityConfig] ?? severityConfig.medium;
              return (
                <motion.div key={d.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Link href={`/diseases/${d.id}`}>
                    <Card data-testid={`card-disease-${d.id}`} className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border-border/60">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-base leading-tight">
                            {language === "ar" ? d.nameAr : d.nameEn}
                          </CardTitle>
                          <span className={`px-2 py-0.5 rounded-full border text-xs font-medium shrink-0 ${sev.cls}`}>
                            {language === "ar" ? sev.ar : sev.en}
                          </span>
                        </div>
                        {language === "en" && <p className="text-xs text-muted-foreground">{d.nameAr}</p>}
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
                          {language === "ar" ? d.descriptionAr : d.descriptionEn}
                        </p>
                        {d.affectedVarieties.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {d.affectedVarieties.map((v) => (
                              <Badge key={v} variant="secondary" className="text-xs">
                                <Leaf className="h-2.5 w-2.5 mr-1" />{v}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}