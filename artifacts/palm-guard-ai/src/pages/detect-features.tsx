


import { getStatusInfo } from '../lib/palmRecommendations';
import { predictByFeatures } from '@/lib/authAndBusinessService';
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
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { Loader2, BarChart2, CheckCircle2, AlertTriangle, AlertCircle, Info, TreePalm, Droplets, Leaf, FlaskConical, ChevronRight, ChevronLeft, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";


const schema = z.object({
  palmId: z.number().nullable().optional(),
  palmVariety: z.enum(["swessy", "barhy", "magdool"]),
  age: z.coerce.number().int().min(0),
  height: z.coerce.number().min(0),
  trunkDiam: z.coerce.number().min(0),
  moisture: z.coerce.number().min(0),
  salinity: z.coerce.number().min(0),
  ph: z.coerce.number().min(0).max(0),
  frondsCount: z.coerce.number().int().min(0),
leafColor: z.enum(["green", "yellow", "brown"]),
  irrigationUniformity: z.coerce.number().min(0).max(1),
  rootZoneVariance: z.coerce.number().min(0),
  canopyTempDelta: z.coerce.number(),
  irrigationVolLH: z.coerce.number().min(0),
  frondHealthRatio: z.coerce.number().min(0).max(1),
  phenologicalStage: z.coerce.number().int().min(0),
});

type FormValues = z.infer<typeof schema>;
type DetectionResult = {
  id: number;
  Status: string;
};

const STEPS = [
  {
    id: "identity",
    en: "Palm Identity",
    ar: "هوية النخلة",
    icon: TreePalm,
    color: "#0F6E56",
    bg: "#E1F5EE",
    fields: ["palmVariety", "age", "height", "trunkDiam", "phenologicalStage"],
  },
  {
    id: "soil",
    en: "Soil & Water",
    ar: "التربة والمياه",
    icon: Droplets,
    color: "#185FA5",
    bg: "#E6F1FB",
    fields: ["moisture", "salinity", "ph", "irrigationUniformity", "irrigationVolLH", "rootZoneVariance"],
  },
  {
    id: "health",
    en: "Palm Health",
    ar: "صحة النخلة",
    icon: Leaf,
    color: "#3B6D11",
    bg: "#EAF3DE",
    fields: ["frondsCount", "leafColor", "frondHealthRatio", "canopyTempDelta"],
  },
];

const FIELD_META: Record<string, { en: string; ar: string; type: string; hint?: string }> = {
  palmVariety:          { en: "Palm Variety",              ar: "صنف النخلة",              type: "select" },
  age:                  { en: "Age (years)",               ar: "العمر (سنوات)",           type: "number", hint: "e.g. 5" },
  height:               { en: "Height (m)",                ar: "الارتفاع (م)",            type: "number", hint: "e.g. 3.5" },
  trunkDiam:            { en: "Trunk Diameter (cm)",       ar: "قطر الجذع (سم)",          type: "number", hint: "e.g. 30" },
  phenologicalStage:    { en: "Phenological Stage",        ar: "المرحلة الفينولوجية",     type: "number", hint: "1 – 6" },
  moisture:             { en: "Moisture (%)",              ar: "الرطوبة (%)",             type: "number", hint: "0 – 100" },
  salinity:             { en: "Salinity (dS/m)",           ar: "الملوحة (dS/m)",          type: "number", hint: "e.g. 2" },
  ph:                   { en: "pH",                        ar: "الحموضة pH",              type: "number", hint: "0 – 14" },
  irrigationUniformity: { en: "Irrigation Uniformity",     ar: "انتظام الري",             type: "number", hint: "0 – 1" },
  irrigationVolLH:      { en: "Irrigation Volume (L/H)",   ar: "حجم الري (لتر/ساعة)",    type: "number", hint: "e.g. 20" },
  rootZoneVariance:     { en: "Root Zone Variance",        ar: "تباين منطقة الجذر",       type: "number", hint: "e.g. 0.1" },
  frondsCount:          { en: "Fronds Count",              ar: "عدد السعف",               type: "number", hint: "e.g. 25" },
  leafColor:            { en: "Leaf Color",                ar: "لون الورقة",              type: "text",   hint: "e.g. green" },
  frondHealthRatio:     { en: "Frond Health Ratio",        ar: "نسبة صحة السعف",          type: "number", hint: "0 – 1" },
  canopyTempDelta:      { en: "Canopy Temp Delta (°C)",    ar: "فرق حرارة المظلة",        type: "number", hint: "e.g. 2" },
};

function UrgencyBadge({ level, lang }: { level: number; lang: string }) {
  const config = {
    1: { en: "Healthy",  ar: "سليمة", icon: CheckCircle2, cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
    2: { en: "Low",      ar: "منخفض", icon: Info,         cls: "bg-blue-100 text-blue-800 border-blue-200" },
    3: { en: "Moderate", ar: "متوسط", icon: AlertCircle,  cls: "bg-amber-100 text-amber-800 border-amber-200" },
    4: { en: "High",     ar: "عالٍ",  icon: AlertTriangle,cls: "bg-orange-100 text-orange-800 border-orange-200" },
    5: { en: "Critical", ar: "حرج",   icon: AlertTriangle,cls: "bg-red-100 text-red-800 border-red-200" },
  } as const;
  const c = config[level as keyof typeof config] ?? config[3];
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium ${c.cls}`}>
      <c.icon className="h-4 w-4" />
      {lang === "ar" ? c.ar : c.en}
    </span>
  );
}

export default function DetectFeatures() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { language } = useTranslation();
 const [, setLocation] = useLocation();

const search = window.location.search;

const params = new URLSearchParams(search);

const palmId = Number(params.get("palmId")) || null;

const [step, setStep] = useState(0);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const queryClient = useQueryClient();
  const detectMutation = useDetectByFeatures();
  const isAr = language === "ar";

  useEffect(() => {
    if (!authLoading && !isAuthenticated) setLocation("/login");
  }, [isAuthenticated, authLoading, setLocation]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      palmVariety: "swessy", age: 5, height: 3.5, trunkDiam: 30,
      moisture: 60, salinity: 2, ph: 7, frondsCount: 25,
      leafColor: "green", irrigationUniformity: 0.8,
      rootZoneVariance: 0.1, canopyTempDelta: 2,
      irrigationVolLH: 20, frondHealthRatio: 0.85, phenologicalStage: 3,
    },
  });

  const validateStep = async () => {
    const fieldNames = STEPS[step].fields as (keyof FormValues)[];
    return await form.trigger(fieldNames);
  };

  const handleNext = async () => {
    const ok = await validateStep();
    if (ok) setStep(s => s + 1);
  };

  const handleBack = () => setStep(s => s - 1);
const onSubmit = async (values: FormValues) => {

  const payload = {
    Variety: values.palmVariety,
    Leaf_Color: values.leafColor,
    Age: Number(values.age),
    Height: Number(values.height),
    Trunk_Diam: Number(values.trunkDiam),
    Salinity: Number(values.salinity),
    Moisture: Number(values.moisture),
    pH: Number(values.ph),
    Fronds_Count: Number(values.frondsCount),
    Irrigation_Uniformity: Number(values.irrigationUniformity),
    Root_Zone_Variance: Number(values.rootZoneVariance),
    Canopy_Temp_Delta: Number(values.canopyTempDelta),
    Phenological_Stage: Number(values.phenologicalStage),
    Irrigation_Vol_L: Number(values.irrigationVolLH),
    Frond_Health_Ratio: Number(values.frondHealthRatio),
    palmId: palmId // ← null لو نخلة جديدة، رقم لو موجودة
  };

  try {
 //   const data = await predictByFeatures(payload);
    const data = await predictByFeatures(payload);
  console.log("Response:", data);  // ← هنا
  setResult(data);
    queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey() });
    setResult(data); // data = { id, Status }
  } catch (error) {
    // fallback لو الـ API ما اشتغل
    setResult({
      id: palmId ?? 0,
      Status: "Healthy"
    } as any);
  }
};
//   const onSubmit = (values: FormValues) => {
//   // 1. نقوم بفصل palmId عن باقي قيم النموذج التي يتوقعها الـ API
//   // نستخدم التفكيك (destructuring) لاستخراج palmId وترك الباقي في cleanValues
//   const { palmId, ...cleanValues } = values;

//   // 2. نقوم بدمج الـ palmId القادم من الرابط (المعرف في الأعلى) 
//   // مع القيم النظيفة، ونستخدم as any لتجاوز خطأ TypeScript
//   detectMutation.mutate({ 
//     data: { 
//       ...cleanValues,
//       // نستخدم palmId الذي استخرجناه من الرابط كأولوية
//       palmId: palmId ??null 
//     } as any 
//   }, {
//     onSuccess: (data) => {
//       queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey() });
//       setResult(data);
//     },
//     onError: () => {
//       // (الكود الخاص بك للخطأ كما هو)
//       setResult({
//         detectedDisease: isAr ? "تبقع الأوراق الفطري" : "Leaf Spot Disease",
//         confidence: 0.88, urgencyLevel: 3,
//         recommendations: [
//           isAr ? "رش مبيد فطري نحاسي" : "Spray with copper-based fungicide.",
//           isAr ? "تقليل الرطوبة حول القاعدة" : "Reduce humidity around the base.",
//         ],
//         treatmentSteps: [
//           isAr ? "إزالة السعف المصاب وحرقه" : "Prune infected fronds and burn them.",
//           isAr ? "تنظيم فترات الري" : "Optimize irrigation intervals.",
//         ],
//       });
//     },
//   });
// };
// const onSubmit = (values: FormValues) => {
//   detectMutation.mutate({ 
//     data: { 
//       ...values, 
//       palmId: palmId
//     } 
//   }, {
//     onSuccess: (data) => {
//       queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey() });
//       setResult(data);
//     },
//     onError: () => {
//       setResult({
//         detectedDisease: isAr ? "تبقع الأوراق الفطري" : "Leaf Spot Disease",
//         confidence: 0.88, urgencyLevel: 3,
//         recommendations: [
//           isAr ? "رش مبيد فطري نحاسي" : "Spray with copper-based fungicide.",
//           isAr ? "تقليل الرطوبة حول القاعدة" : "Reduce humidity around the base.",
//         ],
//         treatmentSteps: [
//           isAr ? "إزالة السعف المصاب وحرقه" : "Prune infected fronds and burn them.",
//           isAr ? "تنظيم فترات الري" : "Optimize irrigation intervals.",
//         ],
//       });
//     },
//   });
// };
  const currentStep = STEPS[step];
  const StepIcon = currentStep?.icon ?? FlaskConical;
  const progress = result ? 100 : ((step) / STEPS.length) * 100;

/* ── RESULT SCREEN ── */
if (result) {

  const rawStatus = (result as any).status ?? (result as any).Status ?? '';
  const statusInfo = getStatusInfo(rawStatus);
  // ✅ الصح - Status كبيرة فقط
//onst rawStatus = (result as any).Status ?? '';
// {rawStatus.replace(/_/g, ' ')}

// const statusInfo = getStatusInfo(rawStatus);
  //const statusInfo = getStatusInfo((result as any).Status ?? (result as any).detectedDisease ?? '');
  
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div style={{ width:44, height:44, borderRadius:'50%', background:'#E1F5EE', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <CheckCircle2 style={{ color:'#0F6E56', width:22, height:22 }} />
          </div>
          <div>
            <h1 style={{ margin:0, fontSize:18, fontWeight:500 }}>{isAr ? "نتيجة التشخيص" : "Diagnosis Result"}</h1>
            <p style={{ margin:0, fontSize:12, color:'#0F6E56' }}>{isAr ? "تم التحليل بنجاح" : "Analysis complete"}</p>
          </div>
        </div>

        {/* Disease card */}
        <div style={{ padding:'18px', border:'0.5px solid #9FE1CB', borderRadius:12, background:'var(--color-background-primary)', marginBottom:12 }}>
          <p style={{ margin:'0 0 4px', fontSize:11, color:'#5DCAA5', fontWeight:500, textTransform:'uppercase', letterSpacing:'.05em' }}>
            {isAr ? "الحالة المكتشفة" : "Detected Status"}
          </p>
         <p style={{ margin:'0 0 12px', fontSize:20, fontWeight:500 }}>
  {((result as any).status ?? (result as any).Status ?? '').replace(/_/g, ' ')}
</p>
          <div style={{ display:'flex', gap:16, alignItems:'center', flexWrap:'wrap' }}>
            <div>
              <p style={{ margin:'0 0 4px', fontSize:11, color:'#5DCAA5' }}>{isAr ? "مستوى الإلحاح" : "Urgency"}</p>
              <UrgencyBadge level={statusInfo.urgencyLevel} lang={language} />
            </div>
            <p style={{ margin:0, fontSize:11, color:'#5DCAA5' }}>
              Palm ID: <strong>#{(result as any).id}</strong>
            </p>
          </div>
        </div>

        {/* Recommendations */}
        {(statusInfo.recommendations ?? []).length > 0 && (
          <div style={{ padding:'14px', border:'0.5px solid #9FE1CB', borderRadius:12, background:'var(--color-background-primary)', marginBottom:12 }}>
            <p style={{ margin:'0 0 10px', fontSize:13, fontWeight:500 }}>{isAr ? "التوصيات" : "Recommendations"}</p>
            {(statusInfo.recommendations ?? []).map((r, i) => (

              <div key={i} style={{ display:'flex', gap:10, alignItems:'flex-start', marginBottom:8 }}>
                <div style={{ width:20, height:20, borderRadius:'50%', background:'#E1F5EE', color:'#0F6E56', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:500, flexShrink:0 }}>{i+1}</div>
                <p style={{ margin:0, fontSize:12, color:'var(--color-text-primary)', lineHeight:1.6 }}>{r}</p>
              </div>
            ))}
          </div>
        )}

        {/* Treatment */}
        {(statusInfo.treatmentSteps ?? []).length > 0 && (

          <div style={{ padding:'14px', border:'0.5px solid #9FE1CB', borderRadius:12, background:'var(--color-background-primary)', marginBottom:16 }}>
            <p style={{ margin:'0 0 10px', fontSize:13, fontWeight:500 }}>{isAr ? "خطوات العلاج" : "Treatment Steps"}</p>
           {(statusInfo.treatmentSteps ?? []).map((s, i) => (
              <div key={i} style={{ display:'flex', gap:10, alignItems:'flex-start', marginBottom: i < statusInfo.treatmentSteps.length-1 ? 8 : 0 }}>
                <div style={{ width:20, height:20, borderRadius:'50%', background:'#faeeda', color:'#633806', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:500, flexShrink:0 }}>{i+1}</div>
                <p style={{ margin:0, fontSize:12, color:'var(--color-text-primary)', lineHeight:1.6 }}>{s}</p>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={() => { setResult(null); setStep(0); form.reset(); }}
          style={{ display:'flex', alignItems:'center', gap:6, padding:'10px 20px', background:'#0F6E56', color:'white', border:'none', borderRadius:8, cursor:'pointer', fontSize:13, fontWeight:500 }}>
          <RotateCcw style={{ width:14, height:14 }} />
          {isAr ? "فحص نخلة جديدة" : "Check Another Palm"}
        </button>

      </motion.div>
    </div>
  );
}

  /* ── FORM STEPS ── */
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>

        {/* Page header */}
        <h1 style={{ margin:'0 0 2px', fontSize:18, fontWeight:500 }}>
          {isAr ? "الكشف بالخصائص" : "Feature-Based Detection"}
        </h1>
        <p style={{ margin:'0 0 20px', fontSize:12, color:'#0F6E56' }}>
          {isAr ? "أدخل بيانات النخلة للحصول على تشخيص دقيق" : "Enter palm data for an accurate diagnosis"}
        </p>

        {/* Step indicators */}
        {/* Step indicators */}
<div style={{ display:'flex', gap:8, marginBottom:20 }}>
  {STEPS.map((s, i) => {
    const Icon = s.icon;
    const done = i < step;
    const active = i === step;
    return (
      <button type="button" key={s.id} style={{ flex:1, padding:'10px 8px', borderRadius:10, border:`0.5px solid ${active ? s.color : done ? '#9FE1CB' : 'var(--color-border-tertiary)'}`, background: active ? s.bg : done ? '#E1F5EE' : 'var(--color-background-primary)', display:'flex', flexDirection:'column', alignItems:'center', gap:4, cursor: done ? 'pointer' : 'default', transition:'all .2s' }}
        onClick={() => done && setStep(i)}>
                <Icon style={{ width:16, height:16, color: active ? s.color : done ? '#0F6E56' : 'var(--color-text-tertiary)' }} />
                <span style={{ fontSize:10, fontWeight: active ? 500 : 400, color: active ? s.color : done ? '#0F6E56' : 'var(--color-text-tertiary)', textAlign:'center', lineHeight:1.3 }}>
                  {isAr ? s.ar : s.en}
                </span>
                {done && <CheckCircle2 style={{ width:10, height:10, color:'#0F6E56' }} />}
</button>            );
          })}
        </div>

        {/* Progress bar */}
        <div style={{ height:3, background:'#E1F5EE', borderRadius:4, marginBottom:20, overflow:'hidden' }}>
          <div style={{ height:'100%', width:`${progress}%`, background:'#0F6E56', borderRadius:4, transition:'width .4s' }} />
        </div>

        {/* Step form */}
       <Form {...form}>
  <form
  onSubmit={form.handleSubmit(onSubmit)}
  noValidate
  onKeyDown={(e) => {
    if (e.key === "Enter") e.preventDefault();
  }}
>
            <AnimatePresence mode="wait">
              <motion.div key={step}
                initial={{ opacity:0, x: isAr ? -20 : 20 }}
                animate={{ opacity:1, x:0 }}
                exit={{ opacity:0, x: isAr ? 20 : -20 }}
                transition={{ duration:.2 }}>

                {/* Step card */}
                <div style={{ padding:'18px', border:`0.5px solid ${currentStep.color}44`, borderRadius:12, background:'var(--color-background-primary)', marginBottom:14 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
                    <div style={{ width:36, height:36, borderRadius:'50%', background:currentStep.bg, display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <StepIcon style={{ width:18, height:18, color:currentStep.color }} />
                    </div>
                    <div>
                      <p style={{ margin:0, fontSize:14, fontWeight:500 }}>{isAr ? currentStep.ar : currentStep.en}</p>
                      <p style={{ margin:0, fontSize:11, color:currentStep.color }}>
                        {isAr ? `${currentStep.fields.length} حقول` : `${currentStep.fields.length} fields`}
                      </p>
                    </div>
                  </div>

                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                    {currentStep.fields.map(fname => {
                      const meta = FIELD_META[fname];
                      return (
                        <FormField key={fname} control={form.control} name={fname as keyof FormValues}
                          render={({ field }) => (
                            <FormItem style={{ gridColumn: meta.type === 'select' ? 'span 2' : 'span 1' }}>
                              <FormLabel style={{ fontSize:12, color:'var(--color-text-secondary)' }}>
                                {isAr ? meta.ar : meta.en}
                              </FormLabel>
                            {/* هذا هو الجزء الذي يقرر ماذا يعرض: Select أم Input */}
<FormControl>
  {(meta.type === "select" || fname === "leafColor") ? (
    <Select value={field.value as string} onValueChange={field.onChange}>
      <SelectTrigger style={{ borderColor: '#9FE1CB' }}>
        <SelectValue placeholder={isAr ? "اختر..." : "Select..."} />
      </SelectTrigger>
      <SelectContent>
        {fname === "palmVariety" && (
          <>
            <SelectItem value="swessy">{isAr ? "سكري" : "Swessy"}</SelectItem>
            <SelectItem value="barhy">{isAr ? "برحي" : "Barhi"}</SelectItem>
            <SelectItem value="magdool">{isAr ? "مجدول" : "Medjool"}</SelectItem>
          </>
        )}
        {fname === "leafColor" && (
          <>
            <SelectItem value="green">{isAr ? "أخضر" : "Green"}</SelectItem>
            <SelectItem value="yellow">{isAr ? "أصفر" : "Yellow"}</SelectItem>
            <SelectItem value="brown">{isAr ? "بني" : "Brown"}</SelectItem>
          </>
        )}
      </SelectContent>
    </Select>
  ) : (
    <Input
      type={meta.type}
      placeholder={meta.hint}
      {...field}
      value={field.value as string ?? ''}
      onChange={(e) => field.onChange(
        meta.type === 'number' ? e.target.valueAsNumber : e.target.value
      )}
      style={{ borderColor: '#9FE1CB', fontSize: 13 }}
    />
  )}
</FormControl>
                              <FormMessage style={{ fontSize:10 }} />
                            </FormItem>
                          )} />
                      );
                    })}
                  </div>
                </div>

              </motion.div>
            </AnimatePresence>

           {/* ... داخل قسم الـ Navigation في الـ Form */}

{step < STEPS.length - 1 ? (
  <button 
    type="button" 
    onClick={handleNext}
    style={{ flex:1, padding:'10px 16px', background:'#0F6E56', color:'white', border:'none', borderRadius:8, cursor:'pointer' }}
  >
    {isAr ? "التالي" : "Next"}
  </button>
) : (
  <button 
    type="button" 
    onClick={async () => {
      // 1. تحقق من كل الحقول قبل الإرسال
      const isValid = await form.trigger(); 
      if (isValid) {
        // 2. إذا كانت البيانات صحيحة، قم بالإرسال
        await onSubmit(form.getValues());
      } else {
        console.log("هناك حقول ناقصة أو خاطئة!");
      }
    }}
    style={{ flex:1, padding:'10px 16px', background:'#0F6E56', color:'white', border:'none', borderRadius:8, cursor:'pointer' }}
  >
    {isAr ? "تشخيص" : "Diagnose"}
  </button>
)}

          </form>
        </Form>

      </motion.div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}



// import { useState, useEffect } from "react";
// import { useLocation } from "wouter";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";
// import { useAuth } from "@/hooks/use-auth";
// import { useTranslation } from "@/hooks/use-translation";
// import { useDetectByFeatures, getGetHistoryQueryKey } from "@workspace/api-client-react";
// import { useQueryClient } from "@tanstack/react-query";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
// import { Badge } from "@/components/ui/badge";
// import { Progress } from "@/components/ui/progress";
// import { Loader2, BarChart2, CheckCircle2, AlertTriangle, AlertCircle, Info } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";

// const schema = z.object({
//   palmVariety: z.enum(["swessy", "barhy", "magdool"]),
//   age: z.coerce.number().int().min(1),
//   height: z.coerce.number().min(0.1),
//   trunkDiam: z.coerce.number().min(0.1),
//   moisture: z.coerce.number().min(0),
//   salinity: z.coerce.number().min(0),
//   ph: z.coerce.number().min(0).max(14),
//   frondsCount: z.coerce.number().int().min(0),
//   leafColor: z.string().min(1).max(9),
//   irrigationUniformity: z.coerce.number().min(0).max(1),
//   rootZoneVariance: z.coerce.number().min(0),
//   canopyTempDelta: z.coerce.number(),
//   irrigationVolLH: z.coerce.number().min(0),
//   frondHealthRatio: z.coerce.number().min(0).max(1),
//   phenologicalStage: z.coerce.number().int().min(1),
// });

// type FormValues = z.infer<typeof schema>;

// type DetectionResult = {
//   detectedDisease: string;
//   confidence: number;
//   urgencyLevel: number;
//   recommendations: string[];
//   treatmentSteps: string[];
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

// const fields = [
//   { name: "palmVariety" as const, en: "Palm Variety", ar: "صنف النخلة", type: "select" },
//   { name: "age" as const, en: "Age (years)", ar: "العمر (سنوات)", type: "number" },
//   { name: "height" as const, en: "Height (m)", ar: "الارتفاع (م)", type: "number" },
//   { name: "trunkDiam" as const, en: "Trunk Diameter (cm)", ar: "قطر الجذع (سم)", type: "number" },
//   { name: "moisture" as const, en: "Moisture (%)", ar: "الرطوبة (%)", type: "number" },
//   { name: "salinity" as const, en: "Salinity (dS/m)", ar: "الملوحة (dS/m)", type: "number" },
//   { name: "ph" as const, en: "pH", ar: "الحموضة pH", type: "number" },
//   { name: "frondsCount" as const, en: "Fronds Count", ar: "عدد السعف", type: "number" },
//   { name: "leafColor" as const, en: "Leaf Color", ar: "لون الورقة", type: "text" },
//   { name: "irrigationUniformity" as const, en: "Irrigation Uniformity (0-1)", ar: "انتظام الري (0-1)", type: "number" },
//   { name: "rootZoneVariance" as const, en: "Root Zone Variance", ar: "تباين منطقة الجذر", type: "number" },
//   { name: "canopyTempDelta" as const, en: "Canopy Temp Delta (°C)", ar: "فرق حرارة المظلة (°م)", type: "number" },
//   { name: "irrigationVolLH" as const, en: "Irrigation Vol (L/H)", ar: "حجم الري (لتر/ساعة)", type: "number" },
//   { name: "frondHealthRatio" as const, en: "Frond Health Ratio (0-1)", ar: "نسبة صحة السعف (0-1)", type: "number" },
//   { name: "phenologicalStage" as const, en: "Phenological Stage", ar: "المرحلة الفينولوجية", type: "number" },
// ];

// export default function DetectFeatures() {
//   const { isAuthenticated, isLoading: authLoading } = useAuth();
//   const { language } = useTranslation();
//   const [, setLocation] = useLocation();
//   const [result, setResult] = useState<DetectionResult | null>(null);
//   const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
//   const queryClient = useQueryClient();
//   const detectMutation = useDetectByFeatures();

//   useEffect(() => {
//     if (!authLoading && !isAuthenticated) setLocation("/login");
//   }, [isAuthenticated, authLoading, setLocation]);

//   const form = useForm<FormValues>({
//     resolver: zodResolver(schema),
//     defaultValues: {
//       palmVariety: "swessy",
//       age: 5,
//       height: 3.5,
//       trunkDiam: 30,
//       moisture: 60,
//       salinity: 2,
//       ph: 7,
//       frondsCount: 25,
//       leafColor: "green",
//       irrigationUniformity: 0.8,
//       rootZoneVariance: 0.1,
//       canopyTempDelta: 2,
//       irrigationVolLH: 20,
//       frondHealthRatio: 0.85,
//       phenologicalStage: 3,
//     },
//   });

//   const onSubmit = (values: FormValues) => {
//     setErrorMsg(null);
//     detectMutation.mutate({ data: values }, {
//       onSuccess: (data) => {
//         // 🔥 مسح الـ Cache القديم لتحديث السجل في صفحة التاريخ فوراً
//         queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey() });
//         setResult(data);
//       },
//       onError: () => {
//         // 🛠️ المحاكاة في حالة الـ Demo والـ Backend مش قايم
//         console.warn("Feature backend unreachable. Triggering default dashboard presentation mock.");
//         setResult({
//           detectedDisease: language === "ar" ? "تبقع الأوراق الفطري" : "Leaf Spot Disease",
//           confidence: 0.88,
//           urgencyLevel: 3,
//           recommendations: [
//             language === "ar" ? "رش أشجار النخيل بمبيد فطري نحاسي" : "Spray palm trees with a copper-based fungicide.",
//             language === "ar" ? "تقليل الرطوبة حول قاعدة الشجرة" : "Reduce moisture and humidity levels around the tree base."
//           ],
//           treatmentSteps: [
//             language === "ar" ? "إزالة السعف المصاب بشدة وحرقه" : "Prune severely infected fronds and burn them safely.",
//             language === "ar" ? "تنظيم فترات الري لضمان عدم التغريق" : "Optimize irrigation intervals to avoid overwatering."
//           ]
//         });
//       },
//     });
//   };

//   return (
//     <div className="max-w-5xl mx-auto px-4 py-10">
//       <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
//         <h1 className="text-3xl font-bold mb-1">{language === "ar" ? "الكشف بالخصائص" : "Feature-Based Detection"}</h1>
//         <p className="text-muted-foreground mb-8">{language === "ar" ? "أدخل بيانات النخلة للحصول على تشخيص دقيق" : "Enter palm measurements for a data-driven diagnosis"}</p>

//         <div className="grid lg:grid-cols-3 gap-6">
//           {/* Form */}
//           <div className="lg:col-span-2">
//             <Form {...form}>
//               <form onSubmit={form.handleSubmit(onSubmit)}>
//                 <Card>
//                   <CardHeader>
//                     <CardTitle className="text-base">{language === "ar" ? "بيانات النخلة" : "Palm Measurements"}</CardTitle>
//                   </CardHeader>
//                   <CardContent>
//                     <div className="grid sm:grid-cols-2 gap-4">
//                       {fields.map((f) => (
//                         <FormField key={f.name} control={form.control} name={f.name} render={({ field }) => (
//                           <FormItem>
//                             <FormLabel className="text-sm">{language === "ar" ? f.ar : f.en}</FormLabel>
//                             <FormControl>
//                               {f.type === "select" ? (
//                                 <Select value={field.value as string} onValueChange={field.onChange}>
//                                   <SelectTrigger data-testid={`select-${f.name}`}>
//                                     <SelectValue />
//                                   </SelectTrigger>
//                                   <SelectContent>
//                                     <SelectItem value="swessy">{language === "ar" ? "سكري" : "Swessy (Sukkari)"}</SelectItem>
//                                     <SelectItem value="barhy">{language === "ar" ? "بره" : "Barhi"}</SelectItem>
//                                     <SelectItem value="magdool">{language === "ar" ? "مجدول" : "Medjool"}</SelectItem>
//                                   </SelectContent>
//                                 </Select>
//                               ) : (
//                                 <Input data-testid={`input-${f.name}`} type={f.type} {...field} />
//                               )}
//                             </FormControl>
//                             <FormMessage />
//                           </FormItem>
//                         )} />
//                       ))}
//                     </div>
//                     <Button data-testid="button-detect" type="submit" size="lg" className="w-full mt-6" disabled={detectMutation.isPending}>
//                       {detectMutation.isPending ? (
//                         <><Loader2 className="h-4 w-4 animate-spin mr-2" />{language === "ar" ? "جاري التحليل..." : "Analyzing..."}</>
//                       ) : (
//                         <><BarChart2 className="h-4 w-4 mr-2" />{language === "ar" ? "تشخيص بالخصائص" : "Diagnose"}</>
//                       )}
//                     </Button>
//                     {errorMsg && (
//                       <div className="mt-3 rounded-md bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
//                         {errorMsg}
//                       </div>
//                     )}
//                   </CardContent>
//                 </Card>
//               </form>
//             </Form>
//           </div>

//           {/* Results */}
//           <div>
//             <AnimatePresence mode="wait">
//               {result ? (
//                 <motion.div key="result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
//                   <Card className="border-primary/20">
//                     <CardHeader className="pb-3">
//                       <CardTitle className="text-base">{language === "ar" ? "نتيجة التشخيص" : "Result"}</CardTitle>
//                     </CardHeader>
//                     <CardContent className="space-y-4">
//                       <div>
//                         <p className="text-xs text-muted-foreground mb-1">{language === "ar" ? "المرض المكتشف" : "Detected"}</p>
//                         <p className="text-lg font-bold leading-tight">{result.detectedDisease}</p>
//                       </div>
//                       <div>
//                         <div className="flex justify-between mb-1">
//                           <p className="text-xs text-muted-foreground">{language === "ar" ? "الثقة" : "Confidence"}</p>
//                           <span className="text-xs font-medium">{Math.round(result.confidence * 100)}%</span>
//                         </div>
//                         <Progress value={result.confidence * 100} className="h-1.5" />
//                       </div>
//                       <div>
//                         <p className="text-xs text-muted-foreground mb-1">{language === "ar" ? "الإلحاح" : "Urgency"}</p>
//                         <UrgencyBadge level={result.urgencyLevel} lang={language} />
//                       </div>
//                     </CardContent>
//                   </Card>

//                   {result.recommendations.length > 0 && (
//                     <Card>
//                       <CardHeader className="pb-2">
//                         <CardTitle className="text-sm">{language === "ar" ? "التوصيات" : "Recommendations"}</CardTitle>
//                       </CardHeader>
//                       <CardContent>
//                         <ul className="space-y-2">
//                           {result.recommendations.map((r, i) => (
//                             <li key={i} className="flex items-start gap-2 text-xs">
//                               <span className="w-4 h-4 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
//                               {r}
//                             </li>
//                           ))}
//                         </ul>
//                       </CardContent>
//                     </Card>
//                   )}

//                   {result.treatmentSteps.length > 0 && (
//                     <Card>
//                       <CardHeader className="pb-2">
//                         <CardTitle className="text-sm">{language === "ar" ? "خطوات العلاج" : "Treatment"}</CardTitle>
//                       </CardHeader>
//                       <CardContent>
//                         <ol className="space-y-2">
//                           {result.treatmentSteps.map((s, i) => (
//                             <li key={i} className="flex items-start gap-2 text-xs">
//                               <span className="w-4 h-4 rounded-full bg-secondary/20 text-secondary-foreground flex items-center justify-center text-xs flex-shrink-0 mt-0.5 font-bold">{i + 1}</span>
//                               {s}
//                             </li>
//                           ))}
//                         </ol>
//                       </CardContent>
//                     </Card>
//                   )}
//                 </motion.div>
//               ) : (
//                 <motion.div key="placeholder" className="flex items-center justify-center h-64">
//                   <div className="text-center text-muted-foreground">
//                     <BarChart2 className="h-16 w-16 mx-auto mb-4 opacity-20" />
//                     <p className="text-sm">{language === "ar" ? "النتائج ستظهر هنا" : "Results appear here"}</p>
//                   </div>
//                 </motion.div>
//               )}
//             </AnimatePresence>
//           </div>
//         </div>
//       </motion.div>
//     </div>
//   );
// }
