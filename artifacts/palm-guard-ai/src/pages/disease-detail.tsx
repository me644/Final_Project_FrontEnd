import { Link, useParams } from "wouter";
import { useTranslation } from "@/hooks/use-translation";
import { useGetDisease, getGetDiseaseQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Leaf, AlertTriangle, Stethoscope, ShieldCheck, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface DetailedDiseaseItem {
  id: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  severity: "low" | "medium" | "high" | "critical";
  affectedVarieties: string[];
  symptomsEn: string[];
  symptomsAr: string[];
  treatmentEn: string[];
  treatmentAr: string[];
  preventionEn: string[];
  preventionAr: string[];
}

const localDiseasesDetails: DetailedDiseaseItem[] = [
  {
    id: "1",
    nameEn: "Potassium Deficiency",
    nameAr: "نقص البوتاسيوم",
    descriptionEn: "A common nutritional disorder in sandy soils that directly affects bunch weight and fruit quality.",
    descriptionAr: "اضطراب غذائي شائع جداً في الأراضي الرملية يؤثر مباشرة على حجم العراجين وجودة ولون التمور.",
    severity: "medium",
    affectedVarieties: ["سيوي (Siwi)", "مجدول (Medjool)", "برحي (Barhi)"],
    symptomsEn: ["Necrotic spotting on older fronds", "Yellowing of mid-leaflet area", "Subsequent curling and drying of leaf tips"],
    symptomsAr: ["ظهور بقع ميتة داكنة على السعف القديم وبداية جفافه", "شحوب واصفرار في الخوص بوسط السعفة", "انحناء وتجعد أطراف الخوص لأسفل مع مظهر محروق"],
    treatmentEn: ["Apply soil fertilizers rich in Potassium Sulfate", "Foliar spray with liquid potassium compounds during fruit set"],
    treatmentAr: ["إضافة سلفات البوتاسيوم أرضياً مع برنامج التسميد الدوري", "الرش الورقي بمركبات بوتاسيوم سائلة عالية الامتصاص عند عقد الثمار"],
    preventionEn: ["Maintain regular NPK balanced fertilization plans", "Improve organic matter content in the soil"],
    preventionAr: ["الالتزام ببرنامج تسميد متوازن مركب (NPK) طوال الموسم", "زيادة إضافة الأسمدة العضوية (السباخ) لتحسين قدرة التربة على الاحتفاظ بالعناصر"]
  },
  {
    id: "2",
    nameEn: "Manganese Deficiency",
    nameAr: "نقص المنجنيز",
    descriptionEn: "Known as Frizzle Leaf, induced by highly alkaline soils common in arid regions.",
    descriptionAr: "يُعرف بمرض تجعد السعف، وينتج غالباً بسبب قلوية التربة العالية التي تثبت العنصر وتمنع امتصاصه.",
    severity: "medium",
    affectedVarieties: ["برحي (Barhi)", "سيوي (Siwi)"],
    symptomsEn: ["Chlorosis on baseline of newly emerging leaves", "Frizzled and shredded appearance of leaflets", "Stunted growth of the palm's center"],
    symptomsAr: ["اصفرار ناصع عند قاعدة السعف الجديد الخارج من قلب النخلة", "تأكل هوامش الخوص وظهوره بشكل مجعد أو ممزق ومتهالك", "تقزم واضح في نمو الخوص الجديد في القمة"],
    treatmentEn: ["Apply soil application of Manganese Sulfate", "Incorporate acidifying fertilizers like Sulfur to lower soil pH"],
    treatmentAr: ["إضافة سلفات المنجنيز حقناً مع شبكة الري أو نثراً حول الجذع", "إضافة الكبريت الزراعي للتربة لخفض القلوية وتسهيل امتصاص العناصر"],
    preventionEn: ["Regular monitoring of micro-elements", "Avoid over-liming soils"],
    preventionAr: ["إضافة العناصر الصغرى بانتظام ضمن التسميد السنوي", "تجنب المعاملات التي تزيد من قلوية التربة بشكل مفرط"]
  },
  {
    id: "3",
    nameEn: "Magnesium Deficiency",
    nameAr: "نقص الماغنسيوم",
    descriptionEn: "Nutritional deficiency that reduces chlorophyll levels in older leaves but rarely kills the tree.",
    descriptionAr: "نقص غذائي يقلل نسبة الكلوروفيل في السعف البالغ، ويظهر بوضوح في التربة الخفيفة أو مع زيادة التسميد بالبوتاسيوم.",
    severity: "low",
    affectedVarieties: ["مجدول (Medjool)", "حياني (Hayany)"],
    symptomsEn: ["Bright lemon-yellow chlorosis on older frond margins", "The center of the frond remains distinctly green", "Premature aging of lower leaves"],
    symptomsAr: ["اصفرار ليموني زاهي يبدأ من حواف الخوص الخارجي على السعف السفلي", "بقاء العرق الوسطي للجريدة والخوص الداخلي بلون أخضر داكن", "مظهر ذابل جزئياً للسعف القديم المحيط بالجذع"],
    treatmentEn: ["Apply Magnesium Sulfate (Epsom salt) to the soil", "Foliar application of magnesium chelates"],
    treatmentAr: ["إضافة سلفات الماغنسيوم (الملح الإنجليزي) أرضياً", "رش النخلة بمستخلصات ماغنسيوم مخلبي لتعويض النقص السريع"],
    preventionEn: ["Balance Potassium and Magnesium ratios in fertilizer schedule"],
    preventionAr: ["ضبط التوازن بين التسميد البوتاسي والماغنسيومي منعاً للتضاد"]
  },
  {
    id: "4",
    nameEn: "Black Scorch",
    nameAr: "مرض التفحم الأسود (المجنونة)",
    descriptionEn: "A severe fungal infestation caused by Thielaviopsis paradoxa, leading to economic crop loss.",
    descriptionAr: "مرض فطري خطير ومدمر يسببه فطر (ثيلافيوبسيس)، ويهاجم كافة أجزاء النخلة مسبباً أضراراً تسويقية بالغة.",
    severity: "critical",
    affectedVarieties: ["برحي (Barhi)", "حياني (Hayany)", "سيوي (Siwi)"],
    symptomsEn: ["Charcoal-black scorched appearance on fronds", "Partial or complete rotting of the palm terminal bud (heart rot)", "Deformed, bended growth of the trunk (Madjnoonah appearance)"],
    symptomsAr: ["تفحم أسود داكن كالمحروق يغطي الجريد والخوص", "عفن وموت القمة النامية (الجمارة) وتوقف النخلة عن النمو", "اعوجاج الجذع ونمو السعف بشكل ملتوٍ ومشوه تماماً (مظهر النخلة المجنونة)"],
    treatmentEn: ["Prune and burn all infested tissues immediately", "Drench the crown and trunk with systemic fungicides like Copper Oxychloride"],
    treatmentAr: ["تقليم الأجزاء المصابة بشدة وكشطها ثم حرقها فوراً خارج المزرعة", "غمر وتطهير قلب النخلة والجذع بمبيد فطرى قوي مثل أكسيكلورور النحاس أو توبسين"],
    preventionEn: ["Sterilize all pruning tools thoroughly", "Protect pruning wounds with copper paste or pruning mastic"],
    preventionAr: ["تعقيم أدوات التقليم بالكلور أو الكحول بين كل نخلة وأخرى", "دهان جروح التقليم والتكريب فوراً بعجينة بوردو أو الماستيك العازل"]
  },
  {
    id: "5",
    nameEn: "Leaf Spots",
    nameAr: "تبقعات الأوراق",
    descriptionEn: "Fungal leaf spots triggered by high humidity, poor aeration, and dense weed growth.",
    descriptionAr: "بقع فطرية سطحية تنتشر عند ارتفاع الرطوبة الجوية وكثافة الحشائش وعدم انتظام مسافات الزراعة.",
    severity: "low",
    affectedVarieties: ["جميع الأصناف (All Varieties)"],
    symptomsEn: ["Small brown lesions with yellow halos on leaflets", "Coalescence of spots creating large dried areas", "Pustules breaking through the leaf surface"],
    symptomsAr: ["ظهور بقع بنية صغيرة محاطة بهالة صفراء على الخوص", "تجمع البقع لتشكل مساحات جافة كبيرة ميتة على السعفة", "ظهور بثور دقيقة بارزة على السطح السفلي للخوص المصاب"],
    treatmentEn: ["Remove and destroy highly infected fronds", "Spray with broad-spectrum dynamic preventive fungicides"],
    treatmentAr: ["إزالة السعف السفلي شديد الإصابة والتخلص منه", "رش المزرعة بمبيد فطري وقائي واسع المدى مثل ديثين أو مانكوزيب"],
    preventionEn: ["Improve air circulation by weed removal and pruning", "Optimize planting spacing"],
    preventionAr: ["تحسين التهوية بالمزرعة عبر مكافحة الحشائش وتقليم السعف الزائد", "الالتزام بمسافات الزراعة النظامية"]
  },
  {
    id: "6",
    nameEn: "Fusarium Wilt",
    nameAr: "الذبول الفيوزاريومي / البيوض الكاذب",
    descriptionEn: "A lethal vascular disease that blocks water transport inside the palm's internal bundles.",
    descriptionAr: "مرض وعائي فتاك يسكن التربة ويهاجم الجذور لينتقل إلى الأوعية الناقلة للمياه في الجذع ويسدها تماماً.",
    severity: "critical",
    affectedVarieties: ["مجدول (Medjool)", "سيوي (Siwi)"],
    symptomsEn: ["Unilateral wilting (leaflets dry on one side of the frond first)", "The drying progresses from lower leaves upward to the crown", "Internal brown vascular discoloration inside the rachis"],
    symptomsAr: ["موت الخوص على جانب واحد من الجريدة مع بقاء الجانب الآخر أخضر لفترة", "انتقال الجفاف والذبول من السعف السفلي القديم تصاعدياً نحو القمة", "ظهور تلون بني داكن في الأنسجة الوعائية عند قطع الجريدة"],
    treatmentEn: ["No direct cure for advanced vascular status; isolate infected zone", "Soil drench around nearby palms with specialized anti-fusarium fungicides"],
    treatmentAr: ["لا يوجد علاج كيميائي قاطع للنخلة المصابة بالكامل؛ يجب عزل المنطقة", "حقن التربة حول النخيل المجاور بمبيدات فطرية جهازية مثل التشيغارين لحمايتها"],
    preventionEn: ["Strict quarantine on offshoots from infected zones", "Plant in well-drained soils"],
    preventionAr: ["الحجر الزراعي الصارم وعدم نقل فسائل من مزارع مصابة", "الزراعة في أراضٍ جيدة الصرف وغير موبوءة بالفطر"]
  },
  {
    id: "7",
    nameEn: "Rachis Blight",
    nameAr: "لفحة عرق السعف (الراشس)",
    descriptionEn: "Fungal infection affecting the structure of the frond midrib, weakening its physical tolerance.",
    descriptionAr: "إصابة فطرية تستهدف الهيكل الرئيسي للجريدة، وتضعف قدرتها على تحمل وزن العراجين والرياح.",
    severity: "high",
    affectedVarieties: ["برحي (Barhi)", "مجدول (Medjool)"],
    symptomsEn: ["Elongated reddish-brown streaks along the rachis length", "Sudden snapping or breaking of heavily infected fronds", "Partial drying of connected leaflets"],
    symptomsAr: ["ظهور خطوط طولية بنية محمرة داكنة ممتدة على طول الجريدة", "كسر أو تهشم مفاجئ للجريدة عند تعرضها للرياح أو ثقل العراجين", "جفاف جزئي بطيء في الخوص المتصل بالمنطقة المصابة من الجريدة"],
    treatmentEn: ["Prune below infected margin", "Spray targeted system fungicides into pruning sections"],
    treatmentAr: ["قص السعف المصاب من نقطة سليمة تحت مكان الإصابة", "رش النخيل بمبيدات جهازية نحاسية أو مركبات الديفينوكونازول طاردة الفطريات"],
    preventionEn: ["Avoid physical damage to the trunk and rachis during technical operations"],
    preventionAr: ["تجنب إحداث جروح ميكانيكية غير ضرورية في الجريد أثناء التكريب والتقليم"]
  },
  {
    id: "8",
    nameEn: "Parlatoria Blanchardi",
    nameAr: "الحشرة القشرية البيضاء",
    descriptionEn: "An aggressive scale insect pest covering surfaces, drastically reducing visual quality and yield.",
    descriptionAr: "آفة حشرية قشرية خطيرة تنتشر بكثافة وتغطي أسطح السعف والثمار وتتغذى على عصارة الخلايا.",
    severity: "high",
    affectedVarieties: ["سيوي (Siwi)", "حياني (Hayany)", "صعيدي (Saidy)"],
    symptomsEn: ["White crusty scales accumulated on fronds and fruits", "Yellowing and eventual drying of infected leaflets", "Deformed fruit shape with low marketability"],
    symptomsAr: ["تراكم قشور بيضاء رمادية صغيرة متلاصقة بكثافة على الخوص والثمار", "اصفرار الخوص وجفافه نتيجة امتصاص العصارة وموت الأنسجة", "تشوه الثمار وتلوثها بالقشور مما يفقدها قيمتها التسويقية تماماً"],
    treatmentEn: ["Apply mineral oils mixed with targeted insecticides during winter", "Release natural predators like ladybird beetles"],
    treatmentAr: ["الرش بالزيوت المعدنية الشتوية مخلوطة بمبيد حشري فسفوري متخصص", "إطلاق المفترسات الطبيعية (مثل أسد المن وخنفساء أبو العيد) للمكافحة الحيوية"],
    preventionEn: ["Regular pruning of lower old fronds to reduce initial insect hideouts"],
    preventionAr: ["التقليم الدوري للسعف القديم السفلي الذي يعتبر المأوى الأول للحشرة"]
  },
  {
    id: "9",
    nameEn: "Healthy sample",
    nameAr: "عينة سليمة تامة الصحّة",
    descriptionEn: "The control standard indicating a perfectly functional, bio-secure, and well-nourished date palm.",
    descriptionAr: "العينة القياسية السليمة التي توضح الكفاءة الحيوية والغذائية الكاملة للنخلة وخلوها من الإصابات.",
    severity: "low",
    affectedVarieties: [],
    symptomsEn: ["Uniform rich green fronds color", "Sturdy balanced overall growth", "No lesions, pests, or nutrient necrosis visible"],
    symptomsAr: ["لون أخضر ناضر ومتجانس لجميع السعف والخوص", "نمو قوي ومتوازن للقمة النامية وباقي أجزاء النخلة", "خلو تام من أي بقع أو جروح أو حشرات أو علامات لنقص العناصر"],
    treatmentEn: ["Maintain active irrigation and standard fertilization schedules"],
    treatmentAr: ["الاستمرار في تطبيق برنامج الري المتوازن والتسميد السنوي المعتاد وبدون مبالغة"],
    preventionEn: ["Maintain strong orchard sanitation and biosecurity protocols"],
    preventionAr: ["الحفاظ على نظافة المزرعة العامة وإجراء الفحوصات الوقائية الدورية بالذكاء الاصطناعي"]
  },
  {
    id: "10",
    nameEn: "Dubas bug",
    nameAr: "حشرة الدوباس (حشرة النخيل الماصة)",
    descriptionEn: "An economic sap-sucking pest that covers the tree with sticky fluids, attracting sooty molds.",
    descriptionAr: "آفة حشرية خطيرة تمتص العصارة وتفرز ندوة عسلية غزيرة تغطي السعف وتمنع تنفس الخلايا.",
    severity: "high",
    affectedVarieties: ["برحي (Barhi)", "سيوي (Siwi)", "مجدول (Medjool)"],
    symptomsEn: ["Heavy sticky honeydew accumulation on fronds and ground", "Growth of black sooty mold over the sticky fluid", "General weakness, pale fronds, and severe drop in yield"],
    symptomsAr: ["تراكم سائل لزج ولامع (الندوة العسلية) بغزارة على السعف وتحت النخلة", "نمو فطر العفن الأسود (الهباب) فوق السائل اللزج وتحول السعف للون الأسود", "ضعف عام للنخلة، شحوب السعف، وموت الشماريخ الزهرية وانخفاض الإنتاج"],
    treatmentEn: ["Systemic insecticide spray injection or target mist blowing", "Wash palms with water to clear honeydew before spraying"],
    treatmentAr: ["الرش بمبيدات حشرية جهازية متخصصة (مثل الإميداكلوبريد) بالرشاشات ذات الضغط العالي", "غسل السعف بالماء والصابون الزراعي لإزالة الندوة العسلية المتراكمة قبل رش المبيد"],
    preventionEn: ["Avoid ultra-dense planting which creates high humidity favoring the bug"],
    preventionAr: ["تجنب الزراعة الكثيفة وتنظيم المسافات لمنع توفير بيئة رطبة ومظلمة لتكاثر الحشرة"]
  }
];

const severityConfig = {
  low: { en: "Low", ar: "منخفض", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  medium: { en: "Medium", ar: "متوسط", cls: "bg-amber-100 text-amber-800 border-amber-200" },
  high: { en: "High", ar: "عالٍ", cls: "bg-orange-100 text-orange-800 border-orange-200" },
  critical: { en: "Critical", ar: "حرج", cls: "bg-red-100 text-red-800 border-red-200" },
} as const;

export default function DiseaseDetail() {
  const { id } = useParams<{ id: string }>();
  const { language } = useTranslation();
  
  const { data: apiDisease, isLoading: apiLoading } = useGetDisease(parseInt(id, 10), {
    query: { enabled: !!id, queryKey: getGetDiseaseQueryKey(parseInt(id, 10)) },
  });
  const isLoading = false; 

  const disease = localDiseasesDetails.find((d) => d.id === id);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!disease) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 text-center">
        <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">{language === "ar" ? "الحالة غير موجودة" : "Status not found"}</p>
        <Button asChild variant="ghost" className="mt-4"><Link href="/diseases">{language === "ar" ? "عودة" : "Back"}</Link></Button>
      </div>
    );
  }

  const sev = severityConfig[disease.severity as keyof typeof severityConfig] ?? severityConfig.medium;

  const sections = [
    {
      icon: AlertTriangle,
      titleEn: "Symptoms",
      titleAr: "الأعراض والعلامات التشخيصية",
      items: language === "ar" ? disease.symptomsAr : disease.symptomsEn,
      color: "bg-amber-50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-800",
    },
    {
      icon: Stethoscope,
      titleEn: "Treatment",
      titleAr: "طرق العلاج والمكافحة المعتمدة",
      items: language === "ar" ? disease.treatmentAr : disease.treatmentEn,
      color: "bg-blue-50 border-blue-200 dark:bg-blue-900/10 dark:border-blue-800",
    },
    {
      icon: ShieldCheck,
      titleEn: "Prevention",
      titleAr: "إجراءات الوقاية والتحصين السنوية",
      items: language === "ar" ? disease.preventionAr : disease.preventionEn,
      color: "bg-emerald-50 border-emerald-200 dark:bg-emerald-900/10 dark:border-emerald-800",
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <Button asChild variant="ghost" size="sm" className="mb-6 -ml-2">
          <Link href="/diseases">
            <ArrowLeft className="h-4 w-4 mr-1" />
            {language === "ar" ? "العودة للدليل" : "Back to Guide"}
          </Link>
        </Button>

        <div className="flex items-start justify-between gap-4 mb-2">
          <h1 className="text-3xl font-bold">{language === "ar" ? disease.nameAr : disease.nameEn}</h1>
          <span className={`px-3 py-1 rounded-full border text-sm font-medium flex-shrink-0 ${sev.cls}`}>
            {language === "ar" ? sev.ar : sev.en}
          </span>
        </div>
        {language === "en" && <p className="text-muted-foreground mb-2">{disease.nameAr}</p>}

        {/* Affected Varieties */}
        {disease.affectedVarieties.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {disease.affectedVarieties.map((v) => (
              <Badge key={v} variant="outline" className="gap-1">
                <Leaf className="h-3 w-3" />{v}
              </Badge>
            ))}
          </div>
        )}

        {/* Description */}
        <Card className="mb-6">
          <CardContent className="p-5">
            <p className="text-muted-foreground leading-relaxed">
              {language === "ar" ? disease.descriptionAr : disease.descriptionEn}
            </p>
          </CardContent>
        </Card>

        {/* Sections */}
        <div className="space-y-4">
          {sections.map((s) => (
            <Card key={s.titleEn} className={`border ${s.color}`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <s.icon className="h-5 w-5" />
                  {language === "ar" ? s.titleAr : s.titleEn}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {s.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <ChevronRight className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>
    </div>
  );
}