import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import React, { useState } from "react";
import { registerUser } from "@/lib/authAndBusinessService";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Leaf, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

// الـ Schema متطابقة مع الـ RegisterDto في الـ C#
const schema = z.object({
  userName: z.string().min(2, { message: "اسم المستخدم يجب أن يكون حرفين على الأقل" }),
  email: z.string().email({ message: "البريد الإلكتروني غير صحيح" }),
  password: z.string().min(6, { message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" }),
  phoneNumber: z.string().min(11, { message: "رقم الهاتف غير صحيح" }),
});

type FormValues = z.infer<typeof schema>;

export default function Register() {
  const { language } = useTranslation();
  const { setToken } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isPending, setIsPending] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { userName: "", email: "", password: "", phoneNumber: "" },
  });

  const onSubmit = async (values: FormValues) => {
    setIsPending(true);
    try {
      // عمل Mapping للبيانات لتبعتها PascalCase زي الـ C# Dto بالظبط
      const mappedData = {
        Email: values.email,
        Password: values.password,
        UserName: values.userName,
        PhoneNumber: values.phoneNumber
      };

      const data = await registerUser(mappedData);
      
      if (data && data.token) {
        setToken(data.token);
      }
      
      toast({
        title: language === "ar" ? "تم إنشاء الحساب" : "Account created",
        description: language === "ar" ? "تم تسجيل حسابك بنجاح جاري التحويل..." : "Your account has been created successfully.",
      });

      setLocation("/dashboard");

    } catch (err: any) {
      console.error("Registration Error:", err);
      const msg = err.response?.data?.message || err.response?.data?.error;
      
      toast({
        title: language === "ar" ? "فشل إنشاء الحساب" : "Registration failed",
        description: msg || (language === "ar" ? "تأكد من البيانات أو البريد مستخدم بالفعل" : "Please check your data"),
        variant: "destructive",
      });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <Leaf className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">{language === "ar" ? "إنشاء حساب" : "Create Account"}</h1>
          <p className="text-muted-foreground mt-1">{language === "ar" ? "انضم إلى مجتمع حارس النخيل" : "Join the PalmGuardAI community"}</p>
        </div>

        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-xl">{language === "ar" ? "التسجيل" : "Register"}</CardTitle>
            <CardDescription>{language === "ar" ? "أنشئ حسابك المجاني" : "Create your free account today"}</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                
                {/* حقل اسم المستخدم */}
                <FormField control={form.control} name="userName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{language === "ar" ? "اسم المستخدم" : "Username"}</FormLabel>
                    <FormControl>
                      <Input data-testid="input-username" placeholder={language === "ar" ? "أدخل اسم المستخدم" : "Enter username"} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                {/* حقل البريد الإلكتروني */}
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{language === "ar" ? "البريد الإلكتروني" : "Email"}</FormLabel>
                    <FormControl>
                      <Input data-testid="input-email" type="email" placeholder="farmer@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                {/* حقل رقم الهاتف */}
                <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{language === "ar" ? "رقم الهاتف" : "Phone Number"}</FormLabel>
                    <FormControl>
                      <Input data-testid="input-phone" type="text" placeholder="010XXXXXXXX" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                {/* حقل كلمة المرور */}
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{language === "ar" ? "كلمة المرور" : "Password"}</FormLabel>
                    <FormControl>
                      <Input data-testid="input-password" type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <Button data-testid="button-submit" type="submit" className="w-full" disabled={isPending}>
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {language === "ar" ? "إنشاء الحساب" : "Create Account"}
                </Button>
              </form>
            </Form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              {language === "ar" ? "هل لديك حساب؟ " : "Already have an account? "}
              <Link href="/login" className="text-primary hover:underline font-medium">
                {language === "ar" ? "سجل الدخول" : "Sign In"}
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}